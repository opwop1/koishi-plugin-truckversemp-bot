import { Context, h, Logger, Session } from 'koishi'
import { createHash } from 'node:crypto'
import { Config, OutputKey } from '../config'
import { escapeMarkdown, toQQMarkdown } from '../util/text'

export interface ButtonDef {
  label: string
  command?: string
  href?: string
  primary?: boolean
}

export type ButtonRows = ButtonDef[][]

export interface DeliverOptions {
  kind: OutputKey
  text: string
  imageOnly?: boolean
  image?: () => string | Promise<string> | undefined
  caption?: string
  buttons?: ButtonRows
  options?: { image?: boolean; text?: boolean; [key: string]: any }
}

export interface RenderedCard {
  buffer: Buffer
  width: number
  height: number
}

const QQ_PLATFORMS = ['qq', 'qqguild']
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024
const MAX_BUTTON_ROWS = 5
const BUTTONS_PER_ROW = 2
const MSG_TIMEOUT = 5 * 60 * 1000 - 2000
let renderQueue: Promise<any> = Promise.resolve()

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = renderQueue.then(task, task)
  renderQueue = run.then(() => undefined, () => undefined)
  return run
}

export function isQQOfficial(session: Session): boolean {
  const platform = String(session?.platform || '')
  if (QQ_PLATFORMS.includes(platform)) return true
  const botPlatform = String((session as any)?.bot?.platform || '')
  return QQ_PLATFORMS.includes(botPlatform)
}

function getPuppeteer(ctx: Context): any {
  try {
    const svc = typeof (ctx as any).get === 'function' ? (ctx as any).get('puppeteer') : null
    if (svc) return svc
  } catch {}
  return (ctx as any).puppeteer
}

async function renderCard(ctx: Context, html: string): Promise<RenderedCard | null> {
  const puppeteer = getPuppeteer(ctx)
  if (!puppeteer || typeof puppeteer.page !== 'function') return null
  return enqueue(async () => {
    let page: any
    try {
      page = await puppeteer.page()
      await page.setViewport({ width: 960, height: 900, deviceScaleFactor: 1.5 })
      await page.setContent(html, { waitUntil: 'domcontentloaded', timeout: 15000 })
      await page.waitForFunction(
        () => Array.from(document.images || []).every((img: any) => img.complete),
        { timeout: 5000 },
      ).catch(() => undefined)
      await page.evaluate(() => (document as any).fonts?.ready).catch(() => undefined)
      const container = typeof page.$ === 'function' ? await page.$('.page') : null
      const box = container && typeof container.boundingBox === 'function'
        ? await container.boundingBox()
        : null
      let buffer: Buffer
      let size: { width: number; height: number }
      if (box && container) {
        // 按实际内容容器截图，避免 fullPage 至少截到视口高度而在底部留下大片空白
        size = { width: Math.max(1, Math.ceil(box.width)), height: Math.max(1, Math.ceil(box.height)) }
        if (size.height > 800) {
          await page.setViewport({ width: 960, height: size.height, deviceScaleFactor: 1.5 })
        }
        buffer = Buffer.from(await container.screenshot({ type: 'jpeg', quality: 92 }))
      } else {
        size = await page.evaluate(() => ({
          width: Math.max(1, document.documentElement.scrollWidth),
          height: Math.max(1, document.documentElement.scrollHeight),
        }))
        buffer = Buffer.from(await page.screenshot({
          type: 'jpeg',
          quality: 92,
          fullPage: true,
          captureBeyondViewport: true,
        }))
      }
      if (!buffer.length) return null
      return { buffer, width: size.width, height: size.height }
    } finally {
      try { await page?.close() } catch {}
    }
  })
}

function markdownBlock(text: string) {
  return h('qq:markdown', {}, [h.text(text)])
}

function buildButtonGroup(rows?: ButtonRows) {
  const buttons = (rows || []).flat()
    .filter((b) => b && b.label && (b.command || b.href))
    .slice(0, 5)
  if (!buttons.length) return null
  const children: any[] = []
  for (const b of buttons) {
    if (b.href) {
      if (!/^https?:\/\//i.test(b.href)) continue
      children.push(h('button', {
        type: 'link',
        href: b.href,
        class: b.primary ? 'primary' : '',
      }, b.label))
    } else {
      children.push(h('button', {
        type: 'input',
        text: b.command,
        class: b.primary ? 'primary' : '',
      }, b.label))
    }
  }
  if (!children.length) return null
  return h('button-group', {}, children)
}

function validButton(b: ButtonDef | undefined | null) {
  if (!b || !b.label) return false
  if (b.href) return /^https?:\/\//i.test(b.href)
  return !!b.command
}

/**
 * QQ 官方键盘每行最多 5 个按钮，但一行 5 个会把文字压缩成「定...」「运...」。
 * 统一按每行 2 个重新分行，最多 5 行。
 */
function chunkButtonRows(rows?: ButtonRows): ButtonDef[][] {
  const out: ButtonDef[][] = []
  for (const row of rows || []) {
    const valid = (row || []).filter(validButton)
    for (let i = 0; i < valid.length && out.length < MAX_BUTTON_ROWS; i += BUTTONS_PER_ROW) {
      out.push(valid.slice(i, i + BUTTONS_PER_ROW))
    }
    if (out.length >= MAX_BUTTON_ROWS) break
  }
  return out
}

function nativeButton(button: ButtonDef) {
  const isLink = !!button.href
  return {
    render_data: {
      label: String(button.label),
      visited_label: String(button.label),
      style: button.primary ? 1 : 0,
    },
    action: {
      type: isLink ? 0 : 2,
      permission: { type: 2 },
      data: String(isLink ? button.href : button.command || ''),
    },
  }
}

function buildQQKeyboard(rows?: ButtonRows) {
  const chunked = chunkButtonRows(rows)
  const keyboardRows = chunked
    .map((row) => ({ buttons: row.map(nativeButton) }))
    .filter((row) => row.buttons.length)
  return keyboardRows.length ? { content: { rows: keyboardRows } } : null
}

/**
 * QQ 适配器的元素层无法在同一个 button-group 内精确换行：
 * <br> 不生效，每个 button-group 又会插入空行。因此按钮需要分行时直接发送
 * 原生 markdown + keyboard payload；失败时调用方仍会回退到元素层。
 */
async function sendQQMarkdown(session: Session, markdown: string, rows?: ButtonRows): Promise<boolean> {
  const bot: any = (session as any).bot
  const internal = bot?.internal
  if (!internal) return false
  const data: any = {
    msg_type: 2,
    markdown: { content: markdown || ' ' },
  }
  const keyboard = buildQQKeyboard(rows)
  if (keyboard) data.keyboard = keyboard

  const now = Date.now()
  if ((session as any).messageId && (session as any).timestamp
    && now - Number((session as any).timestamp) < MSG_TIMEOUT) {
    ;(session as any).seq = (Number((session as any).seq) || 0) + 1
    data.msg_id = (session as any).messageId
    data.msg_seq = (session as any).seq
  } else if ((session as any).qq?.id && (session as any).timestamp
    && now - Number((session as any).timestamp) < MSG_TIMEOUT) {
    data.event_id = (session as any).qq.id
  }

  try {
    if ((session as any).isDirect) {
      if (typeof internal.sendPrivateMessage !== 'function') return false
      await internal.sendPrivateMessage((session as any).channelId, data)
    } else {
      if (typeof internal.sendMessage !== 'function') return false
      await internal.sendMessage((session as any).channelId, data)
    }
    return true
  } catch {
    return false
  }
}

async function uploadQQImage(session: Session, card: RenderedCard): Promise<string | null> {
  const bot: any = (session as any).bot
  const http = bot?.http
  if (!http || typeof http.post !== 'function' || typeof http.put !== 'function') return null
  if (card.buffer.length > MAX_UPLOAD_BYTES) return null
  const base = String(bot?.config?.endpoint || 'https://api.bot.qq.com/').replace(/\/+$/, '')
  const md5 = createHash('md5').update(card.buffer).digest('hex')
  const sha1 = createHash('sha1').update(card.buffer).digest('hex')
  const contentType = 'image/jpeg'
  const fileName = `tvmp_${Date.now()}.jpg`
  try {
    const prepared = await http.post(`${base}/v2/media-images/prepare`, {
      file_name: fileName,
      file_size: card.buffer.length,
      content_type: contentType,
      md5,
      sha1,
    }, { timeout: 12000 })
    const uploadId = prepared?.upload_id
    const presignedUrl = prepared?.presigned_url
    if (!uploadId || !presignedUrl) return null
    await http.put(presignedUrl, card.buffer, {
      headers: { 'Content-Type': contentType },
      timeout: 15000,
    })
    const completed = await http.post(`${base}/v2/media-images/complete`, {
      upload_id: uploadId,
      md5,
    }, { timeout: 12000 })
    const url = String(completed?.url || '')
    if (!url) return null
    if (!/^(https?:\/\/|qqbot-media:\/\/)/i.test(url)) return null
    return url
  } catch {
    return null
  }
}

async function qqText(session: Session, config: Config, opts: DeliverOptions) {
  if (config.qqOfficial?.markdown) {
    const markdown = toQQMarkdown(opts.text)
    const rows = config.qqOfficial?.buttons ? opts.buttons : undefined
    if (await sendQQMarkdown(session, markdown, rows)) return undefined
    const fragment: any[] = [markdownBlock(markdown)]
    if (config.qqOfficial?.buttons) {
      const group = buildButtonGroup(opts.buttons)
      if (group) fragment.push(group)
    }
    return fragment
  }
  return opts.text
}

async function qqImage(session: Session, config: Config, opts: DeliverOptions, card: RenderedCard) {
  const markdown = !!config.qqOfficial?.markdown
  const buttonsOn = markdown && !!config.qqOfficial?.buttons
  const caption = opts.caption ? escapeMarkdown(opts.caption) : ''
  if (markdown && config.qqOfficial?.inlineImage) {
    const url = await uploadQQImage(session, card)
    if (url) {
      const lines: string[] = []
      if (caption) lines.push(caption)
      lines.push(`![TruckverseMP 卡片 #${Math.round(card.width)}px #${Math.round(card.height)}px](${url})`)
      const markdown = lines.join('\n')
      const rows = buttonsOn ? opts.buttons : undefined
      if (await sendQQMarkdown(session, markdown, rows)) return undefined
      const fragment: any[] = [markdownBlock(markdown)]
      if (buttonsOn) {
        const group = buildButtonGroup(opts.buttons)
        if (group) fragment.push(group)
      }
      return fragment
    }
  }
  if (!markdown) return h.image(card.buffer, 'image/jpeg')
  const fragment: any[] = [h.image(card.buffer, 'image/jpeg')]
  if (caption || buttonsOn) {
    const group = buttonsOn ? buildButtonGroup(opts.buttons) : null
    if (caption) fragment.push(markdownBlock(caption))
    if (group) fragment.push(group)
  }
  return fragment
}

export async function deliver(
  ctx: Context,
  config: Config,
  session: Session,
  opts: DeliverOptions,
): Promise<any> {
  const logger: Logger | undefined = (ctx as any).logger?.('tvmp')
  const forcedText = !!opts.options?.text
  const forcedImage = !!opts.options?.image && !forcedText
  const configured = config.output?.[opts.kind] || 'text'
  const mode = opts.imageOnly ? 'image' : forcedText ? 'text' : forcedImage ? 'image' : configured

  if (mode === 'image' && opts.image) {
    try {
      const html = await opts.image()
      if (html) {
        const card = await renderCard(ctx, html)
        if (card) {
          if (isQQOfficial(session)) {
            return await qqImage(session, config, opts, card)
          }
          return h.image(card.buffer, 'image/jpeg')
        }
        logger?.debug('未找到可用的 puppeteer 页面，图片模式回退文字')
      }
    } catch (error: any) {
      logger?.warn('图片渲染失败，回退文字：%s', error?.message || error)
    }
  }

  if (opts.imageOnly) {
    logger?.warn('图片专属指令渲染失败：%s', opts.kind)
    return false
  }

  if (isQQOfficial(session)) {
    return await qqText(session, config, opts)
  }
  return opts.text
}
