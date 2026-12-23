# Film source

- `script.json`: the narration. Edit the words here.
- `voice.py`: makes `voice.wav` and `cues.json` (timings). Needs `pip install kokoro-onnx soundfile`, plus `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the kokoro-onnx GitHub releases in this folder. Used: `python voice.py af_heart 1.03 en-us`.
- `music.py`: makes the score and `mix.wav`, timed to `cues.json`.
- `film.html`, `flow.js`, `world.js`: the pictures. Copy `three.module.js` and `three.core.js` from Three.js 0.188 into `three/`.
- `cap.js`: with `python -m http.server 8000` running at the project root, `node cap.js frames 0 5488 30 picture.mp4` renders the frames (needs Playwright and ffmpeg). Join with `mix.wav` using ffmpeg.
