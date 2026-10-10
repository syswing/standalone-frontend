import React from 'react'
import { render } from '@testing-library/react'
import PanelShader from '../PanelShader'

describe('PanelShader', () => {
  beforeEach(() => {
    // jsdom 无 WebGL：强制 getContext 返回 null，验证组件的优雅降级路径
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null as any)
  })

  it('WebGL 不可用时渲染 canvas 且不抛错', () => {
    const { container } = render(<PanelShader />)
    expect(container.querySelector('canvas')).toBeInTheDocument()
  })
})
