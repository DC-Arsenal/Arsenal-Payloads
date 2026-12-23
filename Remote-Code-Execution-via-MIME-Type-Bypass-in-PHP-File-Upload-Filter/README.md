# Remote Code Execution via MIME Type Bypass in PHP File Upload Filter

**Affected Application:** PHP web applications Any PHP web application
**Severity:** Critical
**Author:** @AdminGhost
**License:** Educational Use Only

**Platforms:** Web, Windows, Linux
**Vulnerability Types:** Unrestricted Upload of File with Dangerous Type (C, Security Misconfiguration (OWASP A05:2021), Broken Access Control (OWASP A01:2021), Injection (OWASP A03:2021), RCE
**Attack Vector:** Server-side — exploitation occurs via a vulnerable file upload endpoint on a PHP web application, co
**Outcomes:** Remote Code Execution, Data Exposure, Service Disruption, RCE

---

## Executive Summary
This exploit targets insecure file upload functionality in a PHP web application that superficially restricts file types to images (JPG/PNG) based on extension and MIME type. By spoofing both, an attacker can upload a malicious PHP script disguised as an image and trigger it to gain remote code execution, typically through a reverse shell.

## Technical Description
Root cause: the application relies solely on the client-controllable file extension and MIME type to validate uploads, without verifying actual file content or restricting PHP execution in the upload directory, letting attackers upload executable files masked as benign image formats. File upload vulnerabilities of this kind have been exploited for over two decades, with early cases in web forums and CMS avatar/attachment handlers where renaming .php shells as .jpg or using double extensions (shell.php.jpg) tricked filters into RCE — the issue gained significant attention in CVE disclosures tied to WordPress, Joomla, and other popular platforms through the 2000s and 2010s, and remains highly prevalent today in custom-built applications, educational and SME tools, outdated or misconfigured CMS platforms, and legacy PHP codebases that sanitize filenames/extensions but skip MIME inspection or server hardening. Because it is a direct route to RCE, this class is routinely leveraged for initial access in web application compromise, for persistence via dropped web shells, and for malware/ransomware-dropper delivery, by APT groups, script kiddies, red teams, and malware authors alike. Business impact ranges from a small business's PHP site being fully compromised and its database stolen, to an educational portal being used as a pivot into an internal academic network, to a media platform being defaced and seeded with a cryptominer; exploitation can also trigger PCI-DSS Requirement 6.5.x violations, HIPAA Security Rule penalties where PHI is exposed, and GDPR fines where personal data is exfiltrated. Per the source report's risk metrics: likelihood High (a common vector in web apps lacking strict file validation), exploitability 9.1/10 (very low skill barrier where MIME/content checks are improperly enforced), attack complexity Low.

## Prerequisites
- Basic knowledge of PHP, Linux/Windows reverse shells, and networking, plus tools such as netcat, Burp Suite, curl, or PowerShell
- A file-upload endpoint with no authentication or weak access control, whose upload directory permits PHP execution and is not restricted by .htaccess or server configuration
- Outbound network connections allowed from the victim server so the reverse shell can call back to the attacker's listener, with no strict WAF/AV blocking .php files or suspicious traffic

## Test Environment
```
Victim machine: a Windows host running a localhost or LAN-accessible PHP server (e.g. XAMPP or WAMP) with a vulnerable index.php upload handler whose /uploads/ directory is web-accessible and not protected by .htaccess or server config. Attacker machine: Kali Linux or Windows with Netcat, on the same network, running a listener to catch the reverse shell, with its IP known and reachable from the victim server. Tools: netcat (listener), PHP for payload scripting, a web browser for UI testing, and optionally Burp Suite, curl, exiftool, or copy /b for MIME/content manipulation. Testing must stay within a sandboxed environment with no external access to the vulnerable server.
```

## Environment Setup
Write a PHP reverse-shell payload and save it as reverse.php, then obfuscate it to mask it as an image by prepending JPEG magic bytes (via a hex editor or exiftool) and saving it with an image extension such as shell.jpg or reverse.jpg. Start a listener on the attacker machine (e.g. ncat.exe -lvp 4444) before uploading.

## Step-by-Step Reproduction

### Step 01: Upload the disguised payload
**Action:**
Visit the vulnerable upload form (e.g. http://target/index.php) and upload the obfuscated file (shell.jpg / reverse.jpg).

**Expected Outcome:**
The server accepts and stores the file in the uploads/ directory, often reporting a message such as "Upload success: uploads/reverse.php"

### Step 02: Trigger the payload
**Action:**
With the listener already running, access the uploaded file directly in the browser (e.g. http://127.0.0.1:8000/uploads/reverse.jpg).

**Expected Outcome:**
If the server executes .php content placed in that directory, the reverse shell fires and connects back to the attacker's listener

### Step 03: Confirm shell access
**Action:**
On the attacker's netcat terminal, run basic commands such as whoami and directory-listing commands to confirm an active session.

**Expected Outcome:**
An active shell session is received from the victim server, with command output (e.g. whoami) confirming code execution in the web server user's context

## Success Indicator
A reverse shell prompt is received on the attacker's netcat listener; running whoami and basic listing commands confirms command execution as the web server user, with the uploaded file visible in the uploads/ directory and the web UI reporting a successful upload of the disguised payload.

## Known Failure Modes
Fails if the server disallows .php execution in the upload directory (e.g. via .htaccess), if move_uploaded_file() fails due to incorrect path or permissions, if the MIME type is not spoofed correctly and the upload is blocked as an invalid file type, if the victim server restricts outbound traffic so the reverse shell cannot connect back, or if antivirus/web security modules (e.g. mod_security) block payload execution.

## References & Citations
- **[DOCS]** OWASP File Upload Cheat Sheet 
- **[DOCS]** PHP Manual — move_uploaded_file() (https://www.php.net/manual/en/function.move-uploaded-file.php)
- **[CVE]** CVE-2007-4556 — PHP arbitrary code execution via image MIME spoofing 
- **[GITHUB]** PayloadsAllTheThings — File Upload Bypasses (https://github.com/swisskyrepo/PayloadsAllTheThings/tree/master/File%20Upload)
- **[ARTICLE]** HackTricks — File Upload 
- **[DOCS]** TryHackMe Rooms — Web Shells & File Uploads (https://tryhackme.com/)
- **[TOOL]** Burp Suite, Netcat, ExifTool, PHP CLI, FFUF 

