import type { Creator } from "@/lib/db/schema"
export type AiProvider = "mock" | "openai" | "deepseek" | "openai-compatible"
export type AiResult<T> = { provider: AiProvider; mocked: boolean; data: T }
export interface AiAdapter {
  analyzeCreatorFit(creator: Creator, productId?: string): Promise<AiResult<{ score: number | null; grade: "A" | "B" | "C" | "unrated"; reason: string }>>
  generateOutreachMessage(creator: Creator, productId?: string): Promise<AiResult<{ opening: string; message: string }>>
  analyzeReply(reply: string): Promise<AiResult<{ category: string; summary: string }>>
  suggestNextAction(reply: string): Promise<AiResult<{ action: string; followupAt: string | null }>>
}
