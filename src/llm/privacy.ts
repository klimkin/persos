import { STORY_EXCERPT_LIMIT } from "./types";

const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const URL_RE = /\b(?:https?:\/\/|www\.)\S+/gi;
const PHONE_RE = /(?:\+?\d[\d\s().-]{7,}\d)/g;
const SECRET_ASSIGNMENT_RE = /\b(?:api[_-]?key|token|secret|password|bearer)\s*[:=]\s*["']?[A-Za-z0-9._~+/=-]{8,}["']?/gi;
const TOKEN_RE = /\b(?:sk-[A-Za-z0-9_-]{10,}|[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}|[A-Fa-f0-9]{32,}|[A-Za-z0-9_-]{40,})\b/g;
const ABSOLUTE_PATH_RE = /(?:[A-Za-z]:\\[^\s,;]+|\/(?:Users|home|var|tmp|Volumes|mnt)\/[^\s,;]+|(?:[A-Za-z0-9._-]+\/){2,}[A-Za-z0-9._ -]+)/g;
const IDENTIFIER_RE = /\b(?:vault|note|file|device|adapter|identifier|id)\s*[:=]\s*[A-Za-z0-9_-]{8,}\b/gi;

export function scrubTextForLLM(text: string): string {
  return text
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_match, _target: string, alias?: string) => alias ?? "[note]")
    .replace(/\[([^\]]*)\]\(([^)]+)\)/g, "$1")
    .replace(EMAIL_RE, "[email]")
    .replace(URL_RE, "[url]")
    .replace(PHONE_RE, "[phone]")
    .replace(SECRET_ASSIGNMENT_RE, "[secret]")
    .replace(TOKEN_RE, "[secret]")
    .replace(ABSOLUTE_PATH_RE, "[path]")
    .replace(IDENTIFIER_RE, "[identifier]")
    .replace(/\s+/g, " ")
    .trim();
}

export function truncateStoryExcerpt(text: string, limit = STORY_EXCERPT_LIMIT): string {
  const scrubbed = scrubTextForLLM(text);
  if (scrubbed.length <= limit) {
    return scrubbed;
  }
  return scrubbed.slice(0, Math.max(0, limit)).trimEnd();
}
