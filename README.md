# 全量覆写脚本

给 Clash Verge Rev 与 Mihomo 使用的单文件分流脚本。平时只改「节点选择」。想让 AI 或某个视频应用单独使用一条线路时，再去它自己的策略组里选。界面使用文字，不依赖图标仓库。

远程拉取链接：
https://raw.githubusercontent.com/Alexuto/Clash-JS/refs/heads/main/%E5%85%A8%E9%87%8F%E8%84%9A%E6%9C%AC.js

## 第一次使用

1. 保留当前脚本作为备份。已有订阅即可，无需把订阅链接或节点凭据发给任何人。
2. 在 Clash Verge Rev 的「订阅」页打开目标订阅的扩展脚本编辑器。希望所有订阅都使用同一套规则时，可改用全局扩展脚本。
3. 用本包 `max.js` 的完整内容替换编辑器里的示例并保存。请只启用一份负责重建分流的脚本。该文件是扩展脚本，不能作为订阅 URL 或 YAML 导入。
4. 使用规则模式，等规则集加载完成。打开「代理」，确认「节点选择」存在。先保留默认的「自动优选」即可。

若订阅页或设置里的 DNS、模式、端口与脚本输出不同，请检查客户端接管设置和其他扩展的执行顺序。需要回退时，停用本扩展并恢复之前保存的脚本，然后重新加载订阅。直接引用仓库地址的用户，请先确认客户端是否会自动更新。

## 日常使用

| 想做什么 | 操作 |
| --- | --- |
| 所有常用服务一起换区 | 在「节点选择」里选地区。保留各应用的「节点选择」选项 |
| 指定应用长期使用某一地区 | 打开相应应用组直接选地区。该地区内有多个节点时，可继续选择自动或手动 |
| 为两个应用各锁定一条同地区线路 | 把 `individualNodes` 改成 `true`，再分别选择节点。只选同一个地区组时，两个应用会共享该组的选择 |
| 找不到一条线路 | 先看「手动选择」和「其他地区」。流量、到期、官网等提示会从候选列表排除 |
| 遇到广告误拦 | 将「广告过滤」从 `REJECT` 改成 `PASS`，请求会继续匹配后面的正常分流规则 |
| 未知流量走哪个出口 | 修改「漏网之鱼」。默认跟随「节点选择」 |
| 需要固定主备顺序 | 把 `strategy` 改成 `"fallback"`，按可用顺序选择。默认 `"url-test"` 按延迟优选 |

### 默认行为

- 自动优选每 600 秒按需检查，容差为 60 毫秒。测速使用 Cloudflare 的 204 地址。延迟反映该测试地址的响应，无法保证具体应用的登录、播放或地区可用性。
- 13 个可独立选择的应用组包括 AI 服务、GitHub、YouTube、Google、Telegram、Netflix、Spotify、TikTok、Instagram、X / Twitter、Steam、Apple 和 Microsoft。
- 局域网规则最先处理，其次是个人规则、广告、微信与 Apple 中国等直连例外、细分应用、国内域名、海外域名、Telegram 与国内 IP、最终出口。前面的规则先命中。Gemini、Copilot 先落入 AI 服务，YouTube 先于 Google，GitHub 先于 Microsoft。
- 普通订阅按节点名识别 27 个地区。中文、英文、地区代码和旗帜均可作为识别依据。多段线路取最后识别出的地区。倍率标签可额外进入「低倍率」，不会改变地区归属。该分组依据名称，无法验证真实出口和计费方式。
- 远程集合 `proxy-providers` 的节点由内核运行时加载，默认进入总自动组与手动组。需要地区组时，在 `providerRegions` 中填入已知地区。多个地区名之间使用箭头时，按最后一段识别。没有匹配节点的指定远程地区会拒绝请求，请改回「节点选择」。集合已有的健康检查设置会保留。
- 脚本重建策略组、路由规则和规则源，保留已有节点和代理集合。重名或占用内置名称的静态节点会追加编号。不会主动修改 TUN、监听端口、局域网共享、hosts、嗅探开关或全局 IPv6 开关。
- 空订阅、纯公告、设置校验失败、含独立子规则，或发现无法安全迁移的旧策略组引用时，脚本返回原配置。复杂的链式代理配置请先在单独订阅中试用。脚本无法在生成配置时检测稍后发生的下载失败。

## 常用设置

只改脚本开头 `MAX_OPTIONS` 里的对应字段。下例可挑选使用，其他字段保持原值。

```js
profiles: ["日常订阅"],
prefer: { ai: "US", netflix: "SG", apple: "DIRECT" },
providerRegions: ["HK", "TW", "SG", "JP", "US"],
overrides: [
  { domain: "api.example.org", via: "ai" },
  { suffix: "example.org", via: "DIRECT" }
]
```

`profiles` 留空匹配所有订阅。客户端已记住的选择可能优先于 `prefer`，偏好地区不存在时跟随主组。个人规则从上到下生效，`domain` 只匹配完整域名，`suffix` 同时覆盖根域和子域。请填写 ASCII 域名，国际化域名可写 Punycode。不要加协议、端口、路径或星号。个人规则若指定不存在的出口，整份脚本回退以免发往错误线路。

可在 `services` 中移除不需要独立操作的应用键。其分类仍保留，目标改为「节点选择」，避免被其他大类接管。将 `ads` 改为 `false` 可一并移除广告策略组和广告规则源。

| 代码 | 地区 | 代码 | 地区 | 代码 | 地区 |
| --- | --- | --- | --- | --- | --- |
| HK | 香港 | TW | 台湾 | SG | 新加坡 |
| JP | 日本 | US | 美国 | KR | 韩国 |
| GB | 英国 | DE | 德国 | FR | 法国 |
| NL | 荷兰 | CA | 加拿大 | AU | 澳大利亚 |
| MO | 澳门 | IN | 印度 | ID | 印度尼西亚 |
| MY | 马来西亚 | TH | 泰国 | VN | 越南 |
| PH | 菲律宾 | TR | 土耳其 | RU | 俄罗斯 |
| BR | 巴西 | CH | 瑞士 | IT | 意大利 |
| ES | 西班牙 | AE | 阿联酋 | ZA | 南非 |

## DNS 和规则更新

默认 `dns: "auto"` 保留已有的非空 DNS 配置。没有配置时建立 Fake-IP 分流 DNS。选择 `"keep"` 可完全交给客户端。选择 `"split"` 会重建 DNS，并沿用原有监听地址。依赖私有 DNS 的订阅建议保留原设置。

分流 DNS 使用系统解析器处理私有域名，国内域名与节点域名使用阿里和腾讯 DoH，DNS 服务器域名以 223.5.5.5 和 119.29.29.29 引导。其他默认查询通过「节点选择」送往 Cloudflare 和 Google DoH。主组若选直连，对应查询也会直连。最终行为受客户端接管、系统解析和实际网络影响。

规则数据来自 [MetaCubeX / meta-rules-dat](https://github.com/MetaCubeX/meta-rules-dat)。默认使用 22 份独立 MRS，缓存到内核工作目录下的 `ruleset/max2/`，每 24 小时检查更新。脚本不执行远程 JavaScript。规则内容由上游维护，后续更新可能改变命中结果。

1. 默认 `source: "github"` 经「节点选择」访问 GitHub Raw。首次加载失败时，先确认选中的线路可用。
2. 可以改成 `source: "jsdelivr"`，直连同一数据仓库的 CDN。两种来源择一使用，脚本不会在下载失败后自动切换。
3. 需要离线初始化时，可从[上游发布页](https://github.com/MetaCubeX/meta-rules-dat/releases/tag/latest)取得 `BundleMRS.7z`，按[规则集文档](https://wiki.metacubex.one/config/rule-providers/)放到内核的 HomeDir 根目录。内核在缺少对应缓存时从包中取出所需文件。无需解压到脚本目录。

## 维护与验证

用户只需 `max.js`。维护者可用 Node.js 20 或更高版本运行 `check.mjs`，无需安装 npm 依赖。它只使用合成订阅。需要深度验证时，自行指定可信的本地内核和官方规则包路径。脚本不会下载测试程序。

```sh
node check.mjs
node check.mjs --core "/path/to/mihomo"
node check.mjs --core "/path/to/mihomo" --bundle "/path/to/BundleMRS.7z" --loopback
```

| 验证范围 | 2.0.0 发布前结果 |
| --- | --- |
| 脚本逻辑与结构 | 24 项通过，含 5,000 节点、重名、循环引用检查、异常回退与重复执行 |
| Mihomo v1.19.35 配置解析 | 6 份合成配置均通过 `-t` |
| 2026-12-24 官方数据包 | 22 份 MRS 均由内核加载并解码，29 个域名样例通过 |
| 本机回环测试 | 33 次默认匹配与 1 次广告放行后的重新匹配通过 |

`--bundle` 会在临时目录中启动一次测试内核读取规则包。加上 `--loopback` 后会短暂监听本机 127.0.0.1 随机端口，所有出口均替换为拒绝，依据内核日志核对匹配结果。测试不会更改系统代理、访问样例站点或验证真实节点速度。上游规则更新后，样例命中可能变化，发布前请复核。

## 设计参考

- [Clash Verge Rev 扩展脚本](https://www.clashverge.dev/guide/script.html) 与 [扩展顺序](https://www.clashverge.dev/guide/extend.html) 提供入口和配置覆盖行为说明。
- Mihomo 官方的[策略组](https://wiki.metacubex.one/config/proxy-groups/)、[代理集合](https://wiki.metacubex.one/config/proxy-providers/)、[DNS](https://wiki.metacubex.one/config/dns/) 和[路由规则](https://wiki.metacubex.one/config/rules/)文档用于核实字段语义。
- [AIsouler / MyClash](https://github.com/AIsouler/MyClash)、[Adsryen / clash-override](https://github.com/Adsryen/clash-override) 和 [cmy8027 / clash-config](https://github.com/cmy8027/clash-config) 提供地区、倍率、应用分组和动态集合的设计参考。
- [SukkaW / Surge](https://github.com/SukkaW/Surge)、[ACL4SSR](https://github.com/ACL4SSR/ACL4SSR) 和 [Aethersailor](https://github.com/Aethersailor/Custom_OpenClash_Rules) 用于对照局域网、服务分类和 CDN 的分流思路。运行时只使用前述 MetaCubeX 规则仓库。
