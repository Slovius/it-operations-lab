# Where an AI implementation lead can make a difference
Research for Tan Kian Boon (Sky Tan) · 20 December 2026

## What the evidence actually says

1. **Digital access is widespread; breadth and AI integration are different.** IMDA reported that 96.4% of Singapore SMEs adopted at least one of six digital areas in 2025. SMEs averaged 2.5 areas compared with 5.1 for non-SMEs. AI adoption reached 23.4% for SMEs, up from 14.5% in 2024, versus 70.4% for non-SMEs in 2025. Neither adoption measure establishes how effectively an individual firm uses the technology. [IMDA, Singapore Digital Economy Report 2026, Figures 7–8](https://static1.squarespace.com/static/5530dddfe4b0679504639dc1/t/6ae36343db79c10b584e231a/1793286979049/Singapore%2Bdigital%2Beconomy%2Breport%2B2026.pdf#page=11).
2. **Ownership and expertise matter.** MOM surveyed 2,560 private-sector establishments with at least 10 employees in Jan–Mar 2026. Reported stages: 11.3% employee use, 7.4% planned/planning, 6.0% piloting and 3.8% integrated into core processes. The latter is a share of firms covered, not of the 28.5% that had started. The most common adoption constraints included implementation cost (44.9%), shortage of expertise (42.4%), integration (37.4%), unclear strategy or understanding (32.3%) and privacy/security (29.1%). [MOM release](https://www.mom.gov.sg/newsroom/press-releases/2026/0430-adoption-of-ai-among-firms) and [full report, Charts 3–4](https://stats.mom.gov.sg/iMAS_PdfLibrary/mrsd-Adoption-of-Artificial-Intelligence-Adoption-Among-Firms.pdf#page=9). MOM and IMDA use different survey scopes and definitions; don't compare their headline rates as a time series.
3. **International context, not a global headcount.** In a representative 2024 OECD survey of 5,000+ SMEs across seven countries, 50% of non-users cited staff skills, 54% cited legal/regulatory or copyright concerns and 52% were concerned about information sent into models. Work suitability was also a barrier for 57%: AI is not always the answer. The separate OECD 2026 D4SME survey still identified skills, maintenance costs and time constraints, but its 12-country sample was non-representative. [OECD 2025 study](https://www.oecd.org/en/publications/generative-ai-and-the-sme-workforce_2d08b99d-en.html) · [OECD 2026 survey](https://www.oecd.org/en/publications/empowering-smes-in-the-age-of-ai_bf5a9816-en.html).
4. **Adoption varies by function.** In IMDA’s 2025 survey of around 500 firms already using AI, 43% said they used it in customer service, 40% in finance/accounting, 34% in sales/business development, 33% in marketing/communications and 29% in operations/supply chain. These denominators exclude non-adopters, and operations is not equivalent to manufacturing production. [IMDA 2025 report, Figure 10](https://www.imda.gov.sg/-/media/imda/files/about/resources/corporate-publications/annual-report/imda-sgde-report-fy2024-2025.pdf#page=16).

## Where I would look first in Singapore

| Sector | 2025 AI adoption among sector enterprises | Discovery hypothesis, not a diagnosis |
|---|---:|---|
| Transportation & storage | 11.4% | Inspect quote turnaround, stock visibility, handoffs and proof-of-delivery queries. |
| Wholesale trade | 15.3% | Sample emailed orders, mismatched supplier invoices and pricing approvals. |
| Manufacturing | 18.0% | Start with read-only inspection and downtime records; check for reliable labels and owner sign-off. |
| Retail trade | 18.9% | Compare slow or repeated service requests and the time spent getting campaign content approved. |

Source: [IMDA 2026 report, Figure 11](https://static1.squarespace.com/static/5530dddfe4b0679504639dc1/t/6ae36343db79c10b584e231a/1793286979049/Singapore%2Bdigital%2Beconomy%2Breport%2B2026.pdf#page=14). These sectors have plausible use cases and lower adoption than Singapore's 23.5% all-enterprise rate. Lower adoption is not inherently a problem; task suitability and economics should decide. No company is classified as currently behind without direct evidence from that company.

## Named precedents and their limits

- **Nanyang Inc:** fragmented systems and manual coordination were reported before transformation. IMDA's case reported an 82% reduction in website enquiry handling time in its chatbot pilot, then 67% less order-processing time after the wider platform. [IMDA case study](https://www.imda.gov.sg/-/media/imda/files/news-and-events/media-room/media-releases/2025/10/fs-sgde-report-2025.pdf#page=2).
- **Far East Flora:** a public example of AI-assisted campaign management and content creation. Estimated 5–10% higher marketing returns without greater spend and at least 50% less content creation time. **The Canary Diamond Co** addressed sales-associate training difficulties with AI-assisted training and product information; the source did not give a conversion uplift. [Enterprise Singapore retail cases](https://www.enterprisesg.gov.sg/resources/media-centre/news/2026/may/more-digital-and-ai-tools-for-local-retailers-to-train-staff-improve-operations-and-revenue).
- **Toh Thye San Farm:** Enterprise Singapore reported 20% higher order accuracy and up to eight labour hours saved per mistake avoided after AI-enabled order processing. Do not generalise this to production yield. [Enterprise Singapore food industry case](https://www.enterprisesg.gov.sg/resources/media-centre/news/2026/february/spore-food-manufacturers-to-get-boost-in-digital-solutions-under-refreshed-plan-amid-ai-advances).
- **Customer support field evidence:** the published study of 5,172 agents found 15% more issues resolved per hour on average, with heterogeneous effects and small quality declines among some of the most experienced workers. [Brynjolfsson, Li and Raymond, QJE 2025](https://doi.org/10.1093/qje/qjae044). Case outcomes and research findings are not Sky’s outcomes, targets, or guaranteed results.

## What I would run as a pilot

| Function | What can go wrong today | Assisted workflow with controls | Pilot success measure |
|---|---|---|---|
| Sales | A same-day quote is buried; an unverified price or availability promise is sent. | Flag deadlines and gather fields, but route to a human to verify stock, price and reply. | First-response and quote turnaround, qualified-to-won conversion. |
| Customer service | A case is bounced between teams until it breaches the SLA. | Summarise and flag urgency; let the agent use approved sources and own the reply. | Issues resolved/hour, response time, missed escalations. |
| Marketing | Staff spend time rewriting or publish unsupported claims. | Draft against an approved brief and flag missing evidence or consent; editor approves. | Draft cycle time, rejected claims and incremental lift in a controlled test. |
| Finance | A mismatch sits unnoticed or leads to rework or overpayment. | Extract fields, compare with the PO using a rule and queue exceptions; finance approves. | Cost/invoice, mismatch recall, false holds and rework. |
| Production | A recurring defect is spotted late; scrap or rework accumulates. | Summarise inspection logs and flag thresholds; QA owns investigation and release. | Time-to-flag, missed and false alarms, scrap/rework. |

Run a read-only pilot with an accountable business owner, controlled access, a manual baseline, held-out examples, and sign-off from the relevant teams. Compare AI-assisted against manual and rules-only methods where appropriate; measure time **and** errors, collect reviewer overrides, estimate total integration and upkeep costs, and expand only after thresholds are met. Stop if the tool doesn't beat a simpler approach or creates unacceptable risk. The public Workflow Lab replays suggestions on fictional examples; its timing is an illustration, not operating ROI.

**The hiring case:** Sky brings 10+ years in IT, Microsoft 365 migration for ~80 employees, Dynamics NAV and Business Central support for ~50 users, and hands-on delivery of AI-assisted endpoint tools. The portfolio shows how he would use that blend of infrastructure, business systems, and automation experience to lead a measurable pilot.
