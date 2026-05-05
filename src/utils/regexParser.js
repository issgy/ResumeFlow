/**
 * regexParser.js
 * 基于正则表达式从简历文本中提取结构化信息，无需 AI，免费且即时
 */

const CITY_LIST = [
  '北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '南京', '西安',
  '苏州', '天津', '重庆', '长沙', '郑州', '青岛', '宁波', '厦门', '合肥',
  '东莞', '佛山', '无锡', '大连', '沈阳', '哈尔滨', '济南', '福州', '昆明',
]

const DEGREE_LIST = ['博士研究生', '博士', '硕士研究生', '硕士', '本科', '大专', '专科', '高中']

export function parseResumeWithRegex(text) {
  return {
    name:           extractName(text),
    phone:          extractPhone(text),
    email:          extractEmail(text),
    city:           extractCity(text),
    birthday:       extractBirthday(text),
    gender:         extractGender(text),
    school:         extractSchool(text),
    major:          extractMajor(text),
    degree:         extractDegree(text),
    graduationYear: extractGraduationYear(text),
    company:        extractCompany(text),
    position:       extractPosition(text),
    workStart:      extractWorkStart(text),
    workEnd:        extractWorkEnd(text),
    skills:         extractSkills(text),
    selfIntro:      extractSelfIntro(text),
  }
}

function extractPhone(text) {
  const m = text.match(/1[3-9]\d{9}/)
  return m ? m[0] : ''
}

function extractEmail(text) {
  const m = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/)
  return m ? m[0].toLowerCase() : ''
}

function extractName(text) {
  // 优先匹配"姓名："后的内容
  const m = text.match(/姓名\s*[：:·]\s*([^\s\n，,]{2,5})/)
  if (m) return m[1]
  // 尝试第一行纯汉字（2-5字，通常是姓名）
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean)
  if (lines[0] && /^[一-龥]{2,5}$/.test(lines[0])) return lines[0]
  return ''
}

function extractCity(text) {
  for (const city of CITY_LIST) {
    if (text.includes(city)) return city
  }
  return ''
}

function extractBirthday(text) {
  let m = text.match(/(?:出生年月|出生日期|生日)\s*[：:·]?\s*(\d{4}[-./年]\d{1,2})/)
  if (m) return m[1].replace('年', '-').replace('月', '')
  m = text.match(/(\d{4})年(\d{1,2})月(?:出生|生)/)
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}`
  return ''
}

function extractGender(text) {
  if (/性别\s*[：:·]?\s*男|[^她]\b男\b/.test(text)) return '男'
  if (/性别\s*[：:·]?\s*女|[^他]\b女\b/.test(text)) return '女'
  return ''
}

function extractDegree(text) {
  for (const d of DEGREE_LIST) {
    if (text.includes(d)) return d.replace('研究生', '')
  }
  return ''
}

function extractGraduationYear(text) {
  const m = text.match(/(\d{4})\s*年?\s*(?:毕业|届)/)
  return m ? m[1] : ''
}

function extractSchool(text) {
  const m = text.match(/([一-龥]{2,12}(?:大学|学院|职业技术学院))/)
  return m ? m[1] : ''
}

function extractMajor(text) {
  const m = text.match(/专业\s*[：:·]?\s*([^\s\n，,]{2,15})/)
  return m ? m[1] : ''
}

function extractCompany(text) {
  const m = text.match(/([一-龥a-zA-Z\d]{2,20}(?:公司|集团|科技|网络|互联网|有限责任|股份有限|信息技术))/)
  return m ? m[1] : ''
}

function extractPosition(text) {
  const m = text.match(/(?:职位|岗位|职称|担任)\s*[：:·]?\s*([^\s\n，,]{2,15})/)
  return m ? m[1] : ''
}

function extractWorkStart(text) {
  const m = text.match(/(\d{4}[-./年]\d{1,2})\s*[-—~至]/)
  if (!m) return ''
  return m[1].replace('年', '-').replace('月', '')
}

function extractWorkEnd(text) {
  const m = text.match(/\d{4}[-./年]\d{1,2}\s*[-—~至]\s*(\d{4}[-./年]\d{1,2}|至今|现在)/)
  if (!m) return ''
  const val = m[1]
  if (val === '至今' || val === '现在') return '至今'
  return val.replace('年', '-').replace('月', '')
}

function extractSkills(text) {
  const m = text.match(/(?:技能|技术栈|专业技能|掌握|熟悉)\s*[：:·]?\s*([^\n]{5,150})/)
  return m ? m[1].trim() : ''
}

function extractSelfIntro(text) {
  const m = text.match(/(?:自我评价|个人简介|自我介绍|个人总结)\s*[：:·\n]\s*([^【\n]{20,300})/)
  return m ? m[1].trim() : ''
}
