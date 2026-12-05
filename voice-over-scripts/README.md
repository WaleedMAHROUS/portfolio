# Voice-over scripts

One file per view, English and Arabic (Modern Standard Arabic). Each file has only a STYLE section and a SCRIPT section, ready for Gemini TTS.

Supported tags used: <pause>, <breath>. Add <tsk> only if you want it.

Recording to site mapping. Save each recording as MP3 at the path shown, then list it in data/audio.json. The Listen button appears on a view only when its file is listed.

| Script | View key | Save as |
|---|---|---|
| 01_welcome | globe | audio/{lang}/globe.mp3 |
| 02_expertise | expertise | audio/{lang}/expertise.mp3 |
| 03_journey | journey | audio/{lang}/journey.mp3 |
| 04_credentials | credentials | audio/{lang}/credentials.mp3 |
| 05_tools | tools | audio/{lang}/tools.mp3 |
| 06_contact | contact | audio/{lang}/contact.mp3 |
| 07_cv | cv | audio/{lang}/cv.mp3 |

Example data/audio.json after recording English welcome:

    {"en": {"globe": "audio/en/globe.mp3"}, "ar": {}}
