# SQL Injection in Dockerized Node.js + EJS + MySQL Web Application

**Affected Application:** Node.js (Express) + EJS + MySQL web application All builds lacking input sanitization
**Severity:** High
**Author:** @AdminGhost
**License:** Educational Use Only

**Platforms:** Linux, Docker
**Vulnerability Types:** SQL Injection, Authentication Bypass
**Attack Vector:** Web form input (login) — POST /login
**Outcomes:** Authentication Bypass, Data Exposure

---

## Executive Summary
An insecure login form in a Dockerized Node.js (Express) + EJS + MySQL application builds its SQL query by concatenating raw user input instead of using prepared statements, letting an attacker inject SQL through the username/password fields and bypass authentication entirely.

## Technical Description
Root cause: the backend builds the authentication query with unsanitized user input in a raw template string rather than parameterized queries (OWASP A1 - Injection). SQLi has remained in the OWASP Top 10 since its inception and is commonly found in custom-built applications lacking secure coding practices. It is a frequent initial foothold for attackers, used by both beginner and advanced actors, including in automated bot scans against login portals and in chained attacks leading to RCE or file inclusion. Business impact includes unauthorized admin access and data breach, with potential GDPR/PCI-DSS/HIPAA non-compliance if user data is exposed. Exploitability is scored 9.8 (CVSS v3.1), attack complexity Low, likelihood very high in unfiltered systems. Secondary vectors for crafting/replaying the payload: Burp Suite, Postman, browser dev tools. Privilege escalation path: admin dashboard access without credentials; possible session token capture as a persistence mechanism; time-based blind SQLi payloads can be used to evade WAFs.

## Prerequisites
- Attacker must have access to the login page (no authentication needed)
- Basic SQL knowledge
- Application must expose a login form

## Test Environment
```
Frontend: views/index.ejs (login form). Backend: server.js (Node.js + Express). Database: MySQL, initialized via init.sql. Deployment: Dockerized via docker-compose.yml.
```

## Environment Setup
Run the Docker containers:
```
docker-compose up --build
```
Navigate to http://localhost:9090

## Step-by-Step Reproduction

### Step 01: Start the lab
**Action:**
Run `docker-compose up --build`, then navigate to http://localhost:9090

**Expected Outcome:**
Docker services are healthy and the login page loads

### Step 02: Submit the injection payload
**Action:**
Enter the following into the login form:
Username: ' OR '1'='1
Password: anything
Then submit.

**Expected Outcome:**
Response says "Logged in" — access granted without known credentials

### Step 03: Verify blind/time-based variant
**Action:**
Enter `' OR SLEEP(5)--` as the username to test for time-based blind SQLi

**Expected Outcome:**
Response is delayed by ~5 seconds, confirming the query executes unsanitized input

## Success Indicator
Response says "Logged in" and access is granted to protected routes without valid credentials.

## Known Failure Modes
Fails against a hardened backend using parameterized queries or input sanitization (e.g. mysql2 prepared statements or an ORM such as Sequelize).

## Demonstration Video
- URL: https://youtu.be/5FfvQw-OLyA

## References & Citations
- **[DOCS]** OWASP Top 10 — A1: Injection (https://owasp.org/www-project-top-ten/)

