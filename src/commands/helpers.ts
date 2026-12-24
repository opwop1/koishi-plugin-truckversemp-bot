import { Context, Session } from 'koishi'
import { Config } from '../config'
import { getBinding } from '../database'
import { TvApiError } from '../api/client'
import { normalizeId, normalizePage } from '../util/format'

export const USAGE = {
  id: '请提供有效的用户 ID（正整数），例如：查询tv 21。',
  db: '当前未启用数据库服务，无法使用绑定功能。请直接带上用户 ID 查询。',
  noBinding: '你还没有绑定 TruckverseMP 用户。请先发送「绑定tv 用户ID」，或在指令后带上用户 ID。',
}

export interface TargetResult {
  id?: number
  error?: string
}

export async function resolveTarget(
  ctx: Context,
  session: Session,
  raw: string | undefined,
  options: { allowBinding?: boolean } = {},
): Promise<TargetResult> {
  if (raw != null && String(raw).trim() !== '') {
    const id = normalizeId(raw)
    return id ? { id } : { error: USAGE.id }
  }
  if (options.allowBinding === false) return { error: USAGE.id }
  const binding = await getBinding(ctx, session)
  if (binding?.tvUserId) return { id: Number(binding.tvUserId) }
  return { error: USAGE.noBinding }
}

export function apiErrorText(error: any, fallback = '查询失败，请稍后再试。'): string {
  if (!(error instanceof TvApiError)) return fallback
  switch (error.code) {
    case 'NOT_FOUND': return '没有找到对应的数据，请检查 ID 是否正确。'
    case 'RATE_LIMITED': return '请求过于频繁，请稍后再试。'
    case 'TIMEOUT': return '请求 TruckverseMP 超时，请稍后再试。'
    case 'NETWORK': return '无法连接 TruckverseMP，请稍后再试。'
    case 'BAD_RESPONSE': return '上游返回的数据无法解析，请稍后再试。'
    default: return error.status && error.status >= 500
      ? 'TruckverseMP 服务暂时不可用，请稍后再试。'
      : fallback
  }
}

export function parsePage(raw: any, fallback = 1) {
  return normalizePage(raw, fallback)
}

export interface PageSlice<T> {
  items: T[]
  total: number
  page: number
  pageCount: number
  pageSize: number
  offset: number
  error?: string
}

export function paginate<T>(all: T[], rawPage: any, pageSize: number): PageSlice<T> {
  const total = all.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const page = parsePage(rawPage, 1)
  if (page > pageCount) {
    return { items: [], total, page, pageCount, pageSize, offset: 0, error: `页码超出范围：当前共 ${pageCount} 页。` }
  }
  const offset = (page - 1) * pageSize
  return { items: all.slice(offset, offset + pageSize), total, page, pageCount, pageSize, offset }
}

export function pagerText(page: number, pageCount: number, total: number, unit = '条') {
  return `第 ${page} / ${pageCount} 页 · 共 ${total} ${unit}`
}

export function optionsOf(argv: any) {
  return argv?.options || {}
}

export function pageOptions(argv: any, config: Config) {
  const options = optionsOf(argv)
  return {
    image: !!options.image,
    text: !!options.text,
    pageSize: config.pageSize,
  }
}

export function imageExpected(config: Config, options: any, kind: string) {
  if (options?.text) return false
  if (options?.image) return true
  return (config.output as any)?.[kind] === 'image'
}

export function textModeNote() {
  return '（可在指令后加 -i 查看图片版，加 -t 强制文字版）'
}

export function listLimit<T>(items: T[], limit: number) {
  return { items: items.slice(0, limit), truncated: items.length > limit, total: items.length }
}

export function yesNo(value: any) {
  return value ? '是' : '否'
}

export function withOutputOptions(cmd: any) {
  return cmd
    .option('image', '-i 输出图片版本')
    .option('text', '-t 强制输出文字版本')
}

export const btn = (label: string, command: string, primary = false) => ({ label, command, primary })
export const linkBtn = (label: string, href: string, primary = false) => ({ label, href, primary })
