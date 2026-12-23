# Process Ghosting: Windows Defense Evasion via Deleted Executable Image Execution

**Affected Application:** Windows Modern Windows environments
**Severity:** High
**Author:** @AdminGhost
**License:** Educational Use Only

**Platforms:** Windows
**Vulnerability Types:** Defense Evasion, Anti-Forensics, Process Manipulation
**Attack Vector:** Local — abuses timing differences between file deletion and process image initialization in the Wind
**Outcomes:** Remote Code Execution

---

## Executive Summary
Process Ghosting is a Windows defense-evasion technique that allows malicious code to execute from an executable image that has been deleted from disk before execution begins. This can make forensic analysis and traditional file-based detection more difficult because the executable file no longer exists when security tools attempt to inspect it.

## Technical Description
Root cause: the technique leverages legitimate Windows process-creation behavior and the timing gap between a file being marked for deletion and the process image being fully initialized from that file — by the time a process is running, the backing executable can already be gone from the file system, leaving file-based security tooling with nothing to scan. First publicly documented by security researchers (Elastic Security Labs, with related coverage from Microsoft) as part of a broader category of Windows process-manipulation and anti-forensics techniques, it is considered a defense-evasion/anti-forensics technique rather than an initial-access or privilege-escalation primitive: initial access is typically obtained separately (phishing, malware delivery, exploitation of another vulnerability), elevated privileges are not inherently required (though they may increase effectiveness), and persistence is usually layered on via a separate technique. Its value to an attacker is purely in reducing visibility — malware operators use it to complicate incident response and anti-forensic investigation by removing the executable image from disk before execution begins, so that endpoint tooling observes a running process with no corresponding file. Per the source report's risk metrics: likelihood Moderate-to-High in environments targeted by sophisticated adversaries, exploitability Moderate, and attack complexity Moderate-to-High (success depends on precise sequencing between file handling and process initialization, and on knowledge of Windows internals). It is referenced broadly in security research and advanced malware technique discussions without exclusive attribution to a single threat actor group, and sits within an ongoing evolution of process-manipulation and anti-forensics methods (alongside related techniques such as Process Doppelgänging and Process Herpaderping).

## Prerequisites
- Ability to execute code on the target Windows system with sufficient permissions to create and manipulate processes
- Knowledge of Windows internals and process-execution/image-loading concepts, since success depends on precise timing between file deletion and process initialization
- A build toolchain (CMake and Visual Studio) to compile the proc_ghost PoC for the target architecture

## Test Environment
```
Isolated, non-production Windows lab environment with process monitoring, logging, and forensic-analysis tooling available to observe the technique.
```

## Environment Setup
Download the process_ghosting source from github.com/hasherezade/process_ghosting and build proc_ghost.exe using CMake and Visual Studio.

## Step-by-Step Reproduction

### Step 01: Prepare the target payload
**Action:**
Place the payload executable (payload.exe) alongside the compiled proc_ghost.exe.

**Expected Outcome:**
Both binaries are present and ready to execute

### Step 02: Launch the ghosted process
**Action:**
Run `.\proc_ghost.exe .\payload.exe` from a command prompt.

**Expected Outcome:**
proc_ghost deletes/marks-for-deletion the backing image file and creates a process from it before the deletion completes, executing the payload

### Step 03: Verify the process is running without a backing file
**Action:**
While the spawned process is running, inspect the file-system path referenced by the process (e.g. via Process Explorer or similar tooling) and confirm the executable image is absent from disk.

**Expected Outcome:**
The process executes successfully and remains running despite its associated executable file being unavailable on the file system

## Success Indicator
The spawned process executes and continues running while the executable image it was launched from is confirmed absent from the file system — demonstrating execution from a 'ghosted' image that file-based detection tools cannot inspect.

## Known Failure Modes
Fails if security controls block process creation, if the executing account lacks sufficient permissions, or if OS protections (e.g. certain EDR hooks or Silent Process Exit monitoring) intercept or block the deletion/creation timing window the technique depends on.

## Demonstration Video
- URL: https://youtu.be/SplW76vDYDg

## Screenshot Evidence
### image_2026-12-23_112914092
![image_2026-12-23_112914092](./screenshots/image_2026-12-23_112914092.png)

## References & Citations
- **[DOCS]** Elastic Security Labs — Process Ghosting (original research) (https://www.elastic.co/blog/process-ghosting-a-new-executable-image-tampering-attack)
- **[DOCS]** Microsoft Security Blog — Using process creation properties to catch evasion techniques (https://www.microsoft.com/en-us/security/blog/2022/06/30/using-process-creation-properties-to-catch-evasion-techniques/)
- **[DOCS]** Andrea Fortuna — How 'Process Ghosting' Works (https://andreafortuna.org/2021/06/18/how-process-ghosting-works/)
- **[DOCS]** Microsoft Learn — Monitoring Silent Process Exit (Windows Drivers) (https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/registry-entries-for-silent-process-exit)
- **[DOCS]** process_ghosting PoC (GitHub, hasherezade) (https://github.com/hasherezade/process_ghosting)

