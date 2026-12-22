import { openai, createOpenAI } from "@ai-sdk/openai";
import { anthropic } from "@ai-sdk/anthropic";
import { google } from "@ai-sdk/google";
import type { LanguageModel } from "ai";

/**
 * Selects the best available configured model.
 * Priority: OpenAI -> Anthropic -> Google -> DeepSeek
 * Pass preferFast=true for quick extraction tasks (cost-efficient).
 */
export function getActiveModel(preferFast = false): LanguageModel {
  if (preferFast && process.env.DEEPSEEK_API_KEY) {
    const deepseek = createOpenAI({
      apiKey: process.env.DEEPSEEK_API_KEY,
      baseURL: "https://api.deepseek.com",
    });
    return deepseek.chat("deepseek-chat");
  }

  if (process.env.OPENAI_API_KEY) {
    return openai.chat(preferFast ? "gpt-4o-mini" : "gpt-4o");
  }

  if (process.env.ANTHROPIC_API_KEY) {
    return anthropic(preferFast ? "claude-3-5-haiku-latest" : "claude-sonnet-4-20250514");
  }

  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return google(preferFast ? "gemini-2.5-flash" : "gemini-2.5-pro");
  }

  if (process.env.DEEPSEEK_API_KEY) {
    const deepseek = createOpenAI({
      apiKey: process.env.DEEPSEEK_API_KEY,
      baseURL: "https://api.deepseek.com",
    });
    return deepseek.chat("deepseek-chat");
  }

  throw new Error(
    "No AI provider API key configured. Add OPENAI_API_KEY, DEEPSEEK_API_KEY, ANTHROPIC_API_KEY, or GOOGLE_GENERATIVE_AI_API_KEY to .env.local."
  );
}

export function hasAnyAiKey(): boolean {
  return Boolean(
    process.env.OPENAI_API_KEY ||
      process.env.DEEPSEEK_API_KEY ||
      process.env.ANTHROPIC_API_KEY ||
      process.env.GOOGLE_GENERATIVE_AI_API_KEY
  );
}
