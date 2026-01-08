// @ts-nocheck
import React from 'react'

import AvatarImg from '@/images/WechatIMG115.jpeg'
import { useSelector } from 'react-redux'
import Quote from '../../../components/Quote'
import BounceAvatar from '../../../components/BounceAvatar'
import { Card, Box, Typography, Stack, Divider, Chip } from '@mui/material'
import { Cake, School, Code, SportsEsports, Chat } from '@mui/icons-material'

const About = () => {
  const bingPic = useSelector((state: any) => state.bingPicSliceReducer.bingPic)
  const currentPic = useSelector((state: any) => state.bingPicSliceReducer.current)

  return (
    <div className="w-full">
      <Card className="p-10 glass w-full">
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <BounceAvatar className="mb-4" sx={{ width: 88, height: 88 }} alt="syswing" src={AvatarImg} />
          <Typography variant="h5" component="h1" sx={{ fontWeight: 'bold' }}>
            Syswing
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
            来到这里就是缘分，留个脚印再走吧~
          </Typography>
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" justifyContent="center">
            <Chip icon={<Cake />} label="96年" variant="outlined" size="small" />
            <Chip icon={<School />} label="毕业于杭电" variant="outlined" size="small" />
            <Chip icon={<Code />} label="7年+ 前端开发" variant="outlined" size="small" />
          </Stack>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Stack spacing={2}>
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            关于我
          </Typography>
          <Typography variant="body1" color="text.secondary">
            资深二次元，平时喜欢玩MOBA类游戏和沙盒类游戏。休息的时候会看直播。
          </Typography>
          <Stack spacing={1.5}>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Chat color="action" />
              <Typography variant="body1">QQ: 1102977704</Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Chat color="action" />
              <Typography variant="body1">微信：csyswing</Typography>
            </Stack>
          </Stack>
        </Stack>
      </Card>
    </div>
  )
}

export default About