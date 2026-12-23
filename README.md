# ILoveResume

Write a résumé in the browser, watch the page take shape, and save it as a PDF. There is no account and no server.

![The home page with an example résumé](docs/home.png)

![The editor, with a note about a vague line](docs/editor.png)

## What it does

- **Live page.** An A4 page beside the form updates as you type and marks where page two starts.
- **Four layouts, six colours, sans or serif.** One layout has a photo.
- **Notes as you write.** It points out missing dates, jobs that end before they start, vague openings such as
  "Responsible for", long lines, and work without a single number.
- **Job match.** Paste an advert to see which of its words your résumé already uses and which are missing. This compares
  words. It does not predict how an employer's software will score you.
- **Several résumés.** Copy one for each application. Deleting can be undone until you leave the page.
- **Real text in the PDF.** Text can be selected and searched, and links work.

Résumés are kept in this browser's storage. Clearing site data deletes them, so use **Export** to keep a copy or move to
another computer.

## Run it

```bash
cd client
npm install
npm run dev
```

`npm test` runs the logic tests, `npm run lint` checks the code and `npm run build` writes a static site to `client/dist`.
Any static host works if it serves `index.html` for unknown paths; `client/vercel.json` does this for Vercel (set the
project's root directory to `client`).

## Where things are

| Path | What it holds |
| --- | --- |
| `client/src/Resume.jsx`, `resume.css` | The printed page and its layouts |
| `client/src/pages/` | Home, list, editor and viewer |
| `client/src/lib/resume.js` | Data shape, checks, job match, import rules |
| `client/src/lib/store.js` | Saving in the browser |

Fonts: Gabarito, Source Sans 3 and Source Serif 4, all under the SIL Open Font License.
