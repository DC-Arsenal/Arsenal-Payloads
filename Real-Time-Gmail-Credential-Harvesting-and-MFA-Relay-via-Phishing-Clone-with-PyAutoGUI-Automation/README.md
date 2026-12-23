# Real-Time Gmail Credential Harvesting and MFA Relay via Phishing Clone with PyAutoGUI Automation

**Affected Application:** Gmail N/A
**Severity:** Critical
**Author:** @AdminGhost
**License:** Educational Use Only

**Platforms:** Web, Windows
**Vulnerability Types:** Insufficiently Protected Credentials, Use of Single-Factor Authentication Bypass via MFA, Phishing / Social Engineering, Adversary-in-the-Middle (AiTM)
**Attack Vector:** Client-Side Social Engineering (Phishing Delivery) with Real-Time Credential/MFA Relay via GUI Autom
**Outcomes:** Credential Theft, Authentication Bypass, Session Hijacking

---

## Executive Summary
This toolkit presents victims with a pixel-accurate clone of the Google Sign-In UI served from a local Flask server. As the victim types their email, password, and MFA code, each credential is captured in real time and simultaneously replayed into the actual Gmail login page on the attacker's machine using PyAutoGUI screen automation — effectively performing a live adversary-in-the-middle relay that bypasses MFA entirely.

## Technical Description
Root cause: this is not a Google software vulnerability. It exploits human trust in visual UI fidelity combined with the architectural limitation that TOTP/push-based MFA codes are short-lived secrets that remain valid when relayed in real time. The design mirrors the Evilginx/Modlishka AiTM proxy paradigm, but implements it here without a reverse proxy, using direct GUI automation instead — which is host-portable and resistant to network-level proxy detection. Real-time MFA relay phishing became prominent during 2017–2019 with tools like Modlishka and Evilginx2, and AiTM kits that bypass MFA are now the standard credential-theft method used by financially motivated and nation-state actors alike, displacing static credential-harvesting pages; the 2023 Microsoft/Midnight Blizzard campaigns and the 2022 Twilio/Okta breach chain used structurally identical real-time OTP relay techniques. Attack chain: the victim is directed to the phishing page via spear-phishing email, QR code, or SMS; each authentication step (email, password, MFA) is relayed in real time via PyAutoGUI into an open browser on the attacker's machine navigating gmail.com; persistence comes from the resulting authenticated Google session cookie on the attacker's browser, the plaintext-stored credentials for offline reuse, and a /config endpoint that pre-fills the victim's email for repeat targeting. Evasion is achieved by having the phishing frontend poll a /result endpoint and mirror real Google error messages back to the victim (e.g. "Couldn't find your Google Account"), redirecting the victim to the genuine Google challenge URL after MFA entry to mask the compromise, generating no suspicious network traffic since the relay happens via local GUI rather than a network proxy, and tuning PyAutoGUI confidence thresholds/grayscale matching to avoid detection by screen-capture tooling. Known threat-actor usage of structurally identical AiTM kits (Evilginx2, Modlishka, EvilProxy) includes APT29, Storm-0867 (Microsoft tracking), and Scattered Spider, with the GUI-automation relay variant noted as a less-common but emerging technique observed in targeted BEC campaigns; the overall evolution runs from classic static phishing, to reverse-proxy AiTM (Evilginx), to this GUI-automation relay approach, which avoids network-level proxy detection by Google's risk-scoring engine. Business impact includes OAuth token abuse, lateral movement into Google Workspace and connected third-party SaaS (Slack, GitHub, AWS via SSO), Drive/Gmail content exfiltration, and BEC fraud, with GDPR/CCPA breach-notification and potential HIPAA exposure if Workspace holds PHI.

## Prerequisites
- Victim must be socially engineered to visit the attacker-controlled (localhost or hosted) phishing page
- Attacker machine must simultaneously have a visible desktop with a browser session open to gmail.com (works over RDP) for the PyAutoGUI relay to type into
- Python environment with Flask, PyAutoGUI, Requests, Pillow, and numpy; screen resolution/DPI must reasonably match the kit's reference PNG images (or be recaptured via the included test.py debug script)

## Test Environment
```
Files: auto2.py (Flask + PyAutoGUI automation backend), index.html (phishing UI), test.py (image-matching debug/calibration suite), PNG reference images for each UI element, and a debug_output/ folder of pre-captured grayscale/annotated debug screenshots. Dependencies: flask, pyautogui, requests, Pillow, numpy, webbrowser. Safety considerations (for authorized testing): run in an isolated VM; PyAutoGUI FAILSAFE is enabled (move mouse to a screen corner to abort); WEBSITE_URL is hardcoded to https://gmail.com.
```

## Environment Setup
Start auto2.py: the Flask server starts on localhost:5000 and opens index.html in the browser. A second thread runs start_automation(), opening gmail.com in a real browser on the attacker machine and calling wait_for_step('email') to await the first relayed value.

## Step-by-Step Reproduction

### Step 01: Launch the phishing toolkit and prime the automation thread
**Action:**
Run auto2.py to start the Flask server (localhost:5000) serving index.html, while a second automation thread opens gmail.com in a real browser on the attacker's machine and waits on wait_for_step('email').

**Expected Outcome:**
The phishing page is live and the attacker's own browser sits on the genuine Gmail sign-in page, ready to receive relayed keystrokes.

### Step 02: Relay the victim's credentials and MFA code in real time
**Action:**
Once socially engineered onto the phishing page, the victim enters their email (POSTed to /submit, saved to username.txt, typed into Gmail's email field via PyAutoGUI), then their password (password.txt); the automation clicks through Google's 'Try another way' / security-code prompts (button1.png, button2.png) and relays the MFA/security code as it is entered (mfa_codes.txt), with /result polled continuously to mirror success/failure back to the victim.

**Expected Outcome:**
Each submitted value is captured to disk and simultaneously typed into the real Gmail login flow on the attacker's machine, advancing it step by step.

### Step 03: Confirm account takeover
**Action:**
After the MFA step succeeds, observe the attacker browser and the victim-facing redirect.

**Expected Outcome:**
The victim is redirected to the real Google challenge URL (accounts.google.com/signin/v2/challenge/pwd) to mask the compromise, while the attacker's browser session is left fully authenticated to Gmail; username.txt, password.txt, and mfa_codes.txt contain the captured values.

## Success Indicator
The attacker's browser is authenticated to Gmail with a valid session; username.txt, password.txt, and mfa_codes.txt contain the captured credential and MFA values; the victim is redirected to the real Google challenge URL, making the compromise appear as a normal, successful login.

## Known Failure Modes
PyAutoGUI image-matching fails if screen resolution or DPI changes (mitigated by the included test.py debug suite, which runs diagnostics across multiple confidence levels and can recapture reference images). TOTP codes are valid for roughly 30 seconds, and the MFA_IMAGE locator's 20-second timeout can expire before the code is typed, failing that step. The victim notices the URL is not accounts.google.com and abandons the page. A push/tap MFA prompt appears instead of a text code field and button1.png/button2.png are not found, though the frontend advances automatically via a timeout fallback in that case.

## Demonstration Video
- URL: https://youtu.be/khWQ83YGuq4

## Screenshot Evidence
### image_2026-12-23_164739808
![image_2026-12-23_164739808](./screenshots/image_2026-12-23_164739808.png)

### image_2026-12-23_164824289
![image_2026-12-23_164824289](./screenshots/image_2026-12-23_164824289.png)

## References & Citations
- **[DOCS]** FIDO Alliance — WebAuthn/FIDO2 Specification (phishing-resistant MFA) (https://fidoalliance.org)
- **[DOCS]** Google Advanced Protection Program (https://landing.google.com/advancedprotection/)
- **[DOCS]** CISA Advisory AA22-074A — Phishing-Resistant MFA Guidance (https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-074a)

