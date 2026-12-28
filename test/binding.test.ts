import test from 'node:test'
import assert from 'node:assert/strict'
import {
  addBinding, getBinding, getDefaultBinding, isDefaultBinding, listBindings,
  removeAllBindings, removeBindingAt, setDefaultBindingAt,
} from '../src/database'
import {
  clearBindingPicks, pickBindings, registerBindingPicker, parseBindingIndexes,
} from '../src/util/bindingPicker'
import { resolveTargets } from '../src/commands/helpers'
import { discoverOfficialBotIds, shouldIgnoreOneBotMention } from '../src/index'

function makeDb() {
  const rows: any[] = []
  let seq = 1
  const db = {
    async get(_table: string, query: Record<string, any>) {
      return rows.filter((row) => Object.entries(query).every(([key, value]) => String(row[key]) === String(value)))
    },
    async create(_table: string, data: Record<string, any>) {
      const row = { id: seq++, ...data }
      rows.push(row)
      return row
    },
    async set(_table: string, id: number, patch: Record<string, any>) {
      const row = rows.find((item) => item.id === id)
      if (row) Object.assign(row, patch)
    },
    async remove(_table: string, id: number) {
      const index = rows.findIndex((item) => item.id === id)
      if (index >= 0) rows.splice(index, 1)
      return { removed: index >= 0 ? 1 : 0 }
    },
  }
  return { rows, db }
}

function makeCtx(db: any) {
  return { get: (name: string) => name === 'database' ? db : null } as any
}

const session = { platform: 'onebot', userId: '10001', channelId: 'group-1' } as any

test('multiple bindings, duplicate detection and default selection', async () => {
  const { rows, db } = makeDb()
  const ctx = makeCtx(db)

  const first = await addBinding(ctx, session, 21, '玩家一')
  assert.equal(first?.exists, false)
  assert.equal(first?.isDefault, true)
  assert.equal(first?.total, 1)

  // 同一编号重复绑定：返回 exists，不能把它当作数据库保存失败
  const duplicate = await addBinding(ctx, session, 21, '玩家一（改名）')
  assert.equal(duplicate?.exists, true)
  assert.equal(duplicate?.isDefault, true)
  assert.equal(duplicate?.total, 1)
  assert.equal(rows.length, 1)

  const second = await addBinding(ctx, session, 94, '玩家二')
  assert.equal(second?.exists, false)
  assert.equal(second?.isDefault, false)
  assert.equal(second?.total, 2)
  assert.equal(rows.length, 2)

  const third = await addBinding(ctx, session, 105, '玩家三')
  assert.equal(third?.total, 3)
  assert.equal((await getBinding(ctx, session))?.tvUserId, 21)

  const changed = await setDefaultBindingAt(ctx, session, 2)
  assert.equal(changed.changed, true)
  assert.equal(changed.row?.tvUserId, 94)
  assert.equal((await getBinding(ctx, session))?.tvUserId, 94)
  assert.equal(isDefaultBinding(rows.find((row) => row.tvUserId === 21)), false)

  const removed = await removeBindingAt(ctx, session, 2)
  assert.equal(removed.removed, true)
  assert.equal(removed.promoted?.tvUserId, 21)
  assert.equal((await getBinding(ctx, session))?.tvUserId, 21)
  assert.equal((await listBindings(ctx, session)).length, 2)

  const removedAll = await removeAllBindings(ctx, session)
  assert.equal(removedAll, 2)
  assert.equal((await listBindings(ctx, session)).length, 0)
})

test('legacy bindings without isDefault keep first row as default', async () => {
  const { rows, db } = makeDb()
  rows.push(
    { id: 1, platform: 'onebot', userId: '10001', tvUserId: 21, tvUserName: '旧一', boundAt: new Date() },
    { id: 2, platform: 'onebot', userId: '10001', tvUserId: 94, tvUserName: '旧二', boundAt: new Date() },
  )
  const ctx = makeCtx(db)
  assert.equal((await getBinding(ctx, session))?.tvUserId, 21)
  assert.equal(getDefaultBinding(await listBindings(ctx, session))?.tvUserId, 21)
  const duplicate = await addBinding(ctx, session, 21, '旧一')
  assert.equal(duplicate?.exists, true)
  assert.equal(duplicate?.isDefault, true)
  const added = await addBinding(ctx, session, 105, '新三')
  assert.equal(added?.isDefault, false)
})

test('picker lists bindings and accepts multiple indexes or all with max 5', async () => {
  clearBindingPicks()
  const hooks: any[] = []
  const ctx = { middleware(fn: any) { hooks.push(fn) } } as any
  registerBindingPicker(ctx)
  const rows = [21, 94, 105, 121, 177, 201].map((id, i) => ({
    id: i + 1, platform: 'onebot', userId: '10001', tvUserId: id, tvUserName: `玩家${i + 1}`, boundAt: new Date(), isDefault: i === 0 ? 1 : 0,
  }))
  const sent: string[] = []
  const session: any = {
    platform: 'onebot', userId: '10001', channelId: 'group-1',
    send: async (text: string) => { sent.push(String(text)) },
  }
  const promise = pickBindings(session, rows)
  await new Promise((resolve) => setTimeout(resolve, 0))
  assert.ok(sent[0].includes('玩家1'))
  assert.ok(sent[0].includes('最多 5 个'))
  await hooks[0]({ ...session, content: '1,3' }, async () => {})
  assert.deepEqual(await promise, [21, 105])

  const promiseAll = pickBindings(session, rows)
  await new Promise((resolve) => setTimeout(resolve, 0))
  await hooks[0]({ ...session, content: 'all' }, async () => {})
  assert.deepEqual(await promiseAll, [21, 94, 105, 121, 177])
  assert.ok(sent.some((text) => text.includes('本次查询前 5 个')))

  const promiseCancel = pickBindings(session, rows)
  await new Promise((resolve) => setTimeout(resolve, 0))
  await hooks[0]({ ...session, content: '取消' }, async () => {})
  assert.equal(await promiseCancel, null)
  clearBindingPicks()
})

test('picker yields on unrelated messages and parses deduplicated indexes', async () => {
  clearBindingPicks()
  assert.deepEqual(parseBindingIndexes('1, 3、3'), [1, 3])
  assert.deepEqual(parseBindingIndexes('查询tv'), [])
  const hooks: any[] = []
  registerBindingPicker({ middleware(fn: any) { hooks.push(fn) } } as any)
  const rows = [1, 2].map((id) => ({
    id, platform: 'onebot', userId: '10001', tvUserId: id * 10, tvUserName: `P${id}`, boundAt: new Date(), isDefault: 0,
  }))
  const session: any = {
    platform: 'onebot', userId: '10001', channelId: 'group-1',
    send: async () => {},
  }
  const promise = pickBindings(session, rows)
  await new Promise((resolve) => setTimeout(resolve, 0))
  let nextCalled = false
  await hooks[0]({ ...session, content: '别的消息' }, async () => { nextCalled = true })
  assert.equal(nextCalled, true)
  assert.equal(await promise, null)
  clearBindingPicks()
})

test('resolveTargets handles explicit IDs, all arg and max 5 hint', async () => {
  clearBindingPicks()
  const { db, rows } = makeDb()
  const ctx = makeCtx(db)
  const sent: string[] = []
  const s: any = { ...session, send: async (text: string) => { sent.push(String(text)) } }
  for (let i = 0; i < 6; i++) {
    rows.push({ id: i + 1, platform: 'onebot', userId: '10001', tvUserId: 100 + i, tvUserName: `P${i}`, boundAt: new Date(), isDefault: i === 0 ? 1 : 0 })
  }
  assert.deepEqual((await resolveTargets(ctx, s, '21')).ids, [21])
  rows.push({ id: 99, platform: 'onebot', userId: '123', tvUserId: 55, tvUserName: '群友', boundAt: new Date(), isDefault: 1 })
  assert.deepEqual((await resolveTargets(ctx, s, '<at id="123"/>')).ids, [55])
  const all = await resolveTargets(ctx, s, 'all')
  assert.deepEqual(all.ids, [100, 101, 102, 103, 104])
  assert.ok(sent.some((text) => text.includes('共 6 个绑定')))
  clearBindingPicks()
})

test('OneBot group allows @ ordinary members but ignores @ official bot', () => {
  const mark = Symbol.for('tvmp.command.owner')
  const cmd = { name: '查询tv', ctx: { [mark]: true } }
  const ctx: any = { $commander: { get: (name: string) => name === '查询tv' ? cmd : undefined } }
  const make = (ids: string[], extra: any = {}) => ({
    platform: 'onebot', guildId: 'g', selfId: '2366704984',
    elements: ids.map((id) => ({ type: 'at', attrs: { id } })),
    onebot: { message: ids.map((id) => ({ type: 'at', data: { qq: id } })) },
    content: '查询tv', stripped: { content: '查询tv', hasAt: false, appel: false },
    ...extra,
  })
  const official = '3889004629'
  assert.equal(shouldIgnoreOneBotMention(ctx, make([])), false)
  assert.equal(shouldIgnoreOneBotMention(ctx, make(['2366704984'])), false)
  assert.equal(shouldIgnoreOneBotMention(ctx, make(['123456'])), false)
  assert.equal(shouldIgnoreOneBotMention(ctx, make([official])), true)
  assert.equal(shouldIgnoreOneBotMention(ctx, make([official, '123456'])), true)
  assert.equal(shouldIgnoreOneBotMention(ctx, make(['2366704984', '123456'])), false)
  assert.equal(shouldIgnoreOneBotMention(ctx, make(['2366704984', official])), false)
  assert.equal(shouldIgnoreOneBotMention(ctx, make([official]), { onebot: { officialBotIds: ['999'] } }), false)
  assert.equal(shouldIgnoreOneBotMention(ctx, make(['999']), { onebot: { officialBotIds: ['999'] } }), true)
  assert.equal(shouldIgnoreOneBotMention(ctx, make([], {
    stripped: { content: '查询tv', hasAt: true, appel: false },
  })), true)
})

test('official bot QQ id can be discovered from the Koishi QQ adapter', async () => {
  const ctx: any = {
    bots: [{
      platform: 'qq',
      guildBot: {
        internal: {
          async getMe() {
            return {
              id: '4773626178612938983',
              share_url: 'https://qun.qq.com/qunpro/robot/qunshare?robot_uin=999888777&robot_appid=102078045&biz_type=0',
            }
          },
        },
      },
    }],
  }
  assert.deepEqual(
    await discoverOfficialBotIds(ctx, { onebot: { officialBotIds: ['111'] } }),
    ['111', '999888777'],
  )
  assert.deepEqual(
    await discoverOfficialBotIds({ bots: [] }, { onebot: { officialBotIds: ['111'] } }),
    ['111'],
  )
})
