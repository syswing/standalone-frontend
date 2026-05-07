import React, { useEffect, useState } from "react";
import {
  TextField,
  Button,
  Stack,
  Paper,
  Typography,
  Alert,
  MenuItem,
  Box,
} from "@mui/material";
import AutoStoriesIcon from "@mui/icons-material/AutoStories";
import request from "../../../request";

interface RoomInfo {
  roomId: string
  roomName: string
  isConnected: boolean
}

export default () => {
  const [rooms, setRooms] = useState<RoomInfo[]>([])
  const [roomId, setRoomId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    request({ url: '/danmu/rooms', method: 'GET' }).then((res) => {
      const list = res.data ?? []
      setRooms(list)
      if (list.length > 0 && !roomId) {
        setRoomId(list[0].roomId)
      }
    }).catch(() => {
      console.error('Failed to fetch rooms')
    })
  }, [])

  const handleGenerate = async () => {
    if (!roomId || !date) return;
    setLoading(true);
    setReport("");
    setError(null);

    try {
      const token = localStorage.getItem("standalone-token");
      const baseUrl =
        process.env.NODE_ENV === "development"
          ? "/api"
          : process.env.REACT_APP_URL_ENV || window.location.origin;

      const res = await fetch(
        `${baseUrl}/danmu/daily-report/${roomId}?date=${date}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      if (!res.ok) {
        throw new Error(`请求失败 (${res.status})`);
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("无法读取响应流");

      const decoder = new TextDecoder();
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setReport((prev) => prev + decoder.decode(value, { stream: true }));
      }
    } catch (e: any) {
      setError(e.message || "生成报告失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack spacing={3}>
      <Typography variant="h6">弹幕日报生成</Typography>

      {error && (
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
          <TextField
            select
            size="small"
            label="直播间"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            sx={{ minWidth: 160 }}
          >
            {rooms.length === 0 ? (
              <MenuItem value="" disabled>暂无房间</MenuItem>
            ) : (
              rooms.map((r) => (
              <MenuItem key={r.roomId} value={r.roomId}>
                {r.roomName} ({r.roomId})
              </MenuItem>
            ))
            )}
          </TextField>

          <TextField
            type="date"
            size="small"
            label="日期"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />

          <Button
            variant="contained"
            startIcon={<AutoStoriesIcon />}
            onClick={handleGenerate}
            disabled={loading}
          >
            {loading ? "生成中..." : "生成日报"}
          </Button>
        </Stack>
      </Paper>

      {report && (
        <Paper sx={{ p: 3 }}>
          <Typography
            variant="body1"
            sx={{
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              lineHeight: 1.8,
              fontFamily: "'Noto Sans SC', sans-serif",
              "& p": { margin: "0.5em 0" },
            }}
          >
            {report}
          </Typography>
        </Paper>
      )}

      {loading && !report && (
        <Paper sx={{ p: 3, textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            正在分析弹幕数据，请稍候...
          </Typography>
        </Paper>
      )}
    </Stack>
  );
};
