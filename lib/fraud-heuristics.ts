// Pure (browser-safe) fraud heuristics shared by the server API and the
// static GitHub Pages build.
import type { DuplicateCheck, FraudAnalysis } from './reports-store'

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

export function findDuplicate(
  reports: { id: string; createdAt: string; fileHash: string; description: string }[],
  fileHash: string,
  description: string,
): DuplicateCheck {
  const now = Date.now()
  for (const report of reports) {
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

export function heuristicAnalysis(description: string): FraudAnalysis {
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
