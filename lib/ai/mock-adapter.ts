import type { AiAdapter, AiResult } from "./types"
import type { Creator } from "@/lib/db/schema"
function mock<T>(data: T): AiResult<T> { return { provider: "mock", mocked: true, data } }
export const mockAiAdapter: AiAdapter = {
  async analyzeCreatorFit(_creator: Creator) { return mock({ score: null, grade: "unrated", reason: "Phase 2 仅保留接口，等待人工资料与模型配置。" }) },
  async generateOutreachMessage(creator: Creator) { return mock({ opening: `${creator.name}你好，`, message: "请在配置真实 AI 后生成个性化建联话术，并由人工确认发送。" }) },
  async analyzeReply(_reply: string) { return mock({ category: "needs_human", summary: "Phase 2 暂由人工判断。" }) },
  async suggestNextAction(_reply: string) { return mock({ action: "人工阅读回复并设置下一次跟进时间。", followupAt: null }) },
}
