/**
 * background.js - Service Worker
 *
 * 职责：代理调用各 AI 提供商的 API（API Key 只在这里，不暴露给页面）
 * 支持：Claude (Anthropic) / ChatGPT (OpenAI) / 豆包 (ByteDance) / 自定义 OpenAI 兼容接口
 */

// OpenAI 兼容格式的提供商配置
const PROVIDERS = {
  openai: {
    url: 'https://api.openai.com/v1/chat/completions',
    defaultModel: 'gpt-4o-mini',
  },
  doubao: {
    url: 'https://ark.volces.com/api/v3/chat/completions',
    defaultModel: 'doubao-pro-32k-241215',
  },
  deepseek: {
    url: 'https://api.deepseek.com/v1/chat/completions',
    defaultModel: 'deepseek-chat',
  },
}

// Claude 单独处理（API 格式与 OpenAI 不同）
const CLAUDE_CONFIG = {
  url: 'https://api.anthropic.com/v1/messages',
  defaultModel: 'claude-sonnet-4-20250514',
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'AI_PARSE') {
    handleAIParse(message).then(sendResponse)
    return true // 保持消息通道开放（异步响应必须）
  }
})

async function handleAIParse({ text, systemPrompt, provider = 'claude', apiKey, model, customUrl }) {
  try {
    if (provider === 'claude') {
      return await callClaude({ text, systemPrompt, apiKey, model: model || CLAUDE_CONFIG.defaultModel })
    }

    const url = provider === 'custom' ? customUrl : PROVIDERS[provider]?.url
    if (!url) throw new Error(`未知的 AI 提供商: ${provider}`)

    const defaultModel = PROVIDERS[provider]?.defaultModel || ''
    return await callOpenAICompatible({ url, text, systemPrompt, apiKey, model: model || defaultModel })
  } catch (err) {
    console.error('[ResumeFlow] AI 解析错误:', err)
    return { success: false, error: err.message }
  }
}

async function callClaude({ text, systemPrompt, apiKey, model }) {
  const res = await fetch(CLAUDE_CONFIG.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: 'user', content: text }],
    }),
  })
  if (!res.ok) throw new Error(`Claude API 请求失败: ${res.status}`)
  const data = await res.json()
  return { success: true, data: data.content?.[0]?.text || '' }
}

// OpenAI 及兼容格式（豆包、自定义等）统一走这里
async function callOpenAICompatible({ url, text, systemPrompt, apiKey, model }) {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: text },
      ],
    }),
  })
  if (!res.ok) throw new Error(`AI API 请求失败: ${res.status}`)
  const data = await res.json()
  return { success: true, data: data.choices?.[0]?.message?.content || '' }
}
