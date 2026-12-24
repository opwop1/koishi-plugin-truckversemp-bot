import test from 'node:test'
import assert from 'node:assert/strict'
import {
  dateKey, displayHonor, displayRole, formatDateTime, formatDuration, formatHeading, formatMass, formatNum, normalizeId,
  normalizePage, safeColor, truncate,
} from '../src/util/format'
import {
  chunkTextByLines, escapeHtml, escapeMarkdown, markdownToSafeHtml, toQQMarkdown,
} from '../src/util/text'

test('id and page normalization', () => {
  assert.equal(normalizeId('21'), 21)
  assert.equal(normalizeId('#21'), 21)
  assert.equal(normalizeId('＃21'), 21)
  assert.equal(normalizeId('0'), null)
  assert.equal(normalizeId('-1'), null)
  assert.equal(normalizeId('abc'), null)
  assert.equal(normalizeId(''), null)
  assert.equal(normalizePage('2'), 2)
  assert.equal(normalizePage('0'), 1)
  assert.equal(normalizePage('abc'), 1)
})

test('timezone-aware date formatting', () => {
  assert.equal(formatDateTime(1, 'Asia/Shanghai'), '1970-01-01 08:00')
  assert.equal(formatDateTime(1, 'UTC'), '1970-01-01 00:00')
  assert.equal(formatDateTime(0, 'Asia/Shanghai'), '—')
  assert.equal(dateKey(1, 'Asia/Shanghai'), '1970-01-01')
  assert.equal(dateKey(1, 'UTC'), '1970-01-01')
})

test('number, distance and duration formatting', () => {
  assert.equal(formatNum(1234567), '1,234,567')
  assert.equal(formatNum(undefined), '—')
  assert.equal(formatMass(310.04), '310 t')
  assert.equal(formatDuration(3700), '1 小时 1 分')
  assert.equal(formatDuration(90000), '1 天 1 小时')
  assert.equal(formatDuration(0), '0 分')
  // 接口 heading=0 为北，增大为逆时针；展示为从北顺时针的导航方位角
  assert.equal(formatHeading(0), '北 0°')
  assert.equal(formatHeading(Math.PI / 2), '西 270°')
  assert.equal(formatHeading(-Math.PI / 2), '东 90°')
  assert.equal(formatHeading(undefined), '—')
  assert.equal(safeColor('#f5b324'), '#f5b324')
  assert.equal(safeColor('red;background:url(x)'), '#B85C1E')
  assert.equal(truncate('  多  个\n空白  ', 20), '多 个 空白')
  assert.equal(truncate('abcdefghij', 5), 'abcd…')
})

test('HTML escaping', () => {
  assert.equal(escapeHtml('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;')
  assert.equal(escapeHtml("'&"), '&#39;&amp;')
})

test('honor title requires both patron and honor_level', () => {
  const contributor = { key: 'contributor', name: '社区贡献者', color: '#3ACCFD' }
  // 177：支持经理，patron=false，接口仍返回默认 honor_level → 不显示社区贡献者
  assert.equal(displayHonor({ patron: false, honor_level: contributor, name_color: '' }), null)
  // 73：patron=true 且有 honor_level → 荣誉会员：社区贡献者
  assert.deepEqual(displayHonor({ patron: true, honor_level: contributor, name_color: '#3ACCFD' }), contributor)
  // 613：普通玩家，patron=false → 不显示
  assert.equal(displayHonor({ patron: false, honor_level: contributor, name_color: '' }), null)
  // 只有 patron 没有 honor_level 也不显示
  assert.equal(displayHonor({ patron: true, honor_level: null }), null)
  // 只有 name_color 不能证明身份
  assert.equal(displayHonor({ patron: false, honor_level: contributor, name_color: '#3ACCFD' }), null)
})

test('ordinary players are displayed as 玩家 instead of an empty role', () => {
  // 401：role=player、position=null、staff_title=""
  assert.equal(displayRole({ role: 'player', position: null, staff_title: '' }), '玩家')
  // 177：支持经理
  assert.equal(displayRole({ role: 'support_manager', position: { name: '支持经理' }, staff_title: '' }), '支持经理')
  // 有员工头衔但 position 为空时优先展示员工头衔
  assert.equal(displayRole({ role: 'x', position: null, staff_title: '测试员' }), '测试员')
})

test('QQ markdown conversion keeps structure and escapes dangerous inline syntax', () => {
  const md = toQQMarkdown('玩家档案 · A_B\n━━━━━━━━━━━━\n【累计数据】\n#1 [x](y) *test*')
  assert.match(md, /^## 玩家档案 · A\\_B/)
  assert.ok(md.includes('\n---\n'))
  assert.ok(md.includes('#### 累计数据'))
  assert.ok(md.includes('\\#1'))
  assert.ok(md.includes('\\[x\\](y)'))
  assert.ok(md.includes('\\*test\\*'))
  const urlMd = toQQMarkdown('标题\n链接 https://example.com/a?b=1 结束')
  assert.ok(urlMd.includes('https://example.com/a?b=1'))
})

test('markdown escape leaves normal punctuation alone', () => {
  assert.equal(escapeMarkdown('版本 0.1.0 (test) - ok'), '版本 0.1.0 (test) - ok')
  assert.equal(escapeMarkdown('a_b*c'), 'a\\_b\\*c')
})

test('chunk text by lines and hard-split oversized lines', () => {
  assert.deepEqual(chunkTextByLines('aaaaaaaaaa\nbbbbbbbbbb', 12), ['aaaaaaaaaa', 'bbbbbbbbbb'])
  assert.deepEqual(chunkTextByLines('abcdefghijklmnopqrstuvwxyz', 10), ['abcdefghij', 'klmnopqrst', 'uvwxyz'])
  assert.deepEqual(chunkTextByLines('', 10), [''])
})

test('rules markdown is rendered to safe html', () => {
  const html = markdownToSafeHtml('# 标题\n**粗体** <script>alert(1)</script>\n- 项目一\n- 项目二')
  assert.ok(html.includes('<h2>标题</h2>'))
  assert.ok(html.includes('<strong>粗体</strong>'))
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'))
  assert.ok(!html.includes('<script>'))
  assert.ok(html.includes('<ul>'))
  assert.ok(html.includes('<li>项目一</li>'))
})
