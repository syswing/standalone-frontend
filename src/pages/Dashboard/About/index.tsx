import React from 'react'
import AvatarImg from '@/images/WechatIMG115.jpeg'
import { useSelector, useDispatch } from 'react-redux'
import Quote from '../../../components/Quote'
import BounceAvatar from '../../../components/BounceAvatar'
import { Card, Box, Typography, Stack, Divider, Chip, IconButton } from '@mui/material'
import { Cake, School, Code, ArrowBackIosNew, ArrowForwardIos } from '@mui/icons-material'
import { useTheme } from '@mui/material'
import { setCurrentPic } from 'store/bingPic'

const About = ({ bingPic }) => {
  const currentPic = useSelector((state: any) => state.bingPicSliceReducer.current)
  const parentTheme = useTheme()
  const isDarkMode = parentTheme.palette.mode === 'dark'
  const dispatch = useDispatch()
  return (
    <div className="w-full">
      <Card
        className="p-10 w-full"
        sx={{
          background: 'transparent',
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
            来到这里就是缘分，留个脚印再走吧~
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
              sx={{
               color: '#fff'
              }}
              label="96年"
              variant="outlined"
              size="small"
            />
            <Chip
              icon={<School />}
              sx={{
               color: '#fff'
              }}
              label="毕业于杭电"
              variant="outlined"
              size="small"
            />
            <Chip
              icon={<Code />}
              sx={{
               color: '#fff'
              }}
              label="7年+ 前端开发"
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

            <Box sx={{ flex: 1, textAlign: 'center' }}>
              <Typography
                variant="h6"
                style={{ marginBottom: '10px' }}
              >
                {bingPic?.images?.[currentPic]?.title || ''}
              </Typography>
              <Typography variant="body2">{bingPic?.images?.[currentPic]?.copyright || ''}</Typography>
              <Typography variant="body2">图片素材来自于@bing</Typography>
              <Typography
                variant="caption"
                sx={{ display: 'block', mt: 1, opacity: 0.8 }}
              >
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
