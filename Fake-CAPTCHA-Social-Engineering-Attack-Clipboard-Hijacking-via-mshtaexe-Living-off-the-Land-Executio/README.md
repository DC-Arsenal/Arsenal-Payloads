# Fake CAPTCHA Social Engineering Attack: Clipboard Hijacking via mshta.exe Living-off-the-Land Execution

**Affected Application:** Browser NA
**Severity:** High
**Author:** @AdminGhost
**License:** Educational Use Only

**Platforms:** Windows, Web
**Vulnerability Types:** Social Engineering, Living off the Land Binary (LOLBin) Abuse, Clipboard Hijacking
**Attack Vector:** Network (Unauth)
**Outcomes:** Remote Code Execution, Data Exposure, Credential Capture, Data Exfiltration

---

## Executive Summary
This exploit leverages a deceptive web interface designed to mimic a standard Google reCAPTCHA 'I am not a robot' verification box. When the user interacts with the checkbox, an underlying JavaScript routine programmatically replaces the system clipboard with an obfuscated command string. The user is then tricked into opening the Windows Run prompt and pasting the buffer, which invokes a native trusted binary (mshta.exe) to retrieve a secondary payload over the network — bypassing edge security boundaries like email gateways and web filters that block traditional malicious file downloads, sinc

## Technical Description
Root cause: the core weakness is not a software bug but an asset design gap — it combines the browser's legitimate ability to write to the system clipboard via JavaScript with the unrestricted access standard users have to the Run dialog and dual-use administrative binaries (mshta.exe), mapping to CWE-20 (Improper Input Validation) and CWE-114 (Process Control). Historically, social engineering relied on convincing users to download and run double-extension files; as email filters blocked these attachments, attackers shifted to this browser-delivered, Living-off-the-Land (LotL) execution model that abuses built-in, pre-installed Windows utilities and bypasses signature-based email gateways entirely, since no file is ever sent to the target's inbox. The attack chain: initial access is achieved purely through browser-driven social engineering (the victim clicks a rogue verification asset); the resulting process inherits the logged-in user's privileges (full system control if that user is an administrator); persistence is outside the scope of this initial-access vector and depends on whatever secondary payload is delivered; evasion comes from avoiding standalone .exe files on disk and executing directly inside native OS infrastructure. This technique (commonly dubbed 'ClickFix' in the wild) is frequently used by initial access brokers (IABs) and advanced persistent threats to establish an initial corporate foothold prior to ransomware deployment or lateral movement — an employee interacting with a compromised vendor portal or malicious advertisement can open a direct command shell connection out of an otherwise secure network segment, permitting external mapping of internal topology or domain credential harvesting. Per the source report's risk metrics: likelihood High (continuous use of web-based social engineering), exploitability High (minimal technical payload formatting needed; relies entirely on user compliance), attack complexity Low (no software vulnerability or memory corruption is exploited at all).

## Prerequisites
- Victim must visit the malicious or compromised web page, click the fake CAPTCHA checkbox, and be willing to open the Windows Run dialog and paste the clipboard content
- Target system must allow outbound connections to attacker-controlled infrastructure on non-standard ports (e.g. 8000/8080) and lack application control policies (AppLocker/WDAC) blocking mshta.exe
- Attacker requires the ability to host the deceptive web page plus staging servers for the HTA payload (port 8000) and the PowerShell stager (port 8080), and a listener for the resulting shell (port 6666)

## Test Environment
```
Isolated lab network with two virtualized hosts on a Bridged Adapter: an attacker Kali Linux machine and a Windows 10 Enterprise Workstation target, with Python 3.x (http.server), the netcat utility (nc), and a text editor (Mousepad) available on the attacker side.
```

## Environment Setup
Clone the fake reCAPTCHA phishing project and, from inside its directory, start the primary staging server with `python3 -m http.server 8000` (running this from outside the project directory causes HTTP 404 errors when the client requests resources). In a second terminal, from the directory containing the PowerShell staging script (powercat.ps1), start the payload delivery server with `python3 -m http.server 8080`. In a third terminal, start the callback listener with `nc -lvnp 6666`.

## Step-by-Step Reproduction

### Step 01: Victim visits the fake CAPTCHA page
**Action:**
From the Windows workstation browser, navigate to the staging page and hard-refresh (Ctrl+F5) to bypass the browser cache.

**Expected Outcome:**
Page loads showing a deceptive 'I am not a robot' reCAPTCHA checkbox

### Step 02: Clipboard is silently hijacked
**Action:**
Victim clicks the reCAPTCHA checkbox, triggering JavaScript that programmatically overwrites the system clipboard with an obfuscated mshta command string.

**Expected Outcome:**
Clipboard now contains the attacker's command string without any visible indication to the user

### Step 03: Victim executes the payload via the Run dialog
**Action:**
Victim opens the Run dialog (Win+R), clears any existing text, pastes the clipboard content, and presses Enter — invoking mshta.exe to fetch the HTA from the port 8000 server, which in turn retrieves and runs the PowerShell stager (powercat.ps1) from the port 8080 server.

**Expected Outcome:**
Port 8000 terminal logs a successful GET for the recaptcha-verify HTA path (200); port 8080 terminal logs a successful GET for powercat.ps1 (200); the port 6666 listener receives an interactive shell session from the target

## Success Indicator
The netcat listener on port 6666 receives an interactive command-line session originating from the target workstation, preceded by successful HTTP 200 GET log entries on both the port 8000 (HTA) and port 8080 (PowerShell stager) staging servers.

## Known Failure Modes
Fails if the victim copies other text before opening the Run dialog (overwriting the staged clipboard payload), if the staging servers are launched from the wrong local directory (causing HTTP 404s), or if endpoint protection/application control (AppLocker/WDAC) blocks or terminates mshta.exe execution. A missing space in the generated command string (between 'mshta' and the URL) can also cause a protocol-handler parsing failure, requiring a fix to the page's JavaScript and a reload in a fresh browser context.

## Demonstration Video
- URL: https://youtu.be/ujcbnnwLko0

## Screenshot Evidence
### image_2026-12-22_114135040
![image_2026-12-22_114135040](./screenshots/image_2026-12-22_114135040.png)

## References & Citations
- **[DOCS]** recaptcha-phish PoC (GitHub, JohnHammond) (https://github.com/JohnHammond/recaptcha-phish)
- **[DOCS]** Original writeup — 'Hacking Windows with Fake CAPTCHAs' (https://inventyourshit.com/hacking-windows-with-fake-captchas/)
- **[DOCS]** LOLBAS Project — Mshta.exe (https://lolbas-project.github.io/lolbas/Binaries/Mshta/)
- **[DOCS]** MITRE ATT&CK T1218.005 — System Binary Proxy Execution: Mshta (https://attack.mitre.org/techniques/T1218/005/)
- **[DOCS]** CWE-20 — Improper Input Validation (https://cwe.mitre.org/data/definitions/20.html)

