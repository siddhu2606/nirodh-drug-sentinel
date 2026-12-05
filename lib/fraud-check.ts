import { createHash } from 'crypto'
import { citizenReports } from './reports-store'
import type { DuplicateCheck, FraudAnalysis } from './reports-store'
import { findDuplicate, heuristicAnalysis } from './fraud-heuristics'

export function hashFile(buffer: Buffer) {
  return createHash('sha256').update(buffer).digest('hex')
}

export function checkDuplicate(fileHash: string, description: string): DuplicateCheck {
  return findDuplicate(citizenReports, fileHash, description)
}

// A public link must not be able to drain the Gemini quota: cap AI checks per
// hour across all visitors; past the cap, reports get the heuristic check.
const AI_CHECKS_PER_HOUR = Number(process.env.GEMINI_MAX_CHECKS_PER_HOUR || 120)
const aiCheckTimes: number[] = []
function takeAiBudget() {
  const cutoff = Date.now() - 60 * 60 * 1000
  while (aiCheckTimes.length && aiCheckTimes[0] < cutoff) aiCheckTimes.shift()
  if (aiCheckTimes.length >= AI_CHECKS_PER_HOUR) return false
  aiCheckTimes.push(Date.now())
  return true
}

/** Last Gemini failure (status + Google's message, never the key), shown by /api/health. */
export let lastGeminiError: { at: string; model: string; status: number | null; message: string } | null = null
function recordGeminiError(model: string, status: number | null, message: string) {
  lastGeminiError = { at: new Date().toISOString(), model, status, message: message.slice(0, 200) }
}

export async function analyzeReportAuthenticity(params: {
  description: string
  imageBase64: string | null
  mimeType: string | null
}): Promise<FraudAnalysis> {
  // Tolerate copy-paste slips in the host's env settings (spaces, quotes).
  const apiKey = process.env.GEMINI_API_KEY?.trim().replace(/^['"]|['"]$/g, '')
  if (!apiKey || !takeAiBudget()) return heuristicAnalysis(params.description)

  const prompt = `A citizen submitted this report to a public-safety tip line, alleging suspected drug activity or a related safety concern.\n\nReported description: "${params.description}"\n\nAssess plausibility only — do not judge guilt of any named party. Consider: does the description read like a genuine eyewitness account (specific, situational) versus vague/generic/spam text; if an image is attached, does it plausibly match a real-world eyewitness photo (versus a screenshot, stock image, meme, or unrelated content); any signs of low-effort or bad-faith submission. Respond with your verdict.`

  const parts: Record<string, unknown>[] = [{ text: prompt }]
  if (params.imageBase64 && params.mimeType?.startsWith('image/')) {
    parts.push({ inline_data: { mime_type: params.mimeType, data: params.imageBase64 } })
  }

  // gemini-flash-latest took 60s+ to answer (Dec 2026); flash-lite answers in
  // ~1s. If a model is overloaded (503/429/5xx) the next one is tried.
  const models = [process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite', 'gemini-3.5-flash'].filter(
    (m, i, all) => all.indexOf(m) === i,
  )

  const generationConfig = {
    responseMimeType: 'application/json',
    responseSchema: {
      type: 'OBJECT',
      properties: {
        verdict: {
          type: 'STRING',
          enum: ['likely_genuine', 'needs_review', 'suspicious'],
        },
        score: {
          type: 'NUMBER',
          description: 'Authenticity confidence 0-100, higher means more likely genuine.',
        },
        reasoning: {
          type: 'STRING',
          description: 'One or two sentence explanation, written for a reviewing officer.',
        },
      },
      required: ['verdict', 'score', 'reasoning'],
    },
  }

  async function callGemini(model: string, withThinkingConfig: boolean) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10000)
    try {
      return await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey! },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: withThinkingConfig
            ? { ...generationConfig, thinkingConfig: { thinkingLevel: 'minimal' } }
            : generationConfig,
        }),
      })
    } finally {
      clearTimeout(timeout)
    }
  }

  try {
    // Minimal thinking keeps answers fast; if a model rejects that option
    // (400), retry once without it rather than dropping to the heuristic.
    let res: Response | null = null
    for (const model of models) {
      try {
        res = await callGemini(model, true)
        if (res.status === 400) res = await callGemini(model, false)
      } catch (err) {
        console.error(`[fraud-check] Gemini ${model} failed`, err)
        recordGeminiError(model, null, err instanceof Error ? err.message : String(err))
        // A timeout or network failure would hit the next model too: give up
        // now so a report never waits more than one timeout.
        res = null
        break
      }
      if (res.ok) break
      const body = await res.text()
      console.error(`[fraud-check] Gemini ${model} HTTP ${res.status}: ${body.slice(0, 300)}`)
      let message = body
      try {
        message = JSON.parse(body).error?.message ?? body
      } catch {}
      recordGeminiError(model, res.status, message)
      const transient = res.status === 429 || res.status >= 500
      res = null
      if (!transient) break
    }
    if (!res) return heuristicAnalysis(params.description)

    const data = await res.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text
    if (!text) return heuristicAnalysis(params.description)

    const { verdict, score, reasoning } = JSON.parse(text) as {
      verdict: FraudAnalysis['verdict']
      score: number
      reasoning: string
    }
    if (!verdict || typeof score !== 'number' || !reasoning) return heuristicAnalysis(params.description)

    // Some models answer on a 0-1 scale despite the schema; show 0-100.
    const percent = Math.round(Math.min(100, Math.max(0, score <= 1 ? score * 100 : score)))
    return { verdict, score: percent, reasoning, source: 'ai' }
  } catch (err) {
    console.error('[fraud-check] Gemini response could not be used', err)
    return heuristicAnalysis(params.description)
  }
}
