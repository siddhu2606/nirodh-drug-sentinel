'use client'

import { useState } from 'react'
import { LifeBuoy, Radio, BookOpen, Send, CheckCircle2 } from 'lucide-react'

const channels = [
  { icon: Radio, title: 'Secure Comms Desk', detail: 'Encrypted channel 9 · 24/7 duty officer' },
  { icon: BookOpen, title: 'Field Manual', detail: 'Offline operations handbook v4.2' },
  { icon: LifeBuoy, title: 'Escalation Line', detail: 'Regional command · priority routing' },
]

export default function SupportPage() {
  const [sent, setSent] = useState(false)
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')

  return (
    <div className="p-margin-mobile md:p-margin-desktop bg-data-grid min-h-full">
      <div className="max-w-container-max mx-auto space-y-gutter">
        <header>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">Support</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Reach command support or file an operational ticket.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
          {channels.map((c) => {
            const Icon = c.icon
            return (
              <div key={c.title} className="bg-surface border border-outline-variant rounded-lg p-6 shadow-sm">
                <span className="inline-flex p-2 rounded bg-primary-container/40 text-primary mb-3">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="font-title-md text-title-md text-on-surface">{c.title}</h3>
                <p className="font-code-snippet text-code-snippet text-on-surface-variant mt-1">
                  {c.detail}
                </p>
              </div>
            )
          })}
        </section>

        <section className="bg-surface border border-outline-variant rounded-lg shadow-sm p-6 max-w-2xl">
          <h2 className="font-title-md text-title-md text-primary mb-4">File a Support Ticket</h2>
          {sent ? (
            <div className="flex flex-col items-center text-center gap-3 py-8">
              <CheckCircle2 className="h-12 w-12 text-primary" aria-hidden />
              <p className="font-title-md text-title-md text-on-surface">Ticket submitted</p>
              <p className="font-code-snippet text-code-snippet text-on-surface-variant">
                A duty officer will respond on the secure channel.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false)
                  setSubject('')
                  setMessage('')
                }}
                className="mt-2 px-4 py-2 rounded border border-outline-variant font-label-caps text-label-caps text-primary hover:bg-surface-container-high"
              >
                NEW TICKET
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setSent(true)
              }}
              className="space-y-4"
            >
              <div>
                <label htmlFor="subject" className="block font-label-caps text-label-caps text-on-surface-variant mb-1">
                  Subject
                </label>
                <input
                  id="subject"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant rounded px-3 py-2 font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-primary"
                  placeholder="Sensor mesh degradation, Sector 4"
                />
              </div>
              <div>
                <label htmlFor="message" className="block font-label-caps text-label-caps text-on-surface-variant mb-1">
                  Message
                </label>
                <textarea
                  id="message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant rounded px-3 py-2 font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-primary resize-none"
                  placeholder="Describe the issue and affected units…"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2 bg-primary text-on-primary font-label-caps text-label-caps rounded flex items-center gap-2 hover:bg-primary-container transition-colors"
              >
                <Send className="h-[18px] w-[18px]" aria-hidden /> SUBMIT TICKET
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  )
}
