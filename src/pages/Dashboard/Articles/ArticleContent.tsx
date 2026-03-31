import React, { useEffect, useState } from 'react'
import { setBlogMd } from 'store/currentBlog'
import { useParams, useNavigate } from 'react-router-dom'
import action from 'request/action'
import DeepseekChat from 'components/DeepseekChat'
import { useDispatch, useSelector } from 'react-redux'
import useWindowSize from 'hooks/useWindowSize'
import { Grid, Paper, CircularProgress, Alert, useTheme } from '@mui/material'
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
  const divRef = React.useRef<any>(null)
  const size = useWindowSize()
  const [isScrollbarVisible, setIsScrollbarVisible] = useState(false)
  const params = useParams()
  const navigate = useNavigate()
  const articleName = params.articleName

  const [currentBlog, setCurrentBlog] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const dispatch = useDispatch()
  const parentTheme = useTheme()
  const isDarkMode = parentTheme.palette.mode === 'dark'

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

  useEffect(() => {
    const checkScrollbar = () => {
      if (divRef.current) {
        setIsScrollbarVisible(divRef.current.scrollHeight > divRef.current.clientHeight)
      }
    }

    checkScrollbar()

    const resizeObserver = new ResizeObserver(checkScrollbar)
    if (divRef.current) {
      resizeObserver.observe(divRef.current)
    }

    return () => {
      if (divRef.current) {
        resizeObserver.unobserve(divRef.current)
      }
    }
  }, [currentBlog])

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

  // 加载状态
  if (loading) {
    return (
      <Grid container spacing={2}>
        <Grid item xs>
          <Paper
            elevation={4}
            style={{
              height: (size?.height || 0) - 40,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              background: 'transparent',
              backdropFilter: 'blur(20px)',
            }}
          >
            <CircularProgress />
          </Paper>
        </Grid>
      </Grid>
    )
  }

  // 错误状态
  if (error) {
    return (
      <Grid container spacing={2}>
        <Grid item xs>
          <Paper
            elevation={4}
            style={{
              height: (size?.height || 0) - 40,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              background: 'transparent',
              backdropFilter: 'blur(20px)',
              padding: 20,
            }}
          >
            <Alert
              severity="error"
              action={<button onClick={() => navigate('/articles')}>返回列表</button>}
            >
              {error}
            </Alert>
          </Paper>
        </Grid>
      </Grid>
    )
  }

  // 空数据状态
  if (!currentBlog) {
    return (
      <Grid container spacing={2}>
        <Grid item xs>
          <Paper
            elevation={4}
            style={{
              height: (size?.height || 0) - 40,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              background: 'transparent',
              backdropFilter: 'blur(20px)',
            }}
          >
            <Alert severity="warning">文章不存在</Alert>
          </Paper>
        </Grid>
      </Grid>
    )
  }

  console.log('currentBlog', currentBlog)

  return (
    <Grid container spacing={2}>
      <Grid
        item
        xs
        style={{
          overflow: 'hidden',
          paddingRight: size.width > 600 ? 0 : 10,
          backdropFilter: 'blur(20px)',
        }}
      >
        <Paper
          ref={divRef}
          elevation={4}
          className="gradient-scrollbar"
          style={{
            overflowY: 'auto',
            marginRight: isScrollbarVisible ? '-15px' : 0,
            background: 'transparent',
          }}
        >
          {currentBlog.name === 'deepseek测试' ? (
            <DeepseekChat />
          ) : (
            <div
              className="markdown-body"
              style={{
                padding: 20,
                minHeight: 150,
                background: 'transparent',
                color: isDarkMode ? '#c9d1d9' : '#24292f',
              }}
              lang="latex"
              dangerouslySetInnerHTML={{ __html: markdownIt.render(normalizeKatexDelimiters(currentBlog.content || '')) }}
            ></div>
          )}
        </Paper>
      </Grid>
    </Grid>
  )
}
