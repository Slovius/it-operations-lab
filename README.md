# Flow Plan

**My Corporate Plan and AI Transition Roadmap**, by Tan Kian Boon (Sky Tan). A plain-English presentation on helping local SMEs and MNCs go digital and put AI to work.

[Open the presentation](https://slovius.github.io/it-operations-lab/) · [Open the technical lab](https://slovius.github.io/it-operations-lab/lab.html)

## Presenting

Press **Present** for full screen, then use the left and right arrow keys (or Page Up and Page Down on a clicker). Press **Esc** to leave. The page also works by scrolling, on phones, and with reduced motion. Without WebGL it shows a still picture in place of the 3D threads.

| File | What it holds |
|---|---|
| `index.html`, `flow-plan.css`, `flow-plan.js` | The presentation, its styling and its controls |
| `flow-scene.js` | The 3D threads (Three.js with a custom GPU shader) |
| `lab.html`, `workflow-scene.js`, `demo_server.py` | The technical lab and optional local AI runner |
| `vendor/`, `assets/` | Three.js, the Mona Sans font and images, all served from this site |

To preview locally, run `python -m http.server` and open `http://localhost:8000`.

## Flow Plan Lab

One reusable intake and review pattern: **inspect the record → apply policy → suggest a route → human decides → measure the result**. Switch between supplier invoices, IT support, and customer requests without rebuilding the app.

1. Pick a process and run its two-record **manual** trial.
2. Run its **AI replay** trial. The public preview uses stored ChatGPT suggestions generated from the fictional fixtures; it does not claim live inference. Check the suggestion against the source and select the route yourself.
3. Compare elapsed time, throughput extrapolation, routing errors, missed exceptions, and estimated handling cost. Cost per record = (elapsed hours × entered labour rate ÷ record count) + entered per-record tool cost for assisted review.

All results measure this session only. Sample size is two per process; same-record repeats bias later runs. For a pilot, use larger, comparable samples, counterbalance the order, review error severity, and include model, rollout, maintenance, and rework costs before claiming savings.

## New Era AI Transformation: 5-Pillar Strategy

A practical framework by **Tan Kian Boon (Sky Tan)** for Singapore businesses adopting AI in everyday operations.

1. **Find the bottleneck.** Pick one recurring task where delays, errors, or repeat work cost the business money. Measure the starting point.
2. **Get the data ready.** Standardise the information the workflow needs, set access rules, and decide what must stay out of the AI tool.
3. **Redesign the workflow.** Let AI extract or summarise; let rules catch exceptions; keep a person accountable for decisions and approvals.
4. **Equip the team.** Give staff a simple playbook, an escalation path, and practice on realistic examples before changing live work.
5. **Measure, then scale.** Compare time, output, errors, and full cost against the baseline. Expand only when the gains hold without lowering quality.

**What an employer gets:** Someone who can turn a business bottleneck into a controlled pilot, bring IT and operations together, train the people doing the work, and show the numbers before asking for a wider rollout. Flow Plan Lab demonstrates the technique; it does not claim production savings.

## Visual layer

The animated workflow uses a bundled copy of [Three.js](https://threejs.org/). It honours reduced-motion settings and falls back to an inline illustration if WebGL or the module is unavailable. The timed trials work in either case.

## Evaluating a company pilot

The demo includes a live session dashboard, an item-by-item human review queue, a comparison of manual and assisted trial results, and a downloadable session decision log. The public version replays AI suggestions. The local runner can request live suggestions from an installed model; neither mode has authority to make a business decision.

For a company pilot: nominate one process owner, map a read-only export, remove unnecessary personal data, and run in shadow mode before changing the workflow. Establish quality and cost thresholds, record reviewer overrides, retain a manual fallback, and evaluate total deployment and support costs. The prototype does not configure company integrations, authentication, role separation, or persistent audit storage.

## Optional: live model on your computer

With an existing local Ollama installation and an installed local model, run:

```bash
python demo_server.py --model YOUR_INSTALLED_MODEL
```

Open `http://127.0.0.1:8765`, choose **Start local AI trial**, and review the text the model generates. Model wait time counts toward the trial. With no compatible model running, the trial fails visibly and does not count. The runner binds to loopback and sends only bundled synthetic fixtures to the [Ollama Generate API](https://docs.ollama.com/api/generate). It neither installs models nor sends files or credentials.

## Design boundaries

No ERP or ticketing integration, no production data, no automated approvals, and no invented client results. The human decision is scored against a known fixture outcome, not against the model's opinion. The decision log stays in the browser tab. The previous recovery and restore scenario is retained as [Recovery Lab](recovery.html).
