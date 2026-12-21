# Trojanized Legitimate Application Installer Bundled with RMM Agent for Persistent Unauthorized Remote Access

**Affected Application:** Windows 7/8/9/10/11
**Severity:** Critical
**Author:** @AdminGhost
**License:** Educational Use Only

**Platforms:** Windows
**Architectures:** x86-64
**Vulnerability Types:** RCE
**Attack Vector:** Local
**Outcomes:** RCE, Data Exfiltration, Session Hijack, Arbitrary File Read, Arbitrary File Write

---

## Executive Summary
Attacker repackages a legitimate, trusted installer (e.g., Telegram Desktop) to silently bundle a Remote Monitoring and Management agent (MeshCentral). The victim sees a normal install; the RMM agent registers as a Windows service and opens a persistent, encrypted (WSS/443) channel to attacker infrastructure. Because the agent is a legitimate, often-signed binary, it evades signature-based AV and blends with normal IT activity.

## Technical Description
Root cause: trust in installer appearance, no supply-chain hash verification by end users, and the dual-use nature of RMM tools. Prevalent since 2021+, named in CISA AA23-025A (Jan 2023). MITRE ATT&CK: T1189/T1204.002 (Initial Access), T1219 (C2), T1543.003 (Persistence), T1036 (Masquerading), T1027 (Obfuscation).

Attack chain: (1) Attacker stands up a MeshCentral server with valid TLS and a pre-configured agent install package. (2) Official installer is repackaged with a wrapper that silently installs the RMM agent alongside the real app. (3) Trojanized installer is distributed via SEO poisoning, phishing, or a watering-hole site. (4) Victim runs it; the real app installs visibly while the agent registers as a service and starts beaconing. (5) Attacker's dashboard shows the device online with full remote access.

## Prerequisites
- - Victim executes the trojanized installer (requires user interaction)
- - Attacker has a pre-configured, internet-reachable MeshCentral server
- - Outbound 443/4433 not blocked or TLS-inspected on the victim network
- - No admin rights required for user-space persistence; admin rights expand it to SYSTEM

## Test Environment
```
Windows 10 22H2 / Windows 11 23H2
```

## Environment Setup
A Server VM with nodejs and npm installed
A displayed image jpg/png file
.ico conversion of the same file
PS2EXE installed on Attacker PC ( Install-Module -Name ps2exe )

## Step-by-Step Reproduction

### Step 01: Image setup:
**Action:**
Open powershell in the directory with the Image .jpg/.png,ico files,installer file
Use the following command to convert chosen installer to base64 and copy it:
[Convert]::ToBase64String([IO.File]::ReadAllBytes("installer.exe")) | Set-Clipboard
Replace installer.exe with appropriate exe name and type
Replace DisplayImage($base64exe) in the script to the copied base64 code


**Expected Outcome:**
Initial ps1 file setup.

### Step 02: Meshcentral install and setup
**Action:**
On the server cli: npm install meshcentral
cd meshcentral/
sudo nano meshcentral-data/config.json
Remove the underscores (uncomment) on WANonly, allowAgentDownload,port, aliasport, redirport, newAccounts and change their values to true, true, 443, 443, 80,false


**Expected Outcome:**
MeshCentral Installed and configured on Attacker VM

### Step 03: MeshCentral Launch And Agent url
**Action:**
Start the meshcentral interface on the server with: 
node node_modules/meshcentral
Open on browser on DNS
Create account
Add group
Click on Add agent, change installation type to Background only on the dropdown menu and click on the download icon next to the Mesh Agent link to copy the download url
Replace download url ($AgentUrl) in the script to this copied url.


**Expected Outcome:**
MeshCentral launched and Agent url copied for payload script.

### Step 04: Payload Creation
**Action:**
Use the following command to turn the ps1 script to .exe:
Invoke-PS2EXE .\InstallAgent.ps1 .\screensaver.exe -noConsole -requireAdmin -iconFile .\image.ico
Replace image.ico to appropriate .ico name and replace screensaver.exe to required payload name.
Deliver the Payload


**Expected Outcome:**
Complete Payload Created and Deliverable

## Success Indicator
MeshCentral dashboard shows the victim device online and manageable; `meshagent.exe` (or renamed variant) present as a registered Windows service; outbound WSS session to attacker infrastructure established; legitimate app installs and runs normally with no victim suspicion.

## Known Failure Modes
EDR flags anomalous child-process spawning from the installer; AppLocker/WDAC blocks unsigned/non-allowlisted execution; firewall/proxy blocks the outbound MeshCentral connection; hash/signature mismatch detected before execution; AV flags modified PE headers on the repackaged installer.

## Demonstration Video
- URL: https://www.youtube.com/watch?v=50oIw6R_a9E
- Description: End to End Demonstration of the Exploit

## Screenshot Evidence
### Payload
![Payload](./screenshots/image_2026-12-21_182032332.png)

### Attacker Screen
![Attacker Screen](./screenshots/image_2026-12-21_182054109.png)

## References & Citations
- **[ARTICLE]** CISA AA23-025A — Malicious Actors Abuse Legitimate RMM Software (https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-025a)

