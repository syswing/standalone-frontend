import { renderMarkdown } from '../markdown'

describe('renderMarkdown', () => {
  describe('标题 id 与锚点', () => {
    test('中文标题直接用原字面做 id', () => {
      expect(renderMarkdown('# 前端部署')).toContain('id="前端部署"')
    })

    // 下面两条对齐设计文档里用真实数据反推得到的对照表
    test('大写被小写化、末尾空格被去掉', () => {
      expect(renderMarkdown('# 安装BOX64 ')).toContain('id="安装box64"')
    })

    test('全角括号被删掉、括号内的字保留', () => {
      expect(renderMarkdown('# 树莓派和我的blog（二）')).toContain('id="树莓派和我的blog二"')
    })

    test('重复标题第二个带 -1 后缀', () => {
      const html = renderMarkdown('# 标题\n\n# 标题')
      expect(html).toContain('id="标题"')
      expect(html).toContain('id="标题-1"')
    })

    test('标题左侧带 # 锚点链接', () => {
      const html = renderMarkdown('# 前端部署')
      expect(html).toContain('class="header-anchor"')
      expect(html).toContain('href="#前端部署"')
    })

    // 这条守「renderMarkdown 开头必须 slugger.reset()」：漏掉时第二次会产出 -1 后缀
    test('同一段内容连续渲染两次，产出一模一样', () => {
      const source = '# 甲\n\n## 乙\n\n# 甲'
      expect(renderMarkdown(source)).toEqual(renderMarkdown(source))
    })
  })

  describe('外链', () => {
    test('跨站 http(s) 链接加 target 与 rel', () => {
      const html = renderMarkdown('[x](https://example.com/a)')
      expect(html).toContain('target="_blank"')
      expect(html).toContain('rel="noopener noreferrer"')
    })

    test('站内相对链接不加 target', () => {
      expect(renderMarkdown('[x](/articles/y)')).not.toContain('target="_blank"')
    })

    test('同源绝对链接不加 target', () => {
      const same = `http://${window.location.host}/articles/y`
      expect(renderMarkdown(`[x](${same})`)).not.toContain('target="_blank"')
    })
  })

  describe('语法高亮', () => {
    test('标了 js 的围栏产出 hljs 与 hljs-keyword', () => {
      const html = renderMarkdown('```js\nconst a = 1\n```')
      expect(html).toContain('class="hljs"')
      expect(html).toContain('hljs-keyword')
    })

    test('不标语言的围栏不产出 hljs', () => {
      expect(renderMarkdown('```\nconst a = 1\n```')).not.toContain('hljs')
    })

    test('未注册语言的围栏不产出 hljs', () => {
      expect(renderMarkdown('```foolang\nconst a = 1\n```')).not.toContain('hljs')
    })

    test('代码块里的 HTML 被转义', () => {
      expect(renderMarkdown('```\n<script>alert(1)</script>\n```')).toContain('&lt;script&gt;')
    })
  })

  describe('公式', () => {
    test('$…$ 产出 katex', () => {
      expect(renderMarkdown('$a^2$')).toContain('katex')
    })

    test('\\(…\\) 经 normalizeKatexDelimiters 后产出 katex', () => {
      expect(renderMarkdown('\\(x\\)')).toContain('katex')
    })

    test('\\[…\\] 经 normalizeKatexDelimiters 后产出 katex', () => {
      expect(renderMarkdown('\\[x\\]')).toContain('katex')
    })
  })
})
