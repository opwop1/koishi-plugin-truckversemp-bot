import { Context } from 'koishi'
import { Config } from '../config'
import { TvApiClient } from '../api/client'
import {
  addBinding, getDatabase, getDefaultBinding, listBindings,
  removeAllBindings, removeBindingAt, setDefaultBindingAt,
} from '../database'
import { displayRole, normalizeId } from '../util/format'
import { bindCard, bindingListCard, menuCard, MenuSection } from '../render/cards'
import type { BindingListEntry } from '../render/cards'
import { deliver } from '../render/deliver'
import { apiErrorText, btn, USAGE, withOutputOptions } from './helpers'

export const MENU_SECTIONS: MenuSection[] = [
  {
    title: '账号',
    items: [
      ['绑定tv <用户ID>', '添加 TruckverseMP 用户绑定（可绑定多个）'],
      ['我的绑定tv', '查看当前绑定（★ 为默认绑定）'],
      ['设为默认tv <序号>', '把某个绑定设为默认'],
      ['解绑tv [序号|all]', '删除某个绑定；all 删除全部'],
    ],
  },
  {
    title: '玩家',
    items: [
      ['查询tv [用户ID]', '玩家档案与累计数据'],
      ['定位tv [用户ID]', '实时位置与速度'],
      ['在线tv [服务器] [页码]', '当前在线玩家列表'],
      ['找玩家tv <关键词>', '按名称搜索在线玩家'],
      ['搜索tv <关键词>', '搜索全站注册用户与 VTC'],
      ['对比tv <A> <B>', '两位玩家数据对照'],
      ['运输tv [用户ID] [页码]', '最近运输记录'],
      ['足迹tv [用户ID] [范围]', '行驶足迹地图：今日 / 昨日 / 近七日 / 近一月 / 近一年'],
      ['今日里程排行tv [用户ID]', '今日里程排行榜'],
      ['总里程排行tv [用户ID]', '总里程排行榜'],
      ['封禁tv [用户ID]', '公开封禁记录'],
    ],
  },
  {
    title: '平台',
    items: [
      ['服务器tv [代码]', '服务器实时状态'],
      ['服务器历史tv [代码] [小时]', '服务器在线人数历史曲线'],
      ['统计tv', '站点总体统计'],
      ['版本tv', '客户端与启动器版本'],
      ['排行tv [玩家|车队] [本月|总榜]', '排行榜，支持 --me / --id'],
    ],
  },
  {
    title: '车队',
    items: [
      ['车队tv [页码]', 'VTC 列表，支持 -r 招募中 / -o 官方'],
      ['车队查询tv <关键词|#ID>', '单个 VTC 详情'],
      ['车队成员tv <VTC ID> [页码]', 'VTC 成员名单'],
    ],
  },
  {
    title: '内容',
    items: [
      ['活动tv [分类] [页码]', '活动列表：即将 / 今日 / 精选等'],
      ['活动详情tv <ID> [页码]', '活动说明、规则与报名名单'],
      ['公告tv [页码]', '站点公告'],
      ['新闻tv [页码]', '新闻摘要列表'],
      ['新闻详情tv <ID> [页码]', '新闻正文'],
      ['知识库tv [关键词]', '搜索 / 查看帮助文档'],
      ['知识库查询tv <ID> [页码]', '知识库文章正文'],
      ['规则tv [页码]', 'TruckverseMP 规则'],
      ['团队tv [职位|部门]', '官方团队架构与成员'],
      ['招募tv', '官方团队招募岗位'],
      ['招募详情tv <ID> [页码]', '招募说明与要求'],
      ['主播tv', '推荐主播与视频账号'],
      ['新春tv', '2027 春节活动公开数据'],
    ],
  },
]

function menuText() {
  const lines = ['TruckverseMP 查询菜单', '━━━━━━━━━━━━━━━━']
  for (const section of MENU_SECTIONS) {
    lines.push(`【${section.title}】`)
    for (const [cmd, desc] of section.items) lines.push(`${cmd} — ${desc}`)
  }
  lines.push('━━━━━━━━━━━━━━━━')
  lines.push('所有指令以 tv 结尾；省略 ID 时使用绑定，多个绑定时会列出序号供选择。')
  lines.push('回复序号可多选（如 1,3），回复 all 最多查询前 5 个绑定。')
  lines.push('加 -i 输出图片，加 -t 强制文字。首次使用请先「绑定tv 用户ID」。')
  lines.push('看本菜单请发送「菜单tv」。')
  return lines.join('\n')
}

function bindText(user: any, boundId: number, total: number, isDefault: boolean) {
  const totals = user.totals || {}
  const lines = [
    `绑定成功 · ${user.name || `用户 #${boundId}`}`,
    '━━━━━━━━━━━━━━━━',
    `用户 ID：${boundId}`,
    `昵称：${user.name || '—'}`,
    `身份：${displayRole(user)}`,
    `VTC：${user.vtc ? `${user.vtc.tag ? `[${user.vtc.tag}] ` : ''}${user.vtc.name}` : '未加入'}`,
    `累计运输：${totals.deliveries ?? '—'} 次 · ${totals.distance_km ?? '—'} km`,
    `当前已绑定 ${total} 个编号${isDefault ? '，此编号为默认绑定' : ''}。`,
    '以后可直接发送「查询tv」「定位tv」等指令；多个绑定时会询问查哪个。',
  ]
  return lines.join('\n')
}

function bindingListText(rows: any[]) {
  const defaultRow = getDefaultBinding(rows)
  return rows.map((row, i) => {
    const star = defaultRow && defaultRow.id === row.id ? '★ ' : '   '
    return `${star}${i + 1}. ${row.tvUserName || '未知'} (#${row.tvUserId})`
  }).join('\n')
}

function bindingListHint() {
  return '★ 为默认绑定（排行榜等默认使用）；「设为默认tv 序号」切换，「解绑tv 序号」删除。\n查询时回复序号可多选（如 1,3），回复 all 最多查询前 5 个绑定。'
}

function bindingCardEntries(rows: any[]): BindingListEntry[] {
  const defaultRow = getDefaultBinding(rows)
  return rows.map((row) => ({
    tvUserId: Number(row.tvUserId),
    tvUserName: row.tvUserName || '未知',
    isDefault: !!defaultRow && defaultRow.id === row.id,
  }))
}

export function applyAccount(ctx: Context, config: Config, _api: TvApiClient) {
  const tz = config.timezone

  withOutputOptions(ctx.command('菜单tv', 'TruckverseMP 查询菜单'))
    .action(async ({ session, options }: any) => {
      if (!session) return
      return deliver(ctx, config, session, {
        kind: 'menu',
        options: options as any,
        text: menuText(),
        image: () => menuCard(MENU_SECTIONS, tz),
        caption: '菜单tv · TruckverseMP 查询指令',
        buttons: [[
          btn('查询tv', '查询tv', true),
          btn('定位tv', '定位tv'),
          btn('服务器tv', '服务器tv'),
          btn('排行tv', '排行tv'),
          btn('活动tv', '活动tv'),
        ]],
      })
    })
}

export function applyBind(ctx: Context, config: Config, api: TvApiClient) {
  const tz = config.timezone

  withOutputOptions(ctx.command('绑定tv <userId:string>', '绑定 TruckverseMP 用户 ID'))
    .usage('示例：绑定tv 21；同一个平台身份可以绑定多个用户 ID')
    .action(async ({ session, options }: any, userId: string) => {
      if (!session) return
      if (!getDatabase(ctx)) return USAGE.db
      const id = normalizeId(userId)
      if (!id) return USAGE.id
      let user: any
      try {
        user = await api.getUser(id)
      } catch (e) {
        return apiErrorText(e, `绑定失败：没有找到 ID 为 ${id} 的用户，请检查 ID。`)
      }
      if (!user?.id) return `绑定失败：没有找到 ID 为 ${id} 的用户，请检查 ID。`
      let result: Awaited<ReturnType<typeof addBinding>>
      try {
        result = await addBinding(ctx, session, id, user.name || `用户 #${id}`)
      } catch {
        return '绑定保存失败，请检查数据库服务是否正常。'
      }
      if (!result) return USAGE.db
      if (result.exists) {
        const text = [
          `该编号已在绑定列表中：${user.name || `用户 #${id}`} (#${id})${result.isDefault ? '（当前默认绑定）' : ''}`,
          `当前共 ${result.total} 个绑定，无需重复绑定。发送「我的绑定tv」查看全部。`,
        ].join('\n')
        return deliver(ctx, config, session, {
          kind: 'bind',
          options: options as any,
          text,
          image: undefined,
          buttons: [[
            btn('我的绑定tv', '我的绑定tv', true),
            btn('查询tv', '查询tv'),
            btn('菜单tv', '菜单tv'),
          ]],
        })
      }
      let rows: any[] = []
      try {
        rows = await listBindings(ctx, session)
      } catch {}
      return deliver(ctx, config, session, {
        kind: 'bind',
        options: options as any,
        text: bindText(user, id, result.total, result.isDefault),
        image: () => bindCard(user, id, 'linked', tz, bindingCardEntries(rows)),
        caption: `绑定tv · ${user.name || '用户'} (#${id}) · 共 ${result.total} 个绑定`,
        buttons: [[
          btn('查询tv', '查询tv', true),
          btn('我的绑定tv', '我的绑定tv'),
          btn('定位tv', '定位tv'),
          btn('菜单tv', '菜单tv'),
        ]],
      })
    })

  withOutputOptions(ctx.command('我的绑定tv', '查看当前 TruckverseMP 绑定'))
    .action(async ({ session, options }: any) => {
      if (!session) return
      if (!getDatabase(ctx)) return USAGE.db
      const rows = await listBindings(ctx, session)
      if (!rows.length) return USAGE.noBinding
      const binding = getDefaultBinding(rows)!
      const text = [
        `我的 TruckverseMP 绑定（共 ${rows.length} 个）`,
        '━━━━━━━━━━━━━━━━',
        bindingListText(rows),
        bindingListHint(),
      ].join('\n')
      return deliver(ctx, config, session, {
        kind: 'bind',
        options: options as any,
        text,
        image: () => bindingListCard(bindingCardEntries(rows), tz),
        caption: `我的绑定tv · 共 ${rows.length} 个，默认：${binding.tvUserName || '用户'} (#${binding.tvUserId})`,
        buttons: [[
          btn('查询tv', '查询tv', true),
          btn('绑定tv', '绑定tv'),
          btn('定位tv', '定位tv'),
          btn('解绑tv', '解绑tv'),
          btn('菜单tv', '菜单tv'),
        ]],
      })
    })

  withOutputOptions(ctx.command('设为默认tv <index:string>', '设置默认 TruckverseMP 绑定'))
    .usage('示例：设为默认tv 2（序号见「我的绑定tv」）')
    .action(async ({ session, options }: any, indexArg: string) => {
      if (!session) return
      if (!getDatabase(ctx)) return USAGE.db
      const rows = await listBindings(ctx, session)
      if (!rows.length) return USAGE.noBinding
      const index = parseInt(String(indexArg || '').trim(), 10)
      if (!Number.isFinite(index) || index < 1) {
        return `请输入要设为默认的序号（1–${rows.length}），例如：设为默认tv 1。`
      }
      let result: Awaited<ReturnType<typeof setDefaultBindingAt>>
      try {
        result = await setDefaultBindingAt(ctx, session, index)
      } catch {
        return '设置默认绑定失败，请检查数据库服务是否正常。'
      }
      if (!result.row) return `序号无效，可用范围 1–${result.total}（序号见「我的绑定tv」）。`
      const label = `${result.row.tvUserName || '未知'} (#${result.row.tvUserId})`
      const text = result.changed
        ? `已将 ${label} 设为默认绑定。`
        : `${label} 已经是默认绑定。`
      return deliver(ctx, config, session, {
        kind: 'bind',
        options: options as any,
        text,
        image: undefined,
        buttons: [[
          btn('我的绑定tv', '我的绑定tv', true),
          btn('查询tv', '查询tv'),
          btn('菜单tv', '菜单tv'),
        ]],
      })
    })

  withOutputOptions(ctx.command('解绑tv [index:string]', '解除 TruckverseMP 用户绑定'))
    .usage('示例：解绑tv 2（删除序号对应的绑定）；解绑tv all（删除全部）')
    .action(async ({ session, options }: any, indexArg?: string) => {
      if (!session) return
      if (!getDatabase(ctx)) return USAGE.db
      let rows: any[]
      try {
        rows = await listBindings(ctx, session)
      } catch {
        return '读取绑定失败，请检查数据库服务是否正常。'
      }
      if (!rows.length) return '你还没有绑定，无需解绑。'
      const raw = String(indexArg == null ? '' : indexArg).trim()
      if (!raw) {
        if (rows.length === 1) {
          try {
            await removeAllBindings(ctx, session)
          } catch {
            return '解绑失败，请检查数据库服务是否正常。'
          }
          return deliver(ctx, config, session, {
            kind: 'bind',
            options: options as any,
            text: '已解除 TruckverseMP 绑定。',
            image: undefined,
            buttons: [[btn('绑定tv', '绑定tv', true), btn('菜单tv', '菜单tv')]],
          })
        }
        const text = [
          `你绑定了 ${rows.length} 个编号：`,
          bindingListText(rows),
          '请发送「解绑tv 序号」删除其中一个，或发送「解绑tv all」删除全部。',
        ].join('\n')
        return deliver(ctx, config, session, {
          kind: 'bind',
          options: options as any,
          text,
          image: undefined,
          buttons: [[btn('我的绑定tv', '我的绑定tv', true), btn('菜单tv', '菜单tv')]],
        })
      }
      if (/^(all|全部)$/i.test(raw)) {
        let removed = 0
        try {
          removed = await removeAllBindings(ctx, session)
        } catch {
          return '解绑失败，请检查数据库服务是否正常。'
        }
        return deliver(ctx, config, session, {
          kind: 'bind',
          options: options as any,
          text: `已删除全部 ${removed} 个绑定。`,
          image: undefined,
          buttons: [[btn('绑定tv', '绑定tv', true), btn('菜单tv', '菜单tv')]],
        })
      }
      const index = parseInt(raw, 10)
      if (!Number.isFinite(index) || index < 1 || index > rows.length) {
        return `序号无效，可用范围 1–${rows.length}（序号见「我的绑定tv」）。`
      }
      let result: Awaited<ReturnType<typeof removeBindingAt>>
      try {
        result = await removeBindingAt(ctx, session, index)
      } catch {
        return '解绑失败，请检查数据库服务是否正常。'
      }
      if (!result.removed) return `序号无效，可用范围 1–${rows.length}（序号见「我的绑定tv」）。`
      const target = rows[index - 1]
      const lines = [`已解绑 ${index}. ${target.tvUserName || '未知'} (#${target.tvUserId})`]
      if (result.promoted) {
        lines.push(`默认绑定已自动切换到 ${result.promoted.tvUserName || '未知'} (#${result.promoted.tvUserId})`)
      }
      return deliver(ctx, config, session, {
        kind: 'bind',
        options: options as any,
        text: lines.join('\n'),
        image: undefined,
        buttons: [[
          btn('我的绑定tv', '我的绑定tv', true),
          btn('绑定tv', '绑定tv'),
          btn('菜单tv', '菜单tv'),
        ]],
      })
    })
}
