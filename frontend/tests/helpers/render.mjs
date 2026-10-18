import { registerHooks } from 'node:module'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

// Use the installed compiler to render actual TSX components in Node tests.
// Browser behavior is tested through the controller/API; no DOM library added.
registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.css')) return { format: 'module', source: 'export {}', shortCircuit: true }
    if (url.endsWith('.tsx')) {
      const source = readFileSync(new URL(url), 'utf8')
      return { format: 'module', source: ts.transpileModule(source, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText, shortCircuit: true }
    }
    return nextLoad(url, context)
  },
})

export { renderToStaticMarkup } from 'react-dom/server'
