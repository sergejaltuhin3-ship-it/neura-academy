# Как сделать видеоуроки для нового курса

Так сделаны видео для курсов «ИИ за один вечер», «Мультик с ИИ», «Первые заказы на ИИ-услуги» (08.12.2026).

1. `node make_plan.js ..\otmetki-site-school\school\courses2.js` — список фраз и план кадров.
2. `powershell -ExecutionPolicy Bypass -File tts.ps1` — озвучка голосом Windows (Irina), файлы в `audio`.
3. Длительности: для каждого файла в `audio` записать длину в `durations.json` (ffprobe), формат `{"i1_0_0.wav": 4.2, ...}`.
4. `python server.py`, открыть в браузере `http://127.0.0.1:8091/render.html` и дождаться заголовка DONE — кадры в `frames`.
5. `python assemble.py` — готовые mp4 в `out`, их скопировать в `otmetki-site-school\school\videos`.

Цвет курса задаётся в начале `render.html` (строка ACC).
