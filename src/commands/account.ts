import { Context } from 'koishi'
import { Config } from '../config'
import { TvApiClient } from '../api/client'
import { getDatabase, getBinding, removeBinding, saveBinding } from '../database'
import { displayRole, normalizeId } from '../util/format'
import { bindCard, menuCard, MenuSection } from '../render/cards'
import { deliver } from '../render/deliver'
import { apiErrorText, btn, USAGE, withOutputOptions } from './helpers'

export const MENU_SECTIONS: MenuSection[] = [
  {
    title: '账号',
    items: [
      ['绑定tv <用户ID>', '绑定 TruckverseMP 用户'],
      ['我的绑定tv', '查看当前绑定'],
      ['解绑tv', '解除绑定'],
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
  lines.push('所有指令以 tv 结尾；省略 ID 时使用绑定。')
  lines.push('加 -i 输出图片，加 -t 强制文字。首次使用请先「绑定tv 用户ID」。')
  lines.push('看本菜单请发送「菜单tv」。')
  return lines.join('\n')
}

function bindText(user: any, boundId: number, updated: boolean) {
  const totals = user.totals || {}
  const lines = [
    `${updated ? '绑定已更新' : '绑定成功'} · ${user.name || `用户 #${boundId}`}`,
    '━━━━━━━━━━━━━━━━',
    `用户 ID：${boundId}`,
    `昵称：${user.name || '—'}`,
    `身份：${displayRole(user)}`,
    `VTC：${user.vtc ? `${user.vtc.tag ? `[${user.vtc.tag}] ` : ''}${user.vtc.name}` : '未加入'}`,
    `累计运输：${totals.deliveries ?? '—'} 次 · ${totals.distance_km ?? '—'} km`,
    '以后可直接发送「查询tv」「定位tv」等指令。',
  ]
  return lines.join('\n')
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
    .usage('示例：绑定tv 21')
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
      let result: { updated: boolean } | null
      try {
        result = await saveBinding(ctx, session, id, user.name || `用户 #${id}`)
      } catch {
        return '绑定保存失败，请检查数据库服务是否正常。'
      }
      if (!result) return USAGE.db
      return deliver(ctx, config, session, {
        kind: 'bind',
        options: options as any,
        text: bindText(user, id, result.updated),
        image: () => bindCard(user, id, result.updated ? 'updated' : 'linked', tz),
        caption: `绑定tv · ${user.name || '用户'} (#${id})`,
        buttons: [[
          btn('查询tv', '查询tv', true),
          btn('定位tv', '定位tv'),
          btn('我的绑定tv', '我的绑定tv'),
          btn('解绑tv', '解绑tv'),
        ]],
      })
    })

  withOutputOptions(ctx.command('我的绑定tv', '查看当前 TruckverseMP 绑定'))
    .action(async ({ session, options }: any) => {
      if (!session) return
      if (!getDatabase(ctx)) return USAGE.db
      const binding = await getBinding(ctx, session)
      if (!binding) return USAGE.noBinding
      const pseudoUser: any = { id: binding.tvUserId, name: binding.tvUserName, vtc: null }
      let displayUser: any = pseudoUser
      try {
        displayUser = await api.getUser(Number(binding.tvUserId))
      } catch {}
      const text = [
        '我的 TruckverseMP 绑定',
        '━━━━━━━━━━━━━━━━',
        `用户 ID：${binding.tvUserId}`,
        `昵称：${binding.tvUserName || '—'}`,
        `绑定时间：${binding.boundAt ? new Date(binding.boundAt).toLocaleString('zh-CN', { timeZone: tz, hour12: false }) : '—'}`,
        '发送「查询tv」查看资料，发送「解绑tv」解除绑定。',
      ].join('\n')
      return deliver(ctx, config, session, {
        kind: 'bind',
        options: options as any,
        text,
        image: () => bindCard(displayUser, Number(binding.tvUserId), 'current', tz),
        caption: `我的绑定tv · ${binding.tvUserName || '用户'} (#${binding.tvUserId})`,
        buttons: [[
          btn('查询tv', '查询tv', true),
          btn('定位tv', '定位tv'),
          btn('解绑tv', '解绑tv'),
          btn('菜单tv', '菜单tv'),
        ]],
      })
    })

  withOutputOptions(ctx.command('解绑tv', '解除 TruckverseMP 用户绑定'))
    .action(async ({ session, options }: any) => {
      if (!session) return
      if (!getDatabase(ctx)) return USAGE.db
      let removed = false
      try {
        removed = await removeBinding(ctx, session)
      } catch {
        return '解绑失败，请检查数据库服务是否正常。'
      }
      const text = removed ? '已解除 TruckverseMP 绑定。' : '你还没有绑定，无需解绑。'
      return deliver(ctx, config, session, {
        kind: 'bind',
        options: options as any,
        text,
        image: undefined,
        buttons: [[btn('绑定tv', '绑定tv', true), btn('菜单tv', '菜单tv')]],
      })
    })
}
