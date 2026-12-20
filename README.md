# Workflow Lab

[Open the public demo](https://slovius.github.io/it-operations-lab/) · [Open the source](index.html)

One reusable intake and review pattern: **inspect the record → apply policy → suggest a route → human decides → measure the result**. Switch between supplier invoices, IT support, and customer requests without rebuilding the app.

1. Pick a process and run its two-record **manual** trial.
2. Run its **AI replay** trial. The public preview uses stored ChatGPT suggestions generated from the fictional fixtures; it does not claim live inference. Check the suggestion against the source and select the route yourself.
3. Compare elapsed time, throughput extrapolation, routing errors, missed exceptions, and estimated handling cost. Cost per record = (elapsed hours × entered labour rate ÷ record count) + entered per-record tool cost for assisted review.

All results measure this session only. Sample size is two per process; same-record repeats bias later runs. For a pilot, use larger, comparable samples, counterbalance the order, review error severity, and include model, rollout, maintenance, and rework costs before claiming savings.

## Optional: live model on your computer

With an existing local Ollama installation and an installed local model, run:

```bash
python demo_server.py --model YOUR_INSTALLED_MODEL
```

Open `http://127.0.0.1:8765`, choose **Start local AI trial**, and review the text the model generates. Model wait time counts toward the trial. With no compatible model running, the trial fails visibly and does not count. The runner binds to loopback and sends only bundled synthetic fixtures to the [Ollama Generate API](https://docs.ollama.com/api/generate). It neither installs models nor sends files or credentials.

## Design boundaries

No ERP or ticketing integration, no production data, no automated approvals, and no invented client results. The human decision is scored against a known fixture outcome, not against the model's opinion. The decision log stays in the browser tab. The previous recovery and restore scenario is retained as [Recovery Lab](recovery.html).
