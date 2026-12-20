# IT Operations Portfolio Lab

An interactive, synthetic-data prototype for three common IT workflows: endpoint and recovery triage, purchase invoice controls, and service requests. Open `index.html` in any modern browser. No install, credentials, external dependencies or network access needed.

| Scenario | Try this | Expected outcome |
| --- | --- | --- |
| Infrastructure | Record a restore check for APP-02, then try again | The asset becomes verified and the action appears once in the decision log |
| Business applications | Match INV-201 and INV-202 | The exact match clears; the mismatched invoice remains on hold, with the variance shown |
| Service delivery | Triage RQ-301 and RQ-302 | Priorities are assigned from impact rules and recorded in the log |

Reset restores the original sample set. The decision log is for the current browser session only and is not a tamper-proof audit trail.

All organisations, records, and amounts are fictional. This independent portfolio prototype is not connected to any employer, Microsoft Dynamics 365 Business Central, or production network. It demonstrates workflow design and controls, not a production deployment or an official integration.
