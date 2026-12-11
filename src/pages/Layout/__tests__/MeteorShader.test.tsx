import React from 'react'
import { render } from '@testing-library/react'
import MeteorShader from '../MeteorShader'

// 受控 RAF 调度器：advance(ms) 推进模拟时钟并触发当前挂起的回调。
let rafQueue: Array<(t: number) => void> = []
let clock = 0

function advance(ms: number) {
  clock += ms
  const due = rafQueue
  rafQueue = []
  due.forEach((cb) => cb(clock))
}

// 保存原始全局，测试覆盖后在 afterEach 恢复，避免污染其他测试文件。
const originalRAF = global.requestAnimationFrame
const originalCancelRAF = global.cancelAnimationFrame
const originalResizeObserver = global.ResizeObserver

describe('MeteorShader', () => {
  beforeEach(() => {
    // jsdom 无 WebGL：强制 getContext 返回 null，验证组件的优雅降级路径
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null as any)
  })

  afterEach(() => {
    jest.restoreAllMocks()
    global.requestAnimationFrame = originalRAF
    global.cancelAnimationFrame = originalCancelRAF
    global.ResizeObserver = originalResizeObserver
  })

  it('WebGL 不可用时渲染 canvas 且不抛错', () => {
    const { container } = render(<MeteorShader />)
    expect(container.querySelector('canvas')).toBeInTheDocument()
  })

  describe('绘制节流', () => {
    let drawArrays: jest.Mock
    let uniform1f: jest.Mock

    beforeEach(() => {
      clock = 0
      rafQueue = []
      drawArrays = jest.fn()
      uniform1f = jest.fn()

      jest.spyOn(performance, 'now').mockImplementation(() => clock)
      ;(global as any).requestAnimationFrame = (cb: (t: number) => void) => {
        rafQueue.push(cb)
        return rafQueue.length
      }
      ;(global as any).cancelAnimationFrame = jest.fn()
      ;(global as any).ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      }
      jest.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({
        width: 1440,
        height: 900,
        top: 0,
        left: 0,
        right: 1440,
        bottom: 900,
        x: 0,
        y: 0,
      } as DOMRect)

      // 极简 WebGL 替身：除计数方法外，任何方法都返回一个「真值对象」桩，
      // 让 createShader / createProgram / getShaderParameter 等检查通过。
      const gl: any = new Proxy(
        {},
        {
          get: (_t, prop) => {
            if (prop === 'drawArrays') return drawArrays
            if (prop === 'uniform1f') return uniform1f
            return () => ({})
          },
        }
      )
      jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(gl)
    })

    it('RAF 按显示器刷新率回调，但绘制被压到 ~30fps', () => {
      render(<MeteorShader />)
      for (let i = 0; i < 100; i++) advance(10)
      const draws = drawArrays.mock.calls.length
      expect(draws).toBeGreaterThanOrEqual(25)
      expect(draws).toBeLessThanOrEqual(35)
    })

    it('节流不影响 u_time：时间仍按真实时长推进', () => {
      render(<MeteorShader />)
      for (let i = 0; i < 100; i++) advance(10) // 共 1s
      const calls = uniform1f.mock.calls
      const lastTime = calls[calls.length - 1][1]
      expect(lastTime).toBeGreaterThan(0.9)
      expect(lastTime).toBeLessThanOrEqual(1.0)
    })
  })
})
