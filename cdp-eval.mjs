// 临时 CDP 验收脚本 —— 验收后删除，不提交。
// 用法:
//   node cdp-eval.mjs "<js表达式>"            # 求值并打印结果
//   node cdp-eval.mjs --fps [ms]              # 采样 RAF 帧率
//   node cdp-eval.mjs --screenshot out.png    # 截图存盘
import { writeFileSync } from 'node:fs'

const list = await (await fetch('http://127.0.0.1:9222/json/list')).json()
const page = list.find((t) => t.type === 'page')
if (!page) {
  console.error('no page target')
  process.exit(1)
}
const ws = new WebSocket(page.webSocketDebuggerUrl)
let id = 0
const pending = new Map()
const send = (method, params) =>
  new Promise((res) => {
    const i = ++id
    pending.set(i, res)
    ws.send(JSON.stringify({ id: i, method, params }))
  })
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data)
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m.result)
    pending.delete(m.id)
  }
})
await new Promise((r) => ws.addEventListener('open', r))

const mode = process.argv[2]
if (mode === '--screenshot') {
  const r = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync(process.argv[3], Buffer.from(r.data, 'base64'))
  console.log('saved', process.argv[3])
} else if (mode === '--clip') {
  // node cdp-eval.mjs --clip x y w h out.png scale
  const [x, y, w, h] = process.argv.slice(3, 7).map(Number)
  const out = process.argv[7]
  const scale = Number(process.argv[8]) || 1
  const r = await send('Page.captureScreenshot', {
    format: 'png',
    clip: { x, y, width: w, height: h, scale },
    captureBeyondViewport: true,
  })
  writeFileSync(out, Buffer.from(r.data, 'base64'))
  console.log('saved', out)
} else if (mode === '--call') {
  // node cdp-eval.mjs --call <Domain.method> '<json params>'
  const method = process.argv[3]
  const params = process.argv[4] ? JSON.parse(process.argv[4]) : {}
  const r = await send(method, params)
  console.log(JSON.stringify(r ?? {}, null, 2))
} else if (mode === '--fps') {
  const dur = Number(process.argv[3]) || 3000
  const expr = `new Promise(function(resolve){
    var frames = 0; var start = performance.now();
    function tick(t){
      frames++;
      if (t - start < ${dur}) { requestAnimationFrame(tick); }
      else { resolve({ fps: +(frames / ((t - start)/1000)).toFixed(1), frames: frames, ms: +(t - start).toFixed(0) }); }
    }
    requestAnimationFrame(tick);
  })`
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })
  console.log(JSON.stringify(r.result?.value ?? r, null, 2))
} else {
  const r = await send('Runtime.evaluate', {
    expression: process.argv[2],
    returnByValue: true,
    awaitPromise: true,
  })
  console.log(JSON.stringify(r.result?.value ?? r, null, 2))
}
ws.close()
