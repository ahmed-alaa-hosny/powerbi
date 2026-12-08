# BI-Weg

A Power BI trainer for one person, built the way the German trainer next door was built.

Open `index.html`. There is no build step, no server and no account: four static files, progress in the browser.

- `index.html` — the shell
- `style.css` — the look, shared with the German app so the two feel like one thing
- `data.js` — every question, lesson and answer reason, bilingual
- `app.js` — the engine: study card, checking, feedback, spaced review, streak, save code
- `data/` — the anonymised hospital dataset the build track uses (admissions, patients, departments, outpatient visits)

Progress is saved in the browser only. Settings has a save-and-restore code for moving it between phones.

Nothing in here claims professional Power BI use. The dashboard built in the build track is what makes that claim true.
