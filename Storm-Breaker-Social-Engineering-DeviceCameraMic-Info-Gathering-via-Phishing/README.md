# Storm-Breaker Social Engineering & Device/Camera/Mic Info Gathering via Phishing

**Affected Application:** All NA
**Severity:** Medium
**Author:** @AdminGhost
**License:** Educational Use Only

**Platforms:** Linux, Android, Windows, macOS, Web
**Vulnerability Types:** Social Engineering, Phishing, Information Disclosure
**Attack Vector:** Network (Auth)
**Outcomes:** Data Exposure, Data Exfiltration, Credential Capture

---

## Executive Summary
Storm-Breaker is an open-source social engineering and information-gathering tool that generates convincing phishing lure pages (a weather app, a "Find People Near You" social app, etc.), tunnels them to the public internet via Ngrok/Cloudflared, and — once a victim opens the link — automatically captures their IP address, device/browser fingerprint, and, if permissions are granted, their precise geolocation, camera photo, or microphone audio, all surfaced on a password-protected web control panel in real time.

## Technical Description
Storm-Breaker (developed by ultrasecurity, available on GitHub) automates the classic social-engineering credential/data-harvesting pattern: a Flask-based local web server (Python 3 + PHP, `receiver.php`) hosts ready-made phishing templates (`normal_data`, `nearyou`, `weather`, `camera_temp`, `microphone`), which Ngrok or Cloudflared exposes on a public URL without revealing the attacker's real IP. Social engineering remains dangerous because it requires no advanced technical skill, targets the human element rather than software vulnerabilities, is difficult for firewalls/antivirus to detect, and can bypass technical defenses entirely by exploiting trust. Basic IP/OS/browser/CPU/screen/timezone fingerprinting happens automatically the instant the link is opened, with no active input needed from the victim beyond that; geolocation, camera, and microphone capture additionally rely on the victim granting the corresponding browser permission prompt (via the Geolocation and MediaDevices APIs), which is the only meaningful friction point a security-aware user could recognize and deny. Compared with similar tools (Seeker, IP-Logger), Storm-Breaker stands out for combining a full web control panel, multiple convincing templates, and camera/microphone access in one open-source package, making it one of the more comprehensive social-engineering tools used in cybersecurity learning, CTF challenges, and penetration-testing demonstrations. Using it against real individuals without explicit consent is a serious offense — in India it falls under IT Act 2000 Sections 66 (computer-related offences), 66C (identity theft), and 66D (cheating by personation using computer resources).

## Prerequisites
- Attacker needs a working internet connection, a free Ngrok (or Cloudflared) account, and the ability to clone and run Storm-Breaker (Python 3.x + pip) on Kali/Debian Linux or Termux
- Victim must be lured into opening the generated phishing link (via WhatsApp, email, SMS, or another messaging platform) through convincing social engineering
- Camera/microphone/geolocation capture additionally requires the victim to grant the corresponding browser permission prompt; basic IP/device/browser fingerprinting requires no permission grant at all

## Test Environment
```
VirtualBox VM: Kali Linux (Rolling) guest on a Windows host; Ngrok Free Plan v3.39.8 for public tunneling; Python 3.11; Storm-Breaker V3.
```

## Environment Setup
Clone and install: `git clone https://github.com/ultrasecurity/Storm-Breaker.git && cd Storm-Breaker && sudo ./install.sh`, then `pip install -r requirements.txt`. Launch the tool with `python3 st.py` (starts the local web panel on `localhost:2525`), then in a separate terminal run `sudo apt install ngrok && ngrok http 2525` to get a public forwarding URL. Open that Ngrok URL in a browser and log into the web panel with the default credentials (`admin`/`admin`).

## Step-by-Step Reproduction

### Step 01: Select a phishing template and generate the link
**Action:**
From the web control panel, pick a ready-made lure page (e.g. `weather` for a fake weather app, or `nearyou` for a fake "Find People Near You" social app) and copy its generated link.

**Expected Outcome:**
A public phishing URL (via the Ngrok tunnel) is ready to send to the target

### Step 02: Deliver the link and have the victim open it
**Action:**
Send the generated link to the victim via WhatsApp, email, SMS, or another messaging platform, using social engineering to get them to open it and, for the location/camera/mic templates, click through the page (e.g. "Continue") to trigger the browser permission prompt.

**Expected Outcome:**
The victim's browser requests location/camera/microphone permission depending on the chosen template; basic device/IP data is captured immediately regardless of whether further permissions are granted

### Step 03: Observe captured data on the control panel
**Action:**
Watch the Storm-Breaker web panel (and the Ngrok terminal log) for incoming `POST /receiver.php` requests.

**Expected Outcome:**
The panel displays the victim's public IP, OS, browser, CPU architecture, screen resolution, timezone, and language in real time, with HTTP 200 OK responses confirming each capture

## Success Indicator
The attacker's web panel displays the victim's IP address, OS, browser version, CPU architecture, screen resolution, timezone, and language in real time, and the Ngrok terminal confirms successful `POST /receiver.php` (and template-specific handler) requests with HTTP 200 OK responses.

## Known Failure Modes
Fails, or is more easily caught, if the victim inspects the URL and notices an unusual Ngrok domain, denies the camera/microphone/location permission prompt, uses tracking-script-blocking browser extensions (uBlock Origin, Privacy Badger), or never opens the link at all; geolocation/camera/microphone data specifically requires the victim to actively grant that permission.

## Demonstration Video
- URL: https://youtu.be/09bZmzHFbHg

## References & Citations
- **[DOCS]** Storm-Breaker (GitHub, ultrasecurity) (https://github.com/ultrasecurity/Storm-Breaker)
- **[DOCS]** OWASP — Social Engineering (https://owasp.org)
- **[DOCS]** MDN — Geolocation API (https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API)

