import React from 'react'

export default function FillButton({ onClick, status }) {
  const label = status === 'success' ? '✓ 填写成功'
              : status === 'error'   ? '✗ 填写失败，请手动检查'
              : '一键自动填写'

  return (
    <button
      className={`fill-btn ${status ? `fill-btn--${status}` : ''}`}
      onClick={onClick}
      disabled={!!status}
    >
      {label}
    </button>
  )
}
