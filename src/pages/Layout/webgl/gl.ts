// 共享的 WebGL 着色器编译 / 链接工具，供 MusicBackground 与 PanelShader 复用。
export function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type)
  if (!shader) throw new Error('createShader failed')
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader)
    gl.deleteShader(shader)
    throw new Error(`Shader compile error: ${log}`)
  }
  return shader
}

export function createProgram(gl: WebGLRenderingContext, vs: string, ps: string): WebGLProgram {
  const vsh = compileShader(gl, gl.VERTEX_SHADER, vs)
  const fsh = compileShader(gl, gl.FRAGMENT_SHADER, ps)
  const prog = gl.createProgram()
  if (!prog) throw new Error('createProgram failed')
  gl.attachShader(prog, vsh)
  gl.attachShader(prog, fsh)
  gl.linkProgram(prog)
  const linked = gl.getProgramParameter(prog, gl.LINK_STATUS)
  // 链接完成后着色器对象即可释放，program 已保留编译结果；无论成功失败都删除以免泄漏。
  gl.deleteShader(vsh)
  gl.deleteShader(fsh)
  if (!linked) {
    const log = gl.getProgramInfoLog(prog)
    throw new Error(`Program link error: ${log}`)
  }
  return prog
}
