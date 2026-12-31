/**
 * Clash Verge Rev / FlClash 扩展脚本  |  内嵌图标 v2
 *
 * 将本文件完整粘贴到脚本编辑器，保存后使用规则模式。无需安装依赖。
 * 只重建分流相关配置，不开启 TUN、局域网共享或新端口。
 * 图标为内置的 Base64 SVG，无需联网或字体。规则数据由内核独立获取和缓存。
 * FlClash 请在当前订阅的「扩展」里选中此脚本并应用，代理页选「列表」，
 * 图标样式选「纯图标」或「色块」。Clash Verge Rev 请开启「代理组图标」。
 * 规则源 https://github.com/MetaCubeX/meta-rules-dat
 * 文档   https://wiki.metacubex.one/  ·  https://www.clashverge.dev/guide/script.html
 */

// ── 用户设置 ─────────────────────────────────────────────────────────
const MAX_OPTIONS = {
  // 留空匹配所有订阅。若只想处理部分订阅，请写完整名称，如 ["主订阅"]。
  profiles: [],
  // color 彩色、blue 统一蓝色、off 关闭。这三种模式不改组名。
  // 只显示文字的客户端或标签页可改成 emoji。图标会加进组名，可能需要重新选择节点。
  iconStyle: "color",
  pinnedRegions: [],       // 常用地区置顶，如 ["JP", "HK", "US"]。没有节点的地区会自动跳过
  dns: "auto",             // auto 有 DNS 配置就保留，否则启用分流 DNS。可改 keep / split
  source: "github",        // github 经「节点选择」下载。jsdelivr 直连同一仓库的 CDN
  strategy: "url-test",    // url-test 延迟优选，fallback 按可用顺序切换
  interval: 600,           // 测速间隔，单位秒
  tolerance: 60,           // 切换延迟容差，单位毫秒
  testUrl: "https://cp.cloudflare.com/generate_204",
  ads: true,               // 运行时也可在「广告过滤」中改选 PASS 恢复正常分流
  lowRate: true,           // 额外收纳 0.1x、0.25 倍、倍率 0.5 等线路
  individualNodes: false,  // true 允许每个应用直接选单个节点，列表会变长

  // 仅用于 proxy-providers。运行时才能读到远端节点，可指定要额外展示的地区。
  // 例如 ["HK", "JP", "SG", "US"]。留空不猜测未知地区，远端节点仍进总自动和手动组。
  providerRegions: [],

  // 应用独立开关。移除某个键，该应用跟随「节点选择」，不再生成其专属组。
  services: [
    "ai", "github", "youtube", "google", "telegram", "netflix", "spotify",
    "tiktok", "instagram", "twitter", "steam", "apple", "microsoft"
  ],
  // 默认出口，可用地区代码、AUTO、MANUAL、DIRECT、PROXY。例如 { ai: "US", apple: "DIRECT" }
  // 缺失的地区回到 PROXY。已保存的客户端选择可能优先于这里的默认值。
  prefer: {},
  // 个人规则优先于广告和应用，在局域网保护之后。按顺序匹配。
  // 例如 { suffix: "example.org", via: "DIRECT" }, { domain: "api.example.net", via: "ai" }
  // via 可用应用键、地区代码、PROXY、DIRECT、REJECT、AUTO、MANUAL。
  overrides: []
};

// ── 节点识别 ─────────────────────────────────────────────────────────
// 中文地名和旗帜直接匹配。英语别名按字母边界匹配，让 02-HK、HK01 有效，RUSSIA 不命中 US。
// 多段线路取最后出现的地区。原始节点名只用于引用，不被规范化结果替换。
const MAX_REGIONS = [
  ["HK", "香港",   "香港|港岛|港島|九龙|九龍|🇭🇰", "hk|hkg|hong[ _-]*kong"],
  ["TW", "台湾",   "台湾|台灣|臺灣|台北|臺北|高雄|新北|🇹🇼", "tw|twn|tpe|taiwan|taipei"],
  ["SG", "新加坡", "新加坡|狮城|獅城|新嘉坡|🇸🇬", "sg|sgp|sin|singapore"],
  ["JP", "日本",   "日本|东京|東京|大阪|福冈|福岡|名古屋|🇯🇵", "jp|jpn|nrt|kix|japan|tokyo|osaka"],
  ["US", "美国",   "美国|美國|美西|美东|美東|洛杉矶|洛杉磯|西雅图|西雅圖|纽约|紐約|硅谷|矽谷|圣何塞|旧金山|舊金山|🇺🇸",
    "us|usa|lax|sfo|sjc|nyc|jfk|america|united[ _-]*states|los[ _-]*angeles|new[ _-]*york|seattle|san[ _-]*(jose|francisco)"],
  ["KR", "韩国",   "韩国|韓國|首尔|首爾|釜山|🇰🇷", "kr|kor|icn|korea|seoul|busan"],
  ["GB", "英国",   "英国|英國|伦敦|倫敦|曼彻斯特|🇬🇧", "gb|gbr|uk|lhr|london|britain|england|united[ _-]*kingdom"],
  ["DE", "德国",   "德国|德國|法兰克福|法蘭克福|柏林|🇩🇪", "de|deu|fra|germany|frankfurt|berlin"],
  ["FR", "法国",   "法国|法國|巴黎|🇫🇷", "fr|france|paris"],
  ["NL", "荷兰",   "荷兰|荷蘭|阿姆斯特丹|🇳🇱", "nl|nld|ams|netherlands|amsterdam"],
  ["CA", "加拿大", "加拿大|温哥华|溫哥華|多伦多|多倫多|🇨🇦", "ca|canada|toronto|vancouver|yvr|yyz"],
  ["AU", "澳大利亚", "澳大利亚|澳大利亞|澳洲|悉尼|雪梨|墨尔本|墨爾本|🇦🇺", "au|aus|syd|australia|sydney|melbourne"],
  ["MO", "澳门",   "澳门|澳門|🇲🇴", "mo|macau|macao"],
  ["IN", "印度",   "印度|孟买|孟買|新德里|🇮🇳", "in|ind|india|mumbai|delhi"],
  ["ID", "印度尼西亚", "印度尼西亚|印度尼西亞|印尼|雅加达|雅加達|🇮🇩", "id|idn|indonesia|jakarta"],
  ["MY", "马来西亚", "马来西亚|馬來西亞|大马|大馬|吉隆坡|🇲🇾", "my|mys|malaysia|kuala[ _-]*lumpur"],
  ["TH", "泰国",   "泰国|泰國|曼谷|🇹🇭", "th|tha|thailand|bangkok"],
  ["VN", "越南",   "越南|胡志明|河内|河內|🇻🇳", "vn|vnm|vietnam|hanoi"],
  ["PH", "菲律宾", "菲律宾|菲律賓|马尼拉|馬尼拉|🇵🇭", "ph|phl|philippines|manila"],
  ["TR", "土耳其", "土耳其|伊斯坦布尔|伊斯坦堡|🇹🇷", "tr|tur|turkey|türkiye|istanbul"],
  ["RU", "俄罗斯", "俄罗斯|俄羅斯|莫斯科|🇷🇺", "ru|rus|russia|moscow"],
  ["BR", "巴西",   "巴西|圣保罗|聖保羅|🇧🇷", "br|bra|brazil|brasil"],
  ["CH", "瑞士",   "瑞士|苏黎世|蘇黎世|🇨🇭", "ch|che|switzerland|zurich"],
  ["IT", "意大利", "意大利|義大利|米兰|米蘭|🇮🇹", "it|ita|italy|milan"],
  ["ES", "西班牙", "西班牙|马德里|馬德里|🇪🇸", "es|esp|spain|madrid"],
  ["AE", "阿联酋", "阿联酋|阿聯酋|迪拜|杜拜|🇦🇪", "ae|uae|dxb|dubai"],
  ["ZA", "南非",   "南非|约翰内斯堡|🇿🇦", "za|zaf|south[ _-]*africa"]
];

// 同一条窄匹配表达式也交给内核筛选动态节点。图标后还必须出现公告关键词。
const MAX_NOTICE = /^[\s【\[（(★☆📢📣⚠️⏳💡📊📈📉📆📅⏰⌛🚀]*(剩余流量|剩餘流量|流量剩余|流量剩餘|已用流量|套餐到期|到期时间|到期時間|距离下次重置|距離下次重置|下次重置|流量重置|重置时间|重置時間|订阅到期|訂閱到期|订阅更新|訂閱更新|订阅地址|訂閱地址|邀请返佣|公告[:：】\]]|官[网網]\s*[:：]|官方[网網]站|有效期至|剩[余餘]\s*[:：0-9]|expire[sd]?\s*(on|at|[:：])|traffic\s*(left|remaining|[:：])|https?:\/\/)/iu;
const MAX_LOW_RATE = /低倍率|低倍节点|低倍節點|(^|[^\d.])0\.\d*[1-9]\d*\s*[x×✕✖倍]|(?:倍率\s*[:：=]?\s*|(?:^|[^a-z])[x×✕✖]\uFE0F?\s*)0\.\d*[1-9]\d*(?![\d.])/i;
const MAX_ARROWS = ">→⇒➜⟶➡➝";
const MAX_ROUTE_PREFIX = new RegExp("^.*[" + MAX_ARROWS + "]");
const MAX_RESERVED = ["DIRECT", "REJECT", "REJECT-DROP", "PASS", "PASS-RULE", "COMPATIBLE", "GLOBAL"];

function maxRegionPattern(row) {
  return "(" + row[2] + ")|(^|[^a-z])(" + row[3] + ")([^a-z]|$)";
}

// 动态集合交由内核筛选。要求匹配出现在最后一个方向箭头之后，避免 HK→JP 也进入香港。
function maxProviderPattern(row) {
  const arrows = MAX_ARROWS;
  const local = row[0] === "IN" ? "印度($|[^尼" + arrows + "])|孟买|孟買|新德里|🇮🇳" : row[2];
  return "((" + local + ")|(^|[^a-z])(" + row[3] + ")([^a-z" + arrows + "]|$))[^" + arrows + "]*$";
}

function maxClassify(names) {
  const buckets = new Map();
  const matchers = MAX_REGIONS.map(row => [row[0], new RegExp(maxRegionPattern(row), "ig")]);
  function add(key, name) {
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(name);
  }
  for (const name of names) {
    const text = name.replace(/[！-～]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248))
      .replace(/\bID\s*[:=#]\s*\d+/ig, " ");
    // HK → 未知出口 也不归到香港。倍率可能写在入口一侧，仍从完整节点名提取。
    const destination = text.replace(MAX_ROUTE_PREFIX, "");
    let chosen = "OTHER", last = -1;
    for (const [key, regex] of matchers) {
      let match;
      while ((match = regex.exec(destination)) !== null) {
        const pos = match.index + (match[2] || "").length;
        if (pos >= last) { last = pos; chosen = key; }
      }
    }
    add(chosen, name);
    if (MAX_LOW_RATE.test(text)) add("LOW", name);
  }
  return buckets;
}

function maxUnique(used, base) {
  let value = base, i = 2;
  while (used.has(value)) value = base + " · " + i++;
  used.add(value);
  return value;
}

function maxInventory(config, opt) {
  const original = config.proxies || [];
  const providers = config["proxy-providers"] || {};
  if (!Array.isArray(original) || typeof providers !== "object" || Array.isArray(providers)) {
    throw new Error("订阅结构不正确");
  }
  const sources = Object.keys(providers);
  const used = new Set(MAX_RESERVED);
  const locked = new Set(MAX_RESERVED.concat(original.map(p => p && p.name), sources));
  const names = [], proxies = [];
  for (const p of original) {
    if (!p || typeof p.name !== "string" || !p.name.trim()) throw new Error("存在无名节点");
    const name = used.has(p.name) ? maxUnique(locked, p.name) : p.name;
    used.add(name);
    proxies.push(name === p.name ? p : { ...p, name });
    if (!MAX_NOTICE.test(name) && !/^(direct|reject|reject-drop|pass|pass-rule|compatible)$/i.test(p.type)) {
      names.push(name);
    }
  }
  if (!names.length && !sources.length) return null;
  const nextProviders = Object.create(null);
  for (const key of sources) {
    const provider = providers[key];
    if (!provider || typeof provider !== "object") throw new Error("代理集合缺少定义");
    // use 引入的节点由 provider 负责测速。已有健康检查（包括明确关闭）保持不变。
    const health = provider["health-check"] || {
      enable: true, url: opt.testUrl, interval: opt.interval, lazy: true, timeout: 5000
    };
    nextProviders[key] = { ...provider, "health-check": health };
  }
  return { names, proxies, sources, providers: nextProviders, locked };
}

// ── 策略组与规则表 ───────────────────────────────────────────────────
// 每条记录同时决定策略组、规则文件和优先级。细分域名在所属平台之前。
const MAX_APPS = [
  ["ai",        "AI 服务",    "category-ai-!cn"],
  ["github",    "GitHub",     "github"],
  ["youtube",   "YouTube",    "youtube"],
  ["telegram",  "Telegram",   "telegram"],
  ["netflix",   "Netflix",    "netflix"],
  ["spotify",   "Spotify",    "spotify"],
  ["tiktok",    "TikTok",     "tiktok"],
  ["instagram", "Instagram",  "instagram"],
  ["twitter",   "X / Twitter","twitter"],
  ["steam",     "Steam",      "steam"],
  ["google",    "Google",     "google"],
  ["apple",     "Apple",      "apple"],
  ["microsoft", "Microsoft",  "microsoft"]
];

function maxGroups(pool, opt) {
  const { names, sources, locked } = pool;
  const id = Object.create(null);
  const sections = [], helpers = [], applications = [];
  // 用内部键绑定图标。即使重名导致组名自动追加「· 2」，图标和引用仍然一致。
  const icons = new Map();
  function allocate(label, key) {
    if (opt.iconStyle === "emoji") return maxUnique(locked, maxSymbol(key) + " " + label);
    const name = maxUnique(locked, label);
    if (opt.iconStyle !== "off") icons.set(name, maxIcon(key, opt.iconStyle));
    return name;
  }
  const select = (name, proxies) => ({ name, type: "select", proxies });
  const unique = values => Array.from(new Set(values));
  const withSources = (group, use, pattern) => {
    if (use.length) {
      group.use = use.slice();
      group["exclude-filter"] = "(?i)" + MAX_NOTICE.source;
      group["empty-fallback"] = "REJECT";
      if (pattern) group.filter = "(?i)" + pattern;
    }
    return group;
  };
  function timed(name, nodes, use, pattern, hidden) {
    const g = {
      name, type: opt.strategy, proxies: nodes.slice(), url: opt.testUrl,
      interval: opt.interval, timeout: 5000, lazy: true, hidden
    };
    if (g.type === "url-test") g.tolerance = opt.tolerance;
    return withSources(g, use, pattern);
  }

  id.PROXY = allocate("节点选择", "PROXY");
  id.AUTO = opt.strategy === "fallback" ? allocate("故障转移", "FALLBACK") : allocate("自动优选", "AUTO");
  id.MANUAL = allocate("手动选择", "MANUAL");
  id.DIRECT = "DIRECT";
  id.REJECT = "REJECT";

  const buckets = maxClassify(names);
  const areas = [];
  function addArea(key, label, pattern) {
    const nodes = buckets.get(key) || [];
    const use = pattern && opt.providerRegions.includes(key) ? sources : [];
    if (!nodes.length && !use.length) return;
    const title = allocate(label, key);
    const entries = nodes.slice();
    if (nodes.length > 1 || use.length) {
      const quick = allocate((opt.strategy === "fallback" ? "回退 · " : "自动 · ") + label, key);
      helpers.push(timed(quick, nodes, use, pattern, true));
      entries.unshift(quick);
    }
    areas.push(title);
    id[key] = title;
    sections.push(withSources(select(title, entries), use, pattern));
  }
  // 置顶只影响显示顺序，不创建空组，也不改动自动测速的节点顺序。
  const regions = new Map(MAX_REGIONS.map(row => [row[0], row]));
  const pins = Array.isArray(opt.pinnedRegions) ? opt.pinnedRegions : [];
  for (const code of unique([...pins, ...regions.keys()])) {
    const row = regions.get(code);
    if (row) addArea(code, row[1], maxProviderPattern(row));
  }
  addArea("OTHER", "其他地区", "");
  if (opt.lowRate) addArea("LOW", "低倍率", "");

  const all = timed(id.AUTO, names, sources, "", false);
  const manual = withSources(select(id.MANUAL, names.slice()), sources);
  const primary = select(id.PROXY, [id.AUTO, id.MANUAL, ...areas, "DIRECT"]);
  const common = [id.PROXY, ...areas, id.MANUAL, id.AUTO, "DIRECT"];
  const enabled = new Set(opt.services);
  for (const [key, label] of MAX_APPS) {
    if (!enabled.has(key)) {
      id[key] = id.PROXY;
      continue;
    }
    const preferred = opt.prefer[key];
    const first = preferred && (preferred === "DIRECT" || preferred === "AUTO" ||
      preferred === "MANUAL" || areas.includes(id[preferred])) ? id[preferred] : id.PROXY;
    const choices = unique([first, ...common]);
    if (opt.individualNodes) choices.push(...names);
    const group = select(allocate(label, key), choices);
    id[key] = group.name;
    applications.push(withSources(group, opt.individualNodes ? sources : []));
  }
  if (opt.ads) {
    id.ADS = allocate("广告过滤", "ADS");
    applications.push(select(id.ADS, ["REJECT", "PASS"]));
  }
  id.FINAL = allocate("漏网之鱼", "FINAL");
  const finalGroup = select(id.FINAL, common);
  const groups = [primary, ...applications, finalGroup, all, manual, ...sections, ...helpers];
  for (const group of groups) {
    if (icons.has(group.name)) group.icon = icons.get(group.name);
  }
  return { id, groups };
}

function maxRules(id, opt) {
  const providers = {};
  const rules = [];
  const mirror = opt.source === "jsdelivr";
  const base = mirror ? "https://cdn.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/"
                      : "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/";
  function bind(key, file, target, ip, noResolve) {
    const name = "max2-" + key;
    const path = "geo/" + (ip ? "geoip/" : "geosite/") + file + ".mrs";
    providers[name] = {
      type: "http", format: "mrs", behavior: ip ? "ipcidr" : "domain",
      url: base + path, path: "./ruleset/max2/" + name + ".mrs",
      "path-in-bundle": path, proxy: mirror ? "DIRECT" : id.PROXY, interval: 86400
    };
    rules.push("RULE-SET," + name + "," + target + (noResolve ? ",no-resolve" : ""));
  }

  // 内网和常见本地域名在本地保护，首次拉取规则失败时仍可访问。
  for (const suffix of ["localhost", "local", "lan", "localdomain", "internal", "home.arpa"]) {
    rules.push("DOMAIN-SUFFIX," + suffix + ",DIRECT");
  }
  for (const cidr of [
    "0.0.0.0/8", "10.0.0.0/8", "100.64.0.0/10", "127.0.0.0/8", "169.254.0.0/16",
    "172.16.0.0/12", "192.168.0.0/16", "224.0.0.0/4", "255.255.255.255/32",
    "::/128", "::1/128", "fc00::/7", "fe80::/10", "ff00::/8"
  ]) rules.push("IP-CIDR," + cidr + ",DIRECT,no-resolve");
  bind("private", "private", "DIRECT");

  for (const entry of opt.overrides) {
    const domain = entry.domain || entry.suffix;
    const target = id[entry.via];
    if (!!entry.domain === !!entry.suffix || typeof domain !== "string" || !target ||
        !/^[a-z0-9_-]+(\.[a-z0-9_-]+)*$/i.test(domain)) {
      throw new Error("自定义规则有误，请检查域名和出口");
    }
    rules.push((entry.domain ? "DOMAIN," : "DOMAIN-SUFFIX,") + domain.toLowerCase() + "," + target);
  }
  if (opt.ads) bind("ads", "category-ads-all", id.ADS);

  // 微信和 Apple 中国域名按边界匹配，避免误伤名字里带 weixin 的无关域名。
  for (const domain of ["weixin.qq.com", "weixin.com", "wechat.com", "wechatpay.com",
    "apple.com.cn", "icloud.com.cn"]) {
    rules.push("DOMAIN-SUFFIX," + domain + ",DIRECT");
  }
  bind("apple-cn", "apple-cn", "DIRECT");
  bind("ms-cn", "microsoft@cn", "DIRECT");
  bind("steam-cn", "steam@cn", "DIRECT");
  for (const [key, , file] of MAX_APPS) {
    // 收起应用后仍保留它的归类，避免 Gemini 落入 Google、GitHub 落入 Microsoft。
    bind(key, file, id[key]);
  }
  bind("cn", "cn", "DIRECT");
  rules.push("DOMAIN-SUFFIX,cn,DIRECT");
  bind("global", "geolocation-!cn", id.PROXY);
  bind("tg-ip", "telegram", id.telegram, true, true);
  // 唯一主动解析目标 IP 的规则留在末尾，补足不在域名表内的国内站点。
  bind("cn-ip", "cn", "DIRECT", true, false);
  rules.push("MATCH," + id.FINAL);
  return { providers, rules };
}

// ── DNS 与兼容性保护 ──────────────────────────────────────────────────
function maxDns(config, id, opt) {
  const old = config.dns || {};
  if (opt.dns === "keep" || (opt.dns === "auto" && Object.keys(old).length)) return config.dns;
  const local = ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query"];
  const policy = {
    "rule-set:max2-private": ["system"],
    "rule-set:max2-cn,max2-apple-cn,max2-ms-cn,max2-steam-cn": local
  };
  // 先让订阅提供商能独立解析，再使用代理组解析其他域名，避免依赖尚未加载的节点。
  for (const source of Object.values(config["proxy-providers"] || {})) {
    const match = /^https?:\/\/([a-z0-9.-]+)(?:[:/]|$)/i.exec(source.url || "");
    if (match && !/^[0-9.]+$/.test(match[1]) && match[1].includes(".")) {
      policy[match[1].toLowerCase()] = local;
    }
  }
  const dns = {
    enable: true, ipv6: config.ipv6 === true, "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    "fake-ip-filter": [
      "rule-set:max2-private", "+.lan", "+.local", "+.home.arpa", "+.localhost",
      "+.localdomain", "+.internal", "+.in-addr.arpa", "+.ip6.arpa",
      "time.*.com", "time.*.gov", "+.pool.ntp.org", "time.apple.com",
      "captive.apple.com", "dns.msftncsi.com", "www.msftconnecttest.com",
      "stun.*.*", "stun.*.*.*", "+.stun.playstation.net", "+.xboxlive.com",
      "+.srv.nintendo.net", "+.turn.twilio.com", "+.stun.twilio.com"
    ],
    "default-nameserver": ["223.5.5.5", "119.29.29.29"],
    "proxy-server-nameserver": local,
    "direct-nameserver": local, "direct-nameserver-follow-policy": true,
    "nameserver-policy": policy,
    nameserver: ["https://1.1.1.1/dns-query#" + id.PROXY, "https://8.8.8.8/dns-query#" + id.PROXY]
  };
  if (old.listen) dns.listen = old.listen;
  return dns;
}

// 与旧策略组或规则集耦合的链式代理、DNS、嗅探和监听器不能留下失效引用。
// 对独立引用的规则源按需保留；复杂依赖无法安全迁移时整份回退，不输出半成品。
function maxCheckLinks(input, output) {
  const previous = new Set((input["proxy-groups"] || []).map(g => g.name));
  const valid = new Set(MAX_RESERVED.concat(output.proxies.map(p => p.name),
    output["proxy-groups"].map(g => g.name)));
  const oldRules = input["rule-providers"] || {};
  const newRules = output["rule-providers"];
  const pending = new Set();
  function checkProxy(name) {
    if (typeof name === "string" && previous.has(name) && !valid.has(name)) {
      throw new Error("原配置的外部字段依赖旧策略组");
    }
  }
  function scan(value, key) {
    if (Array.isArray(value)) { value.forEach(v => scan(v, key)); return; }
    if (value && typeof value === "object") {
      for (const k of Object.keys(value)) { scan(k, ""); scan(value[k], k); }
      return;
    }
    if (typeof value !== "string") return;
    if (key === "route-address-set" || key === "route-exclude-address-set") pending.add(value);
    if (key === "tunnels") checkProxy((value.split(",")[3] || "").trim());
    if (key === "proxy" || key === "dialer-proxy" || key === "detour") checkProxy(value);
    const fragment = value.indexOf("#");
    if (fragment >= 0) checkProxy(value.slice(fragment + 1).split("&")[0]);
    if (/^rule-set:/i.test(value)) {
      value.slice(9).split(",").forEach(k => pending.add(k));
    } else if (/^rule-set,/i.test(value)) pending.add(value.split(",")[1]);
  }
  for (const k of ["dns", "sniffer", "tun", "listeners", "tunnels", "ntp", "proxy-providers"]) scan(output[k], k);
  const newGroupNames = new Set(output["proxy-groups"].map(g => g.name));
  function checkBootstrap(value) {
    checkProxy(value);
    if (newGroupNames.has(value)) throw new Error("代理链或集合下载依赖新策略组，可能产生循环");
  }
  for (const p of output.proxies) checkBootstrap(p["dialer-proxy"]);
  for (const p of Object.values(output["proxy-providers"] || {})) {
    checkBootstrap(p.proxy);
    if (p.override) checkBootstrap(p.override["dialer-proxy"]);
  }
  if (input["sub-rules"] && Object.keys(input["sub-rules"]).length) {
    throw new Error("检测到自定义子规则，请使用独立订阅配置");
  }
  for (const key of pending) {
    if (Object.prototype.hasOwnProperty.call(newRules, key)) continue;
    if (key === "__proto__" || !Object.prototype.hasOwnProperty.call(oldRules, key)) {
      throw new Error("外部字段引用了缺失的规则集");
    }
    checkProxy(oldRules[key].proxy);
    newRules[key] = oldRules[key];
  }
}

function main(config, profileName) {
  if (!config || typeof config !== "object" || Array.isArray(config)) return config;
  try {
    const opt = MAX_OPTIONS;
    if (![opt.profiles, opt.services, opt.providerRegions, opt.overrides].every(Array.isArray) ||
        !opt.prefer || typeof opt.prefer !== "object" || Array.isArray(opt.prefer) ||
        ![opt.ads, opt.lowRate, opt.individualNodes].every(v => typeof v === "boolean") ||
        opt.providerRegions.some(k => !MAX_REGIONS.some(row => row[0] === k)) ||
        opt.services.some(k => !MAX_APPS.some(row => row[0] === k))) {
      throw new Error("请检查订阅、地区、应用及开关设置");
    }
    if (opt.profiles.length && !opt.profiles.includes(profileName)) return config;
    if (!["auto", "split", "keep"].includes(opt.dns) || !["github", "jsdelivr"].includes(opt.source) ||
        !["url-test", "fallback"].includes(opt.strategy) || !Number.isInteger(opt.interval) ||
        opt.interval < 30 || !Number.isInteger(opt.tolerance) || opt.tolerance < 0 ||
        !/^https?:\/\/[^\s]+$/i.test(opt.testUrl)) throw new Error("请检查脚本顶部的设置");
    const pool = maxInventory(config, opt);
    if (!pool) return config;
    const { groups, id } = maxGroups(pool, opt);
    const { rules, providers } = maxRules(id, opt);
    const next = {
      ...config, mode: "rule", proxies: pool.proxies,
      profile: { "store-selected": true, ...(config.profile || {}) },
      "proxy-groups": groups, "rule-providers": providers, rules
    };
    if (pool.sources.length) next["proxy-providers"] = pool.providers;
    const dns = maxDns(config, id, opt);
    if (dns !== undefined) next.dns = dns;
    maxCheckLinks(config, next);
    return next;
  } catch (error) {
    // 不输出节点、订阅 URL 或鉴权信息。
    if (typeof console !== "undefined" && typeof console.warn === "function") {
      const reason = error && error.message;
      console.warn("[MAX] 已保留原配置。" + (/^[\u4e00-\u9fff]/.test(reason) ? reason : "请检查输入与脚本选项。"));
    }
    return config;
  }
}

// ── 内嵌图标 ─────────────────────────────────────────────────────────
// 仅在 emoji 模式下使用，同一处命名会同时更新分组、规则和 DNS 引用。
const MAX_SYMBOLS = {
  PROXY: "🧭", AUTO: "⚡", FALLBACK: "🔁", MANUAL: "🎛️", ADS: "🛡️", FINAL: "🐟",
  LOW: "🍃", OTHER: "🌐", ai: "✨", github: "🐙", youtube: "📺", telegram: "✈️",
  netflix: "🎬", spotify: "🎧", tiktok: "🎵", instagram: "📷", twitter: "🐦",
  steam: "🎮", google: "🔎", apple: "🍎", microsoft: "🪟"
};
function maxSymbol(key) {
  if (MAX_SYMBOLS[key]) return MAX_SYMBOLS[key];
  const row = MAX_REGIONS.find(r => r[0] === key);
  return row ? row[2].split("|").pop() : "🌐";
}

// 统一 32 × 32 画布。每项由两个渐变色和白色图形组成，负空间透出底色。
// 只绘制下方预设的图形和地区代码，订阅、节点名称及连接信息不会写入图标。
function maxLine(d, width) {
  return '<path fill="none" stroke="white" stroke-width="' + (width || 2.2) +
    '" stroke-linecap="round" stroke-linejoin="round" d="' + d + '"/>';
}

const MAX_GLYPHS = {
  PROXY: ["439CFF", "2445DC",
    '<circle cx="16" cy="16" r="10.2" fill="none" stroke="white" stroke-width="2"/>' +
    '<path d="M21.8 10.2 18 18l-4-4Z"/><path opacity=".65" d="m10.2 21.8 3.8-7.8 4 4Z"/>'],
  AUTO: ["1BC8BA", "007E90",
    maxLine("M6.7 22a10.3 10.3 0 1 1 18.6 0M8 12.4l1.6 1.1M16 7.5v2.1M24 12.4l-1.6 1.1") +
    '<path d="M13.9 17.6 20.1 11.7 17.8 20a2.35 2.35 0 1 1-3.9-2.4Z"/>'],
  MANUAL: ["9087FF", "5941D9",
    maxLine("M6.7 9.5h18.6M6.7 16h18.6M6.7 22.5h18.6", 2) +
    '<circle cx="12" cy="9.5" r="2.8"/><circle cx="21" cy="16" r="2.8"/><circle cx="14" cy="22.5" r="2.8"/>'],
  FALLBACK: ["1BC8BA", "007E90",
    maxLine("M6.5 14v-.5a3 3 0 0 1 3-3h15m-4.2-4.2 4.2 4.2-4.2 4.2M25.5 18v.5a3 3 0 0 1-3 3h-15m4.2 4.2-4.2-4.2 4.2-4.2", 2.6)],
  ADS: ["FF7966", "DF2852",
    '<path fill-rule="evenodd" d="M16 5 25 8.7v6.1c0 5.6-3.8 10-9 12.2-5.2-2.2-9-6.6-9-12.2V8.7ZM10.6 16.1l4.2 4.2 7-7-1.8-1.8-5.2 5.3-2.4-2.5Z"/>'],
  FINAL: ["479FEF", "3355B8",
    '<path fill-rule="evenodd" d="M5 10.4 11 15C15 9 22.4 8.7 27 16c-4.6 7.3-12 7-16 1l-6 4.6Zm17.3 5a1.25 1.25 0 1 0-2.5 0 1.25 1.25 0 1 0 2.5 0Z"/>'],
  LOW: ["4CC78B", "008561",
    '<path d="M26 5.6c-.4 4.3-1.5 7.4-3.1 9.8l-5.8.9 4.2 1.1q-3.2 3.8-8.7 4.5l8.2-11.4L6.9 25.5a1.2 1.2 0 0 1-1.7-1.7l3.4-3.4C7 13.3 14.3 6.4 26 5.6Z"/>'],
  OTHER: ["8696AF", "435670",
    maxLine("M26 16a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM6.5 16h19M16 6c-5.5 5-5.5 15 0 20 5.5-5 5.5-15 0-20Z", 1.9)],

  ai: ["A178FF", "5231CC",
    '<path d="M14.3 6c1.9 7.4 3.4 9 10.2 10.8-6.8 1.8-8.3 3.4-10.2 10.7C12.4 20.2 11 18.6 4 16.8 11 15 12.4 13.4 14.3 6Z"/>' +
    '<path opacity=".85" d="M23 4c.8 3.2 1.7 4.1 4.8 5-3.1.8-4 1.7-4.8 4.9-.9-3.2-1.7-4.1-4.9-4.9 3.2-.9 4-1.8 4.9-5Z"/>'],
  github: ["475367", "141A26",
    '<path d="M8.3 11q-.7-2.3.2-4.6 2.7.1 4.8 2a14 14 0 0 1 5.4 0q2.1-1.9 4.8-2 .9 2.3.2 4.6 2.1 2.2 1.6 5.2-.5 4.8-6.6 5.5 1.1.9 1.1 2.7v1q0 1-1 1h-5.4q-1 0-1-1v-1.7q0-1 .9-2-6.1-.7-6.6-5.5-.5-3 1.6-5.2Z"/>' +
    maxLine("M13.2 24.2c-5.2 1.4-4.6-2.8-7-3.3", 1.9)],
  youtube: ["FF5156", "DF0028",
    '<path fill-rule="evenodd" d="M5 16c0-6.9.7-7.6 11-7.6s11 .7 11 7.6-.7 7.6-11 7.6S5 22.9 5 16Zm9-3.9v7.8l6.6-3.9Z"/>'],
  telegram: ["42C2FF", "0477CE",
    '<path d="M5.7 15.2 24.5 7c1.4-.6 2.1.1 1.8 1.6l-3.2 15.2c-.2 1.1-1.1 1.5-2.2.8l-7-5.2c-.8-.6-.8-1.1-.1-1.8l7.2-6.3c.4-.4.1-.7-.4-.4L11 17.1q-.9.6-2 .2l-3.3-1c-1-.3-1.1-.7 0-1.1Z"/>'],
  netflix: ["F8354F", "AB032D",
    '<path opacity=".72" d="M9.2 6h4.3v19.3l-4.3.6Zm9.3 0h4.3v19.9l-4.3-.6Z"/>' +
    '<path d="M9.2 6h4.5l9.1 19.9-4.7-.7Z"/>'],
  spotify: ["21CE73", "008A52",
    maxLine("M6.7 11.4c5.8-2 13.6-1.7 18.7 1.4", 3.2) +
    maxLine("M8 16.9c5.4-1.8 11.1-1.5 15.7 1.2", 2.7) +
    maxLine("M9.4 22.1c4.2-1.3 8.8-1.1 12.8 1", 2.3)],
  tiktok: ["384657", "090D19",
    '<path d="M16.2 5.7h4c.3 3.3 2.2 5.1 5.6 5.5v4.1a10 10 0 0 1-5.6-1.9v6.4a6.9 6.9 0 1 1-8-6.8v4.1a2.9 2.9 0 1 0 4 2.7Z"/>'],
  instagram: ["FF963C", "812AD5",
    '<rect x="6.7" y="6.7" width="18.6" height="18.6" rx="5.5" fill="none" stroke="white" stroke-width="2.3"/>' +
    '<circle cx="16" cy="16" r="4.5" fill="none" stroke="white" stroke-width="2.2"/><circle cx="21.8" cy="10.4" r="1.35"/>'],
  twitter: ["414752", "0C0E15",
    '<path fill-rule="evenodd" d="M6.1 6.8h6.7l4.8 6.4 5.6-6.4h2.6l-7 8 7.4 10.4h-6.6L14.3 18 8 25.2H5.4l7.7-8.8Zm3.8 2 10.8 14.5h1.8L11.9 8.8Z"/>'],
  steam: ["347AAF", "10274E",
    '<path fill-rule="evenodd" d="M7.66 17.65 15.52 7.78a6.05 6.05 0 1 1 8.53 8.48l-9.83 7.91a4.65 4.65 0 0 1-6.56-6.52ZM24.4 11.55a4.15 4.15 0 1 1-8.3 0 4.15 4.15 0 1 1 8.3 0ZM14.3 20.55a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z"/>' +
    maxLine("M4.7 17.4 11.3 20.55", 2.8) +
    '<circle cx="20.25" cy="11.55" r="2.65"/><circle cx="11.3" cy="20.55" r="1.85"/>'],
  google: ["528FFF", "2156D9",
    '<path d="M25.9 14.5c.8 6.2-3.1 11.6-9.8 11.6a10.1 10.1 0 1 1 7-17.5l-2.8 2.8a6.15 6.15 0 1 0-4.2 10.7c3.1 0 5.1-1.7 5.6-3.9h-5.6v-3.7Z"/>'],
  apple: ["8792A4", "2E394B",
    '<path d="M20.9 4.5c.1 2.6-2 5.1-4.8 5.1-.1-2.7 2.2-5 4.8-5.1ZM24.5 12a5.2 5.2 0 0 0 .8 9.1c-1.1 2.6-2.9 5.4-4.8 5.4-1.4 0-2.3-.9-4.1-.9-1.7 0-2.8.9-4.1.9-2.6 0-6-5.7-6-10.2 0-3.9 2.6-6.4 5.7-6.4 1.7 0 3 1.1 4.2 1.1 1.1 0 3-1.1 4.6-1.1 1.5 0 2.9.7 3.7 2.1Z"/>'],
  microsoft: ["24B7EF", "0063C5",
    '<path d="M7 7h8v8H7zm10 10h8v8h-8Z"/><path opacity=".77" d="M17 7h8v8h-8ZM7 17h8v8H7Z"/>']
};

// 用路径绘制地区代码。某些移动端的 SVG 渲染器会跳过 <text> 或找不到字体。
// 每项为字宽和路径。高度统一为 10，配合下方的航线标记。
const MAX_LETTERS = {
  A: [10, "M0 10 3.7 0h2.6L10 10H7.5l-.7-2.1H3.1L2.4 10ZM3.8 6h2.4L5 2.4Z"],
  B: [8.5, "M0 0h4.7Q8 0 8 2.6q0 1.6-1.5 2.2 2 .5 2 2.4Q8.5 10 5 10H0Zm2.3 1.9v2.2h2.1q1.3 0 1.3-1.1T4.4 1.9Zm0 4V8h2.3Q6 8 6 7t-1.4-1.1Z"],
  C: [9.5, "M9.4 3 7.1 3.6Q6.5 1.9 4.9 1.9 2.5 1.9 2.5 5t2.4 3.1q1.7 0 2.2-1.9l2.3.6q-.9 3.4-4.6 3.4Q0 10.2 0 5T4.8-.2Q8.5-.2 9.4 3Z"],
  D: [9, "M0 0h4q5 0 5 5t-5 5H0Zm2.4 2v6h1.5q2.6 0 2.6-3T3.9 2Z"],
  E: [8, "M0 0h7.8v2H2.4v1.9h5v2h-5V8H8v2H0Z"],
  F: [7.5, "M0 0h7.5v2H2.4v2.1h4.5v2H2.4V10H0Z"],
  G: [9.6, "M9.5 3 7.1 3.5q-.6-1.6-2.2-1.6Q2.5 1.9 2.5 5t2.6 3.1q1.3 0 2.2-.6V6.2H5V4.4h4.5v4.2a7.5 7.5 0 0 1-4.5 1.6Q0 10.2 0 5T5-.2Q8.7-.2 9.5 3Z"],
  H: [8.8, "M0 0h2.4v3.8h4V0h2.4v10H6.4V6h-4v4H0Z"],
  I: [3, "M.25 0h2.5v10H.25Z"],
  J: [7.6, "M5.2 0h2.4v6.5q0 3.7-3.8 3.7T0 6.5h2.3q0 1.7 1.5 1.7t1.4-1.7Z"],
  K: [9.5, "M0 0h2.4v4.3L6.2 0h3L5.3 4.2 9.5 10H6.6L3.7 5.9 2.4 7.3V10H0Z"],
  L: [7.6, "M0 0h2.4v7.9h5.2V10H0Z"],
  M: [10.6, "M0 0h3.4l1.9 6.6L7.2 0h3.4v10H8.4V3L6.3 10h-2L2.2 3v7H0Z"],
  N: [9, "M0 0h2.4l4.3 6.4V0H9v10H6.6L2.3 3.6V10H0Z"],
  O: [10, "M0 5Q0-.2 5-.2T10 5 5 10.2 0 5ZM2.5 5q0 3.1 2.5 3.1T7.5 5 5 1.9 2.5 5Z"],
  P: [8.3, "M0 0h4.5q3.8 0 3.8 3.4T4.5 6.8H2.4V10H0Zm2.4 2v2.8h1.9q1.6 0 1.6-1.4T4.3 2Z"],
  R: [9, "M0 0h4.7q3.7 0 3.7 3.2 0 2.1-2.1 2.9L9 10H6.1L3.8 6.4H2.4V10H0Zm2.4 2v2.5h2.1q1.5 0 1.5-1.25T4.5 2Z"],
  S: [8.8, "M.1 7 2.5 6.8q.2 1.5 2.1 1.5 1.7 0 1.7-1.1C6.3 5.4.4 6.6.4 2.9q0-3.1 4-3.1 3.9 0 4 3l-2.3.2q-.2-1.3-1.8-1.3-1.5 0-1.5 1C2.8 4.4 8.7 3.1 8.7 7q0 3.2-4.2 3.2Q.5 10.2.1 7Z"],
  T: [8.6, "M0 0h8.6v2.1H5.5V10H3.1V2.1H0Z"],
  U: [9, "M0 0h2.4v6q0 2.1 2.1 2.1T6.6 6V0H9v6.1q0 4.1-4.5 4.1T0 6.1Z"],
  V: [9.8, "M0 0h2.6l2.3 7.1L7.2 0h2.6L6.2 10H3.6Z"],
  W: [13, "M0 0h2.4l1.4 6.8L5.4 0h2.2l1.6 6.8L10.6 0H13l-2.4 10H8.1L6.5 3.4 4.9 10H2.4Z"],
  Y: [9.8, "M0 0h2.7l2.2 4 2.2-4h2.7L6.1 6.1V10H3.7V6.1Z"],
  Z: [8.6, "M.4 0h8v1.9L3.2 8h5.4v2H0V8.1L5.2 2H.4Z"]
};

function maxRegionGlyph(key) {
  let colors = ["478EFF", "324BD3"];
  if (["SG", "IN", "ID", "MY", "TH", "VN", "PH"].includes(key)) colors = ["16B8AD", "007589"];
  if (["US", "CA", "BR"].includes(key)) colors = ["FF8551", "CB354B"];
  if (["GB", "DE", "FR", "NL", "RU", "CH", "IT", "ES"].includes(key)) colors = ["9677F8", "5A3CBF"];
  if (["TR", "AE", "ZA"].includes(key)) colors = ["E564A3", "B32F76"];
  if (key === "AU") colors = ["21B5ED", "036EB2"];
  const left = MAX_LETTERS[key[0]], right = MAX_LETTERS[key[1]];
  if (!left || !right) return MAX_GLYPHS.OTHER;
  const x = (32 - left[0] - right[0] - 1.6) / 2;
  const letter = (p, dx) => '<path fill-rule="evenodd" transform="translate(' + dx.toFixed(2) + ' 8.6)" d="' + p[1] + '"/>';
  const mark = letter(left, x) + letter(right, x + left[0] + 1.6) +
    '<path d="M6 25Q13 20 24 23" fill="none" stroke="white" stroke-width="1.5" opacity=".68"/>' +
    '<circle cx="24" cy="23" r="1.75"/>';
  return [...colors, mark];
}

// 内嵌图标只含 ASCII。FlClash 按 base64, 识别，脚本引擎不一定提供 btoa 或 Buffer。
function maxSvgBase64(svg) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let result = "";
  for (let i = 0; i < svg.length; i += 3) {
    const block = (svg.charCodeAt(i) << 16) | (svg.charCodeAt(i + 1) << 8) | svg.charCodeAt(i + 2);
    result += alphabet[block >>> 18] + alphabet[(block >>> 12) & 63] +
      (i + 1 < svg.length ? alphabet[(block >>> 6) & 63] : "=") +
      (i + 2 < svg.length ? alphabet[block & 63] : "=");
  }
  return result;
}

function maxIcon(key, style) {
  const [from, to, mark] = MAX_GLYPHS[key] || maxRegionGlyph(key);
  const blue = style === "blue";
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">' +
    '<defs><linearGradient id="b" x2=".75" y2="1"><stop stop-color="#' + (blue ? "419EFF" : from) + '"/>' +
    (key === "instagram" && !blue ? '<stop offset=".5" stop-color="#E92C75"/>' : '') +
    '<stop offset="1" stop-color="#' + (blue ? "284AD6" : to) + '"/></linearGradient></defs>' +
    '<rect width="32" height="32" rx="8" fill="url(#b)"/><g fill="white">' + mark + '</g></svg>';
  return "data:image/svg+xml;base64," + maxSvgBase64(svg);
}
