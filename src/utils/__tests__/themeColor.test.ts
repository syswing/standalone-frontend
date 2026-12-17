import { applyThemeColor } from '../themeColor'

const IOS_SAFARI_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
const ANDROID_CHROME_UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36'

const originalUserAgent = navigator.userAgent

const setUserAgent = (ua: string) => {
  Object.defineProperty(navigator, 'userAgent', { value: ua, configurable: true })
}

describe('applyThemeColor', () => {
  beforeEach(() => {
    document.head.querySelectorAll('meta[name="theme-color"]').forEach((el) => el.remove())
    setUserAgent(ANDROID_CHROME_UA)
  })

  afterAll(() => {
    setUserAgent(originalUserAgent)
  })

  it('uses transparent on iOS Safari so the toolbar glass shows the page background', () => {
    setUserAgent(IOS_SAFARI_UA)
    applyThemeColor('#ffffff')

    const meta = document.querySelector('meta[name="theme-color"]')
    expect(meta).not.toBeNull()
    expect(meta?.getAttribute('content')).toBe('transparent')
  })

  it('uses the given color on other browsers', () => {
    applyThemeColor('#0f172a')

    const metas = document.querySelectorAll('meta[name="theme-color"]')
    expect(metas).toHaveLength(1)
    expect(metas[0].getAttribute('content')).toBe('#0f172a')
  })
})
