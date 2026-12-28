import { Context, Session } from 'koishi'
import { BindingRow, isDefaultBinding } from '../database'

export const BINDING_PICK_MAX = 5
export const BINDING_PICK_TIMEOUT = 60_000

interface PendingRecord {
  key: string
  bindings: BindingRow[]
  max: number
  timer: NodeJS.Timeout
  finish: (ids: number[] | null) => void
}

const pending = new Map<string, PendingRecord>()

async function safeSend(session: Session, content: string) {
  try {
    if (typeof (session as any).send === 'function') await (session as any).send(content)
  } catch {}
}

function keyOf(session: Session) {
  return `${session.platform || ''}:${session.channelId || 'private'}:${session.userId || ''}`
}

export function isAllBindingArg(value: any): boolean {
  return /^(all|全部)$/i.test(String(value == null ? '' : value).trim())
}

export function parseBindingIndexes(text: string): number[] {
  const s = String(text == null ? '' : text).trim()
  if (!/^\d{1,6}(?:\s*[,，、 ]\s*\d{1,6})*$/.test(s)) return []
  const nums = [...s.matchAll(/\d{1,6}/g)].map((m) => parseInt(m[0], 10))
  return [...new Set(nums)]
}

/**
 * 注册“等待用户回复序号 / all”的前置中间件。
 * 挂起记录只认发起指令的 平台+频道+用户，其他群友回复不会触发。
 */
export function registerBindingPicker(ctx: Context) {
  ctx.middleware(async (session, next) => {
    const key = keyOf(session)
    const record = pending.get(key)
    if (!record) return next()
    const content = String(session.content || '').trim()
    if (/^(取消|cancel)$/i.test(content)) {
      record.finish(null)
      await safeSend(session, '已取消选择。')
      return
    }
    if (isAllBindingArg(content)) {
      const ids = record.bindings.slice(0, record.max).map((row) => Number(row.tvUserId))
      if (record.bindings.length > record.max) {
        await safeSend(session, `共 ${record.bindings.length} 个绑定，本次查询前 ${ids.length} 个。`)
      }
      record.finish(ids)
      return
    }
    const indexes = parseBindingIndexes(content)
    if (indexes.length) {
      const valid = indexes
        .filter((index) => index >= 1 && index <= record.bindings.length)
        .slice(0, record.max)
      const ids = [...new Set(valid.map((index) => Number(record.bindings[index - 1].tvUserId)))]
      if (!ids.length) {
        record.finish(null)
        await safeSend(session, '没有有效的序号，已取消选择。')
        return
      }
      if (new Set(indexes.filter((index) => index >= 1 && index <= record.bindings.length)).size > record.max) {
        await safeSend(session, `一次最多查询 ${record.max} 个绑定，已取前 ${ids.length} 个。`)
      }
      record.finish(ids)
      return
    }
    // 其他消息视为放弃这次选择，并继续正常指令流程。
    record.finish(null)
    return next()
  }, true)
}

export interface PickBindingsOptions {
  ownerName?: string
  max?: number
}

/**
 * 未指定用户 ID 时选择绑定：
 * - 只有 1 条：直接返回；
 * - 多条：列出序号并等待回复，可选多个序号或 all，最多查询 5 个。
 * 返回 null 表示已挂起等待回复，或用户取消/超时，调用方直接结束本次指令。
 */
export async function pickBindings(
  session: Session,
  bindings: BindingRow[],
  opts: PickBindingsOptions = {},
): Promise<number[] | null> {
  const list = Array.isArray(bindings) ? bindings : []
  if (!list.length) return []
  if (list.length === 1) return [Number(list[0].tvUserId)]
  const max = Math.max(1, Math.min(BINDING_PICK_MAX, Math.floor(Number(opts.max) || BINDING_PICK_MAX)))
  const key = keyOf(session)
  const old = pending.get(key)
  if (old) old.finish(null)

  const lines = list.map((row, i) => {
    const star = isDefaultBinding(row) ? '★ ' : '   '
    return `${star}${i + 1}. ${row.tvUserName || '未知'} (#${row.tvUserId})`
  })
  const title = opts.ownerName
    ? `@${opts.ownerName} 绑定了多个编号：`
    : `你绑定了多个编号：`
  await safeSend(session, [
    title,
    ...lines,
    `请回复序号选择（最多 ${max} 个，多选用逗号分隔，如 1,3），或回复 all 查询全部。`,
    '回复「取消」放弃，60 秒内有效。',
  ].join('\n'))

  return await new Promise<number[] | null>((resolve) => {
    const record: PendingRecord = {
      key,
      bindings: list,
      max,
      timer: undefined as any,
      finish(ids) {
        clearTimeout(record.timer)
        if (pending.get(key) === record) pending.delete(key)
        resolve(ids)
      },
    }
    record.timer = setTimeout(() => {
      if (pending.get(key) !== record) return
      pending.delete(key)
      resolve(null)
      safeSend(session, '选择超时，已取消。')
    }, BINDING_PICK_TIMEOUT)
    pending.set(key, record)
  })
}

/** 测试或卸载时清理挂起状态。 */
export function clearBindingPicks() {
  for (const record of pending.values()) {
    clearTimeout(record.timer)
    record.finish(null)
  }
  pending.clear()
}
