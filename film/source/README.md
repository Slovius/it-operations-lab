# Film source

- `script.json`: the narration. Edit the words here.
- `voice.py`: makes `voice_m.wav` (male), `voice_f.wav` (female) and `cues.json` (shared timings). Needs `pip install kokoro-onnx soundfile`, plus `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the kokoro-onnx GitHub releases in this folder.
- `music.py`: makes the score and mixes it with each voice into `mix_m.wav` and `mix_f.wav`. The site uses the male version.
- `film.html`, `flow.js`, `world.js`: the pictures. Copy `three.module.js` and `three.core.js` from Three.js 0.188 into `three/`.
- `cap.js`: with `python -m http.server 8000` running at the project root, `node cap.js frames 0 5530 30 picture.mp4` renders the frames (needs Playwright and ffmpeg). Join with `mix_m.wav` using ffmpeg.
