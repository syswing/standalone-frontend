import React, { useEffect } from 'react'
import MarkdownIt from 'markdown-it'
import { useTheme } from '@mui/material'
import mk from 'markdown-it-katex'

const markdownIt = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true
})
markdownIt.use(mk, {"throwOnError" : false, "errorColor" : " #cc0000"});

const normalizeKatexDelimiters = (content: string) => {
  return content
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, formula) => `$$${formula}$$`)
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, formula) => `$${formula}$`)
}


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

    return () => {
      const styleToRemove = document.getElementById('markdown-theme-style')
      if (styleToRemove) {
        styleToRemove.remove()
      }
    }
  }, [isDarkMode])

  const html = markdownIt.render(normalizeKatexDelimiters(mdContent))

  console.log('Rendered HTML:', html)

  return (
    <>
      {isDarkMode && (
        <style>{`
          .markdown-body pre,
          .markdown-body .highlight pre {
            background-color: #161b22 !important;
            color: #c9d1d9 !important;
          }
          .markdown-body code {
            background-color: #343941 !important;
            color: #c9d1d9 !important;
          }
          .markdown-body pre code {
            background-color: transparent !important;
          }
        `}</style>
      )}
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
      ></div>
    </>
  )
}
