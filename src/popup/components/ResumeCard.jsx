import React from 'react'

// 把简历数据分组展示
const SECTIONS = [
  { key: 'basic',     label: '基本信息', fields: ['name', 'phone', 'email', 'city'] },
  { key: 'education', label: '最近教育', fields: ['school', 'major', 'degree', 'graduationYear'] },
  { key: 'work',      label: '最近工作', fields: ['company', 'position', 'workStart', 'workEnd'] },
]

const FIELD_LABELS = {
  name: '姓名', phone: '手机', email: '邮箱', city: '城市',
  school: '学校', major: '专业', degree: '学历', graduationYear: '毕业年份',
  company: '公司', position: '岗位', workStart: '开始时间', workEnd: '结束时间',
}

export default function ResumeCard({ data }) {
  return (
    <div className="resume-card">
      {SECTIONS.map(section => (
        <div key={section.key} className="card-section">
          <div className="section-label">{section.label}</div>
          {section.fields.map(field => {
            const val = data[field] || data[section.key]?.[field]
            if (!val) return null
            return (
              <div key={field} className="field-row">
                <span className="field-key">{FIELD_LABELS[field]}</span>
                <span className="field-val">{val}</span>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
