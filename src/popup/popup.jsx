import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { getResumeData, saveResumeData, clearResumeData, getSettings } from '../utils/storage.js'
import { parseResumeWithAI } from '../utils/aiParser.js'
import ResumeCard from './components/ResumeCard.jsx'
import UploadZone from './components/UploadZone.jsx'
import FillButton from './components/FillButton.jsx'
import SettingsPanel from './components/SettingsPanel.jsx'
import './popup.css'

function App() {
  // 三种页面状态：empty / parsing / ready
  const [state, setState] = useState('empty')
  const [resumeData, setResumeData] = useState(null)
  const [parseProgress, setParseProgress] = useState('')
  const [fillStatus, setFillStatus] = useState(null) // null | 'success' | 'error'
  const [showSettings, setShowSettings] = useState(false)

  // 初始化：从 chrome.storage 读取已有简历数据
  useEffect(() => {
    getResumeData().then(data => {
      if (data) {
        setResumeData(data)
        setState('ready')
      }
    })
  }, [])

  // 用户上传简历文件后触发
  const handleFileUpload = async (file) => {
    setState('parsing')
    setParseProgress('正在读取文件...')

    try {
      const { extractTextFromFile } = await import('../utils/fileExtractor.js')
      const rawText = await extractTextFromFile(file)

      const settings = await getSettings()
      let parsed

      if (settings.parserType === 'regex') {
        setParseProgress('正则解析中...')
        const { parseResumeWithRegex } = await import('../utils/regexParser.js')
        parsed = parseResumeWithRegex(rawText)
      } else {
        setParseProgress('AI 解析中，请稍候...')
        parsed = await parseResumeWithAI(rawText)
      }

      await saveResumeData(parsed)
      setResumeData(parsed)
      setState('ready')
    } catch (err) {
      console.error('解析失败:', err)
      setParseProgress(`解析失败：${err.message}`)
      setTimeout(() => setState('empty'), 2000)
    }
  }

  // 点击"一键填写"按钮
  const handleFill = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    chrome.tabs.sendMessage(tab.id, {
      type: 'FILL_FORM',
      data: resumeData
    }, (response) => {
      if (response?.success) {
        setFillStatus('success')
      } else {
        setFillStatus('error')
      }
      setTimeout(() => setFillStatus(null), 3000)
    })
  }

  // 清除简历，重新上传
  const handleClear = async () => {
    await clearResumeData()
    setResumeData(null)
    setState('empty')
  }

  return (
    <div className="app">
      <header className="header">
        <div className="logo">ResumeFlow</div>
        <div className="subtitle">求职表单自动填写</div>
        <button
          className="icon-btn header-settings"
          title="设置"
          onClick={() => setShowSettings(v => !v)}
        >
          ⚙
        </button>
      </header>

      {showSettings ? (
        <SettingsPanel onClose={() => setShowSettings(false)} />
      ) : (
        <main className="main">
          {state === 'empty' && (
            <UploadZone onUpload={handleFileUpload} />
          )}

          {state === 'parsing' && (
            <div className="parsing-state">
              <div className="spinner" />
              <p className="parsing-text">{parseProgress}</p>
            </div>
          )}

          {state === 'ready' && resumeData && (
            <>
              <ResumeCard data={resumeData} />
              <FillButton onClick={handleFill} status={fillStatus} />
              <button className="clear-btn" onClick={handleClear}>
                重新上传简历
              </button>
            </>
          )}
        </main>
      )}
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
