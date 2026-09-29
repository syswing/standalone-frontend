import React, { useEffect, useState, useRef, useMemo } from 'react'
import { setBlogMd } from 'store/currentBlog'
import { useParams, useNavigate } from 'react-router-dom'
import action from 'request/action'
import DeepseekChat from 'components/DeepseekChat'
import ImageViewer from 'components/ImageViewer'
import ArticleCoverBanner from './ArticleCoverBanner'
import { resolveBlogCover, getBlogDate, formatBlogDate } from '../../../utils/blog'
import { useDispatch, useSelector } from 'react-redux'
import useWindowSize from 'hooks/useWindowSize'
import { Paper, CircularProgress, Alert, useTheme } from '@mui/material'
import MarkdownIt from 'markdown-it'
import mk from 'markdown-it-katex'

const markdownIt = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true
})
markdownIt.use(mk, {"throwOnError" : false, "errorColor" : " #cc0000"});

const normalizeKatexDelimiters = (content: string) => {
  return content.replace(/\\\[([\s\S]+?)\\\]/g, (_, formula) => `$$${formula}$$`).replace(/\\\(([\s\S]+?)\\\)/g, (_, formula) => `$${formula}$`)
}


export default () => {
  const size = useWindowSize()
  const params = useParams()
  const navigate = useNavigate()
  const articleName = params.articleName

  const [currentBlog, setCurrentBlog] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [viewerSrc, setViewerSrc] = useState<string | null>(null)
  const dispatch = useDispatch()
  const parentTheme = useTheme()
  const isDarkMode = parentTheme.palette.mode === 'dark'

  // 解析一次即可：兜底分支带 Math.random()，不 memo 会每次 re-render 都换图
  const coverUrl = useMemo(
    () => (currentBlog ? resolveBlogCover(currentBlog) : ''),
    [currentBlog],
  )

  const visitMd = React.useCallback(async () => {
    if (!articleName) {
      setError('文章名称不存在')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      const result = await action({
        path: '/adventure/visitMd',
        params: {
          articleName: articleName,
        },
      })

      if (result?.data) {
        setCurrentBlog(result.data)
        dispatch(setBlogMd(result.data))
      } else {
        setError('文章内容加载失败')
      }
    } catch (err) {
      console.error('Failed to load article:', err)
      setError('加载文章时出错，请稍后重试')
    } finally {
      setLoading(false)
    }
  }, [articleName])

  useEffect(() => {
    visitMd()
    return () => {
      dispatch(setBlogMd({ currentBlog: '' }))
    }
  }, [visitMd])

  // 动态加载对应的 CSS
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

  // 图片点击查看
  useEffect(() => {
    const container = contentRef.current
    if (!container) return
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.tagName === 'IMG') {
        const img = target as HTMLImageElement
        setViewerSrc(img.src)
        e.preventDefault()
      }
    }
    container.addEventListener('click', handleClick)
    return () => container.removeEventListener('click', handleClick)
  }, [currentBlog])

  // 加载状态
  if (loading) {
    return (
      <Paper
        elevation={4}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 200,
          background: 'transparent',
          backdropFilter: 'blur(20px)',
        }}
      >
        <CircularProgress />
      </Paper>
    )
  }

  // 错误状态
  if (error) {
    return (
      <Paper
        elevation={4}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 200,
          background: 'transparent',
          backdropFilter: 'blur(20px)',
          p: 2.5,
        }}
      >
        <Alert
          severity="error"
          action={<button onClick={() => navigate('/articles')}>返回列表</button>}
          sx={{ width: '100%' }}
        >
          {error}
        </Alert>
      </Paper>
    )
  }

  // 空数据状态
  if (!currentBlog) {
    return (
      <Paper
        elevation={4}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 200,
          background: 'transparent',
          backdropFilter: 'blur(20px)',
        }}
      >
        <Alert severity="warning">文章不存在</Alert>
      </Paper>
    )
  }

  console.log('currentBlog', currentBlog)

  return (
    <>
      <ArticleCoverBanner
        title={currentBlog.name}
        coverUrl={coverUrl}
        date={formatBlogDate(getBlogDate(currentBlog))}
        visit={currentBlog.visit}
      />
      <Paper
      elevation={4}
      sx={{
        background: 'transparent',
        backdropFilter: 'blur(20px)',
        overflow: 'hidden',
      }}
    >
      {currentBlog.name === 'deepseek测试' ? (
        <DeepseekChat />
      ) : (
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
            ref={contentRef}
            className="markdown-body"
            style={{
              padding: size.width > 600 ? 24 : 16,
              minHeight: 150,
              background: 'transparent',
              color: isDarkMode ? '#c9d1d9' : '#24292f',
            }}
            lang="latex"
            dangerouslySetInnerHTML={{ __html: markdownIt.render(normalizeKatexDelimiters(currentBlog.content || '')) }}
          ></div>
        </>
      )}
    </Paper>
      {viewerSrc && <ImageViewer src={viewerSrc} alt="" onClose={() => setViewerSrc(null)} />}
    </>
  )
}
