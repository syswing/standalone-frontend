import * as React from 'react'
import Box from '@mui/material/Box'
import ImageList from '@mui/material/ImageList'
import ImageListItem from '@mui/material/ImageListItem'
import action from '../../../request/action'
import { useRequest } from 'ahooks'
import useWindowSize from 'hooks/useWindowSize'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import ProMaterialTable from 'components/ProMaterialTable'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import AddIcon from '@mui/icons-material/Add'
import useSnackbar from 'components/SnackbarProvider/useSnackbar'

export default () => {
  const size = useWindowSize()
  const [dialogMode, setDialogMode] = React.useState<'create' | 'edit' | null>(null)

  const [selectedPic, setSelectedPic] = React.useState<any>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const tableRef = React.useRef<any>(null)
  const [uploading, setUploading] = React.useState(false)
  const { showSnackbar } = useSnackbar()

  const { data, error, loading, refresh } = useRequest(async () => {
    const result = await action({
      path: '/picture/getPicPage',
      params: {
        page: 1,
        size: 9999,
      },
    })
    return result
  })

  const { data: adventureList } = useRequest(async () => {
    const result = await action({
      path: '/adventure/adminList',
      params: {
        page: 1,
        size: 9999,
      },
    })
    return result
  })

  console.log('adventureList', adventureList)

  const handleOpen = (item) => {
    setSelectedPic({ ...item })
    setDialogMode('edit')
  }

  const handleAdd = () => {
    setSelectedPic({ name: '', path: '', description: '', adventure_id: '' })
    setDialogMode('create')
  }

  const handleClose = () => {
    setSelectedPic(null)
    setDialogMode(null)
  }

  const handleChange = (e) => {
    setSelectedPic((prev) => (prev ? { ...prev, [e.target.name]: e.target.value } : prev))
  }

  const handleSave = async () => {
    try {
      const params = {
        name: selectedPic.name,
        path: selectedPic.path,
        description: selectedPic.description,
        adventure_id: selectedPic.adventure_id,
      }
      await action({
        path: dialogMode === 'create' ? '/picture/create' : '/picture/update',
        params: dialogMode === 'create' ? params : { id: selectedPic.id, ...params },
      })
      showSnackbar('保存成功', 'success')
      tableRef.current?.refresh(true)
      handleClose()
    } catch (error: any) {
      showSnackbar(
        error?.response?.data?.message || error?.message || '保存失败，请稍后重试',
        'error',
      )
    }
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    const file = files[0]

    // 验证文件类型
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    if (!validTypes.includes(file.type)) {
      showSnackbar('请上传有效的图片文件（JPG、PNG、GIF、WEBP）', 'error')
      return
    }

    // 验证文件大小（例如限制为 10MB）
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      showSnackbar('图片大小不能超过 10MB', 'error')
      return
    }

    setUploading(true)
    try {
      const res = await action({
        path: '/picture/upload',
        params: {
          file: file,
        },
      })

      if (res?.data) {
        showSnackbar('图片上传成功', 'success')
        // 刷新图片列表
        tableRef.current.refresh(true)
      } else {
        showSnackbar('图片上传失败', 'error')
      }
    } catch (error) {
      console.error('Upload error:', error)
      showSnackbar('图片上传失败，请稍后重试', 'error')
    } finally {
      setUploading(false)
      // 清空文件选择，允许重复上传同一文件
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <Box sx={{ height: size.height, overflowY: 'scroll' }}>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
        <Button
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={handleAdd}
        >
          新增记录
        </Button>
        <Button
          variant="contained"
          startIcon={<CloudUploadIcon />}
          onClick={handleUploadClick}
          disabled={uploading}
        >
          {uploading ? '上传中...' : '上传图片'}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
      </Box>
      <ProMaterialTable
        ref={tableRef}
        columns={[
          { field: 'id', headerName: '图片id', width: 60 },
          { field: 'name', headerName: '图片名称', width: 120 },
          { field: 'description', headerName: '描述', width: 120 },
          { field: 'adventure_id', headerName: '冒险ID', width: 120 },
          { field: 'path', headerName: '文件路径', width: 250 },
        ]}
        path="/picture/getPicPage"
        pagination={{
          paginationPage: 'page',
          paginationPagePageSize: 'size',
        }}
        actions={{
          delPath: '/picture/deletePic',
        }}
        extraActions={(params) => {
          return [
            <Button
              key="extra_edit"
              variant="text"
              onClick={() => {
                handleOpen(params)
              }}
            >
              编辑
            </Button>,
            <Button
              key="extra_copy"
              variant="text"
              onClick={() => {
                const markdownPath = `![${params.description || params.name}](/api/picture/getPic?picName=${
                  params.name
                })`
                navigator.clipboard
                  .writeText(markdownPath)
                  .then(() => {
                    showSnackbar('Markdown 路径已复制到剪贴板', 'success')
                  })
                  .catch((err) => {
                    console.error('复制失败:', err)
                    showSnackbar('复制失败，请重试', 'error')
                  })
              }}
            >
              复制路径
            </Button>,
          ]
        }}
      />
      {/* Dialog for editing picture */}
      <Dialog
        open={dialogMode !== null}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{dialogMode === 'create' ? '新增图片记录' : '编辑图片信息'}</DialogTitle>
        <DialogContent>
          {selectedPic && (
            <>
              {dialogMode === 'edit' && (
                <img
                  src={`/api/picture/getPicById?id=${selectedPic.id}`}
                  alt={selectedPic.description}
                  style={{ width: '100%', marginBottom: '20px' }}
                />
              )}
              <TextField
                fullWidth
                label="图片名称"
                name="name"
                value={selectedPic.name || ''}
                onChange={handleChange}
                margin="normal"
                helperText="访问地址使用 /api/picture/getPic?picName=图片名称"
              />
              <TextField
                fullWidth
                label="文件路径"
                name="path"
                value={selectedPic.path || ''}
                onChange={handleChange}
                margin="normal"
                helperText="例如 ./public/pictures/xxx.png，只能指向 public/pictures 下的文件"
              />
              <TextField
                fullWidth
                label="图片描述"
                name="description"
                value={selectedPic.description || ''}
                onChange={handleChange}
                margin="normal"
              />
              <FormControl fullWidth>
                <Select
                  labelId="log-select-label"
                  name="adventure_id"
                  value={selectedPic.adventure_id || ''}
                  onChange={handleChange}
                >
                  {adventureList &&
                    adventureList?.data?.map((log) => (
                      <MenuItem
                        key={log.id}
                        value={log.id}
                      >
                        {log.name}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>取消</Button>
          <Button
            onClick={handleSave}
            variant="contained"
            color="primary"
          >
            保存
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
