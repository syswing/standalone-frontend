import React, { useEffect, useState, useMemo, useCallback } from 'react'
import {
  Box,
  Card,
  CardActionArea,
  CardActions,
  CardContent,
  CardMedia,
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
import FavoriteIcon from '@mui/icons-material/Favorite'
import action from '../../../request/action'
import { useDispatch, useSelector } from 'react-redux'
import { setBlogList } from '../../../store/blogList'
import Masonry from '@mui/lab/Masonry'
import UpArticle from './UpArticle'
import { useNavigate, useOutlet, Outlet } from 'react-router-dom'
import dayjs from 'dayjs'
import { styled } from '@mui/material/styles'
import useWindowSize from 'hooks/useWindowSize'
import VisitArticle from './VisitArticle'
import CommentArticle from './CommentArticle'
import CommentList from './CommentList'
import { debounce } from 'lodash'

const bgs = [
  require('images/bgs/test1.jpg'),
  require('images/bgs/th.jpeg'),
  require('images/bgs/th2.jpeg'),
]

const StyledCard = styled(Card)(({ theme }) => ({
  backgroundColor: 'transparent',
  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  '&:hover': {
    transform: 'scale(1.02)',
    boxShadow: theme.shadows[12],
  },
}))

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
  const { width } = useWindowSize()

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
        blog.name?.toLowerCase().includes(lowerSearch)
      )
    }

    if (selectedTags.length > 0) {
      list = list.filter((blog: any) => {
        if (!blog.tag) return false
        const blogTags = Array.isArray(blog.tag) ? blog.tag : [blog.tag]
        return selectedTags.some((t) => blogTags.includes(t))
      })
    }

    return list
  }, [blogList, searchText, selectedTags])

  const blogBgMap = useMemo(() => {
    const map = new Map<string, string>()
    const getRandomBg = () => {
      const randomIndex = Math.floor(Math.random() * bgs.length)
      return bgs[randomIndex]
    }
    blogList.forEach((blog: any) => {
      const key = blog.id ?? blog.name
      if (key) map.set(key, getRandomBg())
    })
    return map
  }, [blogList])

  const getBlogImage = (blog: any) => {
    if (blog.main_pic_id) {
      return `/api/picture/getPicById?id=${blog.main_pic_id}`
    } else if (blog.tables) {
      const picId = blog.tables?.[2]?.rows?.[2]
      if (picId) {
        return `/api/picture/getPicById?id=${picId}`
      }
    }
    const key = blog.id ?? blog.name
    return blogBgMap.get(key) ?? bgs[0]
  }

  const getBlogDescription = (blog: any) => {
    if (blog.desc) return blog.desc
    if (blog.description) return blog.description
    if (blog.content) return blog.content.substring(0, 100) + '...'
    return ''
  }

  // Responsive masonry columns
  const masonryColumns = useMemo(() => {
    if (!width) return 3
    if (width < 600) return 1
    if (width < 960) return 2
    if (width < 1280) return 3
    return 4
  }, [width])

  // Skeleton cards for loading state
  const renderSkeletons = () => (
    <Masonry
      columns={masonryColumns}
      spacing={2}
    >
      {Array.from({ length: masonryColumns * 2 }).map((_, index) => (
        <Card
          key={`skeleton-${index}`}
          sx={{ backgroundColor: 'transparent' }}
        >
          <Skeleton
            variant="rectangular"
            height={140}
            sx={{ borderRadius: 1 }}
          />
          <CardContent>
            <Skeleton
              variant="text"
              width="80%"
              height={28}
            />
            <Skeleton
              variant="text"
              width="100%"
              height={20}
            />
            <Skeleton
              variant="text"
              width="60%"
              height={20}
            />
          </CardContent>
        </Card>
      ))}
    </Masonry>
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
                  color: isDark ? 'white' : 'inherit',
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
                  color: isDark ? 'white' : undefined,
                  opacity: isDark ? 0.5 : undefined,
                },
                '& .MuiInputAdornment-root': {
                  color: isDark ? 'white' : undefined,
                  opacity: isDark ? 0.7 : undefined,
                },
              }}
            />
          </Box>

          {/* Tag Filter */}
          {tags.length > 0 && (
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
              {tags.map((tag: any) => {
                const tagName = tag.name || tag.tag || tag
                const isSelected = selectedTags.includes(tagName)
                return (
                  <TagChip
                    key={tagName}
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

          {/* Article Grid */}
          {!isLoading && filteredArticles.length > 0 && (
            <Masonry
              columns={masonryColumns}
              spacing={2}
            >
              {Array.from(filteredArticles).map((blog: any, index) => (
                <StyledCard key={blog.id ?? blog.name ?? index}>
                  <CardActionArea
                    onClick={() => {
                      navigate(`/articles/${blog.name}`)
                    }}
                  >
                    <CardMedia
                      component="img"
                      sx={{ height: 160, objectFit: 'cover' }}
                      image={getBlogImage(blog)}
                      alt={blog.name}
                    />
                    <CardContent sx={{ pb: 0 }}>
                      <Typography
                        gutterBottom
                        variant="h6"
                        component="div"
                        sx={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {blog.name}
                      </Typography>
                      {getBlogDescription(blog) && (
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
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
                    </CardContent>
                  </CardActionArea>

                  <CardActions sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                    {blog.tag && (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {(Array.isArray(blog.tag) ? blog.tag : [blog.tag]).map(
                          (t: string) => (
                            <Chip
                              key={t}
                              label={t}
                              size="small"
                              variant="outlined"
                              sx={{ height: 20, fontSize: 11 }}
                            />
                          )
                        )}
                      </Box>
                    )}
                  </CardActions>

                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      px: 1,
                      pb: 1,
                      gap: 0.5,
                    }}
                  >
                    {blog.create_time && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ flex: 1 }}
                      >
                        {dayjs(blog.create_time).format('YYYY-MM-DD')}
                      </Typography>
                    )}
                    {blog.visit && (
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.25,
                        }}
                      >
                        <VisibilityIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="caption" color="text.secondary">
                          {blog.visit}
                        </Typography>
                      </Box>
                    )}
                    <UpArticle
                      up={blog.up ?? blog.zan}
                      id={blog.id}
                    />
                  </Box>
                </StyledCard>
              ))}
            </Masonry>
          )}
        </Box>
      )}
    </>
  )
}

export default Articles
