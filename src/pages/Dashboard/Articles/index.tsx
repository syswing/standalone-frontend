import React, { useEffect, useState, useMemo, useCallback } from 'react'
import {
  Box,
  Card,
  Chip,
  TextField,
  Typography,
  Skeleton,
  Button,
  InputAdornment,
  useTheme,
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import RefreshIcon from '@mui/icons-material/Refresh'
import VisibilityIcon from '@mui/icons-material/Visibility'
import LockIcon from '@mui/icons-material/Lock'
import action from '../../../request/action'
import { useDispatch, useSelector } from 'react-redux'
import { setBlogList } from '../../../store/blogList'
import { useNavigate, useOutlet, Outlet } from 'react-router-dom'
import { resolveBlogCover, getBlogDate, formatBlogDate, getBlogTime } from '../../../utils/blog'
import { styled } from '@mui/material/styles'
import CommentList from './CommentList'
import { debounce } from 'lodash'
import LazyBackground from 'components/LazyBackground'
import { getBlogTitle, isLockedBlog } from './articleDisplay'

const bgs = [
  require('images/bgs/test1.jpg'),
  require('images/bgs/th.jpeg'),
  require('images/bgs/th2.jpeg'),
]

const PRELOAD_COUNT = 6

const StyledCard = styled(Card)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: 'transparent',
  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  '&:hover': {
    transform: 'translateX(4px)',
    boxShadow: theme.shadows[8],
  },
  [theme.breakpoints.up('sm')]: {
    flexDirection: 'row',
  },
}))

const StyledCardContent = styled(Box)({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  padding: 16,
  minWidth: 0,
})

const TagChip = styled(Chip)<{ selected?: boolean }>(({ theme, selected }) => ({
  margin: theme.spacing(0.5),
  transition: 'all 0.2s ease',
  ...(selected && {
    background: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
    '&:hover': {
      background: theme.palette.primary.dark,
    },
  }),
}))

const Articles = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const outlet = useOutlet()

  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  const blogList = useSelector((state: any) => state.blogListReducer.blogList)
  const tags = useSelector((state: any) => state.tagsReducer.tags)

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchText, setSearchText] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [showCommentsMap, setShowCommentsMap] = useState<{ [key: string]: boolean }>({})

  const toggleComments = (id: string) => {
    setShowCommentsMap((prev) => ({
      ...prev,
      [id]: !prev[id],
    }))
  }

  const fetchArticleList = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const result = await action({
        path: '/adventure/list',
      })
      const result2 = await action({
        path: '/MD/mdList',
      })

      dispatch(setBlogList([...result.data, ...result2.data]))
    } catch (e: any) {
      setError(e?.message || '获取文章列表失败')
    } finally {
      setIsLoading(false)
    }
  }, [dispatch])

  useEffect(() => {
    fetchArticleList()
  }, [fetchArticleList])

  // Debounced search
  const debouncedSearch = useMemo(
    () => debounce((value: string) => setSearchText(value), 300),
    []
  )

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    debouncedSearch(e.target.value)
  }

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }

  // Filter articles by search text and tags
  const filteredArticles = useMemo(() => {
    let list = blogList

    if (searchText.trim()) {
      const lowerSearch = searchText.toLowerCase()
      list = list.filter((blog: any) =>
        getBlogTitle(blog).toLowerCase().includes(lowerSearch)
      )
    }

    if (selectedTags.length > 0) {
      console.log(list)
      const selectedTagIds = Object.values(tags)
        .filter((t: any) => selectedTags.includes(t.ch) || selectedTags.includes(t.en))
        .map((t: any) => String(t.id))

      list = list.filter((blog: any) => {
        if (!blog.tag) return false
        const blogTags = String(blog.tag).split(',').filter(Boolean)
        return selectedTagIds.some((id) => blogTags.includes(id))
      })
    }

    return [...list].sort((a, b) => getBlogTime(b) - getBlogTime(a))
  }, [blogList, searchText, selectedTags])

  // 每篇文章的稳定图片 URL，按 blogList 缓存一次；列表重拉时才重新随机 fallback 图
  const blogImgMap = useMemo(() => {
    const map = new Map<string, string>()
    blogList.forEach((blog: any) => {
      const key = blog.id ?? blog.name
      if (key == null) return
      map.set(key, resolveBlogCover(blog))
    })
    return map
  }, [blogList])

  const getBlogImage = useCallback((blog: any) => {
    const key = blog.id ?? blog.name
    return blogImgMap.get(key) ?? bgs[0]
  }, [blogImgMap])

  // 列表变化时预加载前几张，首屏与第一屏滚动区域立即显示；懒加载组件随后命中浏览器缓存
  const preloadTopImages = useCallback(() => {
    if (isLoading) return
    filteredArticles.slice(0, PRELOAD_COUNT).forEach((blog: any) => {
      if (isLockedBlog(blog)) return
      const url = getBlogImage(blog)
      if (!url) return
      const img = new Image()
      img.src = url
    })
  }, [filteredArticles, getBlogImage, isLoading])

  useEffect(() => {
    preloadTopImages()
  }, [preloadTopImages])

  const getBlogDescription = (blog: any) => {
    if (blog.desc) return blog.desc
    if (blog.description) return blog.description
    if (blog.content) return blog.content.substring(0, 100) + '...'
    return ''
  }

  // Skeleton cards for loading state
  const renderSkeletons = () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {Array.from({ length: 4 }).map((_, index) => (
        <Card
          key={`skeleton-${index}`}
          sx={{ display: 'flex', flexDirection: 'row', backgroundColor: 'transparent' }}
        >
          <Skeleton
            variant="rectangular"
            sx={{ width: 240, minWidth: 240, height: 180, borderRadius: 1 }}
          />
          <Box sx={{ flex: 1, p: 2 }}>
            <Skeleton variant="text" width="60%" height={28} />
            <Skeleton variant="text" width="100%" height={20} sx={{ mt: 1 }} />
            <Skeleton variant="text" width="80%" height={20} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
              <Skeleton variant="text" width={100} height={20} />
              <Skeleton variant="text" width={60} height={20} />
            </Box>
          </Box>
        </Card>
      ))}
    </Box>
  )

  // Error state
  if (error && !isLoading) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        minHeight="40vh"
        gap={2}
      >
        <Typography
          variant="h6"
          color="error"
        >
          {error}
        </Typography>
        <Button
          variant="contained"
          startIcon={<RefreshIcon />}
          onClick={fetchArticleList}
        >
          重试
        </Button>
      </Box>
    )
  }

  return (
    <>
      {outlet ? (
        <Outlet />
      ) : (
        <Box sx={{ px: { xs: 1, sm: 2 } }}>
          {/* Search Bar */}
          <Box sx={{ mb: 2, mt: 1 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="搜索文章..."
              onChange={handleSearchChange}
              variant="outlined"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '24px',
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.6)',
                  backdropFilter: 'blur(10px)',
                  color: isDark ? 'white' : 'rgba(0, 0, 0, 0.87)',
                  '& fieldset': {
                    borderColor: isDark ? 'rgba(255, 255, 255, 0.2)' : undefined,
                  },
                  '&:hover fieldset': {
                    borderColor: isDark ? 'rgba(255, 255, 255, 0.4)' : undefined,
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: isDark ? '#90caf9' : undefined,
                  },
                },
                '& .MuiInputBase-input::placeholder': {
                  color: isDark ? 'white' : 'rgba(0, 0, 0, 0.5)',
                  opacity: isDark ? 0.5 : 1,
                },
                '& .MuiInputAdornment-root': {
                  color: isDark ? 'white' : 'rgba(0, 0, 0, 0.54)',
                  opacity: isDark ? 0.7 : undefined,
                },
              }}
            />
          </Box>

          {/* Tag Filter */}
          {Object.keys(tags).length > 0 && (
            <Box
              sx={{
                mb: 2,
                display: 'flex',
                flexWrap: 'nowrap',
                overflowX: 'auto',
                gap: 0.5,
                pb: 0.5,
                '&::-webkit-scrollbar': { height: 4 },
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: 'rgba(0,0,0,0.2)',
                  borderRadius: 2,
                },
              }}
            >
              {Object.values(tags).map((tag: any) => {
                const tagName = tag.ch || tag.en || tag.name || String(tag)
                const isSelected = selectedTags.includes(tagName)
                return (
                  <TagChip
                    key={tag.id || tagName}
                    label={tagName}
                    selected={isSelected}
                    variant={isSelected ? 'filled' : 'outlined'}
                    onClick={() => handleTagToggle(tagName)}
                    size="small"
                  />
                )
              })}
            </Box>
          )}

          {/* Loading State */}
          {isLoading && renderSkeletons()}

          {/* Empty State */}
          {!isLoading && filteredArticles.length === 0 && (
            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              minHeight="30vh"
              gap={1}
            >
              <Typography
                variant="h6"
                color="text.secondary"
              >
                {searchText || selectedTags.length > 0
                  ? '没有找到相关文章'
                  : '暂无文章'}
              </Typography>
              {(searchText || selectedTags.length > 0) && (
                <Button
                  size="small"
                  onClick={() => {
                    setSearchText('')
                    setSelectedTags([])
                  }}
                >
                  清除筛选
                </Button>
              )}
            </Box>
          )}

          {/* Article List - 一行一条 */}
          {!isLoading && filteredArticles.length > 0 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2,marginBottom: 4 }}>
              {Array.from(filteredArticles).map((blog: any, index) => (
                <StyledCard key={blog.id ?? blog.name ?? index}>
                  {isLockedBlog(blog) ? (
                    <Box
                      onClick={() => navigate(`/articles/${blog.name}`)}
                      sx={{
                        width: '100%',
                        height: 180,
                        flexShrink: 0,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background:
                          'linear-gradient(135deg, #263238 0%, #455a64 55%, #607d8b 100%)',
                        [theme.breakpoints.up('sm')]: {
                          width: 240,
                          minWidth: 240,
                        },
                      }}
                    >
                      <LockIcon sx={{ fontSize: 48, color: 'rgba(255,255,255,0.75)' }} />
                    </Box>
                  ) : (
                    <LazyBackground
                      src={getBlogImage(blog)}
                      onClick={() => navigate(`/articles/${blog.name}`)}
                      sx={{
                        width: '100%',
                        height: 180,
                        flexShrink: 0,
                        cursor: 'pointer',
                        [theme.breakpoints.up('sm')]: {
                          width: 240,
                          minWidth: 240,
                        },
                      }}
                    />
                  )}
                  <StyledCardContent>
                    {/* 标题 */}
                    <Typography
                      variant="h6"
                      component="div"
                      sx={{
                        fontWeight: 600,
                        cursor: 'pointer',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        '&:hover': { color: 'primary.main' },
                      }}
                      onClick={() => navigate(`/articles/${blog.name}`)}
                    >
                      {getBlogTitle(blog)}
                    </Typography>

                    {/* 摘要 */}
                    {!isLockedBlog(blog) && getBlogDescription(blog) && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          mt: 0.5,
                          flex: 1,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                        }}
                      >
                        {getBlogDescription(blog)}
                      </Typography>
                    )}

                    {/* 标签 */}
                    {!isLockedBlog(blog) && blog.tag && (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                        {String(blog.tag)
                          .split(',')
                          .filter(Boolean)
                          .map((tagId: string) => (
                            <Chip
                              key={tagId}
                              label={tags[tagId]?.ch || tagId}
                              size="small"
                              variant="outlined"
                              sx={{ height: 20, fontSize: 11 }}
                            />
                          ))}
                      </Box>
                    )}

                    {/* 日期 + 浏览量 */}
                    {!isLockedBlog(blog) && (
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          mt: 'auto',
                          pt: 1,
                          gap: 2,
                        }}
                      >
                        {formatBlogDate(getBlogDate(blog)) ? (
                          <Typography variant="caption" color="text.secondary">
                            {formatBlogDate(getBlogDate(blog))}
                          </Typography>
                        ) : (
                          <Typography variant="caption" color="text.disabled">
                            日期未知
                          </Typography>
                        )}
                        {blog.visit && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
                            <VisibilityIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Typography variant="caption" color="text.secondary">
                              {blog.visit}
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    )}
                  </StyledCardContent>
                </StyledCard>
              ))}
            </Box>
          )}
        </Box>
      )}
    </>
  )
}

export default Articles
