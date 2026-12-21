# Clickjacking Attack on Tax Credit Login Page via Iframe Overlay

**Affected Application:** Tax Credit Information Website (taxocredit.com) Current live instance
**Severity:** High
**Author:** @AdminGhost
**License:** Educational Use Only

**Platforms:** Web
**Vulnerability Types:** Clickjacking, UI Redressing, Credential Harvesting
**Attack Vector:** Client-side iframe overlay on login page — hidden iframe + visually identical fake login form
**Outcomes:** Credential Theft, Data Exposure

---

## Executive Summary
A clickjacking vulnerability on a tax credit information site's login page lets an attacker embed the legitimate page in a hidden iframe, overlay a pixel-matched fake login form, and capture submitted credentials before seamlessly redirecting the victim to the real page — all without the target site sending X-Frame-Options or Content-Security-Policy headers to block framing.

## Technical Description
Root cause: the target does not send `X-Frame-Options` or `Content-Security-Policy: frame-ancestors` headers, so nothing stops the page from being embedded in an iframe and UI-redressed (OWASP A01:2021 - Broken Access Control). Clickjacking has been a known, widely exploited technique since 2008 and remains common on older or poorly maintained sites, including banking, e-commerce, and government portals. It is a staple of phishing and social-engineering campaigns, used to steal credentials, trigger unauthorized clicks, or trick users into enabling device features. Secondary vectors are social engineering (luring the victim to the malicious page) and credential harvesting via a backend that logs the overlaid form's POST data; no privilege escalation or persistence is needed since credentials are captured at the victim's own level, and evasion relies on seamless post-submission redirection plus matching fonts/colors/layout to avoid arousing suspicion. Exploitability is scored 9.0/10, attack complexity Low-to-Medium, likelihood High given how common missing anti-framing headers still are. Known usage includes phishing groups performing credential harvesting and targeted campaigns against financial institutions, increasingly paired with social engineering or multi-stage phishing kits.

## Prerequisites
- Target site must not send `X-Frame-Options` or `Content-Security-Policy: frame-ancestors` headers, allowing it to be embedded in an iframe
- Attacker must host a malicious overlay page and lure the victim to it (e.g. phishing link, social media post, email)
- Basic HTML/CSS/JS knowledge and the ability to run a Node.js/Express backend to receive and log submitted credentials

## Test Environment
```
Attacker page: HTML/CSS/JS hosting a hidden iframe of the target login page with an absolutely-positioned fake login form overlaid on top. Backend: Node.js + Express server that logs captured credentials. Victim: browser with JavaScript enabled. Target: live login page with no anti-framing headers.
```

## Environment Setup
Start the Node.js/Express backend (`node server.js`) listening on `localhost:3000`, then serve the malicious HTML page from a local or remote host that itself sends no `X-Frame-Options` restriction.

## Step-by-Step Reproduction

### Step 01: Build the overlay page
**Action:**
Create an HTML page that embeds the legitimate target login page in a hidden `<iframe>`, then overlay a visually identical fake login form on top using absolute positioning.

**Expected Outcome:**
The fake form renders seamlessly over the real iframe, indistinguishable from the legitimate login page

### Step 02: Capture and exfiltrate credentials
**Action:**
Capture the email/password entered into the overlay form and send them to the attacker's Node.js backend via `fetch()`, then redirect the victim to the real login page.

**Expected Outcome:**
Credentials are logged on the attacker-controlled server console and the victim is redirected to the genuine login page with no visible disruption

### Step 03: Verify header-based defenses are absent
**Action:**
Confirm the target's response carries no `X-Frame-Options` or `Content-Security-Policy: frame-ancestors` header, and check that browser updates or responsive layout changes don't silently break the overlay alignment.

**Expected Outcome:**
The iframe loads normally and the overlay holds in place; if either header were present, the iframe would fail to render and the attack would be blocked

## Success Indicator
Captured credentials appear in the backend server console, and the victim is redirected seamlessly to the real login page with no visible error or tampering indicator.

## Known Failure Modes
Fails if the target sends `X-Frame-Options` or `Content-Security-Policy: frame-ancestors` headers blocking iframe rendering, if the overlay is misaligned enough to look suspicious, if network/CORS restrictions block the POST to the attacker's server, or if the victim doesn't interact with the overlay or navigates away before submitting.

## References & Citations
- **[DOCS]** OWASP — Clickjacking (https://owasp.org/www-community/attacks/Clickjacking)
- **[DOCS]** MDN — X-Frame-Options (https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options)
- **[DOCS]** MDN — Content-Security-Policy (https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy)

