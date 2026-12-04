import { loadJson, saveJson } from './persist'

export type OfficerKyc = {
  id: string
  badgeNumber: string
  fullName: string
  photoUrl: string
  verifiedAt: string
}

declare global {
  var __officerKyc: Map<string, OfficerKyc> | undefined
}

export const officerKycRecords =
  globalThis.__officerKyc ??
  (globalThis.__officerKyc = new Map(loadJson<[string, OfficerKyc][]>('officer-kyc.json', [])))

export function addOfficerKyc(record: OfficerKyc) {
  officerKycRecords.set(record.id, record)
  saveJson('officer-kyc.json', () => [...officerKycRecords])
}
