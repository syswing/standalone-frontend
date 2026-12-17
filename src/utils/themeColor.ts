export const isIOSSafari = (): boolean => {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  const isIOS = /iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  if (!isIOS) return false
  if ((navigator as Navigator & { standalone?: boolean }).standalone) return false
  if (!/Version\//.test(ua) || !/Safari\//.test(ua)) return false
  return !/CriOS|FxiOS|EdgiOS|OPiOS|MicroMessenger|QQ\//.test(ua)
}

// iOS Safari 会用 theme-color 给底部工具栏铺纯色，在背景图上形成明显分界线；
// 设为 transparent 让工具栏毛玻璃透出页面背景
export const applyThemeColor = (color: string): void => {
  let meta = document.querySelector('meta[name="theme-color"]')
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute('name', 'theme-color')
    document.head.appendChild(meta)
  }
  meta.setAttribute('content', isIOSSafari() ? 'transparent' : color)
}
