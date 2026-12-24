import test from 'node:test'
import assert from 'node:assert/strict'
import { eventListCard, newsCard, playerCard, rulesCard, vtcListCard } from '../src/render/cards'
import { renderSheet } from '../src/render/html'

test('player card escapes all upstream text', () => {
  const html = playerCard({
    id: 7,
    name: '<script>alert("name")</script>',
    tag: '"><img src=x onerror=alert(1)>',
    position: { name: '<b>role</b>' },
    vtc: { id: 1, name: '<i>vtc</i>', tag: '<svg onload=alert(1)>', members: 1 },
    totals: { deliveries: 1, distance_km: 2, revenue: 3, mass_t: 4 },
    deliveries: [{ cargo: '<script>cargo</script>', src: 'A<script>', dst: 'B', distance_km: 1 }],
    badges: [{ name: '<img src=x onerror=alert(1)>' }],
    banned: true,
    bans_public: false,
  }, 'Asia/Shanghai', '<img src=x onerror=alert(2)>')
  assert.ok(html.includes('&lt;script&gt;alert(&quot;name&quot;)&lt;/script&gt;'))
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'))
  assert.ok(html.includes('&lt;b&gt;role&lt;/b&gt;'))
  assert.ok(!html.includes('<script>'))
  assert.ok(!html.includes('<img src=x'))
  assert.ok(!html.includes('<svg onload'))
})

test('sheet subtitle and stamp are escaped', () => {
  const html = renderSheet({
    eyebrow: 'TEST',
    title: 'T',
    subtitle: '<script>subtitle</script>',
    stamp: '<img src=x>',
    body: '<p>ok</p>',
    timeZone: 'Asia/Shanghai',
  })
  assert.ok(html.includes('&lt;script&gt;subtitle&lt;/script&gt;'))
  assert.ok(html.includes('&lt;img src=x&gt;'))
  assert.ok(html.includes('<p>ok</p>'))
})

test('news / event / vtc lists escape upstream strings', () => {
  const news = newsCard({
    items: [{ id: 1, title: '<script>n</script>', summary: '<img src=x onerror=1>', author: { id: 1, name: '<b>a</b>' } }],
    total: 1, page: 1, pageCount: 1, covers: {}, timeZone: 'Asia/Shanghai',
  })
  assert.ok(!news.includes('<script>'))
  assert.ok(!news.includes('<img src=x'))
  const events = eventListCard({
    items: [{ id: 1, title: '<script>e</script>', depart_city: '<b>d</b>', arrive_city: '<i>a</i>', organizer: { id: 2, name: '<u>o</u>' } }],
    categoryLabel: '全部', total: 1, page: 1, pageCount: 1, banners: { 1: '<img src=x>' }, timeZone: 'Asia/Shanghai',
  })
  assert.ok(!events.includes('<script>'))
  assert.ok(!events.includes('<b>d</b>'))
  assert.ok(!events.includes('<img src=x'))
  const vtc = vtcListCard({
    items: [{ id: 1, name: '<script>v</script>', tag: '<b>t</b>', slogan: '<i>s</i>', members: 1 }],
    total: 1, page: 1, pageCount: 1, filterNote: '<b>note</b>', timeZone: 'Asia/Shanghai',
  })
  assert.ok(!vtc.includes('<script>'))
  assert.ok(!vtc.includes('<b>note</b>'))
})

test('rules card renders upstream markdown safely', () => {
  const html = rulesCard('# 规则\n<script>alert(1)</script>\n**重点**', 1, 1, 'Asia/Shanghai')
  assert.ok(html.includes('<h2>规则</h2>'))
  assert.ok(html.includes('<strong>重点</strong>'))
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'))
  assert.ok(!html.includes('<script>'))
})

test('community contributor is only shown for patron users', () => {
  const contributor = { key: 'contributor', name: '社区贡献者', color: '#3ACCFD' }
  const base: any = { id: 1, name: '测试', created: 1797016271, last_seen: 1798023950, totals: {} }
  const manager = playerCard({
    ...base, id: 177, name: '粥粥', position: { name: '支持经理' },
    honor_level: contributor, name_color: '', patron: false,
  }, 'Asia/Shanghai')
  const honored = playerCard({
    ...base, id: 73, name: '迟遇',
    honor_level: contributor, name_color: '#3ACCFD', patron: true,
  }, 'Asia/Shanghai')
  const ordinary = playerCard({
    ...base, id: 613, name: 'ctx.command',
    honor_level: contributor, name_color: '', patron: false,
  }, 'Asia/Shanghai')
  assert.ok(!manager.includes('社区贡献者'))
  assert.ok(manager.includes('支持经理'))
  assert.ok(manager.includes('荣誉会员'))
  assert.ok(honored.includes('社区贡献者'))
  assert.ok(!ordinary.includes('社区贡献者'))
  assert.ok(ordinary.includes('荣誉会员'))
})

test('player card shows online server name and badge icons before badge names', () => {
  const html = playerCard({
    id: 401,
    name: '在线玩家',
    online: { code: 'TV', name: 'TVMP公测周无规则警车服务器', pid: 1 },
    totals: {},
    badges: [{ id: 6, name: '掌灯人', name_en: 'Lantern Keeper', icon: '/uploads/site/badge.png' }],
  }, 'Asia/Shanghai', '', ['data:image/png;base64,AAAA'])
  assert.ok(html.includes('在线服务器'))
  assert.ok(html.includes('TVMP公测周无规则警车服务器 (TV)'))
  assert.ok(html.includes('<img class="badge-icon" src="data:image/png;base64,AAAA" alt="">'))
  assert.ok(html.indexOf('class="badge-icon"') < html.indexOf('掌灯人'))
})
