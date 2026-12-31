# Clash 全量覆写脚本

适用于 **FlClash** 和 **Clash Verge Rev** 的单文件分流脚本。平时切换「节点选择」就能统一换线。如果只想让 AI 服务固定走美国，把「AI 服务」设为「美国」，其他应用继续跟随主线路。

[查看脚本](./全量脚本.js) · [快速开始](#快速开始) · [常用设置](#常用设置) · [常见问题](#常见问题)

![FlClash 列表视图的纯图标样式，展示应用、地区和低倍率分组](./assets/flclash-proxy-groups-plain.png)

*FlClash 实机截图 · 纯图标。组名下方显示当前选择。图中各应用跟随「节点选择」，由「自动优选」挑选线路。*

<details>
<summary>对比「色块」样式</summary>

![FlClash 列表视图的色块样式，每个图标外侧带有浅色圆角底框](./assets/flclash-proxy-groups.png)

两张截图使用相同的彩色图标。在 FlClash 的「图标样式」中切换「纯图标」和「色块」即可，无需修改脚本。

</details>

## 快速开始

准备一份可用的订阅和 [全量脚本.js](./全量脚本.js)。图标已内嵌，无需下载其他文件。首次加载规则集时，内核会联网获取缺失的规则。

> **启用前请备份原扩展。** 脚本保留节点和代理集合，重新生成策略组、分流规则和规则源。它会将模式设为规则模式，不会主动开启 TUN、局域网共享或新端口。

### FlClash

1. 打开「配置」，在目标订阅的菜单中进入「扩展」。
2. 进入「前往配置脚本」，点击「＋」，选择「通过文件导入」，选中 `全量脚本.js`。
3. 返回该订阅的「扩展」，在「扩展脚本」中选中刚导入的脚本，点击「立即应用」。
4. 打开「代理」，在右上角菜单中将「风格」设为「列表」。选择「图标样式 → 纯图标」即可得到首页截图的效果。喜欢浅色底框可以改选「色块」。

**导入后还要给订阅选中脚本。** 如果使用文件导入，替换电脑上的 JS 文件后，也要在客户端更新已导入的副本。

### Clash Verge Rev

1. 打开「订阅」，进入目标订阅的扩展脚本编辑器。若希望对所有订阅生效，可以改用全局扩展脚本。
2. 粘贴完整脚本并保存。在「设置 → 界面设置」中开启「代理组图标」。
3. 使用规则模式，等规则集加载完成。打开「代理」，看到「节点选择」「AI 服务」「漏网之鱼」等分组后，就可以开始选线路了。

### 远程拉取

支持从 URL 导入脚本的客户端，可使用仓库 `main` 分支的地址。

```text
https://raw.githubusercontent.com/Alexuto/Clash-JS/refs/heads/main/%E5%85%A8%E9%87%8F%E8%84%9A%E6%9C%AC.js
```

这个地址指向仓库中的脚本。若要保留自己修改的设置，建议使用本地副本，避免远程更新覆盖改动。

## 日常怎么选

| 想做什么 | 在代理页这样选 |
| --- | --- |
| 自动挑选低延迟线路 | 「节点选择」选「自动优选」 |
| 常用应用一起切到香港 | 「节点选择」选「香港」，各应用保留「节点选择」 |
| 只让 YouTube 走日本 | 「YouTube」选「日本」。该地区有多条线路时，可在「日本」组里继续选 |
| 固定使用某个节点 | 在「手动选择」里选节点，再让「节点选择」或某个应用使用「手动选择」 |
| 使用低倍率节点 | 在「节点选择」或应用组中选「低倍率」。节点名里要有可识别的倍率标记 |
| 临时排查广告误拦 | 「广告过滤」从 `REJECT` 切到 `PASS`，让请求继续匹配后面的规则。排查后切回 `REJECT` |
| 调整未命中规则的流量 | 修改「漏网之鱼」，默认跟随「节点选择」 |

**同一个地区组会共享选择。** 例如 YouTube 和 Netflix 都选了「日本」，在「日本」组里切换节点会同时影响两者。要让它们各用一条日本线路，将 `individualNodes` 设为 `true`，再到两个应用组里分别选节点。

## 常用设置

在脚本开头找到 `MAX_OPTIONS`，按需替换下面几个同名字段，保留其余设置。保存后重新应用脚本。

这个例子把日本、香港和美国排在地区列表前面，让 AI 服务默认走美国、Netflix 默认走日本，并为两个域名指定出口。

```js
iconStyle: "color",
pinnedRegions: ["JP", "HK", "US"],
prefer: { ai: "US", netflix: "JP" },
overrides: [
  { domain: "api.example.org", via: "ai" },
  { suffix: "example.org", via: "DIRECT" }
]
```

这里的 `api.example.org` 先命中第一条，跟随「AI 服务」。其余 `example.org` 和子域名命中第二条，走直连。个人规则按书写顺序匹配，具体域名应放在更宽泛的后缀之前。

### 图标风格

脚本内置 **48 款图标**，按实际生成的分组显示。彩色和蓝色图标都采用 Base64 内嵌 SVG，地区字母由矢量路径绘制，无需下载图标包或安装字体。

| `iconStyle` | 显示效果 | 组名 |
| --- | --- | --- |
| `"color"` | 默认彩色，与截图一致 | 保持原名 |
| `"blue"` | 统一蓝色 | 保持原名 |
| `"off"` | 不写入图标，外观由客户端决定 | 保持原名 |
| `"emoji"` | 在组名前加表情或旗帜，适合只显示文字的视图 | 会改变组名，可能需要重新选择节点 |

### 地区、应用与测速

| 设置 | 默认值 | 用途 |
| --- | --- | --- |
| `pinnedRegions` | `[]` | 把已有地区排到前面，不改变默认出口或测速顺序 |
| `prefer` | `{}` | 为应用指定默认出口。可填地区代码、`PROXY`、`AUTO`、`MANUAL` 或 `DIRECT` |
| `providerRegions` | `[]` | 为远程代理集合预建地区组，例如 `["HK", "JP"]` |
| `individualNodes` | `false` | 设为 `true` 后，每个应用都能直接选单个节点 |
| `lowRate` | `true` | 将带有 `0.1x`、`0.25 倍`、`倍率 0.5` 等标记的静态节点额外收进「低倍率」 |
| `ads` | `true` | 设为 `false` 后移除广告组及其规则源 |
| `strategy` | `"url-test"` | 按延迟优选。改为 `"fallback"` 后按顺序选择可用节点 |
| `interval` / `tolerance` | `600` / `60` | 按需测速的间隔为 600 秒，延迟优选的切换容差为 60 毫秒 |
| `profiles` | `[]` | 默认处理所有传入的订阅。仅在客户端提供订阅名称时，才按完整名称限定范围 |

自动优选默认用 Cloudflare 的 204 地址测速。低延迟只说明该测试地址响应快，具体服务能否登录或播放仍需单独确认。

<details>
<summary>查看 13 个应用组和配置键</summary>

| 应用 | 配置键 | 应用 | 配置键 |
| --- | --- | --- | --- |
| AI 服务 | `ai` | GitHub | `github` |
| YouTube | `youtube` | Google | `google` |
| Telegram | `telegram` | Netflix | `netflix` |
| Spotify | `spotify` | TikTok | `tiktok` |
| Instagram | `instagram` | X / Twitter | `twitter` |
| Steam | `steam` | Apple | `apple` |
| Microsoft | `microsoft` | | |

从 `services` 中移除某个键后，对应应用仍按原分类匹配，出口改为「节点选择」，代理页不再显示该应用的独立分组。

</details>

<details>
<summary>查看 27 个地区代码及识别方式</summary>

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

静态节点按名称中的地名、代码和旗帜归类。带箭头的线路只看最后一段，例如 `香港 → 东京` 归入「日本」，`香港 → 未知出口` 归入「其他地区」。倍率标记会从完整名称中提取，所以一条线路可以同时出现在「日本」和「低倍率」。实际出口和计费方式请以服务商为准。

远程集合 `proxy-providers` 的节点由内核运行时加载，默认进入总自动组和手动组。只有确认集合提供对应地区时，才建议填写 `providerRegions`。预建的地区组如果没有匹配节点，会拒绝请求。此时可先切回「节点选择」。

</details>

## 分流与 DNS

规则从上到下匹配。局域网和私有域名优先直连，随后依次处理个人规则、广告过滤、微信及部分中国区服务、应用分流、国内外域名和 IP 规则。其余请求交给「漏网之鱼」。应用规则中，YouTube 排在 Google 前，GitHub 排在 Microsoft 前。

个人规则的 `domain` 精确匹配完整域名，`suffix` 覆盖根域名与子域名。每条只填其中一项，不带协议、端口、路径或星号。国际化域名请写成 Punycode。

`via` 可以填应用键、已有地区代码、`PROXY`、`AUTO`、`MANUAL`、`DIRECT` 或 `REJECT`。如果个人规则指定的出口不存在，脚本会保留整份原配置。

### DNS 模式

| `dns` | 行为 |
| --- | --- |
| `"auto"` | 默认保留已有的非空 DNS 配置。没有配置时启用 Fake-IP 分流 DNS |
| `"keep"` | 保持原有 DNS 设置，适合使用自定义解析器的订阅 |
| `"split"` | 重建分流 DNS，并沿用原有监听地址 |

分流 DNS 对私有域名使用系统解析器，对国内域名和节点域名使用阿里与腾讯 DoH。其他默认查询经「节点选择」发往 Cloudflare 和 Google DoH。主组选择直连时，这些查询也会直连。

### 规则集更新

默认使用 [MetaCubeX / meta-rules-dat](https://github.com/MetaCubeX/meta-rules-dat) 的 22 份 MRS 规则集，缓存在内核工作目录的 `ruleset/max2/` 下，每 24 小时检查更新。

- `source: "github"` 经「节点选择」访问 GitHub Raw，默认使用此方式。
- `source: "jsdelivr"` 直连同一仓库的 CDN。下载失败时需要手动切换来源。
- 需要离线初始化时，可从[上游发布页](https://github.com/MetaCubeX/meta-rules-dat/releases/tag/latest)取得 `BundleMRS.7z`。支持规则包的 Mihomo 内核可按[规则集文档](https://wiki.metacubex.one/config/rule-providers/)从工作目录读取该文件。

## 常见问题

**有组名，为什么没有图标？**

先检查客户端实际使用的脚本是否已更新。FlClash 请切到列表视图，确认图标样式没有选「隐藏」。Clash Verge Rev 请开启「代理组图标」。如果只用文字标签页，可以改用 `iconStyle: "emoji"`。

**改了默认地区，为什么还是原来的节点？**

客户端记住的选择可能优先于 `prefer`，手动在应用组中重选一次即可。如果指定地区没有生成，应用会跟随「节点选择」。`pinnedRegions` 只改变排列顺序。

**为什么没有出现新的策略组？**

先确认当前订阅已选中脚本，并检查是否有其他扩展随后覆盖策略组。空订阅、只有公告的订阅、无效的个人规则、独立子规则或无法安全迁移的旧策略组引用，都可能让脚本保留原配置。可在脚本日志里查找 `[MAX]`。

**怎样恢复原来的配置？**

停用此扩展或恢复之前备份的脚本，再重新加载订阅。若同时用过全局和订阅扩展，请检查两处设置。

## 文档与致谢

- 客户端与内核文档 · [FlClash](https://github.com/concord-net/FlClash) · [Clash Verge Rev 扩展脚本](https://www.clashverge.dev/guide/script.html) · [策略组图标](https://www.clashverge.dev/guide/group_icon/group_icon.html) · [Mihomo 策略组](https://wiki.metacubex.one/config/proxy-groups/) · [DNS](https://wiki.metacubex.one/config/dns/) · [路由规则](https://wiki.metacubex.one/config/rules/)
- 分组与规则设计参考 · [MyClash](https://github.com/AIsouler/MyClash) · [clash-override](https://github.com/Adsryen/clash-override) · [clash-config](https://github.com/cmy8027/clash-config) · [SukkaW / Surge](https://github.com/SukkaW/Surge) · [ACL4SSR](https://github.com/ACL4SSR/ACL4SSR) · [Aethersailor](https://github.com/Aethersailor/Custom_OpenClash_Rules)
