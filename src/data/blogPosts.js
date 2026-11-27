/**
 * blogPosts.js
 * ─────────────────────────────────────────────────────────────────
 * Curated high-level technical research dispatches, AI studies,
 * and system engineering analyses authored by Dipanjana Ghosh.
 * ─────────────────────────────────────────────────────────────────
 */

export const BLOG_POSTS = [
  {
    id: "multimodal-latency-frontier",
    title: "The Multimodal Latency Frontier: Real-Time Vision Ingestion & GPT-4V Frame Sampling",
    subtitle: "A practical pipeline for turning camera frames into responsive recommendations without sending an entire video stream.",
    category: "Multimodal & Vision AI",
    date: "OCT 2026",
    readTime: "6 min read",
    flagship: true,
    telemetry: {
      pipeline: "Capture → Compress → Infer → Recommend",
      processing: "Selective frame sampling",
      stack: "React + Vision API + TMDB"
    },
    tags: ["GPT-4V", "Computer Vision", "Latency Benchmarks", "Edge Ingestion", "Webcam Stream"],
    summary: "A build-focused look at EmotiStream AI: selecting useful frames, reducing image payloads, handling uncertain predictions, and keeping recommendations responsive.",
    content: `
### Start with the experience, not the model

EmotiStream AI explores a simple interaction: a person shares a frame, the app estimates a broad mood, and a recommendation service returns films to explore. The interesting engineering problem is not just calling a vision API. It is controlling what leaves the browser, explaining uncertainty, and keeping the rest of the interface useful while a network request is in flight.

The browser should request camera access only after a clear user action. A user should also be able to skip the camera and choose a mood manually. That alternative makes the feature more accessible and gives the recommendation flow a useful path when camera access is unavailable.

### A small, deliberate image pipeline

\`\`\`flow
User opts in → Capture one frame → Resize and compress → Send one image → Receive mood with confidence → Fetch matching films
\`\`\`

Sampling a still image is simpler to reason about than continuously uploading video. Before sending a frame, resize it on a canvas and use a suitable image format and quality. The right dimensions and compression depend on the model, network, and visual details the feature needs; measure the actual payload instead of assuming a fixed saving.

Keep the capture and recommendation stages separate. The vision response should produce a small, validated result, such as a mood label and confidence value. The recommendation stage can then map that result to a TMDB query. This makes each step easier to test and prevents model output from being treated as an unrestricted API instruction.

### Design for uncertainty and failure

A vision model can be unsure, unavailable, or return an unexpected response. Validate the response shape, set a request timeout, and show a useful retry or manual-selection option. A low-confidence result should invite the user to choose a mood rather than pretending the prediction is certain.

Treat camera frames as sensitive data. Explain the purpose before asking for access, transmit only what is needed, avoid logging image data, and stop the camera tracks when the user leaves the feature.

### What to measure

Measure frame size, request duration, timeout rate, and the time from selection to visible recommendations on representative devices and networks. Report those measurements only after testing; image quality and latency change with device, network, model, and API configuration.

The useful lesson is a calm pipeline: ask permission, process the smallest useful input, validate the response, and preserve a manual path from start to finish.
    `
  },
  {
    id: "hacktoverse-how-it-was-built",
    title: "Hacktoverse, Built in Order: From Flask Foundation to Code Grading",
    subtitle: "A tour of the real implementation sequence, following the repository from app setup through participant results.",
    category: "Network & System Architecture",
    date: "NOV 2026",
    readTime: "8 min read",
    flagship: false,
    telemetry: {
      foundation: "Flask + MongoDB",
      workflow: "Organizer → Event → Challenge → Submission",
      execution: "Opt-in isolated runner"
    },
    tags: ["Hacktoverse", "Flask", "MongoDB", "CodeMirror", "Docker", "Judge0"],
    summary: "Hacktoverse is not just an event page wrapped around an editor. Its code follows a clear chain: establish the app and roles, let organizers configure events and test cases, then validate, run, grade, and report participant submissions.",
    content: `
### Follow the repository's construction order

The clearest way to understand Hacktoverse is to follow its main application file from top to bottom. It begins with configuration and helpers, then defines authentication, event and organizer routes, challenge management, participant routes, code execution, and finally evaluation and rankings. The steps below follow that implementation structure; they describe how the current code is assembled, not a claim about the historical order of commits.

\`\`\`flow
Configure Flask and MongoDB → Create participant and organizer access → Set up event lifecycle → Author challenges and ordered test cases → Let participants open an active event → Edit and run code → Grade against test cases → Save results and show progress
Execution is not configured → Keep the editor available, but disable running and automatic grading
\`\`\`

### 1. Start with configuration and persistence

The app is a Flask application that renders Jinja templates and serves CSS and other assets from \`static/\`. Flask-PyMongo connects it to MongoDB, where the application stores users, events, problem statements, test cases, and submissions. Local settings can be loaded from \`.env\`; deployments are expected to provide their own environment variables.

The code runner is opt-in. The app enables run and grading actions only when \`CODE_EXECUTION_ENABLED\` is set and the selected runner reports that it is configured. This keeps editing and browsing separate from executing participant-supplied programs.

### 2. Establish the two roles

Next, the app provides registration and sign-in. New registrations become participants, while the organizer account is bootstrapped from configured admin credentials. Passwords are stored as Werkzeug password hashes, and the signed-in user is tracked in the Flask session.

Route decorators then guard signed-in pages and organizer-only tools. That separation matters: participants need event and challenge access, while only organizers should create competitions, configure hidden tests, or review submissions.

### 3. Build the event lifecycle before the contest content

An organizer first creates an event with a title, description, scheduled start and end dates, and a participant timer. Events move through draft, active, and ended states. Starting is permitted only within the configured date window; ending closes participation, and a later restart gets a new run number.

Participant access checks both the event state and its schedule. A contest timer is tracked for each participant and event run, so an event can be open while an individual participant's allotted time has expired.

### 4. Give organizers a place to define challenges

Once an event exists, the organizer can add problems. The data model supports code challenges and file-upload tasks. A coding problem can include its description, input and output formats, constraints, a time limit, and starter code for Python 3, C, C++17, and Java.

Sample input and output are saved as a visible sample test case. Organizers can then manage additional cases separately; each case receives an order, and grading loads the test cases in that order. This makes challenge authoring and the evaluator's inputs explicit rather than embedding expected answers in the participant page.

### 5. Connect event discovery to the solving screen

Participants browse events, but the problem list is available only while an event is active and within its schedule. The server also checks the participant's contest timer and records attempted or accepted code submissions for the challenge list.

Code challenges open a dedicated solving page with a CodeMirror editor, language-specific starter code, sample cases, and the latest submission. Drafts remain in the browser so a refresh does not have to erase unfinished work. File-based tasks use a separate upload flow and are reviewed manually.

### 6. Keep “Run” separate from “Submit”

The editor offers two different actions. **Run Code** sends the selected language, source, and custom input to the run endpoint. It returns execution output for experimentation and does not create a graded submission.

**Submit** loads the challenge's configured test cases, runs the program against them, and checks each result. A test passes only when the process finishes successfully without timing out and its output matches the expected output after whitespace is trimmed. The response includes a verdict, passed-case count, total cases, score, and sample-case details.

### 7. Put execution behind an isolated runner

The Flask route validates the request and hands execution to \`judge.py\`. The local backend launches a dedicated Docker runner image; the runner writes the submitted source into a temporary directory, compiles C, C++, or Java where needed, executes the program with resource limits, and returns bounded output.

For deployments that cannot run Docker containers, the repository also supports a Judge0 CE backend. That path is selected through server-side configuration and requires an API key in the hosting environment. Code execution remains disabled until the backend is configured; Vercel itself cannot run the local Docker runner.

### 8. Persist outcomes, then build the progress views

After grading, the app saves or updates the participant's submission with the code, language, verdict, number of tests passed, total tests, score, and submission time. Participants can review progress and results; organizers have an evaluation view for uploaded work and can assign marks and remarks. Event rankings aggregate saved marks by participant.

That is the full path in the current constructs: a configured Flask app protects its routes, organizer-authored event data supplies challenges and tests, participant actions reach guarded APIs, an isolated backend runs code, and MongoDB-backed results feed progress and rankings.

### What must be configured before public use

Production needs a strong \`SECRET_KEY\`, a production MongoDB connection, and organizer credentials supplied through protected environment settings. To enable automatic execution, configure and test the selected runner, its limits, and its provider plan; keep API keys out of the browser and repository. File uploads also need persistent storage if the deployment's local filesystem is temporary.
    `
  },
  {
    id: "test-time-compute-mcts-reasoning",
    title: "Let Models Search: A Practical Guide to Test-Time Reasoning",
    subtitle: "A practical introduction to generating candidate steps, scoring them, and verifying a final answer.",
    category: "LLM Reasoning & MCTS",
    date: "NOV 2026",
    readTime: "8 min read",
    flagship: false,
    telemetry: {
      paradigm: "Inference-Time Scaling",
      algorithm: "MCTS + Process Reward Models",
      principle: "Spend compute where verification helps",
      pattern: "Search + score + verify"
    },
    tags: ["Test-Time Compute", "MCTS", "Chain-of-Thought", "Process Reward Models", "Reasoning Models"],
    summary: "Instead of accepting the first generated answer, test-time search explores alternatives and checks intermediate steps. Here is where MCTS and process reward models fit—and where their extra cost may not be worthwhile.",
    content: `
### Why let a model think longer?

A standard language-model call generates one continuation from the prompt. For tasks with several plausible steps, an early mistake can shape everything that follows. Test-time compute changes the inference strategy: generate a limited set of alternatives, evaluate promising partial solutions, and spend additional work only where it may improve the result.

This is not a guarantee of better answers. Search consumes tokens and time, and a weak evaluator can confidently prefer a bad branch. A direct answer remains a good choice for simple, low-risk requests.

### The search-and-check loop

\`\`\`flow
Question → Generate candidate next steps → Score promising states → Expand selected branches → Verify the completed answer
Checks fail → Revise a candidate → Run verification again
\`\`\`

Monte Carlo Tree Search (MCTS) is one way to explore a tree of possible actions. Selection chooses a branch worth exploring, expansion adds candidate next steps, evaluation estimates their promise, and backpropagation updates the value of earlier choices. In language-model systems, the states are partial reasoning traces or actions rather than positions in a board game.

### Outcome checks versus step checks

An outcome reward model scores a completed answer. A process reward model scores intermediate steps as well. Outcome-only feedback is simpler, but gives little information about where a long solution went wrong. Step-level feedback can help locate weak reasoning, although it requires a reliable evaluator and can add its own biases.

For software tasks, deterministic checks are especially valuable: compile the code, run focused tests, validate a schema, or compare an output against explicit constraints. These checks do not prove every answer correct, but they provide evidence independent of the model's confidence.

### When the added search is worth it

Use a bounded search when a task has meaningful alternatives and a way to evaluate them. Set a limit on candidate branches, retries, and total time. Keep a direct path for easy tasks, expose uncertainty when checks disagree, and log evaluation outcomes without storing sensitive prompt data.

The design principle is simple: generate alternatives only when useful, check work with the strongest available verifier, and stop when the expected benefit no longer justifies the cost.
    `
  },
  {
    id: "non-intrusive-smtp-probing",
    title: "Reliable Email Sign-Up: Validate Inputs, Then Confirm Consent",
    subtitle: "A safer onboarding flow that distinguishes formatting checks from actual inbox ownership.",
    category: "Network & System Architecture",
    date: "SEP 2026",
    readTime: "6 min read",
    flagship: false,
    telemetry: {
      design: "Consent-first",
      stages: "Input → Confirmation → Subscription",
      principle: "Verify ownership with opt-in"
    },
    tags: ["Email UX", "Double Opt-In", "Validation", "Privacy", "Deliverability"],
    summary: "Syntax and domain checks can catch typos, but only a user-confirmed message demonstrates inbox access. Build signup around clear consent, safe retries, and respectful handling of delivery failures.",
    content: `
### Two different questions

Email signup often mixes up two checks:

- “Does this look like an email address?” is a formatting question.
- “Can this person receive mail here and do they want to sign up?” is an ownership-and-consent question.

Parsing and DNS can catch some input mistakes, but neither proves that a mailbox exists or belongs to the person entering it. Mail servers may intentionally conceal recipient status, apply filtering, or defer a decision. Treating a network response as a definitive identity check creates false confidence and can expose people to unwanted probing.

### A clear confirmation flow

\`\`\`flow
User enters address → Normalize and check format → Explain signup and request consent → Send confirmation link → User confirms → Activate subscription
Format is unclear → Ask the user to correct the address
Confirmation expired → Let the user request a fresh link
\`\`\`

Keep the first step friendly: trim accidental spaces, normalize the domain carefully, and show a useful message when the format is incomplete. Avoid rejecting unfamiliar but valid address formats with an overly strict regular expression.

After submission, send a single-purpose confirmation link with a short expiry. Store a pending subscription rather than treating the address as verified. Activate it only after the user follows the link. Make the confirmation page say what will happen next and how to unsubscribe.

### Delivery failures and privacy

Use your approved email provider for delivery rather than attempting to infer mailbox existence through direct recipient probes. Apply rate limits to signup and resend actions, make the response similar whether an address is pending or already subscribed, and avoid revealing account membership.

Keep tokens random, single-use, time-limited, and stored safely. Do not put addresses or confirmation tokens in analytics events or application logs. Provide a clear correction path for typos and a measured resend action for expired links. Monitor aggregate bounce and complaint trends using your provider's reporting, then fix list quality and message practices rather than escalating checks against recipients.

The reliable result is not a guessed mailbox verdict. It is an explicit confirmation from the person who chose to sign up.
    `
  },
  {
    id: "agentic-workflows-vs-monolithic-prompts",
    title: "From Prompt to Workflow: Building Agents You Can Inspect",
    subtitle: "A practical pattern for planning, tool use, validation, and safe recovery.",
    category: "Autonomous Agents",
    date: "AUG 2026",
    readTime: "7 min read",
    flagship: false,
    telemetry: {
      architecture: "Explicit workflow states",
      control: "Bounded tools and retries",
      verification: "Independent checks"
    },
    tags: ["Agentic AI", "State Machines", "Tool Calling", "Autonomous Systems", "Self-Correction"],
    summary: "A long prompt cannot guarantee that an agent uses tools in the right order or detects its own mistakes. Explicit states, narrow tool permissions, and independent validation make a workflow easier to understand and recover.",
    content: `
### Why a prompt is not a workflow

A language model can suggest what to do next, but a paragraph of instructions does not enforce prerequisites, tool permissions, retry limits, or success criteria. When planning, execution, and verification are mixed together, it becomes difficult to tell whether a tool ran, whether its result was checked, and what should happen after an error.

Treat the model as one component in a controlled system. The application owns the workflow, validates every transition, and decides which tools are available in each state.

### Make each step observable

\`\`\`flow
Request → Gather allowed context → Produce a small plan → Run one permitted action → Validate its result
Validation fails → Return a bounded correction request → Validate the revised result
Validation passes → Return the observed outcome
\`\`\`

Start by defining the task boundary and the information the agent is allowed to use. Ask for a compact plan, then validate the plan before execution. Give each action only the inputs it needs, apply permission checks in application code, and record a structured result such as success, retryable failure, or final failure.

### Recovery should be bounded

Retries are useful for transient failures, but unbounded loops can waste time or repeat side effects. Set explicit attempt and time limits. Use idempotency keys for actions that may be repeated, and require confirmation before irreversible actions such as publishing, deleting, or sending.

If validation fails, return the specific failure to the planner and allow only a bounded correction attempt. If the task still fails, stop and report what happened instead of inventing a successful result.

### Verify outside the model

Use deterministic checks wherever possible: run tests, validate a schema, check permissions, or compare the result with explicit requirements. Keep model-generated claims separate from observed tool output. This makes failures diagnosable and lets you test the workflow with expected results.

For each state, track the permitted action, its required inputs, the expected output shape, and the next valid state. A small state diagram and a few failure-path tests often provide more reliability than adding another page of prompt instructions.
    `
  },
  {
    id: "passkeys-public-key-authentication",
    title: "Passkeys in Plain English: A Key Pair, Not a Shared Secret",
    subtitle: "How public-key authentication can make sign-in easier to use and harder to phish.",
    category: "Cybersecurity Fundamentals",
    date: "NOV 2026",
    readTime: "5 min read",
    flagship: false,
    telemetry: {
      mechanism: "Public-key cryptography",
      userAction: "Approve a sign-in challenge",
      securityProperty: "Origin-bound authentication"
    },
    tags: ["Passkeys", "WebAuthn", "Public-Key Cryptography", "Phishing Resistance", "Account Security"],
    summary: "A passkey lets a device prove it holds a private key without sending that key to the website. Learn what this protects, what still matters, and how recovery fits in.",
    content: `
### A different kind of sign-in secret

A password is a secret that a person types and a service must verify. A passkey uses a public/private key pair instead. During account setup, the service stores a public key; the matching private key stays under the user's control on an authenticator, such as a phone, computer, or security key.

At sign-in, the service sends a fresh challenge. The authenticator asks the user to approve it, often with a device PIN or biometric unlock, and signs the challenge with the private key. The service checks that signature with the public key. The private key itself is not sent to the website.

\`\`\`flow
Service sends a fresh challenge → User approves on an authenticator → Private key signs the challenge → Service verifies with the registered public key
Wrong website origin → The browser and authenticator refuse to create a valid assertion for that site
\`\`\`

### Why origin binding matters

WebAuthn credentials are associated with a relying party, which is tied to the website's domain. A convincing lookalike page cannot simply ask the authenticator to sign in as the legitimate site. This makes passkeys resistant to common credential-phishing pages in a way that a memorized password is not.

That protection does not make every account workflow invulnerable. An attacker may still target a user's device, recovery process, email account, or an already authenticated session. Keep devices updated, use a screen lock, and review the service's account recovery options.

### What happens when devices change?

Some passkeys are synced between a user's devices by a platform credential manager; others are stored on a single device or security key. The exact backup and recovery experience depends on the platform and service. A passkey does not mean that a fingerprint is sent to every website: biometric matching, when used, is normally handled locally by the authenticator.

For important accounts, add an available recovery method and store backup codes securely. Prefer a second trusted authenticator where the service supports it. The goal is to make the strong sign-in method recoverable without making recovery easier to abuse.

### The useful takeaway

Passkeys replace a reusable shared secret with a signed, site-specific proof. They can reduce password reuse and phishing risk, but they work best alongside device security and a carefully protected recovery path.
    `
  },
  {
    id: "password-hashes-salts-and-work-factors",
    title: "Password Storage: Why a Hash Is Not Encryption",
    subtitle: "A clear look at salts, slow password hashing, and the defenses around a login system.",
    category: "Cybersecurity Fundamentals",
    date: "NOV 2026",
    readTime: "6 min read",
    flagship: false,
    telemetry: {
      storage: "One-way password verifier",
      perAccountValue: "Unique random salt",
      designGoal: "Make guessing expensive"
    },
    tags: ["Password Security", "Argon2id", "Salts", "Authentication", "Defensive Design"],
    summary: "A well-designed service does not need to store a readable password. It stores a salted, deliberately expensive verifier and still limits online guessing attempts.",
    content: `
### Verification without keeping the original

Encryption is designed to be reversible by someone with the right key. Password storage should not need that reversal: the service only needs to check whether a submitted password matches the one chosen at registration.

A password-hashing function transforms the submitted password into a verifier. At sign-in, the service runs the same password and stored parameters through the function and compares the result. Modern password-hashing schemes are intentionally expensive to compute, which makes large-scale guessing more costly if a database is exposed.

### What a salt does

A salt is a random value stored with the verifier. Each account gets its own salt, so two accounts that happen to use the same password do not have identical stored outputs. It also prevents precomputed lookup tables from being reused across many accounts. A salt is not a password and does not need to be secret.

Use a maintained password-hashing library and an adaptive algorithm designed for password storage, such as Argon2id, scrypt, or bcrypt where appropriate. Store the algorithm and parameters with the verifier so they can be upgraded over time. Do not invent a custom hash construction or substitute a fast general-purpose hash by itself.

### The rest of the login system still matters

A slow verifier helps protect stored credentials, but it does not stop someone from trying guesses against the live login page. Apply rate limits and abuse monitoring, use secure password reset flows, and offer multifactor authentication or passkeys. Encourage unique passwords and password managers rather than rules that make passwords predictable.

Protect the verifier database and the application secrets as well. If a password database is stolen, users may need to change reused passwords on other services; clear incident communication and session revocation can reduce further harm.

### A simple mental model

The stored value is a costly-to-check verifier, not a recoverable copy of the password. Unique salts prevent easy cross-account comparison, and a suitable work factor raises the cost of offline guessing. Secure storage is one layer in a broader authentication design, not a substitute for the others.
    `
  },
  {
    id: "what-https-does-and-does-not-protect",
    title: "The Lock Icon Is Not a Trust Badge: What HTTPS Actually Does",
    subtitle: "Understand the protections TLS provides—and what it cannot tell you about a website.",
    category: "Internet & Networking",
    date: "NOV 2026",
    readTime: "5 min read",
    flagship: false,
    telemetry: {
      protocol: "TLS",
      protection: "Confidentiality and integrity in transit",
      identityCheck: "Certificate for a domain"
    },
    tags: ["HTTPS", "TLS", "Certificates", "Web Security", "Privacy"],
    summary: "HTTPS protects a connection to a domain against many forms of interception and tampering in transit. It does not certify that the site owner is honest or the content is safe.",
    content: `
### What the secure connection provides

HTTPS is HTTP carried over Transport Layer Security (TLS). A correctly configured connection encrypts traffic between the browser and the server, helps detect changes made in transit, and uses a certificate to authenticate the server for the domain the browser requested.

That matters on shared or untrusted networks: someone observing the connection should not be able to casually read or alter the page contents in transit. The browser also checks certificate validity and the name the certificate covers as part of establishing the connection.

### What HTTPS does not prove

The connection is to the domain shown in the address bar; TLS does not certify the intentions of the person running that domain. A fraudulent shop, misleading form, or malicious download can still be delivered over HTTPS. A lock icon is evidence about the connection, not a review of the business or its content.

HTTPS also cannot protect data after it reaches a compromised server, prevent a user from entering information on a lookalike domain, or guarantee that a device is free from malware. Check the domain carefully, be cautious with unexpected links, and share only information needed for the task.

### Why the browser name check is important

Certificates bind public keys to domain names under a certificate authority system. Browsers validate the chain and hostname before trusting the connection. Modern browsers automate certificate renewal and make connection errors prominent because users should not have to interpret certificate details for every normal visit.

For site owners, serving HTTPS is only the start. Keep server software maintained, use secure cookie settings, redirect HTTP to HTTPS, and consider HSTS after confirming the HTTPS deployment works across the site.

### The useful takeaway

HTTPS is an essential transport protection, not a promise that a website is reputable. Treat it as one piece of evidence: confirm the domain, evaluate the request, and keep sensitive information out of pages you did not intend to visit.
    `
  },
  {
    id: "backup-restores-are-the-real-test",
    title: "A Backup Is Only a Plan Until You Restore It",
    subtitle: "The reliability facts behind offline copies, recovery objectives, and restore drills.",
    category: "Science & Technology",
    date: "NOV 2026",
    readTime: "5 min read",
    flagship: false,
    telemetry: {
      reliability: "Recovery, not just copying",
      check: "Scheduled restore test",
      design: "Separate, protected copies"
    },
    tags: ["Backups", "Reliability Engineering", "Ransomware Resilience", "Data Recovery", "Operations"],
    summary: "A successful backup job does not guarantee recoverability. Test restores, protect copies from the same failure as production, and decide how much data and downtime you can tolerate.",
    content: `
### A green job is not proof of recovery

A backup system can report that it copied files successfully while the data is incomplete, inconsistent, encrypted, or impossible to restore with the available credentials. The practical test is whether a known-good copy can be recovered into a usable system within the time the organization can tolerate.

A restore drill catches problems that routine copy checks may miss: missing database logs, expired keys, undocumented steps, broken dependencies, or an account that no longer has access. Test representative data and applications, not just a small file.

### Think about time and data loss

Two useful planning measures are the recovery time objective (how long a service can be unavailable) and recovery point objective (how much recent data can be lost). They help teams choose backup frequency, retention, and restoration methods based on real needs rather than assuming one schedule suits everything.

\`\`\`flow
Choose recovery goals → Create separated backup copies → Monitor backup results → Practice a restore → Update the recovery plan
Restore fails → Fix the gap and repeat the drill
\`\`\`

### Keep copies separate from the failure

The familiar 3-2-1 guideline—multiple copies, on different media, with one copy off-site—is a useful starting point, not a guarantee. For systems at risk from account compromise or ransomware, make at least one backup difficult to modify from ordinary production credentials, such as through offline or immutable storage where appropriate.

Protect backup access with separate credentials and multifactor authentication. Encrypt sensitive backups and keep recovery keys accessible to the people who need them during an incident. Retention and deletion rules should also match privacy and compliance requirements.

### Make recovery routine

Document who can authorize a restore, where the instructions and keys are stored, and how to verify the recovered system. Run exercises on a schedule and after major architecture changes. Record the time taken and any missing steps, then improve the plan.

The goal is not simply to possess copies. It is to be able to recover trustworthy data when hardware fails, a mistake deletes records, or an incident disrupts production.
    `
  }
];

export const CATEGORIES = [
  "All Dispatches",
  "Multimodal & Vision AI",
  "LLM Reasoning & MCTS",
  "Network & System Architecture",
  "Autonomous Agents",
  "Cybersecurity Fundamentals",
  "Internet & Networking",
  "Science & Technology"
];
