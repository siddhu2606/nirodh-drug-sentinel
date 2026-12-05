import type { reports } from '@/lib/data'

type Report = (typeof reports)[number]

const narratives: Record<string, string[]> = {
  'RPT-2401': [
    'This digest consolidates encrypted-channel intercepts and field sensor activity across Sector 4 for the reporting week, with emphasis on rural corridor movement patterns identified by the predictive model.',
    'Elevated signal volume was recorded near Gadchiroli and Yavatmal district boundaries, consistent with seasonal handoff activity along forest-belt access roads. Cross-referencing with Corridor Alpha projections shows 92% alignment between predicted and observed movement windows.',
    'Recommend sustained patrol density in the flagged rural sectors through the next reporting cycle. Two voiceprint matches from this week are cross-filed under RPT-2399.',
  ],
  'RPT-2400': [
    'Corridor Alpha remains the highest-probability trafficking route this cycle, originating near Sector 7 and projected to intersect Highway 12 between 02:00-04:00 local time.',
    'Vehicle-prep acoustic signatures were logged in three rural sub-sectors bordering Chandrapur and Gondia, matching the model\'s secondary staging-point hypothesis. Corridor Beta (dry riverbed route) shows reduced activity relative to the prior cycle.',
    'Model confidence for Corridor Alpha holds at 92%; Corridor Gamma remains low-confidence and is retained for monitoring only.',
  ],
  'RPT-2399': [
    'Encrypted Channel 4 continues to surface Marathi-dialect (regional slang) traffic consistent with prior watchlist voiceprints. This dossier logs 27 intercepts attributed to two flagged handles.',
    'Transcript analysis flags recurring references to logistics and staging cues ("don gaadya thev", "signal chi vaat baghh") consistent with the "SMUGGLING / CONTRACT" intent classification applied to related high-risk alerts.',
    'Status: DRAFT pending supervisor co-verification of voiceprint match confidence before this dossier is finalized for case-file status.',
  ],
  'RPT-2398': [
    'Routine audit of perimeter and rural sensor-node reliability across the district network. Six intercepts referenced this cycle relate to sensor re-sync events rather than field detections.',
    'Two nodes in low-density rural coverage areas (Dharashiv and Washim sub-sectors) reported intermittent signal loss, consistent with known coverage gaps flagged in the system health dashboard.',
    'No action required beyond scheduled maintenance. Recommend prioritizing rural sensor-density expansion in the next infrastructure cycle given this system\'s emphasis on rural-corridor detection.',
  ],
}

const genericNarrative = [
  'This report consolidates operational intelligence gathered by the NIRODHAK command console during the reporting period.',
  'Findings are cross-referenced against the predictive corridor model and rural district hotspot data for Maharashtra.',
  'This is a demo-environment report generated for demonstration purposes only and does not represent a real case file.',
]

export async function downloadReportPdf(report: Report) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const margin = 56
  const width = doc.internal.pageSize.getWidth() - margin * 2
  let y = margin

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(51, 79, 66)
  doc.text('NIRODHAK: DRUG SENTINEL — OFFICIAL CASE REPORT', margin, y)
  y += 10
  doc.setDrawColor(51, 79, 66)
  doc.line(margin, y, margin + width, y)
  y += 26

  doc.setFontSize(18)
  doc.setTextColor(20, 20, 20)
  doc.text(report.title, margin, y, { maxWidth: width })
  y += 30

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(90, 90, 90)
  const meta = [
    ['Report ID', report.id],
    ['Type', report.type],
    ['Date', report.date],
    ['Status', report.status],
    ['Author', report.author],
    ['Intercepts referenced', String(report.intercepts)],
  ]
  meta.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold')
    doc.text(`${label}:`, margin, y)
    doc.setFont('helvetica', 'normal')
    doc.text(value, margin + 150, y)
    y += 16
  })

  y += 14
  doc.setDrawColor(200, 200, 200)
  doc.line(margin, y, margin + width, y)
  y += 24

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(20, 20, 20)
  doc.text('Summary', margin, y)
  y += 20

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10.5)
  doc.setTextColor(40, 40, 40)
  const paragraphs = narratives[report.id] ?? genericNarrative
  for (const para of paragraphs) {
    const lines = doc.splitTextToSize(para, width)
    doc.text(lines, margin, y)
    y += lines.length * 14 + 12
  }

  y += 10
  doc.setDrawColor(200, 200, 200)
  doc.line(margin, y, margin + width, y)
  y += 20
  doc.setFontSize(8.5)
  doc.setTextColor(130, 130, 130)
  doc.text(
    'Demo environment · Simulated report exported for demonstration purposes. Not evidence of any real investigation.',
    margin,
    y,
    { maxWidth: width },
  )

  doc.save(`${report.id}.pdf`)
}
