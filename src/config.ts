import { Schema } from 'koishi'

export const DEFAULT_OFFICIAL_BOT_IDS = ['3889004629']

export const OUTPUT_KEYS = [
  'menu', 'bind', 'query', 'position', 'online', 'find',
  'search', 'footprint', 'mileageRanking',
  'server', 'stats', 'version', 'ranking', 'vtc', 'vtcQuery',
  'vtcMembers', 'event', 'eventDetail', 'announcement', 'news', 'newsDetail',
  'kb', 'kbDetail', 'rules', 'team', 'recruitment', 'recruitmentDetail',
  'stream', 'spring', 'serverHistory', 'compare', 'delivery', 'ban',
] as const

export type OutputKey = typeof OUTPUT_KEYS[number]
export type OutputMode = 'image' | 'text'

export const DEFAULT_OUTPUT: Record<OutputKey, OutputMode> = {
  menu: 'image',
  bind: 'text',
  query: 'image',
  position: 'image',
  online: 'text',
  find: 'text',
  search: 'image',
  footprint: 'image',
  mileageRanking: 'image',
  server: 'image',
  stats: 'image',
  version: 'image',
  ranking: 'image',
  vtc: 'image',
  vtcQuery: 'image',
  vtcMembers: 'image',
  event: 'image',
  eventDetail: 'image',
  announcement: 'text',
  news: 'text',
  newsDetail: 'text',
  kb: 'text',
  kbDetail: 'text',
  rules: 'text',
  team: 'text',
  recruitment: 'text',
  recruitmentDetail: 'text',
  stream: 'text',
  spring: 'image',
  serverHistory: 'image',
  compare: 'image',
  delivery: 'image',
  ban: 'text',
}

const modeUnion = Schema.union([
  Schema.const('image').description('图片'),
  Schema.const('text').description('文字'),
])

function mode(key: OutputKey, description: string) {
  return modeUnion.default(DEFAULT_OUTPUT[key]).description(description)
}

export interface Config {
  apiBase: string
  apiTimeout: number
  apiRetries: number
  pageSize: number
  rulesPageChars: number
  timezone: string
  showAvatars: boolean
  evmApiBase: string
  onebot?: {
    officialBotIds?: string[]
  }
  map: {
    enabled: boolean
    tileBaseUrl: string
    zoom: number
  }
  qqOfficial: {
    markdown: boolean
    buttons: boolean
    inlineImage: boolean
  }
  output: Record<OutputKey, OutputMode>
}

export const Config: Schema<Config> = Schema.object({
  apiBase: Schema.string()
    .default('https://truckversemp.xyz')
    .description('TruckverseMP 站点地址（不含末尾斜杠）'),
  apiTimeout: Schema.natural()
    .default(12000)
    .min(1000)
    .max(60000)
    .role('ms')
    .description('请求上游 API 的超时时间（毫秒）'),
  apiRetries: Schema.natural()
    .default(1)
    .max(5)
    .description('API 请求失败后的重试次数'),
  pageSize: Schema.natural()
    .default(10)
    .min(1)
    .max(25)
    .description('列表类指令每页展示条数'),
  rulesPageChars: Schema.natural()
    .default(700)
    .min(200)
    .max(1800)
    .description('规则tv 每页大致字符数（文字与图片共用分页）'),
  timezone: Schema.string()
    .default('Asia/Shanghai')
    .description('时间展示与“今日活动”计算使用的 IANA 时区'),
  showAvatars: Schema.boolean()
    .default(true)
    .description('图片卡片中是否加载玩家头像；没有头像或加载失败时使用官方默认图标'),
  evmApiBase: Schema.string()
    .default('https://evmapi.cxnnn.cn')
    .description('EDA 第三方数据接口地址（用于足迹、里程排行等 TruckverseMP 历史数据）'),
  onebot: Schema.object({
    officialBotIds: Schema.array(Schema.string())
      .default(DEFAULT_OFFICIAL_BOT_IDS)
      .description('OneBot 群聊中视为“官机”的 @ 目标 ID 列表；插件会自动从 QQ 官方机器人获取机器人 QQ 号并合并到此处，也可手动补充。只 @ 官机时本插件不响应'),
  }).description('OneBot 群聊路由'),
  map: Schema.object({
    enabled: Schema.boolean()
      .default(true)
      .description('定位tv 图片中是否显示 ETS2 瓦片地图与行驶方向箭头'),
    tileBaseUrl: Schema.string()
      .default('https://ets_tiles.114512.xyz/20260903/ets/')
      .description('瓦片根目录（包含 TileMapInfo.json、Cities.json 与 Tiles/ 子目录；地图更新后改这里即可）'),
    zoom: Schema.natural()
      .default(7)
      .min(0)
      .max(10)
      .description('地图显示缩放级别；会按 TileMapInfo.json 的 minZoom / maxZoom 自动夹取'),
  }).description('定位瓦片地图'),
  qqOfficial: Schema.object({
    markdown: Schema.boolean()
      .default(true)
      .description('QQ 官方机器人启用 Markdown 消息输出'),
    buttons: Schema.boolean()
      .default(true)
      .description('QQ 官方机器人启用快捷指令按钮（需同时启用 Markdown）'),
    inlineImage: Schema.boolean()
      .default(true)
      .description('QQ 官方机器人图片模式尝试上传图片并以 Markdown 内嵌图片发送；失败会自动回退普通图片或文字'),
  }).description('QQ 官方机器人输出设置'),
  output: Schema.object({
    menu: mode('menu', '菜单tv'),
    bind: mode('bind', '绑定结果'),
    query: mode('query', '查询tv'),
    position: mode('position', '定位tv'),
    online: mode('online', '在线tv'),
    find: mode('find', '找玩家tv'),
    search: mode('search', '搜索tv'),
    footprint: mode('footprint', '足迹tv'),
    mileageRanking: mode('mileageRanking', '里程排行tv'),
    server: mode('server', '服务器tv'),
    stats: mode('stats', '统计tv'),
    version: mode('version', '版本tv'),
    ranking: mode('ranking', '排行tv'),
    vtc: mode('vtc', '车队tv'),
    vtcQuery: mode('vtcQuery', '车队查询tv'),
    vtcMembers: mode('vtcMembers', '车队成员tv'),
    event: mode('event', '活动tv'),
    eventDetail: mode('eventDetail', '活动详情tv'),
    announcement: mode('announcement', '公告tv'),
    news: mode('news', '新闻tv'),
    newsDetail: mode('newsDetail', '新闻详情tv'),
    kb: mode('kb', '知识库tv'),
    kbDetail: mode('kbDetail', '知识库查询tv'),
    rules: mode('rules', '规则tv'),
    team: mode('team', '团队tv'),
    recruitment: mode('recruitment', '招募tv'),
    recruitmentDetail: mode('recruitmentDetail', '招募详情tv'),
    stream: mode('stream', '主播tv'),
    spring: mode('spring', '新春tv'),
    serverHistory: mode('serverHistory', '服务器历史tv'),
    compare: mode('compare', '对比tv'),
    delivery: mode('delivery', '运输tv'),
    ban: mode('ban', '封禁tv'),
  }).description('各指令默认输出方式（可在指令后加 -i 强制图片、-t 强制文字）'),
})
