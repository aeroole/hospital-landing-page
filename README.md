# Piyavejj Bowin Hospital

Responsive static hospital website with six pages: Home, About, Medical Services, Service Standards, Statistics, and Contact/Directions.

## Local preview

From this directory:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Open http://127.0.0.1:8765/. No frontend dependencies or build step are required to serve the website.

## Editing

- `assets/modern.css`: responsive layout and shared visual styling.
- `assets/modern.js`: mobile navigation, photo dialog, service-standard anchors, and keyboard-accessible chart selection.
- Image skeletons follow actual image loading/decoding, including load failures. Content reveals once as it enters the viewport; chart bars and labels animate in month order, and clinic table values count up. Reduced-motion preferences show final content immediately; source data and static chart remain available without JavaScript.
- `scripts/build_pages.py`: shared templates and source content for the six generated root HTML pages. Run `python scripts/build_pages.py` after changing templates.
- `assets/photo/bowin-evening-hero.png`: generated background based on the selected visual concept and supplied hospital image. All text, navigation and panels are real HTML/CSS.
- `assets/stock/originals/`: user-provided original stock photography.

The previous root page HTML is saved locally under `design/pre-modern-implementation/` and remains available in Git history. Earlier Classic, Luxury, Premium and Premium 4.1 variants remain in their original folders. Local design research and generated concept previews under `design/` are excluded from Git.

## Content scope

Hospital service, contact, address, map coordinates and standard descriptions were carried over from the existing local project. The statistics page explicitly presents January–June 2568 data from the existing source, not live statistics. Contact and directions link to the existing phone numbers, email, Facebook page, and Google Maps coordinates. Appointment inquiries use contact channels; the site does not claim an online appointment has been confirmed.

Google Fonts and the embedded Google Maps require internet access. System fonts and direct map links are available as fallbacks.

## Validation

Desktop (1440 px) and mobile (390 px) browser checks cover all six pages, responsive overflow, image loading, navigation, accordions, photo viewer, keyboard chart interaction and data tables. Additional motion checks cover slow/failed image loads, intermediate and final chart values, one-time animation, reduced-motion preferences, and static values without JavaScript. Results and screenshots are kept locally under `design/implementation-review/`. Local file and fragment references have also been checked. No public deployment was performed.
