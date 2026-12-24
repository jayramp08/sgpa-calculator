# Academic Compass — Student Result Predictor

A lightweight, browser-only academic marks and expected SGPA calculator for FY Engineering Semester 1, configured for CSE(AI) and CSE(AI&ML).

## Technology
- HTML
- CSS
- Vanilla JavaScript
- No framework, backend, database, login or build step

## Run locally
1. Extract the ZIP.
2. Open `index.html` in a modern browser.
3. Enter student details and marks.
4. Use **Download PDF report** and select **Save as PDF** in the browser print dialog.

Internet is not required for calculations or report generation. The optional Google Fonts import in `style.css` falls back to system fonts when offline.

## Deploy with GitHub Pages
1. Create a new GitHub repository.
2. Upload `index.html`, `style.css`, `script.js` and `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select the `main` branch and `/ (root)` folder, then save.
6. Wait for GitHub Pages to publish the site.

## Fixed Semester 1 configuration
| Subject | Code | Type | Credits | Practical maximum |
|---|---|---|---:|
| Basics of Web Technology | 23UESP1207 | Practical | 1 | 25 |
| Digital Fabrication | 23UHSP1203 | Practical | 2 | 50 |
| Engineering Physics | 23UBSL1204 | Theory | 3 |
| Engineering Physics | 23UBSP1204 | Practical | 1 | 25 |
| English for Engineers | 23USCL1202 | Theory | 2 |
| Foundation of Data Analytics | 23UESL1206 | Theory | 3 |
| Foundation of Data Analytics | 23UESP1206 | Practical | 1 | 25 |
| Indian Knowledge System | 23UHSL1202 | Theory | 2 |
| Liberal Learning-II | 23UCCP1202 | Practical | 2 | 50 |
| Matrices and Differential Calculus | 23UBSL1101 | Theory | 3 |
| **Total** | | | **20** |

## Calculation rules currently implemented
### Theory
- TAE-1: out of 10
- TAE-2: out of 10
- CAE-1: out of 20
- CAE-2: out of 20
- Average CAE = (CAE-1 + CAE-2) / 2
- Internal = TAE-1 + TAE-2 + Average CAE, out of 40
- ESE: out of 60
- Total = Internal + ESE, out of 100
- Pass threshold: 40/100

### Practical
- Direct marks: 25 for Basics of Web Technology, FDA Practical and Engineering Physics Practical.
- Direct marks: 50 for Liberal Learning-II and Digital Fabrication.
- Pass threshold: 10/25 for 25-mark subjects.
- Pass threshold provisionally set to 20/50 for 50-mark subjects, assuming the same 40% passing proportion; confirm this rule.
- Practical marks are normalized to a percentage for grade-band lookup.

### Grade and SGPA
- O: 90–100 → 10 points
- A+: 80–<90 → 9 points
- A: 70–<80 → 8 points
- B+: 60–<70 → 7 points
- B: 50–<60 → 6 points
- C: 40–<50 → 5 points
- F: 0–<40 → 0 points
- Failed subjects keep their credits and contribute zero grade points.
- SGPA = sum(subject credits × grade points) / 20.
- SGPA is shown only when marks for all 10 subjects have been entered.

## Important assumptions to verify
The assessment and grade rules were supplied by the project owner and have not been verified against official college/university regulations. In particular:
- The current theory pass rule checks only 40/100 overall; no separate ESE minimum is configured.
- The grade-point mapping is provisional.
- Practical marks are converted to a percentage before applying the grade bands (e.g. 22.5/25 and 45/50 both equal 90%).
- The tool treats the supplied 20 credits as the denominator for SGPA.

The app prominently displays an academic disclaimer and labels outputs as estimates.

## Privacy
- Student details and marks exist only in JavaScript memory while the page is open.
- The application does not use localStorage, sessionStorage, IndexedDB, cookies, analytics, APIs or a server database.
- Refreshing or closing the tab clears entered information.
- The PDF is generated in a separate browser print window; choose Save as PDF.
