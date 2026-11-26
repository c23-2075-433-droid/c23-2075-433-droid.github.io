# Jhesza Mhei Daquis — Portfolio

A static portfolio website built with plain HTML, CSS and JavaScript. It has no frameworks, no build step, no backend and no external requests, so it runs on any static host. These instructions are for GitHub Pages.

- **Planned address:** `https://c23-2075-433-droid.github.io/` (see [Changing the site address](#changing-the-site-address) if you use a different repository name or a custom domain)
- **Size:** about 1.8 MB, 1.3 MB of which is images
- **Testing:** see `QA-REPORT.md`

---

## Contents

1. [Preview on your computer](#1-preview-on-your-computer)
2. [Publish on GitHub Pages](#2-publish-on-github-pages)
3. [After publishing: checklist](#3-after-publishing-checklist)
4. [Changing the site address](#changing-the-site-address)
5. [Folder structure](#4-folder-structure)
6. [Updating content](#5-updating-content)
7. [Implemented features](#6-implemented-features)
8. [Remaining items and limitations](#7-remaining-items-and-limitations)

---

## 1. Preview on your computer

**Easiest:** double-click `index.html`. The site works when opened as a file.

**Closest to the live site:** serve the folder locally.

```bash
cd portfolio
python -m http.server 8000      # macOS/Linux may need: python3 -m http.server 8000
```

Then open <http://localhost:8000>. In VS Code, the **Live Server** extension does the same thing.

Opened as a file, the copy-email button uses an older copy method. It works normally on the live site and on localhost.

---

## 2. Publish on GitHub Pages

> Don't publish until you're happy with the content. The repository will be **public**, so anyone can see its files. The site was built for that: screenshots are redacted, the demo data is fictional, and the narrative report, certificate and appraisals are not included. Don't add them later.

### Option A — in the browser (no Git needed)

1. Sign in to GitHub as **c23-2075-433-droid**.
2. Click **New repository**.
   - **Repository name:** `c23-2075-433-droid.github.io` (exactly your username plus `.github.io`)
   - **Visibility:** Public
   - Leave "Add a README" unticked.
   - Click **Create repository**.
3. On the empty repository page, click **uploading an existing file**.
4. Open the unzipped `portfolio` folder, select **everything inside it** (not the folder itself), and drag it into the upload area. `index.html` must end up at the top level of the repository, not inside a `portfolio/` folder.
   - Some browsers don't upload folders by drag and drop. If folders go missing, use Option B, or GitHub Desktop.
5. Scroll down and click **Commit changes**.
6. Go to **Settings → Pages**.
   - **Source:** Deploy from a branch
   - **Branch:** `main`, folder `/ (root)`
   - Click **Save**.
7. Wait one to three minutes, then open <https://c23-2075-433-droid.github.io/>. The Pages settings page shows the live link once it's ready.

### Option B — with Git

```bash
cd portfolio
git init
git add .
git commit -m "Publish portfolio"
git branch -M main
git remote add origin https://github.com/c23-2075-433-droid/c23-2075-433-droid.github.io.git
git push -u origin main
```

Then do step 6 from Option A.

### Updating the live site later

- **In the browser:** open the file on GitHub, click the pencil icon, edit, then **Commit changes**. To replace files, use **Add file → Upload files**.
- **With Git:** `git add .`, then `git commit -m "Update …"`, then `git push`.

The site updates one to three minutes after each commit.

---

## 3. After publishing: checklist

- [ ] Open the site on your phone, and in **Firefox** and **Safari** if you can. Only Chrome was available for testing.
- [ ] Run **Lighthouse**: in Chrome, right-click → Inspect → Lighthouse → Analyze page load. Do this on the homepage and one case study.
- [ ] Click **Download PDF** in the résumé section and check the file opens.
- [ ] Paste the site link into a chat or social post to check the preview image and text.
- [ ] Optional: add the site to **Google Search Console** and submit `https://c23-2075-433-droid.github.io/sitemap.xml`.
- [ ] Add the site link to your GitHub profile and your résumé.

---

## Changing the site address

The full address appears in the canonical and sharing tags, `sitemap.xml`, `robots.txt` and the homepage's structured data. Page-to-page links are relative, so they work at any address.

**If you use a custom domain**, replace `https://c23-2075-433-droid.github.io/` everywhere with your real address, keeping the trailing `/`:

- **VS Code:** Edit → Replace in Files (Ctrl+Shift+H).
  - Find: `https://c23-2075-433-droid.github.io/`
  - Replace with: your address, for example `https://yourname.github.io/`
  - Click **Replace All**.
- **Terminal (macOS/Linux):**

  ```bash
  grep -rl "https://c23-2075-433-droid.github.io/" . | xargs sed -i '' 's#https://c23-2075-433-droid.github.io/#https://yourname.github.io/#g'
  ```

  On Linux, use `sed -i` without the `''`.

**If you use a repository with a different name** (for example `portfolio`), the address becomes `https://<username>.github.io/portfolio/`. Replace the address as above with that one. Also edit `404.html`, which links to `/`: change both links to `/portfolio/` and the asset paths to `/portfolio/assets/...`.

---

## 4. Folder structure

```text
portfolio/
├── index.html               Homepage: hero, about, projects, experience, skills, education, résumé, contact
├── resume.html              Résumé preview (prints to a one-page A4 PDF)
├── 404.html                 "Page not found" (self-contained)
├── projects/                Ten case studies
│   ├── document-management.html   auditflow.html   risk-assessment.html   isms-portal.html
│   ├── attendance-kpi.html   simplified-dms.html   roadshow-management.html   follow-up-center.html
│   └── salinlahi.html   academic-projects.html
├── css/
│   ├── base.css             Fonts, colour tokens (light and dark), reset, type styles
│   ├── layout.css           Header, navigation, sections, footer
│   ├── components.css       Buttons, project cards and list, timeline, skills, contact, animations
│   ├── case-study.css       Case-study layout, screenshot gallery and viewer
│   ├── demos.css            Interactive demos
│   └── resume.css           Résumé screen and print styles
├── js/
│   ├── theme.js             Light/dark toggle (the first theme is set by a small script in each page's <head>)
│   ├── main.js              Mobile menu, active section, scroll reveals, copy email
│   ├── timeline.js          Experience timeline
│   ├── gallery.js           Screenshot gallery and full-screen viewer
│   └── demos.js             The six demos
├── data/demo-data.js        Fictional data used by the demos
├── assets/
│   ├── fonts/               Inter (WOFF subsets) and license files
│   ├── images/profile/      Portrait
│   ├── images/projects/     Redacted screenshots, <name>-800.webp and <name>-1600.webp
│   ├── images/og-image.png  Link-preview image (1200 × 630)
│   └── documents/           Jhesza-Daquis-Resume.pdf
├── favicon.svg   robots.txt   sitemap.xml
├── README.md                This file
└── QA-REPORT.md             Testing report
```

---

## 5. Updating content

### Text

Edit the HTML files directly. Homepage sections are marked with comments such as `<!-- Projects -->`. Each case study is a normal HTML page in `projects/`.

### Résumé

1. Edit `resume.html`.
2. Open it in Chrome and press Ctrl+P / Cmd+P.
   - **Destination:** Save as PDF
   - **Paper:** A4
   - **Margins:** Default
   - **Options:** tick *Background graphics*
3. Save the result as `assets/documents/Jhesza-Daquis-Resume.pdf`, replacing the old file.

The print layout keeps it to one page. If new content pushes it onto a second page, shorten the text rather than shrinking it.

### Adding or replacing screenshots safely

Before adding any screenshot from a company system:

1. **Check for:** names, emails, usernames, internal URLs, document titles or codes, audit findings, figures, signatures and the browser's address bar.
2. **Crop** away the browser and the taskbar. **Blur strongly** anything sensitive. A light blur on text can sometimes be reversed, so use a heavy blur or a solid box.
3. **Export as WebP** at 1600 px wide and 800 px wide. Name the files `<name>-1600.webp` and `<name>-800.webp`, and put them in `assets/images/projects/<project>/`. Use [Squoosh](https://squoosh.app), quality about 80. Exporting a new file also removes hidden camera and location data.
4. **Add it to the page's gallery** by copying an existing `<li data-view="…">` block in that case study. Update the image paths, `width`/`height`, `data-w`/`data-h`, the caption and the `alt` text.

### Demos

The fictional data is in `data/demo-data.js`, with one section per demo. Keep it fictional: no real names, departments or records. The behaviour is in `js/demos.js`. Every demo must keep its notice and its **Reset demo** button.

### Colours and type

All colours are variables at the top of `css/base.css`. `:root` holds the light theme and `:root[data-theme="dark"]` the dark one. Check contrast (at least 4.5:1 for text) if you change them.

### Animations

Add `data-reveal` to an element to fade it in on scroll. Add `style="--i:1"`, `2`, `3` and so on to stagger a group. Animations are turned off automatically for visitors who ask their system for reduced motion.

---

## 6. Implemented features

**Pages**

- Homepage with:
  - a sticky navigation that highlights the current section, plus a mobile menu
  - a hero with your portrait, introduction and verified statistics (500 hours, 8 outputs, 2026)
  - About, and Projects (the governance-suite feature, two cards, a numbered list, the SALINLAHI block and academic and creative work)
  - an interactive Experience timeline, Skills linked to projects, and Education and Résumé cards
  - Contact with a copy-email button
- Ten case studies with a spec summary (role, period, stack, status), an "On this page" menu that tracks your position, and previous/next links.
- A résumé page and a one-page A4 PDF.
- A 404 page.

**Interaction**

- Light and dark themes: follows the system setting, remembers the visitor's choice, never flashes the wrong theme.
- Screenshot galleries with a full-screen viewer: previous and next, counter, thumbnails, keyboard control, swipe, and focus that returns where it started.
- Six demos with fictional data, each with a notice and a reset button: DMS library and approvals, AuditFlow CAR registry and dashboard, ABRA risk scoring and matrix, Attendance KPI report, Follow-Up timing calculator, Portal access matrix.
- Scroll reveals and timeline progress, using native browser features only, with reduced-motion support.

**Quality**

- Responsive from 360 px to 1920 px.
- WCAG 2.2 AA principles: semantic HTML, skip link, visible focus, labelled controls, AA contrast in both themes, 24 px minimum targets, screen-reader announcements.
- Self-hosted fonts, WebP images in two sizes, lazy loading, explicit image sizes, zero layout shift.
- Unique titles and descriptions, canonical URLs, Open Graph and Twitter cards, Person structured data, sitemap and robots.txt.
- Privacy: 24 redacted screenshots with no image metadata, no confidential documents, and no phone number or home address anywhere.

---

## 7. Remaining items and limitations

**Waiting on you**

- [ ] **Confirm the SALINLAHI page can list the team's full names and the target audience** (Kindergarten to Grade 3).
- [ ] **Read through the résumé wording and the About text** (both were drafted from your CV and report).
- [ ] *Optional:* a **higher-resolution portrait**. The CV photo is 156 px, so it's shown small (64 px). A larger photo would allow the big portrait from the original design.
- [ ] *Optional:* a **LinkedIn** link, added to the Contact section and the résumé.
- [ ] *Later:* SALINLAHI **screenshots, gameplay video and a build link** when the team is ready to share them.

**Known limitations**

- **Browsers and devices:** tested only in Chrome. Firefox, Safari, real phones and screen readers haven't been tested (see `QA-REPORT.md`).
- **Speed scores:** measured in Chrome, but not with Lighthouse itself. Run Lighthouse on the live site.
- **Screenshot coverage:** 24 of 51 screenshots are used. Screens with real audit findings or employee data are left out on purpose. The Attendance KPI case study shows only the custom menu, with the data blurred.
- **Undocumented details:** the Simplified DMS has no exact dates in the report, so its period reads "2026". Some ABRA, Roadshow and Follow-Up screenshots show test data, and their pages say so.
- **Demo simplifications:** the demos are simplified recreations. ABRA's likelihood × impact formula and the attendance demo's 95% target are labelled as examples, not the original systems' rules.
- **Certificate:** the internship certificate is mentioned in text only and isn't displayed.
