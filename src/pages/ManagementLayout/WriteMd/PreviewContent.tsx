import React, { useEffect } from 'react'
import MarkdownIt from 'markdown-it'
import { useTheme } from '@mui/material'
// import mk from 'markdown-it-katex'
// import 'katex/dist/katex.min.css'
import { katex } from "@mdit/plugin-katex";
const markdownIt = new MarkdownIt()

markdownIt.use(katex,{
  output:'mathml'
})

export default ({ mdContent }) => {
  const parentTheme = useTheme()
  const isDarkMode = parentTheme.palette.mode === 'dark'

  useEffect(() => {
    const existingStyle = document.getElementById('markdown-theme-style')
    if (existingStyle) {
      existingStyle.remove()
    }

    const link = document.createElement('link')
    link.id = 'markdown-theme-style'
    link.rel = 'stylesheet'
    link.href = isDarkMode
      ? require('github-markdown-css/github-markdown-dark.css')
      : require('github-markdown-css/github-markdown-light.css')

    document.head.appendChild(link)

    // 添加 KaTeX vlist 修复样式
    // const katexFixStyle = document.createElement('style')
    // katexFixStyle.id = 'katex-vlist-fix'
    // katexFixStyle.textContent = `
    //   .katex .vlist > span {
    //     display: block;
    //     height: 6px;
    //     position: relative;
    //   }
    // `
    // document.head.appendChild(katexFixStyle)

    return () => {
      const styleToRemove = document.getElementById('markdown-theme-style')
      if (styleToRemove) {
        styleToRemove.remove()
      }
      const katexStyleToRemove = document.getElementById('katex-vlist-fix')
      if (katexStyleToRemove) {
        katexStyleToRemove.remove()
      }
    }
  }, [isDarkMode])

  const html = markdownIt.render(mdContent)

  return (
    <div
      className="markdown-body"
      style={{
        backgroundColor: 'transparent',
        color: isDarkMode ? '#c9d1d9' : '#24292f',
        padding: '16px',
        borderRadius: '8px',
      }}
      dangerouslySetInnerHTML={{
        __html: html,
      }}
    />
    
  )
}