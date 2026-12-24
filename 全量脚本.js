/**
 * MAX 2.0.0  |  Clash Verge Rev 全局 / 订阅扩展脚本  |  Mihomo
 *
 * 将本文件完整粘贴到脚本编辑器，保存后使用规则模式。无需安装依赖。
 * 只重建分流相关配置，不开启 TUN、局域网共享或新端口。
 * 不下载图标，不执行远端代码。规则数据由 Mihomo 独立获取和缓存。
 * 规则源 https://github.com/MetaCubeX/meta-rules-dat
 * 文档   https://wiki.metacubex.one/  ·  https://www.clashverge.dev/guide/script.html
 */

// ── 用户设置 ─────────────────────────────────────────────────────────
const MAX_OPTIONS = {
  // 留空匹配所有订阅。若只想处理部分订阅，请写完整名称，如 ["主订阅"]。
  profiles: [],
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

// 同一条窄匹配表达式也交给内核筛选动态节点，不把「游戏」「节点」等单词当成公告。
const MAX_NOTICE = /^\s*([【\[（(★☆📢📣⚠️⏳💡 ]*)?(剩余流量|剩餘流量|流量剩余|流量剩餘|已用流量|套餐到期|到期时间|到期時間|距离下次重置|下次重置|重置时间|订阅到期|订阅更新|订阅地址|邀请返佣|公告[:：】\]]|官网\s*[:：]|官方网站|有效期至|剩余\s*[:：0-9]|expire[sd]?\s*(on|at|[:：])|traffic\s*(left|remaining|[:：])|https?:\/\/)/i;
const MAX_LOW_RATE = /低倍率|低倍节点|(^|[^\d.])0\.\d*[1-9]\d*\s*(x|×|倍)|(?:倍率\s*[:：=]?\s*|(?:^|[^a-z])(?:x|×)\s*)0\.\d*[1-9]\d*(?![\d.])/i;
const MAX_RESERVED = ["DIRECT", "REJECT", "REJECT-DROP", "PASS", "PASS-RULE", "COMPATIBLE", "GLOBAL"];

function maxRegionPattern(row) {
  return "(" + row[2] + ")|(^|[^a-z])(" + row[3] + ")([^a-z]|$)";
}

// 动态集合交由内核筛选。要求匹配出现在最后一个方向箭头之后，避免 HK→JP 也进入香港。
function maxProviderPattern(row) {
  const arrows = ">→⇒➜⟶";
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
    let chosen = "OTHER", last = -1;
    for (const [key, regex] of matchers) {
      let match;
      while ((match = regex.exec(text)) !== null) {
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
  const allocate = label => maxUnique(locked, label);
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

  id.PROXY = allocate("节点选择");
  id.AUTO = allocate(opt.strategy === "fallback" ? "故障转移" : "自动优选");
  id.MANUAL = allocate("手动选择");
  id.DIRECT = "DIRECT";
  id.REJECT = "REJECT";

  const buckets = maxClassify(names);
  const areas = [];
  function addArea(key, label, pattern) {
    const nodes = buckets.get(key) || [];
    const use = pattern && opt.providerRegions.includes(key) ? sources : [];
    if (!nodes.length && !use.length) return;
    const title = allocate(label);
    const entries = nodes.slice();
    if (nodes.length > 1 || use.length) {
      const quick = allocate((opt.strategy === "fallback" ? "回退 · " : "自动 · ") + label);
      helpers.push(timed(quick, nodes, use, pattern, true));
      entries.unshift(quick);
    }
    areas.push(title);
    id[key] = title;
    sections.push(withSources(select(title, entries), use, pattern));
  }
  for (const row of MAX_REGIONS) addArea(row[0], row[1], maxProviderPattern(row));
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
    const group = select(allocate(label), choices);
    id[key] = group.name;
    applications.push(withSources(group, opt.individualNodes ? sources : []));
  }
  if (opt.ads) {
    id.ADS = allocate("广告过滤");
    applications.push(select(id.ADS, ["REJECT", "PASS"]));
  }
  id.FINAL = allocate("漏网之鱼");
  const finalGroup = select(id.FINAL, common);
  return { id, groups: [primary, ...applications, finalGroup, all, manual, ...sections, ...helpers] };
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
