import { describe, expect, it } from "vitest";
import { scrubTextForLLM, truncateStoryExcerpt } from "../../../src/llm";

describe("LLM privacy scrubber", () => {
  it("scrubs contact details, URLs, secrets, paths, identifiers, and Obsidian links", () => {
    const scrubbed = scrubTextForLLM(
      [
        "Email person@example.com and call +1 (555) 123-4567.",
        "Open https://example.com/private.",
        "api_key=sk-abcdef1234567890secret",
        "Path /home/me/PersonalVault/Daily/2026-04-20.md.",
        "vault=abc123def456 noteId=note-1234567890",
        "[[PersOS/daily/private-note|alias]] [file](PersOS/private.md)"
      ].join(" ")
    );

    expect(scrubbed).toContain("[email]");
    expect(scrubbed).toContain("[phone]");
    expect(scrubbed).toContain("[url]");
    expect(scrubbed).toContain("[secret]");
    expect(scrubbed).toContain("[path]");
    expect(scrubbed).toContain("[identifier]");
    expect(scrubbed).toContain("alias");
    expect(scrubbed).not.toContain("person@example.com");
    expect(scrubbed).not.toContain("PersonalVault");
    expect(scrubbed).not.toContain("PersOS/private.md");
  });

  it("caps story excerpts to 400 characters after scrubbing", () => {
    const excerpt = truncateStoryExcerpt(`person@example.com ${"x".repeat(600)}`);

    expect(excerpt.length).toBeLessThanOrEqual(400);
    expect(excerpt).not.toContain("person@example.com");
  });
});
