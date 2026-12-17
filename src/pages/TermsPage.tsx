/* DRAFT LEGAL TEXT: Review and fill [OWNER NAME], [CONTACT EMAIL], and [GOVERNING JURISDICTION] before launch. */

export function TermsPage() {
  return (
    <article className="liquid-glass-panel mx-auto max-w-3xl space-y-6 rounded-[32px] p-6 sm:p-8">
      <header className="space-y-2 border-b border-white/15 pb-4">
        <h1 className="text-2xl font-medium text-white">Terms and Conditions</h1>
        <p className="text-xs text-white/55">Last updated: December 17, 2026</p>
      </header>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-base font-medium text-white">1. Educational Practice Tool</h2>
        <p>
          APEX APTITUDE is provided by [OWNER NAME] solely as an educational practice tool for timed aptitude mock exams. It is not affiliated with, endorsed by, or connected to any university, admissions board, or official examination body.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-base font-medium text-white">2. Provided As Is</h2>
        <p>
          All mock questions, tables, answer keys, shortcuts, and scoring features are provided on an &quot;as is&quot; and &quot;as available&quot; basis without warranties of any kind. There is no guarantee of question accuracy, completeness, uninterrupted availability, or specific exam performance or results.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-base font-medium text-white">3. Acceptable Use</h2>
        <p>
          You agree to use this application for lawful personal study and friendly score comparison. Challenge codes are encoded for convenience only and are not tamper-proof.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-base font-medium text-white">4. Limitation of Liability</h2>
        <p>
          To the fullest extent permitted under applicable law in [GOVERNING JURISDICTION], [OWNER NAME] shall not be liable for any direct, indirect, incidental, or consequential damages arising from use of or inability to use this site, including loss of locally stored browser data.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-base font-medium text-white">5. Governing Law &amp; Contact</h2>
        <p>
          These Terms are governed by the laws of [GOVERNING JURISDICTION]. Questions may be directed to [OWNER NAME] at [CONTACT EMAIL].
        </p>
      </section>
    </article>
  );
}
