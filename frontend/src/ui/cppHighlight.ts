export type TokenKind = 'keyword' | 'type' | 'number' | 'string' | 'comment' | 'preproc' | 'punct' | 'plain'

export interface Token {
  text: string
  kind: TokenKind
}

const KEYWORDS = new Set([
  'if', 'else', 'for', 'while', 'do', 'return', 'break', 'continue', 'const', 'static_cast',
  'class', 'struct', 'public', 'private', 'protected', 'namespace', 'using', 'new', 'delete',
  'nullptr', 'sizeof', 'true', 'false', 'switch', 'case', 'default', 'this', 'virtual', 'operator',
])

const TYPES = new Set([
  'int', 'bool', 'char', 'double', 'float', 'long', 'short', 'void', 'auto', 'unsigned', 'signed',
  'size_t', 'string', 'vector',
])

const PUNCT = new Set('{}()[];,<>&*+-/=!?:.~%^|'.split(''))

export function highlightLine(line: string): Token[] {
  const tokens: Token[] = []
  let index = 0
  const push = (text: string, kind: TokenKind) => {
    if (text) tokens.push({ text, kind })
  }

  while (index < line.length) {
    const rest = line.slice(index)
    if (rest.startsWith('//')) {
      push(rest, 'comment')
      break
    }
    if (rest.startsWith('/*')) {
      const end = rest.indexOf('*/')
      const comment = end === -1 ? rest : rest.slice(0, end + 2)
      push(comment, 'comment')
      index += comment.length
      continue
    }
    const quote = rest[0]
    if (quote === '"' || quote === "'") {
      let cursor = 1
      while (cursor < rest.length) {
        if (rest[cursor] === '\\') { cursor += 2; continue }
        if (rest[cursor] === quote) { cursor += 1; break }
        cursor += 1
      }
      push(rest.slice(0, cursor), 'string')
      index += cursor
      continue
    }
    if (rest[0] === '#' && (index === 0 || /^\s*$/.test(line.slice(0, index)))) {
      const match = /^#\s*[A-Za-z_]+/.exec(rest)
      const text = match ? match[0] : '#'
      push(text, 'preproc')
      index += text.length
      continue
    }
    const ident = /^[A-Za-z_][A-Za-z0-9_]*/.exec(rest)
    if (ident) {
      const word = ident[0]
      push(word, KEYWORDS.has(word) ? 'keyword' : TYPES.has(word) ? 'type' : 'plain')
      index += word.length
      continue
    }
    const number = /^\d+/.exec(rest)
    if (number) {
      push(number[0], 'number')
      index += number[0].length
      continue
    }
    if (PUNCT.has(rest[0])) {
      push(rest[0], 'punct')
      index += 1
      continue
    }
    push(rest[0], 'plain')
    index += 1
  }
  return tokens
}
