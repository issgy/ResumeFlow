/**
 * fileExtractor.js
 * 从 PDF / Word 文件中提取纯文本
 */

export async function extractTextFromFile(file) {
  const type = file.type

  if (type === 'application/pdf') {
    return extractFromPDF(file)
  }

  if (type === 'application/msword' ||
      type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return extractFromWord(file)
  }

  throw new Error('不支持的文件格式')
}

// ── PDF 解析：使用 pdf.js ──────────────────────────────────
async function extractFromPDF(file) {
  // 动态 import pdf.js（只在需要时加载，减小初始体积）
  const pdfjsLib = await import('pdfjs-dist')
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    chrome.runtime.getURL('pdf.worker.min.js')

  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise

  let fullText = ''
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    fullText += content.items.map(item => item.str).join(' ') + '\n'
  }

  return fullText.trim()
}

// ── Word 解析：读取为 ArrayBuffer，提取 XML 中文本 ──────────
async function extractFromWord(file) {
  // .docx 本质是 zip 包，其中 word/document.xml 含文本
  // 这里用简化方案：直接读取文件文本（对老式 .doc 效果有限）
  // 完整方案可引入 mammoth.js 库
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      // 尝试从原始内容中提取可读文字（简版，适合 .docx）
      const text = e.target.result
      // 去除 XML 标签，只保留文字内容
      const stripped = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
      resolve(stripped)
    }
    reader.onerror = reject
    reader.readAsText(file, 'UTF-8')
  })
}
