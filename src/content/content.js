/**
 * content.js - Content Script
 *
 * 注入到每个目标页面，监听来自 popup 的 FILL_FORM 消息，
 * 然后识别页面上的表单字段并自动填写。
 */

// 字段语义映射表：简历字段名 → 可能出现的表单 label/name/placeholder 关键词
const FIELD_MAP = {
  name: ['姓名', '名字', 'name', '真实姓名'],
  surname: ['姓','姓氏', 'last name', 'family name'],
  givenName: ['名','名字', 'first name', 'given name'],
  phone:          ['手机', '电话', 'phone', 'mobile', '联系方式'],
  email:          ['邮箱', 'email', '电子邮件', 'mail'],
  city:           ['城市', '所在城市', 'city', '居住城市', '现居地'],
  birthday:       ['出生年月', '生日', '出生日期', 'birthday'],
  gender:         ['性别', 'gender'],
  school:         ['学校', '毕业院校', 'school', '院校名称'],
  major:          ['专业', 'major', '所学专业'],
  degree:         ['学历', 'degree', '最高学历'],
  graduationYear: ['毕业年份', '毕业时间', '毕业年月'],
  company:        ['公司', '单位', 'company', '工作单位', '上家公司'],
  position:       ['职位', '岗位', '职称', 'position', '工作岗位'],
  workStart:      ['开始时间', '入职时间', '起始时间'],
  workEnd:        ['结束时间', '离职时间', '截止时间'],
  skills:         ['技能', '技术栈', 'skills', '专业技能'],
  selfIntro:      ['自我介绍', '个人简介', '自我评价', 'intro', 'about'],
}

// 监听 popup 发来的填写指令
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'FILL_FORM') {
    const result = fillForm(message.data)
    sendResponse(result)
  }
  return true
})

/**
 * 主填写函数
 * @param {Object} resumeData - 解析好的简历 JSON
 */
function fillForm(resumeData) {
  // 收集页面上所有可填写的表单元素
  const inputs = document.querySelectorAll('input, textarea, select')
  let filledCount = 0

  inputs.forEach(input => {
    // 跳过隐藏/禁用/文件类型的字段
    if (input.type === 'hidden' || input.disabled || input.type === 'file') return

    // 获取这个 input 的语义描述（label + name + placeholder 综合）
    const hint = getFieldHint(input).toLowerCase()

    // 与每个简历字段进行语义匹配
    for (const [resumeKey, keywords] of Object.entries(FIELD_MAP)) {
      const value = resumeData[resumeKey]
      if (!value) continue

      const matched = keywords.some(kw => hint.includes(kw.toLowerCase()))
      if (matched) {
        fillInput(input, value)
        highlightInput(input) // 视觉标记已填写的字段
        filledCount++
        break // 每个 input 只填一次
      }
    }
  })

  return { success: true, filled: filledCount }
}

/**
 * 获取表单元素的语义描述
 * 综合 label 文字、name 属性、placeholder、aria-label 等
 */
function getFieldHint(input) {
  const parts = []

  // 1. 关联的 label 元素
  if (input.id) {
    const label = document.querySelector(`label[for="${input.id}"]`)
    if (label) parts.push(label.textContent)
  }

  // 2. 父级 label（input 嵌套在 label 内）
  const parentLabel = input.closest('label')
  if (parentLabel) parts.push(parentLabel.textContent)

  // 3. 前一个兄弟节点（很多网站用 div 当 label）
  const prev = input.previousElementSibling
  if (prev) parts.push(prev.textContent)

  // 4. name / placeholder / aria-label 属性
  parts.push(input.name || '', input.placeholder || '', input.getAttribute('aria-label') || '')

  return parts.join(' ')
}

/**
 * 填写 input/textarea/select，同时触发 React/Vue 等框架能感知的事件
 */
function fillInput(input, value) {
  // 对 React 受控组件的特殊处理
  const nativeInputSetter = Object.getOwnPropertyDescriptor(
    input.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
    'value'
  )?.set

  if (nativeInputSetter) {
    nativeInputSetter.call(input, value)
  } else {
    input.value = value
  }

  // 触发事件，让框架感知到值的变化
  input.dispatchEvent(new Event('input', { bubbles: true }))
  input.dispatchEvent(new Event('change', { bubbles: true }))
}

/**
 * 高亮已填写的字段（绿色边框 + 浅绿背景）
 */
function highlightInput(input) {
  input.style.outline = '2px solid #34c759'
  input.style.backgroundColor = '#f0fff4'

  // 3 秒后恢复原样
  setTimeout(() => {
    input.style.outline = ''
    input.style.backgroundColor = ''
  }, 3000)
}
