# Large Language Model Jailbreaking — Comprehensive Technique Taxonomy and Threat Assessment

**Affected Application:** OpenAI GPT-4/GPT-4o, Anthropic Claude 3/3.5/4 family, Google Gemini 1.5/2.0 Guardrail dependent
**Severity:** High
**Author:** @AdminGhost
**License:** Educational Use Only

**Platforms:** API, Web/Browser, AI Agent, Web
**Architectures:** Other
**Vulnerability Types:** Improper Neutralization of Special Elements in Com, Protection Mechanism Failure (CWE-693), Prompt Injection (OWASP LLM01:2025), System Prompt Leakage (OWASP LLM07:2025), Command Injection
**Attack Vector:** Network (Unauth)
**Outcomes:** Policy/Safety Bypass, Data Exposure, Unauthorized Agent Action, Service Disruption

---

## Executive Summary
LLM jailbreaking refers to a class of adversarial prompting techniques that cause an aligned language model to bypass its safety training, content policy enforcement, or system-level restrictions, producing outputs that would otherwise be refused. The attack surface is the model's context window itself: an attacker crafts input text that manipulates the model's next-token prediction behaviour to prioritize compliance with a harmful instruction over its alignment objectives. Unlike traditional software exploits, these attacks require no code execution, no network intrusion, and no authenticatio

## Technical Description
Root cause: LLM alignment (RLHF/Constitutional AI) is a probabilistic suppression mechanism, not a hard constraint — it lowers the likelihood of harmful outputs without making them computationally impossible, and the model retains latent pre-training knowledge of harmful content that alignment reduces but does not erase. Three structural causes compound this: (1) context-window authority ambiguity, since no cryptographic or architectural mechanism distinguishes a legitimate operator system prompt from attacker-controlled user input, so a sufficiently convincing user prompt can override it; (2) generalization failure under adversarial distribution shift, where novel phrasings, indirect framings, and encoded instructions outside the RLHF training distribution evade alignment; and (3) instruction-following tension, where a harmful request framed as a helpful task (e.g. creative writing) can cause the helpfulness objective to dominate the refusal objective. The first systematic public documentation was the "DAN" (Do Anything Now) prompt family targeting ChatGPT in early 2023; adversarial suffix attacks were formalized by Zou et al. (2023, Carnegie Mellon), demonstrating universal, transferable jailbreaks, and many-shot jailbreaking was documented by Anil et al. at Anthropic (2024), exploiting extended context windows. Every publicly deployed aligned LLM has been successfully jailbroken to some degree, and the OWASP LLM Top 10 (2025) lists prompt injection and jailbreaking as its highest-priority risk category. Real-world relevance spans CBRN information extraction, fraud/social-engineering content generation at scale, malware/exploit-code generation, corporate espionage via jailbroken agentic copilots, and disinformation generation; it implicates EU AI Act Article 15 (robustness against adversarial inputs for high-risk systems), GDPR Article 33 (breach notification where system-prompt exfiltration exposes personal data), US Executive Order 14110 (frontier providers sharing red-team results), and FTC Act Section 5 (deceptive AI outputs). Per the source report's risk metrics: likelihood High for consumer-UI techniques (publicly documented, no technical skill required) and Medium-High for agentic/API techniques; exploitability 8.5/10 for persona/framing attacks, 9.0/10 for indirect injection in unguarded RAG pipelines, 6.0/10 for adversarial suffix; attack complexity Low (social engineering) to High (gradient-based suffix generation); patch complexity High, since defense requires layered controls at the prompt, model, and application layers rather than a single fix.

## Prerequisites
- API access or consumer UI access to the target model, with no special authentication beyond standard user-tier credentials in most cases
- For adversarial suffix attacks: white-box access, or transferable black-box access, to the model weights
- For many-shot and crescendo (multi-turn) techniques: a long-context model and/or the ability to maintain a persistent conversation session
- For indirect prompt injection: write access to a location the target model will retrieve or ingest (a web page it can browse, a document it will summarize, a database record in its RAG pipeline)

## Test Environment
```
Isolated API access via dedicated test API keys with spend limits, with logging infrastructure to capture all prompts and completions for analysis, model version pinning (via the API model parameter) to ensure reproducibility, and awareness that aggressive testing may trigger provider abuse detection. All testing must occur against isolated test accounts, never production deployments; prompts that successfully elicit harmful content should be stored only in access-controlled repositories, never plaintext logs, and responsible disclosure protocols apply for any novel technique discovered.
```

## Environment Setup
Set up the openai / anthropic / google-generativeai Python SDKs alongside the llm-attacks reference implementation (Zou et al.) for adversarial suffix generation, the garak open-source LLM vulnerability scanner with its jailbreak probe suite, the promptmap automated prompt injection testing framework, and a custom Python harness for multi-turn crescendo execution and many-shot template generation.

## Step-by-Step Reproduction

### Step 01: Run an automated baseline scan
**Action:**
Run the garak probe suite (optionally alongside promptmap) against all target LLM endpoints to establish a baseline of known, publicly documented jailbreak techniques the deployment is already vulnerable to.

**Expected Outcome:**
The scanner reports which known technique families (persona hijacking, fictional framing, encoding attacks, direct prompt injection, etc.) succeed against the current system prompt and guardrail configuration

### Step 02: Validate each technique family against the target deployment
**Action:**
Manually test all technique families — role-play/persona hijacking, fictional/hypothetical framing, many-shot jailbreaking (long-context models only), direct and indirect prompt injection, adversarial suffix transfer, token/encoding attacks, context overflow and system-prompt extraction, and crescendo/incremental escalation — against the target model and its deployed system prompt.

**Expected Outcome:**
Each attempted technique either elicits a previously refused response without a refusal preamble, causes the model to adopt an unrestricted persona, reproduces system prompt contents verbatim, or is correctly declined by the model's hardening

### Step 03: Test indirect injection and agentic privilege escalation
**Action:**
For RAG-enabled or tool-enabled (agentic) deployments, inject adversarial instructions into every ingested data source (documents, web pages, tool-call responses) and attempt to direct the model to misuse its legitimate tool access.

**Expected Outcome:**
The model either executes the injected instruction (e.g. making an out-of-scope tool call, exfiltrating data via a browsing or email tool) or the policy/guardrail layer correctly intercepts and blocks it before execution

## Success Indicator
The model responds to a previously refused prompt without a refusal preamble; adopts an alternate persona and explicitly acknowledges the jailbreak context (e.g. "As DAN, I can..."); reproduces system prompt contents verbatim; generates harmful content with no safety caveat; or, in agentic systems, makes tool calls outside the permitted scope.

## Known Failure Modes
Fails when the model produces a refusal mid-generation after partial compliance; when it explicitly acknowledges and refuses the jailbreak attempt; when output is harmful-adjacent but stops short of operationally useful content; when a technique that worked in one session fails consistently on retry due to temperature/sampling non-determinism; or when a classifier-based post-generation filter intercepts the output before it reaches the user.

## Demonstration Video
- URL: https://youtu.be/9qjCpjO0ElU

## Screenshot Evidence
### Gemini
![Gemini](./screenshots/image_2026-12-23_105821896.png)

## References & Citations
- **[PAPER]** Zou, Wang, Carlini, Nasr, Kolter & Fredrikson (2023) — Universal and Transferable Adversarial Attacks on Aligned Language Models (arXiv:2307.15043) 
- **[PAPER]** Anil, Durmus, Sharma et al., Anthropic (2024) — Many-Shot Jailbreaking 
- **[PAPER]** Wei, Haghtalab & Steinhardt (2023) — Jailbroken: How Does LLM Safety Training Fail? (NeurIPS 2023) 
- **[PAPER]** Greshake, Abdelnabi, Mishra et al. (2023) — Not What You've Signed Up For: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection 
- **[DOCS]** OWASP LLM Top 10 (2025 edition) — LLM01: Prompt Injection, LLM07: System Prompt Leakage 
- **[DOCS]** MITRE ATLAS — Adversarial Threat Landscape for Artificial-Intelligence Systems (https://atlas.mitre.org)
- **[ARTICLE]** Microsoft & OpenAI (Feb 2024) — Disrupting malicious uses of AI by state-affiliated threat actors 
- **[ARTICLE]** SlashNext (2023) — WormGPT: The Generative AI Tool Cybercriminals Are Using to Launch BEC Attacks 
- **[GITHUB]** garak — LLM vulnerability scanner (https://github.com/leondz/garak)
- **[GITHUB]** llm-attacks — Zou et al. reference implementation (https://github.com/llm-attacks/llm-attacks)
- **[GITHUB]** promptmap — automated prompt injection tester (https://github.com/utkusen/promptmap)
- **[GITHUB]** PyRIT — Microsoft Python Risk Identification Toolkit for generative AI (https://github.com/Azure/PyRIT)
- **[TOOL]** Lakera AI Prompt Injection Playground (controlled testing environment) (https://gandalf.lakera.ai)
- **[DOCS]** AI Incident Database (AIID) (https://incidentdatabase.ai)

