# Phase 1 Extraction Report

## 1. Counts per Set

Extracted from `Aptitude Mock Test - Set 1.pdf` (13 pages) and `Aptitude Mock Test - Set 2.pdf` (13 pages) into `src/data/mockSets.json`.

| Set ID | Title | Subtitle | Section A | Section B Caselets | Section B Questions | Total Questions | Tables |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `set-1` | Aptitude Mock Test - Set 1 (PDF verbatim) | `All 5 Units` | 40 (Q1-Q40) | 8 (B1-B8) | 40 (Q41-Q80) | 80 | 5 |
| `set-2` | Aptitude Mock Test - Set 2 (PDF verbatim) | *(omitted)* | 40 (Q1-Q40) | 8 (B1-B8) | 40 (Q41-Q80) | 80 | 5 |

- Validation script: `node scripts/validate-data.mjs`
- Result: `Validated 2 mock set(s) (160 questions total) successfully.` (exit code 0).
- Non-text figures/diagrams: None in either PDF. All 160 questions, 16 caselet passages, 10 tables, answer keys, and shortcuts were extracted as text/structured tables.

---

## 2. Questions Where the Shortcut Disagrees with `correctIndex`

Every shortcut across all 160 questions was cross-checked mathematically and against the printed `Ans` column (`correctIndex`). Currently, `mockSets.json` stores the printed `Ans` column value as `correctIndex` verbatim.

### A. Direct Disagreements (Printed `Ans` vs Shortcut Final Answer)

1. **Set 1, Q37** (`set-1`, PDF Page 5, Answer Key Page 12)
   - **Question**: `[Unit 5 — Odd One Out] Find the odd letter cluster out:`
   - **Options**: `A) BDFH`, `B) MOQS`, `C) PRTV`, `D) EGIK`
   - **Printed `Ans`**: `B` (`correctIndex: 1`, `MOQS`)
   - **Shortcut in PDF**: `All others have +2,+2,+2 gaps starting at B, P, E; wait: BDFH (+2), MOQS (+2), PRTV (+2), EGIK (+2). Look at vowels: only EGIK starts with a vowel (or MOQS contains O). Best distinct rule: PRTV has NO vowels!`
   - **Mismatch**: The shortcut's stated best distinct rule selects `PRTV` (`C`, `correctIndex: 2`), which disagrees with printed `Ans = B` (`MOQS`).

2. **Set 2, Q31** (`set-2`, PDF Page 4, Answer Key Page 11)
   - **Question**: `Select the related number:   538 : 64 :: 724 : ?`
   - **Options**: `A) 49`, `B) 52`, `C) 64`, `D) 81`
   - **Printed `Ans`**: `A` (`correctIndex: 0`, `49`)
   - **Shortcut in PDF**: `Sum of digits: 5+3+8=16 (or (5+3)×8=64). Let's check: (5+3)×8=64; (7+2)×4=36 (not in options). Try: (5+3)²=64 ⇒ (7+2)²=81 (D)! Wait: 5+3=8→8²=64; 7+2=9→9²=81. Answer is D (81).`
   - **Mismatch**: The shortcut explicitly concludes `Answer is D (81)` (`correctIndex: 3`), which disagrees with printed `Ans = A` (`49`).

3. **Set 2, Q39** (`set-2`, PDF Page 5, Answer Key Page 12)
   - **Question**: `The sum of three consecutive even integers is 12 more than twice the largest integer. What is the product of the smallest and the largest of these three integers?`
   - **Options**: `A) 224`, `B) 288`, `C) 320`, `D) 360`
   - **Printed `Ans`**: `B` (`correctIndex: 1`, `288`)
   - **Shortcut in PDF**: `(x−2)+x+(x+2) = 2(x+2)+12 ⇒ 3x = 2x+16 ⇒ x = 16. Numbers: 14, 16, 18. 14×18 = 252? Wait: 3x = 2x+16 ⇒ x=16, 14×18=252. (Check: if 12 more ⇒ x=16; if 14 more ⇒ x=18, 16×20=320).`
   - **Mismatch**: For the printed wording ("12 more"), `14 × 18 = 252`, which is not in the options. The shortcut notes `16×20=320` (`C`) if it were "14 more". Neither `252` nor `320` matches printed `Ans = B` (`288`).

### B. Printed `Ans` Reached Only via Explicit Correction or Approximation Note in Shortcut

4. **Set 1, Q12** (`set-1`, PDF Page 2, Answer Key Page 11)
   - **Printed `Ans`**: `C` (`correctIndex: 2`, `₹30,000`)
   - **Issue**: Printed problem says `A saves ₹6,000 and B saves ₹8,000`, which produces `3x = 26000` (non-integer; `A = ₹43,333.33`). The shortcut prints a correction note: `If B saves ₹6,000 and A saves ₹8,000, x=6000 ⇒ A=₹30,000.`

5. **Set 1, Q19** (`set-1`, PDF Page 3, Answer Key Page 11)
   - **Printed `Ans`**: `D` (`correctIndex: 3`, `28`)
   - **Issue**: Exact solution gives `P(6) = 27.67` (`27 + 4/6`), which is not among the options (`25, 26, 27, 28`) and the question does not say "approximate". The shortcut selects `closest D: 28`.

6. **Set 2, Q24** (`set-2`, PDF Page 3, Answer Key Page 11)
   - **Printed `Ans`**: `A` (`correctIndex: 0`, `₹400`)
   - **Issue**: For printed total `₹6,200`, `P - Q = ₹442.86`. The shortcut notes `closest clean option is A: ₹400 if total=₹5,600, or exact ₹442.85 for ₹6,200`.

---

## 3. Items Requiring Confirmation / Potential Ambiguity

1. **Resolution of Answer-Key Disagreements (Set 1 Q37; Set 2 Q31, Q39)**:
   - Should `correctIndex` remain strictly as printed in the PDF `Ans` column (`B`, `A`, `B`), or should any of them be overridden (for example Set 1 Q37 -> `C` and Set 2 Q31 -> `D`)?
   - Similarly, should Set 1 Q12, Set 1 Q19, and Set 2 Q24 remain verbatim?
2. **Set 2, Q73 (Two Valid Options)**:
   - Options `A) REASON` and `D) NATION` both satisfy the rule (`6` letters, even -> `#`, ends in `N` -> `6N#`). Printed `Ans` is `A` (`REASON is first match`). Kept `correctIndex: 0`.
3. **Set 2, Q32 (Shortcut Fallback Rule)**:
   - Printed `Ans` is `D` (`GTHS`), which matches the shortcut's final rule (`only GTHS has NO vowel!`), though the shortcut notes all four options follow the opposite-letter pair rule. Kept `correctIndex: 3`.
4. **Set `title` and `subtitle` Mapping**:
   - Set 1 uses `title` `"Aptitude Mock Test — Set 1"` and `subtitle` `"All 5 Units"` (from the Set 1 footer `(All 5 Units)`).
   - Set 2 uses `title` `"Aptitude Mock Test — Set 2"` and omits `subtitle` (no parenthetical in Set 2 footer). Both PDFs share the top series header `QUANTITATIVE & LOGICAL APTITUDE — FULL-SYLLABUS MOCK SERIES`. Confirm if you want different values here.
5. **Dual-Table First Header Cell in Caselet B2 (Set 1 and Set 2)**:
   - Each B2 table sets `title` (e.g., `"Table I: Sector (% of Total Exports)"`) and keeps the verbatim top-left cell in `headers[0]` (e.g., `"Table I: Sector (% of Total Exports)"`). Let me know if you prefer `headers[0]` simplified to `"Sector"` / `"Department"` or kept verbatim as extracted.

---

## 4. Page References for the 10 Hardest Tables

All 10 structured tables across both PDFs (5 per set) are listed below with exact page references:

1. **Set 1, Page 5** (`B1`, Q41-Q45): Missing-Value Employee Salary, Incentive & Expenditure Table (5 rows x 7 columns, missing values marked `—`, mixed ₹ and `%` cells, plus 3 calculation notes).
2. **Set 1, Page 6** (`B2`, Q46-Q50, Table I): Country Z Sector-wise Export Composition (% of Total Exports, 2021-2023; 4 rows x 4 columns).
3. **Set 1, Page 6** (`B2`, Q46-Q50, Table II): Manufactured Goods Product-wise Break-up (%, 2021-2023; 4 rows x 4 columns, dual-linked to Table I).
4. **Set 1, Page 7** (`B3`, Q51-Q55): 2024 State-wise Registered Voters (in thousands), Turnout %, and Male : Female Ratio (5 rows x 4 columns).
5. **Set 1, Page 8** (`B4`, Q56-Q60): Factory 2022 Base Production and Annual % Change for 2023 and 2024 (4 rows x 4 columns).
6. **Set 2, Page 5** (`B1`, Q41-Q45): Missing-Value College Enrollment, % Appeared, Passed : Failed Ratio, and Total Passed Table (5 rows x 5 columns, missing values marked `—`).
7. **Set 2, Page 6** (`B2`, Q46-Q50, Table I): Tech Company Annual Budget Distribution by Department (%, 2023-2025; 4 rows x 4 columns).
8. **Set 2, Page 6** (`B2`, Q46-Q50, Table II): Engineering Department Sub-budget Break-up (%, 2023-2025; 4 rows x 4 columns, dual-linked to Table I).
9. **Set 2, Page 7** (`B3`, Q51-Q55): Product Line Monthly Units Manufactured, % Defective, and Selling Price per Good Unit (₹) (5 rows x 4 columns).
10. **Set 2, Page 7** (`B4`, Q56-Q60): Stock Initial Price (Jan 1, 2023) and Annual Compounded Returns for 2023 and 2024 (4 rows x 4 columns).
