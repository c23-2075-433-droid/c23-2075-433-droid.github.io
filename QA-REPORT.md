# Testing and quality assurance report

**Site:** Jhesza Mhei Daquis — portfolio (12 pages)
**Tested:** November 26, 2026, Phase 6
**Browser used:** Google Chrome 153 (headless, scripted with Playwright)

## Summary

| Area | Result |
|---|---|
| Responsive layout | 144 page loads (12 pages × 6 widths × 2 themes): nothing scrolls sideways, no script errors, no missing files |
| Performance (throttled mobile) | Every page shows its main content in 2.0 s or less; zero layout shift; 156–279 KB per page |
| Accessibility checks | 0 issues after fixes; 4,330 text elements pass AA contrast in both themes |
| Keyboard | 710 focus stops checked; every one shows a visible focus outline after fixes |
| Interactions | Navigation, theme, timeline, copy email, gallery and all six demos behave as expected |
| SEO metadata | Every page has a title, description, canonical URL and Open Graph tags; structured data is valid |
| Confidential information | None found in code, images, image metadata or the résumé PDF |
| Console | No errors or warnings on any page |

## 1. Responsive layout

Checked at widths of 360, 390, 768, 1024, 1440 and 1920 px, in light and dark themes, on every page:

- no horizontal overflow (page width never exceeds the screen)
- no JavaScript errors
- no failed requests (all CSS, JS, fonts and images load)

Screenshots were also reviewed by eye at 390 px and 1440 px.

## 2. Performance

**These are not Lighthouse scores.** Lighthouse isn't installed in the build environment and couldn't be downloaded, so the same core metrics were measured directly in Chrome. The test emulated a mid-range phone (412 px wide) on a slow connection, using roughly Lighthouse's mobile settings: 150 ms latency, 1.6 Mbps download, CPU slowed 4×, cache off.

| Page | First paint | Largest paint | Layout shift | Blocking time | Requests | Transfer |
|---|---|---|---|---|---|---|
| index.html | 1.1 s | 2.0 s | 0.00 | 27 ms | 13 | 182 KB |
| resume.html | 0.7 s | 0.7 s | 0.00 | 0 ms | 11 | 156 KB |
| projects/academic-projects.html | 0.9 s | 0.9 s | 0.00 | 61 ms | 13 | 178 KB |
| projects/attendance-kpi.html | 1.0 s | 1.0 s | 0.00 | 182 ms | 16 | 230 KB |
| projects/auditflow.html | 1.0 s | 1.0 s | 0.00 | 39 ms | 17 | 279 KB |
| projects/document-management.html | 1.0 s | 1.0 s | 0.00 | 0 ms | 17 | 275 KB |
| projects/follow-up-center.html | 1.0 s | 1.0 s | 0.00 | 17 ms | 17 | 255 KB |
| projects/isms-portal.html | 1.0 s | 1.6 s | 0.00 | 2 ms | 17 | 278 KB |
| projects/risk-assessment.html | 1.1 s | 1.1 s | 0.00 | 57 ms | 17 | 275 KB |
| projects/roadshow-management.html | 0.9 s | 0.9 s | 0.00 | 0 ms | 14 | 206 KB |
| projects/salinlahi.html | 0.9 s | 0.9 s | 0.00 | 61 ms | 13 | 177 KB |
| projects/simplified-dms.html | 1.0 s | 1.0 s | 0.00 | 78 ms | 14 | 207 KB |

All pages are within Google's "good" thresholds: largest paint under 2.5 s, layout shift under 0.1 and blocking time under 200 ms.

What keeps the site light:

- Fonts are self-hosted and trimmed to Latin characters (4 files, about 30 KB each).
- Screenshots are WebP in two sizes (800 px and 1600 px). Browsers pick the right one, and images below the first screen load only when needed.
- Every image has explicit width and height attributes, so nothing jumps while loading.
- There are no frameworks or external requests. The whole site is 1.8 MB, of which 1.3 MB is images.

## 3. Accessibility (WCAG 2.2 AA principles)

Automated checks run on every page, in both themes, at 390 px and 1440 px:

| Check | Result |
|---|---|
| Page language, page titles | Pass |
| Image alternative text | Pass (decorative images use empty alt) |
| Image dimensions | Pass |
| Links and buttons have accessible names | Pass |
| Form fields have labels | Pass |
| Unique ids; `aria-controls` / `aria-labelledby` targets exist | Pass |
| One `h1` per page; no skipped heading levels | Pass (fixed, see below) |
| Text contrast, 4.5:1 normal / 3:1 large | Pass, 4,330 text elements |
| Target size, 24 × 24 px minimum (WCAG 2.2, 2.5.8) | Pass (fixed, see below) |

Keyboard and focus:

- Tabbed through every page in both themes (710 focus stops). Each focused element has a visible outline.
- Skip-to-content link is first in tab order and appears on focus.
- Mobile menu: opens with Enter, closes with Esc, and returns focus to the menu button.
- Screenshot viewer uses a native modal dialog. Focus moves into it and returns to the screenshot you opened when it closes. Works with ←, →, Home, End and Esc.
- Demos keep focus on the control you used after each update, and announce results to screen readers through a live region.
- Timeline months are buttons with `aria-expanded`.

Motion and fallbacks:

- With "reduce motion" turned on, all reveal animations and transitions are off and content is visible immediately.
- With JavaScript turned off, navigation links still show, content is visible, and each demo says it needs JavaScript.

### Fixed in this phase

1. **Demo detail headings skipped a level** (h2 → h4). Changed to h3.
2. **Attendance demo name buttons were narrower than 24 px** (for example "Eli"). They now have a 44 px minimum width.
3. **The date field in the follow-up demo had no visible focus outline** when reached by keyboard. All demo form fields now show the focus outline.
4. **The résumé page was missing** its canonical URL and Open Graph tags. Added.
5. **The homepage description was 179 characters**, so search results would cut it off. Shortened to 141.
6. **The image viewer's main image had no default dimensions.** Added.

## 4. Interactions

| Feature | Checked |
|---|---|
| Navigation | Highlights the current section; smooth scrolling; mobile menu opens and closes (button, Esc, link, outside click) |
| Theme | Follows the system setting on first visit; the toggle switches and is remembered after reload; no flash of the wrong theme |
| Timeline | Months expand and collapse; progress line and active month follow scrolling |
| Copy email | Copies the address and announces "Email copied to clipboard."; falls back to an older copy method where the clipboard API isn't available |
| Gallery | Opens at the right image; previous and next wrap around; counter, captions and thumbnails work; swipe on touch; Esc closes |
| DMS demo | Search, classification and status filters; approval through all 5 levels publishes the document; archive and restore; reset |
| AuditFlow demo | Filters by department, status and rating; respond, close and reopen; totals, completion rate and department bars update |
| ABRA demo | Likelihood × impact scoring (e.g. 5 × 5 = 25, Critical); level filter; matrix; treatment change |
| Attendance demo | Month switch; daily records per person; KPI report generated and cleared when the month changes |
| Follow-up demo | Dates are correct for each criticality, including across a year boundary (Dec 30 → Jan 2) |
| Portal demo | Access per system changes the visible tabs; the "no systems" state; reset |
| Links | Every internal link and `#anchor` on every page resolves |

## 5. SEO and sharing

- Unique title and description on all 12 pages (titles 27–67 characters, descriptions 87–156).
- Canonical URLs and Open Graph and Twitter card tags, pointing to `https://c23-2075-433-droid.github.io/`.
- Open Graph image: `assets/images/og-image.png` (1200 × 630).
- Person structured data (JSON-LD) on the homepage. It is valid and uses only verified details: name, school, email, GitHub and skills.
- `sitemap.xml` (valid XML, 12 URLs) and `robots.txt`, which points to the sitemap.

## 6. Privacy and confidentiality

- **Screenshots:** 24 of the 51 original screenshots are used. Browser bars and the taskbar are cropped out, and names, email addresses, document titles, audit figures and business records are blurred. A text-recognition pass over every published image found no readable names or email addresses. The only remaining address is the generic placeholder `name@ydc.com.ph` in an empty form field.
- **Excluded entirely:** real audit findings and auditor's reports, the attendance sheet with employee data, and screens that were mostly personal data.
- **Image metadata:** none (no EXIF or XMP) in any of the 50 image files.
- **Code search:** no company email domains, internal URLs, Apps Script deployment links, student IDs, phone numbers, home address, passwords or tokens in any HTML, CSS, JS, XML or text file. HTML comments are section markers only.
- **Documents:** the only PDF is the résumé. It has no phone number or home address. The narrative report, certificate and appraisals are **not** in the site files.
- **Demo data** (`data/demo-data.js`) is invented: a fictional company, departments, people, documents, findings and assets.

## 7. What could not be tested here

- **Firefox and Safari.** Only Chrome is available in the build environment. The site uses standard features those browsers support (CSS custom properties, grid, `<dialog>`, container queries, `color-mix()`, IntersectionObserver), but it should be opened in both at least once before launch.
- **Real phones and screen readers.** Touch and screen-reader behaviour was checked through emulation and the accessibility tree, not on real devices or with NVDA, VoiceOver or TalkBack. A quick check on your own phone is recommended.
- **Official Lighthouse scores.** Run Lighthouse in Chrome DevTools on the live GitHub Pages site to get them. Metrics on the live site can differ slightly from the local measurements above.
- **The live site itself.** Canonical URLs, the sitemap and social previews can only be confirmed once the site is published at its final address.
