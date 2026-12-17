# Launch Checklist

Complete every item below before making the site public:

- [ ] Fill `[OWNER NAME]` in `src/pages/PrivacyPage.tsx` and `src/pages/TermsPage.tsx`.
- [ ] Fill `[CONTACT EMAIL]` in `src/components/Footer.tsx`, `src/pages/PrivacyPage.tsx`, and `src/pages/TermsPage.tsx`.
- [ ] Fill `[GOVERNING JURISDICTION]` in `src/pages/PrivacyPage.tsx` and `src/pages/TermsPage.tsx`.
- [ ] Have the draft legal text in `src/pages/PrivacyPage.tsx` and `src/pages/TermsPage.tsx` reviewed before publishing.
- [ ] Confirm you have the right to publish the extracted PDF question sets and shortcuts publicly.
- [ ] Spot-check answers in `src/data/mockSets.json` against the source PDFs, specifically deciding on the 3 key-vs-shortcut disagreements (Set 1 Q37, Set 2 Q31, Set 2 Q39) and 3 typo/approximation notes (Set 1 Q12, Set 1 Q19, Set 2 Q24) documented in `EXTRACTION_REPORT.md`.
- [ ] Deploy the repository to Vercel following `DEPLOYMENT.md`.
- [ ] Connect your custom domain in Vercel, configure the `A` and `CNAME` DNS records, and verify HTTPS is active.
- [ ] Hard-refresh `/privacy` and `/terms` on the live domain to verify SPA routing works.
