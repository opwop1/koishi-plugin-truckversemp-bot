var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  Config: () => Config,
  apply: () => apply,
  discoverOfficialBotIds: () => discoverOfficialBotIds,
  inject: () => inject,
  name: () => name,
  shouldIgnoreOneBotMention: () => shouldIgnoreOneBotMention,
  usage: () => usage
});
module.exports = __toCommonJS(index_exports);

// src/config.ts
var import_koishi = require("koishi");
var DEFAULT_OFFICIAL_BOT_IDS = ["3889004629"];
var DEFAULT_OUTPUT = {
  menu: "image",
  bind: "text",
  query: "image",
  position: "image",
  online: "text",
  find: "text",
  search: "image",
  footprint: "image",
  mileageRanking: "image",
  server: "image",
  stats: "image",
  version: "image",
  ranking: "image",
  vtc: "image",
  vtcQuery: "image",
  vtcMembers: "image",
  event: "image",
  eventDetail: "image",
  announcement: "text",
  news: "text",
  newsDetail: "text",
  kb: "text",
  kbDetail: "text",
  rules: "text",
  team: "text",
  recruitment: "text",
  recruitmentDetail: "text",
  stream: "text",
  spring: "image",
  serverHistory: "image",
  compare: "image",
  delivery: "image",
  ban: "text"
};
var modeUnion = import_koishi.Schema.union([
  import_koishi.Schema.const("image").description("\u56FE\u7247"),
  import_koishi.Schema.const("text").description("\u6587\u5B57")
]);
function mode(key, description) {
  return modeUnion.default(DEFAULT_OUTPUT[key]).description(description);
}
var Config = import_koishi.Schema.object({
  apiBase: import_koishi.Schema.string().default("https://truckversemp.xyz").description("TruckverseMP \u7AD9\u70B9\u5730\u5740\uFF08\u4E0D\u542B\u672B\u5C3E\u659C\u6760\uFF09"),
  apiTimeout: import_koishi.Schema.natural().default(12e3).min(1e3).max(6e4).role("ms").description("\u8BF7\u6C42\u4E0A\u6E38 API \u7684\u8D85\u65F6\u65F6\u95F4\uFF08\u6BEB\u79D2\uFF09"),
  apiRetries: import_koishi.Schema.natural().default(1).max(5).description("API \u8BF7\u6C42\u5931\u8D25\u540E\u7684\u91CD\u8BD5\u6B21\u6570"),
  pageSize: import_koishi.Schema.natural().default(10).min(1).max(25).description("\u5217\u8868\u7C7B\u6307\u4EE4\u6BCF\u9875\u5C55\u793A\u6761\u6570"),
  rulesPageChars: import_koishi.Schema.natural().default(700).min(200).max(1800).description("\u89C4\u5219tv \u6BCF\u9875\u5927\u81F4\u5B57\u7B26\u6570\uFF08\u6587\u5B57\u4E0E\u56FE\u7247\u5171\u7528\u5206\u9875\uFF09"),
  timezone: import_koishi.Schema.string().default("Asia/Shanghai").description("\u65F6\u95F4\u5C55\u793A\u4E0E\u201C\u4ECA\u65E5\u6D3B\u52A8\u201D\u8BA1\u7B97\u4F7F\u7528\u7684 IANA \u65F6\u533A"),
  showAvatars: import_koishi.Schema.boolean().default(true).description("\u56FE\u7247\u5361\u7247\u4E2D\u662F\u5426\u52A0\u8F7D\u73A9\u5BB6\u5934\u50CF\uFF1B\u6CA1\u6709\u5934\u50CF\u6216\u52A0\u8F7D\u5931\u8D25\u65F6\u4F7F\u7528\u5B98\u65B9\u9ED8\u8BA4\u56FE\u6807"),
  evmApiBase: import_koishi.Schema.string().default("https://evmapi.cxnnn.cn").description("EDA \u7B2C\u4E09\u65B9\u6570\u636E\u63A5\u53E3\u5730\u5740\uFF08\u7528\u4E8E\u8DB3\u8FF9\u3001\u91CC\u7A0B\u6392\u884C\u7B49 TruckverseMP \u5386\u53F2\u6570\u636E\uFF09"),
  onebot: import_koishi.Schema.object({
    officialBotIds: import_koishi.Schema.array(import_koishi.Schema.string()).default(DEFAULT_OFFICIAL_BOT_IDS).description("OneBot \u7FA4\u804A\u4E2D\u89C6\u4E3A\u201C\u5B98\u673A\u201D\u7684 @ \u76EE\u6807 ID \u5217\u8868\uFF1B\u63D2\u4EF6\u4F1A\u81EA\u52A8\u4ECE QQ \u5B98\u65B9\u673A\u5668\u4EBA\u83B7\u53D6\u673A\u5668\u4EBA QQ \u53F7\u5E76\u5408\u5E76\u5230\u6B64\u5904\uFF0C\u4E5F\u53EF\u624B\u52A8\u8865\u5145\u3002\u53EA @ \u5B98\u673A\u65F6\u672C\u63D2\u4EF6\u4E0D\u54CD\u5E94")
  }).description("OneBot \u7FA4\u804A\u8DEF\u7531"),
  map: import_koishi.Schema.object({
    enabled: import_koishi.Schema.boolean().default(true).description("\u5B9A\u4F4Dtv \u56FE\u7247\u4E2D\u662F\u5426\u663E\u793A ETS2 \u74E6\u7247\u5730\u56FE\u4E0E\u884C\u9A76\u65B9\u5411\u7BAD\u5934"),
    tileBaseUrl: import_koishi.Schema.string().default("https://ets_tiles.114512.xyz/20260903/ets/").description("\u74E6\u7247\u6839\u76EE\u5F55\uFF08\u5305\u542B TileMapInfo.json\u3001Cities.json \u4E0E Tiles/ \u5B50\u76EE\u5F55\uFF1B\u5730\u56FE\u66F4\u65B0\u540E\u6539\u8FD9\u91CC\u5373\u53EF\uFF09"),
    zoom: import_koishi.Schema.natural().default(7).min(0).max(10).description("\u5730\u56FE\u663E\u793A\u7F29\u653E\u7EA7\u522B\uFF1B\u4F1A\u6309 TileMapInfo.json \u7684 minZoom / maxZoom \u81EA\u52A8\u5939\u53D6")
  }).description("\u5B9A\u4F4D\u74E6\u7247\u5730\u56FE"),
  qqOfficial: import_koishi.Schema.object({
    markdown: import_koishi.Schema.boolean().default(true).description("QQ \u5B98\u65B9\u673A\u5668\u4EBA\u542F\u7528 Markdown \u6D88\u606F\u8F93\u51FA"),
    buttons: import_koishi.Schema.boolean().default(true).description("QQ \u5B98\u65B9\u673A\u5668\u4EBA\u542F\u7528\u5FEB\u6377\u6307\u4EE4\u6309\u94AE\uFF08\u9700\u540C\u65F6\u542F\u7528 Markdown\uFF09"),
    inlineImage: import_koishi.Schema.boolean().default(true).description("QQ \u5B98\u65B9\u673A\u5668\u4EBA\u56FE\u7247\u6A21\u5F0F\u5C1D\u8BD5\u4E0A\u4F20\u56FE\u7247\u5E76\u4EE5 Markdown \u5185\u5D4C\u56FE\u7247\u53D1\u9001\uFF1B\u5931\u8D25\u4F1A\u81EA\u52A8\u56DE\u9000\u666E\u901A\u56FE\u7247\u6216\u6587\u5B57")
  }).description("QQ \u5B98\u65B9\u673A\u5668\u4EBA\u8F93\u51FA\u8BBE\u7F6E"),
  output: import_koishi.Schema.object({
    menu: mode("menu", "\u83DC\u5355tv"),
    bind: mode("bind", "\u7ED1\u5B9A\u7ED3\u679C"),
    query: mode("query", "\u67E5\u8BE2tv"),
    position: mode("position", "\u5B9A\u4F4Dtv"),
    online: mode("online", "\u5728\u7EBFtv"),
    find: mode("find", "\u627E\u73A9\u5BB6tv"),
    search: mode("search", "\u641C\u7D22tv"),
    footprint: mode("footprint", "\u8DB3\u8FF9tv"),
    mileageRanking: mode("mileageRanking", "\u91CC\u7A0B\u6392\u884Ctv"),
    server: mode("server", "\u670D\u52A1\u5668tv"),
    stats: mode("stats", "\u7EDF\u8BA1tv"),
    version: mode("version", "\u7248\u672Ctv"),
    ranking: mode("ranking", "\u6392\u884Ctv"),
    vtc: mode("vtc", "\u8F66\u961Ftv"),
    vtcQuery: mode("vtcQuery", "\u8F66\u961F\u67E5\u8BE2tv"),
    vtcMembers: mode("vtcMembers", "\u8F66\u961F\u6210\u5458tv"),
    event: mode("event", "\u6D3B\u52A8tv"),
    eventDetail: mode("eventDetail", "\u6D3B\u52A8\u8BE6\u60C5tv"),
    announcement: mode("announcement", "\u516C\u544Atv"),
    news: mode("news", "\u65B0\u95FBtv"),
    newsDetail: mode("newsDetail", "\u65B0\u95FB\u8BE6\u60C5tv"),
    kb: mode("kb", "\u77E5\u8BC6\u5E93tv"),
    kbDetail: mode("kbDetail", "\u77E5\u8BC6\u5E93\u67E5\u8BE2tv"),
    rules: mode("rules", "\u89C4\u5219tv"),
    team: mode("team", "\u56E2\u961Ftv"),
    recruitment: mode("recruitment", "\u62DB\u52DFtv"),
    recruitmentDetail: mode("recruitmentDetail", "\u62DB\u52DF\u8BE6\u60C5tv"),
    stream: mode("stream", "\u4E3B\u64ADtv"),
    spring: mode("spring", "\u65B0\u6625tv"),
    serverHistory: mode("serverHistory", "\u670D\u52A1\u5668\u5386\u53F2tv"),
    compare: mode("compare", "\u5BF9\u6BD4tv"),
    delivery: mode("delivery", "\u8FD0\u8F93tv"),
    ban: mode("ban", "\u5C01\u7981tv")
  }).description("\u5404\u6307\u4EE4\u9ED8\u8BA4\u8F93\u51FA\u65B9\u5F0F\uFF08\u53EF\u5728\u6307\u4EE4\u540E\u52A0 -i \u5F3A\u5236\u56FE\u7247\u3001-t \u5F3A\u5236\u6587\u5B57\uFF09")
});

// src/api/client.ts
var TvApiError = class extends Error {
  status;
  code;
  retryAfter;
  constructor(message, code = "API_ERROR", status, retryAfter) {
    super(message);
    this.name = "TvApiError";
    this.code = code;
    this.status = status;
    this.retryAfter = retryAfter;
  }
};
var DEFAULT_EVM_API_BASE = "https://evmapi.cxnnn.cn";
var USER_AGENT = "koishi-plugin-truckversemp-bot/1.0.0";
var MAX_PAGES = 60;
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function trimBase(raw) {
  return String(raw || "").trim().replace(/\/+$/, "");
}
function toNumberOrNull(value) {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
var TvApiClient = class {
  constructor(baseUrl, timeout = 12e3, retries = 1, logger, evmBaseUrl = DEFAULT_EVM_API_BASE) {
    this.timeout = timeout;
    this.retries = retries;
    this.logger = logger;
    this.baseUrl = trimBase(baseUrl);
    this.evmBaseUrl = trimBase(evmBaseUrl) || DEFAULT_EVM_API_BASE;
  }
  baseUrl;
  evmBaseUrl;
  cache = /* @__PURE__ */ new Map();
  inflight = /* @__PURE__ */ new Map();
  imageCache = /* @__PURE__ */ new Map();
  buildUrl(path, params) {
    const url = new URL(this.baseUrl + path);
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value == null || value === "") continue;
        url.searchParams.set(key, String(value));
      }
    }
    return url.toString();
  }
  async requestRaw(url, timeout = this.timeout) {
    let lastError;
    const attempts = Math.max(0, this.retries) + 1;
    for (let attempt = 0; attempt < attempts; attempt++) {
      try {
        const res = await fetch(url, {
          method: "GET",
          headers: {
            Accept: "application/json",
            "User-Agent": USER_AGENT
          },
          signal: AbortSignal.timeout(timeout)
        });
        if (!res.ok) {
          let detail = "";
          try {
            const body = await res.json();
            detail = body?.error?.message || body?.message || body?.error || "";
            if (typeof detail !== "string") detail = "";
          } catch {
          }
          const retryAfter = toNumberOrNull(res.headers.get("retry-after")) ?? void 0;
          const retryable = res.status === 429 || res.status >= 500;
          const err = new TvApiError(
            detail ? `HTTP ${res.status}: ${detail}` : `HTTP ${res.status}`,
            res.status === 404 ? "NOT_FOUND" : res.status === 429 ? "RATE_LIMITED" : "API_ERROR",
            res.status,
            retryAfter
          );
          if (!retryable || attempt === attempts - 1) throw err;
          lastError = err;
        } else {
          const text = await res.text();
          try {
            return JSON.parse(text);
          } catch {
            throw new TvApiError("\u4E0A\u6E38\u8FD4\u56DE\u4E86\u65E0\u6CD5\u89E3\u6790\u7684\u6570\u636E", "BAD_RESPONSE");
          }
        }
      } catch (error) {
        if (error instanceof TvApiError) {
          if (!(error.status === 429 || (error.status || 0) >= 500)) throw error;
          lastError = error;
        } else {
          lastError = new TvApiError(
            error?.name === "TimeoutError" || error?.name === "AbortError" ? "\u8BF7\u6C42\u4E0A\u6E38\u8D85\u65F6" : `\u7F51\u7EDC\u8BF7\u6C42\u5931\u8D25\uFF1A${error?.message || error}`,
            error?.name === "TimeoutError" || error?.name === "AbortError" ? "TIMEOUT" : "NETWORK"
          );
        }
      }
      if (attempt < attempts - 1) {
        const delay = lastError?.status === 429 && lastError?.retryAfter ? Math.min(lastError.retryAfter * 1e3, 5e3) : 350 * (attempt + 1);
        await sleep(delay);
      }
    }
    throw lastError || new TvApiError("\u8BF7\u6C42\u4E0A\u6E38\u5931\u8D25", "NETWORK");
  }
  async evmCached(path, params, ttl, timeout = this.timeout) {
    const target = new URL(this.evmBaseUrl + path);
    for (const [key, value] of Object.entries(params)) {
      if (value == null || value === "") continue;
      target.searchParams.set(key, String(value));
    }
    return this.cachedUrl(target.toString(), ttl, timeout);
  }
  async evmData(path, params, opts = {}) {
    const body = await this.evmCached(path, params, opts.ttl ?? 6e4, opts.timeout ?? this.timeout);
    if (!body || typeof body !== "object") throw new TvApiError("\u5386\u53F2\u6570\u636E\u63A5\u53E3\u8FD4\u56DE\u4E3A\u7A7A", "BAD_RESPONSE");
    if (body.code != null && Number(body.code) !== 200) {
      throw new TvApiError(String(body.msg || `\u63A5\u53E3\u9519\u8BEF ${body.code}`), Number(body.code) === 10001 ? "NOT_FOUND" : "API_ERROR");
    }
    return body.data;
  }
  async cached(path, params, ttl) {
    return this.cachedUrl(this.buildUrl(path, params), ttl);
  }
  async cachedUrl(url, ttl, timeout = this.timeout) {
    const now = Date.now();
    const hit = this.cache.get(url);
    if (hit && hit.expires > now) return hit.data;
    const running = this.inflight.get(url);
    if (running) return running;
    const job = (async () => {
      try {
        const data = await this.requestRaw(url, timeout);
        this.cache.set(url, { data, expires: now + ttl, staleUntil: now + ttl * 6 });
        return data;
      } catch (error) {
        const stale = this.cache.get(url);
        if (stale && stale.staleUntil > Date.now()) {
          this.logger?.warn("\u63A5\u53E3\u6682\u65F6\u4E0D\u53EF\u7528\uFF0C\u8FD4\u56DE\u7F13\u5B58\u6570\u636E\uFF1A%s", error instanceof Error ? error.message : error);
          return stale.data;
        }
        throw error;
      } finally {
        this.inflight.delete(url);
      }
    })();
    this.inflight.set(url, job);
    return job;
  }
  async collectPages(path, params, ttl, maxPages = MAX_PAGES) {
    const all = [];
    let total;
    for (let page = 1; page <= maxPages; page++) {
      const data = await this.cached(path, { ...params, page }, ttl);
      const items = Array.isArray(data?.items) ? data.items : [];
      if (total == null && typeof data?.total === "number") total = data.total;
      all.push(...items);
      if (!items.length) break;
      if (total != null && all.length >= total) break;
      if (total == null && items.length < 10) break;
    }
    return all;
  }
  getStats() {
    return this.cached("/api/stats", void 0, 3e4);
  }
  getVersion() {
    return this.cached("/api/version", void 0, 10 * 6e4);
  }
  getServers() {
    return this.cached("/api/servers", void 0, 3e4);
  }
  getMap() {
    return this.cached("/api/map", void 0, 15e3);
  }
  getUser(id) {
    return this.cached(`/api/users/${id}`, void 0, 12e4);
  }
  getVtcAll() {
    return this.collectPages("/api/vtc", {}, 5 * 6e4);
  }
  getRankingAll(kind, period) {
    return this.collectPages("/api/rankings", { kind, period }, 5 * 6e4);
  }
  async getEventsAll() {
    const items = await this.collectPages("/api/events", {}, 2 * 6e4);
    const seen = /* @__PURE__ */ new Set();
    return items.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }
  getAnnouncements() {
    return this.cached("/api/announcements", void 0, 5 * 6e4);
  }
  getStreams() {
    return this.cached("/api/streams", void 0, 10 * 6e4);
  }
  getSpring() {
    return this.cached("/api/spring27", void 0, 6e4);
  }
  getTeam() {
    return this.cached("/api/team", void 0, 30 * 6e4);
  }
  getRecruitment() {
    return this.cached("/api/recruitment", void 0, 5 * 6e4);
  }
  getRules() {
    return this.cached("/api/pages/rules", void 0, 60 * 6e4);
  }
  getNewsAll() {
    return this.collectPages("/api/news", { per: 50 }, 10 * 6e4);
  }
  async search(keyword) {
    const data = await this.cached("/api/search", { q: keyword }, 6e4);
    return {
      users: Array.isArray(data?.users) ? data.users : [],
      vtcs: Array.isArray(data?.vtcs) ? data.vtcs : []
    };
  }
  getNewsOne(id) {
    return this.cached(`/api/news/${id}`, void 0, 10 * 6e4);
  }
  async getKbList() {
    const data = await this.cached("/api/kb", void 0, 30 * 6e4);
    return Array.isArray(data) ? data : [];
  }
  getKbOne(id) {
    return this.cached(`/api/kb/${id}`, void 0, 60 * 6e4);
  }
  getVtcOne(id) {
    return this.cached(`/api/vtc/${id}`, void 0, 5 * 6e4);
  }
  getEventOne(id) {
    return this.cached(`/api/events/${id}`, void 0, 2 * 6e4);
  }
  getRecruitmentOne(id) {
    return this.cached(`/api/recruitment/${id}`, void 0, 5 * 6e4);
  }
  async getServerHistory(code, hours) {
    const data = await this.cached(
      `/api/servers/${encodeURIComponent(code)}/history`,
      { hours },
      6e4
    );
    return Array.isArray(data) ? data : [];
  }
  async getTileMapInfo(tileBaseUrl) {
    const base = String(tileBaseUrl || "").trim().replace(/\/+$/, "");
    const cut = base.indexOf("/Tiles/");
    const root = cut === -1 ? base : base.slice(0, cut);
    if (!/^https?:\/\//i.test(root)) throw new TvApiError("\u74E6\u7247\u5730\u56FE\u5730\u5740\u65E0\u6548", "BAD_CONFIG");
    const info = await this.cachedUrl(`${root}/TileMapInfo.json`, 30 * 6e4);
    const x1 = Number(info?.x1);
    const x2 = Number(info?.x2);
    const y1 = Number(info?.y1);
    const y2 = Number(info?.y2);
    if (![x1, x2, y1, y2].every(Number.isFinite) || x2 <= x1 || y2 <= y1) {
      throw new TvApiError("TileMapInfo.json \u5185\u5BB9\u65E0\u6548", "BAD_RESPONSE");
    }
    return info;
  }
  async getMapCities(tileBaseUrl) {
    const base = String(tileBaseUrl || "").trim().replace(/\/+$/, "");
    const cut = base.indexOf("/Tiles/");
    const root = cut === -1 ? base : base.slice(0, cut);
    if (!/^https?:\/\//i.test(root)) return [];
    const data = await this.cachedUrl(`${root}/Cities.json`, 24 * 60 * 6e4);
    return Array.isArray(data) ? data : [];
  }
  async getRankingPage(kind, period) {
    const items = await this.getRankingAll(kind, period);
    return {
      kind,
      period,
      items,
      total: items.length,
      page: 1,
      page_size: items.length
    };
  }
  async getImage(url) {
    if (!url) return "";
    const raw = String(url).trim();
    if (!raw) return "";
    let abs;
    try {
      abs = raw.startsWith("//") ? `https:${raw}` : raw.startsWith("/") ? this.baseUrl + raw : raw;
      const parsed = new URL(abs);
      if (!["http:", "https:"].includes(parsed.protocol)) return "";
      abs = parsed.toString();
    } catch {
      return "";
    }
    const hit = this.imageCache.get(abs);
    if (hit && hit.expires > Date.now()) return hit.data;
    try {
      const res = await fetch(abs, {
        headers: { Accept: "image/*", "User-Agent": USER_AGENT },
        signal: AbortSignal.timeout(6e3)
      });
      if (!res.ok) return "";
      const type = (res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
      if (!type.startsWith("image/")) return "";
      const length = Number(res.headers.get("content-length") || 0);
      if (length > 4 * 1024 * 1024) return "";
      const buffer = Buffer.from(await res.arrayBuffer());
      if (!buffer.length || buffer.length > 4 * 1024 * 1024) return "";
      const data = `data:${type};base64,${buffer.toString("base64")}`;
      this.imageCache.set(abs, { data, expires: Date.now() + 6 * 36e5 });
      if (this.imageCache.size > 120) {
        const oldest = this.imageCache.keys().next().value;
        if (oldest) this.imageCache.delete(oldest);
      }
      return data;
    } catch {
      return "";
    }
  }
  async getMileageRanking(rankingType, rankingCount = 100) {
    const count = Math.max(1, Math.min(500, Math.round(Number(rankingCount) || 100)));
    const data = await this.evmData(
      "/truckversemp/mileageRanking",
      { rankingType, rankingCount: count },
      { ttl: 6e4, timeout: Math.max(this.timeout, 2e4) }
    );
    return Array.isArray(data) ? data : [];
  }
  async getPlayerMileage(options) {
    const params = { rankingType: options.rankingType };
    if (options.accountId != null && options.accountId !== "") params.accountId = options.accountId;
    if (options.playerName) params.playerName = options.playerName;
    if (!params.accountId && !params.playerName) return null;
    const data = await this.evmData(
      "/truckversemp/playerMileage",
      params,
      { ttl: 6e4, timeout: Math.max(this.timeout, 2e4) }
    );
    return data && typeof data === "object" ? data : null;
  }
  async getPlayerHistory(options) {
    const params = {};
    if (options.accountId != null && options.accountId !== "") params.accountId = options.accountId;
    if (options.playerName) params.playerName = options.playerName;
    if (options.serverCode) params.serverCode = options.serverCode;
    if (options.startTime) params.startTime = options.startTime;
    if (options.endTime) params.endTime = options.endTime;
    if (options.limit != null) params.limit = options.limit;
    if (!params.accountId && !params.playerName) return [];
    const data = await this.evmData(
      "/truckversemp/playerHistory",
      params,
      { ttl: 6e4, timeout: Math.max(this.timeout, 3e4) }
    );
    return Array.isArray(data) ? data : [];
  }
};

// src/database.ts
var BINDING_TABLE = "tvmp_binding";
function setupBindingModel(ctx) {
  const extend = (target) => {
    target.model.extend(BINDING_TABLE, {
      id: "unsigned",
      platform: "string(32)",
      userId: "string(128)",
      tvUserId: "unsigned",
      tvUserName: "string(128)",
      boundAt: "timestamp",
      isDefault: "unsigned"
    }, { autoInc: true });
  };
  const db = getDatabase(ctx);
  if (db) {
    extend(ctx);
  } else {
    try {
      ;
      ctx.inject(["database"], (inner) => extend(inner));
    } catch {
    }
  }
}
function getDatabase(ctx) {
  try {
    const db = typeof ctx.get === "function" ? ctx.get("database") : null;
    return db || ctx.database || null;
  } catch {
    return null;
  }
}
function queryOf(session) {
  return { platform: String(session.platform || ""), userId: String(session.userId || "") };
}
function isDefaultBinding(row) {
  if (!row) return false;
  const value = row.isDefault;
  return value === 1 || value === "1" || value === true;
}
function sortBindings(rows) {
  return rows.slice().sort((a, b) => Number(a.id || 0) - Number(b.id || 0));
}
function getDefaultBinding(rows) {
  if (!rows.length) return null;
  return rows.find(isDefaultBinding) || rows[0];
}
async function listBindings(ctx, session) {
  const db = getDatabase(ctx);
  if (!db || !session.userId) return [];
  try {
    const rows = await db.get(BINDING_TABLE, queryOf(session));
    return sortBindings(Array.isArray(rows) ? rows : []);
  } catch {
    return [];
  }
}
async function listBindingsByUser(ctx, platform, userId) {
  const db = getDatabase(ctx);
  if (!db || !platform || !userId) return [];
  try {
    const rows = await db.get(BINDING_TABLE, { platform: String(platform), userId: String(userId) });
    return sortBindings(Array.isArray(rows) ? rows : []);
  } catch {
    return [];
  }
}
async function getBinding(ctx, session) {
  return getDefaultBinding(await listBindings(ctx, session));
}
async function getBindingByUser(ctx, platform, userId) {
  return getDefaultBinding(await listBindingsByUser(ctx, platform, userId));
}
async function addBinding(ctx, session, tvUserId, tvUserName) {
  const db = getDatabase(ctx);
  if (!db) return null;
  const rows = await listBindings(ctx, session);
  const existed = rows.find((row2) => Number(row2.tvUserId) === Number(tvUserId));
  if (existed) {
    if (tvUserName && existed.tvUserName !== tvUserName && existed.id != null) {
      try {
        await db.set(BINDING_TABLE, existed.id, { tvUserName });
        existed.tvUserName = tvUserName;
      } catch {
      }
    }
    return {
      exists: true,
      isDefault: isDefaultBinding(existed) || rows[0] === existed,
      row: existed,
      total: rows.length
    };
  }
  const isDefault = rows.length === 0;
  const row = await db.create(BINDING_TABLE, {
    ...queryOf(session),
    tvUserId,
    tvUserName,
    boundAt: /* @__PURE__ */ new Date(),
    isDefault: isDefault ? 1 : 0
  });
  return { exists: false, isDefault, row, total: rows.length + 1 };
}
async function removeBindingAt(ctx, session, index) {
  const db = getDatabase(ctx);
  if (!db) return { removed: false, promoted: null };
  const rows = await listBindings(ctx, session);
  const target = rows[index - 1];
  if (!target || target.id == null) return { removed: false, promoted: null };
  const defaultRow = getDefaultBinding(rows);
  const removingDefault = !!defaultRow && defaultRow.id === target.id;
  await db.remove(BINDING_TABLE, target.id);
  const rest = rows.filter((row) => row.id !== target.id);
  let promoted = null;
  if (rest.length && (removingDefault || !rest.some(isDefaultBinding))) {
    promoted = rest[0];
    if (promoted.id != null) {
      try {
        await db.set(BINDING_TABLE, promoted.id, { isDefault: 1 });
        promoted.isDefault = 1;
      } catch {
      }
    }
  }
  return { removed: true, promoted };
}
async function removeAllBindings(ctx, session) {
  const db = getDatabase(ctx);
  if (!db) return 0;
  const rows = await listBindings(ctx, session);
  let removed = 0;
  for (const row of rows) {
    if (row.id == null) continue;
    await db.remove(BINDING_TABLE, row.id);
    removed++;
  }
  return removed;
}
async function setDefaultBindingAt(ctx, session, index) {
  const db = getDatabase(ctx);
  if (!db) return { row: null, changed: false, total: 0 };
  const rows = await listBindings(ctx, session);
  const target = rows[index - 1];
  if (!target || target.id == null) return { row: null, changed: false, total: rows.length };
  const defaultRow = getDefaultBinding(rows);
  const alreadyDefault = !!defaultRow && defaultRow.id === target.id && isDefaultBinding(target);
  if (alreadyDefault) return { row: target, changed: false, total: rows.length };
  for (const row of rows) {
    if (row.id == null || row.id === target.id) continue;
    if (isDefaultBinding(row) || row === defaultRow) {
      try {
        await db.set(BINDING_TABLE, row.id, { isDefault: 0 });
        row.isDefault = 0;
      } catch {
      }
    }
  }
  await db.set(BINDING_TABLE, target.id, { isDefault: 1 });
  target.isDefault = 1;
  return { row: target, changed: true, total: rows.length };
}

// src/util/format.ts
var formatterCache = /* @__PURE__ */ new Map();
function getFormatter(timeZone) {
  let fmt = formatterCache.get(timeZone);
  if (!fmt) {
    try {
      fmt = new Intl.DateTimeFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
      });
    } catch {
      fmt = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Shanghai",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
      });
    }
    formatterCache.set(timeZone, fmt);
  }
  return fmt;
}
function partsOf(ts, timeZone) {
  const d = new Date(ts * 1e3);
  if (!Number.isFinite(d.getTime())) return null;
  const parts = getFormatter(timeZone).formatToParts(d);
  const out = {};
  for (const part of parts) {
    if (part.type !== "literal") out[part.type] = part.value;
  }
  if (out.hour === "24") out.hour = "00";
  return out;
}
function formatDateTime(ts, timeZone) {
  if (!ts) return "\u2014";
  const p = partsOf(Number(ts), timeZone);
  if (!p) return "\u2014";
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
}
function formatDate(ts, timeZone) {
  if (!ts) return "\u2014";
  const p = partsOf(Number(ts), timeZone);
  if (!p) return "\u2014";
  return `${p.year}-${p.month}-${p.day}`;
}
function dateKey(ts, timeZone) {
  if (!ts) return "";
  const p = partsOf(Number(ts), timeZone);
  if (!p) return "";
  return `${p.year}-${p.month}-${p.day}`;
}
function formatDateTimeShort(ts, timeZone) {
  if (!ts) return "\u2014";
  const p = partsOf(Number(ts), timeZone);
  if (!p) return "\u2014";
  return `${p.month}-${p.day} ${p.hour}:${p.minute}`;
}
function formatNum(value, digits = 0) {
  if (value == null || value === "" || !Number.isFinite(Number(value))) return "\u2014";
  const n = Number(value);
  return n.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
}
function formatDistance(value) {
  if (value == null || value === "" || !Number.isFinite(Number(value))) return "\u2014";
  return `${Number(value).toLocaleString("en-US", { maximumFractionDigits: 1 })} km`;
}
function formatMeters(value, digits = 1) {
  if (value == null || value === "" || !Number.isFinite(Number(value))) return "\u2014";
  const km = Number(value) / 1e3;
  return `${km.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })} km`;
}
function formatMass(value) {
  if (value == null || value === "" || !Number.isFinite(Number(value))) return "\u2014";
  return `${Number(value).toLocaleString("en-US", { maximumFractionDigits: 1 })} t`;
}
function formatDuration(seconds) {
  const s = Number(seconds);
  if (!Number.isFinite(s) || s <= 0) return "0 \u5206";
  const days = Math.floor(s / 86400);
  const hours = Math.floor(s % 86400 / 3600);
  const mins = Math.floor(s % 3600 / 60);
  const parts = [];
  if (days) parts.push(`${days} \u5929`);
  if (hours) parts.push(`${hours} \u5C0F\u65F6`);
  if (!days && mins) parts.push(`${mins} \u5206`);
  return parts.join(" ") || "\u4E0D\u8DB3 1 \u5206";
}
function truncate(text, max) {
  const s = String(text == null ? "" : text).replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  return s.slice(0, Math.max(0, max - 1)).trimEnd() + "\u2026";
}
function normalizeId(raw) {
  if (raw == null) return null;
  const s = String(raw).trim().replace(/^#/, "").replace(/^＃/, "");
  if (!/^\d+$/.test(s)) return null;
  const id = Number(s);
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  return id;
}
function normalizePage(raw, fallback = 1) {
  const s = String(raw == null ? "" : raw).trim();
  if (!/^\d+$/.test(s)) return fallback;
  const page = Number(s);
  return page >= 1 && Number.isSafeInteger(page) ? page : fallback;
}
function formatBanValue(value, timeZone) {
  if (value == null || value === "") return "\u2014";
  if (typeof value === "number" && value > 1e9) return formatDateTime(value, timeZone);
  if (typeof value === "boolean") return value ? "\u662F" : "\u5426";
  if (typeof value === "string") return truncate(value, 120);
  if (Array.isArray(value)) return value.map((v) => formatBanValue(v, timeZone)).join("\u3001");
  if (typeof value === "object") {
    const parts = [];
    for (const [k, v] of Object.entries(value).slice(0, 6)) {
      if (v == null || v === "") continue;
      parts.push(`${k}: ${formatBanValue(v, timeZone)}`);
    }
    return truncate(parts.join("\uFF1B") || "\u2014", 180);
  }
  return String(value);
}
function levelLabel(level) {
  switch (level) {
    case "critical":
      return "\u4E25\u91CD";
    case "warning":
      return "\u8B66\u544A";
    default:
      return "\u901A\u77E5";
  }
}
function statusLabel(code) {
  return code === 2 ? "\u5B98\u65B9\u56E2\u961F" : "\u666E\u901A\u8F66\u961F";
}
function displayHonor(user) {
  if (!user || !user.patron) return null;
  const level = user.honor_level;
  if (!level || !level.name) return null;
  return level;
}
function displayRole(user) {
  if (!user) return "\u73A9\u5BB6";
  const named = user.position?.name || user.staff_title;
  if (named) return String(named);
  const role = String(user.role || "").trim();
  if (!role || role === "player") return "\u73A9\u5BB6";
  return role;
}

// src/util/text.ts
function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}
function escapeMarkdown(value) {
  return String(value == null ? "" : value).replace(/([\\`*_{}\[\]<>|~])/g, "\\$1");
}
function escapeMarkdownLine(value) {
  let out = escapeMarkdown(value);
  out = out.replace(/^(\s*)([#>+-])/, "$1\\$2");
  out = out.replace(/^(\s*\d+)([.)])/, "$1\\$2");
  return out;
}
function toQQMarkdown(text) {
  const lines = String(text || "").replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let titleDone = false;
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!titleDone && line.trim()) {
      out.push("## " + escapeMarkdown(line.trim()));
      titleDone = true;
      continue;
    }
    const section = /^【(.+)】$/.exec(line.trim());
    if (section) {
      out.push("#### " + escapeMarkdown(section[1]));
      continue;
    }
    if (/^[━—─-]{3,}$/.test(line.trim())) {
      out.push("---");
      continue;
    }
    if (!line.trim()) {
      out.push("");
      continue;
    }
    const urlPattern = /(https?:\/\/[^\s]+)/g;
    const pieces = line.split(urlPattern);
    out.push(pieces.map((piece, i) => i % 2 === 1 ? piece : escapeMarkdownLine(piece)).join(""));
  }
  return out.join("\n").trim();
}
function chunkTextByLines(text, maxChars) {
  const normalized = String(text || "").replace(/\r\n/g, "\n");
  if (!normalized.trim()) return [""];
  const lines = normalized.split("\n");
  const pages = [];
  let buf = "";
  const push = () => {
    if (buf.trim()) pages.push(buf.replace(/^\n+|\n+$/g, ""));
    buf = "";
  };
  for (const line of lines) {
    if (line.length > maxChars) {
      push();
      for (let i = 0; i < line.length; i += maxChars) {
        pages.push(line.slice(i, i + maxChars));
      }
      continue;
    }
    if (buf && buf.length + line.length + 1 > maxChars) push();
    buf += (buf ? "\n" : "") + line;
  }
  push();
  return pages.length ? pages : [""];
}
function markdownToSafeHtml(markdown) {
  const escaped = escapeHtml(markdown);
  const lines = escaped.split(/\r?\n/);
  const out = [];
  let listOpen = null;
  const closeList = () => {
    if (listOpen) {
      out.push(`</${listOpen}>`);
      listOpen = null;
    }
  };
  const inline = (s) => s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/`([^`]+)`/g, "<code>$1</code>");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      continue;
    }
    const heading = /^(#{1,6})\s+(.+)$/.exec(trimmed);
    if (heading) {
      closeList();
      const level = Math.min(6, Math.max(2, heading[1].length));
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      continue;
    }
    const ul = /^[-*]\s+(.+)$/.exec(trimmed);
    const ol = /^\d+[.)]\s+(.+)$/.exec(trimmed);
    if (ul || ol) {
      const wanted = ul ? "ul" : "ol";
      if (listOpen !== wanted) {
        closeList();
        out.push(`<${wanted}>`);
        listOpen = wanted;
      }
      out.push(`<li>${inline((ul || ol)[1])}</li>`);
      continue;
    }
    closeList();
    out.push(`<p>${inline(trimmed)}</p>`);
  }
  closeList();
  return out.join("\n");
}

// src/render/html.ts
var CARD_WIDTH = 960;
var BASE_CSS = `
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
`;
function renderSheet(opts) {
  const now = formatDateTime(Math.floor(Date.now() / 1e3), opts.timeZone);
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${escapeHtml(opts.title)}</title><style>${BASE_CSS}</style></head><body>
<div class="page"><article class="sheet">
<div class="masthead"><span class="brand">TRUCKVERSE MP / PUBLIC RECORD</span><span class="mast-right"><span>${escapeHtml(opts.eyebrow)}</span>${opts.record ? `<span>${escapeHtml(opts.record)}</span>` : ""}</span></div>
<div class="title-row"><div><h1${opts.h1Size ? ` style="font-size:${Number(opts.h1Size)}px"` : ""}>${escapeHtml(opts.title)}</h1>${opts.subtitle ? `<p class="subtitle">${escapeHtml(opts.subtitle)}</p>` : ""}</div>${opts.stamp ? `<div class="stamp ${opts.stampTone || "muted"}">${escapeHtml(opts.stamp)}</div>` : ""}</div>
<div class="rule"></div>
${opts.body}
<div class="footer"><span>${escapeHtml(opts.footerLeft || "")}</span><span class="mono">${escapeHtml(now)}</span></div>
</article></div></body></html>`;
}
function sectionHtml(title, body, hint = "") {
  return `<section class="section"><div class="section-head"><h2>${escapeHtml(title)}</h2>${hint ? `<span>${escapeHtml(hint)}</span>` : ""}</div>${body}</section>`;
}
function metricsHtml(items, cols) {
  const cls = cols && cols !== 4 ? ` cols-${cols}` : "";
  return `<div class="metrics${cls}">${items.map((item) => `<div class="metric"><div class="value">${escapeHtml(item.value)}</div><div class="label">${escapeHtml(item.label)}</div>${item.note ? `<div class="note">${escapeHtml(item.note)}</div>` : ""}</div>`).join("")}</div>`;
}
function kvHtml(items) {
  return items.map((item) => `<div class="kv"><span class="k">${escapeHtml(item.label)}</span><span class="v${item.mono ? " mono" : ""}">${item.html != null ? item.html : escapeHtml(item.value ?? "\u2014")}</span></div>`).join("");
}
function pillHtml(text, tone = "muted") {
  return `<span class="pill ${tone}">${escapeHtml(text)}</span>`;
}
function pillsHtml(items) {
  return `<div class="badge-list">${items.map((item) => pillHtml(item.text, item.tone || "muted")).join("")}</div>`;
}
function meterHtml(percent, tone = "") {
  const pct = Math.max(0, Math.min(100, Number(percent) || 0));
  return `<div class="meter ${tone}"><i style="width:${pct.toFixed(1)}%"></i></div>`;
}
function emptyHtml(text = "\u6682\u65E0\u6570\u636E") {
  return `<div class="empty">${escapeHtml(text)}</div>`;
}

// src/render/cards.ts
function menuCard(sections, timeZone) {
  const groups = sections.map((section) => {
    const rows = section.items.map(([cmd, desc]) => `<div class="menu-row"><span class="cmd">${escapeHtml(cmd)}</span><span class="desc">${escapeHtml(desc)}</span></div>`).join("");
    return `<div class="menu-group"><div class="menu-title">${escapeHtml(section.title)}</div>${rows}</div>`;
  }).join("");
  const body = `<p class="lede">TruckverseMP \u516C\u5171\u4FE1\u606F\u67E5\u8BE2\u3002\u6240\u6709\u6307\u4EE4\u4EE5 <b>tv</b> \u7ED3\u5C3E\uFF1B\u7701\u7565 ID \u65F6\u4F7F\u7528\u5F53\u524D\u7ED1\u5B9A\u7684\u7528\u6237\u3002\u6307\u4EE4\u540E\u52A0 <b>-i</b> \u8F93\u51FA\u56FE\u7247\u3001<b>-t</b> \u8F93\u51FA\u6587\u5B57\u3002</p>
  <div class="menu-grid">${groups}</div>
  <div class="notice">\u9996\u6B21\u4F7F\u7528\u8BF7\u53D1\u9001\u300C\u7ED1\u5B9Atv \u7528\u6237ID\u300D\u3002</div>`;
  return renderSheet({
    eyebrow: "FIELD MANUAL",
    title: "\u67E5\u8BE2\u624B\u518C",
    subtitle: "TruckverseMP \u67E5\u8BE2\u6307\u4EE4\u83DC\u5355",
    stamp: "QUERY ONLY",
    stampTone: "warn",
    record: "MENU",
    body,
    timeZone
  });
}
function bindingListHtml(rows) {
  return rows.map((row, i) => `<div class="list-row"><div class="main"><span class="strong">${row.isDefault ? "\u2605 " : ""}${i + 1}. ${escapeHtml(row.tvUserName || "\u672A\u77E5")}</span> <span class="mono muted">#${escapeHtml(row.tvUserId)}</span></div><div class="side">${row.isDefault ? "\u9ED8\u8BA4\u7ED1\u5B9A" : "\u7ED1\u5B9A"}</div></div>`).join("");
}
function bindCard(user, boundId, state, timeZone, bindings = []) {
  const totals = user.totals || {};
  const vtc = user.vtc;
  const body = `
  ${metricsHtml([
    { value: `#${boundId}`, label: "\u7ED1\u5B9A\u7528\u6237 ID" },
    { value: formatNum(totals.deliveries), label: "\u7D2F\u8BA1\u8FD0\u8F93" },
    { value: formatDistance(totals.distance_km), label: "\u7D2F\u8BA1\u91CC\u7A0B" },
    { value: vtc?.tag || vtc?.name || "\u672A\u52A0\u5165", label: "VTC" }
  ])}
  ${sectionHtml("\u8D26\u53F7\u8D44\u6599", `<div class="grid2">${kvHtml([
    { label: "\u6635\u79F0", value: user.name || "\u2014" },
    { label: "\u8EAB\u4EFD", value: displayRole(user) },
    { label: "\u6CE8\u518C\u65F6\u95F4", value: formatDate(user.created, timeZone) },
    { label: "Steam", value: user.steam_hidden ? "\u672A\u516C\u5F00" : user.steam_name || "\u2014" },
    { label: "\u8363\u8A89\u4F1A\u5458", value: displayHonor(user)?.name || "\u65E0" }
  ])}</div>`)}
  ${bindings.length ? sectionHtml("\u6211\u7684\u7ED1\u5B9A", bindingListHtml(bindings), `\u5F53\u524D\u5171 ${bindings.length} \u4E2A\u7ED1\u5B9A \xB7 \u2605 \u4E3A\u9ED8\u8BA4`) : ""}
  <div class="notice ${state !== "current" ? "ok" : ""}">${state === "updated" ? "\u5DF2\u66F4\u65B0\u7ED1\u5B9A\u3002" : state === "linked" ? "\u7ED1\u5B9A\u6210\u529F\u3002" : "\u8FD9\u662F\u5F53\u524D\u7ED1\u5B9A\u7684\u8D26\u53F7\u3002"}\u4E4B\u540E\u53EF\u76F4\u63A5\u53D1\u9001\u300C\u67E5\u8BE2tv\u300D\u300C\u5B9A\u4F4Dtv\u300D\u7B49\u6307\u4EE4\uFF0C\u65E0\u9700\u91CD\u590D\u8F93\u5165 ID\uFF1B\u591A\u4E2A\u7ED1\u5B9A\u65F6\u4F1A\u8BE2\u95EE\u67E5\u54EA\u4E2A\u3002</div>
  `;
  return renderSheet({
    eyebrow: "ACCOUNT LINK",
    title: user.name || `\u7528\u6237 #${boundId}`,
    subtitle: `TruckverseMP \u7528\u6237 #${boundId}${bindings.length ? ` \xB7 \u5F53\u524D\u5171 ${bindings.length} \u4E2A\u7ED1\u5B9A` : ""}`,
    stamp: state === "updated" ? "UPDATED" : state === "current" ? "BOUND" : "LINKED",
    stampTone: "ok",
    record: `LINK ${boundId}`,
    body,
    timeZone
  });
}
function bindingListCard(rows, timeZone) {
  const total = rows.length;
  const defaultRow = rows.find((row) => row.isDefault) || rows[0];
  const body = `
  ${metricsHtml([
    { value: String(total), label: "\u7ED1\u5B9A\u603B\u6570" },
    { value: defaultRow ? `#${defaultRow.tvUserId}` : "\u2014", label: "\u9ED8\u8BA4\u7ED1\u5B9A ID" },
    { value: defaultRow?.tvUserName || "\u2014", label: "\u9ED8\u8BA4\u7ED1\u5B9A\u6635\u79F0" },
    { value: "\u2605", label: "\u9ED8\u8BA4\u6807\u8BB0" }
  ])}
  ${sectionHtml("\u7ED1\u5B9A\u5217\u8868", bindingListHtml(rows), `\u5171 ${total} \u4E2A \xB7 \u2605 \u4E3A\u9ED8\u8BA4\u7ED1\u5B9A`)}
  <div class="notice">\u300C\u8BBE\u4E3A\u9ED8\u8BA4tv \u5E8F\u53F7\u300D\u5207\u6362\u9ED8\u8BA4\u7ED1\u5B9A\uFF1B\u300C\u89E3\u7ED1tv \u5E8F\u53F7\u300D\u5220\u9664\u7ED1\u5B9A\uFF0C\u300C\u89E3\u7ED1tv all\u300D\u5220\u9664\u5168\u90E8\u3002<br>\u67E5\u8BE2\u65F6\u56DE\u590D\u5E8F\u53F7\u53EF\u591A\u9009\uFF08\u5982 1,3\uFF09\uFF0C\u56DE\u590D all \u6700\u591A\u67E5\u8BE2\u524D 5 \u4E2A\u7ED1\u5B9A\u3002</div>
  `;
  return renderSheet({
    eyebrow: "ACCOUNT LINKS",
    title: "\u6211\u7684\u7ED1\u5B9A",
    subtitle: `TruckverseMP \u7ED1\u5B9A\u5217\u8868 \xB7 \u5171 ${total} \u4E2A`,
    stamp: `${total} BOUND`,
    stampTone: "ok",
    record: "LINKS",
    body,
    timeZone
  });
}
function playerCard(user, timeZone, avatar, badgeIcons = []) {
  const totals = user.totals || {};
  const online = user.online;
  const avatarHtml = avatar ? `<img class="avatar" src="${escapeHtml(avatar)}" alt="">` : `<div class="avatar ph">${escapeHtml((user.name || "?").slice(0, 1))}</div>`;
  const pills = [];
  if (user.position?.name) pills.push({ text: user.position.name, tone: "warn" });
  else pills.push({ text: displayRole(user), tone: "muted" });
  if (user.tag) pills.push({ text: user.tag, tone: "solid" });
  const honor = displayHonor(user);
  if (honor?.name) pills.push({ text: honor.name, tone: "ok" });
  if (user.banned) pills.push({ text: "\u5C01\u7981\u4E2D", tone: "danger" });
  if (online) pills.push({ text: `\u5728\u7EBF ${online.code || ""}`.trim(), tone: "ok" });
  else pills.push({ text: "\u79BB\u7EBF", tone: "muted" });
  const steam = user.steam_hidden ? "\u672A\u516C\u5F00" : [user.steam_name, user.steam_id].filter(Boolean).join(" \xB7 ") || "\u2014";
  const vtcText2 = user.vtc ? `${user.vtc.tag ? `[${user.vtc.tag}] ` : ""}${user.vtc.name}${user.vtc.role ? ` \xB7 ${user.vtc.role}` : ""}` : "\u672A\u52A0\u5165";
  const deliveries = Array.isArray(user.deliveries) ? user.deliveries.slice(0, 3) : [];
  const deliveryRows = deliveries.length ? deliveries.map((d) => `<div class="list-row"><div class="main"><span class="strong">${escapeHtml(d.cargo || "\u8D27\u7269")}</span><span class="muted"> \xB7 ${escapeHtml(d.src || "?")} \u2192 ${escapeHtml(d.dst || "?")}</span></div><div class="side">${escapeHtml(formatDistance(d.distance_km))}<br>${escapeHtml(formatDateTimeShort(d.at, timeZone))}</div></div>`).join("") : emptyHtml("\u6682\u65E0\u8FD0\u8F93\u8BB0\u5F55");
  const badges = Array.isArray(user.badges) ? user.badges.slice(0, 8) : [];
  const badgeHtml = badges.length ? `<div class="badge-list">${badges.map((b, i) => {
    const icon = badgeIcons[i];
    return `<span class="badge-chip">${icon ? `<img class="badge-icon" src="${escapeHtml(icon)}" alt="">` : '<span class="badge-fallback"></span>'}${escapeHtml(b.name || b.name_en || "\u5FBD\u7AE0")}</span>`;
  }).join("")}</div>` : emptyHtml("\u6682\u65E0\u5FBD\u7AE0");
  const stamp = user.banned ? "BANNED" : online ? `ONLINE ${online.code || ""}`.trim() : "OFFLINE";
  const stampTone = user.banned ? "danger" : online ? "ok" : "muted";
  const banNotice = user.banned ? `<div class="notice danger">\u8BE5\u7528\u6237\u5F53\u524D\u5904\u4E8E\u5C01\u7981\u72B6\u6001${user.bans_public === false ? "\uFF08\u5C01\u7981\u8BE6\u60C5\u672A\u516C\u5F00\uFF09" : "\uFF0C\u53EF\u53D1\u9001\u300C\u5C01\u7981tv " + user.id + "\u300D\u67E5\u770B\u516C\u5F00\u8BB0\u5F55"}\u3002</div>` : "";
  const body = `
  <div class="profile-head">${avatarHtml}<div style="min-width:0"><div class="profile-name">${escapeHtml(user.name || `\u7528\u6237 #${user.id}`)}</div><div class="profile-sub">\u7528\u6237 ID #${escapeHtml(user.id)}${user.country ? ` \xB7 ${escapeHtml(user.country)}` : ""}${user.languages ? ` \xB7 ${escapeHtml(user.languages)}` : ""}</div><div style="margin-top:8px">${pillsHtml(pills)}</div></div></div>
  ${banNotice}
  ${metricsHtml([
    { value: formatNum(totals.deliveries), label: "\u7D2F\u8BA1\u8FD0\u8F93" },
    { value: formatDistance(totals.distance_km), label: "\u7D2F\u8BA1\u91CC\u7A0B" },
    { value: formatNum(totals.revenue), label: "\u7D2F\u8BA1\u6536\u5165" },
    { value: formatMass(totals.mass_t), label: "\u7D2F\u8BA1\u5428\u4F4D" }
  ])}
  ${sectionHtml("\u57FA\u672C\u6863\u6848", `<div class="grid2">${kvHtml([
    { label: "\u7528\u6237 ID", value: `#${user.id}`, mono: true },
    { label: "\u8EAB\u4EFD", value: displayRole(user) },
    { label: "VTC", value: vtcText2 },
    { label: "\u6CE8\u518C\u65F6\u95F4", value: formatDateTime(user.created, timeZone) },
    { label: "\u6700\u8FD1\u5728\u7EBF", value: formatDateTime(user.last_seen, timeZone) },
    { label: "Steam", value: steam },
    { label: "\u5728\u7EBF\u72B6\u6001", value: online ? "\u5728\u7EBF" : "\u79BB\u7EBF" },
    ...online ? [{ label: "\u5728\u7EBF\u670D\u52A1\u5668", value: `${online.name || "\u2014"}${online.code ? ` (${online.code})` : ""}` }] : [],
    { label: "\u8363\u8A89\u4F1A\u5458", value: displayHonor(user)?.name || "\u65E0" },
    { label: "\u5C01\u7981\u72B6\u6001", value: user.banned ? "\u5C01\u7981\u4E2D" : "\u6B63\u5E38" }
  ])}</div>`)}
  ${sectionHtml("\u6700\u8FD1\u8FD0\u8F93", deliveryRows, deliveries.length ? `\u663E\u793A\u6700\u8FD1 ${deliveries.length} \u6761` : "")}
  ${sectionHtml("\u5FBD\u7AE0", badgeHtml, badges.length ? `\u663E\u793A\u524D ${badges.length} \u679A` : "")}
  `;
  return renderSheet({
    eyebrow: "PLAYER DOSSIER",
    title: user.name || `\u7528\u6237 #${user.id}`,
    subtitle: `TruckverseMP \u73A9\u5BB6\u6863\u6848 \xB7 ID #${user.id}`,
    stamp,
    stampTone,
    record: `PLAYER ${user.id}`,
    body,
    timeZone
  });
}
function positionCard(view, timeZone) {
  if (!view.online) {
    const body2 = `<div class="notice">\u5F53\u524D\u5730\u56FE\u5FEB\u7167\u4E2D\u6CA1\u6709\u627E\u5230\u8BE5\u73A9\u5BB6\uFF0C\u53EF\u80FD\u4E0D\u5728\u7EBF\u3002${view.lastSeen ? `\u6700\u8FD1\u5728\u7EBF\uFF1A${escapeHtml(formatDateTime(view.lastSeen, timeZone))}` : ""}</div>
    ${sectionHtml("\u73A9\u5BB6", `<div class="grid2">${kvHtml([
      { label: "\u7528\u6237 ID", value: `#${view.id}`, mono: true },
      { label: "\u6635\u79F0", value: view.name || "\u2014" }
    ])}</div>`)}`;
    return renderSheet({
      eyebrow: "TELEMETRY TICKET",
      title: view.name || `\u7528\u6237 #${view.id}`,
      subtitle: "\u5B9E\u65F6\u4F4D\u7F6E \xB7 \u672A\u5728\u7EBF",
      stamp: "OFFLINE",
      stampTone: "muted",
      record: `POS ${view.id}`,
      body: body2,
      timeZone
    });
  }
  const mapView = view.map;
  const mapHtml = mapView && mapView.tiles?.length ? `<div class="map-panel">
      ${mapView.tiles.map((tile) => `<img class="map-tile" src="${escapeHtml(tile.src)}" style="left:${tile.left.toFixed(1)}px;top:${tile.top.toFixed(1)}px;width:${tile.size}px;height:${tile.size}px" alt="">`).join("")}
      <div class="map-overlay">GPS \xB7 ZOOM ${escapeHtml(mapView.zoom)}${view.city ? ` \xB7 ${escapeHtml(view.city.name)}` : ""}</div>
      <div class="map-marker" style="left:${mapView.markerX.toFixed(1)}px;top:${mapView.markerY.toFixed(1)}px">
        <svg class="map-arrow" viewBox="0 0 40 40" style="transform:rotate(${mapView.rotation.toFixed(1)}deg)" aria-label="\u884C\u9A76\u65B9\u5411">
          <path d="M20 1 L37 36 L20 29 L3 36 Z" fill="#F5EFE3" stroke="#252B30" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="M20 8 L31 30 L20 25.5 L9 30 Z" fill="#C46A1B"/>
        </svg>
        <span class="map-dot"></span>
      </div>
    </div>` : view.mapUnavailable ? `<div class="notice">\u5730\u56FE\u6682\u4E0D\u53EF\u7528\uFF0C\u4EC5\u663E\u793A\u5B9A\u4F4D\u4FE1\u606F\u3002</div>` : "";
  const body = `
  ${mapHtml}
  ${metricsHtml([
    { value: `${formatNum(view.speed, 0)} km/h`, label: "\u5F53\u524D\u901F\u5EA6" },
    {
      value: view.city?.name || "\u2014",
      label: view.city ? view.city.near ? "\u9644\u8FD1\u57CE\u5E02" : "\u6700\u8FD1\u57CE\u5E02" : "\u9644\u8FD1\u57CE\u5E02",
      note: view.city && view.city.km >= 1 ? `\u76F4\u7EBF\u7EA6 ${Math.round(view.city.km)} km` : ""
    },
    { value: view.serverCode || "\u2014", label: "\u670D\u52A1\u5668\u4EE3\u7801" },
    { value: `#${view.id}`, label: "\u7528\u6237 ID" }
  ], 4)}
  ${sectionHtml("\u6240\u5728\u670D\u52A1\u5668", `<div class="grid2">${kvHtml([
    { label: "\u670D\u52A1\u5668", value: view.serverName || "\u2014" },
    { label: "\u670D\u52A1\u5668\u4EE3\u7801", value: view.serverCode || "\u2014" },
    { label: "\u5FEB\u7167\u65F6\u95F4", value: formatDateTime(view.snapshot, timeZone) },
    { label: "\u73A9\u5BB6", value: `${view.name || "\u2014"}\uFF08#${view.id}\uFF09` }
  ])}</div>`)}
  `;
  return renderSheet({
    eyebrow: "TELEMETRY TICKET",
    title: view.name || `\u7528\u6237 #${view.id}`,
    subtitle: `${view.serverName || "\u670D\u52A1\u5668"}${view.serverCode ? ` \xB7 ${view.serverCode}` : ""}`,
    stamp: `ONLINE ${view.serverCode || ""}`.trim(),
    stampTone: "ok",
    record: `POS ${view.id}`,
    body,
    timeZone
  });
}
function playerTableCard(opts) {
  const rows = opts.rows.length ? `<table><colgroup><col style="width:34%"><col style="width:17%"><col style="width:27%"><col style="width:22%"></colgroup><thead><tr><th>\u73A9\u5BB6</th><th>\u8D26\u53F7 ID</th><th>\u670D\u52A1\u5668</th><th>\u901F\u5EA6</th></tr></thead><tbody>${opts.rows.map((r) => `<tr><td><span class="strong">${escapeHtml(r.name || "\u2014")}</span></td><td class="mono">#${escapeHtml(r.id)}</td><td>${escapeHtml(r.server)}</td><td class="mono">${r.speed != null ? escapeHtml(formatNum(r.speed, 0)) + " km/h" : "\u2014"}</td></tr>`).join("")}</tbody></table>` : emptyHtml(opts.emptyText || "\u6682\u65E0\u5339\u914D\u7684\u5728\u7EBF\u73A9\u5BB6");
  const body = `<p class="lede">\u6309\u670D\u52A1\u5668\u4E0E\u73A9\u5BB6\u540D\u79F0\u6392\u5E8F\uFF1B\u8D26\u53F7 ID \u53EF\u7528\u4E8E\u300C\u67E5\u8BE2tv\u300D\u3002</p>
  ${sectionHtml("\u5728\u7EBF\u73A9\u5BB6", rows, opts.total ? `\u7B2C ${opts.page} / ${opts.pageCount} \u9875 \xB7 \u5171 ${opts.total} \u4EBA` : "")}
  ${opts.snapshot ? `<div class="notice">\u5730\u56FE\u5FEB\u7167\u65F6\u95F4\uFF1A${escapeHtml(formatDateTime(opts.snapshot, opts.timeZone))}\uFF0C\u4F4D\u7F6E\u53EF\u80FD\u7565\u6709\u5EF6\u8FDF\u3002</div>` : ""}`;
  return renderSheet({
    eyebrow: "LIVE PLAYER BOARD",
    title: opts.title,
    subtitle: opts.subtitle,
    stamp: opts.stamp || `${opts.total} ONLINE`,
    stampTone: "ok",
    record: `ONLINE ${opts.page}/${opts.pageCount}`,
    body,
    timeZone: opts.timeZone
  });
}
function flagsHtml(server) {
  const pills = [];
  if (server.collisions) pills.push({ text: "\u78B0\u649E\u5F00\u542F", tone: "danger" });
  else pills.push({ text: "\u65E0\u78B0\u649E", tone: "ok" });
  pills.push({ text: server.speed_limit ? `\u9650\u901F ${server.speed_limit}` : "\u4E0D\u9650\u901F", tone: "muted" });
  if (server.speed_limit_city) pills.push({ text: `\u57CE\u5E02\u9650\u901F ${server.speed_limit_city}`, tone: "muted" });
  if (server.afk_kick) pills.push({ text: "\u6302\u673A\u8E22\u51FA", tone: "warn" });
  if (server.cars_for_players) pills.push({ text: "\u53EF\u7528\u5C0F\u8F66", tone: "muted" });
  if (server.police_for_players) pills.push({ text: "\u53EF\u5F53\u8B66\u5BDF", tone: "muted" });
  if (server.promods) pills.push({ text: "ProMods", tone: "ok" });
  if (server.event) pills.push({ text: "\u6D3B\u52A8\u670D\u52A1\u5668", tone: "warn" });
  return pillsHtml(pills);
}
function serverCard(servers, query, timeZone) {
  if (!servers.length) {
    return renderSheet({
      eyebrow: "SERVER STATUS",
      title: "\u670D\u52A1\u5668\u72B6\u6001",
      subtitle: query ? `\u672A\u627E\u5230\u5339\u914D\u300C${query}\u300D\u7684\u670D\u52A1\u5668` : "\u6682\u65E0\u670D\u52A1\u5668\u6570\u636E",
      stamp: "NO DATA",
      stampTone: "muted",
      body: emptyHtml("\u6682\u65E0\u670D\u52A1\u5668\u6570\u636E"),
      timeZone
    });
  }
  const tickets = servers.map((server) => {
    const pct = server.max_players > 0 ? server.players / server.max_players * 100 : 0;
    const tone = pct >= 95 ? "full" : pct >= 75 ? "warn" : "";
    return `<div class="ticket">
      <div class="ticket-head"><div><div class="ticket-title">${escapeHtml(server.name || server.code || "\u670D\u52A1\u5668")}</div><div class="ticket-sub">${escapeHtml(server.code || "\u2014")} \xB7 ${escapeHtml(server.region || "\u672A\u77E5\u5730\u533A")} \xB7 ${escapeHtml(server.game || "ets2")}</div></div><div>${pillHtml(server.online ? "\u5728\u7EBF" : "\u79BB\u7EBF", server.online ? "ok" : "danger")}${server.event ? pillHtml("EVENT", "warn") : ""}</div></div>
      ${server.desc ? `<p class="lede" style="margin-top:8px">${escapeHtml(server.desc)}</p>` : ""}
      <div class="ticket-meta"><span>\u4EBA\u6570 <b>${escapeHtml(formatNum(server.players))} / ${escapeHtml(formatNum(server.max_players))}</b></span><span>\u6392\u961F <b>${escapeHtml(formatNum(server.queue))}</b></span><span>\u5CF0\u503C <b>${escapeHtml(formatNum(server.peak))}</b></span><span>\u6E38\u620F\u5185\u65F6\u95F4 <b>${escapeHtml(server.game_time || "\u2014")}</b></span><span>\u8FD0\u884C <b>${escapeHtml(formatDuration(server.uptime_s))}</b></span></div>
      ${meterHtml(pct, tone)}
      <div style="margin-top:10px">${flagsHtml(server)}</div>
    </div>`;
  }).join("");
  const body = `${tickets}`;
  return renderSheet({
    eyebrow: "DEPARTURE BOARD",
    title: servers.length === 1 ? servers[0].name || "\u670D\u52A1\u5668\u72B6\u6001" : "\u670D\u52A1\u5668\u72B6\u6001",
    subtitle: servers.length === 1 ? `${servers[0].code} \xB7 \u5B9E\u65F6\u72B6\u6001` : `\u5171 ${servers.length} \u4E2A\u670D\u52A1\u5668 \xB7 \u5B9E\u65F6\u72B6\u6001`,
    stamp: servers.filter((s) => s.online).length ? "ONLINE" : "OFFLINE",
    stampTone: servers.some((s) => s.online) ? "ok" : "danger",
    record: "SERVERS",
    body,
    timeZone
  });
}
function statsCard(stats, timeZone) {
  const body = `
  ${metricsHtml([
    { value: formatNum(stats.players_online), label: "\u5F53\u524D\u5728\u7EBF\u73A9\u5BB6" },
    { value: formatNum(stats.peak_today), label: "\u4ECA\u65E5\u5CF0\u503C\u5728\u7EBF" },
    { value: `${formatNum(stats.servers_online)} / ${formatNum(stats.servers)}`, label: "\u5728\u7EBF\u670D\u52A1\u5668 / \u603B\u6570" },
    { value: formatNum(stats.users), label: "\u6CE8\u518C\u7528\u6237" }
  ])}
  <div style="margin-top:18px">
  ${metricsHtml([
    { value: formatNum(stats.vtcs), label: "VTC \u8F66\u961F" },
    { value: formatNum(stats.events_upcoming), label: "\u5F85\u5F00\u59CB\u6D3B\u52A8" },
    { value: formatNum(stats.deliveries), label: "\u7D2F\u8BA1\u8FD0\u8F93\u6B21\u6570" },
    { value: formatDistance(stats.distance_km), label: "\u7D2F\u8BA1\u91CC\u7A0B" }
  ])}
  </div>
  `;
  return renderSheet({
    eyebrow: "NETWORK OVERVIEW",
    title: "TruckverseMP \u7AD9\u70B9\u7EDF\u8BA1",
    subtitle: "\u5728\u7EBF\u4EBA\u6570\u3001\u7528\u6237\u4E0E\u8FD0\u8F93\u603B\u91CF",
    stamp: "LIVE STATS",
    stampTone: "ok",
    record: "STATS",
    body,
    timeZone
  });
}
function versionCard(version, timeZone) {
  const ets2 = Array.isArray(version.ets2) ? version.ets2.join(" / ") : "\u2014";
  const notes = Array.isArray(version.notes) ? version.notes.slice(0, 8) : [];
  const body = `
  ${metricsHtml([
    { value: version.tvmp || "\u2014", label: "\u5BA2\u6237\u7AEF\u7248\u672C" },
    { value: version.launcher || "\u2014", label: "\u542F\u52A8\u5668\u7248\u672C" },
    { value: version.released || "\u2014", label: "\u53D1\u5E03\u65E5\u671F" },
    { value: ets2, label: "\u652F\u6301 ETS2 \u7248\u672C" }
  ])}
  ${sectionHtml("\u4E0B\u8F7D\u4E0E\u66F4\u65B0", `<div class="grid2">${kvHtml([
    { label: "\u5BA2\u6237\u7AEF\u7248\u672C", value: version.tvmp || "\u2014", mono: true },
    { label: "\u542F\u52A8\u5668\u7248\u672C", value: version.launcher || "\u2014", mono: true },
    { label: "\u53D1\u5E03\u65E5\u671F", value: version.released || "\u2014" },
    { label: "\u652F\u6301 ETS2 \u7248\u672C", value: ets2 },
    { label: "\u4E0B\u8F7D\u5730\u5740", value: version.download || "\u6682\u672A\u63D0\u4F9B" }
  ])}</div>${notes.length ? `<div style="margin-top:12px"><div class="small muted">\u66F4\u65B0\u65E5\u5FD7</div>${notes.map((n) => `<div class="list-row"><div class="main">${escapeHtml(n)}</div></div>`).join("")}</div>` : ""}`)}
  `;
  return renderSheet({
    eyebrow: "CLIENT RELEASE",
    title: `TruckverseMP ${version.tvmp || ""}`.trim(),
    subtitle: "\u5BA2\u6237\u7AEF\u4E0E\u542F\u52A8\u5668\u7248\u672C\u4FE1\u606F",
    stamp: version.released || "VERSION",
    stampTone: "warn",
    record: "VERSION",
    body,
    timeZone
  });
}
function rankingCard(opts) {
  const kindLabel = opts.kind === "players" ? "\u73A9\u5BB6" : "\u8F66\u961F";
  const periodLabel = opts.period === "month" ? "\u672C\u6708" : "\u603B\u699C";
  const title = opts.highlight ? `${opts.highlight.label} \xB7 ${kindLabel}${periodLabel}` : `${kindLabel}${periodLabel}\u6392\u884C`;
  const subtitle = opts.highlight ? `\u6307\u5B9A\u5BF9\u8C61\u5728\u5B8C\u6574\u699C\u5355\u4E2D\u7684\u4F4D\u7F6E` : `\u5B8C\u6574\u699C\u5355\u5171 ${opts.total} \u6761 \xB7 \u7B2C ${opts.page} / ${opts.pageCount} \u9875`;
  const rows = opts.items.map((item) => {
    const p = item.profile || {};
    const top = item.rank <= 3 ? " top" : "";
    const tag = p.tag ? ` ${pillHtml(p.tag, "muted")}` : "";
    return `<tr><td class="rank${top}">#${escapeHtml(item.rank)}</td><td><span class="strong">${escapeHtml(p.name || "\u2014")}</span>${tag}${p.position?.name ? `<div class="small muted">${escapeHtml(p.position.name)}</div>` : ""}</td><td class="mono">${escapeHtml(formatNum(item.deliveries))}</td><td class="mono">${escapeHtml(formatDistance(item.distance_km))}</td></tr>`;
  }).join("");
  const table = opts.items.length ? `<table><colgroup><col style="width:11%"><col style="width:49%"><col style="width:18%"><col style="width:22%"></colgroup><thead><tr><th>\u6392\u540D</th><th>${kindLabel}</th><th>\u8FD0\u8F93\u6B21\u6570</th><th>\u91CC\u7A0B</th></tr></thead><tbody>${rows}</tbody></table>` : emptyHtml("\u6682\u65E0\u6392\u884C\u6570\u636E");
  const topItem = opts.highlight?.item;
  const highlightHtml = topItem ? `<div style="margin-top:16px">${metricsHtml([
    { value: `#${topItem.rank}`, label: "\u6392\u540D" },
    { value: formatNum(topItem.deliveries), label: "\u8FD0\u8F93\u6B21\u6570" },
    { value: formatDistance(topItem.distance_km), label: "\u91CC\u7A0B" },
    { value: topItem.profile?.tag || topItem.profile?.name || "\u2014", label: kindLabel }
  ])}</div>` : "";
  const body = `${opts.highlight ? highlightHtml : ""}${sectionHtml(`${kindLabel}${periodLabel}`, table, opts.highlight ? "" : `\u7B2C ${opts.page} / ${opts.pageCount} \u9875`)}
  `;
  return renderSheet({
    eyebrow: "LEDGER OF THE ROAD",
    title,
    subtitle,
    stamp: opts.highlight ? `RANK #${opts.highlight.item.rank}` : `PAGE ${opts.page}`,
    stampTone: opts.highlight ? "warn" : "muted",
    record: `${opts.kind.toUpperCase()} / ${opts.period.toUpperCase()}`,
    body,
    timeZone: opts.timeZone
  });
}
function vtcListCard(opts) {
  const rows = opts.items.map((vtc) => `<tr><td class="mono">#${escapeHtml(vtc.id)}</td><td><span class="strong">${escapeHtml(vtc.name || "\u2014")}</span>${vtc.tag ? ` ${pillHtml(vtc.tag, "muted")}` : ""}${vtc.status === 2 ? ` ${pillHtml("\u5B98\u65B9", "warn")}` : ""}<div class="small muted">${escapeHtml(truncate(vtc.slogan || "", 48))}</div></td><td class="mono">${escapeHtml(formatNum(vtc.members))}</td><td>${vtc.recruiting ? pillHtml("\u62DB\u52DF\u4E2D", "ok") : pillHtml("\u672A\u62DB\u52DF", "muted")}</td></tr>`).join("");
  const table = opts.items.length ? `<table><colgroup><col style="width:10%"><col style="width:56%"><col style="width:14%"><col style="width:20%"></colgroup><thead><tr><th>ID</th><th>\u8F66\u961F</th><th>\u6210\u5458</th><th>\u62DB\u52DF</th></tr></thead><tbody>${rows}</tbody></table>` : emptyHtml("\u6682\u65E0\u5339\u914D\u7684\u8F66\u961F");
  const body = `<p class="lede">${escapeHtml(opts.filterNote)}</p>
  ${sectionHtml("VTC \u5217\u8868", table, opts.total ? `\u7B2C ${opts.page} / ${opts.pageCount} \u9875 \xB7 \u5171 ${opts.total} \u4E2A` : "")}
  <div class="notice">\u67E5\u770B\u8BE6\u60C5\uFF1A\u8F66\u961F\u67E5\u8BE2tv #ID\uFF1B\u6210\u5458\u540D\u5355\uFF1A\u8F66\u961F\u6210\u5458tv VTCID\u3002</div>`;
  return renderSheet({
    eyebrow: "VTC DIRECTORY",
    title: "VTC \u8F66\u961F\u5217\u8868",
    subtitle: `TruckverseMP \u516C\u5F00\u8F66\u961F\u76EE\u5F55 \xB7 ${opts.filterNote}`,
    stamp: `VTC ${opts.total}`,
    stampTone: "warn",
    record: `VTC LIST ${opts.page}/${opts.pageCount}`,
    body,
    timeZone: opts.timeZone
  });
}
function vtcDetailCard(vtc, logo, cover, timeZone) {
  const detail = vtc;
  const logoHtml = logo ? `<img class="avatar" src="${escapeHtml(logo)}" alt="">` : `<div class="avatar ph">${escapeHtml((vtc.tag || vtc.name || "?").slice(0, 2))}</div>`;
  const coverHtml = cover ? `<img class="cover" src="${escapeHtml(cover)}" alt="">` : "";
  const memberCount = Array.isArray(vtc.members) ? vtc.members.length : vtc.members;
  const stats = detail.stats;
  const topDrivers = Array.isArray(detail.top_drivers) ? detail.top_drivers.slice(0, 3) : [];
  const topDriverHtml = topDrivers.length ? topDrivers.map((driver, i) => `<div class="list-row"><div class="main"><span class="mono muted">#${i + 1}</span> <span class="strong">${escapeHtml(driver.name || "\u2014")}</span> <span class="mono muted">#${escapeHtml(driver.id)}</span></div><div class="side">${escapeHtml(formatNum(driver.n))} \u6B21 \xB7 ${escapeHtml(formatDistance(driver.km))}</div></div>`).join("") : "";
  const body = `${coverHtml}
  <div class="profile-head">${logoHtml}<div style="min-width:0"><div class="profile-name">${escapeHtml(vtc.name || "\u2014")}</div><div class="profile-sub">${vtc.tag ? `[${escapeHtml(vtc.tag)}] \xB7 ` : ""}VTC ID #${escapeHtml(vtc.id)}</div><div style="margin-top:8px">${pillsHtml([
    { text: vtc.recruiting ? "\u62DB\u52DF\u4E2D" : "\u672A\u62DB\u52DF", tone: vtc.recruiting ? "ok" : "muted" },
    { text: vtc.status === 2 ? "\u5B98\u65B9\u56E2\u961F" : "\u666E\u901A\u8F66\u961F", tone: vtc.status === 2 ? "warn" : "muted" },
    ...vtc.language ? [{ text: vtc.language, tone: "muted" }] : []
  ])}</div></div></div>
  ${vtc.slogan ? `<p class="lede">\u201C${escapeHtml(vtc.slogan)}\u201D</p>` : ""}
  ${detail.about ? `<p class="lede">${escapeHtml(truncate(detail.about, 320))}</p>` : ""}
  ${metricsHtml([
    { value: formatNum(memberCount), label: "\u6210\u5458\u6570" },
    { value: stats ? formatNum(stats.deliveries) : formatDate(vtc.created, timeZone), label: stats ? "\u7D2F\u8BA1\u8FD0\u8F93" : "\u521B\u5EFA\u65F6\u95F4" },
    { value: stats ? formatDistance(stats.distance_km) : vtc.language || "\u2014", label: stats ? "\u7D2F\u8BA1\u91CC\u7A0B" : "\u8BED\u8A00" },
    { value: stats ? formatDistance(stats.month_km) : statusLabel(vtc.status), label: stats ? "\u672C\u6708\u91CC\u7A0B" : "\u72B6\u6001" }
  ])}
  ${sectionHtml("\u8F66\u961F\u4FE1\u606F", `<div class="grid2">${kvHtml([
    { label: "VTC ID", value: `#${vtc.id}`, mono: true },
    { label: "\u6807\u7B7E", value: vtc.tag || "\u2014" },
    { label: "\u4E3B\u9898\u8272", value: vtc.color || "\u2014", mono: true },
    { label: "\u6210\u5458\u6570", value: formatNum(memberCount) },
    { label: "\u62DB\u52DF\u72B6\u6001", value: vtc.recruiting ? "\u62DB\u52DF\u4E2D" : "\u672A\u62DB\u52DF" },
    { label: "\u521B\u5EFA\u65F6\u95F4", value: formatDateTime(vtc.created, timeZone) },
    { label: "\u8D1F\u8D23\u4EBA", value: detail.owner?.name || "\u2014" },
    { label: "\u5B98\u7F51", value: detail.website || "\u2014" }
  ])}</div>`)}
  ${detail.requirements ? `<div class="notice">\u52A0\u5165\u8981\u6C42\uFF1A${escapeHtml(truncate(detail.requirements, 260))}</div>` : ""}
  ${topDriverHtml ? sectionHtml("\u91CC\u7A0B\u699C\u524D\u5217", topDriverHtml, "\u524D 3 \u540D") : ""}
  <div class="notice">\u6210\u5458\u540D\u5355\uFF1A\u8F66\u961F\u6210\u5458tv ${vtc.id}</div>`;
  return renderSheet({
    eyebrow: "VTC LETTERHEAD",
    title: vtc.name || "VTC",
    subtitle: `TruckverseMP \u8F66\u961F\u6863\u6848 \xB7 VTC #${vtc.id}`,
    stamp: vtc.recruiting ? "RECRUITING" : "VTC RECORD",
    stampTone: vtc.recruiting ? "ok" : "muted",
    record: `VTC ${vtc.id}`,
    body,
    timeZone
  });
}
function eventDateLine(event, timeZone) {
  const meetup = event.meetup_at ? `\u96C6\u5408 ${formatDateTimeShort(event.meetup_at, timeZone)}` : "";
  const start = event.start_at ? `\u5F00\u59CB ${formatDateTimeShort(event.start_at, timeZone)}` : "";
  const end = event.end_at ? `\u7ED3\u675F ${formatDateTimeShort(event.end_at, timeZone)}` : "";
  return [meetup, start, end].filter(Boolean).join(" \xB7 ") || "\u65F6\u95F4\u5F85\u5B9A";
}
function eventListCard(opts) {
  const tickets = opts.items.map((event) => {
    const banner = opts.banners[event.id] ? `<img class="event-banner" src="${escapeHtml(opts.banners[event.id])}" alt="">` : "";
    const pills = [];
    if (event.cancelled) pills.push({ text: "\u5DF2\u53D6\u6D88", tone: "danger" });
    if (event.official) pills.push({ text: "\u5B98\u65B9", tone: "warn" });
    if (event.featured) pills.push({ text: "\u7CBE\u9009", tone: "ok" });
    if (event.kind) pills.push({ text: event.kind, tone: "muted" });
    const depart = event.depart_city || event.depart_place || "\u5F85\u5B9A";
    const arrive = event.arrive_city || event.arrive_place || "\u5F85\u5B9A";
    return `<div class="ticket">${banner}
      <div class="ticket-head"><div><div class="ticket-title">${escapeHtml(event.title || "\u6D3B\u52A8")}</div><div class="ticket-sub">${escapeHtml(eventDateLine(event, opts.timeZone))} \xB7 \u6D3B\u52A8 #${escapeHtml(event.id)}</div></div><div>${pills.length ? pillsHtml(pills) : ""}</div></div>
      <div class="route"><div class="end">${escapeHtml(depart)}<small>${escapeHtml(event.depart_place || "\u51FA\u53D1\u5730")}</small></div><div class="line"></div><div class="end right">${escapeHtml(arrive)}<small>${escapeHtml(event.arrive_place || "\u5230\u8FBE\u5730")}</small></div></div>
      <div class="ticket-meta"><span>\u91CC\u7A0B <b>${escapeHtml(event.distance_km ? formatDistance(event.distance_km) : "\u2014")}</b></span><span>\u62A5\u540D <b>${escapeHtml(formatNum(event.going))}</b> \u4EBA</span><span>\u53EF\u80FD\u53C2\u52A0 <b>${escapeHtml(formatNum(event.maybe))}</b></span><span>\u53C2\u4E0E VTC <b>${escapeHtml(formatNum(event.vtcs))}</b></span><span>\u7EC4\u7EC7\u8005 <b>${escapeHtml(event.organizer?.name || "\u2014")}</b></span>${event.server_code ? `<span>\u670D\u52A1\u5668 <b>${escapeHtml(event.server_code)}</b></span>` : ""}</div>
    </div>`;
  }).join("");
  const body = `${tickets || emptyHtml("\u5F53\u524D\u5206\u7C7B\u4E0B\u6682\u65E0\u6D3B\u52A8")}`;
  return renderSheet({
    eyebrow: "CONVOY NOTICE",
    title: "TruckverseMP \u6D3B\u52A8",
    subtitle: `${opts.categoryLabel} \xB7 \u5171 ${opts.total} \u4E2A\u6D3B\u52A8`,
    stamp: opts.categoryLabel.toUpperCase(),
    stampTone: "warn",
    record: `EVENTS ${opts.page}/${opts.pageCount}`,
    body,
    timeZone: opts.timeZone
  });
}
function announcementCard(items, page, pageCount, total, timeZone) {
  const tickets = items.map((a) => {
    const tone = a.level === "critical" ? "danger" : a.level === "warning" ? "warn" : "muted";
    return `<div class="ticket"><div class="ticket-head"><div class="ticket-title">${escapeHtml(levelLabel(a.level))}\u516C\u544A</div><div>${pillHtml(levelLabel(a.level), tone)}</div></div><div class="ticket-sub">${escapeHtml(formatDateTime(a.created, timeZone))}</div><p class="paragraph" style="margin-top:8px">${escapeHtml(a.body || "\u2014")}</p>${a.url ? `<div class="small mono" style="margin-top:6px">${escapeHtml(a.url)}</div>` : ""}</div>`;
  }).join("");
  const body = `<p class="lede">TruckverseMP \u7AD9\u5185\u516C\u544A\uFF0C\u6309\u63A5\u53E3\u8FD4\u56DE\u987A\u5E8F\u5C55\u793A\u3002</p>${tickets || emptyHtml("\u6682\u65E0\u516C\u544A")}
  ${sectionHtml("\u5206\u9875", `<div class="muted-box">\u7B2C ${page} / ${pageCount} \u9875 \xB7 \u5171 ${total} \u6761\u516C\u544A</div>`)}`;
  return renderSheet({
    eyebrow: "BULLETIN BOARD",
    title: "\u7AD9\u70B9\u516C\u544A",
    subtitle: "TruckverseMP \u516C\u5F00\u516C\u544A",
    stamp: `NOTICE ${total}`,
    stampTone: "warn",
    record: `NOTICE ${page}/${pageCount}`,
    body,
    timeZone
  });
}
function newsCard(opts) {
  const tickets = opts.items.map((n) => {
    const cover = opts.covers[n.id] ? `<img class="event-banner" src="${escapeHtml(opts.covers[n.id])}" alt="">` : "";
    return `<div class="ticket">${cover}<div class="ticket-head"><div><div class="ticket-title">${escapeHtml(n.title || "\u65B0\u95FB")}</div><div class="ticket-sub">#${escapeHtml(n.id)} \xB7 ${escapeHtml(n.author?.name || "\u2014")} \xB7 ${escapeHtml(formatDateTime(n.created, opts.timeZone))}</div></div><div>${n.pinned ? pillHtml("\u7F6E\u9876", "warn") : ""}</div></div><p class="paragraph" style="margin-top:8px">${escapeHtml(n.summary || "\u6682\u65E0\u6458\u8981")}</p></div>`;
  }).join("");
  const body = `<p class="lede">\u65B0\u95FB\u5217\u8868\u63A5\u53E3\u53EA\u63D0\u4F9B\u6807\u9898\u3001\u4F5C\u8005\u3001\u6458\u8981\u548C\u5C01\u9762\uFF0C\u672A\u63D0\u4F9B\u6587\u7AE0\u6B63\u6587\u3002</p>${tickets || emptyHtml("\u6682\u65E0\u65B0\u95FB")}
  ${sectionHtml("\u5206\u9875", `<div class="muted-box">\u7B2C ${opts.page} / ${opts.pageCount} \u9875 \xB7 \u5171 ${opts.total} \u6761\u65B0\u95FB</div>`)}`;
  return renderSheet({
    eyebrow: "PRESS CLIPPING",
    title: "\u65B0\u95FB\u52A8\u6001",
    subtitle: `TruckverseMP \u65B0\u95FB\u4E0E\u516C\u544A\u6587\u7AE0 \xB7 \u5171 ${opts.total} \u6761`,
    stamp: `NEWS ${opts.total}`,
    stampTone: "warn",
    record: `NEWS ${opts.page}/${opts.pageCount}`,
    body,
    timeZone: opts.timeZone
  });
}
function rulesCard(chunk, page, pageCount, timeZone) {
  const body = `<div class="paragraph">${markdownToSafeHtml(chunk)}</div>
  `;
  return renderSheet({
    eyebrow: "RULE BOOK",
    title: "TruckverseMP \u89C4\u5219",
    subtitle: `\u7B2C ${page} / ${pageCount} \u9875`,
    stamp: `PAGE ${page}`,
    stampTone: "muted",
    record: "RULES",
    body,
    timeZone
  });
}
function teamOverviewCard(team, timeZone) {
  const positions = Array.isArray(team.positions) ? team.positions : [];
  const deptMap = /* @__PURE__ */ new Map();
  let members = 0;
  for (const pos of positions) {
    members += Array.isArray(pos.members) ? pos.members.length : 0;
    const key = pos.department?.key || "other";
    if (!deptMap.has(key)) deptMap.set(key, { name: pos.department?.name || "\u5176\u4ED6\u90E8\u95E8", positions: [] });
    deptMap.get(key).positions.push(pos);
  }
  const departments = [...deptMap.values()].sort((a, b) => b.positions.length - a.positions.length);
  const rows = departments.map((dept) => {
    const names = dept.positions.slice(0, 4).map((p) => p.name).join("\u3001");
    return `<div class="list-row"><div class="main"><span class="strong">${escapeHtml(dept.name)}</span><div class="small muted" style="margin-top:2px">${escapeHtml(names)}${dept.positions.length > 4 ? " \u7B49" : ""}</div></div><div class="side">${dept.positions.length} \u804C\u4F4D</div></div>`;
  }).join("");
  const body = `
  ${metricsHtml([
    { value: formatNum(team.total ?? positions.length), label: "\u804C\u4F4D\u603B\u6570" },
    { value: formatNum(members), label: "\u56E2\u961F\u6210\u5458" },
    { value: formatNum(team.recruiting), label: "\u62DB\u8058\u4E2D\u804C\u4F4D" },
    { value: formatNum(departments.length), label: "\u90E8\u95E8" }
  ])}
  ${sectionHtml("\u90E8\u95E8\u6982\u89C8", rows || emptyHtml("\u6682\u65E0\u90E8\u95E8\u4FE1\u606F"))}
  <div class="notice">\u67E5\u770B\u6210\u5458\uFF1A\u56E2\u961Ftv \u804C\u4F4D\u540D / \u90E8\u95E8\u540D\u3002</div>`;
  return renderSheet({
    eyebrow: "STAFF DIRECTORY",
    title: "TruckverseMP \u5B98\u65B9\u56E2\u961F",
    subtitle: "\u516C\u5F00\u804C\u4F4D\u67B6\u6784\u4E0E\u6210\u5458\u76EE\u5F55",
    stamp: "STAFF",
    stampTone: "warn",
    record: "TEAM",
    body,
    timeZone
  });
}
function teamDetailCard(matches, query, timeZone, memberLimit = 24) {
  let shownMembers = 0;
  const tickets = matches.map((pos) => {
    const members = Array.isArray(pos.members) ? pos.members : [];
    const rows = [];
    for (const member of members) {
      if (shownMembers >= memberLimit) break;
      shownMembers++;
      const title = [member.title, member.role && member.role !== pos.key ? member.role : ""].filter(Boolean).join(" \xB7 ");
      rows.push(`<div class="list-row"><div class="main"><span class="strong">${escapeHtml(member.name || "\u2014")}</span>${title ? `<span class="muted small"> \xB7 ${escapeHtml(title)}</span>` : ""}<div class="small muted">ID #${escapeHtml(member.id ?? "\u2014")} \xB7 ${escapeHtml(member.tag || "")}</div></div><div class="side">${escapeHtml(member.last_seen ? formatDate(member.last_seen, timeZone) : "")}</div></div>`);
    }
    const hidden = members.length > Math.max(0, members.length - rows.length);
    return `<div class="ticket"><div class="ticket-head"><div><div class="ticket-title">${escapeHtml(pos.name || "\u2014")}</div><div class="ticket-sub">${escapeHtml(pos.name_en || "")}${pos.department?.name ? ` \xB7 ${escapeHtml(pos.department.name)}` : ""}</div></div><div>${pillHtml(`${members.length} \u4EBA`, "muted")}</div></div>${pos.descr ? `<p class="paragraph" style="margin-top:8px">${escapeHtml(truncate(pos.descr, 160))}</p>` : ""}<div style="margin-top:9px">${rows.join("") || emptyHtml("\u6682\u65E0\u6210\u5458")}</div>${hidden ? `<div class="small muted" style="margin-top:6px">\u6210\u5458\u8FC7\u591A\uFF0C\u4EC5\u5C55\u793A\u90E8\u5206\u3002</div>` : ""}</div>`;
  }).join("");
  const body = `<p class="lede">\u5339\u914D\u300C${escapeHtml(query)}\u300D\u7684\u804C\u4F4D\u4E0E\u6210\u5458\u3002</p>${tickets}
  ${shownMembers >= memberLimit ? `<div class="notice">\u5DF2\u8FBE\u5230\u5355\u6B21\u5C55\u793A\u4E0A\u9650 ${memberLimit} \u4EBA\uFF0C\u8BF7\u4F7F\u7528\u66F4\u7CBE\u786E\u7684\u804C\u4F4D\u540D\u67E5\u8BE2\u3002</div>` : ""}`;
  return renderSheet({
    eyebrow: "STAFF ROSTER",
    title: `\u56E2\u961F \xB7 ${query}`,
    subtitle: `TruckverseMP \u5B98\u65B9\u56E2\u961F\u6210\u5458 \xB7 \u5339\u914D ${matches.length} \u4E2A\u804C\u4F4D`,
    stamp: "ROSTER",
    stampTone: "warn",
    record: `TEAM ${matches.length}`,
    body,
    timeZone
  });
}
function recruitmentCard(items, timeZone) {
  const tickets = items.map((item) => {
    const open = !!item.open;
    const pills = [
      { text: open ? "\u5F00\u653E\u62DB\u52DF" : "\u5DF2\u5173\u95ED", tone: open ? "ok" : "muted" }
    ];
    if (item.position?.name) pills.push({ text: item.position.name, tone: "warn" });
    const reqs = [];
    if (item.min_age) reqs.push(`\u5E74\u9F84 \u2265 ${item.min_age}`);
    if (item.min_days) reqs.push(`\u6CE8\u518C \u2265 ${item.min_days} \u5929`);
    if (item.no_active_ban) reqs.push("\u5F53\u524D\u65E0\u5C01\u7981");
    if (item.max_recent_bans != null && item.max_recent_bans >= 0) reqs.push(`\u8FD1\u671F\u5C01\u7981 \u2264 ${item.max_recent_bans}`);
    return `<div class="ticket"><div class="ticket-head"><div><div class="ticket-title">${escapeHtml(item.title || "\u62DB\u52DF\u5C97\u4F4D")}</div><div class="ticket-sub">#${escapeHtml(item.id)} \xB7 ${escapeHtml(item.title_en || item.department_key || "")}</div></div><div>${pillsHtml(pills)}</div></div>
    <div class="ticket-meta"><span>\u540D\u989D <b>${item.slots ? item.slots : "\u4E0D\u9650"}</b></span><span>\u622A\u6B62 <b>${item.closes_at ? escapeHtml(formatDateTime(item.closes_at, timeZone)) : "\u65E0\u622A\u6B62"}</b></span><span>\u7533\u8BF7\u4EBA\u6570 <b>${escapeHtml(formatNum(item.applicants))}</b></span></div>
    ${reqs.length ? `<div class="small muted" style="margin-top:7px">\u8981\u6C42\uFF1A${escapeHtml(reqs.join(" \xB7 "))}</div>` : ""}
    </div>`;
  }).join("");
  const body = `<p class="lede">TruckverseMP \u5B98\u65B9\u56E2\u961F\u516C\u5F00\u62DB\u52DF\u5C97\u4F4D\u3002\u7533\u8BF7\u8BF7\u524D\u5F80\u5B98\u65B9\u7F51\u7AD9\u3002</p>${tickets || emptyHtml("\u6682\u65E0\u62DB\u52DF\u5C97\u4F4D")}`;
  return renderSheet({
    eyebrow: "JOIN THE TEAM",
    title: "\u5B98\u65B9\u56E2\u961F\u62DB\u52DF",
    subtitle: `\u516C\u5F00\u62DB\u52DF\u5C97\u4F4D \xB7 \u5171 ${items.length} \u4E2A`,
    stamp: `${items.filter((i) => i.open).length} OPEN`,
    stampTone: "warn",
    record: "RECRUITMENT",
    body,
    timeZone
  });
}
function streamCard(items, timeZone) {
  const rows = items.map((item, index) => `<div class="list-row"><div class="main"><span class="mono muted">${String(index + 1).padStart(2, "0")}</span> <span class="strong">${escapeHtml(item.name || "\u2014")}</span><div class="small mono muted" style="margin-top:2px">${escapeHtml(item.url || "\u672A\u63D0\u4F9B\u94FE\u63A5")}</div></div><div class="side">${item.url ? pillHtml("\u94FE\u63A5", "ok") : ""}</div></div>`).join("");
  const body = `<p class="lede">TruckverseMP \u5B98\u65B9\u63A8\u8350 / \u5173\u8054\u7684\u76F4\u64AD\u4E0E\u89C6\u9891\u8D26\u53F7\u3002</p>${rows ? `<div class="ticket">${rows}</div>` : emptyHtml("\u6682\u65E0\u63A8\u8350\u8D26\u53F7")}`;
  return renderSheet({
    eyebrow: "STREAM DIRECTORY",
    title: "\u63A8\u8350\u4E3B\u64AD\u4E0E\u89C6\u9891\u8D26\u53F7",
    subtitle: `TruckverseMP \u516C\u5F00\u63A8\u8350 \xB7 \u5171 ${items.length} \u4E2A`,
    stamp: `${items.length} CHANNELS`,
    stampTone: "warn",
    record: "STREAMS",
    body,
    timeZone
  });
}
function springCard(data, timeZone) {
  const now = Date.now() / 1e3;
  let state = "\u672A\u5F00\u59CB";
  let tone = "muted";
  if (data.test) {
    state = "\u6D4B\u8BD5\u6A21\u5F0F";
    tone = "warn";
  } else if (data.active) {
    state = "\u8FDB\u884C\u4E2D";
    tone = "ok";
  } else if (data.ends && now > data.ends) {
    state = "\u5DF2\u7ED3\u675F";
    tone = "muted";
  }
  const total = data.total || {};
  const board = Array.isArray(data.board) ? data.board : [];
  const shop = Array.isArray(data.shop) ? data.shop : [];
  const boardRows = board.map((row, i) => `<tr><td class="rank${i < 3 ? " top" : ""}">#${i + 1}</td><td><span class="strong">${escapeHtml(row.name || "\u2014")}</span></td><td class="mono">${escapeHtml(formatNum(row.trips))}</td><td class="mono">${escapeHtml(formatDistance(row.km))}</td></tr>`).join("");
  const boardHtml = board.length ? `<table><colgroup><col style="width:11%"><col style="width:45%"><col style="width:20%"><col style="width:24%"></colgroup><thead><tr><th>\u6392\u540D</th><th>\u73A9\u5BB6</th><th>\u8D9F\u6570</th><th>\u91CC\u7A0B</th></tr></thead><tbody>${boardRows}</tbody></table>` : emptyHtml("\u6682\u65E0\u6D3B\u52A8\u699C\u5355");
  const shopRows = shop.map((item) => `<div class="list-row"><div class="main"><span class="strong">${escapeHtml(item.name || item.item || "\u5956\u52B1")}</span>${item.name_en ? `<span class="muted small"> \xB7 ${escapeHtml(item.name_en)}</span>` : ""}<div class="small muted">${item.enabled ? "\u5DF2\u542F\u7528" : "\u672A\u542F\u7528"}${item.remaining != null ? ` \xB7 \u5269\u4F59 ${escapeHtml(formatNum(item.remaining))}` : " \xB7 \u5E93\u5B58\u4E0D\u9650"}</div></div><div class="side">${escapeHtml(formatNum(item.cost))} \u79EF\u5206</div></div>`).join("");
  const body = `
  ${metricsHtml([
    { value: state, label: "\u6D3B\u52A8\u72B6\u6001", note: data.test ? "TEST MODE" : "" },
    { value: formatNum(total.trips), label: "\u7D2F\u8BA1\u8D9F\u6570" },
    { value: formatDistance(total.km), label: "\u7D2F\u8BA1\u91CC\u7A0B" },
    { value: formatNum(total.drivers), label: "\u53C2\u4E0E\u53F8\u673A" }
  ])}
  ${sectionHtml("\u6D3B\u52A8\u65F6\u95F4", `<div class="grid2">${kvHtml([
    { label: "\u5F00\u59CB\u65F6\u95F4", value: formatDateTime(data.starts, timeZone) },
    { label: "\u7ED3\u675F\u65F6\u95F4", value: formatDateTime(data.ends, timeZone) },
    { label: "\u76EE\u6807\u91CC\u7A0B\u7891", value: formatNum(data.target) },
    { label: "\u76EE\u6807\u7B49\u7EA7", value: formatNum(data.goal) }
  ])}</div>`)}
  ${sectionHtml("\u6D3B\u52A8\u6392\u884C\u699C", boardHtml, "\u524D 10 \u540D")}
  ${sectionHtml("\u5151\u6362\u5546\u5E97", shopRows || emptyHtml("\u6682\u65E0\u5956\u52B1"))}
  <div class="notice">\u4EC5\u5C55\u793A\u516C\u5F00\u6D3B\u52A8\u6570\u636E\uFF0C\u4E0D\u542B\u4E2A\u4EBA\u8FDB\u5EA6\u548C\u5151\u6362\u8BB0\u5F55\u3002</div>`;
  return renderSheet({
    eyebrow: "SPRING FESTIVAL 2027",
    title: "\u65B0\u6625\u9001\u798F \xB7 \u4E07\u91CC\u5F52\u9014",
    subtitle: "TruckverseMP 2027 \u6625\u8282\u7279\u522B\u8D27\u8FD0\u6D3B\u52A8",
    stamp: state,
    stampTone: tone,
    record: "SPRING 27",
    body,
    timeZone
  });
}
function compareRow(label, a, b) {
  return `<tr><td class="muted small">${escapeHtml(label)}</td><td>${escapeHtml(a)}</td><td>${escapeHtml(b)}</td></tr>`;
}
function compareCard(a, b, timeZone) {
  const totalsA = a.totals || {};
  const totalsB = b.totals || {};
  const status = (u) => u.online ? `\u5728\u7EBF ${u.online.code || ""}`.trim() : "\u79BB\u7EBF";
  const vtc = (u) => u.vtc ? `${u.vtc.tag ? `[${u.vtc.tag}] ` : ""}${u.vtc.name}` : "\u672A\u52A0\u5165";
  const rows = [
    compareRow("\u7528\u6237 ID", `#${a.id}`, `#${b.id}`),
    compareRow("\u8EAB\u4EFD", displayRole(a), displayRole(b)),
    compareRow("VTC", vtc(a), vtc(b)),
    compareRow("\u5728\u7EBF\u72B6\u6001", status(a), status(b)),
    compareRow("\u7D2F\u8BA1\u8FD0\u8F93", formatNum(totalsA.deliveries), formatNum(totalsB.deliveries)),
    compareRow("\u7D2F\u8BA1\u91CC\u7A0B", formatDistance(totalsA.distance_km), formatDistance(totalsB.distance_km)),
    compareRow("\u7D2F\u8BA1\u6536\u5165", formatNum(totalsA.revenue), formatNum(totalsB.revenue)),
    compareRow("\u7D2F\u8BA1\u5428\u4F4D", formatMass(totalsA.mass_t), formatMass(totalsB.mass_t)),
    compareRow("\u8363\u8A89\u4F1A\u5458", displayHonor(a)?.name || "\u65E0", displayHonor(b)?.name || "\u65E0"),
    compareRow("\u6CE8\u518C\u65F6\u95F4", formatDate(a.created, timeZone), formatDate(b.created, timeZone)),
    compareRow("\u5C01\u7981\u72B6\u6001", a.banned ? "\u5C01\u7981\u4E2D" : "\u6B63\u5E38", b.banned ? "\u5C01\u7981\u4E2D" : "\u6B63\u5E38")
  ].join("");
  const body = `<p class="lede">\u628A\u4E24\u4F4D TruckverseMP \u73A9\u5BB6\u7684\u516C\u5F00\u8D44\u6599\u653E\u5728\u540C\u4E00\u5F20\u5BF9\u7167\u8868\u4E0A\uFF1B\u7EDF\u8BA1\u6570\u636E\u6765\u81EA\u5404\u81EA\u7528\u6237\u8D44\u6599\u63A5\u53E3\u3002</p>
  <div class="grid2" style="margin-top:16px">
    <div><div class="profile-name" style="font-size:22px">${escapeHtml(a.name || `\u7528\u6237 #${a.id}`)}</div><div class="profile-sub">A \xB7 #${escapeHtml(a.id)}</div></div>
    <div><div class="profile-name" style="font-size:22px">${escapeHtml(b.name || `\u7528\u6237 #${b.id}`)}</div><div class="profile-sub">B \xB7 #${escapeHtml(b.id)}</div></div>
  </div>
  ${sectionHtml("\u5BF9\u7167\u8868", `<table><colgroup><col style="width:24%"><col style="width:38%"><col style="width:38%"></colgroup><thead><tr><th>\u6307\u6807</th><th>${escapeHtml(a.name || "A")}</th><th>${escapeHtml(b.name || "B")}</th></tr></thead><tbody>${rows}</tbody></table>`)}
  `;
  return renderSheet({
    eyebrow: "SIDE BY SIDE",
    title: "\u73A9\u5BB6\u5BF9\u6BD4",
    subtitle: `${a.name || "#" + a.id} vs ${b.name || "#" + b.id}`,
    stamp: "COMPARE",
    stampTone: "warn",
    record: `CMP ${a.id}:${b.id}`,
    body,
    timeZone
  });
}
function deliveryCard(user, deliveries, page, pageCount, total, pageSize, timeZone) {
  const rows = deliveries.map((d, i) => `<tr><td class="mono muted">${String((page - 1) * pageSize + i + 1).padStart(2, "0")}</td><td>${escapeHtml(formatDateTimeShort(d.at, timeZone))}</td><td><span class="strong">${escapeHtml(d.cargo || "\u8D27\u7269")}</span><div class="small muted">${escapeHtml(d.src || "?")} \u2192 ${escapeHtml(d.dst || "?")}</div></td><td class="mono">${escapeHtml(formatDistance(d.distance_km))}</td><td class="mono">${escapeHtml(formatNum(d.revenue))}</td><td class="mono">${escapeHtml(formatMass(d.mass_t))}</td><td>${escapeHtml(d.server || "\u2014")}</td></tr>`).join("");
  const table = deliveries.length ? `<table><colgroup><col style="width:6%"><col style="width:14%"><col style="width:34%"><col style="width:14%"><col style="width:12%"><col style="width:10%"><col style="width:10%"></colgroup><thead><tr><th>#</th><th>\u5B8C\u6210\u65F6\u95F4</th><th>\u8D27\u7269 / \u8DEF\u7EBF</th><th>\u91CC\u7A0B</th><th>\u6536\u5165</th><th>\u91CD\u91CF</th><th>\u670D\u52A1\u5668</th></tr></thead><tbody>${rows}</tbody></table>` : emptyHtml("\u6682\u65E0\u8FD0\u8F93\u8BB0\u5F55");
  const body = `${table}
  ${sectionHtml("\u5206\u9875", `<div class="muted-box">\u7B2C ${page} / ${pageCount} \u9875 \xB7 \u5171 ${total} \u6761\u6700\u8FD1\u8FD0\u8F93\u8BB0\u5F55</div>`)}
  `;
  return renderSheet({
    eyebrow: "FREIGHT MANIFEST",
    title: `${user.name || `\u7528\u6237 #${user.id}`} \u7684\u8FD0\u8F93\u8BB0\u5F55`,
    subtitle: `\u7528\u6237 #${user.id} \xB7 \u6700\u8FD1\u8FD0\u8F93`,
    stamp: `${total} TRIPS`,
    stampTone: "warn",
    record: `MANIFEST ${page}/${pageCount}`,
    body,
    timeZone
  });
}
function banCard(user, timeZone) {
  const hidden = user.bans_public === false;
  if (hidden) {
    const body2 = `<div class="notice danger">\u8BE5\u7528\u6237\u672A\u516C\u5F00\u5C01\u7981\u4FE1\u606F\uFF0C\u65E0\u6CD5\u67E5\u8BE2\u5C01\u7981\u8BB0\u5F55\u3002</div>
    ${sectionHtml("\u73A9\u5BB6", `<div class="grid2">${kvHtml([
      { label: "\u7528\u6237 ID", value: `#${user.id}`, mono: true },
      { label: "\u6635\u79F0", value: user.name || "\u2014" },
      { label: "\u5C01\u7981\u72B6\u6001", value: user.banned ? "\u5C01\u7981\u4E2D" : "\u6B63\u5E38" }
    ])}</div>`)}`;
    return renderSheet({
      eyebrow: "BAN RECORD",
      title: user.name || `\u7528\u6237 #${user.id}`,
      subtitle: "\u5C01\u7981\u4FE1\u606F\u672A\u516C\u5F00",
      stamp: "PRIVATE",
      stampTone: "muted",
      record: `BAN ${user.id}`,
      body: body2,
      timeZone
    });
  }
  const current = user.ban;
  const hasCurrent = current != null && current !== false && current !== "";
  const history = Array.isArray(user.bans) ? user.bans.slice(0, 6) : [];
  const currentText = current != null ? formatBanValue(current, timeZone) : "";
  const currentHtml = hasCurrent ? typeof current === "object" && !Array.isArray(current) ? kvHtml(Object.entries(current).slice(0, 10).map(([k, v]) => ({ label: k, value: formatBanValue(v, timeZone) }))) : `<div class="notice danger">${escapeHtml(currentText)}</div>` : "";
  const historyHtml = history.length ? history.map((item, i) => `<div class="ticket"><div class="ticket-head"><div class="ticket-title">\u8BB0\u5F55 ${i + 1}</div></div>${typeof item === "object" && item && !Array.isArray(item) ? kvHtml(Object.entries(item).slice(0, 8).map(([k, v]) => ({ label: k, value: formatBanValue(v, timeZone) }))) : `<p class="paragraph">${escapeHtml(formatBanValue(item, timeZone))}</p>`}</div>`).join("") : emptyHtml("\u6682\u65E0\u5386\u53F2\u5C01\u7981\u8BB0\u5F55");
  const body = `
  ${metricsHtml([
    { value: user.banned ? "\u5C01\u7981\u4E2D" : "\u6B63\u5E38", label: "\u5F53\u524D\u72B6\u6001" },
    { value: hasCurrent ? "\u6709" : "\u65E0", label: "\u5F53\u524D\u5C01\u7981\u8BE6\u60C5" },
    { value: String(history.length), label: "\u516C\u5F00\u5386\u53F2\u8BB0\u5F55" },
    { value: `#${user.id}`, label: "\u7528\u6237 ID" }
  ])}
  ${sectionHtml("\u5F53\u524D\u5C01\u7981", currentHtml || emptyHtml("\u6CA1\u6709\u5F53\u524D\u5C01\u7981\u8BB0\u5F55"))}
  ${sectionHtml("\u5386\u53F2\u8BB0\u5F55", historyHtml, history.length ? "\u6700\u591A\u5C55\u793A 6 \u6761" : "")}
  `;
  return renderSheet({
    eyebrow: "BAN RECORD",
    title: user.name || `\u7528\u6237 #${user.id}`,
    subtitle: `\u7528\u6237 #${user.id} \xB7 \u516C\u5F00\u5C01\u7981\u8BB0\u5F55`,
    stamp: user.banned ? "BANNED" : "CLEAR",
    stampTone: user.banned ? "danger" : "ok",
    record: `BAN ${user.id}`,
    body,
    timeZone
  });
}
function searchCard(query, result, timeZone) {
  const users = Array.isArray(result.users) ? result.users : [];
  const vtcs = Array.isArray(result.vtcs) ? result.vtcs : [];
  const userRows = users.slice(0, 12).map((user) => `<div class="list-row"><div class="main"><span class="strong">${escapeHtml(user.name || "\u2014")}</span> <span class="mono muted">#${escapeHtml(user.id)}</span><div class="small muted">${escapeHtml(displayRole(user))}${user.tag ? ` \xB7 ${escapeHtml(user.tag)}` : ""}</div></div><div class="side">\u73A9\u5BB6</div></div>`).join("");
  const vtcRows = vtcs.slice(0, 12).map((vtc) => `<div class="list-row"><div class="main"><span class="strong">${escapeHtml(vtc.name || "\u2014")}</span>${vtc.tag ? ` ${pillHtml(vtc.tag, "muted")}` : ""}<span class="mono muted"> #${escapeHtml(vtc.id)}</span></div><div class="side">${vtc.status === 2 ? "\u5B98\u65B9 VTC" : "VTC \u8F66\u961F"}</div></div>`).join("");
  const body = `<p class="lede">\u5728 TruckverseMP \u6CE8\u518C\u7528\u6237\u4E0E\u516C\u5F00 VTC \u4E2D\u641C\u7D22\u300C${escapeHtml(query)}\u300D\u3002\u5217\u8868\u53EA\u663E\u793A\u524D 12 \u6761\uFF0C\u5B8C\u6574\u7ED3\u679C\u8BF7\u4F7F\u7528\u66F4\u7CBE\u786E\u7684\u5173\u952E\u8BCD\u3002</p>
  ${sectionHtml("\u73A9\u5BB6", userRows || emptyHtml("\u6CA1\u6709\u5339\u914D\u7684\u73A9\u5BB6"), users.length > 12 ? `\u5171 ${users.length} \u4E2A\uFF0C\u663E\u793A\u524D 12 \u4E2A` : `\u5171 ${users.length} \u4E2A`)}
  ${sectionHtml("VTC \u8F66\u961F", vtcRows || emptyHtml("\u6CA1\u6709\u5339\u914D\u7684 VTC"), vtcs.length > 12 ? `\u5171 ${vtcs.length} \u4E2A\uFF0C\u663E\u793A\u524D 12 \u4E2A` : `\u5171 ${vtcs.length} \u4E2A`)}
  <div class="notice">\u67E5\u8BE2\u73A9\u5BB6\uFF1A\u67E5\u8BE2tv \u7528\u6237ID\uFF1B\u67E5\u8BE2\u8F66\u961F\uFF1A\u8F66\u961F\u67E5\u8BE2tv #VTCID\u3002</div>`;
  return renderSheet({
    eyebrow: "SITE SEARCH",
    title: "\u641C\u7D22\u7ED3\u679C",
    subtitle: `\u5173\u952E\u8BCD\u300C${query}\u300D \xB7 \u73A9\u5BB6 ${users.length} \xB7 VTC ${vtcs.length}`,
    stamp: "SEARCH",
    stampTone: "warn",
    record: "SEARCH",
    body,
    timeZone
  });
}
function newsDetailCard(news, chunk, page, pageCount, cover, timeZone) {
  const coverHtml = cover ? `<img class="event-banner" src="${escapeHtml(cover)}" alt="">` : "";
  const body = `${coverHtml}
  <p class="lede">${escapeHtml(news.author?.name || "\u2014")} \xB7 ${escapeHtml(formatDateTime(news.created, timeZone))}</p>
  ${sectionHtml("\u6B63\u6587", `<div class="paragraph">${markdownToSafeHtml(chunk)}</div>`, pageCount > 1 ? `\u7B2C ${page} / ${pageCount} \u9875` : "")}`;
  return renderSheet({
    eyebrow: "PRESS CLIPPING",
    title: news.title || "\u65B0\u95FB",
    subtitle: `\u65B0\u95FB #${news.id}${news.pinned ? " \xB7 \u7F6E\u9876" : ""}`,
    stamp: pageCount > 1 ? `PAGE ${page}/${pageCount}` : "NEWS",
    stampTone: "warn",
    record: `NEWS ${news.id}`,
    body,
    timeZone
  });
}
function kbListCard(items, query, timeZone) {
  const groups = /* @__PURE__ */ new Map();
  for (const item of items) {
    const category = item.category || "\u5176\u4ED6";
    if (!groups.has(category)) groups.set(category, []);
    groups.get(category).push(item);
  }
  const sections = [...groups.entries()].map(([category, entries]) => {
    const rows = entries.map((item) => `<div class="list-row"><div class="main"><span class="mono muted">#${escapeHtml(item.id)}</span> <span class="strong">${escapeHtml(item.title || "\u2014")}</span></div><div class="side">${escapeHtml(formatDate(item.updated, timeZone))}</div></div>`).join("");
    return sectionHtml(category, rows, `${entries.length} \u7BC7`);
  }).join("");
  const body = `<p class="lede">${query ? `\u641C\u7D22\u300C${escapeHtml(query)}\u300D\uFF1A\u5171 ${items.length} \u7BC7\u76F8\u5173\u5E2E\u52A9\u6587\u6863\u3002` : `\u5171 ${items.length} \u7BC7\u516C\u5F00\u5E2E\u52A9\u6587\u6863\u3002`}</p>
  ${sections || emptyHtml("\u6682\u65E0\u77E5\u8BC6\u5E93\u6587\u7AE0")}
  <div class="notice">\u67E5\u770B\u6B63\u6587\uFF1A\u77E5\u8BC6\u5E93\u67E5\u8BE2tv \u6587\u7AE0ID\u3002</div>`;
  return renderSheet({
    eyebrow: "KNOWLEDGE BASE",
    title: "TruckverseMP \u77E5\u8BC6\u5E93",
    subtitle: query ? `\u5173\u952E\u8BCD\u300C${query}\u300D \xB7 \u5339\u914D ${items.length} \u7BC7` : `\u516C\u5F00\u5E2E\u52A9\u6587\u6863 \xB7 \u5171 ${items.length} \u7BC7`,
    stamp: "KB",
    stampTone: "warn",
    record: "KNOWLEDGE BASE",
    body,
    timeZone
  });
}
function kbDetailCard(article, chunk, page, pageCount, timeZone) {
  const body = `<div class="paragraph">${markdownToSafeHtml(chunk)}</div>
  ${sectionHtml("\u6587\u7AE0\u4FE1\u606F", `<div class="muted-box">\u77E5\u8BC6\u5E93 #${article.id} \xB7 ${escapeHtml(article.category || "\u672A\u5206\u7C7B")}${article.updated ? ` \xB7 \u66F4\u65B0\u4E8E ${escapeHtml(formatDateTime(article.updated, timeZone))}` : ""}</div>`, pageCount > 1 ? `\u7B2C ${page} / ${pageCount} \u9875` : "")}`;
  return renderSheet({
    eyebrow: "KNOWLEDGE BASE",
    title: article.title || "\u77E5\u8BC6\u5E93\u6587\u7AE0",
    subtitle: `${article.category || "\u672A\u5206\u7C7B"} \xB7 \u6587\u7AE0 #${article.id}`,
    stamp: pageCount > 1 ? `PAGE ${page}/${pageCount}` : "KB",
    stampTone: "warn",
    record: `KB ${article.id}`,
    body,
    timeZone
  });
}
function vtcMembersCard(vtc, rows, page, pageCount, total, timeZone) {
  const tableRows = rows.map((row) => `<tr><td><span class="strong">${escapeHtml(row.name || "\u2014")}</span> <span class="mono muted">#${escapeHtml(row.id)}</span></td><td>${escapeHtml(row.roleName || "\u2014")}</td><td>${escapeHtml(row.position || "\u2014")}</td><td>${escapeHtml(row.tag || "\u2014")}</td><td class="mono">${escapeHtml(formatDate(row.joined, timeZone))}</td></tr>`).join("");
  const table = rows.length ? `<table><colgroup><col style="width:27%"><col style="width:16%"><col style="width:19%"><col style="width:20%"><col style="width:18%"></colgroup><thead><tr><th>\u6210\u5458</th><th>VTC \u89D2\u8272</th><th>\u804C\u4F4D</th><th>\u6807\u7B7E</th><th>\u52A0\u5165\u65F6\u95F4</th></tr></thead><tbody>${tableRows}</tbody></table>` : emptyHtml("\u8BE5\u8F66\u961F\u6682\u65E0\u516C\u5F00\u6210\u5458");
  const body = `${table}
  ${sectionHtml("\u5206\u9875", `<div class="muted-box">\u7B2C ${page} / ${pageCount} \u9875 \xB7 \u5171 ${total} \u540D\u6210\u5458</div>`)}
  `;
  return renderSheet({
    eyebrow: "VTC ROSTER",
    title: `${vtc.name || "VTC"} \u6210\u5458`,
    subtitle: `VTC #${vtc.id}${vtc.tag ? ` \xB7 ${vtc.tag}` : ""} \xB7 \u5171 ${total} \u4EBA`,
    stamp: `${total} MEMBERS`,
    stampTone: "warn",
    record: `VTC ${vtc.id} ROSTER`,
    body,
    timeZone
  });
}
function eventDetailCard(event, chunk, page, pageCount, banner, timeZone) {
  const pills = [];
  if (event.cancelled) pills.push({ text: "\u5DF2\u53D6\u6D88", tone: "danger" });
  if (event.official) pills.push({ text: "\u5B98\u65B9", tone: "warn" });
  if (event.featured) pills.push({ text: "\u7CBE\u9009", tone: "ok" });
  if (event.kind) pills.push({ text: event.kind, tone: "muted" });
  const depart = event.depart_city || event.depart_place || "\u5F85\u5B9A";
  const arrive = event.arrive_city || event.arrive_place || "\u5F85\u5B9A";
  const times = [];
  if (event.meetup_at) times.push(`\u96C6\u5408 ${formatDateTimeShort(event.meetup_at, timeZone)}`);
  if (event.start_at) times.push(`\u5F00\u59CB ${formatDateTimeShort(event.start_at, timeZone)}`);
  if (event.end_at) times.push(`\u7ED3\u675F ${formatDateTimeShort(event.end_at, timeZone)}`);
  const attendees = Array.isArray(event.attendees) ? event.attendees.slice(0, 12) : [];
  const attendingVtcs = Array.isArray(event.attending_vtcs) ? event.attending_vtcs : [];
  const attendeeHtml = attendees.length ? `<div class="badge-list">${attendees.map((a) => `<span class="badge-chip">${escapeHtml(a.name || "\u2014")}</span>`).join("")}</div>` : emptyHtml("\u6682\u65E0\u516C\u5F00\u62A5\u540D\u540D\u5355");
  const vtcHtml = attendingVtcs.length ? `<div class="badge-list">${attendingVtcs.map((v) => `<span class="badge-chip">${escapeHtml(v.tag ? `[${v.tag}] ` : "")}${escapeHtml(v.name || "\u2014")} \xB7 ${escapeHtml(formatNum(v.n))} \u4EBA</span>`).join("")}</div>` : "";
  const body = `${banner ? `<img class="event-banner" src="${escapeHtml(banner)}" alt="">` : ""}
  <div style="margin-top:4px">${pills.length ? pillsHtml(pills) : ""}</div>
  ${metricsHtml([
    { value: formatNum(event.going), label: "\u5DF2\u62A5\u540D" },
    { value: formatNum(event.maybe), label: "\u53EF\u80FD\u53C2\u52A0" },
    { value: formatNum(event.vtcs), label: "\u53C2\u4E0E VTC" },
    { value: event.distance_km ? formatDistance(event.distance_km) : "\u2014", label: "\u91CC\u7A0B" }
  ])}
  ${sectionHtml("\u8DEF\u7EBF\u4E0E\u65F6\u95F4", `<div class="route"><div class="end">${escapeHtml(depart)}<small>${escapeHtml(event.depart_place || "\u51FA\u53D1\u5730")}</small></div><div class="line"></div><div class="end right">${escapeHtml(arrive)}<small>${escapeHtml(event.arrive_place || "\u5230\u8FBE\u5730")}</small></div></div><div style="margin-top:12px">${kvHtml([
    { label: "\u65F6\u95F4", value: times.join(" \xB7 ") || "\u5F85\u5B9A" },
    { label: "\u7EC4\u7EC7\u8005", value: event.organizer?.name || "\u2014" },
    { label: "\u4E3B\u529E VTC", value: event.vtc ? `${event.vtc.tag ? `[${event.vtc.tag}] ` : ""}${event.vtc.name}` : "\u2014" },
    { label: "\u670D\u52A1\u5668", value: event.server_code || "\u672A\u6307\u5B9A" },
    ...event.voice ? [{ label: "\u8BED\u97F3\u9891\u9053", value: event.voice }] : [],
    ...event.link ? [{ label: "\u76F8\u5173\u94FE\u63A5", value: event.link }] : []
  ])}</div>`)}
  ${sectionHtml("\u6D3B\u52A8\u8BF4\u660E", `<div class="paragraph">${markdownToSafeHtml(chunk)}</div>`, pageCount > 1 ? `\u7B2C ${page} / ${pageCount} \u9875` : "")}
  ${sectionHtml("\u62A5\u540D\u73A9\u5BB6", attendeeHtml, event.going > attendees.length && attendees.length ? `\u4EC5\u663E\u793A\u524D ${attendees.length} \u4EBA` : "")}
  ${attendingVtcs.length ? sectionHtml("\u53C2\u4E0E\u8F66\u961F", vtcHtml) : ""}`;
  return renderSheet({
    eyebrow: "CONVOY NOTICE",
    title: event.title || "\u6D3B\u52A8\u8BE6\u60C5",
    subtitle: `\u6D3B\u52A8 #${event.id}${event.cancelled ? " \xB7 \u5DF2\u53D6\u6D88" : ""}`,
    stamp: event.cancelled ? "CANCELLED" : pageCount > 1 ? `PAGE ${page}/${pageCount}` : "EVENT",
    stampTone: event.cancelled ? "danger" : "warn",
    record: `EVENT ${event.id}`,
    body,
    timeZone
  });
}
function recruitmentDetailCard(item, chunk, page, pageCount, timeZone) {
  const reqs = [];
  if (item.min_age) reqs.push(`\u5E74\u9F84 \u2265 ${item.min_age}`);
  if (item.min_days) reqs.push(`\u6CE8\u518C \u2265 ${item.min_days} \u5929`);
  if (item.no_active_ban) reqs.push("\u5F53\u524D\u65E0\u5C01\u7981");
  if (item.max_recent_bans != null && item.max_recent_bans >= 0) reqs.push(`\u8FD1\u671F\u5C01\u7981 \u2264 ${item.max_recent_bans}`);
  const body = `${sectionHtml("\u5C97\u4F4D\u4FE1\u606F", `<div class="grid2">${kvHtml([
    { label: "\u62DB\u52DF\u5C97\u4F4D", value: item.title || "\u2014" },
    { label: "\u804C\u4F4D", value: item.position?.name || "\u2014" },
    { label: "\u72B6\u6001", value: item.open ? "\u5F00\u653E\u62DB\u52DF" : "\u5DF2\u5173\u95ED" },
    { label: "\u540D\u989D", value: item.slots ? String(item.slots) : "\u4E0D\u9650" },
    { label: "\u622A\u6B62\u65F6\u95F4", value: item.closes_at ? formatDateTime(item.closes_at, timeZone) : "\u65E0\u622A\u6B62" },
    { label: "\u7533\u8BF7\u4EBA\u6570", value: formatNum(item.applicants) },
    { label: "\u57FA\u672C\u8981\u6C42", value: reqs.join(" \xB7 ") || "\u672A\u5217\u51FA" },
    { label: "\u90E8\u95E8", value: item.department_key || "\u2014" }
  ])}</div>`)}
  ${sectionHtml("\u62DB\u52DF\u8BF4\u660E", `<div class="paragraph">${markdownToSafeHtml(chunk)}</div>`, pageCount > 1 ? `\u7B2C ${page} / ${pageCount} \u9875` : "")}
  <div class="notice">\u7533\u8BF7\u8BF7\u524D\u5F80 TruckverseMP \u5B98\u65B9\u7F51\u7AD9\u3002</div>`;
  return renderSheet({
    eyebrow: "JOIN THE TEAM",
    title: item.title || "\u62DB\u52DF\u8BE6\u60C5",
    subtitle: `\u62DB\u52DF\u5C97\u4F4D #${item.id}${item.position?.name ? ` \xB7 ${item.position.name}` : ""}`,
    stamp: item.open ? "OPEN" : "CLOSED",
    stampTone: item.open ? "ok" : "muted",
    record: `RECRUIT ${item.id}`,
    body,
    timeZone
  });
}
function historyChartSvg(points, width = 820, height = 220) {
  if (!points.length) return "";
  const pad = { left: 42, right: 16, top: 14, bottom: 26 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const maxValue = Math.max(1, ...points.map((p) => Number(p.online) || 0));
  const maxY = maxValue * 1.1;
  const x = (i) => pad.left + (points.length === 1 ? innerW / 2 : i * innerW / (points.length - 1));
  const y = (v) => pad.top + innerH - v / maxY * innerH;
  const coords = points.map((p, i) => [x(i), y(Number(p.online) || 0)]);
  const line = coords.map(([px, py], i) => `${i === 0 ? "M" : "L"}${px.toFixed(1)} ${py.toFixed(1)}`).join(" ");
  const area = `${line} L${coords[coords.length - 1][0].toFixed(1)} ${(pad.top + innerH).toFixed(1)} L${coords[0][0].toFixed(1)} ${(pad.top + innerH).toFixed(1)} Z`;
  const grid = [0, 0.5, 1].map((ratio) => {
    const gy = (pad.top + innerH * (1 - ratio)).toFixed(1);
    return `<line x1="${pad.left}" y1="${gy}" x2="${width - pad.right}" y2="${gy}" stroke="#252B30" stroke-opacity=".2" stroke-width="1"/><text x="${pad.left - 8}" y="${(+gy + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#6B6559">${escapeHtml(formatNum(Math.round(maxY * ratio)))}</text>`;
  }).join("");
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="\u5728\u7EBF\u4EBA\u6570\u5386\u53F2\u66F2\u7EBF">${grid}<path d="${area}" fill="#B85C1E" fill-opacity=".12"/><path d="${line}" fill="none" stroke="#B85C1E" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>${coords.length ? `<circle cx="${coords[coords.length - 1][0].toFixed(1)}" cy="${coords[coords.length - 1][1].toFixed(1)}" r="4" fill="#252B30"/>` : ""}</svg>`;
}
function serverHistoryCard(server, code, rawPoints, hours, timeZone) {
  const sorted = [...rawPoints].filter((p) => Number.isFinite(Number(p.t)) && Number.isFinite(Number(p.online))).sort((a, b) => Number(a.t) - Number(b.t));
  if (!sorted.length) {
    return renderSheet({
      eyebrow: "POPULATION HISTORY",
      title: `\u670D\u52A1\u5668\u5386\u53F2 \xB7 ${code}`,
      subtitle: `\u6700\u8FD1 ${hours} \u5C0F\u65F6 \xB7 \u6682\u65E0\u91C7\u6837\u6570\u636E`,
      stamp: "NO DATA",
      stampTone: "muted",
      body: emptyHtml("\u8BE5\u670D\u52A1\u5668\u5728\u6240\u9009\u65F6\u95F4\u6BB5\u5185\u6CA1\u6709\u5386\u53F2\u6570\u636E"),
      timeZone
    });
  }
  const step = Math.max(1, Math.floor(sorted.length / 160));
  const sampled = sorted.filter((_, i) => i % step === 0 || i === sorted.length - 1);
  const values = sorted.map((p) => Number(p.online) || 0);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const latest = values[values.length - 1];
  const name2 = server?.name || code;
  const body = `
  <div class="history-chart">${historyChartSvg(sampled)}</div>
  ${metricsHtml([
    { value: formatNum(latest), label: "\u6700\u65B0\u5728\u7EBF" },
    { value: formatNum(max), label: "\u5CF0\u503C" },
    { value: formatNum(min), label: "\u6700\u4F4E" },
    { value: avg.toFixed(1), label: "\u5E73\u5747\u5728\u7EBF" }
  ])}
  ${sectionHtml("\u91C7\u6837\u4FE1\u606F", `<div class="grid2">${kvHtml([
    { label: "\u670D\u52A1\u5668", value: name2 },
    { label: "\u4EE3\u7801", value: code },
    { label: "\u65F6\u95F4\u8303\u56F4", value: `\u6700\u8FD1 ${hours} \u5C0F\u65F6` },
    { label: "\u91C7\u6837\u70B9", value: formatNum(sorted.length) },
    { label: "\u8D77\u59CB\u65F6\u95F4", value: formatDateTime(sorted[0].t, timeZone) },
    { label: "\u7ED3\u675F\u65F6\u95F4", value: formatDateTime(sorted[sorted.length - 1].t, timeZone) }
  ])}</div>`)}
  `;
  return renderSheet({
    eyebrow: "POPULATION HISTORY",
    title: `\u670D\u52A1\u5668\u4EBA\u6570\u5386\u53F2 \xB7 ${name2}`,
    subtitle: `\u6700\u8FD1 ${hours} \u5C0F\u65F6 \xB7 ${sorted.length} \u4E2A\u91C7\u6837\u70B9`,
    stamp: `PEAK ${max}`,
    stampTone: "warn",
    record: `HISTORY ${code}`,
    body,
    timeZone
  });
}
function trackPolyline(segment) {
  return segment.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
}
function footprintCard(view, timeZone) {
  const mapView = view.map;
  const mapHtml = mapView && mapView.tiles?.length ? `<div class="map-panel">
      ${mapView.tiles.map((tile) => `<img class="map-tile" src="${escapeHtml(tile.src)}" style="left:${tile.left.toFixed(1)}px;top:${tile.top.toFixed(1)}px;width:${tile.size}px;height:${tile.size}px" alt="">`).join("")}
      <svg class="track-svg" width="${mapView.width}" height="${mapView.height}" viewBox="0 0 ${mapView.width} ${mapView.height}" role="img" aria-label="\u884C\u9A76\u8F68\u8FF9">
        ${mapView.segments.filter((segment) => segment.length > 1).map((segment) => `<polyline points="${trackPolyline(segment)}" fill="none" stroke="#0E7490" stroke-opacity=".38" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${trackPolyline(segment)}" fill="none" stroke="#22D3EE" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`).join("")}
        ${(() => {
    const nonEmpty = mapView.segments.filter((segment) => segment.length);
    if (!nonEmpty.length) return "";
    const start = nonEmpty[0][0];
    const endSegment = nonEmpty[nonEmpty.length - 1];
    const end = endSegment[endSegment.length - 1];
    return `<circle cx="${start.x.toFixed(1)}" cy="${start.y.toFixed(1)}" r="5" fill="#22C55E" stroke="#F5EFE3" stroke-width="2"/><circle cx="${end.x.toFixed(1)}" cy="${end.y.toFixed(1)}" r="5" fill="#F59E0B" stroke="#F5EFE3" stroke-width="2"/>`;
  })()}
      </svg>
      <div class="map-overlay">FOOTPRINT \xB7 ZOOM ${escapeHtml(mapView.zoom)}</div>
    </div>` : view.mapUnavailable ? `<div class="notice">\u5730\u56FE\u6682\u4E0D\u53EF\u7528\uFF0C\u4EC5\u663E\u793A\u8DB3\u8FF9\u7EDF\u8BA1\u3002</div>` : "";
  const totalText = view.totalKm != null && Number.isFinite(Number(view.totalKm)) ? formatDistance(view.totalKm) : "\u2014";
  const avatarHtml = view.avatar ? `<img class="avatar" src="${escapeHtml(view.avatar)}" alt="">` : `<div class="avatar ph">${escapeHtml((view.name || "?").slice(0, 1))}</div>`;
  const body = `
  <div class="profile-head">${avatarHtml}<div style="min-width:0"><div class="profile-name">${escapeHtml(view.name || `\u7528\u6237 #${view.id}`)}</div><div class="profile-sub">\u7528\u6237 ID #${escapeHtml(view.id)} \xB7 ${escapeHtml(view.rangeLabel)}\u8DB3\u8FF9</div></div></div>
  ${mapHtml}
  ${metricsHtml([
    { value: formatMeters(view.mileageMeters), label: `${view.rangeLabel}\u91CC\u7A0B` },
    { value: totalText, label: "\u7D2F\u8BA1\u603B\u91CC\u7A0B" },
    { value: formatNum(view.validCount), label: "\u6709\u6548\u8F68\u8FF9\u70B9" },
    { value: String(view.servers.length || "\u2014"), label: "\u670D\u52A1\u5668\u6570" }
  ])}
  ${sectionHtml("\u8F68\u8FF9\u4FE1\u606F", `<div class="grid2">${kvHtml([
    { label: "\u65F6\u95F4\u8303\u56F4", value: `${formatDateTime(view.firstTime, timeZone)} \u2192 ${formatDateTime(view.lastTime, timeZone)}` },
    { label: "\u670D\u52A1\u5668", value: view.servers.join(" \xB7 ") || "\u2014" },
    { label: "\u533A\u95F4\u91CC\u7A0B", value: formatMeters(view.mileageMeters) },
    { label: "\u7D2F\u8BA1\u91CC\u7A0B", value: totalText }
  ])}</div>`)}
  `;
  return renderSheet({
    eyebrow: "DRIVER LOG",
    title: `${view.rangeLabel}\u8DB3\u8FF9 \xB7 ${view.name || `\u7528\u6237 #${view.id}`}`,
    subtitle: `TruckverseMP \u884C\u9A76\u8F68\u8FF9 \xB7 \u7528\u6237 #${view.id}`,
    stamp: `${view.rangeLabel.toUpperCase()} LOG`,
    stampTone: "warn",
    record: `TRACK ${view.id}`,
    body,
    timeZone
  });
}
function mileageRankingCard(opts, timeZone) {
  const typeText = opts.rankingType === 2 ? "\u4ECA\u65E5" : "\u603B\u91CC\u7A0B";
  const list = Array.isArray(opts.items) ? opts.items : [];
  const target = opts.target;
  const targetInList = !!target && list.some((item) => String(item.accountId) === String(target.accountId) && Number(item.ranking) === Number(target.ranking));
  const rows = list.slice(0, 10).map((item, index) => {
    const isTarget = !!target && String(item.accountId) === String(target.accountId) && Number(item.ranking) === Number(target.ranking);
    return `<tr style="${isTarget ? "background:rgba(184,92,30,.10)" : ""}"><td class="rank${index < 3 ? " top" : ""}">#${escapeHtml(item.ranking)}</td><td><span class="strong">${escapeHtml(item.playerName || "\u2014")}</span>${isTarget ? ' <span class="pill warn">\u6211</span>' : ""}<div class="small muted">\u8D26\u53F7 #${escapeHtml(item.accountId)}</div></td><td>${escapeHtml(item.serverCode || "\u2014")}</td><td class="mono">${escapeHtml(formatMeters(item.distance))}</td></tr>`;
  }).join("");
  const targetHtml = target ? `<div class="notice ${targetInList ? "ok" : ""}">${escapeHtml(opts.targetLabel || "\u4F60\u7684\u6392\u540D")}\uFF1A\u7B2C ${escapeHtml(target.ranking)} \u540D \xB7 ${escapeHtml(formatMeters(target.distance))}${targetInList ? "" : "\uFF08\u672A\u51FA\u73B0\u5728\u5F53\u524D\u5C55\u793A\u8303\u56F4\uFF09"}</div>` : "";
  const body = `
  ${metricsHtml([
    { value: String(target?.ranking ?? "\u2014"), label: "\u6211\u7684\u540D\u6B21" },
    { value: target ? formatMeters(target.distance) : "\u2014", label: "\u6211\u7684\u91CC\u7A0B" },
    { value: list.length ? formatMeters(list[0].distance) : "\u2014", label: "\u699C\u9996\u91CC\u7A0B" },
    { value: formatNum(list.length), label: "\u699C\u5355\u4EBA\u6570" }
  ])}
  ${sectionHtml(`${typeText}\u91CC\u7A0B\u699C`, `<table><colgroup><col style="width:14%"><col style="width:42%"><col style="width:14%"><col style="width:30%"></colgroup><thead><tr><th>\u540D\u6B21</th><th>\u73A9\u5BB6</th><th>\u670D\u52A1\u5668</th><th>\u91CC\u7A0B</th></tr></thead><tbody>${rows || `<tr><td colspan="4"><div class="empty">\u6682\u65E0\u6570\u636E</div></td></tr>`}</tbody></table>`, "\u524D 10 \u540D")}
  ${targetHtml}
  <div class="notice">\u6570\u636E\u6765\u6E90\uFF1ATruckverseMP \u91CC\u7A0B\u7EDF\u8BA1\u63A5\u53E3\u3002</div>
  `;
  return renderSheet({
    eyebrow: "MILEAGE BOARD",
    title: `${typeText}\u91CC\u7A0B\u6392\u884C`,
    subtitle: `TruckverseMP \u73A9\u5BB6\u91CC\u7A0B\u699C \xB7 \u7B2C ${opts.page || 1} / ${opts.pageCount || 1} \u9875`,
    stamp: opts.rankingType === 2 ? "TODAY" : "ALL TIME",
    stampTone: "warn",
    record: `MILEAGE ${opts.rankingType}`,
    body,
    timeZone
  });
}

// src/render/deliver.ts
var import_koishi2 = require("koishi");
var import_node_crypto = require("node:crypto");
var QQ_PLATFORMS = ["qq", "qqguild"];
var MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
var MAX_BUTTON_ROWS = 5;
var BUTTONS_PER_ROW = 2;
var MSG_TIMEOUT = 5 * 60 * 1e3 - 2e3;
var renderQueue = Promise.resolve();
function enqueue(task) {
  const run = renderQueue.then(task, task);
  renderQueue = run.then(() => void 0, () => void 0);
  return run;
}
function isQQOfficial(session) {
  const platform = String(session?.platform || "");
  if (QQ_PLATFORMS.includes(platform)) return true;
  const botPlatform = String(session?.bot?.platform || "");
  return QQ_PLATFORMS.includes(botPlatform);
}
function getPuppeteer(ctx) {
  try {
    const svc = typeof ctx.get === "function" ? ctx.get("puppeteer") : null;
    if (svc) return svc;
  } catch {
  }
  return ctx.puppeteer;
}
async function renderCard(ctx, html) {
  const puppeteer = getPuppeteer(ctx);
  if (!puppeteer || typeof puppeteer.page !== "function") return null;
  return enqueue(async () => {
    let page;
    try {
      page = await puppeteer.page();
      await page.setViewport({ width: 960, height: 900, deviceScaleFactor: 1.5 });
      await page.setContent(html, { waitUntil: "domcontentloaded", timeout: 15e3 });
      await page.waitForFunction(
        () => Array.from(document.images || []).every((img) => img.complete),
        { timeout: 5e3 }
      ).catch(() => void 0);
      await page.evaluate(() => document.fonts?.ready).catch(() => void 0);
      const container = typeof page.$ === "function" ? await page.$(".page") : null;
      const box = container && typeof container.boundingBox === "function" ? await container.boundingBox() : null;
      let buffer;
      let size;
      if (box && container) {
        size = { width: Math.max(1, Math.ceil(box.width)), height: Math.max(1, Math.ceil(box.height)) };
        if (size.height > 800) {
          await page.setViewport({ width: 960, height: size.height, deviceScaleFactor: 1.5 });
        }
        buffer = Buffer.from(await container.screenshot({ type: "jpeg", quality: 92 }));
      } else {
        size = await page.evaluate(() => ({
          width: Math.max(1, document.documentElement.scrollWidth),
          height: Math.max(1, document.documentElement.scrollHeight)
        }));
        buffer = Buffer.from(await page.screenshot({
          type: "jpeg",
          quality: 92,
          fullPage: true,
          captureBeyondViewport: true
        }));
      }
      if (!buffer.length) return null;
      return { buffer, width: size.width, height: size.height };
    } finally {
      try {
        await page?.close();
      } catch {
      }
    }
  });
}
function markdownBlock(text) {
  return (0, import_koishi2.h)("qq:markdown", {}, [import_koishi2.h.text(text)]);
}
function buildButtonGroup(rows) {
  const buttons = (rows || []).flat().filter((b) => b && b.label && (b.command || b.href)).slice(0, 5);
  if (!buttons.length) return null;
  const children = [];
  for (const b of buttons) {
    if (b.href) {
      if (!/^https?:\/\//i.test(b.href)) continue;
      children.push((0, import_koishi2.h)("button", {
        type: "link",
        href: b.href,
        class: b.primary ? "primary" : ""
      }, b.label));
    } else {
      children.push((0, import_koishi2.h)("button", {
        type: "input",
        text: b.command,
        class: b.primary ? "primary" : ""
      }, b.label));
    }
  }
  if (!children.length) return null;
  return (0, import_koishi2.h)("button-group", {}, children);
}
function validButton(b) {
  if (!b || !b.label) return false;
  if (b.href) return /^https?:\/\//i.test(b.href);
  return !!b.command;
}
function chunkButtonRows(rows) {
  const out = [];
  for (const row of rows || []) {
    const valid = (row || []).filter(validButton);
    for (let i = 0; i < valid.length && out.length < MAX_BUTTON_ROWS; i += BUTTONS_PER_ROW) {
      out.push(valid.slice(i, i + BUTTONS_PER_ROW));
    }
    if (out.length >= MAX_BUTTON_ROWS) break;
  }
  return out;
}
function nativeButton(button) {
  const isLink = !!button.href;
  return {
    render_data: {
      label: String(button.label),
      visited_label: String(button.label),
      style: button.primary ? 1 : 0
    },
    action: {
      type: isLink ? 0 : 2,
      permission: { type: 2 },
      data: String(isLink ? button.href : button.command || "")
    }
  };
}
function buildQQKeyboard(rows) {
  const chunked = chunkButtonRows(rows);
  const keyboardRows = chunked.map((row) => ({ buttons: row.map(nativeButton) })).filter((row) => row.buttons.length);
  return keyboardRows.length ? { content: { rows: keyboardRows } } : null;
}
async function sendQQMarkdown(session, markdown, rows) {
  const bot = session.bot;
  const internal = bot?.internal;
  if (!internal) return false;
  const data = {
    msg_type: 2,
    markdown: { content: markdown || " " }
  };
  const keyboard = buildQQKeyboard(rows);
  if (keyboard) data.keyboard = keyboard;
  const now = Date.now();
  if (session.messageId && session.timestamp && now - Number(session.timestamp) < MSG_TIMEOUT) {
    ;
    session.seq = (Number(session.seq) || 0) + 1;
    data.msg_id = session.messageId;
    data.msg_seq = session.seq;
  } else if (session.qq?.id && session.timestamp && now - Number(session.timestamp) < MSG_TIMEOUT) {
    data.event_id = session.qq.id;
  }
  try {
    if (session.isDirect) {
      if (typeof internal.sendPrivateMessage !== "function") return false;
      await internal.sendPrivateMessage(session.channelId, data);
    } else {
      if (typeof internal.sendMessage !== "function") return false;
      await internal.sendMessage(session.channelId, data);
    }
    return true;
  } catch {
    return false;
  }
}
async function uploadQQImage(session, card) {
  const bot = session.bot;
  const http = bot?.http;
  if (!http || typeof http.post !== "function" || typeof http.put !== "function") return null;
  if (card.buffer.length > MAX_UPLOAD_BYTES) return null;
  const base = String(bot?.config?.endpoint || "https://api.bot.qq.com/").replace(/\/+$/, "");
  const md5 = (0, import_node_crypto.createHash)("md5").update(card.buffer).digest("hex");
  const sha1 = (0, import_node_crypto.createHash)("sha1").update(card.buffer).digest("hex");
  const contentType = "image/jpeg";
  const fileName = `tvmp_${Date.now()}.jpg`;
  try {
    const prepared = await http.post(`${base}/v2/media-images/prepare`, {
      file_name: fileName,
      file_size: card.buffer.length,
      content_type: contentType,
      md5,
      sha1
    }, { timeout: 12e3 });
    const uploadId = prepared?.upload_id;
    const presignedUrl = prepared?.presigned_url;
    if (!uploadId || !presignedUrl) return null;
    await http.put(presignedUrl, card.buffer, {
      headers: { "Content-Type": contentType },
      timeout: 15e3
    });
    const completed = await http.post(`${base}/v2/media-images/complete`, {
      upload_id: uploadId,
      md5
    }, { timeout: 12e3 });
    const url = String(completed?.url || "");
    if (!url) return null;
    if (!/^(https?:\/\/|qqbot-media:\/\/)/i.test(url)) return null;
    return url;
  } catch {
    return null;
  }
}
async function qqText(session, config, opts) {
  if (config.qqOfficial?.markdown) {
    const markdown = toQQMarkdown(opts.text);
    const rows = config.qqOfficial?.buttons ? opts.buttons : void 0;
    if (await sendQQMarkdown(session, markdown, rows)) return void 0;
    const fragment = [markdownBlock(markdown)];
    if (config.qqOfficial?.buttons) {
      const group = buildButtonGroup(opts.buttons);
      if (group) fragment.push(group);
    }
    return fragment;
  }
  return opts.text;
}
async function qqImage(session, config, opts, card) {
  const markdown = !!config.qqOfficial?.markdown;
  const buttonsOn = markdown && !!config.qqOfficial?.buttons;
  const caption = opts.caption ? escapeMarkdown(opts.caption) : "";
  if (markdown && config.qqOfficial?.inlineImage) {
    const url = await uploadQQImage(session, card);
    if (url) {
      const lines = [];
      if (caption) lines.push(caption);
      lines.push(`![TruckverseMP \u5361\u7247 #${Math.round(card.width)}px #${Math.round(card.height)}px](${url})`);
      const markdown2 = lines.join("\n");
      const rows = buttonsOn ? opts.buttons : void 0;
      if (await sendQQMarkdown(session, markdown2, rows)) return void 0;
      const fragment2 = [markdownBlock(markdown2)];
      if (buttonsOn) {
        const group = buildButtonGroup(opts.buttons);
        if (group) fragment2.push(group);
      }
      return fragment2;
    }
  }
  if (!markdown) return import_koishi2.h.image(card.buffer, "image/jpeg");
  const fragment = [import_koishi2.h.image(card.buffer, "image/jpeg")];
  if (caption || buttonsOn) {
    const group = buttonsOn ? buildButtonGroup(opts.buttons) : null;
    if (caption) fragment.push(markdownBlock(caption));
    if (group) fragment.push(group);
  }
  return fragment;
}
async function deliver(ctx, config, session, opts) {
  const logger = ctx.logger?.("tvmp");
  const forcedText = !!opts.options?.text;
  const forcedImage = !!opts.options?.image && !forcedText;
  const configured = config.output?.[opts.kind] || "text";
  const mode2 = opts.imageOnly ? "image" : forcedText ? "text" : forcedImage ? "image" : configured;
  if (mode2 === "image" && opts.image) {
    try {
      const html = await opts.image();
      if (html) {
        const card = await renderCard(ctx, html);
        if (card) {
          if (isQQOfficial(session)) {
            return await qqImage(session, config, opts, card);
          }
          return import_koishi2.h.image(card.buffer, "image/jpeg");
        }
        logger?.debug("\u672A\u627E\u5230\u53EF\u7528\u7684 puppeteer \u9875\u9762\uFF0C\u56FE\u7247\u6A21\u5F0F\u56DE\u9000\u6587\u5B57");
      }
    } catch (error) {
      logger?.warn("\u56FE\u7247\u6E32\u67D3\u5931\u8D25\uFF0C\u56DE\u9000\u6587\u5B57\uFF1A%s", error?.message || error);
    }
  }
  if (opts.imageOnly) {
    logger?.warn("\u56FE\u7247\u4E13\u5C5E\u6307\u4EE4\u6E32\u67D3\u5931\u8D25\uFF1A%s", opts.kind);
    return false;
  }
  if (isQQOfficial(session)) {
    return await qqText(session, config, opts);
  }
  return opts.text;
}

// src/util/bindingPicker.ts
var BINDING_PICK_MAX = 5;
var BINDING_PICK_TIMEOUT = 6e4;
var pending = /* @__PURE__ */ new Map();
async function safeSend(session, content) {
  try {
    if (typeof session.send === "function") await session.send(content);
  } catch {
  }
}
function keyOf(session) {
  return `${session.platform || ""}:${session.channelId || "private"}:${session.userId || ""}`;
}
function isAllBindingArg(value) {
  return /^(all|全部)$/i.test(String(value == null ? "" : value).trim());
}
function parseBindingIndexes(text) {
  const s = String(text == null ? "" : text).trim();
  if (!/^\d{1,6}(?:\s*[,，、 ]\s*\d{1,6})*$/.test(s)) return [];
  const nums = [...s.matchAll(/\d{1,6}/g)].map((m) => parseInt(m[0], 10));
  return [...new Set(nums)];
}
function registerBindingPicker(ctx) {
  ctx.middleware(async (session, next) => {
    const key = keyOf(session);
    const record = pending.get(key);
    if (!record) return next();
    const content = String(session.content || "").trim();
    if (/^(取消|cancel)$/i.test(content)) {
      record.finish(null);
      await safeSend(session, "\u5DF2\u53D6\u6D88\u9009\u62E9\u3002");
      return;
    }
    if (isAllBindingArg(content)) {
      const ids = record.bindings.slice(0, record.max).map((row) => Number(row.tvUserId));
      if (record.bindings.length > record.max) {
        await safeSend(session, `\u5171 ${record.bindings.length} \u4E2A\u7ED1\u5B9A\uFF0C\u672C\u6B21\u67E5\u8BE2\u524D ${ids.length} \u4E2A\u3002`);
      }
      record.finish(ids);
      return;
    }
    const indexes = parseBindingIndexes(content);
    if (indexes.length) {
      const valid = indexes.filter((index) => index >= 1 && index <= record.bindings.length).slice(0, record.max);
      const ids = [...new Set(valid.map((index) => Number(record.bindings[index - 1].tvUserId)))];
      if (!ids.length) {
        record.finish(null);
        await safeSend(session, "\u6CA1\u6709\u6709\u6548\u7684\u5E8F\u53F7\uFF0C\u5DF2\u53D6\u6D88\u9009\u62E9\u3002");
        return;
      }
      if (new Set(indexes.filter((index) => index >= 1 && index <= record.bindings.length)).size > record.max) {
        await safeSend(session, `\u4E00\u6B21\u6700\u591A\u67E5\u8BE2 ${record.max} \u4E2A\u7ED1\u5B9A\uFF0C\u5DF2\u53D6\u524D ${ids.length} \u4E2A\u3002`);
      }
      record.finish(ids);
      return;
    }
    record.finish(null);
    return next();
  }, true);
}
async function pickBindings(session, bindings, opts = {}) {
  const list = Array.isArray(bindings) ? bindings : [];
  if (!list.length) return [];
  if (list.length === 1) return [Number(list[0].tvUserId)];
  const max = Math.max(1, Math.min(BINDING_PICK_MAX, Math.floor(Number(opts.max) || BINDING_PICK_MAX)));
  const key = keyOf(session);
  const old = pending.get(key);
  if (old) old.finish(null);
  const lines = list.map((row, i) => {
    const star = isDefaultBinding(row) ? "\u2605 " : "   ";
    return `${star}${i + 1}. ${row.tvUserName || "\u672A\u77E5"} (#${row.tvUserId})`;
  });
  const title = opts.ownerName ? `@${opts.ownerName} \u7ED1\u5B9A\u4E86\u591A\u4E2A\u7F16\u53F7\uFF1A` : `\u4F60\u7ED1\u5B9A\u4E86\u591A\u4E2A\u7F16\u53F7\uFF1A`;
  await safeSend(session, [
    title,
    ...lines,
    `\u8BF7\u56DE\u590D\u5E8F\u53F7\u9009\u62E9\uFF08\u6700\u591A ${max} \u4E2A\uFF0C\u591A\u9009\u7528\u9017\u53F7\u5206\u9694\uFF0C\u5982 1,3\uFF09\uFF0C\u6216\u56DE\u590D all \u67E5\u8BE2\u5168\u90E8\u3002`,
    "\u56DE\u590D\u300C\u53D6\u6D88\u300D\u653E\u5F03\uFF0C60 \u79D2\u5185\u6709\u6548\u3002"
  ].join("\n"));
  return await new Promise((resolve) => {
    const record = {
      key,
      bindings: list,
      max,
      timer: void 0,
      finish(ids) {
        clearTimeout(record.timer);
        if (pending.get(key) === record) pending.delete(key);
        resolve(ids);
      }
    };
    record.timer = setTimeout(() => {
      if (pending.get(key) !== record) return;
      pending.delete(key);
      resolve(null);
      safeSend(session, "\u9009\u62E9\u8D85\u65F6\uFF0C\u5DF2\u53D6\u6D88\u3002");
    }, BINDING_PICK_TIMEOUT);
    pending.set(key, record);
  });
}

// src/commands/helpers.ts
var USAGE = {
  id: "\u8BF7\u63D0\u4F9B\u6709\u6548\u7684\u7528\u6237 ID\uFF08\u6B63\u6574\u6570\uFF09\uFF0C\u4F8B\u5982\uFF1A\u67E5\u8BE2tv 21\u3002",
  db: "\u5F53\u524D\u672A\u542F\u7528\u6570\u636E\u5E93\u670D\u52A1\uFF0C\u65E0\u6CD5\u4F7F\u7528\u7ED1\u5B9A\u529F\u80FD\u3002\u8BF7\u76F4\u63A5\u5E26\u4E0A\u7528\u6237 ID \u67E5\u8BE2\u3002",
  noBinding: "\u4F60\u8FD8\u6CA1\u6709\u7ED1\u5B9A TruckverseMP \u7528\u6237\u3002\u8BF7\u5148\u53D1\u9001\u300C\u7ED1\u5B9Atv \u7528\u6237ID\u300D\uFF0C\u6216\u5728\u6307\u4EE4\u540E\u5E26\u4E0A\u7528\u6237 ID\u3002"
};
async function resolveTarget(ctx, session, raw, options = {}) {
  if (raw != null && String(raw).trim() !== "") {
    const id = normalizeId(raw);
    return id ? { id } : { error: USAGE.id };
  }
  if (options.allowBinding === false) return { error: USAGE.id };
  const binding = await getBinding(ctx, session);
  if (binding?.tvUserId) return { id: Number(binding.tvUserId) };
  return { error: USAGE.noBinding };
}
function parseAtArgument(text) {
  const match = /<at\s+([^>]*)>/i.exec(text);
  if (!match) return null;
  const attrs = match[1];
  const idMatch = /\bid\s*=\s*["']?([^"'\s>]+)/i.exec(attrs);
  if (!idMatch || !idMatch[1]) return { id: "", name: "" };
  const nameMatch = /\bname\s*=\s*["']([^"']*)["']/i.exec(attrs);
  return { id: idMatch[1], name: nameMatch?.[1] || "" };
}
function bindingIds(rows) {
  return rows.slice(0, BINDING_PICK_MAX).map((row) => Number(row.tvUserId));
}
async function safeSend2(session, content) {
  try {
    if (typeof session.send === "function") await session.send(content);
  } catch {
  }
}
async function resolveTargets(ctx, session, raw, options = {}) {
  const text = raw == null ? "" : String(raw).trim();
  if (text) {
    if (isAllBindingArg(text)) {
      const rows2 = await listBindings(ctx, session);
      if (!rows2.length) return { error: USAGE.noBinding };
      if (rows2.length > BINDING_PICK_MAX) {
        await safeSend2(session, `\u5171 ${rows2.length} \u4E2A\u7ED1\u5B9A\uFF0C\u672C\u6B21\u67E5\u8BE2\u524D ${BINDING_PICK_MAX} \u4E2A\u3002`);
      }
      return { ids: bindingIds(rows2) };
    }
    const at = parseAtArgument(text);
    if (at) {
      if (!at.id) return { error: "\u65E0\u6CD5\u8BC6\u522B @ \u7684\u7528\u6237\uFF0C\u8BF7\u6539\u7528\u7528\u6237 ID \u67E5\u8BE2\u3002" };
      const rows2 = await listBindingsByUser(ctx, String(session.platform || ""), at.id);
      if (!rows2.length) return { error: "\u8BE5\u7528\u6237\u8FD8\u6CA1\u6709\u7ED1\u5B9A TruckverseMP \u7528\u6237\uFF0C\u65E0\u6CD5\u901A\u8FC7 @ \u67E5\u8BE2\u3002" };
      const picked2 = await pickBindings(session, rows2, { ownerName: at.name || void 0 });
      if (picked2 === null) return { pending: true };
      return { ids: picked2 };
    }
    const id = normalizeId(text);
    return id ? { ids: [id] } : { error: USAGE.id };
  }
  if (options.allowBinding === false) return { error: USAGE.id };
  const rows = await listBindings(ctx, session);
  if (!rows.length) return { error: USAGE.noBinding };
  const picked = await pickBindings(session, rows);
  if (picked === null) return { pending: true };
  return { ids: picked };
}
async function deliverTargets(session, ids, run) {
  if (ids.length === 1) return await run(ids[0]);
  const results = [];
  const send = async (content) => {
    if (typeof session.send !== "function") return false;
    try {
      await session.send(content);
      return true;
    } catch {
      return false;
    }
  };
  const canSend = typeof session.send === "function";
  for (const id of ids) {
    try {
      const result = await run(id);
      if (result == null) continue;
      results.push(result);
      if (canSend) await send(result);
    } catch (error) {
      const text = `\u67E5\u8BE2 #${id} \u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002`;
      if (canSend) await send(text);
      else results.push(text);
    }
  }
  return canSend ? void 0 : results;
}
async function resolveMentionTarget(ctx, session, raw) {
  if (raw == null || String(raw).trim() === "") {
    const binding = await getBinding(ctx, session);
    return binding?.tvUserId ? { id: Number(binding.tvUserId) } : {};
  }
  const text = String(raw).trim();
  const at = /<at\s+([^>]*)>/i.exec(text);
  if (at) {
    const attrs = at[1];
    const idMatch = /\bid\s*=\s*["']?([^"'\s>]+)/i.exec(attrs);
    const nameMatch = /\bname\s*=\s*["']([^"']*)["']/i.exec(attrs);
    if (!idMatch || !idMatch[1]) return { error: "\u65E0\u6CD5\u8BC6\u522B @ \u7684\u7528\u6237\uFF0C\u8BF7\u6539\u7528\u7528\u6237 ID \u67E5\u8BE2\u3002" };
    const userId = idMatch[1];
    const binding = await getBindingByUser(ctx, String(session.platform || ""), userId);
    if (!binding) return { error: "\u8BE5\u7528\u6237\u8FD8\u6CA1\u6709\u7ED1\u5B9A TruckverseMP \u7528\u6237\uFF0C\u65E0\u6CD5\u901A\u8FC7 @ \u67E5\u8BE2\u3002" };
    return { id: Number(binding.tvUserId), atName: nameMatch?.[1] || "" };
  }
  const id = normalizeId(text);
  if (!id) return { error: "\u8BF7\u63D0\u4F9B\u6709\u6548\u7684\u7528\u6237 ID\uFF08\u6B63\u6574\u6570\uFF09\uFF0C\u6216 @ \u5DF2\u7ED1\u5B9A\u7684\u7528\u6237\u3002" };
  return { id };
}
function apiErrorText(error, fallback = "\u67E5\u8BE2\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002") {
  if (!(error instanceof TvApiError)) return fallback;
  switch (error.code) {
    case "NOT_FOUND":
      return "\u6CA1\u6709\u627E\u5230\u5BF9\u5E94\u7684\u6570\u636E\uFF0C\u8BF7\u68C0\u67E5 ID \u662F\u5426\u6B63\u786E\u3002";
    case "RATE_LIMITED":
      return "\u8BF7\u6C42\u8FC7\u4E8E\u9891\u7E41\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002";
    case "TIMEOUT":
      return "\u8BF7\u6C42 TruckverseMP \u8D85\u65F6\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002";
    case "NETWORK":
      return "\u65E0\u6CD5\u8FDE\u63A5 TruckverseMP\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002";
    case "BAD_RESPONSE":
      return "\u4E0A\u6E38\u8FD4\u56DE\u7684\u6570\u636E\u65E0\u6CD5\u89E3\u6790\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002";
    default:
      return error.status && error.status >= 500 ? "TruckverseMP \u670D\u52A1\u6682\u65F6\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002" : fallback;
  }
}
function parsePage(raw, fallback = 1) {
  return normalizePage(raw, fallback);
}
function paginate(all, rawPage, pageSize) {
  const total = all.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = parsePage(rawPage, 1);
  if (page > pageCount) {
    return { items: [], total, page, pageCount, pageSize, offset: 0, error: `\u9875\u7801\u8D85\u51FA\u8303\u56F4\uFF1A\u5F53\u524D\u5171 ${pageCount} \u9875\u3002` };
  }
  const offset = (page - 1) * pageSize;
  return { items: all.slice(offset, offset + pageSize), total, page, pageCount, pageSize, offset };
}
function pagerText(page, pageCount, total, unit = "\u6761") {
  return `\u7B2C ${page} / ${pageCount} \u9875 \xB7 \u5171 ${total} ${unit}`;
}
function imageExpected(config, options, kind) {
  if (options?.text) return false;
  if (options?.image) return true;
  return config.output?.[kind] === "image";
}
function withOutputOptions(cmd) {
  return cmd.option("image", "-i \u8F93\u51FA\u56FE\u7247\u7248\u672C").option("text", "-t \u5F3A\u5236\u8F93\u51FA\u6587\u5B57\u7248\u672C");
}
var btn = (label, command, primary = false) => ({ label, command, primary });
var linkBtn = (label, href, primary = false) => ({ label, href, primary });

// src/commands/account.ts
var MENU_SECTIONS = [
  {
    title: "\u8D26\u53F7",
    items: [
      ["\u7ED1\u5B9Atv <\u7528\u6237ID>", "\u6DFB\u52A0 TruckverseMP \u7528\u6237\u7ED1\u5B9A\uFF08\u53EF\u7ED1\u5B9A\u591A\u4E2A\uFF09"],
      ["\u6211\u7684\u7ED1\u5B9Atv", "\u67E5\u770B\u5F53\u524D\u7ED1\u5B9A\uFF08\u2605 \u4E3A\u9ED8\u8BA4\u7ED1\u5B9A\uFF09"],
      ["\u8BBE\u4E3A\u9ED8\u8BA4tv <\u5E8F\u53F7>", "\u628A\u67D0\u4E2A\u7ED1\u5B9A\u8BBE\u4E3A\u9ED8\u8BA4"],
      ["\u89E3\u7ED1tv [\u5E8F\u53F7|all]", "\u5220\u9664\u67D0\u4E2A\u7ED1\u5B9A\uFF1Ball \u5220\u9664\u5168\u90E8"]
    ]
  },
  {
    title: "\u73A9\u5BB6",
    items: [
      ["\u67E5\u8BE2tv [\u7528\u6237ID]", "\u73A9\u5BB6\u6863\u6848\u4E0E\u7D2F\u8BA1\u6570\u636E"],
      ["\u5B9A\u4F4Dtv [\u7528\u6237ID]", "\u5B9E\u65F6\u4F4D\u7F6E\u4E0E\u901F\u5EA6"],
      ["\u5728\u7EBFtv [\u670D\u52A1\u5668] [\u9875\u7801]", "\u5F53\u524D\u5728\u7EBF\u73A9\u5BB6\u5217\u8868"],
      ["\u627E\u73A9\u5BB6tv <\u5173\u952E\u8BCD>", "\u6309\u540D\u79F0\u641C\u7D22\u5728\u7EBF\u73A9\u5BB6"],
      ["\u641C\u7D22tv <\u5173\u952E\u8BCD>", "\u641C\u7D22\u5168\u7AD9\u6CE8\u518C\u7528\u6237\u4E0E VTC"],
      ["\u5BF9\u6BD4tv <A> <B>", "\u4E24\u4F4D\u73A9\u5BB6\u6570\u636E\u5BF9\u7167"],
      ["\u8FD0\u8F93tv [\u7528\u6237ID] [\u9875\u7801]", "\u6700\u8FD1\u8FD0\u8F93\u8BB0\u5F55"],
      ["\u8DB3\u8FF9tv [\u7528\u6237ID] [\u8303\u56F4]", "\u884C\u9A76\u8DB3\u8FF9\u5730\u56FE\uFF1A\u4ECA\u65E5 / \u6628\u65E5 / \u8FD1\u4E03\u65E5 / \u8FD1\u4E00\u6708 / \u8FD1\u4E00\u5E74"],
      ["\u4ECA\u65E5\u91CC\u7A0B\u6392\u884Ctv [\u7528\u6237ID]", "\u4ECA\u65E5\u91CC\u7A0B\u6392\u884C\u699C"],
      ["\u603B\u91CC\u7A0B\u6392\u884Ctv [\u7528\u6237ID]", "\u603B\u91CC\u7A0B\u6392\u884C\u699C"],
      ["\u5C01\u7981tv [\u7528\u6237ID]", "\u516C\u5F00\u5C01\u7981\u8BB0\u5F55"]
    ]
  },
  {
    title: "\u5E73\u53F0",
    items: [
      ["\u670D\u52A1\u5668tv [\u4EE3\u7801]", "\u670D\u52A1\u5668\u5B9E\u65F6\u72B6\u6001"],
      ["\u670D\u52A1\u5668\u5386\u53F2tv [\u4EE3\u7801] [\u5C0F\u65F6]", "\u670D\u52A1\u5668\u5728\u7EBF\u4EBA\u6570\u5386\u53F2\u66F2\u7EBF"],
      ["\u7EDF\u8BA1tv", "\u7AD9\u70B9\u603B\u4F53\u7EDF\u8BA1"],
      ["\u7248\u672Ctv", "\u5BA2\u6237\u7AEF\u4E0E\u542F\u52A8\u5668\u7248\u672C"],
      ["\u6392\u884Ctv [\u73A9\u5BB6|\u8F66\u961F] [\u672C\u6708|\u603B\u699C]", "\u6392\u884C\u699C\uFF0C\u652F\u6301 --me / --id"]
    ]
  },
  {
    title: "\u8F66\u961F",
    items: [
      ["\u8F66\u961Ftv [\u9875\u7801]", "VTC \u5217\u8868\uFF0C\u652F\u6301 -r \u62DB\u52DF\u4E2D / -o \u5B98\u65B9"],
      ["\u8F66\u961F\u67E5\u8BE2tv <\u5173\u952E\u8BCD|#ID>", "\u5355\u4E2A VTC \u8BE6\u60C5"],
      ["\u8F66\u961F\u6210\u5458tv <VTC ID> [\u9875\u7801]", "VTC \u6210\u5458\u540D\u5355"]
    ]
  },
  {
    title: "\u5185\u5BB9",
    items: [
      ["\u6D3B\u52A8tv [\u5206\u7C7B] [\u9875\u7801]", "\u6D3B\u52A8\u5217\u8868\uFF1A\u5373\u5C06 / \u4ECA\u65E5 / \u7CBE\u9009\u7B49"],
      ["\u6D3B\u52A8\u8BE6\u60C5tv <ID> [\u9875\u7801]", "\u6D3B\u52A8\u8BF4\u660E\u3001\u89C4\u5219\u4E0E\u62A5\u540D\u540D\u5355"],
      ["\u516C\u544Atv [\u9875\u7801]", "\u7AD9\u70B9\u516C\u544A"],
      ["\u65B0\u95FBtv [\u9875\u7801]", "\u65B0\u95FB\u6458\u8981\u5217\u8868"],
      ["\u65B0\u95FB\u8BE6\u60C5tv <ID> [\u9875\u7801]", "\u65B0\u95FB\u6B63\u6587"],
      ["\u77E5\u8BC6\u5E93tv [\u5173\u952E\u8BCD]", "\u641C\u7D22 / \u67E5\u770B\u5E2E\u52A9\u6587\u6863"],
      ["\u77E5\u8BC6\u5E93\u67E5\u8BE2tv <ID> [\u9875\u7801]", "\u77E5\u8BC6\u5E93\u6587\u7AE0\u6B63\u6587"],
      ["\u89C4\u5219tv [\u9875\u7801]", "TruckverseMP \u89C4\u5219"],
      ["\u56E2\u961Ftv [\u804C\u4F4D|\u90E8\u95E8]", "\u5B98\u65B9\u56E2\u961F\u67B6\u6784\u4E0E\u6210\u5458"],
      ["\u62DB\u52DFtv", "\u5B98\u65B9\u56E2\u961F\u62DB\u52DF\u5C97\u4F4D"],
      ["\u62DB\u52DF\u8BE6\u60C5tv <ID> [\u9875\u7801]", "\u62DB\u52DF\u8BF4\u660E\u4E0E\u8981\u6C42"],
      ["\u4E3B\u64ADtv", "\u63A8\u8350\u4E3B\u64AD\u4E0E\u89C6\u9891\u8D26\u53F7"],
      ["\u65B0\u6625tv", "2027 \u6625\u8282\u6D3B\u52A8\u516C\u5F00\u6570\u636E"]
    ]
  }
];
function menuText() {
  const lines = ["TruckverseMP \u67E5\u8BE2\u83DC\u5355", "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501"];
  for (const section of MENU_SECTIONS) {
    lines.push(`\u3010${section.title}\u3011`);
    for (const [cmd, desc] of section.items) lines.push(`${cmd} \u2014 ${desc}`);
  }
  lines.push("\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501");
  lines.push("\u6240\u6709\u6307\u4EE4\u4EE5 tv \u7ED3\u5C3E\uFF1B\u7701\u7565 ID \u65F6\u4F7F\u7528\u7ED1\u5B9A\uFF0C\u591A\u4E2A\u7ED1\u5B9A\u65F6\u4F1A\u5217\u51FA\u5E8F\u53F7\u4F9B\u9009\u62E9\u3002");
  lines.push("\u56DE\u590D\u5E8F\u53F7\u53EF\u591A\u9009\uFF08\u5982 1,3\uFF09\uFF0C\u56DE\u590D all \u6700\u591A\u67E5\u8BE2\u524D 5 \u4E2A\u7ED1\u5B9A\u3002");
  lines.push("\u52A0 -i \u8F93\u51FA\u56FE\u7247\uFF0C\u52A0 -t \u5F3A\u5236\u6587\u5B57\u3002\u9996\u6B21\u4F7F\u7528\u8BF7\u5148\u300C\u7ED1\u5B9Atv \u7528\u6237ID\u300D\u3002");
  lines.push("\u770B\u672C\u83DC\u5355\u8BF7\u53D1\u9001\u300C\u83DC\u5355tv\u300D\u3002");
  return lines.join("\n");
}
function bindText(user, boundId, total, isDefault) {
  const totals = user.totals || {};
  const lines = [
    `\u7ED1\u5B9A\u6210\u529F \xB7 ${user.name || `\u7528\u6237 #${boundId}`}`,
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    `\u7528\u6237 ID\uFF1A${boundId}`,
    `\u6635\u79F0\uFF1A${user.name || "\u2014"}`,
    `\u8EAB\u4EFD\uFF1A${displayRole(user)}`,
    `VTC\uFF1A${user.vtc ? `${user.vtc.tag ? `[${user.vtc.tag}] ` : ""}${user.vtc.name}` : "\u672A\u52A0\u5165"}`,
    `\u7D2F\u8BA1\u8FD0\u8F93\uFF1A${totals.deliveries ?? "\u2014"} \u6B21 \xB7 ${totals.distance_km ?? "\u2014"} km`,
    `\u5F53\u524D\u5DF2\u7ED1\u5B9A ${total} \u4E2A\u7F16\u53F7${isDefault ? "\uFF0C\u6B64\u7F16\u53F7\u4E3A\u9ED8\u8BA4\u7ED1\u5B9A" : ""}\u3002`,
    "\u4EE5\u540E\u53EF\u76F4\u63A5\u53D1\u9001\u300C\u67E5\u8BE2tv\u300D\u300C\u5B9A\u4F4Dtv\u300D\u7B49\u6307\u4EE4\uFF1B\u591A\u4E2A\u7ED1\u5B9A\u65F6\u4F1A\u8BE2\u95EE\u67E5\u54EA\u4E2A\u3002"
  ];
  return lines.join("\n");
}
function bindingListText(rows) {
  const defaultRow = getDefaultBinding(rows);
  return rows.map((row, i) => {
    const star = defaultRow && defaultRow.id === row.id ? "\u2605 " : "   ";
    return `${star}${i + 1}. ${row.tvUserName || "\u672A\u77E5"} (#${row.tvUserId})`;
  }).join("\n");
}
function bindingListHint() {
  return "\u2605 \u4E3A\u9ED8\u8BA4\u7ED1\u5B9A\uFF08\u6392\u884C\u699C\u7B49\u9ED8\u8BA4\u4F7F\u7528\uFF09\uFF1B\u300C\u8BBE\u4E3A\u9ED8\u8BA4tv \u5E8F\u53F7\u300D\u5207\u6362\uFF0C\u300C\u89E3\u7ED1tv \u5E8F\u53F7\u300D\u5220\u9664\u3002\n\u67E5\u8BE2\u65F6\u56DE\u590D\u5E8F\u53F7\u53EF\u591A\u9009\uFF08\u5982 1,3\uFF09\uFF0C\u56DE\u590D all \u6700\u591A\u67E5\u8BE2\u524D 5 \u4E2A\u7ED1\u5B9A\u3002";
}
function bindingCardEntries(rows) {
  const defaultRow = getDefaultBinding(rows);
  return rows.map((row) => ({
    tvUserId: Number(row.tvUserId),
    tvUserName: row.tvUserName || "\u672A\u77E5",
    isDefault: !!defaultRow && defaultRow.id === row.id
  }));
}
function applyAccount(ctx, config, _api) {
  const tz = config.timezone;
  withOutputOptions(ctx.command("\u83DC\u5355tv", "TruckverseMP \u67E5\u8BE2\u83DC\u5355")).action(async ({ session, options }) => {
    if (!session) return;
    return deliver(ctx, config, session, {
      kind: "menu",
      options,
      text: menuText(),
      image: () => menuCard(MENU_SECTIONS, tz),
      caption: "\u83DC\u5355tv \xB7 TruckverseMP \u67E5\u8BE2\u6307\u4EE4",
      buttons: [[
        btn("\u67E5\u8BE2tv", "\u67E5\u8BE2tv", true),
        btn("\u5B9A\u4F4Dtv", "\u5B9A\u4F4Dtv"),
        btn("\u670D\u52A1\u5668tv", "\u670D\u52A1\u5668tv"),
        btn("\u6392\u884Ctv", "\u6392\u884Ctv"),
        btn("\u6D3B\u52A8tv", "\u6D3B\u52A8tv")
      ]]
    });
  });
}
function applyBind(ctx, config, api) {
  const tz = config.timezone;
  withOutputOptions(ctx.command("\u7ED1\u5B9Atv <userId:string>", "\u7ED1\u5B9A TruckverseMP \u7528\u6237 ID")).usage("\u793A\u4F8B\uFF1A\u7ED1\u5B9Atv 21\uFF1B\u540C\u4E00\u4E2A\u5E73\u53F0\u8EAB\u4EFD\u53EF\u4EE5\u7ED1\u5B9A\u591A\u4E2A\u7528\u6237 ID").action(async ({ session, options }, userId) => {
    if (!session) return;
    if (!getDatabase(ctx)) return USAGE.db;
    const id = normalizeId(userId);
    if (!id) return USAGE.id;
    let user;
    try {
      user = await api.getUser(id);
    } catch (e) {
      return apiErrorText(e, `\u7ED1\u5B9A\u5931\u8D25\uFF1A\u6CA1\u6709\u627E\u5230 ID \u4E3A ${id} \u7684\u7528\u6237\uFF0C\u8BF7\u68C0\u67E5 ID\u3002`);
    }
    if (!user?.id) return `\u7ED1\u5B9A\u5931\u8D25\uFF1A\u6CA1\u6709\u627E\u5230 ID \u4E3A ${id} \u7684\u7528\u6237\uFF0C\u8BF7\u68C0\u67E5 ID\u3002`;
    let result;
    try {
      result = await addBinding(ctx, session, id, user.name || `\u7528\u6237 #${id}`);
    } catch {
      return "\u7ED1\u5B9A\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u6570\u636E\u5E93\u670D\u52A1\u662F\u5426\u6B63\u5E38\u3002";
    }
    if (!result) return USAGE.db;
    if (result.exists) {
      const text = [
        `\u8BE5\u7F16\u53F7\u5DF2\u5728\u7ED1\u5B9A\u5217\u8868\u4E2D\uFF1A${user.name || `\u7528\u6237 #${id}`} (#${id})${result.isDefault ? "\uFF08\u5F53\u524D\u9ED8\u8BA4\u7ED1\u5B9A\uFF09" : ""}`,
        `\u5F53\u524D\u5171 ${result.total} \u4E2A\u7ED1\u5B9A\uFF0C\u65E0\u9700\u91CD\u590D\u7ED1\u5B9A\u3002\u53D1\u9001\u300C\u6211\u7684\u7ED1\u5B9Atv\u300D\u67E5\u770B\u5168\u90E8\u3002`
      ].join("\n");
      return deliver(ctx, config, session, {
        kind: "bind",
        options,
        text,
        image: void 0,
        buttons: [[
          btn("\u6211\u7684\u7ED1\u5B9Atv", "\u6211\u7684\u7ED1\u5B9Atv", true),
          btn("\u67E5\u8BE2tv", "\u67E5\u8BE2tv"),
          btn("\u83DC\u5355tv", "\u83DC\u5355tv")
        ]]
      });
    }
    let rows = [];
    try {
      rows = await listBindings(ctx, session);
    } catch {
    }
    return deliver(ctx, config, session, {
      kind: "bind",
      options,
      text: bindText(user, id, result.total, result.isDefault),
      image: () => bindCard(user, id, "linked", tz, bindingCardEntries(rows)),
      caption: `\u7ED1\u5B9Atv \xB7 ${user.name || "\u7528\u6237"} (#${id}) \xB7 \u5171 ${result.total} \u4E2A\u7ED1\u5B9A`,
      buttons: [[
        btn("\u67E5\u8BE2tv", "\u67E5\u8BE2tv", true),
        btn("\u6211\u7684\u7ED1\u5B9Atv", "\u6211\u7684\u7ED1\u5B9Atv"),
        btn("\u5B9A\u4F4Dtv", "\u5B9A\u4F4Dtv"),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ]]
    });
  });
  withOutputOptions(ctx.command("\u6211\u7684\u7ED1\u5B9Atv", "\u67E5\u770B\u5F53\u524D TruckverseMP \u7ED1\u5B9A")).action(async ({ session, options }) => {
    if (!session) return;
    if (!getDatabase(ctx)) return USAGE.db;
    const rows = await listBindings(ctx, session);
    if (!rows.length) return USAGE.noBinding;
    const binding = getDefaultBinding(rows);
    const text = [
      `\u6211\u7684 TruckverseMP \u7ED1\u5B9A\uFF08\u5171 ${rows.length} \u4E2A\uFF09`,
      "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
      bindingListText(rows),
      bindingListHint()
    ].join("\n");
    return deliver(ctx, config, session, {
      kind: "bind",
      options,
      text,
      image: () => bindingListCard(bindingCardEntries(rows), tz),
      caption: `\u6211\u7684\u7ED1\u5B9Atv \xB7 \u5171 ${rows.length} \u4E2A\uFF0C\u9ED8\u8BA4\uFF1A${binding.tvUserName || "\u7528\u6237"} (#${binding.tvUserId})`,
      buttons: [[
        btn("\u67E5\u8BE2tv", "\u67E5\u8BE2tv", true),
        btn("\u7ED1\u5B9Atv", "\u7ED1\u5B9Atv"),
        btn("\u5B9A\u4F4Dtv", "\u5B9A\u4F4Dtv"),
        btn("\u89E3\u7ED1tv", "\u89E3\u7ED1tv"),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ]]
    });
  });
  withOutputOptions(ctx.command("\u8BBE\u4E3A\u9ED8\u8BA4tv <index:string>", "\u8BBE\u7F6E\u9ED8\u8BA4 TruckverseMP \u7ED1\u5B9A")).usage("\u793A\u4F8B\uFF1A\u8BBE\u4E3A\u9ED8\u8BA4tv 2\uFF08\u5E8F\u53F7\u89C1\u300C\u6211\u7684\u7ED1\u5B9Atv\u300D\uFF09").action(async ({ session, options }, indexArg) => {
    if (!session) return;
    if (!getDatabase(ctx)) return USAGE.db;
    const rows = await listBindings(ctx, session);
    if (!rows.length) return USAGE.noBinding;
    const index = parseInt(String(indexArg || "").trim(), 10);
    if (!Number.isFinite(index) || index < 1) {
      return `\u8BF7\u8F93\u5165\u8981\u8BBE\u4E3A\u9ED8\u8BA4\u7684\u5E8F\u53F7\uFF081\u2013${rows.length}\uFF09\uFF0C\u4F8B\u5982\uFF1A\u8BBE\u4E3A\u9ED8\u8BA4tv 1\u3002`;
    }
    let result;
    try {
      result = await setDefaultBindingAt(ctx, session, index);
    } catch {
      return "\u8BBE\u7F6E\u9ED8\u8BA4\u7ED1\u5B9A\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u6570\u636E\u5E93\u670D\u52A1\u662F\u5426\u6B63\u5E38\u3002";
    }
    if (!result.row) return `\u5E8F\u53F7\u65E0\u6548\uFF0C\u53EF\u7528\u8303\u56F4 1\u2013${result.total}\uFF08\u5E8F\u53F7\u89C1\u300C\u6211\u7684\u7ED1\u5B9Atv\u300D\uFF09\u3002`;
    const label = `${result.row.tvUserName || "\u672A\u77E5"} (#${result.row.tvUserId})`;
    const text = result.changed ? `\u5DF2\u5C06 ${label} \u8BBE\u4E3A\u9ED8\u8BA4\u7ED1\u5B9A\u3002` : `${label} \u5DF2\u7ECF\u662F\u9ED8\u8BA4\u7ED1\u5B9A\u3002`;
    return deliver(ctx, config, session, {
      kind: "bind",
      options,
      text,
      image: void 0,
      buttons: [[
        btn("\u6211\u7684\u7ED1\u5B9Atv", "\u6211\u7684\u7ED1\u5B9Atv", true),
        btn("\u67E5\u8BE2tv", "\u67E5\u8BE2tv"),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ]]
    });
  });
  withOutputOptions(ctx.command("\u89E3\u7ED1tv [index:string]", "\u89E3\u9664 TruckverseMP \u7528\u6237\u7ED1\u5B9A")).usage("\u793A\u4F8B\uFF1A\u89E3\u7ED1tv 2\uFF08\u5220\u9664\u5E8F\u53F7\u5BF9\u5E94\u7684\u7ED1\u5B9A\uFF09\uFF1B\u89E3\u7ED1tv all\uFF08\u5220\u9664\u5168\u90E8\uFF09").action(async ({ session, options }, indexArg) => {
    if (!session) return;
    if (!getDatabase(ctx)) return USAGE.db;
    let rows;
    try {
      rows = await listBindings(ctx, session);
    } catch {
      return "\u8BFB\u53D6\u7ED1\u5B9A\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u6570\u636E\u5E93\u670D\u52A1\u662F\u5426\u6B63\u5E38\u3002";
    }
    if (!rows.length) return "\u4F60\u8FD8\u6CA1\u6709\u7ED1\u5B9A\uFF0C\u65E0\u9700\u89E3\u7ED1\u3002";
    const raw = String(indexArg == null ? "" : indexArg).trim();
    if (!raw) {
      if (rows.length === 1) {
        try {
          await removeAllBindings(ctx, session);
        } catch {
          return "\u89E3\u7ED1\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u6570\u636E\u5E93\u670D\u52A1\u662F\u5426\u6B63\u5E38\u3002";
        }
        return deliver(ctx, config, session, {
          kind: "bind",
          options,
          text: "\u5DF2\u89E3\u9664 TruckverseMP \u7ED1\u5B9A\u3002",
          image: void 0,
          buttons: [[btn("\u7ED1\u5B9Atv", "\u7ED1\u5B9Atv", true), btn("\u83DC\u5355tv", "\u83DC\u5355tv")]]
        });
      }
      const text = [
        `\u4F60\u7ED1\u5B9A\u4E86 ${rows.length} \u4E2A\u7F16\u53F7\uFF1A`,
        bindingListText(rows),
        "\u8BF7\u53D1\u9001\u300C\u89E3\u7ED1tv \u5E8F\u53F7\u300D\u5220\u9664\u5176\u4E2D\u4E00\u4E2A\uFF0C\u6216\u53D1\u9001\u300C\u89E3\u7ED1tv all\u300D\u5220\u9664\u5168\u90E8\u3002"
      ].join("\n");
      return deliver(ctx, config, session, {
        kind: "bind",
        options,
        text,
        image: void 0,
        buttons: [[btn("\u6211\u7684\u7ED1\u5B9Atv", "\u6211\u7684\u7ED1\u5B9Atv", true), btn("\u83DC\u5355tv", "\u83DC\u5355tv")]]
      });
    }
    if (/^(all|全部)$/i.test(raw)) {
      let removed = 0;
      try {
        removed = await removeAllBindings(ctx, session);
      } catch {
        return "\u89E3\u7ED1\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u6570\u636E\u5E93\u670D\u52A1\u662F\u5426\u6B63\u5E38\u3002";
      }
      return deliver(ctx, config, session, {
        kind: "bind",
        options,
        text: `\u5DF2\u5220\u9664\u5168\u90E8 ${removed} \u4E2A\u7ED1\u5B9A\u3002`,
        image: void 0,
        buttons: [[btn("\u7ED1\u5B9Atv", "\u7ED1\u5B9Atv", true), btn("\u83DC\u5355tv", "\u83DC\u5355tv")]]
      });
    }
    const index = parseInt(raw, 10);
    if (!Number.isFinite(index) || index < 1 || index > rows.length) {
      return `\u5E8F\u53F7\u65E0\u6548\uFF0C\u53EF\u7528\u8303\u56F4 1\u2013${rows.length}\uFF08\u5E8F\u53F7\u89C1\u300C\u6211\u7684\u7ED1\u5B9Atv\u300D\uFF09\u3002`;
    }
    let result;
    try {
      result = await removeBindingAt(ctx, session, index);
    } catch {
      return "\u89E3\u7ED1\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u6570\u636E\u5E93\u670D\u52A1\u662F\u5426\u6B63\u5E38\u3002";
    }
    if (!result.removed) return `\u5E8F\u53F7\u65E0\u6548\uFF0C\u53EF\u7528\u8303\u56F4 1\u2013${rows.length}\uFF08\u5E8F\u53F7\u89C1\u300C\u6211\u7684\u7ED1\u5B9Atv\u300D\uFF09\u3002`;
    const target = rows[index - 1];
    const lines = [`\u5DF2\u89E3\u7ED1 ${index}. ${target.tvUserName || "\u672A\u77E5"} (#${target.tvUserId})`];
    if (result.promoted) {
      lines.push(`\u9ED8\u8BA4\u7ED1\u5B9A\u5DF2\u81EA\u52A8\u5207\u6362\u5230 ${result.promoted.tvUserName || "\u672A\u77E5"} (#${result.promoted.tvUserId})`);
    }
    return deliver(ctx, config, session, {
      kind: "bind",
      options,
      text: lines.join("\n"),
      image: void 0,
      buttons: [[
        btn("\u6211\u7684\u7ED1\u5B9Atv", "\u6211\u7684\u7ED1\u5B9Atv", true),
        btn("\u7ED1\u5B9Atv", "\u7ED1\u5B9Atv"),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ]]
    });
  });
}

// src/util/mapTiles.ts
var MAP_VIEW_WIDTH = 850;
var MAP_VIEW_HEIGHT = 420;
var MAP_UNITS_PER_KM = 50;
var CITY_NEAR_RADIUS = 800;
function findNearestCity(cities, x, y) {
  if (!Array.isArray(cities) || !cities.length) return null;
  const gx = Number(x);
  const gy = Number(y);
  if (!Number.isFinite(gx) || !Number.isFinite(gy)) return null;
  let best = null;
  for (const city2 of cities) {
    const cx = Number(city2?.X);
    const cy = Number(city2?.Y);
    if (!Number.isFinite(cx) || !Number.isFinite(cy)) continue;
    const distance = Math.hypot(cx - gx, cy - gy);
    if (!best || distance < best.distance) best = { city: city2, distance };
  }
  if (!best) return null;
  const city = best.city;
  const name2 = String(city.LocalizedNames?.zh_cn || city.LocalizedNames?.zh_tw || city.Name || "\u2014");
  return {
    name: name2,
    englishName: String(city.Name || name2),
    distance: best.distance,
    km: best.distance / MAP_UNITS_PER_KM,
    near: best.distance <= CITY_NEAR_RADIUS
  };
}
function finite(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
function normalizeTileBase(input) {
  let base = String(input || "").trim();
  const cut = base.indexOf("/Tiles/");
  if (cut !== -1) base = base.slice(0, cut);
  base = base.replace(/\/+$/, "");
  return base ? `${base}/` : "";
}
function planPositionMap(info, x, y, headingRad, requestedZoom, width = MAP_VIEW_WIDTH, height = MAP_VIEW_HEIGHT, baseUrl = "") {
  const x1 = finite(info.x1, 0);
  const x2 = finite(info.x2, 1);
  const y1 = finite(info.y1, 0);
  const y2 = finite(info.y2, 1);
  if (x2 <= x1 || y2 <= y1) throw new Error("TileMapInfo \u5750\u6807\u8303\u56F4\u65E0\u6548");
  const tileSize = Math.max(1, finite(info.tileSize, 512));
  const minZoom = Math.max(0, Math.floor(finite(info.minZoom, 0)));
  const maxZoom = Math.max(minZoom, Math.floor(finite(info.maxZoom, 8)));
  let zoom = Math.round(finite(requestedZoom, 7));
  zoom = clamp(zoom, minZoom, maxZoom);
  while (zoom < maxZoom && Math.pow(2, zoom) * tileSize < Math.max(width, height)) zoom++;
  const totalPx = Math.pow(2, zoom) * tileSize;
  const px = (Number(x) - x1) / (x2 - x1) * totalPx;
  const py = (Number(y) - y1) / (y2 - y1) * totalPx;
  const inside = Number.isFinite(px) && Number.isFinite(py) && Number(x) >= x1 && Number(x) <= x2 && Number(y) >= y1 && Number(y) <= y2;
  const safePx = Number.isFinite(px) ? clamp(px, 0, totalPx) : 0;
  const safePy = Number.isFinite(py) ? clamp(py, 0, totalPx) : 0;
  const left = clamp(safePx - width / 2, 0, Math.max(0, totalPx - width));
  const top = clamp(safePy - height / 2, 0, Math.max(0, totalPx - height));
  const markerX = safePx - left;
  const markerY = safePy - top;
  const rotation = -finite(headingRad, 0) * 180 / Math.PI;
  const tilesX = Math.max(1, Math.ceil(width / tileSize) + 1);
  const tilesY = Math.max(1, Math.ceil(height / tileSize) + 1);
  const firstX = Math.floor(left / tileSize);
  const firstY = Math.floor(top / tileSize);
  const maxIndex = Math.pow(2, zoom) - 1;
  const tiles = [];
  for (let i = 0; i < tilesX; i++) {
    for (let j = 0; j < tilesY; j++) {
      const tx = firstX + i;
      const ty = firstY + j;
      if (tx < 0 || ty < 0 || tx > maxIndex || ty > maxIndex) continue;
      tiles.push({
        tx,
        ty,
        left: tx * tileSize - left,
        top: ty * tileSize - top,
        size: tileSize,
        url: `${baseUrl}Tiles/${zoom}/${tx}/${ty}.png`
      });
    }
  }
  return { zoom, width, height, markerX, markerY, rotation, tileSize, totalPx, inside, tiles };
}
async function loadPositionMapView(api, config, x, y, headingRad) {
  const mapConfig = config.map;
  if (!mapConfig || mapConfig.enabled === false) return null;
  const base = normalizeTileBase(mapConfig.tileBaseUrl);
  if (!base) return null;
  const info = await api.getTileMapInfo(base);
  const plan = planPositionMap(info, x, y, headingRad, mapConfig.zoom, MAP_VIEW_WIDTH, MAP_VIEW_HEIGHT, base);
  if (!plan.inside) return null;
  const loaded = await Promise.all(plan.tiles.map(async (tile) => ({
    src: await api.getImage(tile.url),
    left: tile.left,
    top: tile.top,
    size: tile.size
  })));
  const tiles = loaded.filter((tile) => tile.src);
  if (!tiles.length) return null;
  return {
    zoom: plan.zoom,
    width: plan.width,
    height: plan.height,
    markerX: plan.markerX,
    markerY: plan.markerY,
    rotation: plan.rotation,
    tiles
  };
}
function planTrackMap(info, bounds, width = MAP_VIEW_WIDTH, height = MAP_VIEW_HEIGHT, baseUrl = "", requestedZoom) {
  const x1 = finite(info.x1, 0);
  const x2 = finite(info.x2, 1);
  const y1 = finite(info.y1, 0);
  const y2 = finite(info.y2, 1);
  if (x2 <= x1 || y2 <= y1) throw new Error("TileMapInfo \u5750\u6807\u8303\u56F4\u65E0\u6548");
  const tileSize = Math.max(1, finite(info.tileSize, 512));
  const minZoom = Math.max(0, Math.floor(finite(info.minZoom, 0)));
  const maxZoom = Math.max(minZoom, Math.floor(finite(info.maxZoom, 8)));
  const spanX = Math.max(0, Number(bounds.maxX) - Number(bounds.minX));
  const spanY = Math.max(0, Number(bounds.maxY) - Number(bounds.minY));
  if (![spanX, spanY].every(Number.isFinite)) throw new Error("\u8F68\u8FF9\u8303\u56F4\u65E0\u6548");
  const paddingW = width * 0.86;
  const paddingH = height * 0.76;
  const requested = requestedZoom == null ? maxZoom : clamp(Math.round(finite(requestedZoom, maxZoom)), minZoom, maxZoom);
  let zoom = minZoom;
  for (let z = requested; z >= minZoom; z--) {
    const total = Math.pow(2, z) * tileSize;
    const sx = spanX / (x2 - x1) * total;
    const sy = spanY / (y2 - y1) * total;
    zoom = z;
    if (sx <= paddingW && sy <= paddingH && total >= Math.max(width, height)) break;
  }
  const totalPx = Math.pow(2, zoom) * tileSize;
  const centerX = ((Number(bounds.minX) + Number(bounds.maxX)) / 2 - x1) / (x2 - x1) * totalPx;
  const centerY = ((Number(bounds.minY) + Number(bounds.maxY)) / 2 - y1) / (y2 - y1) * totalPx;
  const left = clamp(centerX - width / 2, 0, Math.max(0, totalPx - width));
  const top = clamp(centerY - height / 2, 0, Math.max(0, totalPx - height));
  const tilesX = Math.max(1, Math.ceil(width / tileSize) + 1);
  const tilesY = Math.max(1, Math.ceil(height / tileSize) + 1);
  const firstX = Math.floor(left / tileSize);
  const firstY = Math.floor(top / tileSize);
  const maxIndex = Math.pow(2, zoom) - 1;
  const tiles = [];
  for (let i = 0; i < tilesX; i++) {
    for (let j = 0; j < tilesY; j++) {
      const tx = firstX + i;
      const ty = firstY + j;
      if (tx < 0 || ty < 0 || tx > maxIndex || ty > maxIndex) continue;
      tiles.push({
        tx,
        ty,
        left: tx * tileSize - left,
        top: ty * tileSize - top,
        size: tileSize,
        url: `${baseUrl}Tiles/${zoom}/${tx}/${ty}.png`
      });
    }
  }
  return { zoom, width, height, tileSize, totalPx, left, top, x1, x2, y1, y2, tiles };
}
function projectTrackPoint(plan, x, y) {
  const totalPx = plan.totalPx;
  const px = (Number(x) - plan.x1) / (plan.x2 - plan.x1) * totalPx - plan.left;
  const py = (Number(y) - plan.y1) / (plan.y2 - plan.y1) * totalPx - plan.top;
  return { x: px, y: py };
}
async function loadTrackMapView(api, config, bounds, segments) {
  const mapConfig = config.map;
  if (!mapConfig || mapConfig.enabled === false || !bounds) return null;
  const base = normalizeTileBase(mapConfig.tileBaseUrl);
  if (!base) return null;
  const info = await api.getTileMapInfo(base);
  const plan = planTrackMap(info, bounds, MAP_VIEW_WIDTH, MAP_VIEW_HEIGHT, base, mapConfig.zoom);
  const loaded = await Promise.all(plan.tiles.map(async (tile) => ({
    src: await api.getImage(tile.url),
    left: tile.left,
    top: tile.top,
    size: tile.size
  })));
  const tiles = loaded.filter((tile) => tile.src);
  if (!tiles.length) return null;
  return {
    zoom: plan.zoom,
    width: plan.width,
    height: plan.height,
    tiles,
    segments: segments.map((segment) => segment.map((point) => projectTrackPoint(plan, point.x, point.y)))
  };
}

// src/commands/player.ts
function playerText(user, tz) {
  const totals = user.totals || {};
  const online = user.online;
  const lines = [
    `\u73A9\u5BB6\u6863\u6848 \xB7 ${user.name || `\u7528\u6237 #${user.id}`}`,
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    `\u7528\u6237 ID\uFF1A#${user.id}`,
    `\u6635\u79F0\uFF1A${user.name || "\u2014"}`,
    `\u8EAB\u4EFD\uFF1A${displayRole(user)}`,
    `\u6807\u7B7E\uFF1A${user.tag || "\u2014"}`,
    `VTC\uFF1A${user.vtc ? `${user.vtc.tag ? `[${user.vtc.tag}] ` : ""}${user.vtc.name}${user.vtc.role ? ` \xB7 ${user.vtc.role}` : ""}` : "\u672A\u52A0\u5165"}`,
    `\u5728\u7EBF\u72B6\u6001\uFF1A${online ? "\u5728\u7EBF" : "\u79BB\u7EBF"}`,
    ...online ? [`\u5728\u7EBF\u670D\u52A1\u5668\uFF1A${online.name || "\u2014"}${online.code ? ` (${online.code})` : ""}`] : [],
    `\u6CE8\u518C\u65F6\u95F4\uFF1A${formatDateTime(user.created, tz)}`,
    `\u6700\u8FD1\u5728\u7EBF\uFF1A${formatDateTime(user.last_seen, tz)}`,
    `Steam\uFF1A${user.steam_hidden ? "\u672A\u516C\u5F00" : [user.steam_name, user.steam_id].filter(Boolean).join(" \xB7 ") || "\u2014"}`,
    `\u8363\u8A89\u4F1A\u5458\uFF1A${displayHonor(user)?.name || "\u65E0"}`,
    `\u5C01\u7981\u72B6\u6001\uFF1A${user.banned ? "\u5C01\u7981\u4E2D" : "\u6B63\u5E38"}`,
    `\u56FD\u5BB6 / \u8BED\u8A00\uFF1A${[user.country, user.languages].filter(Boolean).join(" \xB7 ") || "\u2014"}`,
    "\u3010\u7D2F\u8BA1\u6570\u636E\u3011",
    `\u8FD0\u8F93\u6B21\u6570\uFF1A${formatNum(totals.deliveries)}`,
    `\u7D2F\u8BA1\u91CC\u7A0B\uFF1A${formatDistance(totals.distance_km)}`,
    `\u7D2F\u8BA1\u6536\u5165\uFF1A${formatNum(totals.revenue)}`,
    `\u7D2F\u8BA1\u5428\u4F4D\uFF1A${formatMass(totals.mass_t)}`
  ];
  const deliveries = Array.isArray(user.deliveries) ? user.deliveries.slice(0, 3) : [];
  if (deliveries.length) {
    lines.push("\u3010\u6700\u8FD1\u8FD0\u8F93\u3011");
    for (const d of deliveries) {
      lines.push(`\xB7 ${d.cargo || "\u8D27\u7269"}\uFF1A${d.src || "?"} \u2192 ${d.dst || "?"} \xB7 ${formatDistance(d.distance_km)} \xB7 ${formatDateTime(d.at, tz)}`);
    }
  }
  const badges = Array.isArray(user.badges) ? user.badges.slice(0, 8) : [];
  if (badges.length) {
    lines.push("\u3010\u5FBD\u7AE0\u3011");
    lines.push(badges.map((b) => b.name || b.name_en || "\u5FBD\u7AE0").join(" \xB7 ") + (user.badges.length > badges.length ? ` \u7B49 ${user.badges.length} \u679A` : ""));
  }
  if (user.banned) {
    lines.push(user.bans_public === false ? "\u5C01\u7981\u8BE6\u60C5\u672A\u516C\u5F00\u3002" : `\u53EF\u53D1\u9001\u300C\u5C01\u7981tv ${user.id}\u300D\u67E5\u770B\u516C\u5F00\u5C01\u7981\u8BB0\u5F55\u3002`);
  }
  return lines.join("\n");
}
function onlineText(opts) {
  const lines = [
    `\u5728\u7EBF\u73A9\u5BB6 \xB7 ${opts.label}`,
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    `\u5FEB\u7167\u65F6\u95F4\uFF1A${formatDateTime(opts.snapshot, opts.tz)}`
  ];
  for (const s of opts.counts) lines.push(`\xB7 ${s.code} ${s.name}\uFF1A${s.players} \u4EBA`);
  lines.push("\u3010\u5728\u7EBF\u5217\u8868\u3011");
  for (const row of opts.rows) {
    lines.push(`#${row.id} ${row.name} \u2014 ${row.server}${row.speed != null ? ` \xB7 ${formatNum(row.speed, 0)} km/h` : ""}`);
  }
  if (!opts.rows.length) lines.push("\u5F53\u524D\u6CA1\u6709\u5339\u914D\u7684\u5728\u7EBF\u73A9\u5BB6\u3002");
  lines.push("\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501");
  lines.push(pagerText(opts.page, opts.pageCount, opts.total, "\u4EBA"));
  return lines.join("\n");
}
function compareText(a, b, tz) {
  const ta = a.totals || {};
  const tb = b.totals || {};
  const vtc = (u) => u.vtc ? `${u.vtc.tag ? `[${u.vtc.tag}] ` : ""}${u.vtc.name}` : "\u672A\u52A0\u5165";
  const rows = [
    ["\u7528\u6237 ID", `#${a.id}`, `#${b.id}`],
    ["\u6635\u79F0", a.name || "\u2014", b.name || "\u2014"],
    ["\u8EAB\u4EFD", displayRole(a), displayRole(b)],
    ["VTC", vtc(a), vtc(b)],
    ["\u5728\u7EBF\u72B6\u6001", a.online ? `\u5728\u7EBF ${a.online.code || ""}`.trim() : "\u79BB\u7EBF", b.online ? `\u5728\u7EBF ${b.online.code || ""}`.trim() : "\u79BB\u7EBF"],
    ["\u8FD0\u8F93\u6B21\u6570", formatNum(ta.deliveries), formatNum(tb.deliveries)],
    ["\u7D2F\u8BA1\u91CC\u7A0B", formatDistance(ta.distance_km), formatDistance(tb.distance_km)],
    ["\u7D2F\u8BA1\u6536\u5165", formatNum(ta.revenue), formatNum(tb.revenue)],
    ["\u7D2F\u8BA1\u5428\u4F4D", formatMass(ta.mass_t), formatMass(tb.mass_t)],
    ["\u8363\u8A89\u4F1A\u5458", displayHonor(a)?.name || "\u65E0", displayHonor(b)?.name || "\u65E0"],
    ["\u6CE8\u518C\u65F6\u95F4", formatDate(a.created, tz), formatDate(b.created, tz)],
    ["\u5C01\u7981\u72B6\u6001", a.banned ? "\u5C01\u7981\u4E2D" : "\u6B63\u5E38", b.banned ? "\u5C01\u7981\u4E2D" : "\u6B63\u5E38"]
  ];
  const lines = ["\u73A9\u5BB6\u5BF9\u6BD4", "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501"];
  for (const [label, av, bv] of rows) lines.push(`${label}\uFF1A${av} \uFF5C ${bv}`);
  return lines.join("\n");
}
function banText(user, tz) {
  if (user.bans_public === false) {
    return [
      `\u5C01\u7981\u8BB0\u5F55 \xB7 ${user.name || `\u7528\u6237 #${user.id}`}`,
      "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
      `\u7528\u6237 ID\uFF1A#${user.id}`,
      "\u8BE5\u7528\u6237\u672A\u516C\u5F00\u5C01\u7981\u4FE1\u606F\uFF0C\u65E0\u6CD5\u67E5\u8BE2\u5C01\u7981\u8BB0\u5F55\u3002"
    ].join("\n");
  }
  const hasCurrent = user.ban != null && user.ban !== false && user.ban !== "";
  const lines = [
    `\u5C01\u7981\u8BB0\u5F55 \xB7 ${user.name || `\u7528\u6237 #${user.id}`}`,
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    `\u7528\u6237 ID\uFF1A#${user.id}`,
    `\u5F53\u524D\u72B6\u6001\uFF1A${user.banned ? "\u5C01\u7981\u4E2D" : "\u6B63\u5E38"}`,
    "\u3010\u5F53\u524D\u5C01\u7981\u3011",
    hasCurrent ? `\xB7 ${formatBanValue(user.ban, tz)}` : "\u6CA1\u6709\u5F53\u524D\u5C01\u7981\u8BB0\u5F55\u3002"
  ];
  const history = Array.isArray(user.bans) ? user.bans.slice(0, 6) : [];
  lines.push("\u3010\u5386\u53F2\u8BB0\u5F55\u3011");
  if (!history.length) lines.push("\u6682\u65E0\u516C\u5F00\u5386\u53F2\u5C01\u7981\u8BB0\u5F55\u3002");
  history.forEach((item, i) => lines.push(`${i + 1}. ${formatBanValue(item, tz)}`));
  return lines.join("\n");
}
function applyPlayer(ctx, config, api) {
  const tz = config.timezone;
  withOutputOptions(ctx.command("\u67E5\u8BE2tv [userId:string]", "\u67E5\u8BE2 TruckverseMP \u73A9\u5BB6\u6863\u6848")).usage("\u793A\u4F8B\uFF1A\u67E5\u8BE2tv 21\uFF1B\u5DF2\u7ED1\u5B9A\u65F6\u53EF\u7701\u7565 ID\uFF1A\u67E5\u8BE2tv").action(async ({ session, options }, userId) => {
    if (!session) return;
    const target = await resolveTargets(ctx, session, userId);
    if (target.error) return target.error;
    if (!target.ids?.length) return;
    return await deliverTargets(session, target.ids, async (id) => {
      let user;
      try {
        user = await api.getUser(id);
      } catch (e) {
        return apiErrorText(e, `\u6CA1\u6709\u627E\u5230\u7528\u6237 #${id}\uFF0C\u8BF7\u68C0\u67E5 ID \u662F\u5426\u6B63\u786E\u3002`);
      }
      if (!user?.id) return `\u6CA1\u6709\u627E\u5230\u7528\u6237 #${id}\uFF0C\u8BF7\u68C0\u67E5 ID \u662F\u5426\u6B63\u786E\u3002`;
      const wantsImage = imageExpected(config, options, "query");
      let avatar = "";
      let badgeIcons = [];
      if (wantsImage) {
        const badges = Array.isArray(user.badges) ? user.badges.slice(0, 8) : [];
        const [avatarData, icons] = await Promise.all([
          (async () => {
            if (!config.showAvatars) return "";
            const primary = user.avatar ? await api.getImage(user.avatar) : "";
            return primary || await api.getImage("/truckverse-icon.png");
          })(),
          Promise.all(badges.map((badge) => badge.icon ? api.getImage(badge.icon) : Promise.resolve("")))
        ]);
        avatar = avatarData;
        badgeIcons = icons;
      }
      return deliver(ctx, config, session, {
        kind: "query",
        options,
        text: playerText(user, tz),
        image: () => playerCard(user, tz, avatar, badgeIcons),
        caption: `\u67E5\u8BE2tv \xB7 ${user.name || "\u7528\u6237"} (#${id})`,
        buttons: [[
          btn("\u5B9A\u4F4Dtv", `\u5B9A\u4F4Dtv ${id}`, true),
          btn("\u8FD0\u8F93tv", `\u8FD0\u8F93tv ${id}`),
          btn("\u5C01\u7981tv", `\u5C01\u7981tv ${id}`),
          btn("\u5237\u65B0", `\u67E5\u8BE2tv ${id}`),
          btn("\u83DC\u5355tv", "\u83DC\u5355tv")
        ]]
      });
    });
  });
  ctx.command("\u5B9A\u4F4Dtv [userId:string]", "\u67E5\u8BE2\u73A9\u5BB6\u5B9E\u65F6\u4F4D\u7F6E\uFF08\u4EC5\u56FE\u7247\u8F93\u51FA\uFF09").action(async ({ session }, userId) => {
    if (!session) return;
    const target = await resolveTargets(ctx, session, userId);
    if (target.error) return target.error;
    if (!target.ids?.length) return;
    return await deliverTargets(session, target.ids, async (id) => {
      let map;
      let user;
      try {
        const [m, u] = await Promise.all([api.getMap(), api.getUser(id)]);
        map = m;
        user = u;
      } catch (e) {
        return apiErrorText(e, `\u5B9A\u4F4D\u5931\u8D25\uFF1A\u6CA1\u6709\u627E\u5230\u7528\u6237 #${id}\u3002`);
      }
      if (!user?.id) return `\u6CA1\u6709\u627E\u5230\u7528\u6237 #${id}\uFF0C\u8BF7\u68C0\u67E5 ID \u662F\u5426\u6B63\u786E\u3002`;
      let found = null;
      for (const server of map?.servers || []) {
        const player = (server.players || []).find((p) => Number(p.account) === id);
        if (player) {
          found = { server, player };
          break;
        }
      }
      let mapView = null;
      let city = null;
      const wantsMap = !!found && config.map?.enabled !== false;
      if (found) {
        const tileBase = config.map?.tileBaseUrl;
        const [loadedMap, cities] = await Promise.all([
          wantsMap ? loadPositionMapView(api, config, found.player.x, found.player.z, found.player.heading).catch((error) => {
            ctx.logger("tvmp").warn("\u5B9A\u4F4D\u5730\u56FE\u74E6\u7247\u52A0\u8F7D\u5931\u8D25\uFF1A%s", error?.message || error);
            return null;
          }) : Promise.resolve(null),
          tileBase ? api.getMapCities(tileBase).catch((error) => {
            ctx.logger("tvmp").warn("\u5B9A\u4F4D\u57CE\u5E02\u6570\u636E\u52A0\u8F7D\u5931\u8D25\uFF1A%s", error?.message || error);
            return [];
          }) : Promise.resolve([])
        ]);
        mapView = loadedMap;
        city = findNearestCity(cities, found.player.x, found.player.z);
      }
      const view = found ? {
        id,
        name: found.player.name || user.name,
        online: true,
        serverCode: found.server.code,
        serverName: found.server.name,
        speed: found.player.speed,
        heading: found.player.heading,
        x: found.player.x,
        z: found.player.z,
        snapshot: map.t,
        lastSeen: user.last_seen,
        map: mapView,
        mapUnavailable: wantsMap && !mapView,
        city
      } : { id, name: user.name, online: false, snapshot: map?.t, lastSeen: user.last_seen };
      const result = await deliver(ctx, config, session, {
        kind: "position",
        imageOnly: true,
        text: "",
        image: () => positionCard(view, tz),
        caption: `\u5B9A\u4F4Dtv \xB7 ${view.name || "\u7528\u6237"} (#${id})${city ? ` \xB7 ${city.name}` : ""}`,
        buttons: [[
          btn("\u67E5\u8BE2tv", `\u67E5\u8BE2tv ${id}`, true),
          btn("\u5728\u7EBFtv", "\u5728\u7EBFtv"),
          btn("\u5237\u65B0", `\u5B9A\u4F4Dtv ${id}`),
          btn("\u83DC\u5355tv", "\u83DC\u5355tv")
        ]]
      });
      if (result === false) {
        return "\u5B9A\u4F4Dtv \u4EC5\u652F\u6301\u56FE\u7247\u8F93\u51FA\uFF0C\u4F46\u56FE\u7247\u6E32\u67D3\u5931\u8D25\u3002\u8BF7\u786E\u8BA4\u5DF2\u542F\u7528 puppeteer \u670D\u52A1\uFF0C\u5E76\u67E5\u770B\u63D2\u4EF6\u65E5\u5FD7\u3002";
      }
      return result;
    });
  });
  withOutputOptions(ctx.command("\u5728\u7EBFtv [server:string] [page:string]", "\u67E5\u770B\u5F53\u524D\u5728\u7EBF\u73A9\u5BB6")).usage("\u793A\u4F8B\uFF1A\u5728\u7EBFtv\uFF1B\u5728\u7EBFtv TV\uFF1B\u5728\u7EBFtv TV 2").action(async ({ session, options }, serverArg, pageArg) => {
    if (!session) return;
    let filter = (serverArg || "").trim();
    let rawPage = pageArg;
    if (filter && !rawPage && /^\d+$/.test(filter)) {
      rawPage = filter;
      filter = "";
    }
    let map;
    try {
      map = await api.getMap();
    } catch (e) {
      return apiErrorText(e);
    }
    const allServers = Array.isArray(map?.servers) ? map.servers : [];
    const matched = filter ? allServers.filter((s) => {
      const q = filter.toLowerCase();
      return String(s.code || "").toLowerCase() === q || String(s.code || "").toLowerCase().includes(q) || String(s.name || "").toLowerCase().includes(q);
    }) : allServers;
    if (filter && !matched.length) {
      return `\u6CA1\u6709\u627E\u5230\u670D\u52A1\u5668\u300C${filter}\u300D\u3002\u5F53\u524D\u53EF\u7528\u4EE3\u7801\uFF1A${allServers.map((s) => s.code).join("\u3001") || "\u2014"}`;
    }
    const allRows = [];
    for (const server of matched) {
      for (const p of server.players || []) {
        allRows.push({ id: Number(p.account), name: p.name || "\u2014", server: server.code || server.name || "\u2014", speed: Number(p.speed) || 0 });
      }
    }
    allRows.sort((a, b) => String(a.server).localeCompare(String(b.server)) || String(a.name).localeCompare(String(b.name)));
    const slice = paginate(allRows, rawPage, config.pageSize);
    if (slice.error) return slice.error;
    const label = !filter ? "\u5168\u90E8\u670D\u52A1\u5668" : matched.length === 1 ? matched[0].name || matched[0].code : filter;
    const counts = matched.map((s) => ({ code: s.code || "\u2014", name: s.name || "\u2014", players: (s.players || []).length }));
    const text = onlineText({
      label,
      counts,
      rows: slice.items,
      total: slice.total,
      page: slice.page,
      pageCount: slice.pageCount,
      snapshot: map.t,
      tz
    });
    return deliver(ctx, config, session, {
      kind: "online",
      options,
      text,
      image: () => playerTableCard({
        title: `\u5728\u7EBF\u73A9\u5BB6 \xB7 ${label}`,
        subtitle: `\u5730\u56FE\u5FEB\u7167 ${formatDateTime(map.t, tz)} \xB7 ${slice.total} \u4EBA\u5728\u7EBF${matched.length > 1 ? " \xB7 \u5168\u90E8\u670D\u52A1\u5668" : ""}`,
        rows: slice.items,
        total: slice.total,
        page: slice.page,
        pageCount: slice.pageCount,
        stamp: `${slice.total} ONLINE`,
        snapshot: map.t,
        timeZone: tz
      }),
      caption: `\u5728\u7EBFtv \xB7 ${slice.total} \u4EBA\u5728\u7EBF`,
      buttons: [[
        btn("\u5237\u65B0", filter ? `\u5728\u7EBFtv ${filter} ${slice.page}` : `\u5728\u7EBFtv ${slice.page}`, true),
        btn("\u7EDF\u8BA1tv", "\u7EDF\u8BA1tv"),
        btn("\u670D\u52A1\u5668tv", "\u670D\u52A1\u5668tv"),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ]]
    });
  });
  withOutputOptions(ctx.command("\u627E\u73A9\u5BB6tv <...keyword:string>", "\u6309\u540D\u79F0\u641C\u7D22\u5728\u7EBF\u73A9\u5BB6")).usage("\u793A\u4F8B\uFF1A\u627E\u73A9\u5BB6tv hcc\uFF1B\u652F\u6301\u5305\u542B\u7A7A\u683C\u7684\u540D\u79F0").action(async ({ session, options }, ...keywords) => {
    if (!session) return;
    const keyword = keywords.join(" ").trim();
    if (!keyword) return "\u8BF7\u63D0\u4F9B\u8981\u641C\u7D22\u7684\u5728\u7EBF\u73A9\u5BB6\u540D\u79F0\u5173\u952E\u8BCD\uFF0C\u4F8B\u5982\uFF1A\u627E\u73A9\u5BB6tv hcc";
    let map;
    try {
      map = await api.getMap();
    } catch (e) {
      return apiErrorText(e);
    }
    const q = keyword.toLowerCase();
    const matches = [];
    for (const server of map?.servers || []) {
      for (const p of server.players || []) {
        if (String(p.name || "").toLowerCase().includes(q) || String(p.account) === keyword) {
          matches.push({ id: Number(p.account), name: p.name || "\u2014", server: server.code || server.name || "\u2014", speed: Number(p.speed) || 0 });
        }
      }
    }
    matches.sort((a, b) => String(a.name).localeCompare(String(b.name)));
    if (!matches.length) {
      return `\u5F53\u524D\u6CA1\u6709\u5728\u7EBF\u73A9\u5BB6\u5339\u914D\u300C${keyword}\u300D\u3002API \u4E0D\u652F\u6301\u641C\u7D22\u79BB\u7EBF\u6CE8\u518C\u7528\u6237\uFF0C\u53EA\u80FD\u6309\u5728\u7EBF\u5730\u56FE\u7B5B\u9009\u3002`;
    }
    const shown = matches.slice(0, 20);
    const textLines = [
      `\u5728\u7EBF\u73A9\u5BB6\u641C\u7D22 \xB7 ${keyword}`,
      "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
      `\u5FEB\u7167\u65F6\u95F4\uFF1A${formatDateTime(map.t, tz)}`,
      `\u5339\u914D ${matches.length} \u4EBA${matches.length > shown.length ? `\uFF0C\u4EC5\u663E\u793A\u524D ${shown.length} \u4EBA` : ""}`,
      "\u3010\u5339\u914D\u7ED3\u679C\u3011",
      ...shown.map((r) => `#${r.id} ${r.name} \u2014 ${r.server} \xB7 ${formatNum(r.speed, 0)} km/h`)
    ];
    if (shown.length === 1) textLines.push(`\u53EF\u53D1\u9001\u300C\u67E5\u8BE2tv ${shown[0].id}\u300D\u67E5\u770B\u5B8C\u6574\u8D44\u6599\u3002`);
    return deliver(ctx, config, session, {
      kind: "find",
      options,
      text: textLines.join("\n"),
      image: () => playerTableCard({
        title: `\u5728\u7EBF\u641C\u7D22 \xB7 ${keyword}`,
        subtitle: `\u5339\u914D ${matches.length} \u4EBA${matches.length > shown.length ? ` \xB7 \u4EC5\u663E\u793A\u524D ${shown.length} \u4EBA` : ""}`,
        rows: shown,
        total: matches.length,
        page: 1,
        pageCount: 1,
        stamp: `${matches.length} FOUND`,
        snapshot: map.t,
        timeZone: tz
      }),
      caption: `\u627E\u73A9\u5BB6tv \xB7 ${keyword}`,
      buttons: shown.length === 1 ? [[btn("\u67E5\u8BE2tv", `\u67E5\u8BE2tv ${shown[0].id}`, true), btn("\u5B9A\u4F4Dtv", `\u5B9A\u4F4Dtv ${shown[0].id}`), btn("\u83DC\u5355tv", "\u83DC\u5355tv")]] : [[btn("\u5728\u7EBFtv", "\u5728\u7EBFtv", true), btn("\u83DC\u5355tv", "\u83DC\u5355tv")]]
    });
  });
  withOutputOptions(ctx.command("\u5BF9\u6BD4tv <userA:string> <userB:string>", "\u5BF9\u6BD4\u4E24\u4F4D\u73A9\u5BB6")).usage("\u793A\u4F8B\uFF1A\u5BF9\u6BD4tv 21 94").action(async ({ session, options }, rawA, rawB) => {
    if (!session) return;
    const a = normalizeId(rawA);
    const b = normalizeId(rawB);
    if (!a || !b) return "\u8BF7\u63D0\u4F9B\u4E24\u4E2A\u6709\u6548\u7684\u7528\u6237 ID\uFF0C\u4F8B\u5982\uFF1A\u5BF9\u6BD4tv 21 94\u3002";
    let ua;
    let ub;
    try {
      ;
      [ua, ub] = await Promise.all([api.getUser(a), api.getUser(b)]);
    } catch (e) {
      return apiErrorText(e, `\u6CA1\u6709\u627E\u5230\u7528\u6237 #${a} \u6216 #${b}\uFF0C\u8BF7\u68C0\u67E5 ID\u3002`);
    }
    if (!ua?.id || !ub?.id) return `\u6CA1\u6709\u627E\u5230\u7528\u6237 #${a} \u6216 #${b}\uFF0C\u8BF7\u68C0\u67E5 ID\u3002`;
    return deliver(ctx, config, session, {
      kind: "compare",
      options,
      text: compareText(ua, ub, tz),
      image: () => compareCard(ua, ub, tz),
      caption: `\u5BF9\u6BD4tv \xB7 ${ua.name || "#" + a} vs ${ub.name || "#" + b}`,
      buttons: [[
        btn("\u67E5\u8BE2 A", `\u67E5\u8BE2tv ${a}`, true),
        btn("\u67E5\u8BE2 B", `\u67E5\u8BE2tv ${b}`),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ]]
    });
  });
  withOutputOptions(ctx.command("\u8FD0\u8F93tv [userId:string] [page:string]", "\u67E5\u8BE2\u6700\u8FD1\u8FD0\u8F93\u8BB0\u5F55")).usage("\u793A\u4F8B\uFF1A\u8FD0\u8F93tv 21\uFF1B\u8FD0\u8F93tv 21 2").action(async ({ session, options }, userId, pageArg) => {
    if (!session) return;
    const target = await resolveTargets(ctx, session, userId);
    if (target.error) return target.error;
    if (!target.ids?.length) return;
    return await deliverTargets(session, target.ids, async (id) => {
      let user;
      try {
        user = await api.getUser(id);
      } catch (e) {
        return apiErrorText(e, `\u6CA1\u6709\u627E\u5230\u7528\u6237 #${id}\u3002`);
      }
      const all = Array.isArray(user?.deliveries) ? user.deliveries : [];
      if (!all.length) {
        return `${user.name || `\u7528\u6237 #${id}`} \u5F53\u524D\u6CA1\u6709\u516C\u5F00\u7684\u6700\u8FD1\u8FD0\u8F93\u8BB0\u5F55\u3002`;
      }
      const slice = paginate(all, pageArg, config.pageSize);
      if (slice.error) return slice.error;
      const lines = [
        `\u8FD0\u8F93\u8BB0\u5F55 \xB7 ${user.name || `\u7528\u6237 #${id}`}`,
        "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
        `\u7528\u6237 ID\uFF1A#${id}`,
        `\u6700\u8FD1\u8FD0\u8F93\uFF1A\u5171 ${all.length} \u6761`,
        pagerText(slice.page, slice.pageCount, slice.total, "\u6761"),
        "\u3010\u6700\u8FD1\u8FD0\u8F93\u3011"
      ];
      slice.items.forEach((d, i) => {
        lines.push(`${String(slice.offset + i + 1).padStart(2, "0")}. ${formatDateTime(d.at, tz)} \xB7 ${d.cargo || "\u8D27\u7269"}`);
        lines.push(`    ${d.src || "?"} \u2192 ${d.dst || "?"} \xB7 ${formatDistance(d.distance_km)} \xB7 \u6536\u5165 ${formatNum(d.revenue)} \xB7 ${formatMass(d.mass_t)} \xB7 ${d.server || "\u2014"}`);
      });
      return deliver(ctx, config, session, {
        kind: "delivery",
        options,
        text: lines.join("\n"),
        image: () => deliveryCard(user, slice.items, slice.page, slice.pageCount, slice.total, slice.pageSize, tz),
        caption: `\u8FD0\u8F93tv \xB7 ${user.name || "\u7528\u6237"} (#${id}) \u7B2C ${slice.page}/${slice.pageCount} \u9875`,
        buttons: [[
          btn("\u67E5\u8BE2tv", `\u67E5\u8BE2tv ${id}`, true),
          btn("\u5237\u65B0", `\u8FD0\u8F93tv ${id} ${slice.page}`),
          ...slice.page < slice.pageCount ? [btn("\u4E0B\u4E00\u9875", `\u8FD0\u8F93tv ${id} ${slice.page + 1}`)] : [],
          btn("\u83DC\u5355tv", "\u83DC\u5355tv")
        ]]
      });
    });
  });
  withOutputOptions(ctx.command("\u5C01\u7981tv [userId:string]", "\u67E5\u8BE2\u516C\u5F00\u5C01\u7981\u8BB0\u5F55")).action(async ({ session, options }, userId) => {
    if (!session) return;
    const target = await resolveTargets(ctx, session, userId);
    if (target.error) return target.error;
    if (!target.ids?.length) return;
    return await deliverTargets(session, target.ids, async (id) => {
      let user;
      try {
        user = await api.getUser(id);
      } catch (e) {
        return apiErrorText(e, `\u6CA1\u6709\u627E\u5230\u7528\u6237 #${id}\u3002`);
      }
      return deliver(ctx, config, session, {
        kind: "ban",
        options,
        text: banText(user, tz),
        image: () => banCard(user, tz),
        caption: `\u5C01\u7981tv \xB7 ${user.name || "\u7528\u6237"} (#${id})`,
        buttons: [[
          btn("\u67E5\u8BE2tv", `\u67E5\u8BE2tv ${id}`, true),
          btn("\u5237\u65B0", `\u5C01\u7981tv ${id}`),
          btn("\u83DC\u5355tv", "\u83DC\u5355tv")
        ]]
      });
    });
  });
}

// src/commands/platform.ts
function serverFlagsText(server) {
  return [
    `\u78B0\u649E\uFF1A${server.collisions ? "\u5F00\u542F" : "\u5173\u95ED"}`,
    `\u9650\u901F\uFF1A${server.speed_limit ? String(server.speed_limit) : "\u4E0D\u9650"}`,
    `\u57CE\u5E02\u9650\u901F\uFF1A${server.speed_limit_city || "\u2014"}`,
    `\u6302\u673A\u8E22\u51FA\uFF1A${server.afk_kick ? "\u662F" : "\u5426"}`,
    `\u5C0F\u8F66\uFF1A${server.cars_for_players ? "\u53EF\u7528" : "\u4E0D\u53EF\u7528"}`,
    `\u8B66\u5BDF\uFF1A${server.police_for_players ? "\u53EF\u7528" : "\u4E0D\u53EF\u7528"}`,
    `\u6D3B\u52A8\u670D\uFF1A${server.event ? "\u662F" : "\u5426"}`,
    `ProMods\uFF1A${server.promods ? "\u662F" : "\u5426"}`
  ].join(" \xB7 ");
}
function serverText(servers, query) {
  const lines = ["\u670D\u52A1\u5668\u72B6\u6001", "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501"];
  lines.push(query ? `\u5339\u914D\u300C${query}\u300D\uFF1A${servers.length} \u4E2A\u670D\u52A1\u5668` : `\u5171 ${servers.length} \u4E2A\u670D\u52A1\u5668`);
  lines.push("\u3010\u670D\u52A1\u5668\u3011");
  for (const s of servers) {
    lines.push(`${s.online ? "\u25CF \u5728\u7EBF" : "\u25CB \u79BB\u7EBF"} ${s.code || "\u2014"} \xB7 ${s.name || "\u2014"}`);
    lines.push(`  \u4EBA\u6570\uFF1A${formatNum(s.players)} / ${formatNum(s.max_players)} \xB7 \u6392\u961F\uFF1A${formatNum(s.queue)} \xB7 \u5CF0\u503C\uFF1A${formatNum(s.peak)} \xB7 \u6E38\u620F\u5185\u65F6\u95F4\uFF1A${s.game_time || "\u2014"} \xB7 \u8FD0\u884C\uFF1A${formatDuration(s.uptime_s)}`);
    lines.push(`  ${serverFlagsText(s)}`);
    if (s.desc) lines.push(`  \u63CF\u8FF0\uFF1A${s.desc}`);
  }
  return lines.join("\n");
}
function statsText(stats) {
  return [
    "TruckverseMP \u7AD9\u70B9\u7EDF\u8BA1",
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    `\u5F53\u524D\u5728\u7EBF\u73A9\u5BB6\uFF1A${formatNum(stats.players_online)}`,
    `\u4ECA\u65E5\u5CF0\u503C\u5728\u7EBF\uFF1A${formatNum(stats.peak_today)}`,
    `\u5728\u7EBF\u670D\u52A1\u5668\uFF1A${formatNum(stats.servers_online)} / ${formatNum(stats.servers)}`,
    `\u6CE8\u518C\u7528\u6237\uFF1A${formatNum(stats.users)}`,
    `VTC \u8F66\u961F\uFF1A${formatNum(stats.vtcs)}`,
    `\u5F85\u5F00\u59CB\u6D3B\u52A8\uFF1A${formatNum(stats.events_upcoming)}`,
    `\u7D2F\u8BA1\u8FD0\u8F93\uFF1A${formatNum(stats.deliveries)} \u6B21`,
    `\u7D2F\u8BA1\u91CC\u7A0B\uFF1A${formatDistance(stats.distance_km)}`
  ].join("\n");
}
function versionText(version) {
  const ets2 = Array.isArray(version.ets2) ? version.ets2.join(" / ") : "\u2014";
  const lines = [
    `TruckverseMP ${version.tvmp || ""} \u7248\u672C\u4FE1\u606F`.trim(),
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    `\u5BA2\u6237\u7AEF\u7248\u672C\uFF1A${version.tvmp || "\u2014"}`,
    `\u542F\u52A8\u5668\u7248\u672C\uFF1A${version.launcher || "\u2014"}`,
    `\u53D1\u5E03\u65E5\u671F\uFF1A${version.released || "\u2014"}`,
    `\u652F\u6301 ETS2 \u7248\u672C\uFF1A${ets2}`,
    `\u4E0B\u8F7D\u5730\u5740\uFF1A${version.download || "\u6682\u672A\u63D0\u4F9B"}`
  ];
  const notes = Array.isArray(version.notes) ? version.notes : [];
  if (notes.length) {
    lines.push("\u3010\u66F4\u65B0\u65E5\u5FD7\u3011");
    notes.slice(0, 10).forEach((n) => lines.push(`\xB7 ${n}`));
  }
  return lines.join("\n");
}
function rankingText(kindLabel, periodLabel, items, page, pageCount, total) {
  const lines = [
    `${kindLabel}${periodLabel}\u6392\u884C`,
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    pagerText(page, pageCount, total, "\u6761"),
    "\u3010\u6392\u884C\u699C\u3011"
  ];
  for (const item of items) {
    const p = item.profile || {};
    const tag = p.tag ? ` [${p.tag}]` : "";
    const pos = p.position?.name ? ` \xB7 ${p.position.name}` : "";
    lines.push(`#${item.rank} ${p.name || "\u2014"}${tag}${pos} \u2014 ${formatNum(item.deliveries)} \u6B21 \xB7 ${formatDistance(item.distance_km)}`);
  }
  return lines.join("\n");
}
function rankingHighlightText(kindLabel, periodLabel, label, item) {
  const p = item.profile || {};
  return [
    `${label} \xB7 ${kindLabel}${periodLabel}`,
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    `\u540D\u79F0\uFF1A${p.name || "\u2014"}${p.tag ? ` [${p.tag}]` : ""}`,
    `ID\uFF1A#${p.id}`,
    `\u6392\u540D\uFF1A#${item.rank}`,
    `\u8FD0\u8F93\u6B21\u6570\uFF1A${formatNum(item.deliveries)}`,
    `\u91CC\u7A0B\uFF1A${formatDistance(item.distance_km)}`,
    p.position?.name ? `\u804C\u4F4D\uFF1A${p.position.name}` : ""
  ].filter(Boolean).join("\n");
}
function rankingButtons(kind, period, page, pageCount) {
  const pageCmd = `\u6392\u884Ctv ${kind === "players" ? "\u73A9\u5BB6" : "\u8F66\u961F"} ${period === "month" ? "\u672C\u6708" : "\u603B\u699C"} ${page}`;
  const buttons = [];
  if (page < pageCount) buttons.push(btn("\u4E0B\u4E00\u9875", `\u6392\u884Ctv ${kind === "players" ? "\u73A9\u5BB6" : "\u8F66\u961F"} ${period === "month" ? "\u672C\u6708" : "\u603B\u699C"} ${page + 1}`));
  if (kind === "players" && period === "month") buttons.push(btn("\u73A9\u5BB6\u603B\u699C", "\u6392\u884Ctv \u73A9\u5BB6 \u603B\u699C"));
  else if (kind === "players") buttons.push(btn("\u73A9\u5BB6\u672C\u6708", "\u6392\u884Ctv \u73A9\u5BB6 \u672C\u6708"));
  else if (period === "month") buttons.push(btn("\u8F66\u961F\u603B\u699C", "\u6392\u884Ctv \u8F66\u961F \u603B\u699C"));
  else buttons.push(btn("\u8F66\u961F\u672C\u6708", "\u6392\u884Ctv \u8F66\u961F \u672C\u6708"));
  if (kind === "players") buttons.push(btn("\u8F66\u961F\u6708\u699C", "\u6392\u884Ctv \u8F66\u961F \u672C\u6708"));
  else buttons.push(btn("\u73A9\u5BB6\u6708\u699C", "\u6392\u884Ctv \u73A9\u5BB6 \u672C\u6708"));
  buttons.push(btn("\u5237\u65B0", pageCmd), btn("\u83DC\u5355tv", "\u83DC\u5355tv"));
  return [buttons.slice(0, 5)];
}
function applyPlatform(ctx, config, api) {
  const tz = config.timezone;
  withOutputOptions(ctx.command("\u670D\u52A1\u5668tv [query:string]", "\u67E5\u8BE2\u670D\u52A1\u5668\u5B9E\u65F6\u72B6\u6001")).usage("\u793A\u4F8B\uFF1A\u670D\u52A1\u5668tv\uFF1B\u670D\u52A1\u5668tv TV").action(async ({ session, options }, query) => {
    if (!session) return;
    let all;
    try {
      all = await api.getServers();
    } catch (e) {
      return apiErrorText(e);
    }
    const servers = Array.isArray(all) ? all : [];
    const q = (query || "").trim();
    let matched = servers;
    if (q) {
      const lower = q.toLowerCase();
      const exact = servers.filter((s) => String(s.code || "").toLowerCase() === lower);
      matched = exact.length ? exact : servers.filter((s) => String(s.code || "").toLowerCase().includes(lower) || String(s.name || "").toLowerCase().includes(lower));
      if (!matched.length) {
        return `\u6CA1\u6709\u627E\u5230\u5339\u914D\u300C${q}\u300D\u7684\u670D\u52A1\u5668\u3002\u53EF\u7528\u4EE3\u7801\uFF1A${servers.map((s) => s.code).join("\u3001") || "\u2014"}`;
      }
    }
    const label = q ? `\u300C${q}\u300D` : "";
    return deliver(ctx, config, session, {
      kind: "server",
      options,
      text: serverText(matched, q),
      image: () => serverCard(matched, q, tz),
      caption: `\u670D\u52A1\u5668tv \xB7 ${matched.length} \u4E2A\u670D\u52A1\u5668${label}`,
      buttons: [[
        btn("\u5237\u65B0", q ? `\u670D\u52A1\u5668tv ${q}` : "\u670D\u52A1\u5668tv", true),
        btn("\u7EDF\u8BA1tv", "\u7EDF\u8BA1tv"),
        btn("\u7248\u672Ctv", "\u7248\u672Ctv"),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ]]
    });
  });
  withOutputOptions(ctx.command("\u7EDF\u8BA1tv", "\u67E5\u770B TruckverseMP \u7AD9\u70B9\u7EDF\u8BA1")).action(async ({ session, options }) => {
    if (!session) return;
    let stats;
    try {
      stats = await api.getStats();
    } catch (e) {
      return apiErrorText(e);
    }
    return deliver(ctx, config, session, {
      kind: "stats",
      options,
      text: statsText(stats),
      image: () => statsCard(stats, tz),
      caption: "\u7EDF\u8BA1tv \xB7 TruckverseMP \u7AD9\u70B9\u603B\u4F53\u7EDF\u8BA1",
      buttons: [[
        btn("\u670D\u52A1\u5668tv", "\u670D\u52A1\u5668tv", true),
        btn("\u6392\u884Ctv", "\u6392\u884Ctv"),
        btn("\u5237\u65B0", "\u7EDF\u8BA1tv"),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ]]
    });
  });
  withOutputOptions(ctx.command("\u7248\u672Ctv", "\u67E5\u770B\u5BA2\u6237\u7AEF\u4E0E\u542F\u52A8\u5668\u7248\u672C")).action(async ({ session, options }) => {
    if (!session) return;
    let version;
    try {
      version = await api.getVersion();
    } catch (e) {
      return apiErrorText(e);
    }
    const buttons = [];
    if (version.download && /^https?:\/\//i.test(version.download)) {
      buttons.push(linkBtn("\u6253\u5F00\u4E0B\u8F7D\u5730\u5740", version.download, true));
    }
    buttons.push(btn("\u5237\u65B0", "\u7248\u672Ctv"), btn("\u7EDF\u8BA1tv", "\u7EDF\u8BA1tv"), btn("\u83DC\u5355tv", "\u83DC\u5355tv"));
    return deliver(ctx, config, session, {
      kind: "version",
      options,
      text: versionText(version),
      image: () => versionCard(version, tz),
      caption: `\u7248\u672Ctv \xB7 TruckverseMP ${version.tvmp || ""}`.trim(),
      buttons: [buttons]
    });
  });
  withOutputOptions(ctx.command("\u6392\u884Ctv [kind:string] [period:string] [page:string]", "\u67E5\u770B\u73A9\u5BB6 / \u8F66\u961F\u6392\u884C\u699C")).option("me", "-m, --me \u67E5\u8BE2\u5DF2\u7ED1\u5B9A\u73A9\u5BB6\u5728\u699C\u5355\u4E2D\u7684\u540D\u6B21").option("id", "--id <id> \u67E5\u8BE2\u6307\u5B9A\u73A9\u5BB6\u6216\u8F66\u961F\u5728\u699C\u5355\u4E2D\u7684\u540D\u6B21").usage("\u793A\u4F8B\uFF1A\u6392\u884Ctv\uFF1B\u6392\u884Ctv \u73A9\u5BB6 \u603B\u699C\uFF1B\u6392\u884Ctv \u8F66\u961F \u672C\u6708 2\uFF1B\u6392\u884Ctv \u73A9\u5BB6 \u672C\u6708 -m\uFF1B\u6392\u884Ctv \u73A9\u5BB6 \u603B\u699C --id 21").action(async ({ session, options }, kindArg, periodArg, pageArg) => {
    if (!session) return;
    const kindRaw = (kindArg || "\u73A9\u5BB6").trim().toLowerCase();
    const periodRaw = (periodArg || "\u672C\u6708").trim().toLowerCase();
    const kind = ["\u73A9\u5BB6", "player", "players", "\u7528\u6237"].includes(kindRaw) ? "players" : ["\u8F66\u961F", "vtc", "vtcs"].includes(kindRaw) ? "vtcs" : null;
    const period = ["\u672C\u6708", "\u6708", "\u6708\u699C", "month", "monthly"].includes(periodRaw) ? "month" : ["\u603B\u699C", "\u603B", "\u5168\u90E8", "all"].includes(periodRaw) ? "all" : null;
    if (!kind) return "\u699C\u5355\u7C7B\u578B\u53EA\u80FD\u662F\u300C\u73A9\u5BB6\u300D\u6216\u300C\u8F66\u961F\u300D\uFF0C\u4F8B\u5982\uFF1A\u6392\u884Ctv \u73A9\u5BB6 \u672C\u6708\u3002";
    if (!period) return "\u699C\u5355\u5468\u671F\u53EA\u80FD\u662F\u300C\u672C\u6708\u300D\u6216\u300C\u603B\u699C\u300D\uFF0C\u4F8B\u5982\uFF1A\u6392\u884Ctv \u73A9\u5BB6 \u603B\u699C\u3002";
    if (options.me && options.id) return "\u4E0D\u80FD\u540C\u65F6\u4F7F\u7528 -m \u548C --id\u3002";
    const kindLabel = kind === "players" ? "\u73A9\u5BB6" : "\u8F66\u961F";
    const periodLabel = period === "month" ? "\u672C\u6708" : "\u603B\u699C";
    let all;
    try {
      all = await api.getRankingAll(kind, period);
    } catch (e) {
      return apiErrorText(e);
    }
    if (!all.length) return `${kindLabel}${periodLabel}\u699C\u5355\u6682\u65E0\u6570\u636E\u3002`;
    let highlight;
    if (options.me) {
      if (kind !== "players") return "-m \u4EC5\u9002\u7528\u4E8E\u73A9\u5BB6\u699C\uFF1B\u8F66\u961F\u699C\u8BF7\u4F7F\u7528 --id <VTC ID>\u3002";
      const target = await resolveTarget(ctx, session, void 0);
      if (target.error) return target.error;
      const item = all.find((it) => Number(it.profile?.id) === target.id);
      highlight = item ? { item, label: "\u6211\u7684\u6392\u540D" } : void 0;
      if (!item) return `\u4F60\u7ED1\u5B9A\u7684\u73A9\u5BB6\uFF08#${target.id}\uFF09\u672A\u5728${kindLabel}${periodLabel}\u699C\u5355\u4E2D\u4E0A\u699C\u3002`;
    } else if (options.id != null && String(options.id).trim() !== "") {
      const id = normalizeId(options.id);
      if (!id) return "--id \u9700\u8981\u63D0\u4F9B\u6B63\u6574\u6570 ID\uFF0C\u4F8B\u5982\uFF1A\u6392\u884Ctv \u73A9\u5BB6 \u603B\u699C --id 21\u3002";
      const item = all.find((it) => Number(it.profile?.id) === id);
      if (!item) return `ID #${id} \u672A\u5728${kindLabel}${periodLabel}\u699C\u5355\u4E2D\u4E0A\u699C\u3002`;
      highlight = { item, label: `\u6307\u5B9A${kindLabel}` };
    }
    if (highlight) {
      const item = highlight.item;
      return deliver(ctx, config, session, {
        kind: "ranking",
        options,
        text: rankingHighlightText(kindLabel, periodLabel, highlight.label, item),
        image: () => rankingCard({
          kind,
          period,
          items: [item],
          total: all.length,
          page: 1,
          pageCount: 1,
          highlight,
          timeZone: tz
        }),
        caption: `${highlight.label} \xB7 ${kindLabel}${periodLabel} #${item.rank}`,
        buttons: [rankingButtons(kind, period, 1, 1)[0].slice(0, 4)]
      });
    }
    const slice = paginate(all, pageArg, config.pageSize);
    if (slice.error) return slice.error;
    return deliver(ctx, config, session, {
      kind: "ranking",
      options,
      text: rankingText(kindLabel, periodLabel, slice.items, slice.page, slice.pageCount, slice.total),
      image: () => rankingCard({
        kind,
        period,
        items: slice.items,
        total: slice.total,
        page: slice.page,
        pageCount: slice.pageCount,
        timeZone: tz
      }),
      caption: `${kindLabel}${periodLabel}\u6392\u884C \xB7 \u7B2C ${slice.page}/${slice.pageCount} \u9875`,
      buttons: rankingButtons(kind, period, slice.page, slice.pageCount)
    });
  });
}

// src/commands/vtc.ts
function vtcText(vtc, tz) {
  const detail = vtc;
  const memberCount = Array.isArray(vtc.members) ? vtc.members.length : vtc.members;
  const lines = [
    `VTC \u8F66\u961F\u6863\u6848 \xB7 ${vtc.name || "\u2014"}`,
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    `VTC ID\uFF1A#${vtc.id}`,
    `\u6807\u7B7E\uFF1A${vtc.tag || "\u2014"}`,
    `\u72B6\u6001\uFF1A${statusLabel(vtc.status)}`,
    `\u62DB\u52DF\uFF1A${vtc.recruiting ? "\u62DB\u52DF\u4E2D" : "\u672A\u62DB\u52DF"}`,
    `\u6210\u5458\u6570\uFF1A${formatNum(memberCount)}`,
    `\u521B\u5EFA\u65F6\u95F4\uFF1A${formatDateTime(vtc.created, tz)}`,
    `\u8BED\u8A00\uFF1A${vtc.language || "\u2014"}`,
    `\u53E3\u53F7\uFF1A${vtc.slogan || "\u2014"}`
  ];
  if (detail.about) lines.push(`\u7B80\u4ECB\uFF1A${detail.about}`);
  if (detail.owner?.name) lines.push(`\u8D1F\u8D23\u4EBA\uFF1A${detail.owner.name}`);
  if (detail.website) lines.push(`\u5B98\u7F51\uFF1A${detail.website}`);
  if (detail.requirements) lines.push(`\u52A0\u5165\u8981\u6C42\uFF1A${detail.requirements}`);
  if (detail.stats) lines.push(`\u7D2F\u8BA1\u8FD0\u8F93\uFF1A${Number(detail.stats.deliveries || 0)} \u6B21 \xB7 ${detail.stats.distance_km || 0} km \xB7 \u672C\u6708 ${detail.stats.month_km || 0} km`);
  const top = Array.isArray(detail.top_drivers) ? detail.top_drivers.slice(0, 3) : [];
  if (top.length) {
    lines.push("\u3010\u91CC\u7A0B\u699C\u524D\u5217\u3011");
    top.forEach((driver, i) => lines.push(`#${i + 1} ${driver.name || "\u2014"} (#${driver.id}) \u2014 ${driver.n || 0} \u6B21 \xB7 ${driver.km || 0} km`));
  }
  lines.push(`\u6210\u5458\u540D\u5355\u8BF7\u53D1\u9001\u300C\u8F66\u961F\u6210\u5458tv ${vtc.id}\u300D\u67E5\u770B\u3002`);
  return lines.join("\n");
}
function vtcListText(items, page, pageCount, total, note, tz) {
  const lines = [
    "VTC \u8F66\u961F\u5217\u8868",
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    `${note} \xB7 ${pagerText(page, pageCount, total, "\u4E2A")}`,
    "\u3010\u8F66\u961F\u3011"
  ];
  for (const vtc of items) {
    lines.push(`#${vtc.id} ${vtc.tag ? `[${vtc.tag}] ` : ""}${vtc.name || "\u2014"} \u2014 ${formatNum(vtc.members)} \u4EBA \xB7 ${statusLabel(vtc.status)} \xB7 ${vtc.recruiting ? "\u62DB\u52DF\u4E2D" : "\u672A\u62DB\u52DF"}`);
    if (vtc.slogan) lines.push(`  \u53E3\u53F7\uFF1A${vtc.slogan}`);
    if (vtc.created) lines.push(`  \u521B\u5EFA\uFF1A${formatDate(vtc.created, tz)}`);
  }
  lines.push("\u4F7F\u7528\u300C\u8F66\u961F\u67E5\u8BE2tv #ID\u300D\u67E5\u770B\u8BE6\u60C5\u3002");
  return lines.join("\n");
}
function applyVtc(ctx, config, api) {
  const tz = config.timezone;
  withOutputOptions(ctx.command("\u8F66\u961Ftv [page:string]", "\u67E5\u770B VTC \u8F66\u961F\u5217\u8868")).option("recruiting", "-r, --recruiting \u53EA\u663E\u793A\u62DB\u52DF\u4E2D\u7684\u8F66\u961F").option("official", "-o, --official \u53EA\u663E\u793A\u5B98\u65B9\u56E2\u961F").usage("\u793A\u4F8B\uFF1A\u8F66\u961Ftv\uFF1B\u8F66\u961Ftv 2\uFF1B\u8F66\u961Ftv -r\uFF1B\u8F66\u961Ftv -o").action(async ({ session, options }, pageArg) => {
    if (!session) return;
    let all;
    try {
      all = await api.getVtcAll();
    } catch (e) {
      return apiErrorText(e);
    }
    let filtered = all;
    const notes = [];
    if (options.recruiting) {
      filtered = filtered.filter((v) => v.recruiting);
      notes.push("\u62DB\u52DF\u4E2D");
    }
    if (options.official) {
      filtered = filtered.filter((v) => v.status === 2);
      notes.push("\u5B98\u65B9\u56E2\u961F");
    }
    const note = notes.length ? notes.join(" \xB7 ") : "\u5168\u90E8\u8F66\u961F";
    if (!filtered.length) return `\u5F53\u524D\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u8F66\u961F\uFF08${note}\uFF09\u3002`;
    const slice = paginate(filtered, pageArg, config.pageSize);
    if (slice.error) return slice.error;
    return deliver(ctx, config, session, {
      kind: "vtc",
      options,
      text: vtcListText(slice.items, slice.page, slice.pageCount, slice.total, note, tz),
      image: () => vtcListCard({
        items: slice.items,
        total: slice.total,
        page: slice.page,
        pageCount: slice.pageCount,
        filterNote: `\u7B5B\u9009\uFF1A${note}`,
        timeZone: tz
      }),
      caption: `\u8F66\u961Ftv \xB7 ${note} \xB7 \u7B2C ${slice.page}/${slice.pageCount} \u9875`,
      buttons: [[
        btn("\u5168\u90E8\u8F66\u961F", "\u8F66\u961Ftv"),
        btn("\u62DB\u52DF\u4E2D", "\u8F66\u961Ftv -r"),
        btn("\u5B98\u65B9\u56E2\u961F", "\u8F66\u961Ftv -o"),
        btn("\u5237\u65B0", `\u8F66\u961Ftv ${slice.page}${options.recruiting ? " -r" : ""}${options.official ? " -o" : ""}`),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ]]
    });
  });
  withOutputOptions(ctx.command("\u8F66\u961F\u67E5\u8BE2tv <...keyword:string>", "\u6309 ID / \u540D\u79F0 / \u6807\u7B7E\u67E5\u8BE2 VTC")).usage("\u793A\u4F8B\uFF1A\u8F66\u961F\u67E5\u8BE2tv #1\uFF1B\u8F66\u961F\u67E5\u8BE2tv TruckverseMP\uFF1B\u8F66\u961F\u67E5\u8BE2tv TVMP").action(async ({ session, options }, ...keywords) => {
    if (!session) return;
    const query = keywords.join(" ").trim();
    if (!query) return "\u8BF7\u63D0\u4F9B VTC ID \u6216\u5173\u952E\u8BCD\uFF0C\u4F8B\u5982\uFF1A\u8F66\u961F\u67E5\u8BE2tv #1 \u6216 \u8F66\u961F\u67E5\u8BE2tv TVMP";
    let all;
    try {
      all = await api.getVtcAll();
    } catch (e) {
      return apiErrorText(e);
    }
    let matches;
    if (/^#?\d+$/.test(query)) {
      const id = normalizeId(query);
      const exact = all.find((v) => Number(v.id) === id);
      if (exact) matches = [exact];
      else {
        const lower = query.toLowerCase();
        matches = all.filter((v) => String(v.tag || "").toLowerCase().includes(lower) || String(v.name || "").toLowerCase().includes(lower));
      }
    } else {
      const lower = query.toLowerCase();
      matches = all.filter((v) => String(v.tag || "").toLowerCase().includes(lower) || String(v.name || "").toLowerCase().includes(lower));
    }
    if (!matches.length) return `\u6CA1\u6709\u627E\u5230\u5339\u914D\u300C${query}\u300D\u7684 VTC \u8F66\u961F\u3002\u53EF\u53D1\u9001\u300C\u8F66\u961Ftv\u300D\u67E5\u770B\u5168\u90E8\u8F66\u961F\u3002`;
    if (matches.length > 1) {
      const pageSize = config.pageSize;
      const items = matches.slice(0, pageSize);
      const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
      const textLines = [
        `VTC \u641C\u7D22 \xB7 ${query}`,
        "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
        `\u5339\u914D ${matches.length} \u4E2A\u8F66\u961F${matches.length > items.length ? `\uFF0C\u4EC5\u663E\u793A\u524D ${items.length} \u4E2A` : ""}`,
        "\u3010\u5339\u914D\u7ED3\u679C\u3011",
        ...items.map((v) => `#${v.id} ${v.tag ? `[${v.tag}] ` : ""}${v.name || "\u2014"} \u2014 ${formatNum(v.members)} \u4EBA \xB7 ${v.recruiting ? "\u62DB\u52DF\u4E2D" : "\u672A\u62DB\u52DF"}`),
        "\u627E\u5230\u76EE\u6807\u540E\u4F7F\u7528\u300C\u8F66\u961F\u67E5\u8BE2tv #ID\u300D\u67E5\u770B\u8BE6\u60C5\u3002"
      ];
      return deliver(ctx, config, session, {
        kind: "vtcQuery",
        options,
        text: textLines.join("\n"),
        image: () => vtcListCard({
          items,
          total: matches.length,
          page: 1,
          pageCount,
          filterNote: `\u641C\u7D22\uFF1A${query} \xB7 \u53EA\u663E\u793A\u524D ${items.length} \u4E2A`,
          timeZone: tz
        }),
        caption: `\u8F66\u961F\u67E5\u8BE2tv \xB7 ${query} \xB7 \u5339\u914D ${matches.length} \u4E2A`,
        buttons: [[btn("\u5168\u90E8\u8F66\u961F", "\u8F66\u961Ftv", true), btn("\u83DC\u5355tv", "\u83DC\u5355tv")]]
      });
    }
    let vtc = matches[0];
    try {
      const detail = await api.getVtcOne(vtc.id);
      if (detail?.id) vtc = { ...vtc, ...detail };
    } catch {
    }
    const [logo, cover] = imageExpected(config, options, "vtcQuery") ? await Promise.all([api.getImage(vtc.logo), api.getImage(vtc.cover)]) : ["", ""];
    return deliver(ctx, config, session, {
      kind: "vtcQuery",
      options,
      text: vtcText(vtc, tz),
      image: () => vtcDetailCard(vtc, logo, cover, tz),
      caption: `\u8F66\u961F\u67E5\u8BE2tv \xB7 ${vtc.name || "VTC"} (#${vtc.id})`,
      buttons: [[
        btn("\u5168\u90E8\u8F66\u961F", "\u8F66\u961Ftv", true),
        btn("\u62DB\u52DFtv", "\u62DB\u52DFtv"),
        btn("\u5237\u65B0", `\u8F66\u961F\u67E5\u8BE2tv #${vtc.id}`),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ]]
    });
  });
}

// src/commands/content.ts
var EVENT_CATEGORIES = {
  "\u5168\u90E8": { key: "all", label: "\u5168\u90E8\u6D3B\u52A8" },
  "all": { key: "all", label: "\u5168\u90E8\u6D3B\u52A8" },
  "\u8FDB\u884C\u4E2D": { key: "active", label: "\u8FDB\u884C\u4E2D" },
  "active": { key: "active", label: "\u8FDB\u884C\u4E2D" },
  "\u5373\u5C06": { key: "upcoming", label: "\u5373\u5C06\u5F00\u59CB" },
  "upcoming": { key: "upcoming", label: "\u5373\u5C06\u5F00\u59CB" },
  "\u4ECA\u65E5": { key: "today", label: "\u4ECA\u65E5\u6D3B\u52A8" },
  "today": { key: "today", label: "\u4ECA\u65E5\u6D3B\u52A8" },
  "\u7CBE\u9009": { key: "featured", label: "\u7CBE\u9009\u6D3B\u52A8" },
  "featured": { key: "featured", label: "\u7CBE\u9009\u6D3B\u52A8" },
  "\u5DF2\u7ED3\u675F": { key: "past", label: "\u5DF2\u7ED3\u675F" },
  "past": { key: "past", label: "\u5DF2\u7ED3\u675F" }
};
function filterEvents(all, category, tz) {
  const now = Date.now() / 1e3;
  const today = dateKey(now, tz);
  const start = (event) => Number(event.start_at) || 0;
  const end = (event) => Number(event.end_at) || 0;
  let items = all;
  switch (category) {
    case "active":
      items = all.filter((e) => !e.cancelled && start(e) > 0 && start(e) <= now && (!end(e) || end(e) >= now));
      break;
    case "upcoming":
      items = all.filter((e) => !e.cancelled && start(e) > now);
      break;
    case "today":
      items = all.filter((e) => !e.cancelled && (dateKey(start(e), tz) === today || end(e) > 0 && dateKey(end(e), tz) === today));
      break;
    case "featured":
      items = all.filter((e) => !e.cancelled && e.featured);
      break;
    case "past":
      items = all.filter((e) => !e.cancelled && end(e) > 0 && end(e) < now);
      break;
    default:
      items = all;
  }
  const asc = ["active", "upcoming", "today", "featured"].includes(category);
  return [...items].sort((a, b) => asc ? start(a) - start(b) : start(b) - start(a));
}
function eventText(event, index, tz) {
  const times = [];
  if (event.meetup_at) times.push(`\u96C6\u5408 ${formatDateTimeShort(event.meetup_at, tz)}`);
  if (event.start_at) times.push(`\u5F00\u59CB ${formatDateTimeShort(event.start_at, tz)}`);
  if (event.end_at) times.push(`\u7ED3\u675F ${formatDateTimeShort(event.end_at, tz)}`);
  const depart = [event.depart_city, event.depart_place].filter(Boolean).join(" \xB7 ") || "\u5F85\u5B9A";
  const arrive = [event.arrive_city, event.arrive_place].filter(Boolean).join(" \xB7 ") || "\u5F85\u5B9A";
  const flags = [
    event.official ? "\u5B98\u65B9" : "",
    event.featured ? "\u7CBE\u9009" : "",
    event.cancelled ? "\u5DF2\u53D6\u6D88" : "",
    event.kind ? event.kind : ""
  ].filter(Boolean).join(" \xB7 ");
  const lines = [
    `${String(index + 1).padStart(2, "0")}. #${event.id} ${event.title || "\u6D3B\u52A8"}${flags ? ` [${flags}]` : ""}`,
    `    \u65F6\u95F4\uFF1A${times.join(" \xB7 ") || "\u5F85\u5B9A"}`,
    `    \u8DEF\u7EBF\uFF1A${depart} \u2192 ${arrive}${event.distance_km ? ` \xB7 ${formatDistance(event.distance_km)}` : ""}`,
    `    \u62A5\u540D\uFF1A${formatNum(event.going)} \u4EBA\uFF08\u53EF\u80FD ${formatNum(event.maybe)}\uFF09\xB7 VTC ${formatNum(event.vtcs)} \xB7 \u7EC4\u7EC7\u8005 ${event.organizer?.name || "\u2014"}`
  ];
  if (event.cancelled) lines.push("    \u8BE5\u6D3B\u52A8\u5DF2\u53D6\u6D88\u3002");
  return lines.join("\n");
}
function eventListText(items, categoryLabel, page, pageCount, total, tz) {
  const lines = [
    `TruckverseMP \u6D3B\u52A8 \xB7 ${categoryLabel}`,
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    pagerText(page, pageCount, total, "\u4E2A"),
    "\u3010\u6D3B\u52A8\u3011"
  ];
  if (!items.length) lines.push("\u5F53\u524D\u5206\u7C7B\u4E0B\u6682\u65E0\u6D3B\u52A8\u3002");
  items.forEach((event, i) => lines.push(eventText(event, i, tz)));
  return lines.join("\n");
}
function announcementText(items, page, pageCount, total, tz) {
  const lines = [
    "\u7AD9\u70B9\u516C\u544A",
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    pagerText(page, pageCount, total, "\u6761"),
    "\u3010\u516C\u544A\u3011"
  ];
  if (!items.length) lines.push("\u6682\u65E0\u516C\u544A\u3002");
  for (const a of items) {
    lines.push(`[${levelLabel(a.level)}] ${formatDateTime(a.created, tz)}`);
    lines.push(a.body || "\u2014");
    if (a.url) lines.push(`\u94FE\u63A5\uFF1A${a.url}`);
    lines.push("");
  }
  return lines.join("\n").trim();
}
function newsText(items, page, pageCount, total, tz) {
  const lines = [
    "\u65B0\u95FB\u52A8\u6001",
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    pagerText(page, pageCount, total, "\u6761"),
    "\u3010\u65B0\u95FB\u3011"
  ];
  if (!items.length) lines.push("\u6682\u65E0\u65B0\u95FB\u3002");
  for (const n of items) {
    lines.push(`${n.pinned ? "\u7F6E\u9876 \xB7 " : ""}#${n.id} ${n.title || "\u65B0\u95FB"}`);
    lines.push(`  ${n.author?.name || "\u2014"} \xB7 ${formatDateTime(n.created, tz)}`);
    lines.push(`  ${truncate(n.summary || "\u6682\u65E0\u6458\u8981", 76)}`);
  }
  return lines.join("\n");
}
function teamOverviewText(team) {
  const positions = Array.isArray(team.positions) ? team.positions : [];
  const deptMap = /* @__PURE__ */ new Map();
  let members = 0;
  for (const pos of positions) {
    members += Array.isArray(pos.members) ? pos.members.length : 0;
    const key = pos.department?.key || "other";
    if (!deptMap.has(key)) deptMap.set(key, { name: pos.department?.name || "\u5176\u4ED6\u90E8\u95E8", positions: [] });
    deptMap.get(key).positions.push(pos);
  }
  const lines = [
    "TruckverseMP \u5B98\u65B9\u56E2\u961F",
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    `\u804C\u4F4D\u603B\u6570\uFF1A${formatNum(team.total ?? positions.length)} \xB7 \u56E2\u961F\u6210\u5458\uFF1A${formatNum(members)} \xB7 \u62DB\u8058\u4E2D\u804C\u4F4D\uFF1A${formatNum(team.recruiting)}`,
    "\u3010\u90E8\u95E8\u6982\u89C8\u3011"
  ];
  for (const dept of [...deptMap.values()].sort((a, b) => b.positions.length - a.positions.length)) {
    const names = dept.positions.map((p) => p.name).join("\u3001");
    lines.push(`\xB7 ${dept.name}\uFF08${dept.positions.length} \u804C\u4F4D\uFF09\uFF1A${names}`);
  }
  lines.push("\u53D1\u9001\u300C\u56E2\u961Ftv \u804C\u4F4D\u540D / \u90E8\u95E8\u540D\u300D\u67E5\u770B\u6210\u5458\u3002");
  return lines.join("\n");
}
function teamDetailText(matches, query, limit = 24) {
  const lines = [
    `\u56E2\u961F\u540D\u518C \xB7 ${query}`,
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    `\u5339\u914D ${matches.length} \u4E2A\u804C\u4F4D`,
    "\u3010\u804C\u4F4D\u4E0E\u6210\u5458\u3011"
  ];
  let shown = 0;
  for (const pos of matches) {
    lines.push(`${pos.name || "\u2014"}${pos.department?.name ? ` \xB7 ${pos.department.name}` : ""}\uFF08${(pos.members || []).length} \u4EBA\uFF09`);
    if (pos.descr) lines.push(`  ${truncate(pos.descr, 120)}`);
    for (const member of pos.members || []) {
      if (shown >= limit) break;
      shown++;
      lines.push(`  \xB7 ${member.name || "\u2014"}\uFF08#${member.id ?? "\u2014"}\uFF09${member.title ? ` \xB7 ${member.title}` : ""}${member.tag ? ` \xB7 ${member.tag}` : ""}`);
    }
    if (shown >= limit) break;
  }
  if (shown >= limit) lines.push(`\u5DF2\u8FBE\u5230\u5355\u6B21\u5C55\u793A\u4E0A\u9650 ${limit} \u4EBA\uFF0C\u8BF7\u4F7F\u7528\u66F4\u7CBE\u786E\u7684\u804C\u4F4D\u540D\u67E5\u8BE2\u3002`);
  return lines.join("\n");
}
function recruitmentText(items, tz) {
  const lines = [
    "\u5B98\u65B9\u56E2\u961F\u62DB\u52DF",
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    `\u5171 ${items.length} \u4E2A\u5C97\u4F4D \xB7 \u5F00\u653E ${items.filter((i) => i.open).length} \u4E2A`,
    "\u3010\u5C97\u4F4D\u3011"
  ];
  if (!items.length) lines.push("\u6682\u65E0\u62DB\u52DF\u5C97\u4F4D\u3002");
  items.forEach((item, i) => {
    const reqs = [];
    if (item.min_age) reqs.push(`\u5E74\u9F84 \u2265 ${item.min_age}`);
    if (item.min_days) reqs.push(`\u6CE8\u518C \u2265 ${item.min_days} \u5929`);
    if (item.no_active_ban) reqs.push("\u5F53\u524D\u65E0\u5C01\u7981");
    if (item.max_recent_bans != null && item.max_recent_bans >= 0) reqs.push(`\u8FD1\u671F\u5C01\u7981 \u2264 ${item.max_recent_bans}`);
    lines.push(`${String(i + 1).padStart(2, "0")}. #${item.id} ${item.title || "\u62DB\u52DF\u5C97\u4F4D"} [${item.open ? "\u5F00\u653E" : "\u5DF2\u5173\u95ED"}]${item.position?.name ? ` \xB7 ${item.position.name}` : ""}`);
    lines.push(`    \u540D\u989D\uFF1A${item.slots ? item.slots : "\u4E0D\u9650"} \xB7 \u622A\u6B62\uFF1A${item.closes_at ? formatDateTime(item.closes_at, tz) : "\u65E0\u622A\u6B62"} \xB7 \u7533\u8BF7\uFF1A${formatNum(item.applicants)} \u4EBA`);
    if (reqs.length) lines.push(`    \u8981\u6C42\uFF1A${reqs.join(" \xB7 ")}`);
  });
  lines.push("\u7533\u8BF7\u8BF7\u524D\u5F80 TruckverseMP \u5B98\u65B9\u7F51\u7AD9\u3002");
  return lines.join("\n");
}
function springText(data, tz) {
  const now = Date.now() / 1e3;
  const state = data.test ? "\u6D4B\u8BD5\u6A21\u5F0F" : data.active ? "\u8FDB\u884C\u4E2D" : data.ends && now > data.ends ? "\u5DF2\u7ED3\u675F" : "\u672A\u5F00\u59CB";
  const total = data.total || {};
  const lines = [
    "TruckverseMP 2027 \u6625\u8282\u7279\u522B\u6D3B\u52A8 \xB7 \u65B0\u6625\u9001\u798F \xB7 \u4E07\u91CC\u5F52\u9014",
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    `\u6D3B\u52A8\u72B6\u6001\uFF1A${state}`,
    `\u65F6\u95F4\uFF1A${formatDateTime(data.starts, tz)} ~ ${formatDateTime(data.ends, tz)}`,
    `\u7D2F\u8BA1\uFF1A${formatNum(total.trips)} \u8D9F \xB7 ${formatDistance(total.km)} \xB7 ${formatNum(total.drivers)} \u4F4D\u53F8\u673A`,
    `\u76EE\u6807\u91CC\u7A0B\u7891\uFF1A${formatNum(data.target)} \xB7 \u76EE\u6807\u7B49\u7EA7\uFF1A${formatNum(data.goal)}`,
    "\u3010\u6D3B\u52A8\u6392\u884C\u699C\u3011"
  ];
  const board = Array.isArray(data.board) ? data.board : [];
  if (!board.length) lines.push("\u6682\u65E0\u699C\u5355\u6570\u636E\u3002");
  board.forEach((row, i) => lines.push(`#${i + 1} ${row.name || "\u2014"} \u2014 ${formatNum(row.trips)} \u8D9F \xB7 ${formatDistance(row.km)}`));
  lines.push("\u3010\u5151\u6362\u5546\u5E97\u3011");
  const shop = Array.isArray(data.shop) ? data.shop : [];
  if (!shop.length) lines.push("\u6682\u65E0\u5956\u52B1\u3002");
  for (const item of shop) {
    lines.push(`\xB7 ${item.name || item.item || "\u5956\u52B1"} \u2014 ${formatNum(item.cost)} \u79EF\u5206 \xB7 ${item.enabled ? "\u542F\u7528" : "\u672A\u542F\u7528"}${item.remaining != null ? ` \xB7 \u5269\u4F59 ${formatNum(item.remaining)}` : " \xB7 \u5E93\u5B58\u4E0D\u9650"}`);
  }
  return lines.join("\n");
}
function applyContent(ctx, config, api) {
  const tz = config.timezone;
  withOutputOptions(ctx.command("\u6D3B\u52A8tv [category:string] [page:string]", "\u67E5\u770B TruckverseMP \u6D3B\u52A8")).usage("\u793A\u4F8B\uFF1A\u6D3B\u52A8tv\uFF1B\u6D3B\u52A8tv \u5373\u5C06\uFF1B\u6D3B\u52A8tv \u4ECA\u65E5 1\uFF1B\u6D3B\u52A8tv \u7CBE\u9009\uFF1B\u6D3B\u52A8tv \u5DF2\u7ED3\u675F").action(async ({ session, options }, categoryArg, pageArg) => {
    if (!session) return;
    let categoryRaw = (categoryArg || "\u5168\u90E8").trim();
    let rawPage = pageArg;
    if (/^\d+$/.test(categoryRaw) && !rawPage) {
      rawPage = categoryRaw;
      categoryRaw = "\u5168\u90E8";
    }
    const meta = EVENT_CATEGORIES[categoryRaw] || EVENT_CATEGORIES[categoryRaw.toLowerCase()];
    if (!meta) return `\u672A\u77E5\u6D3B\u52A8\u5206\u7C7B\u300C${categoryRaw}\u300D\u3002\u53EF\u7528\u5206\u7C7B\uFF1A\u5168\u90E8\u3001\u8FDB\u884C\u4E2D\u3001\u5373\u5C06\u3001\u4ECA\u65E5\u3001\u7CBE\u9009\u3001\u5DF2\u7ED3\u675F\u3002`;
    let all;
    try {
      all = await api.getEventsAll();
    } catch (e) {
      return apiErrorText(e);
    }
    const filtered = filterEvents(all, meta.key, tz);
    if (!filtered.length) return `${meta.label}\uFF1A\u5F53\u524D\u6CA1\u6709\u6D3B\u52A8\u3002`;
    const slice = paginate(filtered, rawPage, config.pageSize);
    if (slice.error) return slice.error;
    const banners = {};
    if (imageExpected(config, options, "event")) {
      await Promise.all(slice.items.slice(0, 3).map(async (event) => {
        const data = await api.getImage(event.banner);
        if (data) banners[event.id] = data;
      }));
    }
    return deliver(ctx, config, session, {
      kind: "event",
      options,
      text: eventListText(slice.items, meta.label, slice.page, slice.pageCount, slice.total, tz),
      image: () => eventListCard({
        items: slice.items,
        categoryLabel: meta.label,
        total: slice.total,
        page: slice.page,
        pageCount: slice.pageCount,
        banners,
        timeZone: tz
      }),
      caption: `\u6D3B\u52A8tv \xB7 ${meta.label} \xB7 \u7B2C ${slice.page}/${slice.pageCount} \u9875`,
      buttons: [[
        ...slice.page < slice.pageCount ? [btn("\u4E0B\u4E00\u9875", `\u6D3B\u52A8tv ${categoryRaw} ${slice.page + 1}`)] : [],
        btn("\u5373\u5C06", "\u6D3B\u52A8tv \u5373\u5C06"),
        btn("\u4ECA\u65E5", "\u6D3B\u52A8tv \u4ECA\u65E5"),
        btn("\u7CBE\u9009", "\u6D3B\u52A8tv \u7CBE\u9009"),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ].slice(0, 5)]
    });
  });
  withOutputOptions(ctx.command("\u516C\u544Atv [page:string]", "\u67E5\u770B\u7AD9\u70B9\u516C\u544A")).action(async ({ session, options }, pageArg) => {
    if (!session) return;
    let all;
    try {
      all = await api.getAnnouncements();
    } catch (e) {
      return apiErrorText(e);
    }
    const list = (Array.isArray(all) ? [...all] : []).sort((a, b) => (Number(b.created) || 0) - (Number(a.created) || 0));
    if (!list.length) return "TruckverseMP \u5F53\u524D\u6CA1\u6709\u7AD9\u70B9\u516C\u544A\u3002";
    const slice = paginate(list, pageArg, config.pageSize);
    if (slice.error) return slice.error;
    return deliver(ctx, config, session, {
      kind: "announcement",
      options,
      text: announcementText(slice.items, slice.page, slice.pageCount, slice.total, tz),
      image: () => announcementCard(slice.items, slice.page, slice.pageCount, slice.total, tz),
      caption: `\u516C\u544Atv \xB7 \u7B2C ${slice.page}/${slice.pageCount} \u9875`,
      buttons: [[
        ...slice.page < slice.pageCount ? [btn("\u4E0B\u4E00\u9875", `\u516C\u544Atv ${slice.page + 1}`)] : [],
        btn("\u65B0\u95FBtv", "\u65B0\u95FBtv"),
        btn("\u5237\u65B0", `\u516C\u544Atv ${slice.page}`),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ].slice(0, 5)]
    });
  });
  withOutputOptions(ctx.command("\u65B0\u95FBtv [page:string]", "\u67E5\u770B\u65B0\u95FB\u6458\u8981")).action(async ({ session, options }, pageArg) => {
    if (!session) return;
    let all;
    try {
      all = await api.getNewsAll();
    } catch (e) {
      return apiErrorText(e);
    }
    const list = (Array.isArray(all) ? [...all] : []).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || (Number(b.created) || 0) - (Number(a.created) || 0));
    if (!list.length) return "TruckverseMP \u5F53\u524D\u6CA1\u6709\u65B0\u95FB\u6587\u7AE0\u3002";
    const slice = paginate(list, pageArg, config.pageSize);
    if (slice.error) return slice.error;
    const covers = {};
    if (imageExpected(config, options, "news")) {
      await Promise.all(slice.items.slice(0, 3).map(async (n) => {
        const data = await api.getImage(n.cover);
        if (data) covers[n.id] = data;
      }));
    }
    return deliver(ctx, config, session, {
      kind: "news",
      options,
      text: newsText(slice.items, slice.page, slice.pageCount, slice.total, tz),
      image: () => newsCard({
        items: slice.items,
        total: slice.total,
        page: slice.page,
        pageCount: slice.pageCount,
        covers,
        timeZone: tz
      }),
      caption: `\u65B0\u95FBtv \xB7 \u7B2C ${slice.page}/${slice.pageCount} \u9875`,
      buttons: [[
        ...slice.page < slice.pageCount ? [btn("\u4E0B\u4E00\u9875", `\u65B0\u95FBtv ${slice.page + 1}`)] : [],
        btn("\u516C\u544Atv", "\u516C\u544Atv"),
        btn("\u5237\u65B0", `\u65B0\u95FBtv ${slice.page}`),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ].slice(0, 5)]
    });
  });
  withOutputOptions(ctx.command("\u89C4\u5219tv [page:string]", "\u67E5\u770B TruckverseMP \u89C4\u5219")).action(async ({ session, options }, pageArg) => {
    if (!session) return;
    let rules;
    try {
      rules = await api.getRules();
    } catch (e) {
      return apiErrorText(e);
    }
    const body = String(rules?.body || "");
    if (!body.trim()) return "TruckverseMP \u89C4\u5219\u9875\u9762\u6682\u65E0\u6B63\u6587\u3002";
    const pages = chunkTextByLines(body, config.rulesPageChars);
    const page = normalizePage(pageArg, 1);
    if (page > pages.length) return `\u9875\u7801\u8D85\u51FA\u8303\u56F4\uFF1A\u89C4\u5219\u5171 ${pages.length} \u9875\u3002`;
    const chunk = pages[page - 1];
    const text = [
      "TruckverseMP \u89C4\u5219",
      "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
      `\u7B2C ${page} / ${pages.length} \u9875${rules.updated ? ` \xB7 \u66F4\u65B0\u4E8E ${formatDateTime(rules.updated, tz)}` : ""}`,
      "\u3010\u6B63\u6587\u3011",
      chunk,
      "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
      "\u53D1\u9001\u300C\u89C4\u5219tv \u9875\u7801\u300D\u7FFB\u9875\u3002"
    ].join("\n");
    return deliver(ctx, config, session, {
      kind: "rules",
      options,
      text,
      image: () => rulesCard(chunk, page, pages.length, tz),
      caption: `\u89C4\u5219tv \xB7 \u7B2C ${page}/${pages.length} \u9875`,
      buttons: [[
        ...page > 1 ? [btn("\u4E0A\u4E00\u9875", `\u89C4\u5219tv ${page - 1}`)] : [],
        ...page < pages.length ? [btn("\u4E0B\u4E00\u9875", `\u89C4\u5219tv ${page + 1}`)] : [],
        btn("\u5237\u65B0", `\u89C4\u5219tv ${page}`),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ].slice(0, 4)]
    });
  });
  withOutputOptions(ctx.command("\u56E2\u961Ftv [...query:string]", "\u67E5\u770B\u5B98\u65B9\u56E2\u961F\u67B6\u6784\u4E0E\u6210\u5458")).usage("\u793A\u4F8B\uFF1A\u56E2\u961Ftv\uFF1B\u56E2\u961Ftv \u793E\u533A\u7BA1\u7406\u5458\uFF1B\u56E2\u961Ftv \u9879\u76EE\u7BA1\u7406").action(async ({ session, options }, ...words) => {
    if (!session) return;
    let team;
    try {
      team = await api.getTeam();
    } catch (e) {
      return apiErrorText(e);
    }
    const query = words.join(" ").trim();
    if (!query) {
      return deliver(ctx, config, session, {
        kind: "team",
        options,
        text: teamOverviewText(team),
        image: () => teamOverviewCard(team, tz),
        caption: "\u56E2\u961Ftv \xB7 TruckverseMP \u5B98\u65B9\u56E2\u961F\u6982\u89C8",
        buttons: [[btn("\u62DB\u52DFtv", "\u62DB\u52DFtv", true), btn("\u5237\u65B0", "\u56E2\u961Ftv"), btn("\u83DC\u5355tv", "\u83DC\u5355tv")]]
      });
    }
    const lower = query.toLowerCase();
    const compact = lower.replace(/\s+/g, "");
    const positions = Array.isArray(team.positions) ? team.positions : [];
    const matches = positions.filter((pos) => {
      const hay = [pos.name, pos.name_en, pos.key, pos.department?.name, pos.department?.name_en, pos.department?.key].filter(Boolean).join(" ").toLowerCase();
      return hay.includes(lower) || hay.replace(/\s+/g, "").includes(compact);
    });
    if (!matches.length) {
      const names = positions.slice(0, 12).map((p) => p.name).join("\u3001");
      return `\u6CA1\u6709\u627E\u5230\u5339\u914D\u300C${query}\u300D\u7684\u804C\u4F4D\u6216\u90E8\u95E8\u3002\u53EF\u5C1D\u8BD5\uFF1A${names} \u7B49\u3002`;
    }
    const shownMatches = matches.slice(0, 8);
    return deliver(ctx, config, session, {
      kind: "team",
      options,
      text: teamDetailText(shownMatches, query, 24),
      image: () => teamDetailCard(shownMatches, query, tz, 24),
      caption: `\u56E2\u961Ftv \xB7 ${query} \xB7 \u5339\u914D ${matches.length} \u4E2A\u804C\u4F4D`,
      buttons: [[
        btn("\u56E2\u961F\u6982\u89C8", "\u56E2\u961Ftv", true),
        btn("\u62DB\u52DFtv", "\u62DB\u52DFtv"),
        btn("\u5237\u65B0", `\u56E2\u961Ftv ${query}`),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ]]
    });
  });
  withOutputOptions(ctx.command("\u62DB\u52DFtv", "\u67E5\u770B\u5B98\u65B9\u56E2\u961F\u62DB\u52DF\u5C97\u4F4D")).action(async ({ session, options }) => {
    if (!session) return;
    let data;
    try {
      data = await api.getRecruitment();
    } catch (e) {
      return apiErrorText(e);
    }
    const items = (Array.isArray(data?.items) ? [...data.items] : []).sort((a, b) => {
      return Number(!!b.open) - Number(!!a.open) || (Number(a.sort) || 0) - (Number(b.sort) || 0) || Number(a.id) - Number(b.id);
    });
    if (!items.length) return "TruckverseMP \u5F53\u524D\u6CA1\u6709\u516C\u5F00\u62DB\u52DF\u5C97\u4F4D\u3002";
    return deliver(ctx, config, session, {
      kind: "recruitment",
      options,
      text: recruitmentText(items, tz),
      image: () => recruitmentCard(items, tz),
      caption: `\u62DB\u52DFtv \xB7 ${items.length} \u4E2A\u5C97\u4F4D \xB7 ${items.filter((i) => i.open).length} \u4E2A\u5F00\u653E`,
      buttons: [[btn("\u56E2\u961Ftv", "\u56E2\u961Ftv", true), btn("\u5237\u65B0", "\u62DB\u52DFtv"), btn("\u83DC\u5355tv", "\u83DC\u5355tv")]]
    });
  });
  withOutputOptions(ctx.command("\u4E3B\u64ADtv", "\u67E5\u770B\u63A8\u8350\u4E3B\u64AD\u4E0E\u89C6\u9891\u8D26\u53F7")).action(async ({ session, options }) => {
    if (!session) return;
    let data;
    try {
      data = await api.getStreams();
    } catch (e) {
      return apiErrorText(e);
    }
    const items = Array.isArray(data?.items) ? data.items : [];
    if (!items.length) return "TruckverseMP \u5F53\u524D\u6CA1\u6709\u516C\u5F00\u63A8\u8350\u8D26\u53F7\u3002";
    const lines = ["\u63A8\u8350\u4E3B\u64AD\u4E0E\u89C6\u9891\u8D26\u53F7", "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501", `\u5171 ${items.length} \u4E2A\u516C\u5F00\u63A8\u8350`, "\u3010\u8D26\u53F7\u3011"];
    items.forEach((item, i) => {
      lines.push(`${String(i + 1).padStart(2, "0")}. ${item.name || "\u2014"}`);
      lines.push(`    ${item.url || "\u672A\u63D0\u4F9B\u94FE\u63A5"}`);
    });
    const buttons = [];
    for (const item of items.slice(0, 3)) {
      if (item.url && /^https?:\/\//i.test(item.url)) buttons.push(linkBtn(`\u6253\u5F00 ${truncate(item.name || "\u8D26\u53F7", 8)}`, item.url));
    }
    buttons.push(btn("\u5237\u65B0", "\u4E3B\u64ADtv"), btn("\u83DC\u5355tv", "\u83DC\u5355tv"));
    return deliver(ctx, config, session, {
      kind: "stream",
      options,
      text: lines.join("\n"),
      image: () => streamCard(items, tz),
      caption: `\u4E3B\u64ADtv \xB7 ${items.length} \u4E2A\u63A8\u8350\u8D26\u53F7`,
      buttons: [buttons.slice(0, 5)]
    });
  });
  withOutputOptions(ctx.command("\u65B0\u6625tv", "\u67E5\u770B 2027 \u6625\u8282\u7279\u522B\u6D3B\u52A8")).action(async ({ session, options }) => {
    if (!session) return;
    let data;
    try {
      data = await api.getSpring();
    } catch (e) {
      return apiErrorText(e);
    }
    return deliver(ctx, config, session, {
      kind: "spring",
      options,
      text: springText(data, tz),
      image: () => springCard(data, tz),
      caption: "\u65B0\u6625tv \xB7 TruckverseMP 2027 \u6625\u8282\u7279\u522B\u6D3B\u52A8",
      buttons: [[
        btn("\u5237\u65B0", "\u65B0\u6625tv", true),
        btn("\u73A9\u5BB6\u603B\u699C", "\u6392\u884Ctv \u73A9\u5BB6 \u603B\u699C"),
        btn("\u6D3B\u52A8tv", "\u6D3B\u52A8tv"),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ]]
    });
  });
}

// src/commands/extended.ts
function pageButtons(id, page, pageCount, command, extra = []) {
  const buttons = [];
  if (page > 1) buttons.push(btn("\u4E0A\u4E00\u9875", `${command} ${id} ${page - 1}`));
  if (page < pageCount) buttons.push(btn("\u4E0B\u4E00\u9875", `${command} ${id} ${page + 1}`));
  buttons.push(...extra);
  buttons.push(btn("\u83DC\u5355tv", "\u83DC\u5355tv"));
  return [buttons.slice(0, 5)];
}
function sparkline(values, width = 40) {
  if (!values.length) return "";
  const chars = "\u2581\u2582\u2583\u2584\u2585\u2586\u2587\u2588";
  const step = Math.max(1, Math.floor(values.length / width));
  const sampled = [];
  for (let i = 0; i < values.length; i += step) sampled.push(values[i]);
  if (sampled[sampled.length - 1] !== values[values.length - 1]) sampled.push(values[values.length - 1]);
  const max = Math.max(1, ...sampled);
  const min = Math.min(...sampled);
  const span = Math.max(1, max - min);
  return sampled.map((v) => chars[Math.min(chars.length - 1, Math.max(0, Math.round((v - min) / span * (chars.length - 1))))]).join("");
}
function applyExtended(ctx, config, api) {
  const tz = config.timezone;
  withOutputOptions(ctx.command("\u641C\u7D22tv <...keyword:string>", "\u641C\u7D22 TruckverseMP \u6CE8\u518C\u7528\u6237\u4E0E VTC")).usage("\u793A\u4F8B\uFF1A\u641C\u7D22tv Lure\uFF1B\u641C\u7D22tv \u8FDF\u9047\uFF1B\u641C\u7D22tv TruckverseMP").action(async ({ session, options }, ...words) => {
    if (!session) return;
    const query = words.join(" ").trim().slice(0, 50);
    if (!query) return "\u8BF7\u63D0\u4F9B\u641C\u7D22\u5173\u952E\u8BCD\uFF0C\u4F8B\u5982\uFF1A\u641C\u7D22tv Lure";
    let result;
    try {
      result = await api.search(query);
    } catch (e) {
      return apiErrorText(e);
    }
    const users = result.users || [];
    const vtcs = result.vtcs || [];
    if (!users.length && !vtcs.length) {
      return `\u6CA1\u6709\u627E\u5230\u5339\u914D\u300C${query}\u300D\u7684\u6CE8\u518C\u7528\u6237\u6216 VTC\u3002\u641C\u7D22\u63A5\u53E3\u53EA\u641C\u7D22\u516C\u5F00\u7528\u6237\u4E0E\u8F66\u961F\uFF1B\u5728\u7EBF\u73A9\u5BB6\u4E5F\u53EF\u4EE5\u4F7F\u7528\u300C\u627E\u73A9\u5BB6tv\u300D\u3002`;
    }
    const lines = [
      `\u641C\u7D22\u7ED3\u679C \xB7 ${query}`,
      "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
      `\u73A9\u5BB6 ${users.length} \u4E2A \xB7 VTC ${vtcs.length} \u4E2A`,
      "\u3010\u73A9\u5BB6\u3011"
    ];
    if (!users.length) lines.push("\u6CA1\u6709\u5339\u914D\u7684\u73A9\u5BB6\u3002");
    users.slice(0, 12).forEach((u) => lines.push(`\xB7 ${u.name || "\u2014"} (#${u.id}) \u2014 ${displayRole(u)}${u.tag ? ` \xB7 ${u.tag}` : ""}`));
    if (users.length > 12) lines.push(`\u2026\u2026 \u5171 ${users.length} \u4E2A\u73A9\u5BB6\uFF0C\u4EC5\u663E\u793A\u524D 12 \u4E2A`);
    lines.push("\u3010VTC \u8F66\u961F\u3011");
    if (!vtcs.length) lines.push("\u6CA1\u6709\u5339\u914D\u7684 VTC\u3002");
    vtcs.slice(0, 12).forEach((v) => lines.push(`\xB7 ${v.tag ? `[${v.tag}] ` : ""}${v.name || "\u2014"} (#${v.id}) \u2014 ${v.status === 2 ? "\u5B98\u65B9 VTC" : "VTC \u8F66\u961F"}`));
    if (vtcs.length > 12) lines.push(`\u2026\u2026 \u5171 ${vtcs.length} \u4E2A\u8F66\u961F\uFF0C\u4EC5\u663E\u793A\u524D 12 \u4E2A`);
    lines.push("\u67E5\u8BE2\u73A9\u5BB6\u7528\u300C\u67E5\u8BE2tv \u7528\u6237ID\u300D\uFF0C\u67E5\u8BE2\u8F66\u961F\u7528\u300C\u8F66\u961F\u67E5\u8BE2tv #VTCID\u300D\u3002");
    const actions = [];
    if (users[0]) actions.push(btn(`\u67E5\u8BE2 ${truncate(users[0].name || "\u73A9\u5BB6", 6)}`, `\u67E5\u8BE2tv ${users[0].id}`, true));
    if (vtcs[0]) actions.push(btn(`\u67E5\u770B ${truncate(vtcs[0].tag || vtcs[0].name || "VTC", 6)}`, `\u8F66\u961F\u67E5\u8BE2tv #${vtcs[0].id}`));
    if (users[1]) actions.push(btn(`\u67E5\u8BE2 ${truncate(users[1].name || "\u73A9\u5BB6", 6)}`, `\u67E5\u8BE2tv ${users[1].id}`));
    if (users[2]) actions.push(btn(`\u67E5\u8BE2 ${truncate(users[2].name || "\u73A9\u5BB6", 6)}`, `\u67E5\u8BE2tv ${users[2].id}`));
    actions.push(btn("\u83DC\u5355tv", "\u83DC\u5355tv"));
    return deliver(ctx, config, session, {
      kind: "search",
      options,
      text: lines.join("\n"),
      image: () => searchCard(query, result, tz),
      caption: `\u641C\u7D22tv \xB7 ${query} \xB7 \u73A9\u5BB6 ${users.length} \xB7 VTC ${vtcs.length}`,
      buttons: [actions.slice(0, 5)]
    });
  });
  withOutputOptions(ctx.command("\u65B0\u95FB\u8BE6\u60C5tv <newsId:string> [page:string]", "\u67E5\u770B\u65B0\u95FB\u6B63\u6587")).usage("\u793A\u4F8B\uFF1A\u65B0\u95FB\u8BE6\u60C5tv 10\uFF1B\u65B0\u95FB\u8BE6\u60C5tv 10 2").action(async ({ session, options }, newsId, pageArg) => {
    if (!session) return;
    const id = normalizeId(newsId);
    if (!id) return "\u8BF7\u63D0\u4F9B\u6709\u6548\u7684\u65B0\u95FB ID\uFF0C\u4F8B\u5982\uFF1A\u65B0\u95FB\u8BE6\u60C5tv 10";
    let news;
    try {
      news = await api.getNewsOne(id);
    } catch (e) {
      return apiErrorText(e, `\u6CA1\u6709\u627E\u5230\u65B0\u95FB #${id}\u3002`);
    }
    const body = String(news?.body || news?.summary || "");
    if (!body.trim()) return `\u65B0\u95FB #${id} \u6682\u65E0\u6B63\u6587\u5185\u5BB9\u3002`;
    const pages = chunkTextByLines(body, config.rulesPageChars);
    const page = normalizePage(pageArg, 1);
    if (page > pages.length) return `\u9875\u7801\u8D85\u51FA\u8303\u56F4\uFF1A\u8BE5\u65B0\u95FB\u5171 ${pages.length} \u9875\u3002`;
    const chunk = pages[page - 1];
    const cover = imageExpected(config, options, "newsDetail") ? await api.getImage(news.cover) : "";
    const text = [
      `\u65B0\u95FB\u8BE6\u60C5 \xB7 ${news.title || "\u65B0\u95FB"}`,
      "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
      `\u65B0\u95FB #${id} \xB7 ${news.author?.name || "\u2014"} \xB7 ${formatDateTime(news.created, tz)}`,
      `\u7B2C ${page} / ${pages.length} \u9875`,
      "\u3010\u6B63\u6587\u3011",
      chunk
    ].join("\n");
    return deliver(ctx, config, session, {
      kind: "newsDetail",
      options,
      text,
      image: () => newsDetailCard(news, chunk, page, pages.length, cover, tz),
      caption: `\u65B0\u95FB\u8BE6\u60C5tv \xB7 ${truncate(news.title || "\u65B0\u95FB", 30)} \xB7 \u7B2C ${page}/${pages.length} \u9875`,
      buttons: pageButtons(id, page, pages.length, "\u65B0\u95FB\u8BE6\u60C5tv", [btn("\u65B0\u95FBtv", "\u65B0\u95FBtv")])
    });
  });
  withOutputOptions(ctx.command("\u77E5\u8BC6\u5E93tv [...keyword:string]", "\u67E5\u770B / \u641C\u7D22\u77E5\u8BC6\u5E93")).usage("\u793A\u4F8B\uFF1A\u77E5\u8BC6\u5E93tv\uFF1B\u77E5\u8BC6\u5E93tv \u56E2\u961F\uFF1B\u77E5\u8BC6\u5E93tv \u7533\u8BF7").action(async ({ session, options }, ...words) => {
    if (!session) return;
    const query = words.join(" ").trim();
    let all;
    try {
      all = await api.getKbList();
    } catch (e) {
      return apiErrorText(e);
    }
    let items = all;
    if (query) {
      const lower = query.toLowerCase();
      items = all.filter((item) => [item.title, item.category].filter(Boolean).join(" ").toLowerCase().includes(lower));
    }
    if (!items.length) return `\u77E5\u8BC6\u5E93\u4E2D\u6CA1\u6709\u627E\u5230\u5339\u914D\u300C${query}\u300D\u7684\u6587\u7AE0\u3002\u53D1\u9001\u300C\u77E5\u8BC6\u5E93tv\u300D\u67E5\u770B\u5168\u90E8\u6587\u7AE0\u3002`;
    const groups = /* @__PURE__ */ new Map();
    for (const item of items) {
      const category = item.category || "\u5176\u4ED6";
      if (!groups.has(category)) groups.set(category, []);
      groups.get(category).push(item);
    }
    const lines = ["TruckverseMP \u77E5\u8BC6\u5E93", "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501"];
    lines.push(query ? `\u641C\u7D22\u300C${query}\u300D\uFF1A\u5171 ${items.length} \u7BC7` : `\u5171 ${items.length} \u7BC7\u516C\u5F00\u5E2E\u52A9\u6587\u6863`);
    for (const [category, entries] of groups) {
      lines.push(`\u3010${category}\u3011`);
      for (const item of entries) lines.push(`#${item.id} ${item.title || "\u2014"} \xB7 ${formatDate(item.updated, tz)}`);
    }
    lines.push("\u4F7F\u7528\u300C\u77E5\u8BC6\u5E93\u67E5\u8BE2tv \u6587\u7AE0ID\u300D\u67E5\u770B\u6B63\u6587\uFF0C\u4F8B\u5982\uFF1A\u77E5\u8BC6\u5E93\u67E5\u8BE2tv #22");
    const actions = [];
    items.slice(0, 2).forEach((item) => actions.push(btn(`\u67E5\u770B #${item.id}`, `\u77E5\u8BC6\u5E93\u67E5\u8BE2tv #${item.id}`, actions.length === 0)));
    actions.push(btn("\u5237\u65B0", query ? `\u77E5\u8BC6\u5E93tv ${query}` : "\u77E5\u8BC6\u5E93tv"));
    actions.push(btn("\u83DC\u5355tv", "\u83DC\u5355tv"));
    return deliver(ctx, config, session, {
      kind: "kb",
      options,
      text: lines.join("\n"),
      image: () => kbListCard(items, query, tz),
      caption: `\u77E5\u8BC6\u5E93tv \xB7 ${query ? `${query} \xB7 ` : ""}${items.length} \u7BC7`,
      buttons: [actions.slice(0, 5)]
    });
  });
  withOutputOptions(ctx.command("\u77E5\u8BC6\u5E93\u67E5\u8BE2tv <kbId:string> [page:string]", "\u67E5\u770B\u77E5\u8BC6\u5E93\u6587\u7AE0")).usage("\u793A\u4F8B\uFF1A\u77E5\u8BC6\u5E93\u67E5\u8BE2tv #22\uFF1B\u77E5\u8BC6\u5E93\u67E5\u8BE2tv 22 2").action(async ({ session, options }, kbId, pageArg) => {
    if (!session) return;
    const id = normalizeId(kbId);
    if (!id) return "\u8BF7\u63D0\u4F9B\u6709\u6548\u7684\u77E5\u8BC6\u5E93\u6587\u7AE0 ID\uFF0C\u4F8B\u5982\uFF1A\u77E5\u8BC6\u5E93\u67E5\u8BE2tv #22";
    let article;
    try {
      article = await api.getKbOne(id);
    } catch (e) {
      return apiErrorText(e, `\u6CA1\u6709\u627E\u5230\u77E5\u8BC6\u5E93\u6587\u7AE0 #${id}\u3002`);
    }
    const body = String(article?.body || "");
    if (!body.trim()) return `\u77E5\u8BC6\u5E93\u6587\u7AE0 #${id} \u6682\u65E0\u6B63\u6587\u3002`;
    const pages = chunkTextByLines(body, config.rulesPageChars);
    const page = normalizePage(pageArg, 1);
    if (page > pages.length) return `\u9875\u7801\u8D85\u51FA\u8303\u56F4\uFF1A\u8BE5\u6587\u7AE0\u5171 ${pages.length} \u9875\u3002`;
    const chunk = pages[page - 1];
    const text = [
      `\u77E5\u8BC6\u5E93 \xB7 ${article.title || "\u6587\u7AE0"}`,
      "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
      `\u6587\u7AE0 #${id} \xB7 ${article.category || "\u672A\u5206\u7C7B"} \xB7 \u66F4\u65B0\u4E8E ${formatDateTime(article.updated, tz)}`,
      `\u7B2C ${page} / ${pages.length} \u9875`,
      "\u3010\u6B63\u6587\u3011",
      chunk
    ].join("\n");
    return deliver(ctx, config, session, {
      kind: "kbDetail",
      options,
      text,
      image: () => kbDetailCard(article, chunk, page, pages.length, tz),
      caption: `\u77E5\u8BC6\u5E93\u67E5\u8BE2tv \xB7 ${truncate(article.title || "\u6587\u7AE0", 30)} \xB7 \u7B2C ${page}/${pages.length} \u9875`,
      buttons: pageButtons(id, page, pages.length, "\u77E5\u8BC6\u5E93\u67E5\u8BE2tv", [btn("\u77E5\u8BC6\u5E93tv", "\u77E5\u8BC6\u5E93tv")])
    });
  });
  withOutputOptions(ctx.command("\u8F66\u961F\u6210\u5458tv <vtcId:string> [page:string]", "\u67E5\u770B VTC \u6210\u5458\u540D\u5355")).usage("\u793A\u4F8B\uFF1A\u8F66\u961F\u6210\u5458tv 1\uFF1B\u8F66\u961F\u6210\u5458tv 1 2").action(async ({ session, options }, vtcId, pageArg) => {
    if (!session) return;
    const id = normalizeId(vtcId);
    if (!id) return "\u8BF7\u63D0\u4F9B\u6709\u6548\u7684 VTC ID\uFF0C\u4F8B\u5982\uFF1A\u8F66\u961F\u6210\u5458tv 1";
    let vtc;
    try {
      vtc = await api.getVtcOne(id);
    } catch (e) {
      return apiErrorText(e, `\u6CA1\u6709\u627E\u5230 VTC \u8F66\u961F #${id}\u3002`);
    }
    const members = Array.isArray(vtc.members) ? vtc.members : [];
    if (!members.length) return `${vtc.name || `VTC #${id}`} \u5F53\u524D\u6CA1\u6709\u516C\u5F00\u6210\u5458\u3002`;
    const roleMap = /* @__PURE__ */ new Map();
    for (const role of vtc.roles || []) {
      if (role.id != null) roleMap.set(Number(role.id), role.name || "");
    }
    const rows = members.map((member) => ({
      id: Number(member.id),
      name: member.name || "\u2014",
      roleName: member.role_id != null ? roleMap.get(Number(member.role_id)) || "\u2014" : "\u2014",
      position: displayRole(member),
      tag: member.tag || "\u2014",
      joined: member.joined
    }));
    const slice = paginate(rows, pageArg, config.pageSize);
    if (slice.error) return slice.error;
    const lines = [
      `VTC \u6210\u5458 \xB7 ${vtc.name || `VTC #${id}`}`,
      "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
      `VTC #${id} \xB7 \u7B2C ${slice.page} / ${slice.pageCount} \u9875 \xB7 \u5171 ${rows.length} \u540D\u6210\u5458`,
      "\u3010\u6210\u5458\u3011"
    ];
    for (const row of slice.items) {
      lines.push(`\xB7 ${row.name} (#${row.id}) \u2014 ${row.roleName} \xB7 ${row.position}${row.tag && row.tag !== "\u2014" ? ` \xB7 ${row.tag}` : ""} \xB7 \u52A0\u5165 ${formatDate(row.joined, tz)}`);
    }
    return deliver(ctx, config, session, {
      kind: "vtcMembers",
      options,
      text: lines.join("\n"),
      image: () => vtcMembersCard(vtc, slice.items, slice.page, slice.pageCount, slice.total, tz),
      caption: `\u8F66\u961F\u6210\u5458tv \xB7 ${truncate(vtc.name || "VTC", 24)} \xB7 \u7B2C ${slice.page}/${slice.pageCount} \u9875`,
      buttons: pageButtons(id, slice.page, slice.pageCount, "\u8F66\u961F\u6210\u5458tv", [btn("\u8F66\u961F\u8BE6\u60C5", `\u8F66\u961F\u67E5\u8BE2tv #${id}`)])
    });
  });
  withOutputOptions(ctx.command("\u6D3B\u52A8\u8BE6\u60C5tv <eventId:string> [page:string]", "\u67E5\u770B\u6D3B\u52A8\u8BE6\u60C5")).usage("\u793A\u4F8B\uFF1A\u6D3B\u52A8\u8BE6\u60C5tv 11\uFF1B\u6D3B\u52A8\u8BE6\u60C5tv 11 2").action(async ({ session, options }, eventId, pageArg) => {
    if (!session) return;
    const id = normalizeId(eventId);
    if (!id) return "\u8BF7\u63D0\u4F9B\u6709\u6548\u7684\u6D3B\u52A8 ID\uFF0C\u4F8B\u5982\uFF1A\u6D3B\u52A8\u8BE6\u60C5tv 11";
    let event;
    try {
      event = await api.getEventOne(id);
    } catch (e) {
      return apiErrorText(e, `\u6CA1\u6709\u627E\u5230\u6D3B\u52A8 #${id}\u3002`);
    }
    const content = [event.description, event.rules, event.dlcs].filter((v) => v && String(v).trim()).join("\n\n---\n\n") || "\u6682\u65E0\u6D3B\u52A8\u8BF4\u660E\u3002";
    const pages = chunkTextByLines(content, config.rulesPageChars);
    const page = normalizePage(pageArg, 1);
    if (page > pages.length) return `\u9875\u7801\u8D85\u51FA\u8303\u56F4\uFF1A\u8BE5\u6D3B\u52A8\u5171 ${pages.length} \u9875\u8BF4\u660E\u3002`;
    const chunk = pages[page - 1];
    const banners = {};
    if (imageExpected(config, options, "eventDetail")) {
      const data = await api.getImage(event.banner);
      if (data) banners[event.id] = data;
    }
    const times = [];
    if (event.meetup_at) times.push(`\u96C6\u5408 ${formatDateTimeShort(event.meetup_at, tz)}`);
    if (event.start_at) times.push(`\u5F00\u59CB ${formatDateTimeShort(event.start_at, tz)}`);
    if (event.end_at) times.push(`\u7ED3\u675F ${formatDateTimeShort(event.end_at, tz)}`);
    const lines = [
      `\u6D3B\u52A8\u8BE6\u60C5 \xB7 ${event.title || "\u6D3B\u52A8"}`,
      "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
      `\u6D3B\u52A8 #${id}${event.cancelled ? " \xB7 \u5DF2\u53D6\u6D88" : ""}${event.official ? " \xB7 \u5B98\u65B9" : ""}${event.featured ? " \xB7 \u7CBE\u9009" : ""}`,
      `\u65F6\u95F4\uFF1A${times.join(" \xB7 ") || "\u5F85\u5B9A"}`,
      `\u8DEF\u7EBF\uFF1A${[event.depart_city, event.depart_place].filter(Boolean).join(" \xB7 ") || "\u5F85\u5B9A"} \u2192 ${[event.arrive_city, event.arrive_place].filter(Boolean).join(" \xB7 ") || "\u5F85\u5B9A"}${event.distance_km ? ` \xB7 ${formatDistance(event.distance_km)}` : ""}`,
      `\u62A5\u540D\uFF1A${formatNum(event.going)} \u4EBA\uFF08\u53EF\u80FD ${formatNum(event.maybe)}\uFF09\xB7 \u53C2\u4E0E VTC ${formatNum(event.vtcs)} \xB7 \u7EC4\u7EC7\u8005 ${event.organizer?.name || "\u2014"}`,
      event.voice ? `\u8BED\u97F3\uFF1A${event.voice}` : "",
      `\u8BF4\u660E\u7B2C ${page} / ${pages.length} \u9875`,
      "\u3010\u6D3B\u52A8\u8BF4\u660E\u3011",
      chunk
    ].filter(Boolean);
    return deliver(ctx, config, session, {
      kind: "eventDetail",
      options,
      text: lines.join("\n"),
      image: () => eventDetailCard(event, chunk, page, pages.length, banners[event.id] || "", tz),
      caption: `\u6D3B\u52A8\u8BE6\u60C5tv \xB7 ${truncate(event.title || "\u6D3B\u52A8", 26)} \xB7 \u7B2C ${page}/${pages.length} \u9875`,
      buttons: pageButtons(id, page, pages.length, "\u6D3B\u52A8\u8BE6\u60C5tv", [btn("\u6D3B\u52A8tv", "\u6D3B\u52A8tv")])
    });
  });
  withOutputOptions(ctx.command("\u62DB\u52DF\u8BE6\u60C5tv <recruitmentId:string> [page:string]", "\u67E5\u770B\u62DB\u52DF\u5C97\u4F4D\u8BE6\u60C5")).usage("\u793A\u4F8B\uFF1A\u62DB\u52DF\u8BE6\u60C5tv 8\uFF1B\u62DB\u52DF\u8BE6\u60C5tv 8 2").action(async ({ session, options }, rawId, pageArg) => {
    if (!session) return;
    const id = normalizeId(rawId);
    if (!id) return "\u8BF7\u63D0\u4F9B\u6709\u6548\u7684\u62DB\u52DF\u5C97\u4F4D ID\uFF0C\u4F8B\u5982\uFF1A\u62DB\u52DF\u8BE6\u60C5tv 8";
    let item;
    try {
      item = await api.getRecruitmentOne(id);
    } catch (e) {
      return apiErrorText(e, `\u6CA1\u6709\u627E\u5230\u62DB\u52DF\u5C97\u4F4D #${id}\u3002`);
    }
    const content = [item.body, item.requirements ? `**\u4EFB\u804C\u8981\u6C42**

${item.requirements}` : ""].filter((v) => v && String(v).trim()).join("\n\n---\n\n") || "\u6682\u65E0\u62DB\u52DF\u8BF4\u660E\u3002";
    const pages = chunkTextByLines(content, config.rulesPageChars);
    const page = normalizePage(pageArg, 1);
    if (page > pages.length) return `\u9875\u7801\u8D85\u51FA\u8303\u56F4\uFF1A\u8BE5\u62DB\u52DF\u8BF4\u660E\u5171 ${pages.length} \u9875\u3002`;
    const chunk = pages[page - 1];
    const reqs = [];
    if (item.min_age) reqs.push(`\u5E74\u9F84 \u2265 ${item.min_age}`);
    if (item.min_days) reqs.push(`\u6CE8\u518C \u2265 ${item.min_days} \u5929`);
    if (item.no_active_ban) reqs.push("\u5F53\u524D\u65E0\u5C01\u7981");
    if (item.max_recent_bans != null && item.max_recent_bans >= 0) reqs.push(`\u8FD1\u671F\u5C01\u7981 \u2264 ${item.max_recent_bans}`);
    const lines = [
      `\u62DB\u52DF\u8BE6\u60C5 \xB7 ${item.title || "\u62DB\u52DF\u5C97\u4F4D"}`,
      "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
      `\u5C97\u4F4D #${id}${item.position?.name ? ` \xB7 ${item.position.name}` : ""} \xB7 ${item.open ? "\u5F00\u653E\u62DB\u52DF" : "\u5DF2\u5173\u95ED"}`,
      `\u540D\u989D\uFF1A${item.slots ? item.slots : "\u4E0D\u9650"} \xB7 \u622A\u6B62\uFF1A${item.closes_at ? formatDateTime(item.closes_at, tz) : "\u65E0\u622A\u6B62"} \xB7 \u7533\u8BF7\u4EBA\u6570\uFF1A${formatNum(item.applicants)}`,
      reqs.length ? `\u57FA\u672C\u8981\u6C42\uFF1A${reqs.join(" \xB7 ")}` : "",
      `\u8BF4\u660E\u7B2C ${page} / ${pages.length} \u9875`,
      "\u3010\u62DB\u52DF\u8BF4\u660E\u3011",
      chunk
    ].filter(Boolean);
    return deliver(ctx, config, session, {
      kind: "recruitmentDetail",
      options,
      text: lines.join("\n"),
      image: () => recruitmentDetailCard(item, chunk, page, pages.length, tz),
      caption: `\u62DB\u52DF\u8BE6\u60C5tv \xB7 ${truncate(item.title || "\u62DB\u52DF\u5C97\u4F4D", 26)} \xB7 \u7B2C ${page}/${pages.length} \u9875`,
      buttons: pageButtons(id, page, pages.length, "\u62DB\u52DF\u8BE6\u60C5tv", [btn("\u62DB\u52DFtv", "\u62DB\u52DFtv")])
    });
  });
  withOutputOptions(ctx.command("\u670D\u52A1\u5668\u5386\u53F2tv [code:string] [hours:string]", "\u67E5\u770B\u670D\u52A1\u5668\u5728\u7EBF\u4EBA\u6570\u5386\u53F2")).usage("\u793A\u4F8B\uFF1A\u670D\u52A1\u5668\u5386\u53F2tv\uFF1B\u670D\u52A1\u5668\u5386\u53F2tv TV 168\uFF1B\u670D\u52A1\u5668\u5386\u53F2tv 24").action(async ({ session, options }, codeArg, hoursArg) => {
    if (!session) return;
    let code = (codeArg || "").trim();
    let rawHours = hoursArg;
    if (code && !rawHours && /^\d+$/.test(code)) {
      rawHours = code;
      code = "";
    }
    let hours = 24;
    if (rawHours != null && rawHours !== "") {
      if (!/^\d+$/.test(String(rawHours).trim())) return "\u5C0F\u65F6\u6570\u5FC5\u987B\u662F 1\u2013720 \u4E4B\u95F4\u7684\u6574\u6570\uFF0C\u4F8B\u5982\uFF1A\u670D\u52A1\u5668\u5386\u53F2tv TV 168\u3002";
      hours = Number(rawHours);
      if (hours < 1 || hours > 720) return "\u5C0F\u65F6\u6570\u5FC5\u987B\u5728 1\u2013720 \u4E4B\u95F4\uFF0C\u4F8B\u5982\uFF1A\u670D\u52A1\u5668\u5386\u53F2tv TV 168\u3002";
    }
    let servers;
    try {
      servers = await api.getServers();
    } catch (e) {
      return apiErrorText(e);
    }
    const list = Array.isArray(servers) ? servers : [];
    if (!list.length) return "\u5F53\u524D\u6CA1\u6709\u53EF\u7528\u7684\u670D\u52A1\u5668\u6570\u636E\u3002";
    let server;
    if (!code) {
      server = list[0];
      code = server.code;
    } else {
      const lower = code.toLowerCase();
      server = list.find((s) => String(s.code || "").toLowerCase() === lower) || list.find((s) => String(s.code || "").toLowerCase().includes(lower) || String(s.name || "").toLowerCase().includes(lower));
      if (!server) return `\u6CA1\u6709\u627E\u5230\u670D\u52A1\u5668\u300C${code}\u300D\u3002\u53EF\u7528\u4EE3\u7801\uFF1A${list.map((s) => s.code).join("\u3001")}`;
      code = server.code;
    }
    let points;
    try {
      points = await api.getServerHistory(code, hours);
    } catch (e) {
      return apiErrorText(e, `\u6CA1\u6709\u627E\u5230\u670D\u52A1\u5668 ${code} \u7684\u5386\u53F2\u6570\u636E\u3002`);
    }
    const sorted = (Array.isArray(points) ? points : []).filter((p) => p && Number.isFinite(Number(p.t))).sort((a, b) => Number(a.t) - Number(b.t));
    if (!sorted.length) return `\u670D\u52A1\u5668 ${code} \u6700\u8FD1 ${hours} \u5C0F\u65F6\u6CA1\u6709\u5386\u53F2\u91C7\u6837\u6570\u636E\u3002`;
    const values = sorted.map((p) => Number(p.online) || 0);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const latest = values[values.length - 1];
    const text = [
      `\u670D\u52A1\u5668\u4EBA\u6570\u5386\u53F2 \xB7 ${server.name || code}`,
      "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
      `\u4EE3\u7801\uFF1A${code} \xB7 \u6700\u8FD1 ${hours} \u5C0F\u65F6 \xB7 ${sorted.length} \u4E2A\u91C7\u6837\u70B9`,
      "\u3010\u7EDF\u8BA1\u3011",
      `\u6700\u65B0\u5728\u7EBF\uFF1A${formatNum(latest)}`,
      `\u5CF0\u503C\uFF1A${formatNum(max)} \xB7 \u6700\u4F4E\uFF1A${formatNum(min)} \xB7 \u5E73\u5747\uFF1A${avg.toFixed(1)}`,
      `\u8D77\u59CB\uFF1A${formatDateTime(sorted[0].t, tz)}`,
      `\u7ED3\u675F\uFF1A${formatDateTime(sorted[sorted.length - 1].t, tz)}`,
      "\u3010\u8D8B\u52BF\u3011",
      sparkline(values)
    ].join("\n");
    return deliver(ctx, config, session, {
      kind: "serverHistory",
      options,
      text,
      image: () => serverHistoryCard(server, code, sorted, hours, tz),
      caption: `\u670D\u52A1\u5668\u5386\u53F2tv \xB7 ${code} \xB7 \u6700\u8FD1 ${hours} \u5C0F\u65F6 \xB7 \u5CF0\u503C ${max}`,
      buttons: [[
        btn("24 \u5C0F\u65F6", `\u670D\u52A1\u5668\u5386\u53F2tv ${code} 24`, hours === 24),
        btn("7 \u5929", `\u670D\u52A1\u5668\u5386\u53F2tv ${code} 168`, hours === 168),
        btn("30 \u5929", `\u670D\u52A1\u5668\u5386\u53F2tv ${code} 720`, hours === 720),
        btn("\u5237\u65B0", `\u670D\u52A1\u5668\u5386\u53F2tv ${code} ${hours}`),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ]]
    });
  });
}

// src/util/footprint.ts
var FOOTPRINT_RANGES = {
  today: { label: "\u4ECA\u65E5", days: 0 },
  yesterday: { label: "\u6628\u65E5", days: 0, yesterday: true },
  sevenday: { label: "\u8FD1\u4E03\u65E5", days: 7 },
  month: { label: "\u8FD1\u4E00\u6708", days: 30 },
  year: { label: "\u8FD1\u4E00\u5E74", days: 365 }
};
var MAX_TRACK_POINTS = 8e3;
var BREAK_DISTANCE_METERS = 3e4;
var BREAK_TIME_SECONDS = 90;
function parseFootprintRange(value) {
  const s = String(value == null ? "" : value).trim().toLowerCase();
  if (!s) return null;
  if (["today", "\u4ECA\u65E5", "\u4ECA\u5929"].includes(s)) return "today";
  if (["yesterday", "\u6628\u65E5", "\u6628\u5929"].includes(s)) return "yesterday";
  if (["sevenday", "7d", "week", "\u8FD1\u4E03\u65E5", "\u8FD1\u4E03\u5929", "\u4E00\u5468"].includes(s)) return "sevenday";
  if (["month", "30d", "\u8FD1\u4E00\u6708", "\u8FD1\u4E00\u4E2A\u6708", "\u8FD130\u5929"].includes(s)) return "month";
  if (["year", "1y", "\u8FD1\u4E00\u5E74", "\u4E00\u5E74"].includes(s)) return "year";
  return null;
}
function timeParts(timeZone, date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const out = {};
  for (const part of parts) {
    if (part.type !== "literal") out[part.type] = part.value;
  }
  return out;
}
function shiftDate(timeZone, days) {
  const p = timeParts(timeZone, /* @__PURE__ */ new Date());
  const base = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day) - days);
  const d = new Date(base);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}
function getFootprintTimeRange(range, timeZone) {
  const config = FOOTPRINT_RANGES[range];
  if (range === "today") {
    const day2 = shiftDate(timeZone, 0);
    return { start: `${day2} 00:00:00`, end: `${day2} 23:59:59` };
  }
  if (range === "yesterday") {
    const day2 = shiftDate(timeZone, 1);
    return { start: `${day2} 00:00:00`, end: `${day2} 23:59:59` };
  }
  const day = shiftDate(timeZone, 0);
  return { start: `${shiftDate(timeZone, config.days)} 00:00:00`, end: `${day} 23:59:59` };
}
function parsePointTime(value) {
  const text = String(value == null ? "" : value).trim();
  if (!text) return NaN;
  const ts = Date.parse(text.replace(/-/g, "/"));
  return Number.isFinite(ts) ? Math.floor(ts / 1e3) : NaN;
}
function buildFootprint(history, options = {}) {
  const valid = [];
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const servers = /* @__PURE__ */ new Set();
  let firstTime = NaN;
  let lastTime = NaN;
  let distanceMeters = 0;
  for (const item of Array.isArray(history) ? history : []) {
    if (!item || typeof item !== "object") continue;
    const x = Number(item.axisX ?? item.x);
    const y = Number(item.axisZ ?? item.axisY ?? item.z);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    const heading = Number(item.heading);
    if (x === 0 && y === 0 && (heading === 0 || !Number.isFinite(heading))) continue;
    const time = parsePointTime(item.updateTime ?? item.time);
    if (time < firstTime || Number.isNaN(firstTime)) firstTime = time;
    if (time > lastTime || Number.isNaN(lastTime)) lastTime = time;
    const distance = Number(item.distance);
    if (Number.isFinite(distance) && distance > 0) distanceMeters += distance;
    const server = String(item.serverCode ?? item.server ?? "");
    if (server) servers.add(server);
    valid.push({ x, y, server, time, distance: Number.isFinite(distance) ? distance : 0 });
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  if (!valid.length) {
    return {
      segments: [],
      bounds: null,
      distanceMeters: 0,
      validCount: 0,
      servers: [],
      firstTime: NaN,
      lastTime: NaN
    };
  }
  const diagonal = Math.sqrt(Math.pow(maxX - minX, 2) + Math.pow(maxY - minY, 2));
  const minGap = Math.max(5, diagonal / 350);
  const segments = [];
  let current = [];
  let lastKept = null;
  let prev = null;
  const flush = () => {
    if (!current.length) return;
    if (prev && lastKept && (lastKept.x !== prev.x || lastKept.y !== prev.y)) {
      current.push({ x: prev.x, y: prev.y });
    }
    segments.push(current);
    current = [];
    lastKept = null;
  };
  for (const p of valid) {
    if (!prev) {
      current.push({ x: p.x, y: p.y });
      lastKept = { x: p.x, y: p.y };
      prev = p;
      continue;
    }
    const dx = p.x - prev.x;
    const dy = p.y - prev.y;
    const movedMeters = Math.sqrt(dx * dx + dy * dy) * 19;
    const timeGap = Number.isFinite(p.time) && Number.isFinite(prev.time) ? p.time - prev.time : 0;
    const serverChanged = !!p.server && !!prev.server && p.server !== prev.server;
    const breakTrack = movedMeters > BREAK_DISTANCE_METERS || timeGap > BREAK_TIME_SECONDS || serverChanged;
    if (breakTrack) {
      flush();
      current.push({ x: p.x, y: p.y });
      lastKept = { x: p.x, y: p.y };
    } else if (lastKept && Math.hypot(p.x - lastKept.x, p.y - lastKept.y) >= minGap) {
      current.push({ x: p.x, y: p.y });
      lastKept = { x: p.x, y: p.y };
    }
    prev = p;
  }
  flush();
  const total = segments.reduce((sum, segment) => sum + segment.length, 0);
  const maxPoints = Math.max(100, options.maxPoints ?? MAX_TRACK_POINTS);
  const thinned = total > maxPoints ? segments.map((segment) => {
    if (segment.length <= 2) return segment;
    const keep = Math.max(2, Math.floor(segment.length * maxPoints / total));
    const step = Math.max(1, Math.ceil(segment.length / keep));
    const out = [];
    for (let i = 0; i < segment.length; i += step) out.push(segment[i]);
    if (out[out.length - 1] !== segment[segment.length - 1]) out.push(segment[segment.length - 1]);
    return out;
  }) : segments;
  return {
    segments: thinned,
    bounds: { minX, minY, maxX, maxY },
    distanceMeters,
    validCount: valid.length,
    servers: [...servers],
    firstTime,
    lastTime
  };
}

// src/commands/mileage.ts
var FOOTPRINT_LIMIT = 2e5;
var RANKING_SHOW_COUNT = 10;
function rangeHint() {
  return "\u4ECA\u65E5 / \u6628\u65E5 / \u8FD1\u4E03\u65E5 / \u8FD1\u4E00\u6708 / \u8FD1\u4E00\u5E74";
}
function footprintText(opts) {
  const { summary } = opts;
  const lines = [
    `${opts.rangeLabel}\u8DB3\u8FF9 \xB7 ${opts.name || `\u7528\u6237 #${opts.id}`}`,
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501",
    `\u7528\u6237 ID\uFF1A#${opts.id}`,
    `\u65F6\u95F4\u8303\u56F4\uFF1A${formatDateTime(summary.firstTime, opts.timeZone)} \u2192 ${formatDateTime(summary.lastTime, opts.timeZone)}`,
    `\u533A\u95F4\u91CC\u7A0B\uFF1A${formatMeters(summary.distanceMeters)}`,
    `\u7D2F\u8BA1\u91CC\u7A0B\uFF1A${opts.totalKm != null ? `${formatNum(opts.totalKm)} km` : "\u2014"}`,
    `\u6709\u6548\u8F68\u8FF9\u70B9\uFF1A${formatNum(summary.validCount)}`,
    `\u670D\u52A1\u5668\uFF1A${summary.servers.join(" \xB7 ") || "\u2014"}`,
    "\u3010\u8F68\u8FF9\u3011"
  ];
  for (const segment of summary.segments.slice(0, 5)) {
    if (!segment.length) continue;
    const first = segment[0];
    const last = segment[segment.length - 1];
    lines.push(`\xB7 ${segment.length} \u70B9 \xB7 (${Math.round(first.x)}, ${Math.round(first.y)}) \u2192 (${Math.round(last.x)}, ${Math.round(last.y)})`);
  }
  if (summary.segments.length > 5) lines.push(`\u2026\u2026 \u5171 ${summary.segments.length} \u6BB5\u8F68\u8FF9`);
  return lines.join("\n");
}
function rankingText2(opts) {
  const typeText = opts.rankingType === 2 ? "\u4ECA\u65E5" : "\u603B";
  const lines = [`${typeText}\u91CC\u7A0B\u6392\u884C`, "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501"];
  if (!opts.items.length) lines.push("\u6682\u65E0\u6570\u636E\u3002");
  opts.items.slice(0, RANKING_SHOW_COUNT).forEach((item, index) => {
    lines.push(`${String(item.ranking ?? index + 1).padStart(2, " ")}. ${item.playerName || "\u672A\u77E5"} (#${item.accountId}) \xB7 ${item.serverCode || "\u2014"} \xB7 ${formatMeters(item.distance)}`);
  });
  if (opts.target) {
    lines.push("\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501");
    lines.push(`${opts.targetLabel}\uFF1A\u7B2C ${opts.target.ranking} \u540D \xB7 ${formatMeters(opts.target.distance)}`);
  } else if (opts.hasTarget) {
    lines.push("\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501");
    lines.push("\u8BE5\u73A9\u5BB6\u6682\u65E0\u8BE5\u699C\u5355\u91CC\u7A0B\u8BB0\u5F55\u3002");
  } else {
    lines.push("\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501");
    lines.push("\u7ED1\u5B9A TruckverseMP \u7528\u6237\u540E\u53EF\u663E\u793A\u81EA\u5DF1\u7684\u6392\u540D\u3002");
  }
  return lines.join("\n");
}
async function loadFootprintMap(ctx, config, api, summary) {
  if (!summary.bounds || !summary.segments.length) return null;
  try {
    return await loadTrackMapView(api, config, summary.bounds, summary.segments);
  } catch (error) {
    ctx.logger("tvmp").warn("\u8DB3\u8FF9\u5730\u56FE\u74E6\u7247\u52A0\u8F7D\u5931\u8D25\uFF1A%s", error?.message || error);
    return null;
  }
}
function applyMileage(ctx, config, api) {
  const tz = config.timezone;
  withOutputOptions(ctx.command("\u8DB3\u8FF9tv [userId:string] [range:string]", "\u67E5\u8BE2\u73A9\u5BB6\u884C\u9A76\u8DB3\u8FF9")).usage(`\u793A\u4F8B\uFF1A\u8DB3\u8FF9tv\uFF1B\u8DB3\u8FF9tv 21\uFF1B\u8DB3\u8FF9tv 21 \u8FD1\u4E03\u65E5\uFF1B\u8DB3\u8FF9tv \u8FD1\u4E00\u6708\u3002\u8303\u56F4\uFF1A${rangeHint()}`).action(async ({ session, options }, userIdArg, rangeArg) => {
    if (!session) return;
    let rawTarget = userIdArg;
    let rawRange = rangeArg;
    const firstRange = parseFootprintRange(rawTarget);
    if (firstRange && !rawRange) {
      rawRange = rawTarget;
      rawTarget = void 0;
    } else if (firstRange && rawRange) {
      const target2 = rawRange;
      rawRange = rawTarget;
      rawTarget = target2;
    }
    const range = parseFootprintRange(rawRange) || "today";
    if (rawRange && !parseFootprintRange(rawRange)) {
      return `\u8303\u56F4\u65E0\u6548\uFF0C\u8BF7\u4F7F\u7528\uFF1A${rangeHint()}\u3002`;
    }
    const target = await resolveTargets(ctx, session, rawTarget);
    if (target.error) return target.error;
    if (!target.ids?.length) return;
    const { start, end } = getFootprintTimeRange(range, tz);
    const rangeLabel = FOOTPRINT_RANGES[range].label;
    return await deliverTargets(session, target.ids, async (id) => {
      let history;
      let user = null;
      try {
        const [rows, profile] = await Promise.all([
          api.getPlayerHistory({ accountId: id, startTime: start, endTime: end, limit: FOOTPRINT_LIMIT }),
          api.getUser(id).catch(() => null)
        ]);
        history = rows;
        user = profile;
      } catch (error) {
        return apiErrorText(error, "\u67E5\u8BE2\u8DB3\u8FF9\u6570\u636E\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002");
      }
      const summary = buildFootprint(history);
      if (!summary.validCount) {
        return `${rangeLabel}\u6682\u65E0\u8DB3\u8FF9\u6570\u636E${user?.name ? `\uFF08${user.name}\uFF09` : ""}\u3002`;
      }
      const name2 = user?.name || String(history.find((item) => item?.playerName)?.playerName || `\u7528\u6237 #${id}`);
      const totalKm = Number(user?.totals?.distance_km);
      const total = Number.isFinite(totalKm) ? totalKm : void 0;
      const wantsImage = imageExpected(config, options, "footprint");
      let map = null;
      let avatar = "";
      if (wantsImage) {
        const core = loadFootprintMap(ctx, config, api, summary);
        const avatarJob = (async () => {
          if (!config.showAvatars) return "";
          const primary = user?.avatar ? await api.getImage(user.avatar) : "";
          return primary || await api.getImage("/truckverse-icon.png");
        })();
        [map, avatar] = await Promise.all([core, avatarJob]);
      }
      const mapUnavailable = wantsImage && config.map?.enabled !== false && !map;
      const targetCmd = `\u8DB3\u8FF9tv ${id} ${rangeLabel}`;
      return deliver(ctx, config, session, {
        kind: "footprint",
        options,
        text: footprintText({ id, name: name2, rangeLabel, summary, totalKm: total, timeZone: tz }),
        image: () => footprintCard({
          id,
          name: name2,
          rangeLabel,
          mileageMeters: summary.distanceMeters,
          totalKm: total,
          validCount: summary.validCount,
          firstTime: summary.firstTime,
          lastTime: summary.lastTime,
          servers: summary.servers,
          map,
          mapUnavailable,
          avatar
        }, tz),
        caption: `\u8DB3\u8FF9tv \xB7 ${name2} (#${id}) \xB7 ${rangeLabel}`,
        buttons: [[
          btn("\u5237\u65B0", targetCmd, true),
          btn("\u4ECA\u65E5\u91CC\u7A0B\u6392\u884Ctv", "\u4ECA\u65E5\u91CC\u7A0B\u6392\u884Ctv"),
          btn("\u67E5\u8BE2tv", `\u67E5\u8BE2tv ${id}`),
          btn("\u83DC\u5355tv", "\u83DC\u5355tv")
        ]]
      });
    });
  });
  const rankingHandler = (rankingType) => async ({ session, options }, targetArg) => {
    if (!session) return;
    const target = await resolveMentionTarget(ctx, session, targetArg);
    if (target.error) return target.error;
    let items;
    try {
      items = await api.getMileageRanking(rankingType, 100);
    } catch (error) {
      return apiErrorText(error, "\u67E5\u8BE2\u91CC\u7A0B\u6392\u884C\u699C\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002");
    }
    items = items.filter((item) => item && item.accountId != null).sort((a, b) => Number(a.ranking) - Number(b.ranking));
    let me = null;
    if (target.id) {
      try {
        me = await api.getPlayerMileage({ accountId: target.id, rankingType });
      } catch (error) {
        ctx.logger("tvmp").warn("\u73A9\u5BB6\u4E2A\u4EBA\u91CC\u7A0B\u67E5\u8BE2\u5931\u8D25\uFF1A%s", error?.message || error);
      }
    }
    if (!items.length && !me) return `${rankingType === 2 ? "\u4ECA\u65E5" : "\u603B"}\u91CC\u7A0B\u6682\u65E0\u6570\u636E\u3002`;
    const typeText = rankingType === 2 ? "\u4ECA\u65E5" : "\u603B";
    const targetLabel = target.atName ? `${target.atName} \u7684\u6392\u540D` : targetArg ? "\u5BF9\u65B9\u6392\u540D" : "\u6211\u7684\u6392\u540D";
    const myId = target.id;
    return deliver(ctx, config, session, {
      kind: "mileageRanking",
      options,
      text: rankingText2({ rankingType, items, target: me, targetLabel, hasTarget: !!target.id }),
      image: () => mileageRankingCard({
        rankingType,
        items,
        target: me,
        targetLabel,
        page: 1,
        pageCount: 1,
        timeZone: tz
      }, tz),
      caption: `${typeText}\u91CC\u7A0B\u6392\u884Ctv${myId && me ? ` \xB7 \u7B2C ${me.ranking} \u540D` : ""}`,
      buttons: [[
        btn(rankingType === 2 ? "\u603B\u91CC\u7A0B\u6392\u884Ctv" : "\u4ECA\u65E5\u91CC\u7A0B\u6392\u884Ctv", rankingType === 2 ? "\u603B\u91CC\u7A0B\u6392\u884Ctv" : "\u4ECA\u65E5\u91CC\u7A0B\u6392\u884Ctv", true),
        btn("\u5237\u65B0", rankingType === 2 ? "\u4ECA\u65E5\u91CC\u7A0B\u6392\u884Ctv" : "\u603B\u91CC\u7A0B\u6392\u884Ctv"),
        btn("\u6211\u7684\u7ED1\u5B9Atv", "\u6211\u7684\u7ED1\u5B9Atv"),
        btn("\u83DC\u5355tv", "\u83DC\u5355tv")
      ]]
    });
  };
  withOutputOptions(ctx.command("\u4ECA\u65E5\u91CC\u7A0B\u6392\u884Ctv [target:string]", "\u67E5\u770B\u4ECA\u65E5\u91CC\u7A0B\u6392\u884C\u699C")).usage("\u793A\u4F8B\uFF1A\u4ECA\u65E5\u91CC\u7A0B\u6392\u884Ctv\uFF1B\u4ECA\u65E5\u91CC\u7A0B\u6392\u884Ctv 21\uFF1B\u4ECA\u65E5\u91CC\u7A0B\u6392\u884Ctv @\u5DF2\u7ED1\u5B9A\u7528\u6237").action(rankingHandler(2));
  withOutputOptions(ctx.command("\u603B\u91CC\u7A0B\u6392\u884Ctv [target:string]", "\u67E5\u770B\u603B\u91CC\u7A0B\u6392\u884C\u699C")).usage("\u793A\u4F8B\uFF1A\u603B\u91CC\u7A0B\u6392\u884Ctv\uFF1B\u603B\u91CC\u7A0B\u6392\u884Ctv 21\uFF1B\u603B\u91CC\u7A0B\u6392\u884Ctv @\u5DF2\u7ED1\u5B9A\u7528\u6237").action(rankingHandler(1));
}

// src/index.ts
var name = "truckversemp-bot";
var inject = {
  optional: ["database", "puppeteer"]
};
var usage = `
TruckverseMP \u516C\u5171\u4FE1\u606F\u67E5\u8BE2\u63D2\u4EF6\u3002\u6240\u6709\u6307\u4EE4\u4EE5 **tv** \u7ED3\u5C3E\uFF0C\u4F8B\u5982\uFF1A\`\u83DC\u5355tv\`\u3001\`\u67E5\u8BE2tv 21\`\u3002

- \u9996\u6B21\u4F7F\u7528\uFF1A\`\u7ED1\u5B9Atv \u7528\u6237ID\`\uFF1B\u53EF\u7ED1\u5B9A\u591A\u4E2A ID\uFF0C\u7ED1\u5B9A\u540E\u67E5\u8BE2\u7C7B\u6307\u4EE4\u53EF\u7701\u7565 ID\uFF0C\u591A\u4E2A\u7ED1\u5B9A\u65F6\u56DE\u590D\u5E8F\u53F7\u9009\u62E9\uFF0C\u56DE\u590D all \u5355\u6B21\u6700\u591A\u67E5\u8BE2 5 \u4E2A\u3002
- \u884C\u9A76\u8DB3\u8FF9\uFF1A\`\u8DB3\u8FF9tv [\u7528\u6237ID] [\u4ECA\u65E5|\u6628\u65E5|\u8FD1\u4E03\u65E5|\u8FD1\u4E00\u6708|\u8FD1\u4E00\u5E74]\`\uFF1B\u4ECA\u65E5 / \u603B\u91CC\u7A0B\u699C\uFF1A\`\u4ECA\u65E5\u91CC\u7A0B\u6392\u884Ctv\`\u3001\`\u603B\u91CC\u7A0B\u6392\u884Ctv\`\u3002
- \u9664 \`\u5B9A\u4F4Dtv\` \u56FA\u5B9A\u4EC5\u56FE\u7247\u8F93\u51FA\u5916\uFF0C\u5217\u8868\u4E0E\u8BE6\u60C5\u9ED8\u8BA4\u8F93\u51FA\u7531\u300C\u8F93\u51FA\u8BBE\u7F6E\u300D\u9010\u9879\u914D\u7F6E\uFF0C\u4E5F\u53EF\u5728\u6307\u4EE4\u540E\u52A0 \`-i\`\uFF08\u56FE\u7247\uFF09\u6216 \`-t\`\uFF08\u6587\u5B57\uFF09\u4E34\u65F6\u8986\u76D6\u3002
- \u6587\u672C\u548C\u56FE\u7247\u5171\u7528\u540C\u4E00\u5957\u67E5\u8BE2\u3001\u7B5B\u9009\u4E0E\u5206\u9875\u903B\u8F91\uFF1B\u672A\u542F\u7528 puppeteer \u6216\u6E32\u67D3\u5931\u8D25\u65F6\u4F1A\u81EA\u52A8\u56DE\u9000\u4E3A\u6587\u5B57\u3002
- OneBot \u4E0E QQ \u5B98\u65B9\u9002\u914D\u5668\u5747\u53EF\u4F7F\u7528\uFF1BQQ \u5B98\u65B9\u53EF\u5728\u914D\u7F6E\u9879\u4E2D\u5F00\u542F Markdown\u3001\u5FEB\u6377\u6309\u94AE\u548C\u56FE\u7247\u5185\u5D4C\u4E0A\u4F20\u3002
`.trim();
var ONEBOT_PLATFORM = "onebot";
var OWNER_MARK = /* @__PURE__ */ Symbol.for("tvmp.command.owner");
function addAtId(ids, value) {
  if (value === void 0 || value === null || value === "") return;
  ids.add(String(value));
}
function collectCQAtIds(text, ids) {
  for (const match of text.matchAll(/\[CQ:at,[^\]]*?\bqq=([^,\]]+)/g)) {
    addAtId(ids, match[1]);
  }
  for (const match of text.matchAll(/<at\b[^>]*\bid=["']?([^"'\s>]+)/gi)) {
    addAtId(ids, match[1]);
  }
}
function getMentionIds(session) {
  const ids = /* @__PURE__ */ new Set();
  for (const element of session.elements || []) {
    if (element?.type === "at") addAtId(ids, element.attrs?.id);
  }
  const raw = session.onebot?.message;
  if (Array.isArray(raw)) {
    for (const segment of raw) {
      if (segment?.type === "at") {
        addAtId(ids, segment.data?.qq ?? segment.data?.user_id ?? segment.data?.id);
      }
    }
  } else if (typeof raw === "string") {
    collectCQAtIds(raw, ids);
  }
  const rawMessage = session.onebot?.raw_message;
  if (typeof rawMessage === "string") collectCQAtIds(rawMessage, ids);
  return [...ids];
}
function hasPlainAt(session) {
  const raw = session.onebot?.message;
  const sources = [
    session.content,
    session.onebot?.raw_message,
    typeof raw === "string" ? raw : ""
  ];
  return sources.some((source) => /^\s*(?:@|<at\b)/i.test(String(source || "")));
}
function isOwnCommand(ctx, session) {
  const content = String(session.stripped?.content ?? session.content ?? "").trim();
  const name2 = content.split(/[\s\u3000]/, 1)[0];
  if (!name2) return false;
  try {
    const command = ctx.$commander?.get(name2);
    return !!command && !!command.ctx?.[OWNER_MARK];
  } catch {
    return false;
  }
}
function shouldIgnoreOneBotMention(ctx, session, config) {
  if (session.platform !== ONEBOT_PLATFORM || !session.guildId) return false;
  if (!isOwnCommand(ctx, session)) return false;
  const selfId = String(session.selfId || session.bot?.selfId || "");
  const ids = getMentionIds(session);
  const configured = config?.onebot?.officialBotIds?.length ? config.onebot.officialBotIds : DEFAULT_OFFICIAL_BOT_IDS;
  const officialIds = new Set(configured.map((id) => String(id)));
  const hasSelf = ids.includes(selfId);
  const hasOfficial = ids.some((id) => officialIds.has(id));
  if (hasOfficial && !hasSelf) return true;
  if (ids.some((id) => /^all$/i.test(id))) return true;
  if (!ids.length) {
    if (session.stripped?.hasAt) return true;
    if (hasPlainAt(session)) return true;
  }
  return false;
}
function parseRobotUin(value) {
  const text = String(value == null ? "" : value);
  if (!text) return "";
  try {
    const url = new URL(text);
    const uin = url.searchParams.get("robot_uin");
    if (uin) return uin;
  } catch {
  }
  const match = /[?&]robot_uin=([^&#]+)/i.exec(text);
  return match ? decodeURIComponent(match[1]) : "";
}
async function discoverOfficialBotIds(ctx, config) {
  const ids = /* @__PURE__ */ new Set();
  const configured = config?.onebot?.officialBotIds;
  const base = configured?.length ? configured : DEFAULT_OFFICIAL_BOT_IDS;
  for (const id of base) ids.add(String(id));
  const bots = typeof ctx.bots?.forEach === "function" ? Array.from(ctx.bots) : [];
  for (const bot of bots) {
    if (!bot || bot.platform !== "qq") continue;
    try {
      const internal = bot.guildBot?.internal;
      if (!internal || typeof internal.getMe !== "function") continue;
      const me = await internal.getMe();
      if (!me) continue;
      if (me.robot_uin) ids.add(String(me.robot_uin));
      const uin = parseRobotUin(me.share_url);
      if (uin) ids.add(uin);
    } catch {
    }
  }
  return [...ids];
}
function createOfficialBotIdResolver(ctx, config) {
  let cache = null;
  let job = null;
  return async () => {
    if (cache && cache.expires > Date.now()) return cache.ids;
    if (job) return job;
    job = discoverOfficialBotIds(ctx, config).then((ids) => {
      cache = { ids, expires: Date.now() + 5 * 6e4 };
      return ids;
    }).catch(() => [...config?.onebot?.officialBotIds?.length ? config.onebot.officialBotIds : DEFAULT_OFFICIAL_BOT_IDS]).finally(() => {
      job = null;
    });
    return job;
  };
}
function apply(ctx, config) {
  const logger = ctx.logger("tvmp");
  const api = new TvApiClient(config.apiBase, config.apiTimeout, config.apiRetries, logger, config.evmApiBase);
  setupBindingModel(ctx);
  ctx[OWNER_MARK] = true;
  registerBindingPicker(ctx);
  applyAccount(ctx, config, api);
  applyBind(ctx, config, api);
  applyPlayer(ctx, config, api);
  applyMileage(ctx, config, api);
  applyPlatform(ctx, config, api);
  applyVtc(ctx, config, api);
  applyContent(ctx, config, api);
  applyExtended(ctx, config, api);
  const resolveOfficialIds = createOfficialBotIdResolver(ctx, config);
  ctx.middleware(async (session, next) => {
    if (session.platform === ONEBOT_PLATFORM) {
      const officialIds = await resolveOfficialIds();
      if (shouldIgnoreOneBotMention(ctx, session, { onebot: { officialBotIds: officialIds } })) return;
    } else if (shouldIgnoreOneBotMention(ctx, session, config)) {
      return;
    }
    return next();
  }, true);
  logger.info("TruckverseMP \u67E5\u8BE2\u63D2\u4EF6\u5DF2\u52A0\u8F7D\uFF1A%s", api.baseUrl);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Config,
  apply,
  discoverOfficialBotIds,
  inject,
  name,
  shouldIgnoreOneBotMention,
  usage
});
