# Waleed Mahrous, portfolio

Bilingual (English and Arabic, RTL) static portfolio. No build step.

## Run locally

    python3 -m http.server 8000

Open http://localhost:8000 . Opening index.html directly from disk will not work, because the pages load JSON data files.

## Structure

- `index.html`, `css/style.css`, `js/*.js`: the site.
- `data/content.en.json`, `data/content.ar.json`: all text. Edit these to change content.
- `data/shared.json`: contact details, globe markers and arcs, tool links.
- `data/land.json`: land points for the globe.
- `data/audio.json`: voice-over files (a Listen button appears only for files listed here).
- `assets/`: images, self-hosted IBM Plex fonts (SIL OFL, licence included), tool previews.
- `cv/`: generic CV PDFs, English and Arabic.
- `voice-over-scripts/`: scripts in STYLE and SCRIPT format.

## Notes

- The Arabic CV PDF embeds the Thmanyah typeface under its document-embedding terms. The font files are not part of this repository and must not be added to it.
- Tool previews in `assets/tools/` are first-screen captures of the author's own tools.
- StopBIRDSTRIKE tools are independent training and screening material, not an ICAO publication and not endorsed by ICAO.
