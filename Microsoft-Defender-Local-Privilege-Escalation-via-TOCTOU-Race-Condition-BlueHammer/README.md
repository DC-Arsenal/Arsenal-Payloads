# Microsoft Defender Local Privilege Escalation via TOCTOU Race Condition (BlueHammer)

**Affected Application:** Microsoft Defender Antimalware Platform <4.18.26030.3011
**Severity:** High
**CVE:** CVE-2026-33825
**Advisory:** https://msrc.microsoft.com/update-guide/vulnerabil
**Author:** @AdminGhost
**License:** Educational Use Only

**Platforms:** Windows
**Vulnerability Types:** Local Privilege Escalation, TOCTOU Race Condition, Broken Access Control
**Attack Vector:** Local — chained abuse of the Volume Shadow Copy Service, the Cloud Files API (cldapi.dll), Opportuni
**Outcomes:** Privilege Escalation, Credential Theft, Data Exposure

---

## Executive Summary
BlueHammer (CVE-2026-33825) is a local privilege escalation vulnerability in Microsoft Defender that lets an authenticated, low-privileged user reach NT AUTHORITY\SYSTEM by chaining Opportunistic Locks, the Windows Cloud Files API, NTFS junctions, and Object Manager symbolic links to win a TOCTOU race during a Defender signature update — tricking the privileged Defender service into reading the SAM database from a temporarily exposed Volume Shadow Copy snapshot, with no memory corruption or kernel zero-day involved.

## Technical Description
Root cause: insufficient granularity of access control (CWE-1220) combined with a Time-of-Check to Time-of-Use race condition (CWE-367) — Defender performs its signature-update and remediation operations with SYSTEM privileges while parsing file paths in user-writable locations, and fails to validate the absolute resolution of file handles against paths that a standard user can redirect via NTFS reparse points and Object Manager symlinks (OWASP: Broken Access Control). The vulnerability was first disclosed publicly via a GitHub PoC release on April 2, 2026 by a researcher using the pseudonyms "Nightmare-Eclipse"/"Chaotic Eclipse"/"MSNightmare", explicitly as a protest against MSRC's handling of prior reports — bypassing coordinated disclosure norms; Microsoft patched it in the April 2026 Patch Tuesday cycle. The same researcher went on to release related tools (RedSun/CVE-2026-41091, UnDefend/CVE-2026-45498, YellowKey, GreenPlasma, MiniPlasma, RoguePlanet) targeting the same architectural class of flaw. Following public release, CISA added the CVE to its Known Exploited Vulnerabilities catalog, and threat-intel vendors (Huntress, Vectra AI) corroborated active abuse by APT actors and ransomware affiliates — notably the Lynx ransomware syndicate — who folded the exploit into intrusion kill chains originating from compromised FortiGate SSL VPN access, since it grants deterministic, near-silent SYSTEM access without tripping typical memory-corruption detections. Persistence/evasion in the technique itself: after extracting and decrypting the NTLM hashes from the SAM hive, the exploit uses samlib.dll's SamiChangePasswordUser to briefly reset then restore the local administrator's password around spawning a SYSTEM shell, which sidesteps common password-change event-log triggers (e.g. Event ID 4724) and complicates forensic reconstruction. Risk metrics: likelihood High (public PoC, confirmed in-the-wild ransomware use), exploitability High (no memory corruption or kernel 0-day needed), attack complexity Low once compiled, with near-100% reliability on unpatched endpoints due to the Oplock-based stabilization of the race window.

## Prerequisites
- Local authenticated, low-privileged user session; the Cloud Files API (cldapi.dll) must be present and Defender real-time protection/signature updates must be active
- A version gap between the locally installed Defender definitions and Microsoft's upstream CDN, needed to initialize the vulnerable update sequence
- Target running an unpatched Defender Antimalware Platform (prior to 4.18.26030.3011); no advanced memory-exploitation skill or kernel zero-day is required

## Test Environment
```
Isolated, air-gapped Windows 11 VirtualBox VM with Microsoft Visual Studio 2022 (linked against cldapi.lib and samlib.lib) used to compile the publicly available BlueHammer PoC source, then run under a standard (non-admin) user session against a fully-patched Windows 11 target.
```

## Environment Setup
Build the public BlueHammer PoC in Visual Studio 2022 against the Windows SDK with cldapi.lib/samlib.lib linkage, then launch the compiled binary under a standard user session on the target VM. No exploit implementation details, payload construction, or reproduction steps are included here, per the source report's responsible-disclosure constraints.

## Step-by-Step Reproduction

### Step 01: Freeze Defender via VSS + Cloud Files API
**Action:**
Trigger a Defender scan (e.g. via an EICAR-based decoy) to force a Volume Shadow Copy snapshot, then register a fake Cloud Files sync root (cldapi.dll) and place a placeholder file so Defender's privileged read thread can be suspended with a batch Opportunistic Lock while it waits on that file.

**Expected Outcome:**
Defender's SYSTEM-privileged scanning thread is frozen mid-operation, holding the VSS snapshot open

### Step 02: Redirect the frozen read via namespace tricks
**Action:**
While Defender is suspended, replace the target directory with an NTFS junction and an Object Manager symbolic link that redirect Defender's eventual file read toward the SAM hive inside the VSS snapshot, then release the Oplock.

**Expected Outcome:**
Defender resumes and follows the redirected path, reading the protected SAM database as SYSTEM and returning the handle to the attacker

### Step 03: Extract credentials and check patch status
**Action:**
Parse the extracted SAM/LSA data to decrypt the NTLM hashes and attempt to spawn a SYSTEM shell via samlib.dll password-reset/token-duplication; this also confirms whether the target's Defender platform version enforces post-patch path validation.

**Expected Outcome:**
On unpatched builds (prior to 4.18.26030.3011) a SYSTEM shell is spawned; on patched builds execution halts right after the symbolic link is created, since Defender's stricter handle validation breaks the TOCTOU race (confirmed in this lab's own testing against a fully patched build)

## Success Indicator
A temporary SYSTEM-level service with a randomized GUID is created, the local administrator password is briefly changed and restored via samlib.dll, and a cmd.exe instance spawns as NT AUTHORITY\SYSTEM within the user's desktop session.

## Known Failure Modes
Fails if Windows Defender Tamper Protection blocks the prerequisite signature rollback, if WDAC/AppLocker strictly prevents the PoC binary from executing out of a user-writable path, or if the target runs Defender platform 4.18.26030.3011 or later (its stricter handle validation breaks the TOCTOU race).

## References & Citations
- **[DOCS]** MSRC — CVE-2026-33825 Advisory (https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-33825)
- **[DOCS]** NVD — CVE-2026-33825 (https://nvd.nist.gov/vuln/detail/CVE-2026-33825)
- **[DOCS]** CISA — KEV Catalog Addition (https://www.cisa.gov/news-events/alerts/2026/04/22/cisa-adds-one-known-exploited-vulnerability-catalog)
- **[DOCS]** Automox — BlueHammer: What You Need to Know and How to Respond (https://www.automox.com/blog/bluehammer-what-you-need-to-know-and-how-to-respond)

