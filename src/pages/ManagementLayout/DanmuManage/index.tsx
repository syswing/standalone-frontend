import React, { useEffect, useState, useCallback } from "react";
import {
  Box,
  Button,
  Checkbox,
  Chip,
  IconButton,
  MenuItem,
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
  TablePagination,
  Alert,
  Toolbar,
  Tooltip,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import RefreshIcon from "@mui/icons-material/Refresh";
import request from "../../../request";

interface RoomInfo {
  roomId: string
  roomName: string
  isConnected: boolean
}

interface DanmuItem {
  id: number;
  content: string;
  userName: string;
  pic: string;
  roomId: string;
  level: string;
  bnn: string;
  createdAt: string;
}

export default () => {
  const [rooms, setRooms] = useState<RoomInfo[]>([]);
  const [roomId, setRoomId] = useState("");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [items, setItems] = useState<DanmuItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<number[]>([]);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page: page + 1, pageSize };
      if (roomId) params.roomId = roomId;
      if (date) params.date = date;

      const res = await request({ url: "/danmu/list", method: "GET", params });
      setItems(res.data?.items ?? []);
      setTotal(res.data?.total ?? 0);
    } catch (e: any) {
      setMessage({ type: "error", text: e?.errMsg || e?.message || "查询失败" });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, roomId, date]);

  useEffect(() => { fetchList(); }, [fetchList]);

  useEffect(() => {
    request({ url: '/danmu/rooms', method: 'GET' }).then((res) => {
      setRooms(res.data ?? [])
    }).catch(() => {
      console.error('Failed to fetch rooms')
    })
  }, [])

  const handleSelectAll = (checked: boolean) => {
    setSelected(checked ? items.map((i) => i.id) : []);
  };

  const handleSelectOne = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    );
  };

  const handleBatchDelete = async () => {
    if (!selected.length) return;
    try {
      await request({ url: "/danmu/batch-delete", method: "POST", data: { ids: selected } });
      setMessage({ type: "success", text: `已删除 ${selected.length} 条弹幕` });
      setSelected([]);
      fetchList();
    } catch (e: any) {
      setMessage({ type: "error", text: e?.errMsg || e?.message || "删除失败" });
    }
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h6">弹幕管理</Typography>

      {message && (
        <Alert severity={message.type} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      {/* 筛选栏 */}
      <Paper sx={{ p: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
          <TextField
            select
            size="small"
            label="直播间"
            value={roomId}
            onChange={(e) => { setRoomId(e.target.value); setPage(0); }}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="">全部</MenuItem>
            {rooms.map((r) => (
              <MenuItem key={r.roomId} value={r.roomId}>
                {r.roomName} ({r.roomId})
              </MenuItem>
            ))}
          </TextField>

          <TextField
            type="date"
            size="small"
            label="日期"
            value={date}
            onChange={(e) => { setDate(e.target.value); setPage(0); }}
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 160 }}
          />

          <Button variant="contained" startIcon={<RefreshIcon />} onClick={fetchList} disabled={loading}>
            查询
          </Button>
        </Stack>
      </Paper>

      {/* 批量操作栏 */}
      <Paper sx={{ p: 1 }}>
        <Toolbar disableGutters variant="dense">
          <Typography variant="body2" sx={{ flex: 1 }}>
            {selected.length > 0 ? `已选 ${selected.length} 条` : `${total} 条记录`}
          </Typography>
          <Tooltip title="刷新">
            <IconButton size="small" onClick={fetchList}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          {selected.length > 0 && (
            <Button
              color="error"
              size="small"
              startIcon={<DeleteIcon />}
              onClick={handleBatchDelete}
              sx={{ ml: 1 }}
            >
              批量删除
            </Button>
          )}
        </Toolbar>
      </Paper>

      {/* 表格 */}
      <TableContainer component={Paper}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={selected.length > 0 && selected.length < items.length}
                  checked={items.length > 0 && selected.length === items.length}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                />
              </TableCell>
              <TableCell>ID</TableCell>
              <TableCell>用户</TableCell>
              <TableCell>内容</TableCell>
              <TableCell>房间</TableCell>
              <TableCell>粉丝牌</TableCell>
              <TableCell>等级</TableCell>
              <TableCell>时间</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  <Typography variant="body2" color="text.secondary" sx={{ py: 4 }}>
                    {loading ? "加载中..." : "暂无数据"}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow key={item.id} hover selected={selected.includes(item.id)}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selected.includes(item.id)}
                      onChange={() => handleSelectOne(item.id)}
                    />
                  </TableCell>
                  <TableCell>{item.id}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>
                      {item.userName}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ maxWidth: 300 }}>
                    <Typography variant="body2" noWrap sx={{ wordBreak: "break-all" }}>
                      {item.content}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={item.roomId} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    {item.bnn && <Chip label={item.bnn} size="small" variant="outlined" />}
                  </TableCell>
                  <TableCell>{item.level}</TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: "nowrap" }}>
                      {item.createdAt ? new Date(item.createdAt).toLocaleString("zh-CN") : ""}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={pageSize}
          onRowsPerPageChange={(e) => { setPageSize(parseInt(e.target.value, 10)); setPage(0); }}
          rowsPerPageOptions={[10, 20, 50, 100]}
          labelRowsPerPage="每页"
        />
      </TableContainer>
    </Stack>
  );
};
