/**
 * 根据屏幕宽度计算响应式字体大小
 * @param baseSize 基础字体大小（px）
 * @param minSize 最小字体大小（px）
 * @param maxSize 最大字体大小（px）
 * @param screenWidth 当前屏幕宽度
 * @returns 计算后的字体大小（px）
 */
export const getResponsiveFontSize = (
  baseSize: number,
  minSize: number = baseSize * 0.75,
  maxSize: number = baseSize * 1.25,
  screenWidth: number = window.innerWidth
): number => {
  // 定义断点
  const breakpoints = {
    mobile: 600,
    tablet: 960,
    desktop: 1280,
    large: 1920,
  }

  let fontSize = baseSize

  if (screenWidth < breakpoints.mobile) {
    // 移动端：使用最小字体
    fontSize = minSize
  } else if (screenWidth < breakpoints.tablet) {
    // 平板端：线性插值
    const ratio = (screenWidth - breakpoints.mobile) / (breakpoints.tablet - breakpoints.mobile)
    fontSize = minSize + (baseSize - minSize) * ratio
  } else if (screenWidth < breakpoints.desktop) {
    // 桌面端：使用基础字体
    fontSize = baseSize
  } else if (screenWidth < breakpoints.large) {
    // 大屏幕：线性插值
    const ratio = (screenWidth - breakpoints.desktop) / (breakpoints.large - breakpoints.desktop)
    fontSize = baseSize + (maxSize - baseSize) * ratio
  } else {
    // 超大屏幕：使用最大字体
    fontSize = maxSize
  }

  return Math.round(fontSize)
}

/**
 * 生成响应式字体大小的样式对象
 */
export const responsiveFontSizes = {
  h1: (screenWidth: number) => getResponsiveFontSize(48, 32, 64, screenWidth),
  h2: (screenWidth: number) => getResponsiveFontSize(40, 28, 52, screenWidth),
  h3: (screenWidth: number) => getResponsiveFontSize(32, 24, 42, screenWidth),
  h4: (screenWidth: number) => getResponsiveFontSize(28, 20, 36, screenWidth),
  h5: (screenWidth: number) => getResponsiveFontSize(24, 18, 30, screenWidth),
  h6: (screenWidth: number) => getResponsiveFontSize(20, 16, 26, screenWidth),
  body1: (screenWidth: number) => getResponsiveFontSize(16, 14, 18, screenWidth),
  body2: (screenWidth: number) => getResponsiveFontSize(14, 12, 16, screenWidth),
  caption: (screenWidth: number) => getResponsiveFontSize(12, 10, 14, screenWidth),
}