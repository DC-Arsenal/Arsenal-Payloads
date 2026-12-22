# Screensaver File (.SCR) Remote Access Trojan via PS2EXE-Compiled PowerShell Payload with MeshCentral C2 Integration

**Affected Application:** Windows All
**Severity:** Critical
**Author:** @AdminGhost
**License:** Educational Use Only

**Platforms:** Windows
**Architectures:** x86-64
**Vulnerability Types:** Social Engineering, Trojan Delivery, Remote Access / C2, Command Injection, RCE
**Attack Vector:** Local
**Outcomes:** Remote Code Execution, Privilege Escalation, Data Exposure, RCE

---

## Executive Summary
This attack converts a PowerShell script into a Windows PE executable using PS2EXE, renames it with a .SCR (screensaver) extension, and delivers it via social engineering. Upon execution, the payload silently displays a decoy image while downloading and installing a MeshCentral remote management agent in the background, establishing a persistent, full-featured remote access channel to an attacker-controlled C2 server. The attacker gains complete GUI, shell, and file system control of the victim endpoint.

## Technical Description
Root cause: three compounding weaknesses enable this attack — Windows registers .SCR files as executable PE binaries (a legacy of the original screensaver architecture) even though users associate the extension with images, not executables; social engineering exploits this misconception to induce execution; and the payload abuses a legitimate, widely-trusted RMM tool (MeshCentral), so its agent traffic and binary signatures are not inherently flagged as malicious (CWE-506: Embedded Malicious Code, CWE-693: Protection Mechanism Failure). Screensaver-based malware delivery dates to early-2000s worm/trojan campaigns and persists because .SCR files still receive less scrutiny than .EXE files from users and some security tooling; pairing this delivery vector with legitimate RMM software as C2 infrastructure is a 'living off the land' technique that has grown significantly since roughly 2020. CISA Advisory AA23-025A (January 2023) specifically documented threat actors abusing legitimate RMM software (including ScreenConnect and AnyDesk) for financial fraud and persistent access, and MeshCentral has separately been observed in similar abuse cases, including ransomware affiliate toolkits used to maintain access during pre-ransomware dwell periods. The full attack chain spans six stages: the attacker compiles a PowerShell script to a .EXE via PS2EXE with -noConsole/-requireAdmin flags, embeds a base64 decoy image, and renames the output to .SCR; the payload is delivered via phishing/USB/shared-drive; the victim executes it and approves a UAC elevation prompt while a decoy image displays; the MeshCentral agent is silently downloaded and installed as a persistent Windows service; the agent registers outbound to the attacker's MeshCentral portal; and the attacker gains full, reboot-persistent remote control. Risk metrics per the source report: likelihood High (low barrier to entry, commodity tooling, widely-used delivery methods), exploitability High (no programming knowledge required — entirely step-by-step tooling-based), attack complexity Low (requires only social engineering and freely available tools). The technique has evolved from simple early-2000s .SCR worms to multi-stage chains pairing this delivery format with compiled PowerShell payloads and legitimate, signed RMM binaries as C2 agents, with PS2EXE-based script-to-binary conversion being a growing evasion trend that reduces reliance on more easily detected script-based execution.

## Prerequisites
- Victim must execute the delivered .SCR payload and approve (or already hold) UAC/administrative elevation
- Attacker requires a VPS with public DNS/IP (~$5/month), Node.js/npm, and the free PS2EXE PowerShell module to build the payload, plus a MeshCentral instance deployed and reachable on port 443
- A social engineering delivery vector (phishing email attachment, USB drop, or poisoned shared drive) and outbound internet access from the victim endpoint to the attacker's domain on port 443

## Test Environment
```
Attacker-controlled VPS running Node.js/npm with MeshCentral deployed and a public DNS record; attacker workstation with the PS2EXE PowerShell module installed (`Install-Module -Name ps2exe`); a target Windows endpoint (victim) with no application control (AppLocker/WDAC) restricting .SCR execution.
```

## Environment Setup
Image setup: convert a chosen decoy image to base64 (`[Convert]::ToBase64String([IO.File]::ReadAllBytes("image.png")) | Set-Clipboard`) and embed it in the DisplayImage($base64Image) placeholder of the payload script. MeshCentral setup: on the server run `npm install meshcentral`, `cd meshcentral/`, edit `meshcentral-data/config.json` to enable WANonly, allowAgentDownload, port 443, aliasport 443, redirport 80 (false), and newAccounts, then start it with `node node_modules/meshcentral`; create an account and group on the web portal, add an agent (Background only install type), and copy the Mesh Agent download URL into the payload's $AgentUrl variable. Conversion to .SCR: compile the script with `Invoke-PS2EXE .\InstallAgent.ps1 .\screensaver.exe -noConsole -requireAdmin -iconFile .\image.ico`, then rename the output from .exe to .scr.

## Step-by-Step Reproduction

### Step 01: Deliver the .SCR payload
**Action:**
Deliver the renamed .scr payload to the victim via a phishing email attachment, USB drop, or a poisoned shared drive.

**Expected Outcome:**
Victim receives and is induced to open the file

### Step 02: Victim executes the payload
**Action:**
Victim double-clicks the .SCR file; a UAC elevation prompt appears and the victim approves it (or the victim is already a local admin). A decoy image is displayed while the MeshCentral agent is silently downloaded and installed as a persistent Windows service in the background.

**Expected Outcome:**
A new service (e.g. 'Mesh Agent') is created shortly after execution; meshagent.exe establishes an outbound HTTPS connection to the attacker's MeshCentral server

### Step 03: Verify C2 registration and take control
**Action:**
On the attacker's MeshCentral web portal, confirm the victim device has registered under the configured group, then click the device to open remote desktop, terminal, file manager, or process control.

**Expected Outcome:**
Device appears online in the MeshCentral interface; the attacker obtains full interactive remote desktop/shell/file-system access that persists across reboots

## Success Indicator
The victim device appears online in the attacker's MeshCentral portal shortly after .SCR execution, and the attacker can open remote desktop, terminal, file manager, and process control sessions against it — persisting across reboots and logoffs.

## Known Failure Modes
Fails if the victim declines the UAC elevation prompt, if endpoint protection blocks unsigned or PS2EXE-compiled binaries, if network egress controls block the agent download URL or C2 connection, or if the MeshCentral server is unreachable or misconfigured. AppLocker/WDAC policies blocking .SCR execution from user-writable directories, or removal of local administrator rights from standard users, also prevent successful installation even if the victim runs the file and approves UAC.

## Demonstration Video
- URL: https://youtu.be/IHw_K61Svdc

## Screenshot Evidence
### image_2026-12-22_111709268
![image_2026-12-22_111709268](./screenshots/image_2026-12-22_111709268.png)

### image_2026-12-22_111749148
![image_2026-12-22_111749148](./screenshots/image_2026-12-22_111749148.png)

### image_2026-12-22_111828565
![image_2026-12-22_111828565](./screenshots/image_2026-12-22_111828565.png)

### image_2026-12-22_111902711
![image_2026-12-22_111902711](./screenshots/image_2026-12-22_111902711.png)

## References & Citations
- **[DOCS]** CISA Advisory AA23-025A — Protecting Against Malicious Use of RMM Software (https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-025a)
- **[DOCS]** CWE-506 — Embedded Malicious Code (https://cwe.mitre.org/data/definitions/506.html)
- **[DOCS]** MITRE ATT&CK T1204.002 — User Execution: Malicious File (https://attack.mitre.org/techniques/T1204/002/)
- **[DOCS]** PS2EXE GitHub Repository (https://github.com/MScholtes/PS2EXE)
- **[DOCS]** MeshCentral Official Documentation (https://meshcentral.com/docs)

