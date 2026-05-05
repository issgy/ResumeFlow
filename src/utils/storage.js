/**
 * storage.js
 * 封装 chrome.storage.local 的读写操作
 * 所有数据只存储在用户本地，不上传任何服务器
 */

const RESUME_KEY = 'resumeflow_data'
const SETTINGS_KEY = 'resumeflow_settings'

export function getResumeData() {
  return new Promise((resolve) => {
    chrome.storage.local.get([RESUME_KEY], (result) => {
      resolve(result[RESUME_KEY] || null)
    })
  })
}

export function saveResumeData(data) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [RESUME_KEY]: data }, resolve)
  })
}

export function clearResumeData() {
  return new Promise((resolve) => {
    chrome.storage.local.remove([RESUME_KEY], resolve)
  })
}

export function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.local.get([SETTINGS_KEY], (result) => {
      resolve(result[SETTINGS_KEY] || {
        parserType: 'ai',
        provider: 'claude',
        apiKey: '',
        model: '',
        customUrl: '',
      })
    })
  })
}

export function saveSettings(settings) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [SETTINGS_KEY]: settings }, resolve)
  })
}
