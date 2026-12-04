import { loadJson, saveJson } from './persist'

export type FraudVerdict = 'likely_genuine' | 'needs_review' | 'suspicious'

export type FraudAnalysis = {
  verdict: FraudVerdict
  score: number
  reasoning: string
  source: 'ai' | 'heuristic'
}

export type DuplicateCheck = {
  isDuplicate: boolean
  matchedReportId?: string
}

export type CitizenReport = {
  id: string
  createdAt: string
  description: string
  location: string | null
  fileUrl: string
  fileName: string
  fileType: string
  fileHash: string
  fraud: FraudAnalysis
  duplicate: DuplicateCheck
  status: 'new' | 'reviewed'
}

declare global {
  var __citizenReports: CitizenReport[] | undefined
}

export const citizenReports =
  globalThis.__citizenReports ?? (globalThis.__citizenReports = loadJson<CitizenReport[]>('reports.json', []))

const save = () => saveJson('reports.json', () => citizenReports)

export function addCitizenReport(report: CitizenReport) {
  citizenReports.unshift(report)
  save()
}

export function markReviewed(id: string) {
  const report = citizenReports.find((r) => r.id === id)
  if (report) report.status = 'reviewed'
  save()
}
