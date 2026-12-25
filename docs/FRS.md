# Functional Requirements Specification — Ideal Claims Processing Engine

Dec 24, 2026 · Amitabha Sinha

## 1. Introduction

This FRS sets out the functional requirements for one claims engine that handles life, health and motor claims. All three lines share one core, and each line adds its own module. Each requirement carries an ID, a priority and an acceptance criterion, so the document can serve as an RFP baseline, a build backlog or a vendor-scoring sheet.

### 1.1 Scope

- **In scope:** first notice of loss (FNOL) through settlement, recovery, closure and reopening; fraud and SIU referral; reserving; payments; communications with customers, intermediaries and providers; regulatory reporting; claims analytics.

- **Interface only:** policy administration, underwriting, billing and collections, the general ledger, reinsurance accounting, actuarial reserving models.

- **Users:** policyholders, claimants and nominees; agents and brokers; hospitals, garages and surveyors; TPAs; claims handlers, assessors, medical officers, SIU investigators, finance and compliance staff.

### 1.2 Design principles

1.  One claim record and one workflow core for every line. Line-specific logic lives in configurable products, rules and forms, not in code.

2.  Straight-through processing (STP) is the default for low-risk claims. A person reviews a claim when risk, value or ambiguity calls for it.

3.  Every automated decision can be explained and audited. A person always reviews an adverse decision before it is issued.

4.  Jurisdiction-agnostic: regulatory clocks, letters, reports and data-residency rules are configuration. Examples cite India (IRDAI) and the US where they help.

5.  API-first and event-driven, so TPAs, provider networks, garages and partners connect without custom work.

### 1.3 Conventions

| Item                 | Convention                                                                                               |
|----------------------|----------------------------------------------------------------------------------------------------------|
| Requirement IDs      | CMN (shared core), LIF (life), HLT (health), MOT (motor), NFR (non-functional), then a number            |
| Priority             | Must: needed for go-live · Should: needed within the first year · Could: differentiator, phased in later |
| Wording              | “The engine shall…” is implied before every requirement                                                  |
| Acceptance criterion | The test a reviewer runs to sign the requirement off                                                     |

### 1.4 Version history

| Version | Date | Changes |
|---|---|---|
| 1.1 | 24 Dec 2026 | Adds five requirements: CMN-40 and CMN-41 (rejection decisions, all lines) and MOT-30 to MOT-32 (severity, inspector corrections, hidden damage). Total: 130 functional requirements. |
| 1.0 | 18 Dec 2026 | First version, with 125 functional requirements. The V1 design document maps this version. |

## 2. Shared engine foundation

Every claim, whatever the line, runs through the same core stages, and the line modules in sections 3 to 5 plug into the coverage, assessment and decision stages. The 39 requirements below are built once and inherited by life, health and motor.

![shared claim flow · 6 core stages, STP lane, SIU branch, 3 line modules](images/FRS/image1.png)

shared claim flow · 6 core stages, STP lane, SIU branch, 3 line modules

Every claim enters through one intake and triage. Clean, low-risk claims take the STP lane straight to settlement, flagged claims go to SIU, and each line’s module supplies the rules for coverage, assessment and decision.

### 2.1 Intake and FNOL

| ID     | Requirement                                                                                                                                    | Priority | Acceptance criterion                                                                                                                 |
|--------|------------------------------------------------------------------------------------------------------------------------------------------------|----------|--------------------------------------------------------------------------------------------------------------------------------------|
| CMN-01 | Take claims from web, mobile app, chat and WhatsApp, call centre, email, agent or broker portal and partner API into one claim record.         |  Must    | A claim raised on any channel lands in the same data model; a second submission of the same event on another channel merges into it. |
| CMN-02 | Render FNOL forms dynamically by line, product and cause of loss, pre-filled from the policy and customer master.                              |  Must    | A returning customer sees policy fields pre-filled; fields not relevant to the cause are hidden.                                     |
| CMN-03 | Check coverage at intake: policy in force, grace period, sum insured remaining, waiting periods, exclusions and endorsements on the loss date. |  Must    | A lapsed or out-of-period policy is flagged before the claim is registered.                                                          |
| CMN-04 | Detect duplicate and related claims on the same insured, event, date, provider, vehicle or bank account.                                       |  Must    | Probable duplicates show to the handler with a match score before registration.                                                      |
| CMN-05 | Let claimants save and resume, and let staff complete intake on a claimant’s behalf.                                                           |  Should  | A draft claim persists for a configurable period and resumes on any channel.                                                         |

### 2.2 Documents and data

| ID     | Requirement                                                                                                                           | Priority | Acceptance criterion                                                                             |
|--------|---------------------------------------------------------------------------------------------------------------------------------------|----------|--------------------------------------------------------------------------------------------------|
| CMN-06 | Generate the document checklist per claim type, track receipt and chase missing items automatically.                                  |  Must    | The checklist updates when cause or amount changes; reminders go out on the configured schedule. |
| CMN-07 | Ingest documents with AI: classify, OCR and handwriting recognition, field extraction with confidence scores.                         |  Must    | Fields below the confidence threshold go to a verification queue; the rest need no keying.       |
| CMN-08 | Check document authenticity: tampering, metadata anomalies, the same document reused across claims.                                   |  Should  | A reused or altered document raises a fraud flag with the evidence attached.                     |
| CMN-09 | Hold one canonical claim data model (party, policy, event, coverage, reserve, payment, document, task) with line-specific extensions. |  Must    | Life, health and motor claims report through one schema.                                         |

### 2.3 Workflow and case management

| ID     | Requirement                                                                                                                               | Priority | Acceptance criterion                                                                       |
|--------|-------------------------------------------------------------------------------------------------------------------------------------------|----------|--------------------------------------------------------------------------------------------|
| CMN-10 | Configure workflows (states, transitions, parallel tasks, SLAs) per line, product and jurisdiction.                                       |  Must    | A business analyst changes a workflow in a sandbox and promotes it without a code release. |
| CMN-11 | Triage each claim on complexity, value, fraud risk and customer vulnerability, and route it to STP, fast track, standard or complex desk. |  Must    | The routing reason is visible on the claim.                                                |
| CMN-12 | Assign by skill, licence, authority, location and workload; support reassignment and leave cover.                                         |  Must    | No claim stays unassigned beyond the configured time.                                      |
| CMN-13 | Enforce a delegated authority matrix by role, line, amount and decision type, with maker-checker above limit.                             |  Must    | A decision above the handler’s limit cannot be finalised without an approver.              |
| CMN-14 | Run regulatory and service clocks per claim, with pause rules for pending documents and escalation before breach.                         |  Must    | Claims at risk of breach reach the supervisor queue before the deadline.                   |
| CMN-15 | Give handlers one workbench: claim, policy, customer, history, documents, notes, tasks and next best action.                              |  Must    | A handler completes a standard claim without leaving the workbench.                        |
| CMN-16 | Reopen claims and raise supplementary claims linked to the original.                                                                      |  Must    | A reopened claim keeps its history, and its clock restarts per rule.                       |
| CMN-17 | Manage litigation: legal cases, counsel assignment, hearing calendar, legal spend.                                                        |  Should  | Every litigated claim shows its next hearing date and counsel.                             |

### 2.4 Rules, AI and decisioning

| ID     | Requirement                                                                                                                        | Priority | Acceptance criterion                                                                                                 |
|--------|------------------------------------------------------------------------------------------------------------------------------------|----------|----------------------------------------------------------------------------------------------------------------------|
| CMN-18 | Hold versioned, effective-dated rules for eligibility, coverage, benefit calculation, deductibles and limits, with a test harness. |  Must    | A claim is evaluated against the rules in force on its loss date; rule changes pass regression tests before release. |
| CMN-19 | Auto-approve and pay when every rule passes and risk scores sit under thresholds (STP).                                            |  Must    | STP rate and post-payment leakage are reported by product.                                                           |
| CMN-20 | Store, for every automated outcome, the rules fired, model scores and reason codes, and map reason codes to letter text.           |  Must    | Any decision can be replayed and explained to a customer or regulator.                                               |
| CMN-21 | Govern models: registry, versions, drift and bias monitoring, champion-challenger tests, capture of human overrides.               |  Should  | Every production model has an owner, a version and a monitoring report.                                              |
| CMN-22 | Provide GenAI assistants for claim summaries, letter drafts and policy-wording questions, citing source documents.                 |  Should  | Every generated statement links to its source; outbound text needs human approval.                                   |
| CMN-23 | Run AI agents that chase documents, reconcile invoices and assemble decision packs within set guardrails.                          |  Could   | Each agent action is logged, attributable and reversible.                                                            |
| CMN-40 | Route every proposed rejection, on any line and including confirmed fraud, to the claims review committee for sign-off. This extends LIF-12 to health and motor. | Must | No rejection letter issues on any line without a committee record. |
| CMN-41 | Prevent any rule, model or AI agent from rejecting a claim. Each may only recommend rejection, citing the policy clause and the evidence. | Must | Every rejected claim names the person who decided it; an automated attempt to reject is blocked and logged. |

### 2.5 Fraud and investigation

| ID     | Requirement                                                                                                                                                         | Priority | Acceptance criterion                                   |
|--------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------|--------------------------------------------------------|
| CMN-24 | Score fraud at FNOL and at each key event using rules, anomaly models and network analysis across parties, providers, devices and bank accounts.                    |  Must    | The score and its top drivers show on the claim.       |
| CMN-25 | Refer claims to the SIU and manage investigations: tasks, field visits, findings, and outcomes fed back to models.                                                  |  Must    | Every referred claim records an investigation outcome. |
| CMN-26 | Check industry registries and watchlists: shared claim databases (India IIB; US ISO ClaimSearch, NICB), sanctions and PEP lists, blacklisted providers and garages. |  Must    | A hit holds payment until cleared.                     |

### 2.6 Financials

| ID     | Requirement                                                                                                    | Priority | Acceptance criterion                                     |
|--------|----------------------------------------------------------------------------------------------------------------|----------|----------------------------------------------------------|
| CMN-27 | Set initial reserves by formula or table, log every change with a reason, and feed case reserves to actuarial. |  Must    | Reserve history reconciles to the ledger.                |
| CMN-28 | Pay multiple payees, split and instalment payments, with bank-account verification and payment holds.          |  Must    | No payment releases to an unverified account.            |
| CMN-29 | Apply tax rules by configuration: withholding (TDS), GST or VAT on invoices, US 1099 reporting.                |  Must    | Tax amounts reconcile to the tax reports.                |
| CMN-30 | Compute interest on late settlement automatically, per regulation.                                             |  Must    | Late claims carry the computed interest on the payment.  |
| CMN-31 | Manage recoveries: subrogation, salvage, reinsurance, co-insurance share, overpayment.                         |  Must    | Each recovery is tracked from identification to receipt. |

### 2.7 Communications, privacy and compliance

| ID     | Requirement                                                                                                                       | Priority | Acceptance criterion                                                                |
|--------|-----------------------------------------------------------------------------------------------------------------------------------|----------|-------------------------------------------------------------------------------------|
| CMN-32 | Send milestone notifications on the claimant’s chosen channel and offer a self-service tracker.                                   |  Must    | Claimants see live status without calling.                                          |
| CMN-33 | Generate letters in multiple languages from templates; adverse letters state the reason and the appeal route.                     |  Must    | Every rejection letter carries a reason code and the grievance and ombudsman route. |
| CMN-34 | Manage complaints, grievances and appeals, including escalation to the ombudsman or regulator.                                    |  Must    | Each grievance links to its claim and runs its own clock.                           |
| CMN-35 | Capture consent, mask sensitive data by role, and handle data-subject requests (India DPDP Act, GDPR, HIPAA).                     |  Must    | A user without health-data rights sees diagnoses masked.                            |
| CMN-36 | Keep an immutable audit trail of every view, change, decision and payment.                                                        |  Must    | No role can edit the audit log.                                                     |
| CMN-37 | Produce regulatory returns and operational dashboards: turnaround, repudiation ratio, complaints, STP rate, leakage, reopen rate. |  Must    | Returns generate on schedule without spreadsheet work.                              |

### 2.8 Integration and configuration

| ID     | Requirement                                                                                                                       | Priority | Acceptance criterion                                            |
|--------|-----------------------------------------------------------------------------------------------------------------------------------|----------|-----------------------------------------------------------------|
| CMN-38 | Expose REST APIs and events to policy admin, billing, GL, CRM, reinsurance, payment gateways and partner networks, with webhooks. |  Must    | Each claim milestone publishes an event.                        |
| CMN-39 | Configure claim handling for a new product without code: forms, checklists, rules, letters and workflow.                          |  Should  | A new product’s claim journey goes live by configuration alone. |

## 3. Section A — Life insurance claims

The life module settles death, maturity, survival, annuity and rider claims. Its hardest jobs are reviewing early claims for non-disclosure, paying the right beneficiaries, and calculating benefits exactly across many product versions. In India, death claims must settle within 15 days, or 45 days where investigation is needed ([GI Council summary of IRDAI’s September 2024 master circular](https://www.gicouncil.in/news-media/gic-in-the-news/how-irdai-s-new-master-circular-help-life-health-insurance-policyholders/)).

Claim types covered: death (natural, accidental, early and non-early), maturity, survival benefit, annuity, riders (accidental death, critical illness, disability and waiver of premium, terminal illness), surrender and partial withdrawal payouts, and group term life.

### 3.1 Notification and registration

| ID     | Requirement                                                                                                                                                                                                                      | Priority | Acceptance criterion                                                             |
|--------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------|----------------------------------------------------------------------------------|
| LIF-01 | Accept death intimation from a nominee, agent, branch, employer (group cover) or bancassurance partner.                                                                                                                          |  Must    | An intimation from any source registers a claim and starts the regulatory clock. |
| LIF-02 | Match the in-force book against civil death registries where the law allows (for example the US Social Security Death Master File).                                                                                              |  Should  | Matches create a proactive claim task for outreach to beneficiaries.             |
| LIF-03 | Find every policy on the life assured across products, group schemes and linked entities, and open a claim on each.                                                                                                              |  Must    | One intimation opens claims on all in-force policies on that life.               |
| LIF-04 | Classify the claim by cause (natural, accidental, suicide, other unnatural), duration since issue or revival, and early vs non-early (inside the contestability window, e.g. 3 years under Section 45 of India’s Insurance Act). |  Must    | The classification sets the checklist, investigation need and approval path.     |

### 3.2 Beneficiaries and documents

| ID     | Requirement                                                                                                                                                                                                        | Priority | Acceptance criterion                                                                          |
|--------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------|-----------------------------------------------------------------------------------------------|
| LIF-05 | Manage nominees, assignees, appointees for minor nominees, beneficial nominees (e.g. trusts under India’s Married Women’s Property Act) and percentage splits; run a legal-heir flow when no valid nominee exists. |  Must    | The payout split matches the nomination on file; competing claimants put the payment on hold. |
| LIF-06 | Verify each claimant’s identity and bank account digitally: e-KYC, video KYC, account validation.                                                                                                                  |  Must    | No death benefit is paid to an unverified claimant or account.                                |
| LIF-07 | Build the document checklist from cause, duration and sum assured: death certificate, cause-of-death certificate, medical records, police report and post-mortem for unnatural deaths, employer certificate.       |  Must    | A non-early natural death never asks for police documents.                                    |
| LIF-08 | Waive documents by rule for low-value or long-duration claims.                                                                                                                                                     |  Should  | Waivers apply automatically and are logged with the rule that granted them.                   |

### 3.3 Assessment

| ID     | Requirement                                                                                                                                                                                          | Priority | Acceptance criterion                                                                     |
|--------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------|------------------------------------------------------------------------------------------|
| LIF-09 | Review early claims for non-disclosure: compare proposal answers with the medical history found, assess materiality, and record the underwriter’s view on whether the policy would have been issued. |  Must    | No early claim is repudiated for non-disclosure without a recorded materiality decision. |
| LIF-10 | Commission field investigations covering proof of death, hospital records and circumstances, with geo-tagged evidence and a structured report.                                                       |  Must    | The report is attached before decision, and investigator turnaround is tracked.          |
| LIF-11 | Apply exclusions by product version: suicide clause and its premium refund, hazardous activities, accidental-benefit time windows.                                                                   |  Must    | The decision cites the exclusion wording of the policy’s own version.                    |
| LIF-12 | Route every proposed repudiation to a claims review committee for senior sign-off.                                                                                                                   |  Must    | No repudiation letter issues without a committee record.                                 |
| LIF-13 | Send non-early, clean claims under a value threshold to STP.                                                                                                                                         |  Must    | A clean claim with verified documents settles with no manual touch.                      |

### 3.4 Benefit calculation

| ID     | Requirement                                                                                                                                                                            | Priority | Acceptance criterion                                                                     |
|--------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------|------------------------------------------------------------------------------------------|
| LIF-14 | Calculate the payout by product version: sum assured, vested and terminal bonuses, loyalty additions, riders, return of premium; less policy loans, loan interest and unpaid premiums. |  Must    | Results match the actuarial test cases to the last unit of currency.                     |
| LIF-15 | Value unit-linked and variable policies at the NAV date the rules set, with any guaranteed death-benefit floor.                                                                        |  Must    | Units cancelled and NAV used appear on the settlement statement.                         |
| LIF-16 | Settle riders: critical illness against condition definitions and survival period; disability with waiver of premium and periodic review; terminal-illness acceleration.               |  Must    | A waiver-of-premium claim stops premium billing and diarises its next review.            |
| LIF-17 | Handle group life: member census check, free cover limit, employer as claimant, bulk claims.                                                                                           |  Should  | A claim on a member above the free cover limit checks for underwriting evidence on file. |

### 3.5 Living benefits

| ID     | Requirement                                                                                                                          | Priority | Acceptance criterion                                                   |
|--------|--------------------------------------------------------------------------------------------------------------------------------------|----------|------------------------------------------------------------------------|
| LIF-18 | Notify maturity and survival payouts ahead of the due date, collect the discharge, and pay on the due date.                          |  Must    | A verified payout releases on its due date with no manual trigger.     |
| LIF-19 | Run annuity payouts: schedules, digital life certificates, stop on death, joint-life switch, recovery of annuities paid after death. |  Must    | A missed life certificate suspends payment and opens an outreach task. |
| LIF-20 | Process surrenders and partial withdrawals within the regulatory turnaround (7 days in India).                                       |  Must    | Turnaround is reported per request against that limit.                 |

### 3.6 Settlement and after

| ID     | Requirement                                                                                                                                                         | Priority | Acceptance criterion                                                       |
|--------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------|----------------------------------------------------------------------------|
| LIF-21 | Offer payout options: lump sum, instalments, annuitisation; a minor’s share paid to the appointee or held in trust.                                                 |  Must    | The chosen option creates the right payment schedule.                      |
| LIF-22 | Run regulatory death-claim clocks (15 days, or 45 with investigation, in India) and pay statutory interest when they are breached.                                  |  Must    | A breached claim carries interest computed from the breach date.           |
| LIF-23 | Withhold tax on taxable payouts per jurisdiction (e.g. India Section 194DA, US 1099-R and 1099-INT).                                                                |  Must    | Tax certificates generate for every taxable payout.                        |
| LIF-24 | Track unclaimed amounts, run outreach, and transfer them as regulation requires (e.g. India’s Senior Citizens’ Welfare Fund, US state escheatment).                 |  Must    | Unclaimed ageing and transfers reconcile to the regulatory return.         |
| LIF-25 | Identify the reinsurance ceded share and notify reinsurers above treaty thresholds.                                                                                 |  Must    | Every claim above retention raises a reinsurance recovery.                 |
| LIF-26 | Switch to catastrophe mode for mass-casualty events: event code, relaxed documents per regulator direction, bulk policy search against passenger or location lists. |  Should  | One event code links all related claims and reports their status together. |
| LIF-27 | Use bereavement-sensitive journeys: one point of contact, no repeat requests for documents already held.                                                            |  Should  | The claimant is never asked twice for a document on file.                  |

## 4. Section B — Health insurance claims

The health module runs two journeys at once: cashless claims decided in real time with the hospital, and reimbursement claims settled after treatment. Speed is regulated: in India, insurers must decide cashless requests within one hour and authorise discharge within three hours of the hospital’s request ([Business Today](https://www.businesstoday.in/personal-finance/insurance/story/insurance-policy-irdai-issues-guidelines-on-holders-protection-rights-for-life-health-plans-check-details-444666-2024-09-05)). Payment integrity (coding, bill audit, provider behaviour) decides the loss ratio, so it carries as much weight as speed.

Claim types covered: inpatient (cashless and reimbursement), day care, pre- and post-hospitalisation, OPD and wellness, fixed-benefit (hospital cash, critical illness, personal accident), maternity, and corporate group cover.

### 4.1 Provider network and exchange

| ID     | Requirement                                                                                                                                                                            | Priority | Acceptance criterion                                                                |
|--------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------|-------------------------------------------------------------------------------------|
| HLT-01 | Keep a provider master: network hospitals, empanelment terms, tariffs, package rates, room categories, accreditation (e.g. NABH), de-empanelled and blacklisted providers.             |  Must    | Every claim line prices against the tariff in force on the admission date.          |
| HLT-02 | Offer a provider portal and APIs for pre-auth, enhancement, discharge, claim submission and query response, on standard exchanges (India NHCX on FHIR; US X12 270/271, 278, 837, 835). |  Must    | A hospital submits a pre-auth by API and receives the decision on the same channel. |
| HLT-03 | Orchestrate TPAs or run in-house: allocate claims to a TPA, monitor its SLAs and quality, reconcile its data.                                                                          |  Must    | TPA turnaround and error rates are reported per TPA per month.                      |

### 4.2 Eligibility and benefits

| ID     | Requirement                                                                                                                                                                              | Priority | Acceptance criterion                                                   |
|--------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------|------------------------------------------------------------------------|
| HLT-04 | Check eligibility in real time: member and dependants, sum insured remaining, family floater, top-up and super top-up, room-rent limit, co-pay, sub-limits, restoration, no-claim bonus. |  Must    | The available balance shown is net of open authorisations.             |
| HLT-05 | Verify waiting periods (initial, specific disease, pre-existing disease) and the moratorium against continuous-cover history, including cover ported from prior insurers.                |  Must    | A ported member gets credit for prior continuous cover.                |
| HLT-06 | Keep a configurable benefit catalogue: maternity and newborn, day care, AYUSH, domiciliary, organ donor, modern treatments, each with its sub-limits.                                    |  Must    | A new benefit goes live by configuration, with its sub-limit enforced. |

### 4.3 Cashless (pre-authorisation)

| ID     | Requirement                                                                                                                                                        | Priority | Acceptance criterion                                                  |
|--------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------|-----------------------------------------------------------------------|
| HLT-07 | Receive pre-auth requests, auto-adjudicate against package or tariff and medical necessity, and decide within the regulatory limit (1 hour in India).              |  Must    | The clock runs from receipt; every breach is reported with its cause. |
| HLT-08 | Handle enhancements and interim bills during the stay, tracking use against the authorised amount.                                                                 |  Must    | An enhancement above the delegated limit routes to a medical officer. |
| HLT-09 | Authorise discharge within the regulatory limit (3 hours of the hospital’s request in India), and flag any extra hospital charges the insurer must bear on breach. |  Must    | No discharge waits on the insurer beyond the limit without an alert.  |
| HLT-10 | Support emergency admissions with retrospective authorisation, and cashless at non-network hospitals where the insurer’s rules allow.                              |  Should  | A retro request filed inside the window is adjudicated as cashless.   |

### 4.4 Reimbursement

| ID     | Requirement                                                                                                                                                                                                                      | Priority | Acceptance criterion                                                             |
|--------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------|----------------------------------------------------------------------------------|
| HLT-11 | Take reimbursement claims with bills, discharge summary, prescriptions and reports, and extract itemised bills with AI.                                                                                                          |  Must    | Bill lines arrive itemised with no manual keying above the confidence threshold. |
| HLT-12 | Link pre- and post-hospitalisation expenses to the main claim within the policy’s day limits.                                                                                                                                    |  Must    | An expense outside the day window is flagged, not paid.                          |
| HLT-13 | Settle reimbursement within the regulatory limit (15 days in India, per [PTI via CAAlley](https://caalley.com/new-update/indian-news-listings/irdai-halves-time-to-settle-death-claims-by-insurers)) and pay interest on breach. |  Must    | Late claims carry computed interest on payment.                                  |

### 4.5 Medical adjudication

| ID     | Requirement                                                                                                                                                                                                                  | Priority | Acceptance criterion                                                                                                                                                                                                                                                                 |
|--------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| HLT-14 | Code diagnoses and procedures (ICD-10, ICD-10-PCS, CPT) from the discharge summary with AI, with coder review below the confidence threshold.                                                                                |  Must    | Every paid claim carries validated diagnosis and procedure codes.                                                                                                                                                                                                                    |
| HLT-15 | Apply clinical rules: medical necessity, length-of-stay norms, diagnosis–procedure match, day-care lists, standard treatment guidelines.                                                                                     |  Must    | A stay beyond the norm for its diagnosis is queued for review.                                                                                                                                                                                                                       |
| HLT-16 | Audit bills line by line: tariff and package compliance, the non-payable items list, proportionate deduction for room upgrades, duplicates, unbundling and upcoding.                                                         |  Must    | Each deduction carries a line-level reason code.                                                                                                                                                                                                                                     |
| HLT-17 | Compute the payable amount: deductibles, co-pay, sub-limits, sum-insured erosion, floater share, contribution or coordination of benefits across policies (base and top-up, corporate and retail; US primary and secondary). |  Must    | A member with several policies can choose the primary one, as India now allows ([Business Today](https://www.businesstoday.in/personal-finance/insurance/story/health-insurance-irdai-sets-3-hour-time-limit-for-insurers-to-clear-cashless-claims-details-here-431354-2024-05-29)). |
| HLT-18 | Give medical officers a review desk with clinical decision support and structured queries to the treating doctor.                                                                                                            |  Must    | Queries and answers are stored on the claim and pause the clock per rule.                                                                                                                                                                                                            |
| HLT-19 | Settle fixed-benefit products: hospital cash per day, critical-illness lump sums, personal-accident schedules.                                                                                                               |  Must    | Fixed benefits pay without bill audit once the trigger event is proven.                                                                                                                                                                                                              |
| HLT-20 | Process OPD and wellness claims (consultations, pharmacy, diagnostics, teleconsults) at high volume by STP.                                                                                                                  |  Should  | Clean OPD claims settle with no manual touch.                                                                                                                                                                                                                                        |

### 4.6 Fraud, waste and abuse

| ID     | Requirement                                                                                                       | Priority | Acceptance criterion                                                         |
|--------|-------------------------------------------------------------------------------------------------------------------|----------|------------------------------------------------------------------------------|
| HLT-21 | Profile providers against peers: outlier billing, admission rate, average length of stay, procedure mix.          |  Must    | Outlier providers appear on a monthly watchlist with their drivers.          |
| HLT-22 | Verify patients at admission: photo or biometric match, and live-patient checks by field teams for flagged cases. |  Should  | A flagged admission cannot get final authorisation before the check is done. |
| HLT-23 | Detect member patterns: frequent claims, doctor shopping, identity substitution, claims soon after inception.     |  Must    | Pattern hits raise the claim’s fraud score with the reason shown.            |

### 4.7 Group cover, settlement and communications

| ID     | Requirement                                                                                                                                           | Priority | Acceptance criterion                                                     |
|--------|-------------------------------------------------------------------------------------------------------------------------------------------------------|----------|--------------------------------------------------------------------------|
| HLT-24 | Handle corporate policies: employee census and mid-term endorsements, corporate buffer with an approval hierarchy, HR approvals, employer dashboards. |  Must    | A buffer draw-down needs the configured HR or insurer approval.          |
| HLT-25 | Settle providers in batches with remittance advice (X12 835 in the US), TDS, agreed discounts and reconciliation.                                     |  Must    | Every provider payment reconciles to its claims and remittance.          |
| HLT-26 | Explain every deduction, line by line, to member and provider (explanation of benefits).                                                              |  Must    | Each settlement letter lists billed, deducted, reason and paid per line. |
| HLT-27 | Update sum insured, no-claim bonus and claims history on payment, and feed renewal and underwriting.                                                  |  Must    | A paid claim reduces the balance shown on the next eligibility check.    |
| HLT-28 | Protect health data: role-based masking, consent artefacts (e.g. India’s ABDM consent manager), HIPAA minimum-necessary access.                       |  Must    | Only clinical roles see diagnosis detail; every access is logged.        |
| HLT-29 | Run hospital dispute and member appeal workflows, linked to ombudsman cases.                                                                          |  Must    | Each dispute records its outcome and any amount paid on appeal.          |
| HLT-30 | Support government-scheme and package-based claims (e.g. PM-JAY package rates).                                                                       |  Could   | Scheme claims price against the scheme’s package master.                 |

## 5. Section C — Motor insurance claims

The motor module runs two very different businesses on one claim. Own damage is a high-volume repair-logistics problem, won on photo-based assessment, garage networks and cycle time. Third-party bodily injury is a long-tail legal problem, won on liability calls, reserving accuracy and early settlement.

Claim types covered: own damage (accident, fire, flood, glass), theft, total and constructive total loss, third-party property damage, third-party bodily injury and death, owner-driver personal accident, add-on covers (zero depreciation, engine protection, return to invoice, consumables, roadside assistance), and commercial fleets.

### 5.1 FNOL and first response

| ID     | Requirement                                                                                                                                                                                                              | Priority | Acceptance criterion                                                |
|--------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------|---------------------------------------------------------------------|
| MOT-01 | Guide FNOL at the scene in the app: GPS and timestamp, guided photo and video capture (all angles, chassis number, odometer), licence and registration scan, third-party and witness details, police report.             |  Must    | Capture rejects blurred or incomplete photo sets before submission. |
| MOT-02 | Take FNOL from telematics and connected cars: crash detection, impact data, dashcam footage.                                                                                                                             |  Could   | A detected crash opens a draft claim and contacts the driver.       |
| MOT-03 | Dispatch roadside assistance and towing from FNOL, and recommend the nearest suitable network garage.                                                                                                                    |  Should  | Tow status and garage choice show on the claim.                     |
| MOT-04 | Validate cover at the loss date and time: policy start time, vehicle match, driver eligibility (valid licence, authorised driver, commercial permits), use and geography, add-ons, compulsory and voluntary deductibles. |  Must    | A loss timed before policy start is flagged for review.             |
| MOT-05 | Check vehicle and licence registries (India VAHAN and SARATHI; US NMVTIS) and prior claims on the vehicle.                                                                                                               |  Must    | A mismatch in chassis, owner or licence holds the claim.            |

### 5.2 Damage assessment

| ID     | Requirement                                                                                                                                                                                               | Priority | Acceptance criterion                                                  |
|--------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------|-----------------------------------------------------------------------|
| MOT-06 | Assess damage from photos and video with AI: detect parts and damage, decide repair or replace, estimate parts, labour and paint from price lists, with a confidence score.                               |  Must    | Low-confidence or above-threshold estimates route to a surveyor.      |
| MOT-07 | Manage surveyors: assign licensed surveyors by location and the loss-value thresholds regulation sets; run video surveys, spot surveys and reinspections; capture structured survey reports.              |  Must    | Every claim above the threshold carries a licensed surveyor’s report. |
| MOT-08 | Assess estimates: garage estimate intake, OEM parts prices, garage labour rates, depreciation by part material and vehicle age, and add-on overrides (zero depreciation, consumables, engine protection). |  Must    | Depreciation and add-on effects show per part on the assessment.      |
| MOT-09 | Fast-track glass-only and minor-damage claims through STP.                                                                                                                                                |  Must    | A clean glass claim is approved without a survey.                     |
| MOT-30 | Score the severity of each damaged part, and decide repaint, repair or replace from the damage type and a configurable severity limit. Send scores in a borderline band around the limit to a person. | Must | Each part shows its score, limit and action; no borderline part is settled without a person’s check. |
| MOT-31 | Let the inspector correct an AI severity score during a video or physical inspection, recalculate the action and cost, and keep the correction as training data. | Must | The audit trail shows the part, the original and corrected scores, and the inspector. |
| MOT-32 | Take damage that photos cannot show, such as to a radiator, airbag, chassis or engine, from the garage’s strip-down estimate, and inspect it before approval. | Must | No internal part is costed from photos alone; each carries a strip-down estimate and an inspection record. |

### 5.3 Repair and own-damage settlement

| ID     | Requirement                                                                                                                                                                                                                             | Priority | Acceptance criterion                                                             |
|--------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------|----------------------------------------------------------------------------------|
| MOT-10 | Run cashless repair with network garages: authorisation, supplementary estimates, progress tracking, final invoice, reinspection, delivery.                                                                                             |  Must    | The garage is paid only after the final invoice matches the approved assessment. |
| MOT-11 | Reimburse repairs at non-network garages against the assessed amount.                                                                                                                                                                   |  Must    | The reimbursement statement shows assessed vs claimed per part.                  |
| MOT-12 | Settle total and constructive total losses: repair cost tested against insured value (e.g. 75% of IDV in India), salvage valuation and auction, settlement with or without salvage, registration cancellation, payoff to the financier. |  Must    | A loan on the vehicle pays the financier first, then the insured.                |
| MOT-13 | Settle theft: police report and non-traceable report, keys and documents handover, ownership transfer or subrogation letter, settlement at insured value, and a recovery flow if the vehicle is found later.                            |  Must    | No theft claim pays without the full theft document set.                         |
| MOT-14 | Manage salvage and replaced parts: collection, auction or marketplace sale, proceeds booked as recovery.                                                                                                                                |  Should  | Salvage proceeds net off the claim cost.                                         |
| MOT-15 | Update the no-claim bonus on claim and confirm NCB status to renewals and to other insurers.                                                                                                                                            |  Must    | A paid OD claim resets NCB unless an NCB-protection add-on applies.              |
| MOT-16 | Offer customers live repair tracking and self-scheduled video surveys.                                                                                                                                                                  |  Should  | The customer sees repair stage and expected delivery date.                       |

### 5.4 Third-party liability

| ID     | Requirement                                                                                                                                                                                                   | Priority | Acceptance criterion                                                   |
|--------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------|------------------------------------------------------------------------|
| MOT-17 | Handle third-party property damage: claimant intake, liability decision, settlement.                                                                                                                          |  Must    | Third-party claimants file and track without an insurer login.         |
| MOT-18 | Determine liability from statements, scene sketch, police report and dashcam; record the comparative-negligence split and any inter-insurer agreement.                                                        |  Must    | Each liability decision stores its evidence and fault percentage.      |
| MOT-19 | Manage third-party injury and death litigation (India MACT): petition intake, tribunal and case number, panel advocate assignment, hearing calendar, evidence, reserves, award satisfaction, appeal decision. |  Must    | Every case shows next hearing, advocate, reserve and exposure.         |
| MOT-20 | Compute compensation the way courts do (in India, the multiplier method from Sarla Verma with future prospects per Pranay Sethi) to set reserves and settlement offers.                                       |  Must    | The computed range and its inputs are stored with each reserve change. |
| MOT-21 | Settle early through Lok Adalat, pre-litigation mediation or direct negotiation, within authority limits.                                                                                                     |  Should  | Settled-before-award cases and savings are reported.                   |
| MOT-22 | Handle US-style bodily injury: medical bill review, demand packages, attorney representation, structured settlements, tracking of policy-limit demands.                                                       |  Should  | A policy-limit demand raises an escalation with its deadline.          |
| MOT-23 | Recover from at-fault parties and their insurers (subrogation), including inter-company arbitration (e.g. Arbitration Forums in the US).                                                                      |  Must    | Every not-at-fault claim opens a recovery task.                        |
| MOT-24 | Link the owner-driver personal accident claim to its motor event.                                                                                                                                             |  Must    | One event shows the OD, TP and PA claims together.                     |

### 5.5 Fraud

| ID     | Requirement                                                                                                                                                                                                                                                    | Priority | Acceptance criterion                                               |
|--------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------|--------------------------------------------------------------------|
| MOT-25 | Detect motor fraud: staged accidents, prior damage (compared with pre-inspection photos), reused or edited photos (image hash, EXIF data), inflated invoices, garage collusion networks, policies bought after the accident, duplicate claims across insurers. |  Must    | Each detection type has its own reason code and SIU referral rule. |

### 5.6 Fleet and emerging needs

| ID     | Requirement                                                                                        | Priority | Acceptance criterion                                               |
|--------|----------------------------------------------------------------------------------------------------|----------|--------------------------------------------------------------------|
| MOT-26 | Serve fleets: bulk FNOL, a fleet-manager portal, driver-level loss analytics.                      |  Should  | A fleet manager files and tracks claims across all fleet vehicles. |
| MOT-27 | Handle EV claims: battery damage assessment, high-voltage safety handling, certified EV repairers. |  Should  | Battery-damage claims route only to certified repairers.           |
| MOT-28 | Manage courtesy and rental cars during repair.                                                     |  Could   | Rental days and cost are tracked against the add-on limit.         |
| MOT-29 | Use consented driving data from usage-based policies in claims and fraud models.                   |  Could   | Driving data on a claim is shown only where consent is on file.    |

## 6. Non-functional requirements and KPIs

The targets below are proposed starting points. Calibrate them to the carrier’s volumes and regulator before the RFP is issued.

| ID     | Requirement                                                                                                                   | Priority | Acceptance criterion                                               |
|--------|-------------------------------------------------------------------------------------------------------------------------------|----------|--------------------------------------------------------------------|
| NFR-01 | Availability of 99.9% a month for intake, eligibility and cashless-authorisation services.                                    |  Must    | Monthly uptime report against the target.                          |
| NFR-02 | Eligibility and pre-auth APIs respond in under 2 s at p95; workbench screens load in under 3 s.                               |  Must    | Load test at peak volume meets both figures.                       |
| NFR-03 | Absorb 10 times normal FNOL volume during catastrophe events by auto-scaling.                                                 |  Must    | A surge test at 10 times volume shows no failed submissions.       |
| NFR-04 | Recover with RPO of 15 minutes or less and RTO of 4 hours or less, across regions.                                            |  Must    | Annual failover drill meets both figures.                          |
| NFR-05 | Encrypt data at rest and in transit; SSO, MFA and least-privilege roles; annual penetration test; ISO 27001 or SOC 2 Type II. |  Must    | Current certificate and pen-test report on file.                   |
| NFR-06 | Keep data in-country where law requires it (e.g. India).                                                                      |  Must    | Data-location report shows no out-of-region copies.                |
| NFR-07 | Govern AI to ISO/IEC 42001 and the NIST AI RMF: model cards, risk assessments, human review of adverse decisions.             |  Should  | Every production model has a model card and a risk rating.         |
| NFR-08 | Customer and provider portals meet WCAG 2.2 AA.                                                                               |  Must    | An accessibility audit passes before go-live.                      |
| NFR-09 | Run many languages, currencies, legal entities and jurisdictions on one codebase.                                             |  Must    | A second country goes live by configuration.                       |
| NFR-10 | Let business users change products, rules, workflows and letters, with versioning and promotion across environments.          |  Must    | Changes promote from test to production with an approval record.   |
| NFR-11 | Trace each claim across services, monitor business events, and alert on stuck claims.                                         |  Should  | Any claim’s processing path can be traced end to end.              |
| NFR-12 | Retain and archive data per line and jurisdiction; life records may need to be kept for decades.                              |  Must    | Retention rules apply automatically and legal holds override them. |

### 6.1 KPIs the engine must report

| KPI                 | Definition                                           | Life                                | Health                                               | Motor                        |
|---------------------|------------------------------------------------------|-------------------------------------|------------------------------------------------------|------------------------------|
| STP rate            | Share of claims settled with no manual touch         | Non-early death, maturity, survival | OPD, clean reimbursement, pre-auth                   | Glass, minor damage          |
| Cycle time          | Time from first notice to payment                    | Intimation to payment               | Pre-auth decision time; discharge authorisation time | FNOL to repair delivery      |
| Leakage             | Amount paid above the correct amount, found by audit | Benefit miscalculation              | Bill and coding over-payment                         | Estimate and parts inflation |
| Fraud hit rate      | Share of SIU referrals confirmed as fraud            | Early claims                        | Provider and member fraud                            | Staged and inflated claims   |
| Repudiation ratio   | Claims rejected over claims decided                  | Reported to regulator               | Reported to regulator                                | OD rejections                |
| Reopen rate         | Closed claims reopened within 90 days                | Disputed payouts                    | Appeals                                              | Supplementary repairs        |
| Complaint ratio     | Complaints per 10,000 claims                         | All lines                           | All lines                                            | All lines                    |
| Litigation exposure | Open legal cases and reserve on them                 | Disputed claims                     | Ombudsman and court cases                            | TP bodily injury (MACT)      |

## 7. Appendix

### 7.1 How the three lines differ

| Dimension           | Life                                      | Health                               | Motor                                         |
|---------------------|-------------------------------------------|--------------------------------------|-----------------------------------------------|
| Claim frequency     | Low                                       | High                                 | High                                          |
| Severity spread     | Fixed by contract, often large            | Small to very large                  | Small (OD) to very large (TP injury)          |
| Key evidence        | Death and medical records, nomination     | Discharge summary, bills, codes      | Photos, survey report, police report          |
| Main decision-maker | Claims committee for early claims         | Medical officer                      | Surveyor and claims handler; tribunal for TP  |
| Main fraud risk     | Non-disclosure at proposal                | Provider billing and fake admissions | Staged accidents and inflated repairs         |
| External parties    | Nominees, investigators, reinsurers       | Hospitals, TPAs, exchanges           | Garages, surveyors, advocates, other insurers |
| Real-time need      | Low                                       | High (cashless)                      | Medium (FNOL, towing)                         |
| Tail                | Short, except disputes                    | Short                                | Long for TP bodily injury                     |
| Best STP candidates | Maturity, survival, clean non-early death | OPD, clean reimbursement             | Glass and minor damage                        |

### 7.2 Glossary

| Term        | Meaning                                                                 |
|-------------|-------------------------------------------------------------------------|
| ABDM        | Ayushman Bharat Digital Mission, India’s digital health framework       |
| CTL         | Constructive total loss: repair cost too high relative to insured value |
| Early claim | A life claim inside the contestability window after issue or revival    |
| FNOL        | First notice of loss                                                    |
| IDV         | Insured declared value of a vehicle (India)                             |
| IIB         | Insurance Information Bureau of India                                   |
| MACT        | Motor Accident Claims Tribunal (India)                                  |
| NCB         | No-claim bonus                                                          |
| NHCX        | National Health Claims Exchange (India)                                 |
| OD / TP     | Own damage / third party                                                |
| SIU         | Special investigations unit                                             |
| STP         | Straight-through processing: settlement with no manual touch            |
| TPA         | Third-party administrator                                               |

### 7.3 Sources

- [GI Council: IRDAI master circular on policyholder protection, September 2024](https://www.gicouncil.in/news-media/gic-in-the-news/how-irdai-s-new-master-circular-help-life-health-insurance-policyholders/)

- [Business Today: IRDAI policyholder-protection guidelines, September 2024](https://www.businesstoday.in/personal-finance/insurance/story/insurance-policy-irdai-issues-guidelines-on-holders-protection-rights-for-life-health-plans-check-details-444666-2024-09-05)

- [Business Today: IRDAI health insurance master circular, May 2024](https://www.businesstoday.in/personal-finance/insurance/story/health-insurance-irdai-sets-3-hour-time-limit-for-insurers-to-clear-cashless-claims-details-here-431354-2024-05-29)

- [CAAlley (PTI): IRDAI halves time to settle death claims](https://caalley.com/new-update/indian-news-listings/irdai-halves-time-to-settle-death-claims-by-insurers)
