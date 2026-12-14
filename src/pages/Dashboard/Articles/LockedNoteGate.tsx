import React, { useState } from 'react'
import { Box, Button, CircularProgress, TextField, Typography } from '@mui/material'
import LockIcon from '@mui/icons-material/Lock'

export interface LockedNoteGateProps {
  title: string
  onUnlock: (password: string) => Promise<void>
}

const LockedNoteGate = ({ title, onUnlock }: LockedNoteGateProps) => {
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const submit = async () => {
    if (password.length !== 4 || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      await onUnlock(password)
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || '解锁失败，请稍后重试')
      setPassword('')
      setSubmitting(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value.replace(/\D/g, '').slice(0, 4))
    if (error) setError(null)
  }

  return (
    <Box sx={{ maxWidth: 420, mx: 'auto', my: 6, px: 2, textAlign: 'center' }}>
      <LockIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        这是一篇加锁笔记，请输入四位密码后查看。
      </Typography>
      <TextField
        fullWidth
        autoFocus
        type="password"
        label="四位密码"
        value={password}
        onChange={handleChange}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit()
        }}
        inputProps={{ inputMode: 'numeric', maxLength: 4, pattern: '[0-9]*' }}
        error={!!error}
        helperText={error || ' '}
        disabled={submitting}
      />
      <Button
        variant="contained"
        fullWidth
        onClick={submit}
        disabled={password.length !== 4 || submitting}
        startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : null}
        sx={{ mt: 1 }}
      >
        解锁
      </Button>
    </Box>
  )
}

export default LockedNoteGate
