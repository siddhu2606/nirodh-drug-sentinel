import { createHash } from 'crypto'
import { citizenReports } from './reports-store'
import type { DuplicateCheck, FraudAnalysis } from './reports-store'

export function hashFile(buffer: Buffer) {
  return createHash('sha256').update(buffer).digest('hex')
}

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function textSimilarity(a: string, b: string) {
  const wordsA = new Set(normalize(a).split(' ').filter(Boolean))
  const wordsB = new Set(normalize(b).split(' ').filter(Boolean))
  if (wordsA.size === 0 || wordsB.size === 0) return 0
  let overlap = 0
  for (const w of wordsA) if (wordsB.has(w)) overlap++
  return overlap / Math.max(wordsA.size, wordsB.size)
}

const DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000

export function checkDuplicate(fileHash: string, description: string): DuplicateCheck {
  const now = Date.now()
  for (const report of citizenReports) {
    const age = now - new Date(report.createdAt).getTime()
    if (age > DUPLICATE_WINDOW_MS) continue
    if (report.fileHash === fileHash) return { isDuplicate: true, matchedReportId: report.id }
    if (textSimilarity(report.description, description) >= 0.75) {
      return { isDuplicate: true, matchedReportId: report.id }
    }
  }
  return { isDuplicate: false }
}

const GENERIC_PHRASES = ['test', 'testing', 'asdf', 'n/a', 'na', 'lorem ipsum', 'idk', 'xyz']

function heuristicAnalysis(description: string): FraudAnalysis {
  const trimmed = description.trim()
  const normalized = normalize(trimmed)
  const isGeneric = GENERIC_PHRASES.some((p) => normalized === p || normalized.length < 6)

  if (isGeneric) {
    return {
      verdict: 'suspicious',
      score: 25,
      reasoning: 'Description is too short or looks like placeholder text rather than an eyewitness account.',
      source: 'heuristic',
    }
  }

  return {
    verdict: 'needs_review',
    score: 60,
    reasoning: 'AI authenticity check unavailable — flagged for manual analyst review based on basic content checks only.',
    source: 'heuristic',
  }
}

export async function analyzeReportAuthenticity(params: {
  description: string
  imageBase64: string | null
  mimeType: string | null
}): Promise<FraudAnalysis> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return heuristicAnalysis(params.description)

  const prompt = `A citizen submitted this report to a public-safety tip line, alleging suspected drug activity or a related safety concern.\n\nReported description: "${params.description}"\n\nAssess plausibility only — do not judge guilt of any named party. Consider: does the description read like a genuine eyewitness account (specific, situational) versus vague/generic/spam text; if an image is attached, does it plausibly match a real-world eyewitness photo (versus a screenshot, stock image, meme, or unrelated content); any signs of low-effort or bad-faith submission. Respond with your verdict.`

  const parts: Record<string, unknown>[] = [{ text: prompt }]
  if (params.imageBase64 && params.mimeType?.startsWith('image/')) {
    parts.push({ inline_data: { mime_type: params.mimeType, data: params.imageBase64 } })
  }

  const model = process.env.GEMINI_MODEL || 'gemini-flash-latest'

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: {
            responseMimeType: 'application/json',
            thinkingConfig: { thinkingBudget: 0 },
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
          },
        }),
      },
    )
    clearTimeout(timeout)

    if (!res.ok) return heuristicAnalysis(params.description)

    const data = await res.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text
    if (!text) return heuristicAnalysis(params.description)

    const { verdict, score, reasoning } = JSON.parse(text) as {
      verdict: FraudAnalysis['verdict']
      score: number
      reasoning: string
    }
    if (!verdict || typeof score !== 'number' || !reasoning) return heuristicAnalysis(params.description)

    return { verdict, score, reasoning, source: 'ai' }
  } catch {
    return heuristicAnalysis(params.description)
  }
}
