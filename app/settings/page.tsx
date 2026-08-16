import { PushSubscribeControl } from '@/components/push-subscribe-control'

export default function SettingsPage() {
  return (
    <main className="p-margin-mobile md:p-gutter">
      <div className="max-w-container-max mx-auto space-y-6">
        <header><p className="font-code-snippet text-code-snippet text-primary">SYSTEM CONFIGURATION</p><h1 className="mt-2 font-headline-lg text-headline-lg text-on-surface">Officer settings</h1><p className="mt-2 text-body-sm text-on-surface-variant">Manage your console preferences and active unit identity.</p></header>
        <section className="rounded-lg border border-outline-variant bg-surface p-6 space-y-5">
          <label className="flex items-center justify-between gap-4 text-sm text-on-surface"><span>High-priority notification badges</span><input type="checkbox" defaultChecked className="h-4 w-4 accent-primary" /></label>
          <label className="flex items-center justify-between gap-4 text-sm text-on-surface"><span>Compact CCTV overlays</span><input type="checkbox" className="h-4 w-4 accent-primary" /></label>
          <label className="flex items-center justify-between gap-4 text-sm text-on-surface"><span>Operator presence indicator</span><input type="checkbox" defaultChecked className="h-4 w-4 accent-primary" /></label>
        </section>
        <section className="rounded-lg border border-outline-variant bg-surface p-6">
          <p className="font-label-caps text-label-caps text-primary mb-4">EMERGENCY DISPATCH ALERTS</p>
          <PushSubscribeControl />
        </section>
      </div>
    </main>
  )
}
