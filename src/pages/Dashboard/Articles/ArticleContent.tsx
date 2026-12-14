import React, { useEffect, useState, useRef, useMemo } from 'react'
import { setBlogMd } from 'store/currentBlog'
import { useParams, useNavigate } from 'react-router-dom'
import action from 'request/action'
import DeepseekChat from 'components/DeepseekChat'
import ImageViewer from 'components/ImageViewer'
import ArticleCoverBanner from './ArticleCoverBanner'
import LockedNoteGate from './LockedNoteGate'
import ArticleBody from '../../../components/ArticleBody'
import { resolveBlogCover, getBlogDate, formatBlogDate } from '../../../utils/blog'
import { useDispatch } from 'react-redux'
import { Box, CircularProgress, Alert } from '@mui/material'

export default () => {
  const params = useParams()
  const navigate = useNavigate()
  const articleName = params.articleName

  const [currentBlog, setCurrentBlog] = useState<any>(null)
  const [locked, setLocked] = useState(false)
  const [lockedTitle, setLockedTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [viewerSrc, setViewerSrc] = useState<string | null>(null)
  const dispatch = useDispatch()

  // 解析一次即可：兜底分支带 Math.random()，不 memo 会每次 re-render 都换图
  const coverUrl = useMemo(
    () => (currentBlog && !currentBlog.locked ? resolveBlogCover(currentBlog) : ''),
    [currentBlog],
  )

  const visitMd = React.useCallback(async () => {
    setLocked(false)
    setLockedTitle('')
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

      if (result?.data?.locked) {
        setLocked(true)
        setLockedTitle(result.data.title || '这是一个加锁的笔记')
        return
      }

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

  const handleUnlock = React.useCallback(
    async (password: string) => {
      const result = await action({
        path: '/MD/unlockMd',
        params: { name: articleName, password },
      })
      if (!result?.data) throw new Error('解锁失败')
      setCurrentBlog(result.data)
      dispatch(setBlogMd(result.data))
      setLocked(false)
    },
    [articleName]
  )

  useEffect(() => {
    visitMd()
    return () => {
      dispatch(setBlogMd({ currentBlog: '' }))
    }
  }, [visitMd])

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
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 200,
        }}
      >
        <CircularProgress />
      </Box>
    )
  }

  if (locked) {
    return (
      <>
        <ArticleCoverBanner title={lockedTitle} locked date={null} visit={null} />
        <LockedNoteGate title={lockedTitle} onUnlock={handleUnlock} />
      </>
    )
  }

  // 错误状态
  if (error) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 200,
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
      </Box>
    )
  }

  // 空数据状态
  if (!currentBlog) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 200,
        }}
      >
        <Alert severity="warning">文章不存在</Alert>
      </Box>
    )
  }

  return (
    <>
      <ArticleCoverBanner
        title={
          currentBlog.locked
            ? currentBlog.title || lockedTitle
            : currentBlog.name
        }
        coverUrl={coverUrl}
        locked={!!currentBlog.locked}
        date={formatBlogDate(getBlogDate(currentBlog))}
        visit={currentBlog.visit}
      />
      {currentBlog.name === 'deepseek测试' ? (
        <DeepseekChat />
      ) : (
        <Box ref={contentRef}>
          <ArticleBody content={currentBlog.content || ''} />
        </Box>
      )}
      {viewerSrc && <ImageViewer src={viewerSrc} alt="" onClose={() => setViewerSrc(null)} />}
    </>
  )
}
