import React, { useEffect, useState, useMemo } from 'react'
import {
  Box,
  Button,
  Card,
  Chip,
  InputAdornment,
  Skeleton,
  TextField,
  Typography,
  useTheme,
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import action from '../../../request/action'
import dayjs from 'dayjs'
import { styled } from '@mui/material/styles'
import { debounce } from 'lodash'
import { useNavigate } from 'react-router-dom'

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

const MovieCard = styled(Card)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(0.5),
  padding: theme.spacing(1.5, 2),
  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  '&:hover': {
    transform: 'translateX(4px)',
    boxShadow: theme.shadows[4],
  },
}))

export default function MovieList() {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const navigate = useNavigate()

  const [movies, setMovies] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchText, setSearchText] = useState('')
  const [selectedDirs, setSelectedDirs] = useState<string[]>([])

  useEffect(() => {
    const fetchMovies = async () => {
      setIsLoading(true)
      try {
        const result = await action({ path: '/Remote/movies' })
        if (result?.data && Array.isArray(result.data)) {
          setMovies(result.data)
        } else {
          setMovies([])
        }
      } catch (e) {
        console.error('获取电影列表失败:', e)
        setMovies([])
      } finally {
        setIsLoading(false)
      }
    }
    fetchMovies()
  }, [])

  // Debounced search
  const debouncedSearch = useMemo(
    () => debounce((value: string) => setSearchText(value), 300),
    []
  )

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    debouncedSearch(e.target.value)
  }

  const handleDirToggle = (dir: string) => {
    setSelectedDirs((prev) =>
      prev.includes(dir) ? prev.filter((d) => d !== dir) : [...prev, dir]
    )
  }

  // 去重后的目录列表，用于筛选 chips
  const directories = useMemo(() => {
    const set = new Set<string>()
    movies.forEach((m: any) => {
      if (m.directory) set.add(m.directory)
    })
    return Array.from(set)
  }, [movies])

  // 按 name 模糊匹配 + directory 选中值筛选
  const filteredMovies = useMemo(() => {
    let list = movies

    if (searchText.trim()) {
      const lowerSearch = searchText.toLowerCase()
      list = list.filter((m: any) => m.name?.toLowerCase().includes(lowerSearch))
    }

    if (selectedDirs.length > 0) {
      list = list.filter((m: any) => selectedDirs.includes(m.directory))
    }

    return list
  }, [movies, searchText, selectedDirs])

  const formatTime = (date: any) => {
    const d = dayjs(date)
    return d.isValid() ? d.format('YYYY-MM-DD HH:mm') : ''
  }

  const renderSkeletons = () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index} sx={{ p: 2 }}>
          <Skeleton variant="text" width="60%" height={28} />
          <Skeleton variant="text" width="40%" height={20} />
        </Card>
      ))}
    </Box>
  )

  return (
    <Box sx={{ px: { xs: 1, sm: 2 } }}>
      {/* Search Bar */}
      <Box sx={{ mb: 2, mt: 1 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="搜索电影..."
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

      {/* Directory Filter - 渲染同 articles tags */}
      {directories.length > 0 && (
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
          {directories.map((dir) => {
            const isSelected = selectedDirs.includes(dir)
            return (
              <TagChip
                key={dir}
                label={dir}
                selected={isSelected}
                variant={isSelected ? 'filled' : 'outlined'}
                onClick={() => handleDirToggle(dir)}
                size="small"
              />
            )
          })}
        </Box>
      )}

      {/* Loading State */}
      {isLoading && renderSkeletons()}

      {/* Empty State */}
      {!isLoading && filteredMovies.length === 0 && (
        <Box
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          minHeight="30vh"
          gap={1}
        >
          <Typography variant="h6" color="text.secondary">
            {searchText || selectedDirs.length > 0 ? '没有找到相关电影' : '暂无电影'}
          </Typography>
          {(searchText || selectedDirs.length > 0) && (
            <Button
              size="small"
              onClick={() => {
                setSearchText('')
                setSelectedDirs([])
              }}
            >
              清除筛选
            </Button>
          )}
        </Box>
      )}

      {/* Movie List */}
      {!isLoading && filteredMovies.length > 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 4 }}>
          {filteredMovies.map((movie: any) => (
            <MovieCard
              key={movie.path || movie.name}
              onClick={() => navigate('/movie/play', { state: { movie } })}
              sx={{ cursor: 'pointer' }}
            >
              <Typography
                variant="body1"
                fontWeight={600}
                noWrap
                sx={{ color: 'text.primary' }}
              >
                {movie.name}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {movie.size}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {formatTime(movie.modifyTime)}
                </Typography>
                {movie.directory && (
                  <Chip label={movie.directory} size="small" variant="outlined" />
                )}
              </Box>
            </MovieCard>
          ))}
        </Box>
      )}
    </Box>
  )
}
