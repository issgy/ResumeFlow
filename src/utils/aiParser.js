/**
 * aiParser.js
 * 核心模块：把简历原始文本 → 发给 AI API → 返回结构化 JSON
 * AI 提供商配置从 chrome.storage 读取（在设置面板中配置）
 */

import { getSettings } from './storage.js'

const SYSTEM_PROMPT = `你是一个专业的简历解析助手。
用户会给你一段从简历中提取的原始文本。
请将其中的关键信息提取为 JSON 格式，结构如下：

{
  "name": "姓名",
  "phone": "手机号",
  "email": "邮箱",
  "city": "所在城市",
  "birthday": "出生年月，如 1999-06",
  "gender": "性别",
  "school": "最高学历学校名",
  "major": "专业",
  "degree": "学历（本科/硕士/博士）",
  "graduationYear": "毕业年份，如 2024",
  "company": "最近一家公司名",
  "position": "最近职位",
  "workStart": "开始时间，如 2022-07",
  "workEnd": "结束时间，如 2024-01，在职则填 至今",
  "skills": "技能列表，逗号分隔",
  "selfIntro": "个人简介或自我评价，200字以内"
}

只返回 JSON，不要任何解释或其他文字。如果某字段信息缺失，对应值设为空字符串。`

export async function parseResumeWithAI(rawText) {
  const settings = await getSettings()

  const response = await chrome.runtime.sendMessage({
    type: 'AI_PARSE',
    text: rawText,
    systemPrompt: SYSTEM_PROMPT,
    provider: settings.provider,
    apiKey: settings.apiKey,
    model: settings.model,
    customUrl: settings.customUrl,
  })

  if (!response.success) {
    throw new Error(response.error || 'AI 解析失败')
  }

  try {
    // 兼容 AI 返回内容包裹在 markdown 代码块中的情况
    const cleaned = response.data.replace(/^```(?:json)?\n?/m, '').replace(/\n?```$/m, '').trim()
    return JSON.parse(cleaned)
  } catch {
    throw new Error('AI 返回格式异常，请重试')
  }
}
