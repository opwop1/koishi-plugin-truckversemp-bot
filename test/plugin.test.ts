import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { App, Context, Service } from 'koishi'
import * as plugin from '../src'
import { Config, DEFAULT_OUTPUT, OUTPUT_KEYS } from '../src/config'

const VERSION = {
  tvmp: '0.1.0',
  ets2: ['1.62.4.2'],
  released: '2026-12-20',
  launcher: '0.1.11',
  download: 'https://example.com/download',
  notes: ['测试更新日志'],
}

const USER = {
  id: 21,
  name: '测试玩家',
  tag: 'TVMP',
  position: { name: '社区审核经理' },
  created: 1797016271,
  last_seen: 1798023950,
  vtc: { id: 1, name: '测试车队', tag: 'TVMP', role: '团队成员', members: 20 },
  banned: false,
  bans_public: true,
  patron: false,
  honor_level: { name: '社区贡献者' },
  totals: { deliveries: 39, distance_km: 14723, revenue: 274694, mass_t: 310 },
  deliveries: [{ cargo: '货物', src: 'A', dst: 'B', distance_km: 100, revenue: 1000, mass_t: 5, server: 'TV', at: 1798020000 }],
  badges: [{ name: '掌灯人' }],
}

const STATS = {
  players_online: 19, servers_online: 1, servers: 1, users: 639, vtcs: 33,
  events_upcoming: 2, deliveries: 1190, distance_km: 755513, peak_today: 72,
}

async function withApi(
  run: (baseUrl: string, state: { uploads: number }) => Promise<void>,
) {
  const state = { uploads: 0 }
  const server = http.createServer((req, res) => {
    const url = new URL(req.url || '/', 'http://localhost')
    const send = (data: any, status = 200) => {
      res.writeHead(status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(data))
    }
    if (url.pathname === '/api/version') return send(VERSION)
    if (url.pathname === '/api/users/21') return send(USER)
    if (url.pathname === '/api/stats') return send(STATS)
    if (url.pathname === '/api/users/999') return send({ error: { message: 'not found' } }, 404)
    if (url.pathname === '/truckversemp/mileageRanking') {
      return send({
        code: 200,
        msg: 'ok',
        data: [
          { accountId: '21', playerName: '测试玩家', serverCode: 'TV', distance: '128430', ranking: 1 },
          { accountId: '22', playerName: '玩家二', serverCode: 'TV', distance: '68000', ranking: 2 },
        ],
      })
    }
    if (url.pathname === '/truckversemp/playerMileage') {
      return send({
        code: 200,
        msg: 'ok',
        data: { accountId: '21', playerName: '测试玩家', serverCode: 'TV', distance: '128430', ranking: 1 },
      })
    }
    if (url.pathname === '/truckversemp/playerHistory') {
      return send({
        code: 200,
        msg: 'ok',
        data: [
          { accountId: '21', playerName: '测试玩家', serverCode: 'TV', axisX: 853.4, axisZ: 5416.1, heading: 1, distance: 0, updateTime: '2026-12-24 12:00:00' },
          { accountId: '21', playerName: '测试玩家', serverCode: 'TV', axisX: 900, axisZ: 5500, heading: 1, distance: 1200, updateTime: '2026-12-24 12:00:20' },
        ],
      })
    }
    return send({ error: 'not found' }, 404)
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('server address unavailable')
  try {
    await run(`http://127.0.0.1:${address.port}`, state)
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()))
  }
}

function makeConfig(baseUrl: string, overrides: Partial<Config> = {}): Config {
  return {
    apiBase: baseUrl,
    apiTimeout: 3000,
    apiRetries: 0,
    pageSize: 10,
    rulesPageChars: 700,
    timezone: 'Asia/Shanghai',
    showAvatars: false,
    evmApiBase: 'http://127.0.0.1:1',
    map: { enabled: true, tileBaseUrl: 'https://ets_tiles.114512.xyz/20260903/ets/', zoom: 7 },
    qqOfficial: { markdown: true, buttons: true, inlineImage: true },
    output: { ...DEFAULT_OUTPUT, ...Object.fromEntries(OUTPUT_KEYS.map((k) => [k, 'text'])) } as any,
    ...overrides,
  }
}

function fakePage() {
  return {
    async setViewport() {},
    async setContent() {},
    async waitForFunction() {},
    async evaluate(fn: any) {
      return String(fn).includes('scrollWidth') ? { width: 960, height: 1000 } : true
    },
    async screenshot() { return Buffer.from([0xff, 0xd8, 0xff, 0xd9]) },
    async close() {},
  }
}

class FakePuppeteer extends Service {
  static [Service.provide] = 'puppeteer'
  constructor(ctx: Context) {
    super(ctx, 'puppeteer')
  }
  async page() {
    return fakePage()
  }
}

async function createApp(config: Config, withPuppeteer = false) {
  const app = new App()
  if (withPuppeteer) app.plugin(FakePuppeteer as any)
  app.plugin(plugin, config)
  await app.start()
  async function run(session: any, name: string, args: any[] = [], options: any = {}) {
    const cmd = app.$commander._commandList.find((c) => c.name === name)
    assert.ok(cmd, `command ${name} should be registered`)
    return await cmd!.execute({ session, args, options })
  }
  return { app, run }
}

const onebot = { platform: 'onebot', userId: '10001', selfId: '1', bot: { platform: 'onebot' } }
const qq = { platform: 'qq', userId: 'OPENID', selfId: 'BOT', bot: { platform: 'qq' } }

test('all commands use the tv suffix and there is no 帮助tv', async () => {
  await withApi(async (base) => {
    const { app } = await createApp(makeConfig(base))
    const names = app.$commander._commandList.map((cmd) => cmd.name)
    for (const name of [
      '菜单tv', '绑定tv', '我的绑定tv', '解绑tv', '查询tv', '定位tv', '在线tv', '找玩家tv',
      '对比tv', '运输tv', '足迹tv', '今日里程排行tv', '总里程排行tv', '封禁tv', '服务器tv', '统计tv', '版本tv', '排行tv', '车队tv',
      '车队查询tv', '活动tv', '公告tv', '新闻tv', '规则tv', '团队tv', '招募tv', '主播tv', '新春tv',
      '搜索tv', '服务器历史tv', '车队成员tv', '活动详情tv', '新闻详情tv',
      '知识库tv', '知识库查询tv', '招募详情tv',
    ]) {
      assert.ok(names.includes(name), `missing ${name}`)
    }
    assert.ok(!names.includes('帮助tv'))
    assert.ok(names.every((name) => name.endsWith('tv')))
    await app.stop().catch(() => {})
  })
})

test('OneBot text output, usage errors and image fallback', async () => {
  await withApi(async (base) => {
    const { app, run } = await createApp(makeConfig(base))
    const menu = await run(onebot, '菜单tv')
    assert.equal(typeof menu, 'string')
    assert.ok(menu.includes('绑定tv <用户ID>'))
    assert.ok(menu.includes('菜单tv'))

    const query = await run(onebot, '查询tv', ['21'])
    assert.equal(typeof query, 'string')
    assert.ok(query.includes('测试玩家'))
    assert.ok(query.includes('累计里程：14,723 km'))

    const invalid = await run(onebot, '查询tv', ['abc'])
    assert.match(String(invalid), /有效的用户 ID/)

    const missing = await run(onebot, '查询tv', ['999'])
    assert.match(String(missing), /没有找到/)

    const noDb = await run(onebot, '绑定tv', ['21'])
    assert.match(String(noDb), /未启用数据库/)

    // 强制图片但没有 puppeteer：必须回退文字，而不是报错或返回空
    const fallback = await run(onebot, '查询tv', ['21'], { image: true })
    assert.equal(typeof fallback, 'string')
    assert.ok(fallback.includes('测试玩家'))
    await app.stop().catch(() => {})
  })
})

test('QQ official Markdown / buttons can be configured', async () => {
  await withApi(async (base) => {
    {
      const { app, run } = await createApp(makeConfig(base, {
        qqOfficial: { markdown: true, buttons: true, inlineImage: true },
      }))
      const result = await run(qq, '版本tv')
      assert.ok(Array.isArray(result))
      const md = result.find((el: any) => el.type === 'qq:markdown')
      const group = result.find((el: any) => el.type === 'button-group')
      assert.ok(md)
      assert.ok(group)
      const content = md.children.map((c: any) => c.attrs?.content || '').join('')
      assert.ok(content.startsWith('## TruckverseMP 0.1.0 版本信息'))
      assert.ok(content.includes('0.1.0'))
      const buttonCommands = group.children.map((b: any) => b.attrs?.text).filter(Boolean)
      assert.ok(buttonCommands.includes('版本tv'))
      await app.stop().catch(() => {})
    }
    {
      const { app, run } = await createApp(makeConfig(base, {
        qqOfficial: { markdown: true, buttons: false, inlineImage: true },
      }))
      const result = await run(qq, '版本tv')
      assert.ok(Array.isArray(result))
      assert.ok(result.some((el: any) => el.type === 'qq:markdown'))
      assert.ok(!result.some((el: any) => el.type === 'button-group'))
      await app.stop().catch(() => {})
    }
    {
      const { app, run } = await createApp(makeConfig(base, {
        qqOfficial: { markdown: false, buttons: true, inlineImage: true },
      }))
      const result = await run(qq, '版本tv')
      assert.equal(typeof result, 'string')
      assert.ok(!String(result).includes('## '))
      await app.stop().catch(() => {})
    }
  })
})

test('footprint and mileage ranking commands render text output', async () => {
  await withApi(async (base) => {
    const { app, run } = await createApp(makeConfig(base, { evmApiBase: base }))
    const ranking = await run(onebot, '今日里程排行tv')
    assert.equal(typeof ranking, 'string')
    assert.ok(ranking.includes('今日里程排行'))
    assert.ok(ranking.includes('测试玩家'))
    assert.ok(ranking.includes('128.4 km'))

    const footprint = await run(onebot, '足迹tv', ['21', '今日'])
    assert.equal(typeof footprint, 'string')
    assert.ok(footprint.includes('今日足迹'))
    assert.ok(footprint.includes('测试玩家'))
    assert.ok(footprint.includes('1.2 km'))
    await app.stop().catch(() => {})
  })
})

test('QQ official buttons use native keyboard rows with two buttons per row', async () => {
  await withApi(async (base) => {
    const { app, run } = await createApp(makeConfig(base, {
      qqOfficial: { markdown: true, buttons: true, inlineImage: true },
    }))
    const sent: any[] = []
    const nativeSession = {
      platform: 'qq', userId: 'OPENID', selfId: 'BOT', channelId: 'CHANNEL', isDirect: false,
      messageId: 'MESSAGE', timestamp: Date.now(),
      bot: {
        platform: 'qq',
        internal: {
          async sendMessage(channelId: string, data: any) {
            sent.push({ channelId, data })
            return { id: 'sent-1' }
          },
          async sendPrivateMessage() {
            throw new Error('should not send private message in group')
          },
        },
      },
    }
    const result = await run(nativeSession, '查询tv', ['21'])
    // 原生发送已直接发出消息，命令不再返回元素；Koishi 的 execute 会把空结果归一化为 ''
    assert.ok(!result)
    assert.equal(sent.length, 1)
    const { channelId, data } = sent[0]
    assert.equal(channelId, 'CHANNEL')
    assert.equal(data.msg_type, 2)
    assert.equal(data.msg_id, 'MESSAGE')
    assert.equal(data.msg_seq, 1)
    assert.ok(data.markdown.content.includes('测试玩家'))
    const rows = data.keyboard.content.rows
    assert.deepEqual(rows.map((row: any) => row.buttons.length), [2, 2, 1])
    const labels = rows.flatMap((row: any) => row.buttons.map((b: any) => b.render_data.label))
    assert.deepEqual(labels, ['定位tv', '运输tv', '封禁tv', '刷新', '菜单tv'])
    assert.equal(rows[0].buttons[0].action.type, 2)
    assert.equal(rows[0].buttons[0].action.data, '定位tv 21')
    await app.stop().catch(() => {})
  })
})

test('QQ official image upload path and fallback', async () => {
  await withApi(async (base, state) => {
    const imageConfig = makeConfig(base, {
      output: { ...Object.fromEntries(OUTPUT_KEYS.map((k) => [k, 'image'])) } as any,
      qqOfficial: { markdown: true, buttons: true, inlineImage: true },
    })
    const { app, run } = await createApp(imageConfig, true)

    // OneBot 图片输出
    const onebotImage = await run(onebot, '版本tv')
    assert.ok(onebotImage && (onebotImage.type === 'img' || onebotImage.type === 'image'))
    assert.ok(String(onebotImage.attrs.src).startsWith('data:image/jpeg;base64,'))

    // QQ 官方：模拟素材上传成功 → Markdown 内嵌图片 + 按钮
    const uploadHttp = {
      async post(url: string) {
        if (url.endsWith('/v2/media-images/prepare')) {
          return { upload_id: 'upload-1', presigned_url: 'https://upload.example/put' }
        }
        if (url.endsWith('/v2/media-images/complete')) {
          return { url: 'qqbot-media://image/v1/test-token' }
        }
        throw new Error('unexpected url ' + url)
      },
      async put() { state.uploads++ },
    }
    const sent: any[] = []
    const qqWithHttp = {
      platform: 'qq', userId: 'OPENID', selfId: 'BOT', channelId: 'CHANNEL', isDirect: false,
      messageId: 'MESSAGE', timestamp: Date.now(),
      bot: {
        platform: 'qq', config: { endpoint: 'https://api.bot.qq.com/' }, http: uploadHttp,
        internal: {
          async sendMessage(channelId: string, data: any) {
            sent.push({ channelId, data })
            return { id: 'sent-1' }
          },
        },
      },
    }
    const inline = await run(qqWithHttp, '版本tv')
    assert.ok(!inline)
    assert.equal(sent.length, 1)
    const content = sent[0].data.markdown.content
    assert.ok(content.includes('![TruckverseMP 卡片 #960px #1000px](qqbot-media://image/v1/test-token)'))
    assert.ok(sent[0].data.keyboard.content.rows.length === 2)
    assert.deepEqual(sent[0].data.keyboard.content.rows.map((row: any) => row.buttons.length), [2, 2])
    assert.equal(state.uploads, 1)

    // QQ 官方：上传不可用时退化为普通图片 + Markdown 说明 + 按钮，不能丢内容
    const fallback = await run(qq, '版本tv')
    assert.ok(Array.isArray(fallback))
    assert.ok(fallback.some((el: any) => el.type === 'img' || el.type === 'image'))
    assert.ok(fallback.some((el: any) => el.type === 'qq:markdown'))
    assert.ok(fallback.some((el: any) => el.type === 'button-group'))
    await app.stop().catch(() => {})
  })
})
