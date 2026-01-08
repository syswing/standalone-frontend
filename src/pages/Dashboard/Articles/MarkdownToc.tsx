import React from 'react'
import { useSelector } from 'react-redux'
import { useTheme, Box, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'

const StyledTocContainer = styled(Box)(({ theme }) => ({
  padding: '20px',
  borderRadius: '12px',
  backgroundColor: theme.palette.mode === 'dark' 
    ? 'rgba(30, 30, 30, 0.8)' 
    : 'rgba(255, 255, 255, 0.8)',
  backdropFilter: 'blur(10px)',
  border: `1px solid ${theme.palette.mode === 'dark' 
    ? 'rgba(255, 255, 255, 0.1)' 
    : 'rgba(0, 0, 0, 0.1)'}`,
  boxShadow: theme.palette.mode === 'dark'
    ? '0 4px 20px rgba(0, 0, 0, 0.5)'
    : '0 4px 20px rgba(0, 0, 0, 0.1)',
  transition: 'all 0.3s ease-in-out',
  
  '& .markdown-toc': {
    '& ul': {
      listStyle: 'none',
      padding: 0,
      margin: 0,
      
      '& ul': {
        paddingLeft: '16px',
        marginTop: '4px',
      },
    },
    
    '& li': {
      marginBottom: '8px',
      position: 'relative',
      
      '&::before': {
        content: '""',
        position: 'absolute',
        left: '-12px',
        top: '50%',
        transform: 'translateY(-50%)',
        width: '4px',
        height: '4px',
        borderRadius: '50%',
        backgroundColor: theme.palette.primary.main,
        opacity: 0,
        transition: 'opacity 0.2s ease-in-out',
      },
      
      '&:hover::before': {
        opacity: 1,
      },
    },
    
    '& a': {
      color: theme.palette.mode === 'dark' ? '#90caf9' : '#1976d2',
      textDecoration: 'none',
      fontSize: '14px',
      lineHeight: '1.6',
      display: 'block',
      padding: '4px 8px',
      borderRadius: '6px',
      transition: 'all 0.2s ease-in-out',
      position: 'relative',
      overflow: 'hidden',
      
      '&::after': {
        content: '""',
        position: 'absolute',
        bottom: 0,
        left: 0,
        width: '0%',
        height: '2px',
        backgroundColor: theme.palette.primary.main,
        transition: 'width 0.3s ease-in-out',
      },
      
      '&:hover': {
        backgroundColor: theme.palette.mode === 'dark' 
          ? 'rgba(144, 202, 249, 0.1)' 
          : 'rgba(25, 118, 210, 0.08)',
        transform: 'translateX(4px)',
        color: theme.palette.primary.main,
        
        '&::after': {
          width: '100%',
        },
      },
      
      '&:active': {
        transform: 'translateX(2px)',
      },
    },
    
    // 一级标题样式
    '& > ul > li > a': {
      fontWeight: 600,
      fontSize: '15px',
      color: theme.palette.mode === 'dark' ? '#e0e0e0' : '#333',
    },
    
    // 二级标题样式
    '& > ul > li > ul > li > a': {
      fontWeight: 500,
      fontSize: '14px',
      paddingLeft: '12px',
    },
    
    // 三级及以下标题样式
    '& > ul > li > ul > li > ul > li > a': {
      fontWeight: 400,
      fontSize: '13px',
      paddingLeft: '16px',
      opacity: 0.85,
    },
  },
  
  '&:hover': {
    boxShadow: theme.palette.mode === 'dark'
      ? '0 6px 24px rgba(0, 0, 0, 0.6)'
      : '0 6px 24px rgba(0, 0, 0, 0.15)',
  },
}))

const MarkdownToc = () => {
  const currentBlog = useSelector((state: any) => state.currentBlogReducer.currentBlog)
  const theme = useTheme()
  const isDarkMode = theme.palette.mode === 'dark'

  if (!currentBlog.tocContent) {
    return null
  }

  return (
    <StyledTocContainer>
      <Typography
        variant="h6"
        sx={{
          marginBottom: '16px',
          fontWeight: 600,
          fontSize: '16px',
          color: isDarkMode ? '#fff' : '#333',
          borderBottom: `2px solid ${theme.palette.primary.main}`,
          paddingBottom: '8px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          
          '&::before': {
            content: '"📑"',
            fontSize: '18px',
          },
        }}
      >
        目录
      </Typography>
      <div
        className="markdown-toc"
        dangerouslySetInnerHTML={{ __html: currentBlog.tocContent }}
      />
    </StyledTocContainer>
  )
}

export default MarkdownToc