import { mockAiAdapter } from "./mock-adapter"
import type { AiAdapter } from "./types"
// 后续在此按环境变量选择 OpenAI、DeepSeek 或兼容 OpenAI API 的实现。Phase 2 不读取密钥、不请求模型。
export function getAiAdapter(): AiAdapter { return mockAiAdapter }
export type { AiAdapter, AiProvider, AiResult } from "./types"
