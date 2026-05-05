import { useState, useEffect } from 'react'
import { getSettings, saveSettings } from '../../utils/storage.js'

const PROVIDERS = [
  { value: 'claude', label: 'Claude (Anthropic)',  placeholder: 'sk-ant-api03-...' },
  { value: 'openai', label: 'ChatGPT (OpenAI)',    placeholder: 'sk-...' },
  { value: 'doubao', label: '豆包 (ByteDance)',    placeholder: 'API Key' },
  { value: 'deepseek', label: 'DeepSeek',             placeholder: 'sk-...' },
  { value: 'custom',   label: '自定义（兼容 OpenAI）', placeholder: 'API Key' },
]

const DEFAULT_MODEL_HINT = {
  claude:   'claude-sonnet-4-20250514',
  openai:   'gpt-4o-mini',
  doubao:   'doubao-pro-32k-241215',
  deepseek: 'deepseek-chat',
  custom:   '模型名称',
}

export default function SettingsPanel({ onClose }) {
  const [form, setForm] = useState({
    parserType: 'ai',
    provider: 'claude',
    apiKey: '',
    model: '',
    customUrl: '',
  })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    getSettings().then(setForm)
  }, [])

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const handleSave = async () => {
    await saveSettings(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  const currentProvider = PROVIDERS.find(p => p.value === form.provider)

  return (
    <div className="settings-panel">
      <div className="settings-header">
        <span className="settings-title">设置</span>
        <button className="icon-btn" onClick={onClose}>✕</button>
      </div>

      <div className="settings-body">
        <div className="settings-group">
          <label className="settings-label">解析方式</label>
          <div className="radio-group">
            <label className="radio-item">
              <input
                type="radio" name="parserType" value="ai"
                checked={form.parserType === 'ai'}
                onChange={() => set('parserType', 'ai')}
              />
              <span>AI 解析 <span className="tag">推荐</span></span>
            </label>
            <label className="radio-item">
              <input
                type="radio" name="parserType" value="regex"
                checked={form.parserType === 'regex'}
                onChange={() => set('parserType', 'regex')}
              />
              <span>正则解析 <span className="tag tag--free">免费</span></span>
            </label>
          </div>
        </div>

        {form.parserType === 'ai' && (
          <>
            <div className="settings-group">
              <label className="settings-label">AI 提供商</label>
              <select
                className="settings-select"
                value={form.provider}
                onChange={e => set('provider', e.target.value)}
              >
                {PROVIDERS.map(p => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>

            {form.provider === 'custom' && (
              <div className="settings-group">
                <label className="settings-label">API 地址</label>
                <input
                  className="settings-input"
                  type="url"
                  placeholder="https://your-endpoint/v1/chat/completions"
                  value={form.customUrl}
                  onChange={e => set('customUrl', e.target.value)}
                />
              </div>
            )}

            <div className="settings-group">
              <label className="settings-label">API Key</label>
              <input
                className="settings-input"
                type="password"
                placeholder={currentProvider?.placeholder || 'API Key'}
                value={form.apiKey}
                onChange={e => set('apiKey', e.target.value)}
              />
            </div>

            <div className="settings-group">
              <label className="settings-label">
                模型名称
                <span className="optional">（留空用默认）</span>
              </label>
              <input
                className="settings-input"
                type="text"
                placeholder={DEFAULT_MODEL_HINT[form.provider] || '模型名称'}
                value={form.model}
                onChange={e => set('model', e.target.value)}
              />
            </div>
          </>
        )}
      </div>

      <div className="settings-footer">
        <button className="save-btn" onClick={handleSave}>
          {saved ? '✓ 已保存' : '保存设置'}
        </button>
      </div>
    </div>
  )
}
