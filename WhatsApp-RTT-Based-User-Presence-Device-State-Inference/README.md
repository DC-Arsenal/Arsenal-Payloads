# WhatsApp RTT-Based User Presence & Device State Inference

**Affected Application:** Whatsapp NA
**Severity:** Medium
**Author:** @AdminGhost
**License:** Educational Use Only

**Platforms:** Android, iOS
**Vulnerability Types:** Broken Access Control
**Attack Vector:** Network (Unauth)
**Outcomes:** Data Exfiltration

---

## Executive Summary
This exploit leverages WhatsApp's message delivery receipt (CLIENT ACK) timing to infer a target user's real-time device state , including whether their screen is on/off, the WhatsApp app is in the foreground/background, or the device is offline , without the target's knowledge. It does so by repeatedly sending invisible "reaction removal" probes and measuring the Round-Trip Time (RTT) of the delivery acknowledgement, classifying device state using thresholds derived from the academic "Careless Whisper" paper.

## Technical Description
Exploit Behavior: Silent reaction probes (empty-string emoji reactions to non-existent message IDs) are sent at configurable intervals. The RTT of each CLIENT ACK receipt is measured and classified into device states: App Foreground, App Background, Screen On, Screen Off, or Offline. A device fingerprint (iOS vs Android) and anomaly flags (ghost sessions, modded clients) are also derived.

## Prerequisites
- Attacker must have a valid WhatsApp account; target must have the attacker's number in contacts OR accept messages from unknown numbers; Baileys (unofficial WhatsApp Web API) access

## Test Environment
```
Testing Environment: Node.js server with Express + Socket.IO; web dashboard served at localhost:3000
Tools and Dependencies: @whiskeysockets/baileys, express, socket.io, qrcode, qrcode-terminal
Safety Considerations: Use a burner WhatsApp account. Avoid intervals under 10 seconds to reduce ban risk. Do not test against non-consenting individuals.
```

## Environment Setup
Run node server.js , server starts on port 3000
Open http://localhost:3000 in a browser

## Step-by-Step Reproduction

### Step 01: Whatsapp Auth Setup
**Action:**
Scan the displayed QR code with the attacker's WhatsApp account


**Expected Outcome:**
Authentication for whatsapp agent successful.

### Step 02: Monitoring Setup
**Action:**
Enter the target's phone number, probe interval (seconds), and monitoring duration


**Expected Outcome:**
Monitoring start

### Step 03: Monitoring Start
**Action:**
Click "Start Monitoring" , the MonitoringController begins sending reaction-removal probes via connector.sendProbe()

After a few calibration probes the device status should be visible

**Expected Outcome:**
Device Status visible

## Success Indicator
RTT measurements are received and classified with a locked baseline after 5+ calibration samples. The UI dashboard shows consistent state transitions over time.

## Known Failure Modes
Target has no internet connection (OFFLINE result); WhatsApp bans the probing account for aggressive interval usage; the target is using a Web/Desktop session which may alter receipt timing; baseline calibration fails if the first several probes return wildly inconsistent RTTs.

## Demonstration Video
- URL: https://youtu.be/a5ZkKduZAbY
- Description: Whatsapp RTT demonstration

## Screenshot Evidence
### image_2026-12-21_201743888
![image_2026-12-21_201743888](./screenshots/image_2026-12-21_201743888.png)

## References & Citations
- **[PAPER]** Careless Whisper: Exploiting WhatsApp for Tracking Users 
- **[GITHUB]** GITHUB (https://github.com/WhiskeySockets/Baileys)
  - Usage: Baileys Agent

