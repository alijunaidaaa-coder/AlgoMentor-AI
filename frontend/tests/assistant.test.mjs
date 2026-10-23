import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from './helpers/render.mjs'
import { analyzeCode, AnalysisApiError, checkHealth } from '../src/services/api.ts'
import { AssistantController, STARTER_CODE } from '../src/features/assistant/controller.ts'
import { parseAnalysisResponse, validateAnalysisInput } from '../src/features/assistant/contract.ts'

const { default: AnalysisResult } = await import('../src/features/assistant/AnalysisResult.tsx')
const { AssistantView } = await import('../src/features/assistant/AssistantPage.tsx')
const input = { code: 'int main() { return 0; }', action: 'explain', question: null }
const demo = {
  explanation: 'DEMO ONLY: no code-specific analysis.', suspected_issues: ['DEMO checklist only.'],
  suggested_improvements: ['DEMO example only.'], complexity_notes: null,
  action: 'explain', mode: 'demo', is_demo: true, notice: 'DEMO / MOCK: no AI model was called.',
}

test('API sends exactly the backend request schema, through configured service defaults', async t => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'http://127.0.0.1:8000/api/code/analyze')
    assert.equal(options.method, 'POST')
    assert.deepEqual(options.headers, { 'Content-Type': 'application/json' })
    assert.equal(options.credentials, 'omit')
    assert.equal(options.cache, 'no-store')
    assert.deepEqual(JSON.parse(options.body), input)
    return Response.json(demo)
  })
  assert.deepEqual(await analyzeCode(input), demo)
})

for (const action of ['explain', 'debug', 'improve']) {
  test(`API accepts valid ${action} response`, async t => {
    t.mock.method(globalThis, 'fetch', async () => Response.json({ ...demo, action }))
    assert.equal((await analyzeCode({ ...input, action })).action, action)
  })
}

for (const [status, message] of [[408, /timed out/], [413, /too large/], [422, /rejected/], [429, /Too many/], [502, /invalid or incomplete/], [503, /unavailable or not configured/], [504, /timed out/], [500, /could not complete/]]) {
  test(`API maps HTTP ${status} to a useful safe message`, async t => {
    t.mock.method(globalThis, 'fetch', async () => new Response('sensitive upstream text', { status }))
    await assert.rejects(analyzeCode(input), error => {
      assert.equal(error.status, status)
      assert.match(error.message, message)
      assert.ok(!error.message.includes('sensitive upstream'))
      return true
    })
  })
}

test('network failure reports backend setup guidance', async t => {
  t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('internal network detail') })
  await assert.rejects(analyzeCode(input), error => error.kind === 'unavailable' && /Start FastAPI/.test(error.message) && !error.message.includes('internal'))
})

test('timeout aborts fetch and returns a useful error', async t => {
  let signal
  t.mock.method(globalThis, 'fetch', (_, options) => new Promise((resolve, reject) => {
    signal = options.signal
    signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true })
  }))
  await assert.rejects(analyzeCode(input, { timeoutMs: 10 }), error => error.kind === 'timeout')
  assert.equal(signal.aborted, true)
})

test('caller cancellation aborts fetch without being called a timeout', async t => {
  const controller = new AbortController()
  t.mock.method(globalThis, 'fetch', (_, options) => new Promise((resolve, reject) => {
    options.signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true })
  }))
  const promise = analyzeCode(input, { signal: controller.signal })
  controller.abort()
  await assert.rejects(promise, error => error.kind === 'cancelled')
})

for (const data of [null, {}, { ...demo, is_demo: false }, { ...demo, mode: 'gemini' }, { ...demo, mode: 'unrecognized' }, { ...demo, action: 'debug' }, { ...demo, explanation: '' }, { ...demo, suspected_issues: 'wrong' }, { ...demo, suggested_improvements: Array(11).fill('x') }, { ...demo, complexity_notes: 42 }, { ...demo, notice: null }]) {
  test(`API rejects malformed or inconsistent response ${JSON.stringify(data).slice(0, 70)}`, async t => {
    t.mock.method(globalThis, 'fetch', async () => Response.json(data))
    await assert.rejects(analyzeCode(input), error => error.kind === 'invalid-response')
  })
}

test('invalid JSON response is safely rejected', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response('not JSON'))
  await assert.rejects(analyzeCode(input), error => error.kind === 'invalid-response')
})

test('validation matches character and UTF-8 request limits without sending invalid input', async t => {
  let calls = 0
  t.mock.method(globalThis, 'fetch', async () => { calls++; return Response.json(demo) })
  for (const changes of [{ code: ' ' }, { code: 'x'.repeat(20001) }, { question: '?'.repeat(2001) }, { action: 'execute' }, { code: '😀'.repeat(17000) }]) {
    await assert.rejects(analyzeCode({ ...input, ...changes }), error => error.kind === 'validation')
  }
  assert.equal(calls, 0)
  assert.deepEqual(validateAnalysisInput({ ...input, code: 'x'.repeat(20000), question: '?'.repeat(2000) }), {})
  assert.deepEqual(validateAnalysisInput({ ...input, code: '😀'.repeat(10000) }), {})
})

test('health check remains functional through the API service', async t => {
  t.mock.method(globalThis, 'fetch', async url => {
    assert.equal(url, 'http://127.0.0.1:8000/api/health')
    return Response.json({ status: 'ok' })
  })
  await checkHealth(new AbortController().signal)
})

test('controller prevents duplicate submissions, locks edits, and retains submitted snapshot', async () => {
  let finish
  let calls = 0
  const controller = new AssistantController(async () => { calls++; return await new Promise(resolve => { finish = resolve }) })
  const notices = []
  const unsubscribe = controller.subscribe(() => notices.push(controller.getSnapshot().pending))
  controller.edit({ code: input.code, question: 'Explain this.' })
  const first = controller.submit()
  await controller.submit()
  controller.edit({ code: 'ignored while pending' })
  assert.equal(calls, 1)
  assert.equal(controller.getSnapshot().pending, true)
  assert.equal(controller.getSnapshot().code, input.code)
  finish(demo)
  await first
  assert.equal(controller.getSnapshot().pending, false)
  assert.equal(controller.getSnapshot().result.response, demo)
  controller.edit({ code: 'a new draft' })
  assert.equal(controller.getSnapshot().result.submitted.code, input.code)
  assert.ok(notices.includes(true))
  unsubscribe()
})

test('controller validates before submission and preserves inputs on failures', async () => {
  let calls = 0
  const controller = new AssistantController(async () => { calls++; throw new AnalysisApiError('Backend unavailable.', 'unavailable') })
  controller.edit({ code: ' ', question: 'keep me' })
  await controller.submit()
  assert.equal(calls, 0)
  assert.ok(controller.getSnapshot().errors.code)
  controller.edit({ code: input.code })
  await controller.submit()
  assert.equal(controller.getSnapshot().error, 'Backend unavailable.')
  assert.equal(controller.getSnapshot().code, input.code)
  assert.equal(controller.getSnapshot().question, 'keep me')
  assert.equal(controller.getSnapshot().pending, false)
})

test('controller cancellation ignores late results and allows a new request', async () => {
  const resolvers = []
  const signals = []
  const controller = new AssistantController((_, options) => new Promise(resolve => { resolvers.push(resolve); signals.push(options.signal) }))
  const first = controller.submit()
  controller.cancel()
  assert.equal(signals[0].aborted, true)
  const second = controller.submit()
  resolvers[0](demo)
  await first
  assert.equal(controller.getSnapshot().result, null)
  assert.equal(controller.getSnapshot().pending, true)
  resolvers[1](demo)
  await second
  assert.equal(controller.getSnapshot().result.response, demo)
})

for (const mode of ['nebius', 'gemini']) test(`${mode} real response metadata is accepted but never mislabeled as a demo`, () => {
  const real = { ...demo, mode, is_demo: false, notice: 'AI-generated static review.' }
  assert.deepEqual(parseAnalysisResponse(real, 'explain'), real)
  const html = renderToStaticMarkup(createElement(AnalysisResult, { result: { response: real, submitted: input } }))
  assert.match(html, /AI-generated static review/)
  assert.ok(!html.includes('demonstration only'))
})

test('actual result component prominently labels demo and renders every structured section', () => {
  const html = renderToStaticMarkup(createElement(AnalysisResult, { result: { response: demo, submitted: input } }))
  for (const text of ['DEMO / MOCK', 'demonstration only', 'No real AI analysis', 'Explanation', 'Suspected issues', 'Suggested improvements', 'Complexity notes', 'No complexity assessment', demo.explanation]) assert.ok(html.includes(text))
})

test('code, question, and model output render as escaped text, never HTML', () => {
  const unsafe = '<script>alert("x")</script><img src=x onerror=alert(1)>'
  const response = { ...demo, explanation: unsafe, suspected_issues: [unsafe], suggested_improvements: [unsafe], complexity_notes: unsafe, notice: unsafe }
  const html = renderToStaticMarkup(createElement(AnalysisResult, { result: { response, submitted: { ...input, code: unsafe, question: unsafe } } }))
  assert.ok(!html.includes('<script>'))
  assert.ok(!html.includes('<img'))
  assert.ok(html.includes('&lt;script&gt;'))
})

test('empty issue/improvement lists have useful fallback text', () => {
  const response = { ...demo, suspected_issues: [], suggested_improvements: [] }
  const html = renderToStaticMarkup(createElement(AnalysisResult, { result: { response, submitted: input } }))
  assert.match(html, /No suspected issues were reported/)
  assert.match(html, /No improvements were reported/)
})

test('actual form includes starter code, labels, all actions, and optional question', () => {
  const controller = new AssistantController()
  assert.equal(controller.getSnapshot().code, STARTER_CODE)
  const html = renderToStaticMarkup(createElement(AssistantView, { state: controller.getSnapshot(), controller }))
  for (const text of ['C++ AI Assistant', 'C++ source code', 'Optional question', 'Explain', 'Debug', 'Improve', 'Offline demo', 'id="assistant-code"', 'id="assistant-question"']) assert.ok(html.includes(text))
})

test('loading view disables submissions and exposes an accessible status', () => {
  const controller = new AssistantController()
  const state = { ...controller.getSnapshot(), pending: true }
  const html = renderToStaticMarkup(createElement(AssistantView, { state, controller }))
  assert.match(html, /<fieldset disabled=""/)
  assert.match(html, /role="status"/)
  assert.match(html, /Analyzing/)
  assert.match(html, /aria-busy="true"/)
})

test('error view renders field validation, preserved inputs, and alert text safely', () => {
  const controller = new AssistantController()
  const state = { ...controller.getSnapshot(), error: 'Cannot reach the backend.', errors: { code: '<img src=x>' } }
  const html = renderToStaticMarkup(createElement(AssistantView, { state, controller }))
  assert.match(html, /role="alert"/)
  assert.match(html, /Your inputs are preserved/)
  assert.match(html, /aria-invalid="true"/)
  assert.ok(html.includes('&lt;img src=x&gt;'))
  assert.ok(!html.includes('<img'))
})
