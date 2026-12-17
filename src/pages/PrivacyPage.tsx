/* DRAFT LEGAL TEXT: Review and fill [OWNER NAME], [CONTACT EMAIL], and [GOVERNING JURISDICTION] before launch. */

export function PrivacyPage() {
  return (
    <article className="liquid-glass-panel mx-auto max-w-3xl space-y-6 rounded-[32px] p-6 sm:p-8">
      <header className="space-y-2 border-b border-white/15 pb-4">
        <h1 className="text-2xl font-medium text-white">Privacy Policy</h1>
        <p className="text-xs text-white/55">Last updated: December 17, 2026</p>
      </header>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-base font-medium text-white">1. Overview</h2>
        <p>
          APEX APTITUDE is operated by [OWNER NAME] as a static client-side aptitude practice application. The site has no user accounts, no backend database, no analytics scripts, no advertising trackers, and no cookies.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-base font-medium text-white">2. Local Browser Storage Only</h2>
        <p>
          All application data, including your chosen nickname, XP, sound mute preference, mock test attempt history, active simulator timer state, and pasted friend challenge comparisons, is stored exclusively in your browser&apos;s localStorage under keys prefixed with <code className="font-mono text-white">apex:</code>. None of this data is transmitted to any server.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-base font-medium text-white">3. Static External Assets</h2>
        <p>
          The application loads its display font stylesheet and backdrop image from external asset hosts in your browser. No user identifiers, analytics events, or test scores are attached to those asset requests.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-base font-medium text-white">4. Challenge Codes</h2>
        <p>
          Your nickname and test scores remain strictly on your device unless you choose to click Copy Challenge Card and share the resulting text or code with others.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-base font-medium text-white">5. How to Clear Your Data</h2>
        <p>
          You can remove all stored data at any time using the Reset all data button on the Profile page, or by clearing site data in your browser settings.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-base font-medium text-white">6. Contact</h2>
        <p>
          For questions about this Privacy Policy, contact [OWNER NAME] at [CONTACT EMAIL]. Jurisdiction: [GOVERNING JURISDICTION].
        </p>
      </section>
    </article>
  );
}
