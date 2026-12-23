# Flow Plan

**My Corporate Plan and AI Transition Roadmap**, by Tan Kian Boon (Sky Tan). A keynote-style web presentation about why Singapore SMEs and MNCs struggle with digital transformation and AI, and how to lead them through it.

[Open the presentation](https://slovius.github.io/it-operations-lab/)

## Presenting

Press **Present** for full screen, then use the left and right arrow keys (or Page Up and Page Down on a clicker). Press **Esc** to leave. The page also works by scrolling, on phones, and with reduced motion. Without WebGL it shows a still picture in place of the 3D threads.

| File | What it holds |
|---|---|
| `index.html`, `flow-plan.css`, `flow-plan.js` | The presentation, its styling and its controls |
| `flow-scene.js` | The 3D scenes (Three.js with custom GPU shaders) |
| `vendor/`, `assets/` | Three.js, the Mona Sans font and images, all served from this site |
| `research.md` | Sources and notes behind the figures |

To preview locally, run `python -m http.server` and open `http://localhost:8000`.
