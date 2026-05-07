import React, { useEffect, useState, useCallback } from 'react'
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Tooltip,
  Alert,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import StopIcon from '@mui/icons-material/Stop'
import RefreshIcon from '@mui/icons-material/Refresh'
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord'
import request from '../../../request'

interface RoomInfo {
  roomId: string
  roomName: string
  isConnected: boolean
}

export default () => {
  const [rooms, setRooms] = useState<RoomInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // 添加房间对话框
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newRoomId, setNewRoomId] = useState('')
  const [newRoomName, setNewRoomName] = useState('')

  const fetchRooms = useCallback(async () => {
    setLoading(true)
    try {
      const res = await request({ url: '/danmu/rooms', method: 'GET' })
      setRooms(res.data ?? [])
    } catch (e: any) {
      setMessage({ type: 'error', text: e?.errMsg || e?.message || '获取房间列表失败' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchRooms() }, [fetchRooms])

  const handleAddRoom = async () => {
    if (!newRoomId.trim()) return
    try {
      await request({
        url: '/danmu/rooms',
        method: 'POST',
        data: { roomId: newRoomId.trim(), roomName: newRoomName.trim() || newRoomId.trim() },
      })
      setMessage({ type: 'success', text: `房间 ${newRoomId} 添加成功` })
      setDialogOpen(false)
      setNewRoomId('')
      setNewRoomName('')
      fetchRooms()
    } catch (e: any) {
      setMessage({ type: 'error', text: e?.errMsg || e?.message || '添加房间失败' })
    }
  }

  const handleRemoveRoom = async (roomId: string) => {
    try {
      await request({ url: `/danmu/rooms/${roomId}`, method: 'DELETE' })
      setMessage({ type: 'success', text: `房间 ${roomId} 已移除` })
      fetchRooms()
    } catch (e: any) {
      setMessage({ type: 'error', text: e?.errMsg || e?.message || '移除房间失败' })
    }
  }

  const handleConnect = async (roomId: string) => {
    setActionLoading(roomId)
    try {
      await request({ url: `/danmu/connect/${roomId}`, method: 'GET' })
      setMessage({ type: 'success', text: `房间 ${roomId} 已连接` })
      fetchRooms()
    } catch (e: any) {
      setMessage({ type: 'error', text: e?.errMsg || e?.message || '连接失败' })
    } finally {
      setActionLoading(null)
    }
  }

  const handleDisconnect = async (roomId?: string) => {
    setActionLoading(roomId || '__all__')
    try {
      const url = roomId ? `/danmu/disconnect?roomId=${roomId}` : '/danmu/disconnect'
      await request({ url, method: 'GET' })
      setMessage({ type: 'success', text: roomId ? `房间 ${roomId} 已断开` : '所有房间已断开' })
      fetchRooms()
    } catch (e: any) {
      setMessage({ type: 'error', text: e?.errMsg || e?.message || '断开连接失败' })
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <Stack spacing={2}>
      <Typography variant="h6">弹幕房间管理</Typography>

      {message && (
        <Alert severity={message.type} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      {/* 操作栏 */}
      <Paper sx={{ p: 1.5 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            添加房间
          </Button>
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={fetchRooms} disabled={loading}>
            刷新
          </Button>
          <Box sx={{ flex: 1 }} />
          <Typography variant="body2" color="text.secondary">
            共 {rooms.length} 个房间
          </Typography>
          {rooms.some((r) => r.isConnected) && (
            <Button
              size="small"
              color="error"
              variant="text"
              startIcon={<StopIcon />}
              onClick={() => handleDisconnect()}
              disabled={actionLoading === '__all__'}
            >
              {actionLoading === '__all__' ? '断开中...' : '断开全部'}
            </Button>
          )}
        </Stack>
      </Paper>

      {/* 房间列表表格 */}
      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>房间 ID</TableCell>
              <TableCell>房间名称</TableCell>
              <TableCell>连接状态</TableCell>
              <TableCell align="center">操作</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && rooms.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  <Typography variant="body2" color="text.secondary" sx={{ py: 4 }}>
                    加载中...
                  </Typography>
                </TableCell>
              </TableRow>
            ) : rooms.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  <Typography variant="body2" color="text.secondary" sx={{ py: 4 }}>
                    暂无房间，请添加
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              rooms.map((room) => (
                <TableRow key={room.roomId} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>
                      {room.roomId}
                    </Typography>
                  </TableCell>
                  <TableCell>{room.roomName || '-'}</TableCell>
                  <TableCell>
                    <Chip
                      icon={<FiberManualRecordIcon sx={{ fontSize: 12 }} />}
                      label={room.isConnected ? '已连接' : '未连接'}
                      color={room.isConnected ? 'success' : 'default'}
                      size="small"
                      variant={room.isConnected ? 'filled' : 'outlined'}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Stack direction="row" spacing={0.5} justifyContent="center">
                      {room.isConnected ? (
                        <Tooltip title="断开连接">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDisconnect(room.roomId)}
                            disabled={actionLoading === room.roomId}
                          >
                            <StopIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      ) : (
                        <Tooltip title="连接">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleConnect(room.roomId)}
                            disabled={actionLoading === room.roomId}
                          >
                            <PlayArrowIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      <Tooltip title="移除房间">
                        <IconButton
                          size="small"
                          color="default"
                          onClick={() => handleRemoveRoom(room.roomId)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* 添加房间对话框 */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>添加房间</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              size="small"
              label="房间 ID"
              placeholder="例如: 60937"
              value={newRoomId}
              onChange={(e) => setNewRoomId(e.target.value)}
              fullWidth
              required
            />
            <TextField
              size="small"
              label="房间名称"
              placeholder="例如: zard 1991"
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>取消</Button>
          <Button variant="contained" onClick={handleAddRoom} disabled={!newRoomId.trim()}>
            添加
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
