import { escapeHtml } from '../util/text'
import { formatDateTime } from '../util/format'

export const CARD_WIDTH = 960

const BASE_CSS = `
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{width:${CARD_WIDTH}px;background:#DCD2C0;color:#1E2328;font-family:"Noto Sans SC","Source Han Sans SC","Microsoft YaHei","PingFang SC",sans-serif;font-size:15px;line-height:1.55;-webkit-font-smoothing:antialiased}
.page{width:${CARD_WIDTH}px;padding:22px;background:radial-gradient(120% 90% at 8% 0%,rgba(184,92,30,.12),transparent 55%),radial-gradient(100% 80% at 100% 100%,rgba(46,94,78,.10),transparent 60%),#DCD2C0}
.sheet{position:relative;background:#F5EFE3;border:1px solid #252B30;padding:24px 32px 16px;box-shadow:8px 8px 0 rgba(37,43,48,.14);overflow:hidden}
.sheet::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.45;background-image:linear-gradient(rgba(37,43,48,.028) 1px,transparent 1px);background-size:100% 28px}
.sheet::after{content:"";position:absolute;left:0;right:0;bottom:0;height:7px;background:repeating-linear-gradient(90deg,#252B30 0 2px,transparent 2px 8px);opacity:.75}
.sheet>*{position:relative;z-index:1}
.masthead{display:flex;justify-content:space-between;align-items:center;gap:20px;border-bottom:1px solid #252B30;padding-bottom:8px;font-family:Consolas,"Courier New",monospace;font-size:10.5px;letter-spacing:.16em;text-transform:uppercase}
.brand{font-weight:700}
.mast-right{display:flex;gap:16px;color:#5F5A50}
.title-row{display:flex;justify-content:space-between;gap:26px;align-items:flex-start;padding-top:19px}
h1{font-family:"Noto Serif SC","Source Han Serif SC","Songti SC","SimSun",serif;font-size:38px;line-height:1.16;margin:0;font-weight:700;letter-spacing:.02em;color:#1B2024;overflow-wrap:anywhere}
.subtitle{margin:8px 0 0;color:#6B6559;font-size:14px;line-height:1.6;overflow-wrap:anywhere}
.stamp{flex:none;border:2px solid currentColor;padding:6px 10px 5px;font-family:Consolas,"Courier New",monospace;font-size:10.5px;font-weight:700;letter-spacing:.12em;transform:rotate(-4deg);text-transform:uppercase;margin-top:5px;background:rgba(245,239,227,.7);max-width:230px;text-align:center}
.stamp.ok{color:#2E5E4E}.stamp.warn{color:#B85C1E}.stamp.danger{color:#A03B31}.stamp.muted{color:#70695D}
.rule{height:1px;background:#252B30;margin-top:16px;position:relative}
.rule::after{content:"";position:absolute;right:0;top:-3px;width:56px;height:7px;background:repeating-linear-gradient(90deg,#252B30 0 2px,transparent 2px 6px)}
.lede{font-size:14.5px;color:#3B403F;margin:15px 0 0;line-height:1.75;overflow-wrap:anywhere}
.metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid #252B30;border-bottom:1px solid #252B30;margin-top:18px}
.metrics.cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}
.metrics.cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}
.metric{padding:13px 13px 12px;border-right:1px solid rgba(37,43,48,.35);min-width:0}
.metric:last-child{border-right:0}
.value{font-family:Consolas,"Courier New",monospace;font-size:26px;font-weight:700;line-height:1.15;letter-spacing:-.02em;color:#1E2328;overflow-wrap:anywhere}
.label{font-size:10.5px;letter-spacing:.12em;color:#6B6559;margin-top:5px;text-transform:uppercase}
.note{font-size:11px;color:#8B8172;margin-top:4px}
.section{margin-top:21px}
.section-head{display:flex;align-items:baseline;justify-content:space-between;gap:20px;border-bottom:1px solid rgba(37,43,48,.35);padding-bottom:5px;margin-bottom:9px}
.section-head h2{font-family:"Noto Serif SC","Songti SC","SimSun",serif;font-size:13px;font-weight:700;letter-spacing:.14em;margin:0;text-transform:uppercase}
.section-head span{font-family:Consolas,"Courier New",monospace;font-size:10.5px;color:#8B8172}
.grid2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 30px}
.grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.kv{display:flex;justify-content:space-between;gap:18px;padding:5px 0;border-bottom:1px dotted rgba(37,43,48,.30);font-size:13.5px;min-width:0}
.kv .k{color:#6B6559;white-space:nowrap}
.kv .v{text-align:right;font-weight:600;overflow-wrap:anywhere;min-width:0}
.kv .v.mono{font-family:Consolas,"Courier New",monospace;font-weight:700}
.pill{display:inline-block;border:1px solid #252B30;padding:2px 8px 1px;font-size:10.5px;line-height:1.55;margin:0 5px 4px 0;font-family:Consolas,"Courier New",monospace;font-weight:700;letter-spacing:.04em;white-space:nowrap}
.pill.ok{color:#2E5E4E;border-color:#2E5E4E;background:rgba(46,94,78,.08)}
.pill.warn{color:#B85C1E;border-color:#B85C1E;background:rgba(184,92,30,.08)}
.pill.danger{color:#A03B31;border-color:#A03B31;background:rgba(160,59,49,.08)}
.pill.muted{color:#70695D;border-color:#8B8172}
.pill.solid{background:#252B30;color:#F5EFE3;border-color:#252B30}
table{width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed}
th{text-align:left;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:#6B6559;border-bottom:1px solid #252B30;padding:6px 8px;font-weight:700;white-space:nowrap}
td{padding:8px 8px;border-bottom:1px solid rgba(37,43,48,.22);vertical-align:top;overflow-wrap:anywhere}
tr:last-child td{border-bottom:0}
.rank{font-family:Consolas,"Courier New",monospace;font-weight:700;font-size:15px}
.rank.top{color:#B85C1E}
.mono{font-family:Consolas,"Courier New",monospace}
.muted{color:#70695D}
.strong{font-weight:700;color:#1E2328}
.accent{color:#B85C1E}
.good{color:#2E5E4E}
.bad{color:#A03B31}
.small{font-size:12px}
.big{font-size:20px;font-weight:700;line-height:1.3}
.meter{height:8px;background:rgba(37,43,48,.12);border:1px solid rgba(37,43,48,.3);margin-top:6px;overflow:hidden}
.meter>i{display:block;height:100%;background:#2E5E4E}
.meter.warn>i{background:#B85C1E}
.meter.full>i{background:#A03B31}
.ticket{border:1px solid #252B30;padding:13px 15px 12px;margin-top:12px;background:rgba(255,255,255,.24);position:relative}
.ticket:first-child{margin-top:0}
.ticket-head{display:flex;justify-content:space-between;gap:18px;align-items:flex-start}
.ticket-title{font-family:"Noto Serif SC","Songti SC","SimSun",serif;font-size:18px;font-weight:700;line-height:1.35;overflow-wrap:anywhere}
.ticket-sub{font-size:12px;color:#6B6559;margin-top:4px}
.ticket-meta{display:flex;flex-wrap:wrap;gap:0 22px;margin-top:9px;font-size:12.5px;color:#3B403F}
.ticket-meta b{font-weight:700;color:#1E2328}
.route{display:grid;grid-template-columns:minmax(0,1fr) 54px minmax(0,1fr);align-items:center;gap:10px;margin-top:11px}
.route .end{font-family:"Noto Serif SC","Songti SC","SimSun",serif;font-size:20px;font-weight:700;overflow-wrap:anywhere}
.route .end.right{text-align:right}
.route .end small{display:block;font-family:"Noto Sans SC","Microsoft YaHei",sans-serif;font-size:11px;color:#6B6559;font-weight:400;margin-top:2px}
.route .line{height:1px;background:#252B30;position:relative}
.route .line::after{content:"";position:absolute;right:-1px;top:-3px;border-top:3.5px solid transparent;border-bottom:3.5px solid transparent;border-left:7px solid #252B30}
.event-banner{width:100%;height:96px;object-fit:cover;border:1px solid #252B30;margin-bottom:11px;display:block;filter:saturate(.85)}
.cover{width:100%;height:124px;object-fit:cover;border:1px solid #252B30;margin-bottom:11px;display:block;filter:saturate(.85)}
.avatar{width:84px;height:84px;object-fit:cover;border:1px solid #252B30;display:block;background:#E3DAC9}
.avatar.ph{display:flex;align-items:center;justify-content:center;font-family:"Noto Serif SC","Songti SC","SimSun",serif;font-size:34px;font-weight:700;color:#B85C1E;background:#E7DECD}
.profile-head{display:flex;gap:18px;align-items:flex-start;margin-top:4px}
.profile-name{font-family:"Noto Serif SC","Songti SC","SimSun",serif;font-size:28px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}
.profile-sub{font-size:12.5px;color:#6B6559;margin-top:4px;overflow-wrap:anywhere}
.badge-list{display:flex;flex-wrap:wrap;gap:5px 0;margin-top:2px}
.badge-chip{display:inline-flex;align-items:center;gap:5px;border:1px solid #252B30;background:rgba(255,255,255,.22);padding:2px 9px 2px 5px;margin:0 5px 4px 0;font-size:11px;font-weight:600;line-height:1.55;color:#3B403F;white-space:nowrap}
.badge-icon{width:18px;height:18px;object-fit:contain;display:block;flex:none}
.badge-fallback{width:12px;height:12px;background:#B85C1E;display:block;flex:none;transform:rotate(45deg)}
.notice{border-left:3px solid #B85C1E;background:rgba(184,92,30,.07);padding:9px 12px;font-size:12.5px;color:#4D4438;margin-top:12px;line-height:1.65}
.notice.danger{border-left-color:#A03B31;background:rgba(160,59,49,.07)}
.notice.ok{border-left-color:#2E5E4E;background:rgba(46,94,78,.07)}
.paragraph{font-size:13.5px;line-height:1.8;color:#30383A}
.paragraph p{margin:0 0 8px}
.paragraph h2,.paragraph h3,.paragraph h4,.paragraph h5,.paragraph h6{font-family:"Noto Serif SC","Songti SC","SimSun",serif;font-size:16px;margin:13px 0 6px}
.paragraph ul,.paragraph ol{margin:5px 0 9px;padding-left:22px}
.paragraph li{margin:3px 0}
.paragraph code{font-family:Consolas,"Courier New",monospace;background:rgba(37,43,48,.08);padding:1px 4px}
.compass{width:112px;height:112px;border:2px solid #252B30;border-radius:50%;position:relative;background:radial-gradient(circle at 50% 50%,rgba(184,92,30,.08),transparent 65%)}
.compass::before,.compass::after{content:"";position:absolute;background:rgba(37,43,48,.35)}
.compass::before{left:50%;top:8px;bottom:8px;width:1px}
.compass::after{top:50%;left:8px;right:8px;height:1px}
.needle{position:absolute;left:50%;top:50%;width:4px;height:43px;margin-left:-2px;margin-top:-43px;background:#B85C1E;transform-origin:50% 100%;clip-path:polygon(50% 0,100% 100%,0 100%)}
.compass-n{position:absolute;left:50%;top:4px;transform:translateX(-50%);font-family:Consolas,monospace;font-size:10px;font-weight:700}
.center-dot{position:absolute;left:50%;top:50%;width:7px;height:7px;margin:-3.5px;border-radius:50%;background:#252B30}
.telemetry{display:flex;gap:24px;align-items:center;margin-top:4px}
.telemetry .big{font-family:Consolas,"Courier New",monospace;font-size:42px;font-weight:700;line-height:1}
.telemetry .unit{font-size:12px;color:#6B6559;letter-spacing:.1em;text-transform:uppercase;margin-top:4px}
.empty{padding:28px 10px;text-align:center;color:#6B6559;font-family:"Noto Serif SC","SimSun",serif;font-size:17px}
.footer{display:flex;justify-content:space-between;gap:20px;border-top:1px solid #252B30;margin-top:23px;padding-top:9px;font-size:10.5px;color:#6B6559;letter-spacing:.04em}
.footer .mono{letter-spacing:.06em}
.menu-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px 28px;margin-top:12px}
.menu-group{border-top:1px solid #252B30;padding-top:8px}
.menu-title{font-family:"Noto Serif SC","SimSun",serif;font-size:13px;font-weight:700;letter-spacing:.12em;margin-bottom:4px}
.menu-row{display:flex;gap:10px;font-size:11.5px;padding:3px 0;border-bottom:1px dotted rgba(37,43,48,.18)}
.menu-row .cmd{font-family:Consolas,monospace;font-weight:700;white-space:nowrap;color:#8C4414}
.menu-row .desc{color:#5E5A51;min-width:0}
.list-row{display:flex;justify-content:space-between;gap:16px;padding:7px 0;border-bottom:1px solid rgba(37,43,48,.18);font-size:13px}
.list-row:last-child{border-bottom:0}
.list-row .main{min-width:0;overflow-wrap:anywhere}
.list-row .side{flex:none;text-align:right;color:#5E5A51;font-family:Consolas,monospace;font-size:12px}
.muted-box{border:1px dashed rgba(37,43,48,.4);padding:11px 13px;font-size:12.5px;color:#5E5A51}
.history-chart{border:1px solid #252B30;background:rgba(255,255,255,.2);padding:10px 12px 6px;margin-top:4px}
.history-chart svg{display:block;width:100%;height:auto;font-family:Consolas,"Courier New",monospace}
.map-panel{position:relative;width:100%;height:420px;overflow:hidden;background:#171D21;border:1px solid #252B30;margin-top:16px;box-shadow:inset 0 0 0 1px rgba(245,239,227,.06)}
.map-tile{position:absolute;max-width:none;display:block;pointer-events:none;user-select:none;image-rendering:auto}
.map-panel::after{content:"";position:absolute;inset:0;z-index:4;pointer-events:none;box-shadow:inset 0 0 38px 8px rgba(10,13,15,.55)}
.track-svg{position:absolute;left:0;top:0;z-index:5;pointer-events:none;overflow:visible;filter:drop-shadow(0 2px 3px rgba(0,0,0,.55))}
.map-marker{position:absolute;width:0;height:0;z-index:7}
.map-arrow{position:absolute;left:-21px;top:-21px;width:42px;height:42px;transform-origin:50% 50%;filter:drop-shadow(0 2px 3px rgba(0,0,0,.65))}
.map-dot{position:absolute;left:-4px;top:-4px;width:8px;height:8px;border-radius:50%;background:#F5EFE3;border:2px solid #B85C1E;box-sizing:border-box}
.map-overlay{position:absolute;left:10px;top:9px;z-index:6;background:rgba(15,19,22,.84);color:#F5EFE3;font-family:Consolas,"Courier New",monospace;font-size:10px;letter-spacing:.08em;padding:4px 8px;border:1px solid rgba(245,239,227,.32)}
.map-north{position:absolute;right:10px;top:9px;z-index:6;background:rgba(15,19,22,.84);color:#F5EFE3;font-family:Consolas,"Courier New",monospace;font-size:11px;font-weight:700;padding:4px 8px;border:1px solid rgba(245,239,227,.32)}
`

export interface SheetOptions {
  eyebrow: string
  title: string
  subtitle?: string
  stamp?: string
  stampTone?: 'ok' | 'warn' | 'danger' | 'muted'
  record?: string
  body: string
  footerLeft?: string
  timeZone: string
  h1Size?: number
}

export function renderSheet(opts: SheetOptions): string {
  const now = formatDateTime(Math.floor(Date.now() / 1000), opts.timeZone)
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${escapeHtml(opts.title)}</title><style>${BASE_CSS}</style></head><body>
<div class="page"><article class="sheet">
<div class="masthead"><span class="brand">TRUCKVERSE MP / PUBLIC RECORD</span><span class="mast-right"><span>${escapeHtml(opts.eyebrow)}</span>${opts.record ? `<span>${escapeHtml(opts.record)}</span>` : ''}</span></div>
<div class="title-row"><div><h1${opts.h1Size ? ` style="font-size:${Number(opts.h1Size)}px"` : ''}>${escapeHtml(opts.title)}</h1>${opts.subtitle ? `<p class="subtitle">${escapeHtml(opts.subtitle)}</p>` : ''}</div>${opts.stamp ? `<div class="stamp ${opts.stampTone || 'muted'}">${escapeHtml(opts.stamp)}</div>` : ''}</div>
<div class="rule"></div>
${opts.body}
<div class="footer"><span>${escapeHtml(opts.footerLeft || '')}</span><span class="mono">${escapeHtml(now)}</span></div>
</article></div></body></html>`
}

export function sectionHtml(title: string, body: string, hint = ''): string {
  return `<section class="section"><div class="section-head"><h2>${escapeHtml(title)}</h2>${hint ? `<span>${escapeHtml(hint)}</span>` : ''}</div>${body}</section>`
}

export function metricsHtml(items: Array<{ value: string; label: string; note?: string }>, cols?: 2 | 3 | 4): string {
  const cls = cols && cols !== 4 ? ` cols-${cols}` : ''
  return `<div class="metrics${cls}">${items.map((item) => `<div class="metric"><div class="value">${escapeHtml(item.value)}</div><div class="label">${escapeHtml(item.label)}</div>${item.note ? `<div class="note">${escapeHtml(item.note)}</div>` : ''}</div>`).join('')}</div>`
}

export function kvHtml(items: Array<{ label: string; value?: string; html?: string; mono?: boolean }>): string {
  return items.map((item) => `<div class="kv"><span class="k">${escapeHtml(item.label)}</span><span class="v${item.mono ? ' mono' : ''}">${item.html != null ? item.html : escapeHtml(item.value ?? '—')}</span></div>`).join('')
}

export function pillHtml(text: string, tone = 'muted'): string {
  return `<span class="pill ${tone}">${escapeHtml(text)}</span>`
}

export function pillsHtml(items: Array<{ text: string; tone?: string }>): string {
  return `<div class="badge-list">${items.map((item) => pillHtml(item.text, item.tone || 'muted')).join('')}</div>`
}

export function meterHtml(percent: number, tone = ''): string {
  const pct = Math.max(0, Math.min(100, Number(percent) || 0))
  return `<div class="meter ${tone}"><i style="width:${pct.toFixed(1)}%"></i></div>`
}

export function emptyHtml(text = '暂无数据'): string {
  return `<div class="empty">${escapeHtml(text)}</div>`
}
