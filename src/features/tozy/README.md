# Tozy AI integration readiness audit

Status: planning document. This is a proposed integration contract, not an approved API specification. No Tozy AI, answer checking, personalization, voice, or persistent conversation storage is currently implemented.

## 1. Current architecture

- `src/app/tozy/index.tsx` exposes `/tozy` and renders this feature screen.
- `TozyScreen.tsx` owns the chat UI and accepts an optional `service` prop. It defaults to `sampleTozyChatService`.
- `types.ts` defines `TozyChatService.sendMessage(request): Promise<TozyChatResponse>`. A request currently contains only `intent`, `learningLevel`, and role/text messages. A response contains `text` and a `sample` flag.
- `chatService.ts` is a local delayed sample adapter. Its fixed preview copy varies by selected intent and learning level; it does not call an AI, verify answers, or persist data.
- Conversation state is local to the screen and lasts only for the current app session. The initial thread is explicitly sample content.
- `config.ts` contains four UI learning-level choices and three UI intents. They are user-selected response-style hints, not verified age, grade, curriculum, or learner profile data.
- `tozyAssetConfig.characterArtwork` is `null`. `tozyVoiceConfig` disables microphone input and speech playback.

### Backend audit findings

The sibling backend (`NEWTOZ/LimaT/newtoz-backend`) has `/api/v1/chat` peer messaging. Its message submission requires a `receiverId` and is for communication between users. It is **not** an AI endpoint and must not be repurposed for Tozy.

The inspected backend registers auth operations under `/api/v1/auth`, including login, refresh, and logout. Protected middleware expects `Authorization: Bearer <access-token>`. Login/refresh result types include `accessToken`, `refreshToken`, and `expiresInSeconds`. Exact mobile session lifecycle, secure storage, refresh rotation behavior, and deployment base URL still need confirmation. No Tozy assistant route or approved AI provider contract was found. The mobile app does not currently obtain an authenticated backend session for this screen.

## 2. Proposed AI integration architecture

Keep the UI dependent on the existing `TozyChatService` abstraction. After the backend contract is approved, add a separate authenticated backend implementation and inject it into `TozyScreen`; retain `sampleTozyChatService` as the preview/offline adapter. A dedicated mobile API client should use the approved auth flow, attach the access token, refresh safely when needed, and map server envelopes to feature types. The backend alone calls the AI provider and holds provider credentials.

The backend owns authorization, conversation identity, safety policy, prompt construction, model selection, rate limiting, and persistence. The client must not send a claimed user/profile identity as authority. Student identity and tenant scope must be derived and checked server-side from the authenticated actor and account relationships.

## 3. Required backend endpoints (operations; paths TBD)

These are required capabilities, **not existing routes**. Backend must publish approved paths, methods, schemas, and versioning before implementation.

1. **Create/send a Tozy turn**: authenticated operation for a student question or answer, intent, level hint, optional conversation id, and idempotency key. It must support question answering, step-by-step explanations, hints, student answer checking, mistake identification/correction, and safe age-appropriate responses. Return stable conversation/message identities and a structured assistant result.
2. **List conversations** (only if persistence is approved): paginated list for the authenticated learner, with ownership enforced server-side.
3. **Read conversation history**: paginated messages for an authorized conversation, applying ownership and privacy rules.
4. **Delete/clear conversation**: delete or schedule deletion under the approved policy and specify whether derived progress is also deleted.
5. **Progress capability** (only if explicitly approved): define collected data, derivation, and permitted student/parent/teacher access. Do not infer progress from sample chat or unvalidated model output.
6. **Session operations**: use the approved auth service’s login/refresh/logout operations. Confirm supported student accounts and guardian-consent flow.

Keep Tozy operations under a dedicated namespace/resource. Do not call peer chat’s `/api/v1/chat` for assistant responses.

## 4. Proposed request and response JSON

Example request shape for backend-team review only; field names and bounds are proposals. Avoid sending full history every turn if the server owns conversation context.

```json
{
  "requestId": "client-generated-uuid",
  "conversationId": "server-issued-id-or-null",
  "intent": "check",
  "learningLevel": "primary",
  "message": {
    "text": "I think 1/2 + 1/4 = 2/6. Is that right?"
  },
  "context": {
    "subject": "mathematics",
    "locale": "en"
  }
}
```

Treat `learningLevel` as a client-selected style hint unless an approved trusted learner profile supplies a verified level. Context fields are optional proposals requiring an allowlist. The client must not supply `studentId`, `tenantId`, role, safety status, or provider/model settings as authorization claims.

Example success payload inside the backend’s documented envelope, if that convention is retained:

```json
{
  "success": true,
  "message": "Tozy response ready",
  "data": {
    "conversationId": "server-conversation-id",
    "userMessage": {
      "id": "server-user-message-id",
      "text": "I think 1/2 + 1/4 = 2/6. Is that right?"
    },
    "assistantMessage": {
      "id": "server-assistant-message-id",
      "text": "Not quite. The denominators need a common value...",
      "kind": "correction",
      "steps": [
        { "text": "Use 4 as the common denominator." },
        { "text": "Rewrite 1/2 as 2/4." },
        { "text": "Then add 2/4 + 1/4 = 3/4." }
      ],
      "safety": { "status": "ok", "notice": null }
    },
    "createdAt": "2026-12-24T00:00:00.000Z"
  },
  "meta": { "requestId": "server-request-id" }
}
```

The `kind`, `steps`, and `safety` fields are illustrative and require agreement. Do not present model claims as authoritative grading. Responses should distinguish uncertainty and safely redirect on unsafe or out-of-scope content. Treat response text as untrusted display data; do not render executable markup.

History requests should be paginated, not unbounded. Specify message limits, maximum turn size, supported locales, context-window strategy, and whether assistant history is server-owned.

## 5. Authentication requirements

Observed backend behavior: protected routes require a bearer access token. Auth exposes login and refresh operations and typed token fields; that auth implementation should be the only source of user sessions. Before implementation confirm production auth base URL, verified-student eligibility, token expiry, refresh-token rotation/reuse rules, revocation/logout semantics, and guardian-consent prerequisite.

Mobile requirements:

- Never ship an AI-provider key, service credential, or signing secret in the app or Expo public environment variables.
- Use TLS and the company-approved auth flow. Do not create a separate Tozy password/token store.
- Store refresh credentials only with an approved platform secure-storage mechanism; keep access tokens short-lived and in memory where practical. Never log tokens or include them in analytics/crash reports.
- Refresh through the auth service, serialize concurrent refresh attempts, handle token rotation atomically, and clear credentials on logout/revocation. Never retry rejected requests indefinitely.
- Send access tokens only in the HTTPS `Authorization: Bearer` header, never in URLs, chat content, or plain-text persistent storage.
- Bind each conversation/progress operation to the authenticated actor; validate role, tenant, and guardian relationship server-side and return stable 401/403 errors.

The current portal UI is not evidence of a signed-in backend session. Integration must wait for the real app auth/session provider to be identified.

## 6. Database requirements

If persistence is approved, backend storage should support:

- Conversation ownership by authenticated student and tenant, server-generated IDs, timestamps, status, and only approved locale/subject metadata.
- Ordered messages with role, text or structured response, timestamps, request/idempotency key, moderation outcome, and provider/model metadata only if policy permits. Do not retain secrets or unnecessary prompt traces.
- Deduplication of retried requests and transactional message/assistant-turn writes to prevent duplicate turns.
- Access control and audit events for reads, exports, deletion, and guardian/administrator access.
- Encryption in transit and at rest, least-privilege database access, tenant isolation, and backup expiry aligned with retention/deletion rules.
- Separate, explicitly consented learning-progress records if approved. Define source of truth, confidence, retention, correction/deletion, and visibility. An AI response is not a verified assessment result.

If persistence is not approved, document that chats are ephemeral and ensure request logs/provider telemetry do not silently retain child messages beyond the approved operational window.

## 7. Error-handling contract

Use the backend’s documented error envelope with a stable machine-readable `code`, safe `message`, and request/correlation ID. Exact status/code mapping needs backend confirmation.

| Condition | Expected client behavior |
| --- | --- |
| Offline / connection error | Keep unsent draft, show a short retry action, avoid duplicating a completed turn. |
| 400 validation / input too long | Keep editable text and explain the limit in child-friendly language. |
| 401 expired/invalid session | Attempt one coordinated refresh if permitted; otherwise request sign-in. |
| 403 ownership, role, or consent denied | Stop and show a safe access message; do not auto-retry. |
| 409 duplicate/idempotency conflict | Reconcile using the original request/turn result. |
| 429 rate/quota limit | Honor documented retry time; disable repeated send and explain when to try again. |
| 5xx/provider unavailable | Preserve draft; allow bounded manual retry with backoff and same idempotency key. |
| Timeout/cancel | Use agreed deadline; reconcile uncertain outcome before resending. |
| Safety refusal | Render approved age-appropriate response and safe redirection without internal moderation details. |

Define client and provider deadlines, retryable status/code list, retry budget/backoff, cancellation behavior, rate-limit headers, maximum message/context size, and whether a timed-out turn can be queried by `requestId`. Never expose stacks, provider responses, prompts, or moderation internals to children. Redact message contents from logs unless narrowly scoped diagnostics are expressly approved and access-controlled.

## 8. Safety and privacy requirements for company approval

Product, safeguarding, privacy/legal, and backend owners must approve before live use:

- Target ages, regions/languages, age-appropriate policy, disallowed content, escalation/referral behavior, human review/reporting paths.
- Handling of self-harm, abuse, sexual content, personal data, dangerous instructions, bullying, and non-educational requests; monitoring of false positives/negatives.
- Guardian notice/consent and age/eligibility checks, parental supervision controls, what parents can see, student privacy boundaries, and consent withdrawal.
- Whether chats are stored; provider/subprocessors and data locations; training-use controls; retention/deletion and backup timelines; legal holds; access/export requests; breach response.
- Data minimization, encryption, tenant isolation, audit, moderation telemetry, model/provider change controls, incident response, and pre-release safety evaluation.
- Accessible, age-appropriate wording. The UI must not imply a human is monitoring a conversation unless that is actually staffed and approved.

Do not prompt children for unnecessary personal information. Do not enable a backend until safeguards have approval and test evidence.

## 9. Missing supervisor/backend dependencies

Backend and product teams need to provide or decide:

1. Approved Tozy API specification: paths, methods, version, schemas, bounds, pagination, envelope, error codes, and OpenAPI source.
2. Deployment base URLs/environments, TLS/certificate policy, network requirements, API owner, and SLA.
3. AI provider/model approval, server-side credential/configuration owner, data-processing terms, residency, retention/training settings, and fallback policy.
4. Acceptance criteria for explain/check/hint, step granularity, mistake/correction format, subjects/curriculum/locales, uncertainty handling, and evaluation suite.
5. Auth/session details: allowed roles, student verification/guardian-consent gates, token TTL/rotation, refresh, logout/revocation, secure mobile storage standard, and test accounts.
6. Conversation persistence/progress decisions: schema owner, retention/deletion/export, backup treatment, access roles, and phase-one scope.
7. Safety policy/sign-off owners, moderation/escalation, parental controls, incident/contact flow, telemetry/logging approval, and launch ages/regions.
8. Rate limits, quotas, timeout targets, idempotency semantics, retry-after behavior, request/message limits, availability targets, and escalation owner.
9. Official Tozy artwork package: approved files, variants/sizes, licensing, accessibility description, animation rules, and asset owner.
10. Official Tozy voice/audio assets, approved speech provider, consent and recording/transcription flow, languages, playback policy, and permission copy. Until approved, microphone and playback remain disabled.

## 10. Step-by-step implementation plan

1. Obtain approved API, auth, privacy, safety, provider, and asset decisions; get a staging environment and non-production test accounts.
2. Add approved mobile auth/session integration using the app’s existing session provider and secure token handling. Verify role/consent gating before Tozy requests.
3. Define typed DTOs and runtime validation for the approved contract; keep the UI-facing service abstraction stable or evolve it explicitly.
4. Implement a separate backend adapter with bearer auth, request IDs, idempotency, bounded context, safe error mapping, timeout/cancellation, and coordinated refresh. Keep the sample adapter unchanged.
5. Add history/deletion or progress only after product/privacy approval; enforce server ownership and audit behavior.
6. Integrate approved artwork. Integrate voice only after provider, assets, permission copy, consent, and data lifecycle are approved.
7. Validate using backend contract tests, auth/tenant/consent cases, safety evaluation, retry/rate-limit/timeout cases, accessibility checks, and device testing. Report only measured outcomes.
8. Release behind an approved feature flag with monitoring, rollback, support ownership, and user/parent disclosures.

## Current status summary

The sample adapter remains the only active chat service. It is local and session-only. No real AI answering, step-by-step teaching, answer checking, mistake correction, personalized learning, persistent history/progress, or voice capability is implemented or verified. Peer chat is not suitable for AI. Official Tozy artwork and voice assets are still required from the supervisor.

