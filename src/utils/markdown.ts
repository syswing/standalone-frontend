import MarkdownIt from 'markdown-it'
import mk from '@traptitech/markdown-it-katex'
import anchor from 'markdown-it-anchor'
import GithubSlugger from 'github-slugger'
import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import dockerfile from 'highlight.js/lib/languages/dockerfile'
import yaml from 'highlight.js/lib/languages/yaml'
import ini from 'highlight.js/lib/languages/ini'
import nginx from 'highlight.js/lib/languages/nginx'
import json from 'highlight.js/lib/languages/json'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'
import css from 'highlight.js/lib/languages/css'
import sql from 'highlight.js/lib/languages/sql'
import python from 'highlight.js/lib/languages/python'
import java from 'highlight.js/lib/languages/java'
import markdown from 'highlight.js/lib/languages/markdown'
import 'katex/dist/katex.min.css'

const LANGUAGES = {
  bash,
  dockerfile,
  yaml,
  ini,
  nginx,
  json,
  javascript,
  typescript,
  xml,
  css,
  sql,
  python,
  java,
  markdown,
}

Object.entries(LANGUAGES).forEach(([name, language]) => {
  hljs.registerLanguage(name, language)
})

const highlight = (code: string, language: string): string => {
  // 语言没写或没注册就返回空串，交给 markdown-it 自己转义。
  // 不上 highlightAuto：它要遍历全部已注册语言，既慢又结果不确定。
  if (!language || !hljs.getLanguage(language)) return ''
  const { value } = hljs.highlight(code, { language, ignoreIllegals: true })
  // 以 <pre 开头，markdown-it 会把这个整块当 html_block 原样输出
  return `<pre class="hljs"><code>${value}</code></pre>`
}

// 站点自身 host，用于判断外链；模块内算一次
const SITE_HOST = typeof window === 'undefined' ? '' : window.location.host

const isExternalLink = (href: string): boolean => {
  if (!/^https?:\/\//i.test(href)) return false
  try {
    return new URL(href).host !== SITE_HOST
  } catch {
    return false
  }
}

const normalizeKatexDelimiters = (content: string): string =>
  content
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, formula) => `$$${formula}$$`)
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, formula) => `$${formula}$`)

const markdownIt = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  highlight,
})

markdownIt.use(mk, { throwOnError: false, errorColor: '#cc0000' })

// slugger 必须是模块级单例 + 每次渲染前 reset()：
// markdown-it-anchor 的 slugify 是装到实例上的一次性配置，拿不到当次调用的 env，
// 没法把「每次新建的 slugger」注进去。
const slugger = new GithubSlugger()

markdownIt.use(anchor, {
  slugify: (text: string) => slugger.slug(text),
  permalink: anchor.permalink.linkInsideHeader({
    symbol: '#',
    placement: 'before',
    ariaHidden: true,
  }),
})

const defaultLinkOpen = markdownIt.renderer.rules.link_open

markdownIt.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const href = tokens[idx].attrGet('href') || ''
  if (isExternalLink(href)) {
    tokens[idx].attrSet('target', '_blank')
    tokens[idx].attrSet('rel', 'noopener noreferrer')
  }
  if (defaultLinkOpen) return defaultLinkOpen(tokens, idx, options, env, self)
  return self.renderToken(tokens, idx, options)
}

export const renderMarkdown = (content: string): string => {
  slugger.reset()
  return markdownIt.render(normalizeKatexDelimiters(content || ''))
}
