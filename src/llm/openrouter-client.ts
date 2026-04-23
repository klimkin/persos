import { requestUrl } from "obsidian";
import {
  OpenRouterConfig,
  OpenRouterRequestTransport,
  OpenRouterResponse
} from "./types";

export const OPENROUTER_CHAT_COMPLETIONS_URL = "https://openrouter.ai/api/v1/chat/completions";

export class OpenRouterAuthError extends Error {}
export class OpenRouterRateLimitError extends Error {
  constructor(message: string, readonly retryAfterSeconds?: number) {
    super(message);
  }
}
export class OpenRouterNetworkError extends Error {}
export class OpenRouterServerError extends Error {}
export class OpenRouterInvalidResponseError extends Error {}

export async function sendOpenRouterRequest(
  config: OpenRouterConfig,
  requestFn: OpenRouterRequestTransport = requestUrl as OpenRouterRequestTransport
): Promise<OpenRouterResponse> {
  assertTextOnlyMessages(config.messages);

  let response: Awaited<ReturnType<OpenRouterRequestTransport>>;
  try {
    response = await requestFn({
      url: OPENROUTER_CHAT_COMPLETIONS_URL,
      method: "POST",
      contentType: "application/json",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://obsidian.md",
        "X-OpenRouter-Title": "PersOS"
      },
      body: JSON.stringify({
        model: config.model,
        messages: config.messages,
        response_format: { type: "json_object" },
        max_tokens: clampInteger(config.maxTokens ?? 1_000, 1, 8_000),
        temperature: clampNumber(config.temperature ?? 0.2, 0, 2)
      }),
      throw: false
    });
  } catch (error) {
    throw new OpenRouterNetworkError(error instanceof Error ? error.message : "OpenRouter request failed.");
  }

  if (response.status === 401 || response.status === 403) {
    throw new OpenRouterAuthError("OpenRouter rejected the configured API key.");
  }
  if (response.status === 429) {
    throw new OpenRouterRateLimitError(
      "OpenRouter rate limited the request.",
      parseRetryAfterSeconds(response.headers)
    );
  }
  if (response.status === 408) {
    throw new OpenRouterNetworkError("OpenRouter request timed out.");
  }
  if (response.status < 200 || response.status >= 300) {
    throw new OpenRouterServerError("OpenRouter returned a provider error.");
  }

  const body = response.json;
  if (!isOpenRouterResponse(body)) {
    throw new OpenRouterInvalidResponseError("OpenRouter returned an invalid response shape.");
  }

  const firstChoice = body.choices[0];
  if (firstChoice?.error) {
    throw new OpenRouterServerError(firstChoice.error.message || "OpenRouter returned a choice error.");
  }
  if (typeof firstChoice?.message?.content !== "string" || !firstChoice.message.content.trim()) {
    throw new OpenRouterInvalidResponseError("OpenRouter response did not include message content.");
  }

  return body;
}

function assertTextOnlyMessages(messages: OpenRouterConfig["messages"]): void {
  for (const message of messages) {
    if (typeof message.content !== "string") {
      throw new OpenRouterInvalidResponseError("OpenRouter messages must be text-only.");
    }
  }
}

function isOpenRouterResponse(value: unknown): value is OpenRouterResponse {
  if (!isRecord(value) || !Array.isArray(value.choices)) {
    return false;
  }
  return value.choices.every((choice) => isRecord(choice));
}

function parseRetryAfterSeconds(headers: Record<string, string>): number | undefined {
  const raw = headers["retry-after"] ?? headers["Retry-After"];
  if (!raw) {
    return undefined;
  }
  const seconds = Number(raw);
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : undefined;
}

function clampInteger(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.trunc(value)));
}

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
