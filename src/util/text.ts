export function escapeHtml(value: any): string {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  } as Record<string, string>)[c])
}

export function escapeMarkdown(value: any): string {
  return String(value == null ? '' : value).replace(/([\\`*_{}\[\]<>|~])/g, '\\$1')
}

function escapeMarkdownLine(value: string): string {
  let out = escapeMarkdown(value)
  out = out.replace(/^(\s*)([#>+-])/, '$1\\$2')
  out = out.replace(/^(\s*\d+)([.)])/, '$1\\$2')
  return out
}

/**
 * 把插件自己生成的纯文本转换成 QQ 官方 Markdown。
 * 第一行作为标题，`【...】` 作为小节标题；正文中的 Markdown 特殊字符会被转义，
 * 避免玩家昵称 / 公告内容破坏排版。
 */
export function toQQMarkdown(text: string): string {
  const lines = String(text || '').replace(/\r\n/g, '\n').split('\n')
  const out: string[] = []
  let titleDone = false
  for (const raw of lines) {
    const line = raw.trimEnd()
    if (!titleDone && line.trim()) {
      out.push('## ' + escapeMarkdown(line.trim()))
      titleDone = true
      continue
    }
    const section = /^【(.+)】$/.exec(line.trim())
    if (section) {
      out.push('#### ' + escapeMarkdown(section[1]))
      continue
    }
    if (/^[━—─-]{3,}$/.test(line.trim())) {
      out.push('---')
      continue
    }
    if (!line.trim()) {
      out.push('')
      continue
    }
    // 保留网址（下载链接 / 直播间链接），其余文本转义。
    const urlPattern = /(https?:\/\/[^\s]+)/g
    const pieces = line.split(urlPattern)
    out.push(pieces.map((piece, i) => (i % 2 === 1 ? piece : escapeMarkdownLine(piece))).join(''))
  }
  return out.join('\n').trim()
}

export function chunkTextByLines(text: string, maxChars: number): string[] {
  const normalized = String(text || '').replace(/\r\n/g, '\n')
  if (!normalized.trim()) return ['']
  const lines = normalized.split('\n')
  const pages: string[] = []
  let buf = ''
  const push = () => {
    if (buf.trim()) pages.push(buf.replace(/^\n+|\n+$/g, ''))
    buf = ''
  }
  for (const line of lines) {
    if (line.length > maxChars) {
      push()
      for (let i = 0; i < line.length; i += maxChars) {
        pages.push(line.slice(i, i + maxChars))
      }
      continue
    }
    if (buf && buf.length + line.length + 1 > maxChars) push()
    buf += (buf ? '\n' : '') + line
  }
  push()
  return pages.length ? pages : ['']
}

/** 用于规则正文的极简 Markdown → 安全 HTML（仅支持标题、粗体、列表、段落）。 */
export function markdownToSafeHtml(markdown: string): string {
  const escaped = escapeHtml(markdown)
  const lines = escaped.split(/\r?\n/)
  const out: string[] = []
  let listOpen: 'ul' | 'ol' | null = null
  const closeList = () => {
    if (listOpen) {
      out.push(`</${listOpen}>`)
      listOpen = null
    }
  }
  const inline = (s: string) => s
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) {
      closeList()
      continue
    }
    const heading = /^(#{1,6})\s+(.+)$/.exec(trimmed)
    if (heading) {
      closeList()
      const level = Math.min(6, Math.max(2, heading[1].length))
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`)
      continue
    }
    const ul = /^[-*]\s+(.+)$/.exec(trimmed)
    const ol = /^\d+[.)]\s+(.+)$/.exec(trimmed)
    if (ul || ol) {
      const wanted = ul ? 'ul' : 'ol'
      if (listOpen !== wanted) {
        closeList()
        out.push(`<${wanted}>`)
        listOpen = wanted
      }
      out.push(`<li>${inline((ul || ol)![1])}</li>`)
      continue
    }
    closeList()
    out.push(`<p>${inline(trimmed)}</p>`)
  }
  closeList()
  return out.join('\n')
}
