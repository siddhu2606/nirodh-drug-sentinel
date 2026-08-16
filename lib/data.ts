export type RiskLevel = 'HIGH RISK' | 'ELEVATED' | 'STANDARD'
export type AlertStatus = 'URGENT' | 'INVESTIGATING' | 'RESOLVED'

export type Alert = {
  id: string
  code: string
  title: string
  time: string
  sector: string
  status: AlertStatus
  risk: RiskLevel
  summary: string
  transcript: string
  translation: string
  dialect: string
  coordinates: string
  intent: string
  keyExtracts: { icon: 'threat' | 'logistics' | 'movement'; text: string }[]
  confidence: number
}

export type EventLogItem = {
  id: string
  time: string
  kind: 'motion' | 'audio' | 'system' | 'alert'
  label: string
  priority: 'high' | 'normal' | 'low'
}

export type Unit = {
  id: string
  callsign: string
  sector: string
  status: 'active' | 'idle' | 'offline'
  top: number
  left: number
}

export type Corridor = {
  name: string
  probability: number
  note: string
  tone: 'tertiary' | 'primary' | 'outline'
}

export const alerts: Alert[] = [
  {
    id: '882-X',
    code: 'ID: 8892-A',
    title: 'Intercept #882-X',
    time: '10:42 AM',
    sector: 'Sector Charlie',
    status: 'URGENT',
    risk: 'HIGH RISK',
    summary:
      'Suspicious communications pattern detected on encrypted channel 4. Audio signature match on watchlist voiceprint.',
    transcript:
      'Bhau, maal clear aahe. Raatrikde don gaadya thev. Koni aala tar khallas kar. Border var setting zali aahe.',
    translation:
      'Brother, the goods are clear. Keep two vehicles ready tonight. If anyone comes, eliminate them. The border arrangement is set.',
    dialect: 'MARATHI (SLANG)',
    coordinates: '18.5204° N, 73.8567° E',
    intent: 'SMUGGLING / CONTRABAND',
    keyExtracts: [
      { icon: 'threat', text: 'Threat of violence ("khallas kar")' },
      { icon: 'logistics', text: 'Logistics ("don gaadya")' },
    ],
    confidence: 94,
  },
  {
    id: '881-B',
    code: 'ID: 8891-B',
    title: 'Perimeter Breach',
    time: '09:15 AM',
    sector: 'Sector Delta',
    status: 'INVESTIGATING',
    risk: 'ELEVATED',
    summary:
      'Motion sensor triggered near access point B. Thermal imaging unconfirmed. Language pattern matches regional phrasing.',
    transcript: 'Signal ची वाट बघ. गाडी तयार ठेव.',
    translation: 'Wait for the signal. Keep the vehicle ready.',
    dialect: 'MARATHI (REGIONAL)',
    coordinates: '18.4931° N, 73.8010° E',
    intent: 'STAGING / RECON',
    keyExtracts: [
      { icon: 'movement', text: 'Staging cue ("wait for signal")' },
      { icon: 'logistics', text: 'Vehicle prep' },
    ],
    confidence: 61,
  },
  {
    id: '880-C',
    code: 'ID: 8890-C',
    title: 'Signal Drop',
    time: '08:02 AM',
    sector: 'Sector Echo',
    status: 'RESOLVED',
    risk: 'STANDARD',
    summary:
      'Temporary loss of telemetry from Unit Echo-2. Connection re-established. Routine check-in detected.',
    transcript: 'Clear.',
    translation: 'Clear. All positions holding.',
    dialect: 'ENGLISH',
    coordinates: '18.4102° N, 73.7519° E',
    intent: 'ROUTINE CHECK-IN',
    keyExtracts: [{ icon: 'movement', text: 'Routine perimeter confirmation' }],
    confidence: 99,
  },
]

export const seedEventLog: EventLogItem[] = [
  {
    id: 'e1',
    time: '14:02:45 UTC',
    kind: 'motion',
    label: 'Motion: Skeletal tracking active — Unit D-09',
    priority: 'high',
  },
  {
    id: 'e2',
    time: '14:01:12 UTC',
    kind: 'audio',
    label: 'Audio: Encrypted dialect intercept',
    priority: 'normal',
  },
  {
    id: 'e3',
    time: '13:55:00 UTC',
    kind: 'system',
    label: 'System: Routine perimeter scan complete',
    priority: 'low',
  },
]

export const eventPool: Omit<EventLogItem, 'id' | 'time'>[] = [
  { kind: 'audio', label: 'Audio: VHF chatter captured, Sector 4', priority: 'normal' },
  { kind: 'motion', label: 'Motion: Thermal contact near Highway 12', priority: 'high' },
  { kind: 'system', label: 'System: Decryption engine batch complete', priority: 'low' },
  { kind: 'alert', label: 'Alert: Voiceprint match against watchlist', priority: 'high' },
  { kind: 'audio', label: 'Audio: Cellular intercept, unencrypted', priority: 'normal' },
  { kind: 'motion', label: 'Motion: Vehicle heading detected, dry riverbed', priority: 'normal' },
  { kind: 'system', label: 'System: Node cluster re-synced (Sector 7)', priority: 'low' },
]

export const units: Unit[] = [
  { id: 'd09', callsign: 'Unit D-09', sector: 'Sector 4', status: 'active', top: 30, left: 40 },
  { id: 'c04', callsign: 'Unit C-04', sector: 'Sector 2', status: 'idle', top: 60, left: 20 },
  { id: 'e02', callsign: 'Unit E-02', sector: 'Sector 7', status: 'active', top: 45, left: 68 },
  { id: 'b11', callsign: 'Unit B-11', sector: 'Sector 1', status: 'offline', top: 74, left: 55 },
]

export const corridors: Corridor[] = [
  {
    name: 'CORRIDOR ALPHA',
    probability: 92,
    note: 'Originates near Sector 7, projected to cross Highway 12 between 0200–0400.',
    tone: 'tertiary',
  },
  {
    name: 'CORRIDOR BETA',
    probability: 68,
    note: 'Secondary route via dry riverbed. Acoustic sensors suggest vehicular prep.',
    tone: 'primary',
  },
  {
    name: 'CORRIDOR GAMMA',
    probability: 41,
    note: 'Low-confidence footpath across the eastern ridge line.',
    tone: 'outline',
  },
]

export const detectionTrend = [
  { day: 'Mon', detections: 12, forecast: 10 },
  { day: 'Tue', detections: 18, forecast: 16 },
  { day: 'Wed', detections: 9, forecast: 12 },
  { day: 'Thu', detections: 24, forecast: 21 },
  { day: 'Fri', detections: 34, forecast: 30 },
  { day: 'Sat', detections: 20, forecast: 26 },
  { day: 'Sun', detections: 14, forecast: 18 },
]

export const systemHealth = [
  { label: 'Neural Net Load', value: 64, tone: 'primary' as const },
  { label: 'Decryption Engine', value: 89, tone: 'tertiary' as const },
  { label: 'Storage Array', value: 42, tone: 'outline' as const },
]

export const reports = [
  {
    id: 'RPT-2401',
    title: 'Weekly Threat Digest — Sector 4',
    type: 'Intelligence Summary',
    date: '2026-08-14',
    status: 'FINAL',
    intercepts: 42,
    author: 'Analyst Node 3',
  },
  {
    id: 'RPT-2400',
    title: 'Corridor Alpha Movement Assessment',
    type: 'Predictive Report',
    date: '2026-08-13',
    status: 'FINAL',
    intercepts: 18,
    author: 'LSTM Ensemble',
  },
  {
    id: 'RPT-2399',
    title: 'Encrypted Channel 4 — Voiceprint Dossier',
    type: 'Case File',
    date: '2026-08-12',
    status: 'DRAFT',
    intercepts: 27,
    author: 'Analyst Node 1',
  },
  {
    id: 'RPT-2398',
    title: 'Perimeter Sensor Reliability Audit',
    type: 'System Report',
    date: '2026-08-10',
    status: 'FINAL',
    intercepts: 6,
    author: 'System Health',
  },
]

export const riskStyles: Record<RiskLevel, string> = {
  'HIGH RISK': 'bg-error/10 text-error border-error/20',
  ELEVATED: 'bg-tertiary/10 text-tertiary border-tertiary/20',
  STANDARD: 'bg-surface-variant text-on-surface-variant border-outline-variant',
}

export const statusStyles: Record<AlertStatus, string> = {
  URGENT: 'bg-error-container text-on-error-container border-error/20',
  INVESTIGATING: 'bg-tertiary-container text-on-tertiary-container border-tertiary/20',
  RESOLVED: 'bg-surface-variant text-on-surface-variant border-outline-variant',
}
