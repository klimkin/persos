# OpenRouter Client and Outcomes Contract

## Purpose

Define the provider boundary, error mapping, response parsing, and public
outcome behavior for optional OpenRouter LLM infrastructure.

## OpenRouter Client Request

`src/llm/openrouter-client.ts` exposes an injected-client function for
testability.

```ts
export interface OpenRouterConfig {
  apiKey: string;
  model: string;
  messages: OpenRouterMessage[];
  maxTokens?: number;
  temperature?: number;
}

export interface OpenRouterMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function sendOpenRouterRequest(
  config: OpenRouterConfig,
  requestFn?: typeof requestUrl
): Promise<OpenRouterResponse>;
```

Required request behavior:

- URL: `https://openrouter.ai/api/v1/chat/completions`
- Method: `POST`
- Headers:
  - `Authorization: Bearer ${apiKey}`
  - `Content-Type: application/json`
  - `HTTP-Referer: https://obsidian.md`
  - `X-OpenRouter-Title: PersOS`
- Body:
  - `model`
  - text-only `messages`
  - `response_format: { type: "json_object" }`
  - bounded `max_tokens`
  - bounded `temperature`
- The API key must never be logged or stored in activity records.

## OpenRouter Client Response

```ts
export interface OpenRouterResponse {
  id?: string;
  model?: string;
  choices: Array<{
    finish_reason?: string | null;
    message?: {
      role?: string;
      content?: string | null;
    };
    error?: {
      code: number;
      message: string;
      metadata?: Record<string, unknown>;
    };
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}
```

Required behavior:

- Missing `choices[0].message.content` is treated as invalid response.
- Choice-level provider errors are treated as provider failures.
- Raw response text is not persisted in settings or call logs.
- Approximate response size may be recorded as a character count.

## Internal Error Mapping

The provider client may throw typed internal errors.

```ts
export class OpenRouterAuthError extends Error {}
export class OpenRouterRateLimitError extends Error {
  retryAfterSeconds?: number;
}
export class OpenRouterNetworkError extends Error {}
export class OpenRouterServerError extends Error {}
export class OpenRouterInvalidResponseError extends Error {}
```

Required status mapping:

| Condition | Internal error |
|-----------|----------------|
| `401` or `403` | `OpenRouterAuthError` |
| `429` | `OpenRouterRateLimitError` |
| `408` or thrown request/network failure | `OpenRouterNetworkError` |
| `500` through `599` | `OpenRouterServerError` |
| other non-2xx status | `OpenRouterServerError` |
| malformed success body | `OpenRouterInvalidResponseError` |

## Public Outcome Contract

Public LLM orchestration functions return outcomes instead of throwing.

```ts
export type LLMFailureKind =
  | "missing-configuration"
  | "feature-disabled"
  | "rate-limited"
  | "authentication"
  | "network"
  | "provider"
  | "invalid-response";

export type LLMOutcome<T> =
  | { ok: true; value: T }
  | { ok: false; kind: LLMFailureKind; message: string; retryAt?: string };
```

Required behavior:

- Missing API key returns `missing-configuration` without request.
- Custom model mode with blank custom model returns
  `missing-configuration` without request.
- Disabled feature flag returns `feature-disabled` without request.
- Local cooldown returns `rate-limited` without request and includes
  `retryAt`.
- Provider `429` returns `rate-limited`.
- Provider authentication failure returns `authentication`.
- Network failure returns `network`.
- Provider server or non-auth HTTP failure returns `provider`.
- Malformed JSON, markdown-wrapped invalid JSON, missing fields, or
  unknown required registry references return `invalid-response`.
- User-facing messages do not contain raw prompt or raw response text.

## Parser Contract

`src/llm/response-parser.ts` exposes pure parser helpers.

Required behavior:

- Strip common fenced markdown wrappers before JSON parsing.
- Validate expected top-level object shape.
- Validate request-specific arrays and fields.
- Normalize confidence values to the allowed range.
- Reject or filter unknown metric, signal, and bucket IDs against the
  current registry.
- Return typed parse success data or throw/return an internal invalid
  response error for orchestration to map.

## Local Rate Limit Contract

Required behavior:

- Enforce a minimum interval of 30 seconds between outbound attempts.
- Store `lastCallAt` in settings only after the request passes local
  feature/configuration checks.
- When blocked locally, return `rate-limited` with a computed `retryAt`
  and do not call `requestUrl`.

## Acceptance Checks

- Injected `requestFn` receives the correct endpoint, headers, and
  JSON body.
- API key is absent from logs and activity records.
- Status codes map to the expected internal error classes and public
  outcomes.
- Malformed success bodies produce `invalid-response`.
- Markdown-fenced valid JSON parses successfully.
- Two calls inside the local interval result in one provider attempt
  and one local `rate-limited` outcome.
