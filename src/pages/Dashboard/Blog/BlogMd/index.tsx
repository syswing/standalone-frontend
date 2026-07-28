import { useDispatch, useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'
import React, { useEffect } from 'react'
import action from '../../../../request/action'
import { setBlogMd } from '../../../../store/currentBlog'
import { Paper, useTheme } from '@mui/material'



const BlogMd = () => {
  const location = useLocation() as any
  const dispatch = useDispatch()
  const path = location?.state?.path
  const currentBlog = useSelector((state: any) => state.currentBlogReducer.currentBlog)
  const parentTheme = useTheme()
  const isDarkMode = parentTheme.palette.mode === 'dark'

  useEffect(() => {
    const fetchBlogMd = async (path) => {
      const result = await action({
        path: '/adventure/read',
        params: {
          filePath: path,
        },
      })
      dispatch(setBlogMd(result.data))
    }
    if (path) {
      fetchBlogMd(path)
    }
  }, [path])

  // 动态加载对应的 CSS
  useEffect(() => {
    // 移除之前的样式
    const existingStyle = document.getElementById('markdown-theme-style')
    if (existingStyle) {
      existingStyle.remove()
    }

    // 创建新的 style 标签
    const link = document.createElement('link')
    link.id = 'markdown-theme-style'
    link.rel = 'stylesheet'
    link.href = isDarkMode
      ? require('github-markdown-css/github-markdown-dark.css')
      : require('github-markdown-css/github-markdown-light.css')

    document.head.appendChild(link)

    // 清理函数
    return () => {
      const styleToRemove = document.getElementById('markdown-theme-style')
      if (styleToRemove) {
        styleToRemove.remove()
      }
    }
  }, [isDarkMode])

  // console.log('currentBlog',currentBlog?.content)

  // const html = markdownIt.render(currentBlog?.content || '')

  console.log('Rendered HTML:', currentBlog?.dom)

  return (
    <Paper
      elevation={4}
      sx={{
        backgroundColor: 'transparent',
      }}
    >
      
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
          padding: 20,
          marginBottom: 20,
          backgroundColor: 'transparent',
          color: isDarkMode ? '#c9d1d9' : '#24292f',
        }}
        dangerouslySetInnerHTML={{ __html: currentBlog.dom }}
      ></div>
    </Paper>
  )
}

export default BlogMd