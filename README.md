<div align="center">

# AEGIS

**AI-Enabled Guardian for Investigation & Security**

[![Checks](https://github.com/Gargi00-cyber/AEGIS/actions/workflows/checks.yml/badge.svg)](https://github.com/Gargi00-cyber/AEGIS/actions/workflows/checks.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-111827)
![TypeScript](https://img.shields.io/badge/TypeScript-typed-3178C6)
![Phase](https://img.shields.io/badge/Phase_1-Evidence_review-20D6B0)

[Run locally](#run-locally) · [Set up accounts](SUPABASE.md) · [Practice lab](#practice-lab) · [Screenshot tour](#screenshot-tour) · [Report a bug](https://github.com/Gargi00-cyber/AEGIS/issues/new/choose)

</div>

![AEGIS landing page with the input, evidence and verdict layers](assets/home.png)

## The invoice looks genuine. Where will your reply go?

Open **Email headers → Practice → Example 1 → Analyze header**. The message reports three authentication passes. Yet the sender uses `example.org` while replies go to `example.net`. Click **L2** to see the exact line. A mismatch deserves a second look, even when it has a legitimate explanation.

AEGIS is a BCA digital forensics project. Phase 1 makes evidence review reproducible in a browser. AI assistance belongs to the Phase 2 roadmap. The current release uses deterministic checks.

## Choose a workspace

| Mode | What works | Where history goes |
|---|---|---|
| Standalone HTML | Seven local tools and 15 practice examples | Browser storage |
| Next.js guest | Local tools plus optional live NVD advisories | Browser storage |
| Next.js analyst | Email-code sign-in and private events after Supabase setup | PostgreSQL for personal reviews, browser for practice |

Start with local mode. To try cross-device history, follow the [Supabase setup and two-account checklist](SUPABASE.md). The migration passed a local PostgreSQL policy test using simulated identities. Hosted email and cross-device sign-in still need confirmation in your own project.

## Run locally

**No installation** — Download [the standalone HTML](https://raw.githubusercontent.com/Gargi00-cyber/AEGIS/main/docs/index.html) using Save link as, then open the saved file in a modern browser. Alternatively open `docs/index.html` from the ZIP. It contains the application, fonts and practice inputs. The optional live advisory route requires Next.js.

**Full version** — Use Node.js 24 and npm. Start from the directory containing package.json. If you already have the ZIP, skip the clone and change-directory commands.

```powershell
git clone https://github.com/Gargi00-cyber/AEGIS.git
Set-Location AEGIS
npm.cmd ci
npm.cmd run dev -- --hostname 127.0.0.1
```

Open [the dashboard](http://127.0.0.1:3000/#dashboard). Use **Ctrl+K** or **Cmd+K** to find a tool. Select **Practice** to use examples, then switch back to **My activity** to work with your own inputs.

## Practice lab

[Follow the seven guided examples](FIELD-GUIDE.md) · [See a file finding](assets/file.png) · [See a local password estimate](assets/strength.png)

The [sample folder](samples) contains 15 harmless examples. Switch to Practice before running them to keep your own history separate. Text pasted or files selected manually under My activity count as your own runs.

| Workspace | Try it | What to look for |
|---|---|---|
| File analysis | Example 2 or [prefix.txt](samples/file-2.txt) | A text file starts with a PDF prefix. Compare the extension, SHA-256 and byte entropy. |
| URL review | Example 2 | The URL uses HTTP. The browser parses the string without opening it. |
| IPv4 review | Compare examples 1 and 2 | Documentation range versus private range. No geolocation or reputation claim. |
| Domain records | [MX](samples/dns-1.txt) and [TXT](samples/dns-2.txt) | Identify owner, TTL, record type and supplied data from a single exported line. |
| Email headers | Examples 1, 2 and 3 | Compare a different reply domain, matching addresses and a duplicate From field. |
| Password health | Compare both scenarios | Compare two public examples with zxcvbn. Use only a new or made-up candidate in personal mode. |
| CVE advisory | Compare [scored](samples/advisory-1.json) and [unscored](samples/advisory-2.json) summaries | A missing score stays unknown. The IDs in the examples are fictional. |

For a real published record, run Next.js and choose **My activity → CVE advisory → Live NVD lookup**. Enter `CVE-2021-44228` and choose **Run review**. The server accepts a single CVE ID, contacts NVD and displays the reported severity score, score source, dates and description. A score of 7 or higher prompts review. It does not determine software applicability.

This product uses data from the NVD API but is not endorsed or certified by the NVD. [NVD developer documentation](https://nvd.nist.gov/developers/vulnerabilities)

## Screenshot tour

<details open>
<summary><b>First visit · zero completed reviews</b></summary>

![Empty personal dashboard](assets/dashboard.png)

</details>

<details>
<summary><b>Follow the evidence · email review</b></summary>

![Sample sender comparison and source line references](assets/email.png)

</details>

<details>
<summary><b>Practice dashboard · after running all 15 examples</b></summary>

![Practice results from the browser walkthrough](assets/practice.png)

</details>

## What the dashboard measures

Except for private password checks, each successful run adds one event, including a repeated review. The date selector covers the last 7, 14 or 30 local calendar days including today. Each bar shows the number of completed reviews on that date. The graph starts empty. Opening a tool, typing, filtering history and submitting invalid data do not increase totals.

**Completed = Needs review + Information only.** Tools used counts distinct modules. An information-only result can have incomplete evidence. No result certifies that an input is safe. Searching by tool name filters the list, while the summary remains scoped to the selected period and mode.

<details>
<summary><b>Why was this file flagged?</b></summary>

![A JSON record with an absent score and suggested next steps](assets/file.png)

</details>

## How the pieces fit together

```mermaid
flowchart TD
  A[Choose personal or practice mode] --> B[Select a tool]
  B --> C[Local parsing and review rules]
  B --> D[Optional public CVE lookup]
  D --> E[Next.js route and NVD]
  C --> F[Evidence panel]
  E --> F
  F --> G[Print or save as PDF]
  F --> G2{Eligible event?}
  G2 -->|Guest or practice| H[Browser history]
  G2 -->|Signed-in personal review| J[Owner-scoped PostgreSQL]
  G2 -->|Personal password check| K[No event]
  H --> I[Dashboard and history]
  J --> I
```

| Code | Responsibility |
|---|---|
| [App shell](app/AppShell.tsx) and [workspace](app/page.tsx) | Navigation, dashboard, activity separation and history |
| [Reviews](app/review.ts) and [reader](app/Reader.tsx) | Local checks, practice definitions and daily totals |
| [Header parser](app/headers.ts) and [email UI](app/EmailReview.tsx) | Header unfolding, address comparison and source links |
| [CVE route](app/api/advisory/route.ts) | Fixed NVD endpoint, response validation, timeout and per-process cache |
| [Analyst account](app/Account.tsx) and [migration](supabase/001_reviews.sql) | Optional verified email and owner-scoped review history |

## Privacy and limits

- Use benign files up to 10 MiB and redacted headers. AEGIS never executes selected files. Prefix checks include PDF, JPEG, PNG, ZIP and executable formats. JSON syntax is checked up to 1 MiB. Optional VirusTotal reports disclose the full hash only on confirmation. Entropy is descriptive. This is not antivirus software.
- Local history contains the tool index, timestamp, review flag and practice mode. Inputs are not saved in history. **Settings → Clear history** removes both modes for this browser origin. Browser storage may be unavailable or cleared. Different hosts, ports and offline copies may keep separate histories.
- Live CVE lookup sends the ID through the app server to NVD. The ID can appear in server request logs. The server cache lasts up to an hour. Quotas are process-local. No private incident data belongs in a lookup.
- Review PDF contents before sharing. They may include filenames, sender addresses or other evidence. Never upload private samples to issues.
- Email parsing supports a limited subset of common headers. Pasted authentication reports and Received fields are unverified. No active scans, breach lookups or team sharing are included. Private strength checks are local only, excluded from history and use the English-focused zxcvbn estimator.

## Test and build

The suite contains 29 tests, including a two-identity policy test in embedded PostgreSQL. See [policy tests](tests/policies.test.mjs). Stop the development server with Ctrl+C before a production build.

```powershell
npm.cmd test
npm.cmd run offline
npm.cmd run check
npm.cmd run start -- --hostname 127.0.0.1
```

The offline command builds Next.js and refreshes `docs/index.html`. Commit that file after frontend changes. [Publishing guide](PUBLISH.md) · [Test cases](tests) · [Checks workflow](.github/workflows/checks.yml)

## Roadmap

- [x] Local evidence readers, separate practice activity and printable findings
- [x] Optional published CVE lookup
- [x] Optional analyst sign-in, private history integration and local access policy checks
- [ ] Verify email delivery and cross-device history in a hosted project
- [ ] Phase 2 — cases, team assignments and evidence-linked AI explanations

https://gargi00-cyber.github.io/AEGIS/

To contribute, reproduce a problem with a practice input, open an issue, and include a regression test in your pull request.
