import { Context, Session } from 'koishi'

export const BINDING_TABLE = 'tvmp_binding'

export interface BindingRow {
  id?: number
  platform: string
  userId: string
  tvUserId: number
  tvUserName: string
  boundAt: Date
  isDefault?: number | boolean | string | null
}

export function setupBindingModel(ctx: Context) {
  const extend = (target: any) => {
    target.model.extend(BINDING_TABLE, {
      id: 'unsigned',
      platform: 'string(32)',
      userId: 'string(128)',
      tvUserId: 'unsigned',
      tvUserName: 'string(128)',
      boundAt: 'timestamp',
      isDefault: 'unsigned',
    }, { autoInc: true })
  }
  const db = getDatabase(ctx)
  if (db) {
    extend(ctx)
  } else {
    try {
      ;(ctx as any).inject(['database'], (inner: any) => extend(inner))
    } catch {}
  }
}

export function getDatabase(ctx: Context): any {
  try {
    const db = typeof (ctx as any).get === 'function' ? (ctx as any).get('database') : null
    return db || (ctx as any).database || null
  } catch {
    return null
  }
}

function queryOf(session: Session) {
  return { platform: String(session.platform || ''), userId: String(session.userId || '') }
}

export function isDefaultBinding(row: BindingRow | null | undefined): boolean {
  if (!row) return false
  const value: any = row.isDefault
  return value === 1 || value === '1' || value === true
}

function sortBindings(rows: BindingRow[]) {
  return rows.slice().sort((a, b) => Number(a.id || 0) - Number(b.id || 0))
}

/** 兼容旧数据：没有显式默认标记时，第一条绑定就是默认绑定。 */
export function getDefaultBinding(rows: BindingRow[]): BindingRow | null {
  if (!rows.length) return null
  return rows.find(isDefaultBinding) || rows[0]
}

export async function listBindings(ctx: Context, session: Session): Promise<BindingRow[]> {
  const db = getDatabase(ctx)
  if (!db || !session.userId) return []
  try {
    const rows = await db.get(BINDING_TABLE, queryOf(session))
    return sortBindings(Array.isArray(rows) ? rows : [])
  } catch {
    return []
  }
}

export async function listBindingsByUser(
  ctx: Context,
  platform: string,
  userId: string,
): Promise<BindingRow[]> {
  const db = getDatabase(ctx)
  if (!db || !platform || !userId) return []
  try {
    const rows = await db.get(BINDING_TABLE, { platform: String(platform), userId: String(userId) })
    return sortBindings(Array.isArray(rows) ? rows : [])
  } catch {
    return []
  }
}

export async function getBinding(ctx: Context, session: Session): Promise<BindingRow | null> {
  return getDefaultBinding(await listBindings(ctx, session))
}

export async function getBindingByUser(
  ctx: Context,
  platform: string,
  userId: string,
): Promise<BindingRow | null> {
  return getDefaultBinding(await listBindingsByUser(ctx, platform, userId))
}

export interface AddBindingResult {
  exists: boolean
  isDefault: boolean
  row: BindingRow
  total: number
}

/**
 * 添加一个 TruckverseMP 用户绑定。
 * 同一平台身份可绑定多个用户，同一 tvUserId 不会重复入库；第一条自动成为默认绑定。
 */
export async function addBinding(
  ctx: Context,
  session: Session,
  tvUserId: number,
  tvUserName: string,
): Promise<AddBindingResult | null> {
  const db = getDatabase(ctx)
  if (!db) return null
  const rows = await listBindings(ctx, session)
  const existed = rows.find((row) => Number(row.tvUserId) === Number(tvUserId))
  if (existed) {
    if (tvUserName && existed.tvUserName !== tvUserName && existed.id != null) {
      try {
        await db.set(BINDING_TABLE, existed.id, { tvUserName })
        existed.tvUserName = tvUserName
      } catch {}
    }
    return {
      exists: true,
      isDefault: isDefaultBinding(existed) || rows[0] === existed,
      row: existed,
      total: rows.length,
    }
  }
  const isDefault = rows.length === 0
  const row = await db.create(BINDING_TABLE, {
    ...queryOf(session),
    tvUserId,
    tvUserName,
    boundAt: new Date(),
    isDefault: isDefault ? 1 : 0,
  })
  return { exists: false, isDefault, row, total: rows.length + 1 }
}

/** 兼容旧调用名；已存在时返回 exists，而不是抛出数据库错误。 */
export async function saveBinding(
  ctx: Context,
  session: Session,
  tvUserId: number,
  tvUserName: string,
): Promise<AddBindingResult | null> {
  return addBinding(ctx, session, tvUserId, tvUserName)
}

export interface RemoveBindingResult {
  removed: boolean
  promoted: BindingRow | null
}

/** 按序号删除绑定（序号从 1 开始）。被删的是默认绑定时，自动把剩余第一条设为默认。 */
export async function removeBindingAt(
  ctx: Context,
  session: Session,
  index: number,
): Promise<RemoveBindingResult> {
  const db = getDatabase(ctx)
  if (!db) return { removed: false, promoted: null }
  const rows = await listBindings(ctx, session)
  const target = rows[index - 1]
  if (!target || target.id == null) return { removed: false, promoted: null }
  const defaultRow = getDefaultBinding(rows)
  const removingDefault = !!defaultRow && defaultRow.id === target.id
  await db.remove(BINDING_TABLE, target.id)
  const rest = rows.filter((row) => row.id !== target.id)
  let promoted: BindingRow | null = null
  if (rest.length && (removingDefault || !rest.some(isDefaultBinding))) {
    promoted = rest[0]
    if (promoted.id != null) {
      try {
        await db.set(BINDING_TABLE, promoted.id, { isDefault: 1 })
        promoted.isDefault = 1
      } catch {}
    }
  }
  return { removed: true, promoted }
}

export async function removeAllBindings(ctx: Context, session: Session): Promise<number> {
  const db = getDatabase(ctx)
  if (!db) return 0
  const rows = await listBindings(ctx, session)
  let removed = 0
  for (const row of rows) {
    if (row.id == null) continue
    await db.remove(BINDING_TABLE, row.id)
    removed++
  }
  return removed
}

/** 兼容旧调用：解绑当前平台身份的全部绑定。 */
export async function removeBinding(ctx: Context, session: Session): Promise<boolean> {
  return (await removeAllBindings(ctx, session)) > 0
}

export async function setDefaultBindingAt(
  ctx: Context,
  session: Session,
  index: number,
): Promise<{ row: BindingRow | null; changed: boolean; total: number }> {
  const db = getDatabase(ctx)
  if (!db) return { row: null, changed: false, total: 0 }
  const rows = await listBindings(ctx, session)
  const target = rows[index - 1]
  if (!target || target.id == null) return { row: null, changed: false, total: rows.length }
  const defaultRow = getDefaultBinding(rows)
  const alreadyDefault = !!defaultRow && defaultRow.id === target.id && isDefaultBinding(target)
  if (alreadyDefault) return { row: target, changed: false, total: rows.length }
  for (const row of rows) {
    if (row.id == null || row.id === target.id) continue
    if (isDefaultBinding(row) || row === defaultRow) {
      try {
        await db.set(BINDING_TABLE, row.id, { isDefault: 0 })
        row.isDefault = 0
      } catch {}
    }
  }
  await db.set(BINDING_TABLE, target.id, { isDefault: 1 })
  target.isDefault = 1
  return { row: target, changed: true, total: rows.length }
}
