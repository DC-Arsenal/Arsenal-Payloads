# WhatsApp VoIP Call IP Address Leakage via STUN Protocol Packet Capture

**Affected Application:** WhatsApp Desktop (VoIP Calling) Depends on WhatsApp's server-side relay policy
**Severity:** Medium
**Author:** @AdminGhost
**License:** Educational Use Only

**Platforms:** Windows, macOS
**Vulnerability Types:** Information Disclosure, Network Traffic Analysis, Broken Access Control
**Attack Vector:** Network (Unauth)
**Outcomes:** Data Exposure, Data Exfiltration

---

## Executive Summary
WhatsApp uses VoIP for calls, and under certain network conditions calls connect directly between two devices (peer-to-peer) for better audio/video quality. When this occurs, the public IP address of the remote party becomes visible in network traffic. An attacker running Wireshark during an active WhatsApp call can filter for STUN/UDP packets and extract the caller's real IP address, which can then be fed into geolocation services to approximate the target's physical location — all without any malware, phishing links, or victim interaction beyond answering the call.

## Technical Description
Root cause: WhatsApp's peer-to-peer VoIP routing, optimized for call quality, relies on the STUN protocol to help devices discover their public IP and traverse NAT firewalls — this inherently exposes both parties' public IPs at the network layer during connection negotiation whenever WhatsApp does not route the call through its own relay (TURN) servers (CWE-200: Exposure of Sensitive Information to an Unauthorized Actor). This class of flaw — VoIP applications leaking caller IP addresses — has been known since Skype's mid-2000s peer-to-peer architecture, and was only mitigated there when Microsoft moved Skype to cloud-based relay routing in 2017; WhatsApp's end-to-end encryption of call content never addressed this network-metadata exposure, and its 2017 'Silence Unknown Callers' feature only partially mitigates it. The same class of issue affects other WebRTC/STUN/ICE-based VoIP tools (some configurations of Signal, Telegram, and Zoom), making it an ecosystem-wide challenge rather than a WhatsApp-specific bug. The technique is favored in OSINT gathering, stalkerware, and scammer-tracking scenarios — used by domestic abusers, online harassers, scammers performing pre-fraud reconnaissance, and nation-state actors surveilling journalists/dissidents (WhatsApp's call infrastructure has separately drawn nation-state interest, as in NSO Group's 2019 Pegasus-related WhatsApp exploitation, though that is a technically distinct vector). Execution is entirely passive from the network's perspective — the attacker captures only their own local traffic — making it undetectable by the target, by WhatsApp's servers, or by any IDS/IPS on the target's network; no anomalous packets are ever sent to the victim. Risk metrics per the source report: likelihood High (no malware, exploits, or specialized skills needed — only free tools), exploitability High (completable in under one minute once a call connects), attack complexity Low (install a free tool, apply a one-word filter, read two IP columns). Regulatory exposure for platform operators spans GDPR (IP/location are personal data) and India's DPDP Act 2023, while deliberate attacker use constitutes illegal surveillance under most jurisdictions' privacy/IT laws (e.g. India IT Act Section 66E).

## Prerequisites
- Attacker must be able to initiate or receive a WhatsApp voice/video call with the target (requires only their phone number) using WhatsApp Desktop — not WhatsApp Web, which does not expose the same network-layer traffic
- Wireshark (with Npcap on Windows) installed on the attacker's machine, with basic familiarity with the `stun` display filter
- WhatsApp must route the call peer-to-peer rather than through its relay (TURN) servers, and the target must not be using a VPN — both outside the attacker's direct control

## Test Environment
```
Two devices/accounts simulating attacker and target roles: an attacker machine (Windows 10/11 or macOS 12+) running WhatsApp Desktop and Wireshark, and a target-simulation device on a separate network (e.g. a mobile data hotspot) to ensure distinct public IPs appear — testing both devices on the same LAN only yields unroutable RFC 1918 addresses and will not reflect real-world conditions. No VPN on the target device for the positive-case test (VPN scenarios are tested separately as a negative case).
```

## Environment Setup
Install WhatsApp Desktop from whatsapp.com/download and link it via QR code — not WhatsApp Web, which does not expose the same OS-level network traffic. Install Wireshark from wireshark.org, accepting the Npcap component on Windows (enable 'WinPcap API-compatible mode'); on macOS Wireshark bundles libpcap; on Linux run with `sudo` or add the user to the `wireshark` group. Launch Wireshark and identify the active internet-facing interface (e.g. 'Wi-Fi'/'Ethernet' on Windows, `en0` on macOS, `eth0`/`wlan0` on Linux).

## Step-by-Step Reproduction

### Step 01: Start capture and apply the STUN filter
**Action:**
Begin a Wireshark capture on the correct interface before placing or answering the call, then apply the display filter `stun` (or `stun && udp`) to isolate STUN/UDP NAT-traversal packets.

**Expected Outcome:**
The capture view is filtered to show only STUN handshake packets once a call connects

### Step 02: Initiate or answer the WhatsApp call
**Action:**
Place or answer a WhatsApp voice/video call with the target and let it connect (ringing alone does not trigger STUN negotiation).

**Expected Outcome:**
Within a few seconds of connection, STUN/UDP packets appear in the Wireshark packet list

### Step 03: Extract and geolocate the target's IP
**Action:**
Compare the Source/Destination IP columns against the attacker's own public IP (confirmed via `curl https://api.ipify.org`); the remaining IP belongs to the target. Submit it to a geolocation lookup service (e.g. iplocation.net, ipinfo.io, ipapi.co).

**Expected Outcome:**
Lookup returns the target's ISP, approximate city/region, and country — a residential/mobile ISP (rather than a Meta/Facebook ASN range) confirms the call was routed P2P rather than through WhatsApp's relay servers

## Success Indicator
STUN/UDP packets appear during the active call, a non-WhatsApp-server IP is visible in the Source/Destination columns, and a geolocation lookup on that IP resolves to a residential/mobile ISP with a city/region consistent with the target's known location.

## Known Failure Modes
Fails if WhatsApp routes the call through its relay (TURN) servers instead of P2P (only Meta/Facebook server IPs are visible), if the target is using a VPN (the captured IP belongs to the VPN exit node), if the target has enabled WhatsApp's 'Protect IP Address in Calls' setting (forces relay routing), or if the attacker uses WhatsApp Web instead of the Desktop app. Also fails or gives imprecise results if the target is behind Carrier-Grade NAT (CGNAT) or on a corporate network whose firewall blocks outbound STUN traffic, forcing relay routing automatically.

## Demonstration Video
- URL: https://youtu.be/WpFcF7k68BM
- Description: Screen recording demonstrating the full technique: Wireshark capture setup, applying the STUN display filter, initiating the WhatsApp call, and geolocating the extracted target IP.

## Screenshot Evidence
### image_2026-12-22_115717168
![image_2026-12-22_115717168](./screenshots/image_2026-12-22_115717168.png)

### image_2026-12-22_115738109
![image_2026-12-22_115738109](./screenshots/image_2026-12-22_115738109.png)

## References & Citations
- **[DOCS]** Original research — 'How to Find WhatsApp Call IP in 1 Minute' (Medium) (https://x-it.medium.com/how-to-find-whatsapp-call-ip-in-1-minute-2163a73372e3)
- **[DOCS]** WhatsApp Security Advisories (https://www.whatsapp.com/security/advisories)
- **[DOCS]** EFF Surveillance Self-Defense — VoIP Privacy (https://ssd.eff.org)
- **[DOCS]** RFC 8827 — WebRTC Security Architecture (https://datatracker.ietf.org/doc/html/rfc8827)
- **[DOCS]** Wireshark VoIP Calls Analysis Wiki (https://wiki.wireshark.org/VoIP_calls)

