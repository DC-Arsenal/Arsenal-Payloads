# Android Accessibility Service Abuse for Silent Device Admin Escalation and Uninstall Prevention

**Affected Application:** Android Android 4.1 (API 16) through Android 12
**Severity:** Critical
**Author:** @AdminGhost
**License:** Educational Use Only

**Platforms:** Android, Mobile
**Vulnerability Types:** Execution with Unnecessary Privileges (CWE-250), Improper Access Control (CWE-284), Privilege Escalation, Persistence
**Attack Vector:** Client-side / Mobile — requires local execution and a user-granted Accessibility Service permission 
**Outcomes:** Privilege Escalation, Persistence / Uninstall Prevention, Credential Theft

---

## Executive Summary
A malicious Android application requests Accessibility Service permission under a legitimate-sounding pretext (e.g. a battery optimizer or cleaner tool). Once granted, it uses the Accessibility API to silently navigate system UI dialogs and activate itself as a Device Administrator without meaningful user consent. The app then monitors for deactivation or uninstall attempts and automatically dismisses them, anchoring itself to the device and preventing removal through normal means.

## Technical Description
Root cause: Android's Accessibility API is intentionally broad by design, since it needs deep system interaction to support assistive technologies, but the OS has no mechanism to distinguish genuine assistive input from malicious automation using the same capability. Accessibility API abuse was first prominently documented in banking trojan families around 2017–2018 (BankBot among the earliest widely analyzed examples), while Device Admin persistence techniques trace back even further, to early Android ransomware in 2014. The combination is extremely common in modern mobile malware: the majority of current Android banking trojans and spyware incorporate some form of Accessibility abuse as a core capability, and the technique is a staple of commodity malware distributed via phishing links, third-party APK stores, and occasionally compromised legitimate app listings. It sits at the intersection of initial access and persistence in the MITRE ATT&CK for Mobile framework (T1626 — Abuse Elevation Control Mechanism). In a BYOD context, an employee's personal device becomes persistently compromised with no easy remediation path, malware can exfiltrate corporate credentials or intercept MFA tokens while resisting removal, and the device may ultimately require a factory reset. Persistent compromise of this nature can trigger breach notification obligations under GDPR, India's DPDP Act, and HIPAA where corporate or patient data is accessed, and BYOD policies lacking MDM enforcement may constitute a compliance gap under PCI-DSS Requirement 12.

## Prerequisites
- User grants Accessibility Service permission to the malicious app
- "Install from Unknown Sources" enabled for sideloaded APKs, or the app passes Play Store review
- Attacker has the ability to distribute an APK to the target device and basic Android development knowledge to implement the Accessibility Service and Device Policy Manager integration
- The Accessibility service must be running at the moment the Device Admin activation dialog appears

## Test Environment
```
An Android phone running any affected version of Android, with an adb console on hand to reverse the exploit's effects during testing. Tools and dependencies: Kotlin, Expo, NPM, adb. This technique must only be performed in an isolated lab environment.
```

## Environment Setup
1) Create an Android application with a convincing legitimate pretext (utility app, cleaner, optimizer) and declare the necessary permission and service entries in the manifest, including a background service component that persists across reboots.
2) Register an Accessibility Service within the application, configure it to monitor system-wide UI events, and define which event types it should respond to.
3) Register a Device Admin Receiver within the application, define the policies it intends to enforce, and prepare the intent that triggers the system activation dialog.

## Step-by-Step Reproduction

### Step 01: Link the Accessibility and Device Admin components
**Action:**
On an appropriate trigger condition, have the Accessibility Service detect the Device Admin activation dialog and interact with it programmatically (tapping "Activate"). Implement equivalent logic to detect and dismiss any future deactivation or uninstall attempts.

**Expected Outcome:**
The service silently confirms Device Admin activation and stands ready to intercept any later deactivation/uninstall UI

### Step 02: Distribute, install, and obtain the Accessibility grant
**Action:**
Install the application on the target device via any available method, and social-engineer the user into granting Accessibility permission at the system prompt.

**Expected Outcome:**
App appears under Settings → Accessibility → Downloaded Apps with its toggle ON, and the toggle cannot be turned off or immediately re-enables itself

### Step 03: Confirm Device Admin escalation and uninstall prevention
**Action:**
Check Settings → Security → Device Admin Apps for the malicious app, and attempt to deactivate it and to uninstall the app via Settings → Apps. Cross-verify via `adb shell dpm list-owners`, `adb shell dumpsys device_policy`, `adb shell pm list packages -d`, and `adb shell dumpsys package [package.name] | grep flags`.

**Expected Outcome:**
The Deactivate button is greyed out, immediately dismissed, or navigates away; the Uninstall button shows an "Uninstall disabled by administrator" state or any tap on it is intercepted; ADB output shows the package under device-admin ownership with FLAG_SYSTEM or administrator-bound flags set

## Success Indicator
All three stages verify independently: (1) the app is listed and active under Accessibility → Downloaded Apps and its toggle resists being turned off; (2) the app appears in Settings → Security → Device Admin Apps and the Deactivate button is unresponsive, greyed out, or auto-dismissed, confirmed via `adb shell dpm list-owners` / `adb shell dumpsys device_policy`; (3) the app cannot be uninstalled via Settings → Apps, confirmed via `adb shell pm list packages -d` and `adb shell dumpsys package [

## Known Failure Modes
Fails if the user denies the Accessibility permission at the initial prompt; if the device runs Android 13+ with Restricted Settings blocking Accessibility grants for sideloaded APKs (bypassable only via ADB install with `--bypass-low-target-sdk-block` on a rooted lab device); or if Google Play Protect flags and removes the app before Device Admin activation completes. Also fails to intercept deactivation if the Accessibility service isn't running at the time of the attempt, or if its event filter is too narrow (missing `TYPE_WINDOW_STATE_CHANGED`) or its UI-element matching logic hasn't been updated for the target OS version's resource IDs/labels.

## Demonstration Video
- URL: https://drive.google.com/file/d/1zDvPjucoJZfASfHl2qvSqfxKFHlfyl12/view?usp=sharing
- Description: App Exploit demo — proof-of-concept recording of the Accessibility-to-Device-Admin escalation and uninstall-prevention chain, including a deactivation attempt being automatically dismissed in real time.

## References & Citations
- **[DOCS]** MITRE ATT&CK for Mobile — T1626: Abuse Elevation Control Mechanism (https://attack.mitre.org/techniques/T1626/)

