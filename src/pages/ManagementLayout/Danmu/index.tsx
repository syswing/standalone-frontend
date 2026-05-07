import React, { useEffect, useRef, useState } from 'react'
import { TextField, Button, Stack, Paper, Typography, Alert, Box, Chip, Avatar, IconButton } from '@mui/material'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import StopIcon from '@mui/icons-material/Stop'
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep'
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord'
import request from '../../../request'
import action from '../../../request/action'
import io from 'socket.io-client'

interface DanmuMessage {
  roomId: string
  userName: string
  text: string
  raw: {
    ic: string
    level: string
    bnn: string
    nn: string
    txt: string
    [key: string]: any
  }
}

const SOCKET_URL =
  process.env.NODE_ENV === 'development'
    ? 'http://localhost:3000'
    : process.env.REACT_APP_URL_ENV || window.location.origin

export default () => {
  const [roomId, setRoomId] = useState('')
  const [connecting, setConnecting] = useState(false)
  const [disconnecting, setDisconnecting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [danmuList, setDanmuList] = useState<DanmuMessage[]>([])
  const [wsConnected, setWsConnected] = useState(false)
  const [socketId, setSocketId] = useState<string | null>(null)
  const socketRef = useRef<any>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // 动态加载 socket.io-client（避免 webpack splitChunks 冲突）
  useEffect(() => {
    let socket: any = null

    socket = io(`${SOCKET_URL}/danmu`, {
      transports: ['websocket', 'polling'],
      path: '/api/socket.io',
    })

    socket.on('connect', () => {
      setWsConnected(true)
      setSocketId(socket.id)
    })

    socket.on('disconnect', () => {
      setWsConnected(false)
      setSocketId(null)
    })

    socket.on('danmu', (data: DanmuMessage) => {
      setDanmuList((prev) => [data, ...prev].slice(0, 200))
    })

    socket.on('connected', (room: any) => {
      setMessage({ type: 'success', text: `已连接到直播间 ${room.roomId}` })
    })

    socket.on('disconnected', () => {
      setMessage({ type: 'success', text: '已断开直播间连接' })
    })

    socket.on('error', (err: { message: string }) => {
      setMessage({ type: 'error', text: err.message })
    })

    socketRef.current = socket

    return () => {
      socket?.disconnect()
    }
  }, [])

  // 新弹幕时自动滚动到顶部
  useEffect(() => {
    if (danmuList.length > 0 && listRef.current) {
      listRef.current.scrollTop = 0
    }
  }, [danmuList])

  const handleConnect = async () => {
    if (!roomId.trim()) {
      setMessage({ type: 'error', text: '请输入直播间 ID' })
      return
    }
    setConnecting(true)
    setMessage(null)
    try {
      await request({
        url: `/danmu/connect/${roomId.trim()}`,
        method: 'GET',
      })
      setMessage({ type: 'success', text: `已连接到直播间 ${roomId.trim()}` })
    } catch (e: any) {
      setMessage({ type: 'error', text: e?.errMsg || e?.message || '连接失败' })
    } finally {
      setConnecting(false)
    }
  }

  const handleDisconnect = async () => {
    setDisconnecting(true)
    setMessage(null)
    try {
      await action({
        path: '/danmu/disconnect',
        params: {},
      })
      setMessage({ type: 'success', text: '已断开直播间连接' })
    } catch (e: any) {
      setMessage({ type: 'error', text: e?.errMsg || e?.message || '断开连接失败' })
    } finally {
      setDisconnecting(false)
    }
  }

  const handleClear = () => {
    setDanmuList([])
  }

  return (
    <Stack spacing={3}>
      <Typography variant="h6">斗鱼直播间管理</Typography>

      {message && (
        <Alert
          severity={message.type}
          onClose={() => setMessage(null)}
        >
          {message.text}
        </Alert>
      )}

      {/* WebSocket 连接状态 */}
      <Paper sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
        <FiberManualRecordIcon sx={{ fontSize: 14, color: wsConnected ? '#4caf50' : '#f44336' }} />
        <Typography
          variant="body2"
          color="text.secondary"
        >
          {wsConnected ? `Socket.IO 已连接${socketId ? ` (${socketId.slice(0, 8)}...)` : ''}` : 'Socket.IO 未连接'}
        </Typography>
        <Chip
          label={`弹幕: ${danmuList.length}`}
          size="small"
          color="primary"
          variant="outlined"
        />
        {danmuList.length > 0 && (
          <IconButton
            size="small"
            onClick={handleClear}
            title="清空弹幕"
          >
            <DeleteSweepIcon fontSize="small" />
          </IconButton>
        )}
      </Paper>

      {/* 订阅/断开 */}
      <Paper sx={{ p: 3 }}>
        <Typography
          variant="subtitle1"
          gutterBottom
        >
          订阅直播间
        </Typography>
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
        >
          <TextField
            size="small"
            label="直播间 ID"
            placeholder="例如: 60937"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
          />
          <Button
            variant="contained"
            startIcon={<PlayArrowIcon />}
            onClick={handleConnect}
            disabled={connecting}
          >
            {connecting ? '连接中...' : '订阅'}
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<StopIcon />}
            onClick={handleDisconnect}
            disabled={disconnecting}
          >
            {disconnecting ? '断开中...' : '断开连接'}
          </Button>
        </Stack>
      </Paper>

      {/* 实时弹幕列表 */}
      <Paper
        ref={listRef}
        sx={{
          p: 2,
          maxHeight: 'calc(100vh - 300px)',
          overflow: 'auto',
          bgcolor: '#fafafa',
        }}
      >
        {danmuList.length === 0 ? (
          <Typography
            variant="body2"
            color="text.secondary"
            textAlign="center"
            sx={{ py: 4 }}
          >
            暂无弹幕，请先订阅直播间
          </Typography>
        ) : (
          <Stack spacing={1}>
            {danmuList.map((d, i) => (
              <Box
                key={`${d.raw?.txt ?? ''}-${d.userName}-${i}`}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  p: 1,
                  borderRadius: 1,
                  bgcolor: i === 0 ? 'rgba(25, 118, 210, 0.06)' : 'transparent',
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Avatar
                  src={d.raw?.ic ? `https://apic.douyucdn.cn/upload/${d.raw.ic}_small.jpg` : undefined}
                  sx={{ width: 32, height: 32, fontSize: 14 }}
                >
                  {d.userName?.charAt(0) || '?'}
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    variant="body2"
                    fontWeight={600}
                    noWrap
                  >
                    {d.userName || d.raw?.nn || '匿名'}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ wordBreak: 'break-all' }}
                  >
                    {d.text || d.raw?.txt}
                  </Typography>
                </Box>
                <Stack
                  alignItems="flex-end"
                  spacing={0.5}
                >
                  {d.raw?.bnn && (
                    <Chip
                      label={d.raw.bnn}
                      size="small"
                      variant="outlined"
                      sx={{ height: 20, fontSize: 11 }}
                    />
                  )}
                  {d.raw?.level && (
                    <Chip
                      label={`Lv.${d.raw.level}`}
                      size="small"
                      color="secondary"
                      variant="outlined"
                      sx={{ height: 20, fontSize: 11 }}
                    />
                  )}
                </Stack>
              </Box>
            ))}
          </Stack>
        )}
      </Paper>
    </Stack>
  )
}
