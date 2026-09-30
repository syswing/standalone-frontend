import React, { useMemo } from 'react'
import { styled } from '@mui/material/styles'
import type { Theme } from '@mui/material/styles'
import ReadingColumn from '../ReadingColumn'
import { renderMarkdown } from '../../utils/markdown'
import './articleBody.css'

export interface ArticleBodyProps {
  content: string
}

// 亮暗各一套 highlight.js token 色，供 buildCssVars 转成 --ab-token-*
const TOKENS: Record<'light' | 'dark', Record<string, string>> = {
  light: {
    keyword: '#cf222e',
    string: '#0a3069',
    number: '#0550ae',
    comment: '#6e7781',
    title: '#8250df',
    attr: '#116329',
    variable: '#953800',
    type: '#953800',
    'built-in': '#0550ae',
    meta: '#6e7781',
    operator: '#0550ae',
  },
  dark: {
    keyword: '#ff7b72',
    string: '#a5d6ff',
    number: '#79c0ff',
    comment: '#8b949e',
    title: '#d2a8ff',
    attr: '#7ee787',
    variable: '#ffa657',
    type: '#ffa657',
    'built-in': '#79c0ff',
    meta: '#8b949e',
    operator: '#79c0ff',
  },
}

const buildCssVars = (theme: Theme): Record<string, string> => {
  const mode = theme.palette.mode === 'dark' ? 'dark' : 'light'
  const vars: Record<string, string> = {
    '--ab-text': theme.palette.text.primary,
    '--ab-text-secondary': theme.palette.text.secondary,
    '--ab-border': theme.palette.divider,
    '--ab-link': theme.palette.primary.main,
    '--ab-code-bg': mode === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.045)',
    '--ab-inline-code-bg': mode === 'dark' ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.06)',
  }
  Object.entries(TOKENS[mode]).forEach(([token, color]) => {
    vars[`--ab-token-${token}`] = color
  })
  return vars
}

// 变量名与 articleBody.css 里的 var(--ab-*) 一一对应，改动要两边一起改。
// 不需要类型断言：已实测 emotion 的 styled 回调接受 `--*` 这类自定义属性键
const Body = styled('div')(({ theme }) => buildCssVars(theme))

const ArticleBody = ({ content }: ArticleBodyProps) => {
  const html = useMemo(() => renderMarkdown(content || ''), [content])

  return (
    <ReadingColumn>
      <Body className="article-body" dangerouslySetInnerHTML={{ __html: html }} />
    </ReadingColumn>
  )
}

export default ArticleBody
