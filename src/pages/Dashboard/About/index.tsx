import React from 'react'
import AvatarImg from '@/images/WechatIMG115.jpeg'
import { useSelector, useDispatch } from 'react-redux'
import Quote from '../../../components/Quote'
import BounceAvatar from '../../../components/BounceAvatar'
import { Card, Box, Typography, Stack, Divider, Chip, IconButton, useMediaQuery, useTheme, type SxProps, type Theme } from '@mui/material'
import { Cake, School, Code, ArrowBackIosNew, ArrowForwardIos } from '@mui/icons-material'
import { setCurrentPic } from 'store/bingPic'

// ChipRoot 给 .MuiChip-icon 单独设了 color，root 的 color 只被 label 继承，所以 icon 要显式覆盖
const chipSx: SxProps<Theme> = {
  color: '#fff',
  '& .MuiChip-icon': { color: '#fff' },
}

const About = ({ bingPic }) => {
  const currentPic = useSelector((state: any) => state.bingPicSliceReducer.current)
  const parentTheme = useTheme()
  const isDarkMode = parentTheme.palette.mode === 'dark'
  const dispatch = useDispatch()
  const isMobile = useMediaQuery(parentTheme.breakpoints.down('sm'))
  return (
    <div className="w-full">
      <Card
        className="w-full"
        sx={{
          background: 'transparent',
          p: isMobile ? 2 : '40px',
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',color:'#fff' }}>
          <BounceAvatar
            className="mb-4"
            sx={{ width: 88, height: 88 }}
            alt="syswing"
            src={AvatarImg}
          />
          <Typography
            variant="h5"
            component="h1"
            sx={{ fontWeight: 'bold' }}
          >
            Syswing
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 1, mb: 2, color: '#fff' }}
          >
            来者既是缘~
          </Typography>
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            flexWrap="wrap"
            justifyContent="center"
          >
            <Chip
              icon={<Cake />}
              sx={chipSx}
              label="96年"
              variant="outlined"
              size="small"
            />
            <Chip
              icon={<School />}
              sx={chipSx}
              label="18年毕业于杭电"
              variant="outlined"
              size="small"
            />
            <Chip
              icon={<Code />}
              sx={chipSx}
              label="全栈开发"
              variant="outlined"
              size="small"
            />
          </Stack>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Stack spacing={2}>
          <Typography
            variant="h6"
            sx={{ fontWeight: 'bold', color: '#fff' }}
          >
            关于我
          </Typography>
          <Typography
            variant="body1"
            sx={{ color: '#fff' }}
          >
            二次元宅，平时喜欢玩MOBA类游戏和沙盒类游戏。休息的时候会看直播。
          </Typography>
          <Stack spacing={1.5}>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1.5}
            >
              <Typography variant="body1" sx={{ color: '#fff' }}>QQ: 1102977704</Typography>
            </Stack>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1.5}
            >
              <Typography variant="body1" sx={{ color: '#fff' }}>微信：csyswing</Typography>
            </Stack>
          </Stack>
        </Stack>
        <Box
          style={{
            color: 'white',
            textShadow: isDarkMode ? '1px 1px 2px rgba(0, 0, 0, 0.8)' : 'none',
            marginTop: '30px',
            marginBottom: '20px',
            position: 'relative',
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={2}
          >
            <IconButton
              onClick={() => {
                const newIndex = currentPic > 0 ? currentPic - 1 : (bingPic?.images?.length || 1) - 1
                dispatch(setCurrentPic(newIndex))
              }}
              sx={{
                color: 'white',
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                '&:hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                },
              }}
              size="small"
            >
              <ArrowBackIosNew fontSize="small" />
            </IconButton>

            <Box sx={{ flex: 1, textAlign: 'center', minWidth: 0 }}>
              <Typography
                variant={isMobile ? 'body1' : 'h6'}
                sx={{ fontWeight: isMobile ? 600 : 700, mb: '10px', wordBreak: 'break-word' }}
              >
                {bingPic?.images?.[currentPic]?.title || ''}
              </Typography>
              <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>{bingPic?.images?.[currentPic]?.copyright || ''}</Typography>
              <Typography variant="caption" sx={{ display: 'block', mt: 1, opacity: 0.8 }}>
                {currentPic + 1} / {bingPic?.images?.length || 0}
              </Typography>
            </Box>

            <IconButton
              onClick={() => {
                const newIndex = currentPic < (bingPic?.images?.length || 1) - 1 ? currentPic + 1 : 0
                dispatch(setCurrentPic(newIndex))
              }}
              sx={{
                color: 'white',
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                '&:hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                },
              }}
              size="small"
            >
              <ArrowForwardIos fontSize="small" />
            </IconButton>
          </Stack>
        </Box>
      </Card>
    </div>
  )
}

export default About
