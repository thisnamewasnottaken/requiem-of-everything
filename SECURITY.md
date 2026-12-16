# Security Policy

## Supported versions

Security fixes apply to the latest commit on `main`, which builds and deploys both published editions on GitHub Pages:

| Edition / target | Route | Supported |
| --- | --- | --- |
| Current static site (V2) | `/` | Yes |
| Preserved React edition (V1) | `/legacy/v1/` | Yes |
| Older commits, forks, and unmerged branches | — | No |

## Reporting a security issue

Report security vulnerabilities and concerns through **GitHub Issues** using the [Security report](https://github.com/thisnamewasnottaken/requiem-of-everything/issues/new?template=security-report.yml) issue form. No personal email address is published for this repository.

Before opening a report:

1. Search the [existing issues](https://github.com/thisnamewasnottaken/requiem-of-everything/issues) to avoid duplicate reports.
2. Remember that GitHub Issues are public. **Do not include** personal data, credentials, API keys, tokens, or weaponized exploit payloads. Share only the minimal, safe details needed to understand and reproduce the issue.

### What to include

The [Security report](https://github.com/thisnamewasnottaken/requiem-of-everything/issues/new?template=security-report.yml) form asks for:

- **Affected area:** V2 site (`/`), legacy V1 edition (`/legacy/v1/`), both editions, dependencies, CI / GitHub Actions workflows, or repository / documentation.
- **Estimated severity (required):** Your initial assessment of the potential impact.
- **Affected route, file, or package:** Exact URL path, file path, workflow, or package name and version.
- **Summary and impact:** What the issue is and how it could affect visitors, contributors, or the repository.
- **Minimal reproduction steps:** Safe, concise steps to reproduce or verify the finding.
- **Suggested fix or references (optional):** Relevant advisories (such as CVE or GHSA links) or remediation ideas.

## Scope

Requiem of Everything is a static client-side web application hosted on GitHub Pages. It has no operated backend server, user accounts, server-side database, or hosted inference.

### In scope

- **Client-side vulnerabilities** in `/` (V2) or `/legacy/v1/` (V1), including cross-site scripting (XSS), unsafe HTML interpolation, DOM clobbering, open redirects, unsafe URL or hash parameter handling, and Content Security Policy weaknesses.
- **Accidental secret exposure** in the repository, CI configuration, or client bundles (for example, credentials exposed via `VITE_*` variables).
- **Vulnerable dependencies and build/CI workflows** in `package.json`, `package-lock.json`, or `.github/workflows/`.
- **Unsafe external integrations** such as third-party embeds, external data handling, or outbound links missing `rel="noopener noreferrer"`.

### Out of scope

- **Third-party platforms and upstream services** themselves (GitHub, GitHub Pages infrastructure, Spotify, Wikipedia / Wikimedia, Google Fonts, or external CDNs). Report issues in those services directly to the respective provider.
- **Server-side vulnerability classes** that do not apply to a static client-side site with no operated backend or user data store.
- **Platform-controlled HTTP headers** that GitHub Pages does not allow repositories to configure directly.
- **Social engineering, physical access, or denial-of-service** against GitHub infrastructure.
- **Automated scanner output without concrete impact** or a reproducible path in this repository.

## Disclosure and response process

- **No formal SLA or bug bounty:** Requiem of Everything is a maintainer-run open-source project and does not offer a bug bounty program.
- **Acknowledgement and triage:** The maintainer aims to acknowledge new security reports within **7 days**, assess severity and scope, and confirm whether the report is valid.
- **Remediation:** Valid issues are tracked in GitHub Issues and fixed through public pull requests against `main`. Fixes affecting site assets are published when the [GitHub Pages deploy workflow](.github/workflows/deploy.yml) redeploys `main`.
- **Good-faith expectations:** Please test only against your own local clone or browser session, avoid automated scanning against third-party services, and give the maintainer reasonable time to respond and patch before amplifying a finding elsewhere.
