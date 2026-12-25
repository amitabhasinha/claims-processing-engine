# Design document V2 — Unified claims engine on TCG mcube

Dec 24, 2026 · Amitabha Sinha

## 1. Summary

The unified claims engine is built as an application on mcube, and its motor own-damage path starts from assets TCG Digital already has. mcube supplies data pipelines, the ontology and knowledge graph, AI and MLOps, GenAI search, agents and low-code screens. mcube Mobility, video inspection and AI Assist supply photo capture, remote inspection, damage detection and a severity-based cost rule. New code is limited to the insurance domain. This document maps all 130 functional requirements in the [FRS](FRS.md) to a component, and to where the [V2 prototype](https://github.com/amitabhasinha/claims-processing-engine/tree/v2) shows it.

**V2 against V1.** The life, health and shared-core designs are unchanged. The [V1 document](design-document-v1.md) and [V1 prototype](https://github.com/amitabhasinha/claims-processing-engine/tree/v1) stay as they were.

| Area                         | V1                                        | V2                                                                 | Sections   |
|------------------------------|-------------------------------------------|--------------------------------------------------------------------|------------|
| Motor photo capture          | Generic ezeXtend mobile forms             | mcube Mobility guided capture, stamped with place and time         | 3.2, 7     |
| Damage model                 | A model to be trained on AI 2.0 Workbench | AI Assist, retrained on a wider part list                          | 3.2, 7     |
| Repair or replace            | No rule defined                           | Severity score, limit and borderline band                          | 7.1        |
| Survey                       | Licensed surveyor only                    | Live video inspection first; licensed surveyor above the threshold | 7.1        |
| Internal damage              | Treated as detected by AI                 | Comes from garage strip-down, never from photos                    | 7.1        |
| Build plan and business case | No accuracy gate, no savings figure       | Accuracy gate in phase 1; savings held outside this copy                         | 11.2, 11.3 |
| Requirements covered | FRS 1.0: 125 functional requirements | FRS 1.1: 130, adding CMN-40, CMN-41 and MOT-30 to MOT-32 | 4, 7, 11 |
| Demonstration | Open any claim | Also guided journeys for health, life and motor | 11.4 |

### 1.1 Key design decisions

| \#  | Decision                                                                                                                            | Why                                                                                                                                |
|-----|-------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------|
| D1  | Model insurance in **mcube.ontology**: party, policy, product version, clause, cover, claim, reserve, payment                       | One semantic model for three lines; clause-level reasoning and explainability come from the ontology layer, not hand-written joins |
| D2  | Hold policy wordings as a **versioned clause library** in the knowledge graph; every rule cites a clause                            | Each decision traces to the clause in force on the loss date (CMN-18, CMN-20)                                                      |
| D3  | Run the claim lifecycle as **Genie microservices** orchestrated by the **mcube Agentic Plane**, with human-in-the-loop steps        | Reuses mcube’s microservice and agent runtime; adverse decisions always reach a person                                             |
| D4  | Use **AI 2.0 Workbench** (AutoML, MLOps, multimodal) for fraud scoring, document extraction and photo damage assessment             | Models get training, versioning and drift monitoring from the platform (CMN-21)                                                    |
| D5  | Build handler, provider and garage screens in **ezeXtend** low-code                                                                 | Business analysts change forms, checklists and letters without a release (CMN-39)                                                  |
| D6  | Use **Hybrid GenAI Search (RAG plus knowledge graph)** with private LLM hosting for summaries, letters and policy-wording questions | Answers stay grounded in the claim file and the clause library, with citations (CMN-22)                                            |
| D7  | Ingest policy admin, provider, garage and registry data with **MorpheX** pipelines; telematics through **mcube Edge**               | No custom ETL; streaming FNOL from connected cars reuses the edge stack                                                            |
| D8  | Start motor own damage from mcube Mobility, video inspection and AI Assist; a person decides whenever photos are not enough         | Capture, detection and costing exist already; low confidence, borderline severity and hidden damage still need a person            |

### 1.2 What is new code

New code is the insurance domain layer: the claim state machine, line calculators (life benefit, health bill audit, motor depreciation, MACT compensation), the clause library content, regulatory clocks and the letter templates. Section 11 phases it.

## 2. Solution architecture on mcube

The engine is a thin insurance layer between mcube’s low-code screens and its AI, ontology and data layers; channels sit above and the insurer’s core systems below.

![solution layers on mcube · new code in blue, existing TCG motor assets in green](images/design-document-v2/image1.png)

solution layers on mcube · new code in blue, existing TCG motor assets in green

Requests enter through the channels and ezeXtend screens, the claims domain applies insurance logic, and every call below it uses an mcube capability or an existing TCG motor asset rather than new code. MorpheX and Genie connect the stack to policy admin, finance, payments, registries and reinsurance.

## 3. mcube capabilities reused

Fifteen pre-built mcube capabilities carry most of the engine, and four existing TCG motor assets (section 3.2) add to them. Component names follow the [mcube product page](https://www.tcgdigital.com/tcg-mcube/), which groups the platform into mcube.data, mcube.ontology and mcube.ai, at version 5.5.

| mcube capability                               | Layer          | Role in the claims engine                                                                                                          | FRS requirements served                        |
|------------------------------------------------|----------------|------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------|
| MorpheX intelligent data pipelines             | mcube.data     | Ingest policy admin, product wordings, provider and garage masters, registries (IIB, VAHAN, sanctions) and bank-validation results | CMN-03, CMN-09, CMN-26, HLT-01, MOT-05         |
| LLM Connectors                                 | mcube.data     | Connect private or hosted LLMs used by summaries, letters and chat intake                                                          | CMN-01, CMN-22                                 |
| Edge Computing (with event streaming)          | mcube.data     | Take crash alerts and dashcam data from connected cars and fleets                                                                  | MOT-02, MOT-26, MOT-29                         |
| DevSecOps                                      | mcube.data     | Build pipelines, security scanning, environment promotion                                                                          | NFR-05, NFR-10                                 |
| Semantic Harmonization                         | mcube.ontology | One claim model across life, health and motor and across product versions                                                          | CMN-09, CMN-39                                 |
| Knowledge Graph Contextualization              | mcube.ontology | Link insured, claimants, providers, garages, devices and bank accounts; find duplicates and fraud rings                            | CMN-04, CMN-24, HLT-21, MOT-25                 |
| Ontology-Driven Reasoning                      | mcube.ontology | Evaluate the policy clause library: cover, limits, waiting periods, exclusions                                                     | CMN-03, CMN-18, LIF-11, HLT-05, MOT-04         |
| AI Grounding and Explainability                | mcube.ontology | Attach rules fired, model scores and clause citations to every decision                                                            | CMN-20, CMN-40, LIF-12                                 |
| Agentic Plane and Agentic Core (A2A, MCP)      | mcube.ai       | Orchestrate the claim lifecycle and task agents (document chaser, invoice reconciler, decision pack) with human approval steps     | CMN-10, CMN-19, CMN-23                         |
| AI 2.0 Workbench (AutoML, MLOps, multimodal)   | mcube.ai       | Train, deploy and monitor fraud, triage, document-extraction, medical-coding and damage models                                     | CMN-07, CMN-11, CMN-21, CMN-24, HLT-14, MOT-06 |
| ezeXtend low-code                              | mcube.ai       | Handler workbench, FNOL forms, provider and garage portals, rules administration                                                   | CMN-02, CMN-15, CMN-39, HLT-02                 |
| Genie microservices framework                  | mcube.ai       | Claim, clock, reserve, payment, recovery and letter services with REST APIs and events                                             | CMN-14, CMN-27, CMN-28, CMN-38                 |
| Hybrid GenAI Search (RAG plus knowledge graph) | mcube.ai       | Claim summaries, policy-wording questions and letter drafts grounded in the file and clauses                                       | CMN-22, CMN-33                                 |
| Text-to-Query agents                           | mcube.ai       | Supervisors ask questions of claims data in plain language                                                                         | CMN-37                                         |
| Computer vision and NLP text mining            | mcube.ai       | Read documents and photos; detect damaged parts                                                                                    | CMN-07, MOT-06                                 |

mcube has carried computer vision for camera feeds and images, and NLP for documents and mail, since version 4.0 ([PR Newswire](https://prnewswire.com/news-releases/tcg-digital-introduces-tcg-mcube-4-0-to-turbocharge-cxa-step-towards-the-next-orbit-301212594.html)).

### 3.1 Capabilities to confirm with the mcube product team

- **Workflow and decision tables.** The public page names no BPMN workflow or DMN rules module. This design runs the lifecycle on the Agentic Plane and Genie, with clause rules in the ontology. If mcube has no packaged workflow engine, add an open-source one (Camunda or Flowable) as a Genie service.

- **Event streaming.** mcube EventX (Kafka on Kubernetes) is assumed for claim events. Confirm it is packaged for this deployment.

- **Reporting.** Self-service visualisation is assumed for dashboards; confirm the current mcube dashboard component.

### 3.2 TCG motor assets reused

Four assets described in two TCG Digital briefs give the motor module a head start. The briefs are *AI/ML based auto claims settlement* (August 2020) and *AI-assisted auto claims assessment*. Their current state must be confirmed with the owning team before phase 0.

| Asset                                | What the briefs describe                                                                   | Role in the engine                                    | FRS            |
|--------------------------------------|--------------------------------------------------------------------------------------------|-------------------------------------------------------|----------------|
| mcube Mobility app and middleware    | Guided photos (plate, odometer, 45° angles), GPS and time stamps, enterprise API endpoints | Motor first notice and photo capture                  | MOT-01, CMN-01 |
| Live video inspection                | Low-bandwidth video between site and control centre, with recording                        | Remote survey route                                   | MOT-07         |
| AI Assist damage model               | Masks for part and damage; severity; repair or replace; cost from price master             | Damage assessment and estimate                        | MOT-06, MOT-08 |
| GenAI vision for invoices (optional) | Turns different invoice layouts into one structure                                         | Garage invoice matching; candidate for hospital bills | MOT-10, HLT-11 |

The briefs also describe checks against Vahan and Sarathi (MOT-05), and links to NewGen and OmniDocs workflows (section 9).

**What the briefs do not prove**

- **Accuracy.** They give one overall figure, with no split by part or damage type.

- **Part coverage.** The examples show glass, bumpers, doors, body panels and a lamp. Mirrors, wheels and EV parts need training data.

- **Depth.** They mention measuring depth, but the severity formula uses area only.

- **Photo fraud.** They cover place, time and registry checks, not reused or edited photos. The knowledge graph supplies those (MOT-25).

## 4. Shared core design (CMN)

All 41 shared requirements map to an mcube capability. The prototype column names the screen where a reviewer can see each one today.

| ID     | Requirement                       | mcube component                                                      | Design approach                                                         | Where in the prototype                      |
|--------|-----------------------------------|----------------------------------------------------------------------|-------------------------------------------------------------------------|---------------------------------------------|
| CMN-01 | Omnichannel intake                | ezeXtend portals; Genie FNOL API; LLM Connectors for chat            | Each channel adapter posts one FNOL event to the claim service          | New claim (channel); trace CMN-01           |
| CMN-02 | Dynamic FNOL forms                | ezeXtend                                                             | Form definitions per product, generated from the ontology               | New claim form                              |
| CMN-03 | Coverage check at intake          | Ontology-Driven Reasoning; MorpheX policy feed                       | Policy snapshot evaluated as of the loss date                           | Coverage stage; policy trace                |
| CMN-04 | Duplicate and related claims      | Knowledge Graph Contextualization                                    | Entity resolution on insured, event, provider, vehicle and bank account | Trace CMN-04                                |
| CMN-05 | Save, resume, assisted intake     | ezeXtend                                                             | Drafts held by the claim service                                        | Not yet                                     |
| CMN-06 | Document checklist and chasing    | Ontology document rules; Agentic Plane chaser agent                  | Checklist derived from cause, duration and value                        | Documents card; Mark documents received     |
| CMN-07 | AI document ingestion             | AI 2.0 Workbench (multimodal); NLP text mining                       | Confidence threshold routes fields to a verification queue              | Documents card; AI threshold on Rules       |
| CMN-08 | Document authenticity             | AI 2.0 Workbench; knowledge-graph image hashes                       | Hash and metadata checks across claims                                  | Photo forensics check; fraud drivers        |
| CMN-09 | Canonical data model              | Semantic Harmonization                                               | Insurance ontology, section 8                                           | Claim and policy records                    |
| CMN-10 | Configurable workflow             | Agentic Plane; Genie state machine (workflow engine to confirm, 3.1) | Claim states and transitions held as configuration                      | Status flow across screens                  |
| CMN-11 | Triage and routing                | AI 2.0 Workbench scores; ontology rules                              | Route to STP, fast track, standard, complex or SIU desk                 | Trace CMN-11                                |
| CMN-12 | Skill and authority assignment    | Genie assignment service; ezeXtend queues                            | Skills, licences and load held per handler                              | Queue only                                  |
| CMN-13 | Delegated authority               | Ontology authority matrix; Genie check                               | Maker-checker above limit, by role, line and amount                     | Acting-as role switch                       |
| CMN-14 | Regulatory and service clocks     | Genie clock service; events                                          | Clock per claim, pause rules, breach alerts                             | Clock bars; Command centre                  |
| CMN-15 | Handler workbench                 | ezeXtend                                                             | One page per claim                                                      | Claim page                                  |
| CMN-16 | Reopen and supplementary claims   | Genie claim service                                                  | Linked claim, history kept                                              | Not yet                                     |
| CMN-17 | Litigation management             | ezeXtend case screens                                                | Case, counsel, hearings, legal spend                                    | MACT claims                                 |
| CMN-18 | Versioned, effective-dated rules  | Ontology clause library                                              | Rules evaluated against the version in force on the loss date           | Rules page; wording version on policy trace |
| CMN-19 | Straight-through processing       | Agentic Plane decision step                                          | Auto-pay when every rule passes and scores are under thresholds         | Auto-approved claims; STP projection        |
| CMN-20 | Explainable decisions             | AI Grounding and Explainability                                      | Rules fired, scores and clause citations stored with the decision       | Decision reasons; policy trace              |
| CMN-21 | Model governance                  | AI 2.0 Workbench MLOps                                               | Registry, versions, drift and bias monitoring                           | Not yet                                     |
| CMN-22 | GenAI assistants                  | Hybrid GenAI Search; LLM Connectors; private LLM hosting             | Summaries and answers cite the claim file and clauses                   | Claim summary (templated)                   |
| CMN-23 | AI task agents                    | Agentic Plane and Core (A2A, MCP)                                    | Agents act inside guardrails; every action logged and reversible        | Not yet                                     |
| CMN-24 | Fraud scoring                     | AI 2.0 Workbench; Knowledge Graph Contextualization                  | Rules plus anomaly and network models at FNOL and each event            | Fraud score card                            |
| CMN-25 | SIU referral and cases            | ezeXtend; Genie                                                      | Referral, investigation, outcome fed back to models                     | SIU role actions                            |
| CMN-26 | Registry and watchlist checks     | MorpheX connectors                                                   | IIB, sanctions and blacklist lookups                                    | Trace CMN-26 (simulated)                    |
| CMN-27 | Case reserving                    | Genie reserve service; MorpheX feed to actuarial                     | Formula reserve at FNOL, every change logged                            | MACT Use as reserve                         |
| CMN-28 | Payments                          | Genie payment service; bank-validation API                           | Multi-payee, holds, verified accounts only                              | Approve and pay                             |
| CMN-29 | Tax handling                      | Genie tax rules                                                      | Withholding and GST by configuration                                    | Not yet                                     |
| CMN-30 | Interest on late settlement       | Genie clock and calculation services                                 | Interest from breach date                                               | Clock only                                  |
| CMN-31 | Recoveries                        | Genie recovery service                                               | Subrogation, salvage, reinsurance, overpayment                          | Salvage in motor calculation                |
| CMN-32 | Milestone notifications           | Genie events; channel connectors                                     | Event-driven messages and a self-service tracker                        | Not yet                                     |
| CMN-33 | Letters                           | Hybrid GenAI Search drafting; ezeXtend templates                     | Reason codes map to approved letter text                                | Reasons ready; letters not yet              |
| CMN-34 | Complaints and appeals            | ezeXtend case type                                                   | Linked to claim, own clock                                              | Not yet                                     |
| CMN-35 | Consent and privacy               | Ontology access policies; DevSecOps                                  | Role-based masking of sensitive fields                                  | Diagnosis masked by role                    |
| CMN-36 | Immutable audit trail             | Genie event log                                                      | Append-only store of views, changes, decisions, payments                | Audit trail card                            |
| CMN-37 | Regulatory returns and dashboards | mcube visualisation; Text-to-Query agents                            | Returns generated from the event store                                  | Command centre                              |
| CMN-38 | APIs and events                   | Genie microservices; event streaming                                 | REST APIs and an event per milestone                                    | Not yet                                     |
| CMN-39 | Product configurator              | ezeXtend; Semantic Harmonization                                     | New product journeys by configuration                                   | Rules page                                  |
| CMN-40 | Committee sign-off for rejections | Agentic Plane human-approval step | One committee step for all three lines; the letter waits for its record | Committee role actions; Rejection journeys |
| CMN-41 | No automated rejection | Ontology authority matrix; Agentic Plane guardrails | Rules, models and agents hold no reject permission; blocked attempts are logged | Repudiation recommended status |

## 5. Life module design (LIF)

The life module adds a life ontology extension (product version, rider, nomination, bonus), a benefit calculator as a Genie service, and the wording LW-2024 in the clause library. Early-claim contestability and nominee handling are the two places where people stay in the loop by design.

| ID     | Requirement                      | mcube component                                      | New domain logic                                      | Where in the prototype                  |
|--------|----------------------------------|------------------------------------------------------|-------------------------------------------------------|-----------------------------------------|
| LIF-01 | Death intimation from any source | ezeXtend portals; Genie FNOL API                     | Intimation starts the 15- or 45-day clock             | New claim (life)                        |
| LIF-02 | Death-registry matching          | MorpheX feed; Knowledge Graph Contextualization      | Match rules and outreach task                         | Not yet                                 |
| LIF-03 | Find every policy on the life    | Knowledge Graph Contextualization                    | One intimation opens claims on all in-force policies  | Not yet                                 |
| LIF-04 | Claim classification             | Ontology-Driven Reasoning                            | Early vs non-early from issue or revival date         | Trace LIF-04                            |
| LIF-05 | Nominees, assignees, appointees  | Ontology nomination model                            | Share split and competing-claim hold                  | Beneficiaries card                      |
| LIF-06 | Claimant KYC and bank check      | Genie service; external KYC APIs via MorpheX         | No payment to unverified accounts                     | Trace LIF-06                            |
| LIF-07 | Document checklist by cause      | Ontology document rules                              | Unnatural death adds police and post-mortem documents | Documents card                          |
| LIF-08 | Document waivers                 | Ontology rules                                       | Waiver by value and duration                          | Not yet                                 |
| LIF-09 | Contestability review            | Ontology reasoning (clause 5.1); AI Grounding        | Materiality decision recorded                         | Early claims; File investigation report |
| LIF-10 | Field investigation              | ezeXtend task screens; Agentic Plane assignment      | Geo-tagged evidence, investigator clock               | Investigation status                    |
| LIF-11 | Exclusions by product version    | Ontology clause library (clause 4.1)                 | Suicide window and premium refund                     | Suicide claim; policy trace             |
| LIF-12 | Review committee for repudiation | Agentic Plane human-approval step                    | Committee role and record                             | Committee role actions                  |
| LIF-13 | Fast track to STP                | Agentic Plane decision step                          | Thresholds by product                                 | Settled death and maturity claims       |
| LIF-14 | Benefit calculation by version   | Genie calculator service                             | Sum assured, bonus, riders, loans                     | Calculation card                        |
| LIF-15 | Unit-linked valuation            | Genie calculator; NAV feed via MorpheX               | Higher of sum assured or fund value                   | ULIP claim                              |
| LIF-16 | Rider claims                     | Ontology rider model; calculator                     | Critical illness, waiver of premium, terminal illness | Critical illness claim                  |
| LIF-17 | Group life                       | Ontology group and member model; MorpheX census feed | Free cover limit check                                | Not yet                                 |
| LIF-18 | Maturity and survival payouts    | Genie scheduler; payment service                     | Pay on the due date                                   | Maturity and survival claims            |
| LIF-19 | Annuity payouts                  | Genie scheduler                                      | Life certificates, stop on death                      | Not yet                                 |
| LIF-20 | Surrender and withdrawal         | Genie service                                        | 7-day clock                                           | Not yet                                 |
| LIF-21 | Payout options                   | Genie payment service                                | Lump sum, instalments, minor’s share                  | Beneficiaries card (lump sum)           |
| LIF-22 | Regulatory clocks and interest   | Genie clock service                                  | 15 or 45 days                                         | Clock bars                              |
| LIF-23 | Tax withholding                  | Genie tax rules                                      | Section 194DA and US forms by configuration           | Not yet                                 |
| LIF-24 | Unclaimed amounts                | Genie service; MorpheX reporting                     | Ageing and transfer                                   | Not yet                                 |
| LIF-25 | Reinsurance recovery             | Genie recovery service                               | Ceded share above retention                           | Not yet                                 |
| LIF-26 | Catastrophe mode                 | Agentic Plane bulk tasks; knowledge graph search     | Event code across claims                              | Not yet                                 |
| LIF-27 | Bereavement-sensitive journeys   | ezeXtend; Hybrid GenAI Search tone templates         | One contact; no repeat asks                           | Documents held once                     |

## 6. Health module design (HLT)

Health carries the tightest clocks (1-hour cashless decision, 3-hour discharge), so its path runs as low-latency Genie services with models served from AI 2.0 Workbench. The health ontology extension adds provider, tariff, package, diagnosis and procedure codes; wording HW-2024 holds the limits and waiting periods.

| ID     | Requirement                        | mcube component                                                         | New domain logic                                              | Where in the prototype                |
|--------|------------------------------------|-------------------------------------------------------------------------|---------------------------------------------------------------|---------------------------------------|
| HLT-01 | Provider master                    | MorpheX ingestion; ontology provider model                              | Tariff in force on admission date                             | Trace HLT-01                          |
| HLT-02 | Provider portal and exchanges      | ezeXtend portal; Genie APIs (NHCX FHIR, X12)                            | Message mapping                                               | Channel: Hospital API (NHCX)          |
| HLT-03 | TPA orchestration                  | Agentic Plane allocation; mcube visualisation for SLA                   | TPA scorecards                                                | Not yet                               |
| HLT-04 | Real-time eligibility              | Ontology reasoning (clause 1.1); Genie API                              | Balance net of open authorisations                            | Trace HLT-04; policy page utilisation |
| HLT-05 | Waiting periods                    | Ontology clause library (3.1, 3.2)                                      | Continuous-cover credit for ported members                    | Pre-existing disease claim            |
| HLT-06 | Benefit catalogue                  | Ontology; ezeXtend admin screens                                        | Sub-limits per benefit                                        | Clause library                        |
| HLT-07 | Cashless pre-auth in 1 hour        | Genie service; AI 2.0 Workbench models; clock service                   | Auto-adjudication against package and necessity               | Pre-auth claims and clocks            |
| HLT-08 | Enhancements during stay           | Genie service                                                           | Utilisation against authorised amount                         | Not yet                               |
| HLT-09 | Discharge in 3 hours               | Genie service; clock service                                            | Breach flag for insurer-borne charges                         | Discharge claims and clocks           |
| HLT-10 | Emergency and non-network cashless | Ontology rules                                                          | Retrospective authorisation window                            | Not yet                               |
| HLT-11 | Reimbursement intake               | AI 2.0 Workbench document extraction; GenAI invoice vision to be tested | Itemised bill lines                                           | Bill audit card                       |
| HLT-12 | Pre- and post-hospitalisation      | Ontology rules                                                          | Day-window linking                                            | Not yet                               |
| HLT-13 | 15-day reimbursement clock         | Genie clock service                                                     | Interest on breach                                            | Clock bars                            |
| HLT-14 | Medical coding                     | AI 2.0 Workbench NLP model                                              | ICD-10 and procedure codes with coder review                  | Trace HLT-14                          |
| HLT-15 | Clinical rules                     | Ontology-Driven Reasoning                                               | Length-of-stay norms, diagnosis-procedure match               | Trace HLT-15                          |
| HLT-16 | Line-item bill audit               | Genie bill-audit service; ontology clauses 1.2, 2.1, 4.1                | Non-payables, room-rent proportion, package caps              | Bill audit card                       |
| HLT-17 | Payable computation                | Genie calculator                                                        | Co-pay, sub-limits, sum-insured cap, coordination of benefits | Calculation card                      |
| HLT-18 | Medical officer desk               | ezeXtend; Hybrid GenAI Search for clinical summaries                    | Structured queries to the doctor                              | Medical officer role                  |
| HLT-19 | Fixed-benefit products             | Genie calculator                                                        | Hospital cash, critical illness lump sum                      | Not yet                               |
| HLT-20 | OPD at volume                      | Agentic Plane STP                                                       | Clause 1.4 OPD limit                                          | OPD claims                            |
| HLT-21 | Provider profiling                 | AI 2.0 Workbench; Knowledge Graph Contextualization                     | Peer comparison by procedure                                  | Outlier hospital claim                |
| HLT-22 | Patient verification at admission  | Computer vision (photo match); ezeXtend field tasks                     | Live-patient check before discharge authorisation             | Not yet                               |
| HLT-23 | Member patterns                    | AI 2.0 Workbench anomaly models                                         | Frequency and early-claim drivers                             | Fraud drivers                         |
| HLT-24 | Corporate policies                 | Ontology group model; ezeXtend HR screens                               | Corporate buffer approvals                                    | Not yet                               |
| HLT-25 | Provider settlement                | Genie payment service                                                   | Batch remittance and reconciliation                           | Not yet                               |
| HLT-26 | Explanation of benefits            | Genie letter service; Hybrid GenAI Search                               | Line-level deduction reasons                                  | Bill audit reasons                    |
| HLT-27 | Sum insured and NCB update         | Genie service; MorpheX feed to policy admin                             | Balance after payment                                         | Policy page utilisation               |
| HLT-28 | Health data protection             | Ontology access policies; DevSecOps                                     | Clinical-role masking; consent artefacts                      | Diagnosis masked by role              |
| HLT-29 | Disputes and appeals               | ezeXtend case type                                                      | Linked to ombudsman cases                                     | Not yet                               |
| HLT-30 | Government scheme packages         | Ontology package master                                                 | Scheme pricing                                                | Not yet                               |

## 7. Motor module design (MOT)

Motor own damage starts from existing TCG assets: mcube Mobility for capture, live video for inspection and AI Assist for damage and cost. The knowledge graph adds what those assets lack: garage rings, reused photos and staged accidents. Third-party injury and death claims use the MACT compensation model and litigation screens. The motor ontology extension adds vehicle, IDV, parts catalogue, garage and wording PC-2024.

| ID     | Requirement                  | mcube component                                                     | New domain logic                                      | Where in the prototype                           |
|--------|------------------------------|---------------------------------------------------------------------|-------------------------------------------------------|--------------------------------------------------|
| MOT-01 | Guided FNOL at the scene     | mcube Mobility guided capture; computer vision photo-quality checks | Guided angles, GPS and timestamp                      | Guided capture checklist; trace MOT-01           |
| MOT-02 | Telematics FNOL              | Edge Computing; event streaming                                     | Crash event opens a draft claim                       | Not yet                                          |
| MOT-03 | Roadside assistance dispatch | Genie integration service                                           | Nearest network garage                                | Not yet                                          |
| MOT-04 | Cover at time of loss        | Ontology reasoning (clauses III.1, III.2)                           | Policy start time, driver eligibility                 | Loss-before-start claim                          |
| MOT-05 | Registry checks              | MorpheX connectors (VAHAN, SARATHI, NMVTIS)                         | Chassis and licence match                             | Trace MOT-05 (simulated)                         |
| MOT-06 | AI damage assessment         | AI Assist, retrained and monitored on AI 2.0 Workbench              | Severity rule, limit and borderline band (7.1)        | Damage assessment card                           |
| MOT-07 | Surveyor management          | Live video inspection; ezeXtend; Agentic Plane assignment           | Threshold and confidence routing                      | Severity sliders; Complete live video inspection |
| MOT-08 | Depreciation and add-ons     | Ontology clauses I.3, I.4; Genie calculator                         | Age-based schedule; zero-depreciation override        | Damage assessment card                           |
| MOT-09 | Glass and minor-damage STP   | Agentic Plane decision step                                         | Thresholds by vehicle class                           | Windscreen and minor claims                      |
| MOT-10 | Cashless network repair      | ezeXtend garage portal; GenAI vision for invoices; Genie            | Final invoice matched to assessment                   | Trace MOT-10                                     |
| MOT-11 | Non-network reimbursement    | Genie payment service                                               | Assessed vs claimed per part                          | Calculation card                                 |
| MOT-12 | Constructive total loss      | Ontology clause I.5; Genie calculator                               | IDV less salvage; financier first                     | Total-loss claim                                 |
| MOT-13 | Theft settlement             | Ontology clause I.6; ezeXtend document checklist                    | Untraced report gate                                  | Theft claim                                      |
| MOT-14 | Salvage and parts            | Genie recovery service; marketplace API                             | Proceeds booked as recovery                           | Not yet                                          |
| MOT-15 | No-claim bonus update        | Genie service; MorpheX feed                                         | NCB reset or protect                                  | Not yet                                          |
| MOT-16 | Live repair tracking         | ezeXtend; Genie events                                              | Customer tracker                                      | Not yet                                          |
| MOT-17 | Third-party property damage  | Ontology clause II.1                                                | Statutory limit                                       | Third-party property claim                       |
| MOT-18 | Liability determination      | Hybrid GenAI Search over FIR and statements; ontology               | Fault percentage with evidence                        | Trace MOT-18                                     |
| MOT-19 | MACT litigation              | ezeXtend case screens; Agentic Plane hearing tasks                  | Panel advocate, hearing diary                         | MACT claims                                      |
| MOT-20 | Compensation model           | Genie calculator (multiplier method)                                | Future prospects, deductions, conventional heads      | MACT model card                                  |
| MOT-21 | Early settlement             | Agentic Plane approval step                                         | Lok Adalat authority limits                           | Authorise settlement                             |
| MOT-22 | US bodily injury handling    | ezeXtend; Genie                                                     | Demand tracking, structured settlement                | Not yet                                          |
| MOT-23 | Subrogation                  | Genie recovery service                                              | Recovery task on not-at-fault claims                  | Not yet                                          |
| MOT-24 | Owner-driver PA link         | Knowledge Graph Contextualization                                   | One event, several claims                             | Not yet                                          |
| MOT-25 | Motor fraud                  | AI 2.0 Workbench; Knowledge Graph Contextualization; image hashing  | Staged-accident, prior-damage and garage-ring signals | Staged accident claim                            |
| MOT-26 | Fleet portal                 | ezeXtend; mcube visualisation                                       | Bulk FNOL, driver analytics                           | Not yet                                          |
| MOT-27 | EV claims                    | Ontology parts catalogue; AI 2.0 Workbench                          | Battery assessment, certified repairers               | Not yet                                          |
| MOT-28 | Courtesy cars                | Genie service                                                       | Add-on limit tracking                                 | Not yet                                          |
| MOT-29 | Usage-based data             | Edge Computing; consent model                                       | Driving data where consented                          | Not yet                                          |
| MOT-30 | Severity-based action | AI Assist; Genie calculator | Severity limit and borderline band (7.1) | Damage assessment card; Rules page |
| MOT-31 | Inspector correction | Live video inspection; ezeXtend; AI 2.0 Workbench | Original and corrected scores logged; correction kept as a training label | Severity sliders; audit trail |
| MOT-32 | Hidden damage | ezeXtend garage portal; Agentic Plane assignment | Strip-down estimate always triggers an inspection | Internal parts on the damage assessment card |

### 7.1 Severity and cost rule

Each damaged part gets a severity from 0 to 1, and that score decides whether it is repainted, repaired or replaced (MOT-30 to MOT-32). The rule is the one in the TCG briefs. The borderline band and the inspection route are added here.

![damage assessment flow · 4 steps, 4 outcomes](images/design-document-v2/image2.png)

damage assessment flow · 4 steps, 4 outcomes

The brief’s worked example is a door dent of 27,195 damaged pixels on a part of 68,893, a severity of 0.395.

| Setting                                  | Prototype value     | Who sets it                                   |
|------------------------------------------|---------------------|-----------------------------------------------|
| Severity limit: replace a dent above     | 0.40 (illustrative) | Motor claims head, per part and vehicle class |
| Borderline band either side of the limit | 0.05                | Motor claims head                             |
| AI confidence threshold                  | 85%                 | AI governance                                 |
| Survey threshold                         | ₹50,000 estimate    | Regulation and company policy                 |

- **Area is not depth.** A deep dent can cover few pixels, so a dent near the limit goes to a person.

- **Hidden parts.** Radiators, airbags, chassis and engines cannot be judged from photos. They enter as a garage strip-down estimate and always trigger an inspection.

- **Inspection route.** Live video comes first. An estimate above the survey threshold needs a licensed surveyor.

- **Corrections teach the model.** The inspector can change a severity; action and cost follow, the change is logged, and it becomes a training label.

- **Policy clauses apply afterwards.** Depreciation (I.3) or the zero-depreciation add-on (I.4) acts only on replaced parts.

## 8. Data model and policy clause library

The claim and the policy wording live in one mcube ontology, so every decision can be traced from claim to clause to policy schedule value. Line-specific entities extend a shared core rather than forking it.

### 8.1 Core entities

| Entity                     | Key attributes                                                                                                                    | Linked to                               | Line extensions                                                                                                       |
|----------------------------|-----------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------|-----------------------------------------------------------------------------------------------------------------------|
| Party                      | Name, ID tokens, contacts, bank account (verified flag)                                                                           | Policy, claim, provider, garage         | Nominee, appointee, third party, treating doctor                                                                      |
| Policy                     | Number, product, wording version, period, status, schedule values                                                                 | Party, product version, claims          | Life: sum assured, bonus, loan · Health: sum insured, room limit, co-pay, members · Motor: IDV, vehicle, add-ons, NCB |
| Product version            | Code, effective date, clause set                                                                                                  | Wording, clauses                        | Rider and add-on definitions                                                                                          |
| Clause                     | Number, type, text, parameters bound to schedule fields, evaluation rule                                                          | Product version                         | Clause types listed in 8.2                                                                                            |
| Claim                      | ID, line, type, channel, loss date, FNOL time, status, route                                                                      | Policy, parties, documents, events      | Life cause · Health admission, diagnosis, bill lines · Motor parts, garage, victim                                    |
| Clause evaluation          | Clause, result, observation, evidence links, rule version                                                                         | Claim, clause                           | —                                                                                                                     |
| Decision                   | Code, reasons, payable, required authority, approver                                                                              | Claim, clause evaluations, model scores | —                                                                                                                     |
| Reserve, payment, recovery | Amount, type, payee, status, ledger reference                                                                                     | Claim                                   | Salvage, subrogation, premium refund                                                                                  |
| Document                   | Type, received, extracted fields, confidence, hash                                                                                | Claim                                   | Death certificate, discharge summary, photos, FIR                                                                     |
| Event                      | Time, actor, action, before and after                                                                                             | Claim                                   | Feeds the audit trail and clocks                                                                                      |
| Damaged part               | Part, damage type, source (photo or strip-down), part and damage pixels, severity, confidence, action, cost, inspector correction | Claim, documents, price master          | Motor only                                                                                                            |

### 8.2 Clause library

Each wording version holds numbered clauses of ten types: benefit, limit, sub-limit, deductible, co-pay, waiting period, exclusion, condition, rider and add-on. A clause’s parameters bind to the policy schedule (for example clause 1.2 room rent binds to 1% of that policy’s sum insured), so one wording serves every policy sold on it.

Every claim run writes one clause evaluation per clause, with one of eight results: Applied, Within limit, Passed, Excluded, Breached, Under review, Not triggered or Not tested. Excluded and Breached results drive the repudiation path and must cite the clause in the letter. The prototype implements this structure for three sample wordings (LW-2024 v3, HW-2024 v2, PC-2024 v1) on its Policies tab and on every claim.

### 8.3 Where the data sits on mcube

- **Ontology and knowledge graph:** parties, policies, clauses, claims, clause evaluations and relationships used for fraud and duplicates.

- **Lakehouse:** documents, extracted fields, bill lines, parts, events and model features, loaded by MorpheX.

- **Genie service stores:** operational state of claims, clocks, reserves and payments, published as events.

## 9. Integrations, APIs and events

Batch and reference data come in through MorpheX pipelines; real-time calls go through Genie APIs; every claim milestone leaves as an event, so downstream systems subscribe instead of polling.

| System                                           | Direction | Data                                                | mcube mechanism                                               | FRS            |
|--------------------------------------------------|-----------|-----------------------------------------------------|---------------------------------------------------------------|----------------|
| Policy administration                            | In        | Policies, schedules, endorsements, product versions | MorpheX (batch and change capture); Genie API for live lookup | CMN-03         |
| Billing and collections                          | In        | Premiums paid, unpaid premiums                      | MorpheX                                                       | LIF-14         |
| General ledger                                   | Out       | Reserves, payments, recoveries                      | Genie events to finance                                       | CMN-27, CMN-28 |
| Payment gateway and bank validation              | Both      | Payouts, account verification                       | Genie API                                                     | CMN-28, LIF-06 |
| Hospitals, TPAs, NHCX                            | Both      | Pre-auth, discharge, bills, remittance              | Genie API (FHIR, X12); ezeXtend portal                        | HLT-02, HLT-25 |
| Garages and surveyors                            | Both      | Estimates, survey reports, invoices                 | ezeXtend portal; Genie API                                    | MOT-07, MOT-10 |
| Registries (IIB, VAHAN, SARATHI, sanctions)      | In        | Claim history, vehicle, licence, watchlists         | MorpheX connectors                                            | CMN-26, MOT-05 |
| Telematics and dashcams                          | In        | Crash alerts, impact data                           | Edge Computing; event streaming                               | MOT-02         |
| Reinsurance                                      | Out       | Ceded claims above retention                        | Genie events                                                  | LIF-25         |
| Regulator and ombudsman                          | Out       | Returns, grievance data                             | mcube visualisation and exports                               | CMN-37         |
| Channels (app, WhatsApp, email, call centre)     | Both      | FNOL, status, letters                               | ezeXtend; LLM Connectors; Genie notifications                 | CMN-01, CMN-32 |
| Document and workflow systems (NewGen, OmniDocs) | Both      | Claim documents, photos, work items                 | mcube Mobility middleware; Genie API                          | CMN-38         |
| Parts, labour and paint price master             | In        | Prices by make, model and region; repair rates      | MorpheX                                                       | MOT-08         |

### 9.1 Claim events

claim.registered, claim.triaged, clause.evaluated, decision.made, approval.requested, payment.released, reserve.changed, siu.referred, clock.at-risk, clock.breached, claim.closed, claim.reopened. Each carries the claim ID, line, actor and rule or model version, which is what the audit trail (CMN-36) and dashboards (CMN-37) read.

## 10. Non-functional design

The platform covers most non-functional requirements; the design adds latency budgets for the health cashless path and governance for the AI that makes or recommends claim decisions.

| ID     | Requirement                                          | How it is met on mcube                                                                                                                |
|--------|------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------|
| NFR-01 | 99.9% availability for intake, eligibility, cashless | Genie services on Kubernetes, multi-zone; health path isolated from batch work                                                        |
| NFR-02 | Eligibility and pre-auth under 2 s at p95            | Policy and tariff snapshots cached; models served online from AI 2.0 Workbench; no LLM call on the synchronous path                   |
| NFR-03 | 10x FNOL surge in catastrophes                       | Event streaming buffers intake; autoscaling Genie consumers                                                                           |
| NFR-04 | RPO 15 min, RTO 4 h                                  | Cross-region replication of service stores and the ontology                                                                           |
| NFR-05 | Encryption, SSO, MFA, pen tests, ISO 27001 or SOC 2  | mcube DevSecOps pipeline; platform security controls                                                                                  |
| NFR-06 | In-country data residency                            | Private deployment with private LLM hosting, so claim data never leaves the region                                                    |
| NFR-07 | AI governance (ISO/IEC 42001, NIST AI RMF)           | AI 2.0 Workbench registry and monitoring; AI Grounding and Explainability on every decision; human approval for every adverse outcome |
| NFR-08 | WCAG 2.2 AA portals                                  | ezeXtend component standards, tested before go-live                                                                                   |
| NFR-09 | Many languages, currencies, entities                 | Locale and jurisdiction as ontology configuration                                                                                     |
| NFR-10 | Business-user configuration with versioning          | ezeXtend and clause library with promotion between environments                                                                       |
| NFR-11 | End-to-end tracing                                   | Claim ID carried on every event and service call                                                                                      |
| NFR-12 | Retention and legal hold                             | Retention rules per line and jurisdiction on the lakehouse                                                                            |

### 10.1 Guardrails on AI decisions

1.  Models and agents may approve payment only on the STP path, under thresholds set in the Rules screen.

2.  No model or agent may repudiate a claim; repudiation always goes to the review committee with the clause cited (CMN-40, CMN-41).

3.  GenAI output (summaries, letters) is drafted, never sent, without a person’s approval.

4.  Every automated decision stores the rule version, model version and clause evaluations used, so it can be replayed.

For motor photos, a person also decides when confidence is low, severity is borderline or damage is hidden (section 7.1).

## 11. Prototype coverage, gaps and build plan

The prototype shows 90 of the 130 functional requirements in some form; the other 40 are mostly payments, integrations and back-office flows that a browser prototype cannot exercise. Counts come from the Where in the prototype column of sections 4 to 7.

| Area              | Requirements | Visible in prototype | Not yet |
|-------------------|--------------|----------------------|---------|
| Shared core (CMN) | 41           | 33                   | 8       |
| Life (LIF)        | 27           | 17                   | 10      |
| Health (HLT)      | 30           | 20                   | 10      |
| Motor (MOT)       | 32           | 20                   | 12      |
| **Total**         | **130**      | **90**               | **40**  |

### 11.1 What the prototype simulates

- **AI outputs:** confidence scores, damage masks and fraud drivers are generated, not produced by trained models. The severity and cost rule that uses them is real logic.

- **External checks:** registry, KYC and bank-validation results are simulated.

- **Data and state:** all data is synthetic; actions are kept only in the viewer’s browser session.

- **Platform:** the engine runs in the page; on mcube the same rules move to the ontology and Genie services, and the screens to ezeXtend.

**Confirmed fraud.** An SIU investigator can confirm fraud but cannot reject the claim. It goes to the review committee with the fraud clause cited (CMN-40); if the committee overturns it, the claim returns to normal assessment.

A rejected claim shows its calculated amount as “Assessed, not paid”.

### 11.2 Phased build

| Phase                                         | Scope                                                                                                   | mcube work                                                                                                                                   | Exit gate                                                                                                                                                      |
|-----------------------------------------------|---------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 0\. Foundation                                | Insurance ontology core, claim, clock and event services, handler workbench shell, audit trail          | Ontology modelling; MorpheX policy feed; Genie services; ezeXtend shell; DevSecOps                                                           | One claim flows FNOL to decision on test data                                                                                                                  |
| 1\. Motor own damage and health reimbursement | High-volume lines with the largest STP gain; motor starts from mcube Mobility, live video and AI Assist | Retrain AI Assist on the wider part list; add confidence routing, photo forensics and document models; clause libraries for motor and health | AI Assist meets the agreed accuracy per part and damage type on unseen claims; then glass, minor damage and OPD claims settle straight through in parallel run |
| 2\. Health cashless                           | Pre-auth and discharge within the 1-hour and 3-hour limits; provider and NHCX integration; TPA mode     | Genie low-latency path; ezeXtend provider portal                                                                                             | p95 decision time under target in load test                                                                                                                    |
| 3\. Life                                      | Death, maturity, survival, riders, annuities, reinsurance                                               | Clause library LW; benefit calculator; registry matching via MorpheX                                                                         | Benefit results match actuarial test cases                                                                                                                     |
| 4\. Liability, fraud and agents               | MACT litigation, fraud graph, AI task agents, GenAI letters                                             | Knowledge graph fraud networks; Agentic Plane agents; Hybrid GenAI Search                                                                    | SIU hit rate and letter quality signed off                                                                                                                     |

Phases 1 and 2 can run in parallel once phase 0 ends. Effort and team size are not estimated here; they depend on the insurer’s systems and the answers in section 12.

### 11.3 Motor business case

The savings figures and client results are kept out of this public copy.

### 11.4 Guided journeys

The Guided journeys tab walks one claim at a time from first notice to closure, using the real screens and rules. Each line has four routes, and each route uses its own synthetic claim.

| Route | Health | Life | Motor | Decided by | Main requirements shown |
|---|---|---|---|---|---|
| Auto approval | Cataract, cashless: ₹32,000 | Death, nine-year-old policy: ₹4,78,500 | Minor front damage: ₹5,800 | Engine | CMN-19, CMN-20, CMN-24 |
| Human approval | Cover nearly used up: ₹60,000 | Early death, investigated: ₹24,00,000 | Low-confidence photos: ₹32,100 | Medical officer, senior approver, claims handler | CMN-13, HLT-18, LIF-10, MOT-30, MOT-31 |
| Rejection | Waiting period, clause 3.2 | Non-disclosure, clause 5.1 | Loss before cover, clause III.1 | Claims review committee | CMN-40, CMN-41, LIF-09, LIF-12 |
| Fraud referral | Unusually long stay | Unrelated nominee, reused certificate | Staged accident | SIU investigator, then claims review committee | CMN-24, CMN-25, CMN-40 |

Three narrated videos cover the first three routes: [health](../videos/health-claims-demo.mp4), [life](../videos/life-claims-demo.mp4) and [motor](../videos/auto-claims-demo.mp4). Caption files sit beside them.

## 12. Assumptions and open questions

### 12.1 Assumptions

- The engine is deployed privately for one insurer (or one TPA) per tenant, on mcube 5.5.

- India is the first jurisdiction; US rules are configured later on the same codebase.

- Policy administration stays the system of record for policies; the engine reads from it and never writes policy changes.

- The sample wordings in the prototype are stand-ins; production clause libraries are built from the insurer’s filed wordings.

### 12.2 Open questions

- [ ] Does mcube ship a packaged workflow or decision-table component, or do we add an open-source engine as a Genie service? (section 3.1)

- [ ] Is mcube EventX the event backbone for this deployment?

- [ ] Which lines and products go first, and what claim volumes per day should the load tests assume?

- [ ] Which policy administration, TPA and payment systems must phase 0 connect to?

- [ ] Which LLM is approved for private hosting, and may claim documents be used to fine-tune it?

- [ ] Who signs off the clause libraries: underwriting, legal or compliance?

- [ ] Is historical claims data available to train fraud, triage and damage models, and how much?

**Added in V2**

- [ ] Which versions of mcube Mobility, live video and AI Assist are supported today, and who owns them?

- [ ] What is AI Assist’s measured accuracy per part and damage type, and should the 2020 R-CNN model be replaced?

- [ ] Which severity limit applies to each part, and who approves changes?

- [ ] May the training images and the insurer’s results be reused for other clients?

- [ ] Does a live video inspection satisfy the survey rule above ₹50,000?
