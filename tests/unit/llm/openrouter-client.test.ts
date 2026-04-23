import { describe, expect, it } from "vitest";
import {
  OPENROUTER_CHAT_COMPLETIONS_URL,
  OpenRouterAuthError,
  OpenRouterInvalidResponseError,
  OpenRouterNetworkError,
  OpenRouterRateLimitError,
  OpenRouterServerError,
  sendOpenRouterRequest
} from "../../../src/llm";
import {
  createRecordingRequestTransport,
  successfulOpenRouterJson
} from "../../support/llm-fixtures";

describe("OpenRouter client", () => {
  it("sends the expected endpoint, headers, JSON body, and text-only messages", async () => {
    const transport = createRecordingRequestTransport({
      json: successfulOpenRouterJson("{\"suggestions\":[]}")
    });

    await sendOpenRouterRequest(
      {
        apiKey: "sk-or-test",
        model: "z-ai/glm-5.1",
        messages: [
          { role: "system", content: "Return JSON." },
          { role: "user", content: "{\"requestType\":\"signal-extraction\"}" }
        ]
      },
      transport
    );

    const request = transport.calls[0];
    expect(request.url).toBe(OPENROUTER_CHAT_COMPLETIONS_URL);
    expect(request.method).toBe("POST");
    expect(request.throw).toBe(false);
    expect(request.headers?.Authorization).toBe("Bearer sk-or-test");
    expect(request.headers?.["X-OpenRouter-Title"]).toBe("PersOS");
    const body = JSON.parse(String(request.body));
    expect(body).toMatchObject({
      model: "z-ai/glm-5.1",
      response_format: { type: "json_object" }
    });
    expect(body.messages.every((message: { content: unknown }) => typeof message.content === "string")).toBe(true);
  });

  it.each([
    [401, OpenRouterAuthError],
    [403, OpenRouterAuthError],
    [429, OpenRouterRateLimitError],
    [408, OpenRouterNetworkError],
    [500, OpenRouterServerError]
  ])("maps status %s to a typed error", async (status, errorClass) => {
    const transport = createRecordingRequestTransport({ status });

    await expect(
      sendOpenRouterRequest(
        {
          apiKey: "sk-or-test",
          model: "z-ai/glm-5.1",
          messages: [{ role: "user", content: "{}" }]
        },
        transport
      )
    ).rejects.toBeInstanceOf(errorClass);
  });

  it("maps thrown transport failures and malformed success bodies", async () => {
    await expect(
      sendOpenRouterRequest(
        {
          apiKey: "sk-or-test",
          model: "z-ai/glm-5.1",
          messages: [{ role: "user", content: "{}" }]
        },
        async () => {
          throw new Error("offline");
        }
      )
    ).rejects.toBeInstanceOf(OpenRouterNetworkError);

    await expect(
      sendOpenRouterRequest(
        {
          apiKey: "sk-or-test",
          model: "z-ai/glm-5.1",
          messages: [{ role: "user", content: "{}" }]
        },
        createRecordingRequestTransport({ json: { choices: [] } })
      )
    ).rejects.toBeInstanceOf(OpenRouterInvalidResponseError);
  });
});
