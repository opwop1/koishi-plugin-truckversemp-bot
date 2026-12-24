import { Context, Session } from 'koishi'

export const BINDING_TABLE = 'tvmp_binding'

export interface BindingRow {
  id?: number
  platform: string
  userId: string
  tvUserId: number
  tvUserName: string
  boundAt: Date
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

export async function getBinding(ctx: Context, session: Session): Promise<BindingRow | null> {
  const db = getDatabase(ctx)
  if (!db || !session.userId) return null
  try {
    const rows = await db.get(BINDING_TABLE, queryOf(session))
    return rows?.[0] || null
  } catch {
    return null
  }
}

export async function saveBinding(
  ctx: Context,
  session: Session,
  tvUserId: number,
  tvUserName: string,
): Promise<{ updated: boolean } | null> {
  const db = getDatabase(ctx)
  if (!db) return null
  const query = queryOf(session)
  const rows = await db.get(BINDING_TABLE, query)
  if (rows?.length) {
    await db.update(BINDING_TABLE, query, {
      tvUserId,
      tvUserName,
      boundAt: new Date(),
    })
    return { updated: true }
  }
  await db.create(BINDING_TABLE, {
    ...query,
    tvUserId,
    tvUserName,
    boundAt: new Date(),
  })
  return { updated: false }
}

export async function removeBinding(ctx: Context, session: Session): Promise<boolean> {
  const db = getDatabase(ctx)
  if (!db) return false
  const result = await db.remove(BINDING_TABLE, queryOf(session))
  return !!(result && (result.removed > 0 || result.length > 0))
}
