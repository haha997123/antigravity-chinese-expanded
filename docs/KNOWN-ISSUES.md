# 跨版本漏译与问题台账

最后整理：2026-12-18。本表记录已修复问题及验证范围。服务端新增文案可能需要后续补译。

## Windows 2.41.3 内置简体中文

默认启动时侧栏显示 `New Conversation`、`Automations`、`Plugins`、`Settings`。本机原版 `language_server.exe` 的内嵌资源 `i18n/zh-CN.json` 已通过 CRC 校验，含 6,957 条词条，解压后 SHA-256 为 `a43512348a5147e769d1699a1ca9f4d7c9e62da4de8257ecb8c7de2da3ae417e`。原版 `app.asar` 的 SHA-256 为 `0f68c477cc8f4e2bdfb4b34c1466d6ff00e100c19fcf381496cf756de1233048`。该版本使用自带语言资源，切勿套用旧版补丁。

本机启动器放在 `%LOCALAPPDATA%\AntigravityChineseLauncher`。先正常退出，再用桌面「反重力（中文）」启动。启动器检查 Google 签名和词典、备份 `app_storage.json`，将开关按 `dist/preload.js` 读取的 JSON 字符串格式保存。它核实调试端口属于新启动的进程且只监听 `127.0.0.1`，核实 Hub 端口属于该进程的语言服务，再在主页面初始化前设置 `devMode` 和 `locale`。首次仅注册脚本再重载时界面仍为英文，自动回滚生效。启用 CDP Page 域并在重载时传入初始化脚本后，实测页面语言和客户端语言均为 `zh-CN`，可见「新建对话」「自动化」「插件」「项目」「对话」「设置」。

正常退出后，桌面「反重力（恢复英文）」还原原有开关并按默认方式启动。实测还原后的配置与初始备份逐字节一致，默认启动不带调试参数。快捷方式需显式加载 Windows PowerShell 自带的签名及网络检查模块，避免继承其他 PowerShell 版本的模块路径。中文模式下调试端口随客户端完全退出而关闭。未验证 macOS、其他客户端版本、额外窗口、原生菜单或全部界面文案。

## 历史补丁记录

| 问题与触发入口 | 原因与处理 | 回归与更新时注意 |
| --- | --- | --- |
| 官方更新后大面积恢复英文 | 2.32.1 自动更新到 2.32.2 替换了 app.asar；适配后从同版本干净备份重新应用 | 检查实际版本及补丁标记；保留同版本备份；不能把重启当重装补丁 |
| 新会话首条和最后一条消息的 `just now`、`2h ago` | 过宽的聊天区排除和过严的样式匹配漏掉真实操作栏；改用明确时间控件结构并观察动态更新 | localization：首次/后续/重渲染；不要翻正文中相同字符串 |
| 左侧会话时间仍英文 | 时间控件与消息操作栏结构不同 | localization：侧栏、历史列表、工具栏时间及变化值；未来结构变化需重查 |
| 会话标题、系统通知中的英文摘要 | 模型自动生成的内容不是固定 UI；普通词典不能保证改为中文 | 可选标题服务只处理启用后新主会话，首次基线保留历史；服务/额度失败可保留英文 |
| 右下角完成通知修过仍有英文 | 旧实现仅翻 `Agent finished:` 前缀，摘要保持英文且通知可能早于中文标题完成 | v1.0.7 标准完成通知改为固定“智能体已完成任务，点击查看结果。”；notifications 验证本机/远程归属、点击及参数保持 |
| 提问、终端和打开 URL 的系统通知 | 原生 Electron 通知不经过页面 DOM；需要在 notification:send 处理器翻固定标题 | notifications：仅已确认来源和类型，问题、命令、URL 保持原文；未知通知不猜译 |
| 固定窗口标题变化后恢复英文 | 文档 title 替换或延迟创建与初始设置不同 | window-title：创建/替换/动态变更；用户会话及终端标题不套普通词典 |
| Plan、Notice、Unavailable、Low/Medium 和感叹号浮层 | 多个订阅和模型分支，浮层延迟挂载；模型名称与等级需区分 | localization：提示、不可用、档位及 aria 标签；保留实际模型名 |
| 新模型公告和下架日期漏译 | 服务端动态模型版本及日期，静态截图词条无法覆盖未来值 | 完整句式捕获模型与日期，测试不同年月和版本；未知句式须另补 |
| Plus、Pro、Ultra 的用量说明不同 | 不同方案含每周额度、数值小时限额及独立模型分组 | localization：每周和 5-hour 等数值小时恢复倒计时，动态单位和名称；未实际开通分支注明模拟验证 |
| AI 积分、升级与资格错误漏译 | 高等级、耗尽和不符合资格时才出现 | 已有固定词条与动态规则；检查日期刷新、积分数量、升级方案和按钮 |
| `No automations yet` 变为中英混合 | 多个 DOM 文本节点被分别翻译 | 已确认空状态结构内组合翻译；不能用全局替换 No / yet |
| 更多插件的七项、技能介绍和展开详情 | 名称保护与介绍范围混在一起，折叠内容未在初始树出现 | 保留名称、翻介绍和示例请求；展开、搜索、详情弹层都检查，插件更新可能再添文案 |
| 高级权限、快捷键和通知偏好漏译 | 展开项、title、aria-label、placeholder 与正文不同 | localization：固定提示和属性；不修改权限值或输入值 |
| Swarm 项目说明夹杂英文 | 名称及全局权限链接与连接词拆分在多个节点中 | 组合结构翻译，保留 strong 名称、链接与点击行为；project-delete 等测试包含同名陷阱 |
| 永久删除项目 `including` 仍英文 | 项目名、进行中/已归档数量与连接词分节点 | project-delete：原结构、数量、混合状态与名称保持；不能全局替换 including |
| `6 files changed`、工具状态和加载提示 | 固定系统控件在聊天排除区中 | 窄范围结构匹配；不翻工具输出、命令或“思考链”正文。任意模型生成的任务说明不保证全中文 |
| 权限框 `Allow search...`、列表文件和替代操作提示 | 系统 Ask Question 组件与模型自由提问复用 | 仅明确权限卡片和固定句式；保留目标资源、命令、作用域、表单选择及正文 |
| Chrome DevTools、Context7 等技能介绍 | 第三方或新增说明未入词典 | 翻说明、名称保持；真实技能定义与执行提示不改 |
| MCP 配置缺失、认证、多个服务器启动失败 | 只有错误分支和账号未登录时出现 | v1.0.7 补固定说明和动态数量/账号/插件名句式；诊断后缀保留，localization 有边界测试 |
| 自动化凭据到期和应用搜索无结果 | 动态时长及搜索词未覆盖 | v1.0.7 补数字 d/h/m/s 时长和空结果；保留搜索词，未知时长格式不猜译 |
| 项目排序、同项目分组、无分享路径、未命名主题 | 低频菜单或异常入口未触发 | v1.0.7 补固定文案；未知服务器等仅固定回退标签，保留真实名称 |
| Best of N 固定评选问卷 | 产品固定问卷位于 agent 区，通用聊天排除使其漏译 | v1.0.7 在 battle-winner-survey 内只处理九个固定标签/属性；输入答案、代码和一般提问不变 |
| 智能体设置更新失败提示 | 动态错误被整体作为未知字符串跳过 | v1.0.7 只翻固定前缀，保留诊断内容；不把原始错误当正文翻译 |
| Agent execution terminated / 地区不支持 / 终端沙盒不可用 | 翻译不能修复账号、网络地区、服务状态或主机能力 | 先诊断实际错误与环境，不用更改权限、模型协议或强翻标识来“修复” |
| 会话、项目、分组、消息、链接、标签页与内置浏览器右键菜单仍显示英文（如 `Rename`、`Pin`、`Mark Unread`、`Copy`、`Split`、`Archive`、`Delete` 及子菜单） | v1.0.8：客户端 2.32.2 / 2.32.1 桌面端通过前端 `window.electronNative.showContextMenu` 经 IPC `window:show-context-menu` 调用主进程 `dist/ipcHandlers.js` 的 `Menu.buildFromTemplate` 弹出原生菜单，不经过页面 DOM `MutationObserver`，且 `dist/main.js` 的 `ANTIGRAVITY_MENU_I18N_PATCH` 原先仅含 10 项窗口菜单词条；同时 `Move to Group`、`Copy`、`Fork`、`Split`、`Sort By`、项目及链接子菜单存在遗漏词条。在 `dictionary.json` 新增 18 项固定词条（总计 4,415 条），在 `patch.js` 中对 `dist/preload.js` 的 `showContextMenu` 注入 `_agTranslateContextMenuItems`、扩展 `dist/main.js` 的 `ANTIGRAVITY_MENU_I18N_PATCH` 全量词典与递归子菜单拦截、处理 `message-timestamp` 相对时间与内置浏览器 `id: 'forward'` -> `'前进'`，并保护 `Move to Group` 用户自定义分组名、`conversation-group-header` 分组标题与 WSL 发行版名 | localization：已通过原生 `showContextMenu`、DOM `context-menu-popup`、自定义分组保留、消息/代码/输入框防误翻及 `transformFiles` 对 `preload.js`/`main.js` 注入与 `Menu.buildFromTemplate` 的全部回归测试，以及真实 2.32.2 原版 `app.asar.bak` 隔离构建/还原验证；实机视觉界面尚待退出 Antigravity 并重装 v1.0.8 后复核 |
| Antigravity 2.33.0 更新后恢复英文，文件变更卡片上的 `Review` 仍为英文 | 这次本地适配从 2.33.0 原版 ASAR 建立同版本备份。变更卡片位于会话正文区域，通用翻译跳过；仅在 `changed-files-card-header` 内定位 `changed-files-card-review` 按钮，将其标签译为「查看变更」 | 核对真实 2.33.0 前端的按钮结构。localization 覆盖初始与重渲染，保留图标、文件名、用户和模型正文、代码及输入值。发布保留策略适用于现有 GitHub 安装包 |
| 右下角 Gemini 4 Neon 公告正文仍是英文，模型列表信息图标显示英文提示 | 2.33.0 正文通过 `nux-card` 的 Markdown 渲染，模型提示来自模型配置的 `tagDescription`。补上 Neon 公告及 Neon、Argon、Hydrogen 当前固定说明，现有 Orchestrator 句式识别 Neon | localization 覆盖公告 Markdown、模型说明和正文保护；服务端修改文案时需要核对新原文 |
| 会话中的 `Worked for …` 仍是英文 | 系统折叠控件位于聊天保护区，仅在 `worked-for-collapsible` 和 `progress-updates-collapsible` 按钮内翻译固定时长及更新数量 | localization 验证秒、分、小时、天、动态更新、无障碍标签和正文保护 |
| Windows 2.34.0 更新后界面恢复英文 | 更新器用原版替换 `app.asar`。本机词典恢复了项目及 SSH 搜索、免费版与 Plus 配额说明、终端全选、旁支提问和快捷键提示的八条译文 | 2.34.0 七个修改模块均通过校验，377 个外置资源逐文件一致。隔离重复安装生成相同字节，还原等于官方原版 |
| Windows 2.34.0 同版本出现更多英文控件 | 本机程序和 ASAR 仍为 2.34.0。根据实际嵌入的前端补入编排器、浏览器设置、沙盒权限、快捷键、侧栏和插件提示等 86 条固定文案 | 4,513 条词条；回归保护正文、代码和输入。真实原版隔离应用、七个模块语法解析、377 个外置资源和精确还原验证通过。补丁已在本机重新应用 |
| 2.34.0 模型下拉菜单中 Thinking effort 和 Extra High 为英文 | 前端的 model-selector-effort-header 和 model-selector-effort-option 显示固定标题或模型配置提供的档位。新增「推理强度」「极高」两条词条 | 界面回归覆盖标题、档位、提示及无障碍标签，保留实际档位值和会话正文 |
| 快捷键菜单在「重新打开关闭的标签页」旁显示 restore_page | 原始菜单定义中的 restore_page 是图标标识，Reopen Closed Tab 才是菜单文字 | 使用菜单范围内的恢复符号替代可见的图标标识，保留命令行为、原有键位和菜单文字 |
| 模型选择器的新增标签悬浮提示 Offloads routine steps to a faster executor. Same quality, fewer tokens used. 为英文 | 固定说明来自模型配置的 tagDescription，已补完整词条 | 验证本机提示可译，聊天正文和外部页面保留原文 |
| 2.34.0 模型菜单显示 Leaving Soon，说明末尾为 Leaving on Nov 30. | 服务端模型徽标标题、说明包含下线日期。补入「即将下线」和带实际月份、日期及可选年份的完整说明句式 | 测试缩写月份、含年份日期、无效日期、模型名及用户正文保护 |
| 2.34.0 命令菜单出现「打开 Project Picker」 | openWorkspaceSelector 的显示标签是 Open Project Picker，原有通用 Open 句式只译前半段。补入「打开项目选择器」完整词条 | 测试命令 ID、外部页面和聊天正文保持原样 |
| 2.34.0 模型菜单中 Use Hydrogen for better quality with lower quota usage. Leaving on Nov 30. 及 For your hardest, long-horizon tasks 仍为英文 | 模型悬浮说明使用单独的服务端文案。补入两条译文，已收录的说明可复用下线日期句式 | 测试两个不同日期、模型名称、未收录说明、外部页面和用户正文。真实 Windows 2.34.0 原版隔离安装及还原通过，七个修改模块可解析、377 个外置资源哈希一致，核对后已应用到本机 |
| Windows 2.35.1 更新后恢复英文 | 客户端更新替换了 `app.asar`。v1.2.2 从实际 2.35.1 原版建立同版本备份。新版 Electron 归档中的 `main.js`、`preload.js` 和 `ipcHandlers.js` 有改动，重新核对右键菜单和系统通知的注入位置。语言服务内嵌前端的 `main.js` 也有变化 | 原版 `app.asar` SHA-256 为 `9f0aad7274795d7fbde04931d96b348dcfc5f3d81d7373e6b70aeb09307442df`。两次隔离安装结果一致，七个修改模块通过语法检查，377 个外置资源及原生程序的哈希保持一致，还原后逐字节等于原版 |
| 2.35.1 设置、模型和收件箱新增英文文案 | 从内嵌前端定位 `Markdown artifact width`、`Dictation languages`、`Browsing data`、`Plugin permissions`、`Default (Gemini Pro)`、`Inbox Mode` 等界面标签和提示。实机外观页还出现了大小写不同的 `Font size`。合并 2.34.0 待发布的下线提示及项目选择器译文 | v1.2.2 共 4,590 条固定词条。回归覆盖模型选择的可见标签和无障碍标签、收件箱模式和前次补译。按功能开关或权限出现的分支以打包资源和模拟验证为准 |
| 页面内查找的结果计数 `2 of 8` 为英文 | `find-bar-match-count` 通过单独的文本节点显示当前匹配项、数量及超出上限的 `+`。在该控件内翻为「第 2 项，共 8 项」 | `localization` 验证首次显示、上限数字、动态刷新及重复观察。保留正文、代码、输入值和外部页面中的同样文本 |
| 2.35.1 的「设置 → 外观」中，`Default Light`、`Default Dark` 等内置预设和 `Strong` 为英文，`Background`、`Foreground` 及 `… color picker` 使用了通用译法 | v1.2.3 使用内置前端中的 `theme-preset-label-` 识别已选预设，通过对应列表的 `div.truncate` 翻译展开选项。按浅色、深色各自的内置列表翻译显示名，颜色行和取色器按外观分组翻译。`Strong` 译为「增强」，`System UI` 译为「系统界面字体」 | 本机确认浅色 7 项、深色 12 项预设、已选预设、六个取色器和色值栏标签，打开色板显示正常。模拟回归覆盖选项值、插件名称、十六进制色值、代码预览、正文及重渲染。真实 2.35.1 原版双安装一致，还原逐字节一致，七个修改模块和 377 个外置资源通过校验 |
| Windows 2.35.2 更新后汉化被覆盖，模型选择器在当前轮运行时出现 `Applies to /btw and messages sent after this turn` 或 `Applies to messages sent after this turn` | 2.35.2 的 Electron 原版归档与 2.35.1 相比仅 `package.json` 内容变化，1,167 项文件清单一致。语言服务的内嵌 `main.js` 有变化，词法比较确认上述两条新增界面文案。v1.2.6 增加提示及无障碍标签译文、适配 2.35.2 | localization 检查两条提示，保留模型名、`/btw` 及相同正文、代码、输入值和外部页面内容。适配以本机真实 2.35.2 原版验证，原版 ASAR SHA-256 为 `e057115571cf5085406d20f2427a5afac272b712ec84332c7157da0113d4b2d0` |
| Windows 2.36.0 官方更新覆盖 2.35.2 补丁后界面恢复英文 | 本机实际版本为 2.36.0，官方原版 `app.asar` SHA-256 为 `d2bc25eab00f2ff6f14395e45f13347eef605af5a63f28db7edbfd2ab42a7571`。与 2.35.2 的 1,167 个归档文件比较，仅 `package.json` 变化，七个汉化注入模块逐字节相同，377 个 `app.asar.unpacked` 文件哈希也一致。v1.2.7 将 2.36.0 加入精确版本适配列表，未修改语言服务原生文件或词典。 | 真实 2.36.0 原版 ASAR 隔离安装两次结果一致，七个修改模块语法检查通过，还原后 ASAR 精确匹配原版，外置资源和原生程序哈希未变化。2026-11-28 用户正常退出后，由离线 ZIP 的 `install.cmd` 应用到本机；备份元数据和 SHA-256 对应 2.36.0 官方原版，当前补丁 ASAR SHA-256 为 `b904fe059462c55320f061f7b0a2ea8af0e93526e73066e85842c339c38d8aba`。重启实机确认主页、版本与菜单项、设置外观页为中文；浅色 7 项和深色 12 项预设、已选名称、六个取色器标签及色值均正常，打开色板正常且未改变设置。v1.2.7 按用户授权发布到 [GitHub 2.36.0 发行页](https://github.com/haha997123/antigravity-chinese-expanded/releases/tag/v1.2.7-ag2.36.0)；公开附件重新下载后与本机包及校验文件的 SHA-256 均为 `cc0679a51369c5d85c26f5a122c39d5bb4a0e50e20bc6ba0e6bf7059d32eb986`；包内 `sourceCommit` 为 `670b205f3a93ff0333268cc3c5422656a9df8119`，与 `v1.2.7-ag2.36.0` 标签提交一致。
| Windows 2.38.0 官方更新覆盖汉化补丁 | 实际安装版本和 ASAR 均为 2.38.0。原版 ASAR SHA-256 为 `2c503f76478789fdb3eb6d50fbcaa679ce3ad953fe7ac2c08a93d368981ef192`。与 2.36.0 相比，归档文件由 1,167 项增至 1,192 项，新增 25 项，修改 46 项。七个汉化模块中有五个更新，逐项核对了右键菜单、托盘、系统通知和可选中文标题的注入位置。 | 真实原版隔离安装及还原验证通过。七个注入模块均通过语法和注入标记检查，还原与原版 SHA-256 一致，原生程序和 377 个外置文件保持一致。 |
| 2.38.0 更新后，账号、模型配额、浏览器、工作区信任、智能体和自动化任务出现新英文界面 | 语言服务内嵌前端共 548 项，只有 `main.js` 和 `compiled_tailwind.css` 发生变化。补上 `Hide name and email`、`Gemini API Key`、`Banked Resets`、`Import from Chrome`、`This project is in Restricted Mode`、`Personal Agents` 和 `New conversation each run` 等 139 条前端文案，按「API 密钥」设置区的实际结构翻译拆成多个节点的 Google AI Studio 密钥说明，保留原链接，并补译原生托盘的 `Review in Hub` 和 `Deny && Stop`。 | localization 验证可见控件、无障碍标签、外部页面、会话正文、代码、路径、输入值和自动化选项值的显示边界。实机发现设置搜索框及带链接的密钥说明仍有英文，修复覆盖占位提示、无障碍标签、原链接和重渲染。依赖订阅、权限提示或功能开关的分支以打包资源和模拟验证为准。 |
| Windows 2.39.0 官方更新覆盖汉化补丁 | 本机程序和原版 ASAR 均为 2.39.0，原版 ASAR SHA-256 为 `5648860bfb7c4ed5fca02c94a1f5bc3b373efd906c9b91f11eeab5b605610677`。对比同通道且哈希与本机留档一致的官方 2.38.0，归档从 1,192 项增至 1,194 项，新增 2 项、修改 33 项。七个注入模块有四个变化，确认原生右键菜单、通知、托盘和可选中文标题的注入位置。378 个外置文件中只有 `icon.ico` 为本版新增。 | 真实 2.39.0 原版的七个模块经过转换和语法检查。离线包按 ASAR 的实际版本选用。 |
| 2.39.0 的会话分叉、侧栏、设置搜索、模型提示和桌面托盘出现英文 | 比对语言服务内嵌前端 548 项，`main.js`、`compiled_tailwind.css`、`audio_processor.js` 三项有变化。v1.2.9 补译 `Fork in Current Folder`、`Fork in New Git Worktree`、`Move to Project`、`Search settings...`、`Guided model selection`、`Stop all desktop agents` 等 114 条固定文案，以及 `5-hour usage limit reached` 和模型配额的可变时长、名称、恢复时间。 | localization 验证分叉工具栏、模型配额的不同数字和日期及正文保护。订阅和远程权限分支依据资源及模拟验证。v1.2.9 中分叉来源的悬浮提示可能误译，v1.2.10 已修复，见下表。 |
| 2.39.0 的项目移动菜单可能把同名项目误当作界面词条 | `move-to-project` 的自定义项目标签随菜单项目提供，区分 `project-<ID>` 与内置 `project-new`、`project-remove`。原生与网页菜单保留自定义名称，在分叉来源条幅保留原会话名。 | 夹具覆盖恰好名为 `Settings`、`New Project...`、`New Workspace...` 的项目与名称相同的内置动作，原生菜单勾选状态保留。 |

| 2.39.0 分叉来源的按钮悬浮提示会把原会话名当作固定界面操作 | 前端在分叉条幅直接构造 `Open ` + 会话名，例 `Open Settings`。v1.2.10 按条幅和「派生自」控件的结构识别该按钮，只将操作前缀译成「打开」，保留会话名、标点与空白。 | localization 覆盖 `Settings`、逗号及重复空格、同名普通设置按钮、标题属性更新和重复观察。 |
| 2.39.0 权限预设、应用通知、外观及浏览器服务残留英文 | 实际前端提供 `From settings`、`Notification settings`、`Seasonal touches`、`Small holiday details through Jan 1`、`Browser actuation rules`。补译这些文案，并按原文的月份、日期和可选年份渲染截止日期。还核对听写、WSL、AI 积分和设置中的大小写变体。 | localization 覆盖截图原文、变动日期、无效日期以及相同聊天正文、代码和外部页面。 |
| 2.39.0 环境窗的说明、列表和表单夹杂英文 | 补译 `Network secrets`、`Environment variables`、全局和项目级空状态、`+ Add secret`、`+ Add variable`、新增和替换表单及校验。显示的凭据名称、项目名称、插件标签、认证格式标识、主机名和输入值均按数据保留。 | localization 核对显示名与固定标题同名的情况、操作的无障碍标签、表单值及正文保护。凭据填写、保存和错误分支以打包资源与模拟验证为准。 |

| 2.39.0 使用「请求审核」时，权限卡可能有中英混排 | v1.2.11 补上拒绝选项 `No`、`Submit (…)` / `Skip (…), Skip All (…)` 悬浮提示、会话或任务范围的五条允许选项，以及内嵌权限卡的 `Permission`、`Permission decision` 和等待审批状态。普通工具请求的 `Allow <操作说明>?` 只翻译框架，保留操作说明。 | 静态核对实际卡片结构和回归模拟覆盖确认、拒绝、快捷键、等待状态、插件名称、命令、作用域和输入值。未切换本机信任设置或提交授权。 |

| 2.39.0 特殊状态下的英文提示 | v1.2.12 补译远程控制加载、远程文件类型不受支持、浏览器证书与重启、模型限额与自动重试、SSH 授权码拒绝、登录过期、插件配置失败、无可用 MCP 服务器、云端自动化凭据到期、工作区信任及电脑操作的核验和拒绝。模型重试秒数、尝试次数和配额百分比取自实际原文。 | 源码及模拟回归覆盖有限额、失败和拒绝的控件。保留命令、代码、备注、目标内容、路径、网址和凭据字段值。 |
| SSH 远程断线页和系统权限通知有英文 | `dist/remote/disconnectedPage.js` 生成独立页面，不经过常规网页翻译。仅补译固定标题、正文和按钮，保留转义后的主机名、原始诊断、页面地址与操作。系统通知补译打开网站和下载标题。 | 用真实资源模拟断线、重新连接和重启状态，确认目标、诊断和按钮行为保留。未连接额外 SSH 主机，也未改变本机权限预设。 |

| 问题与触发入口 | 原因与处理 | 回归与更新时注意 |
| --- | --- | --- |
| 2.39.0 的「设置 → 环境」有时出现，有时无法找到 | 原版先等待登录账号的远程凭据能力查询。未获取到可用响应时隐藏全局入口，查询成功后显示。切换账号会重新查询，远程控制等不支持的窗口也会隐藏。设置搜索按原版英文索引，可搜索 `Environment` 或 `network secrets`。项目设置只有远程项目显示「环境」，本地项目对应「终端」。 | 核对 Windows 2.39.0 内嵌前端的可见页筛选、远程凭据状态和项目后端类型，实机确认当前账号在主窗口设置中显示「环境」。 |
| 插件市场和已安装页的介绍残留英文，部分控件可能误译插件名 | 本机缓存的官方与合作伙伴目录共 128 条介绍，其中 52 条为原词典缺项。补入 Gemini API、CodeRabbit、Databricks、n8n、Meshy 等说明，并补译内置技能介绍、Gemini API 详情的 5 条技能摘要、位置提示及科研分区说明。使用市场卡片、精选、插件包和详情弹窗的明确结构翻译描述，保护插件名、技能名、作者和侧栏入口。 | 回归覆盖搜索高亮拆分、重新渲染、同名「Settings」、链接、代码和正文。以后服务端新增或改写文案可能需要另补。 |
| 2.39.0 Firebase 技能、规则与子智能体说明漏译，智能体菜单直接显示 `firestore-rules-author` | Firebase 公开插件新增 13 项技能简介、`remote-env-auth` 规则摘要与 Firestore 子智能体说明，客户端附带 Chrome DevTools CLI 技能简介也补译。菜单、选中徽标和 Firebase 详情将该已知智能体显示为「Firestore 规则编写助手（firestore-rules-author）」。补译规则、技能和子智能体 Token 用量的无障碍标签、模型菜单提示和带数量的批量上传标签。 | 保留 ID、命令、文件路径与其他自定义名称。规则与技能编辑器中的配置和运行指令按原文显示。回归覆盖菜单刷新、ID 与标题保留、同名界面词条和聊天正文保护。 |
| 2.39.0 点开其他插件的技能、规则、自定义智能体后仍有英文 | 以市场的公开版本包核对 Flutter、Chrome DevTools、Android CLI、Context7、Notion、Figma、ClickUp、Google Cloud 和 Zapier 等。补译 76 条摘要及 245 条详细说明和小标题，覆盖 Flutter 无障碍智能体、Flutter 热重载、Google Cloud 技能目录和 Zapier 连接规则。仅在插件条目的只读 Markdown 详情中匹配已核对的文字。自定义智能体选择器显示原名称。 | 独立测试覆盖弹窗正文、延迟翻译、重渲染、个人规则、聊天、链接和代码。长文尚有未收录段落，源文件和执行内容仍由原插件提供。 |

## 验证边界与剩余限制

- v1.2.14 在 Windows x64 上用 2.39.0 官方原版测试完整 ZIP 的离线安装、重复安装和逐字节还原。补丁 ASAR 的 SHA-256 为 `fee9caccac32ecd1b626d56eab742a4ae1ed5d0ba3d1fab3334d59b52bc515e8`。两个原生程序及 378 项外置资源哈希一致。本机抽查 Context7、Chrome DevTools 技能弹窗的标题和正文、Flutter 规则与智能体摘要，命令和名称保留原文。
- [Windows 2.39.0 v1.2.14](https://github.com/haha997123/antigravity-chinese-expanded/releases/tag/v1.2.14-ag2.39.0) 已公开发布。匿名回下载的 ZIP SHA-256 为 `66d45be7c8e16e76b3784d17e020a1161ceee4863fb7ac68b93d431ba75db901`，与本机构建及公开校验文件一致。核对发行标签及包内源码提交 `9600a663e820164f39c466eca1fef247ae060e18`，包内 30 个源码和 89 个运行时文件通过校验，其他八个客户端版本的 ZIP 和校验附件仍可公开下载。

- v1.2.13 用 Windows x64 和官方 2.39.0 原版，在 PATH 无系统 Node.js/npm 时从完整 ZIP 运行 install.cmd、重复安装和 restore.cmd。两次安装得到 ASAR SHA-256 `181256a771358e30710d0b86e2e3c5bc5d2c18ea11c49e794d695631bb050b64`，还原等于原版，378 项外置资源与两份原生程序哈希一致。应用本机后实查模型菜单、Firebase 技能说明、规则摘要、智能体说明与 Token 用量标签。
- [Windows 2.39.0 v1.2.13](https://github.com/haha997123/antigravity-chinese-expanded/releases/tag/v1.2.13-ag2.39.0) 已公开。匿名回下载的 ZIP SHA-256 为 `959b0c8fdf7f468fe208503f11a6268ccebb43e1a3869f91de1d8ae4c54756cb`，与公开校验文件及本机构建一致。版本、29 个源码文件及 89 个运行时文件验证通过，包内提交和发行标签均为 `6d5f4f0aff340f1c993f3a680d387522eb4297a7`。其他八个客户端版本的安装包及校验附件均可下载。

- 2026-12-09 的 2.39.0 本地插件补译通过完整回归。对应官方原版隔离验证两次安装结果一致、还原字节一致、380 项原生和外置文件哈希一致。核对包内 128 条市场简介及 Gemini API 命令区 5 条摘要。实机抽查市场简介及 Gemini API 命令区，确认说明显示中文且插件名与五个命令名称保留原文。已应用到本机，补丁 ASAR SHA-256 为 `d9db3dc581554f94ba8c5c706b9d31a48bd87fec5dbc600a7c285f11656b6dc9`。

- v1.2.12 在 Windows x64 从完整离线 ZIP 测试 2.39.0 的安装、重复安装、逐字节还原及旧版拦截。还原 SHA-256 为 `5648860bfb7c4ed5fca02c94a1f5bc3b373efd906c9b91f11eeab5b605610677`，补丁 ASAR 为 `23c1beee8da1a62ccc3566645431147a304bf5ce2dbd6c78b01718ba16b58f34`。两份原生程序和 378 项外置资源保持字节一致。
- [Windows 2.39.0 公开发行](https://github.com/haha997123/antigravity-chinese-expanded/releases/tag/v1.2.12-ag2.39.0)的 ZIP 与 `SHA256SUMS.txt` 已匿名回下载。ZIP SHA-256 为 `076f69ef6324f6bdcee6bee626550186edda4bc9e5ee7c45c1bc85e75b4b0437`，与本地构建一致。清单含 2.39.0 和发行标签提交 `d10205642eaa3bf4a9d437f4c77661d7ffcae97c`。29 个源码及 89 个运行时文件通过逐项复核。较早的适配版本仍可下载，2.39.0 此前的发行保留历史页及标签。

- Windows 2.39.0 的 v1.2.9 离线 ZIP 在 Windows x64 上验证 `install.cmd`、重复安装、`restore.cmd` 和拒绝 2.38.0 原版。测试 PATH 无系统 Node.js/npm。还原 ASAR 与 2.39.0 原版逐字节一致，两个原生程序和 378 个外置文件的 SHA-256 均一致。2026-12-09 用同一离线包应用到本机，补丁 ASAR SHA-256 为 `cc64686f696e882c76288249dd5e284131e4d02c115cd54ccf91c5615b40542f`，同版本原版和校验记录留在安装目录。通过桌面「反重力」重启并检查主页、侧栏、设置及搜索框。
- [Windows 2.39.0 公开发行](https://github.com/haha997123/antigravity-chinese-expanded/releases/tag/v1.2.9-ag2.39.0)的 ZIP 和 `SHA256SUMS.txt` 已匿名回下载，ZIP 的 SHA-256 与本机一致，为 `897367bfd4bdd8e3ae4d1062357e9a29d43d7a17f6cd7cdb2ed377acabbfb03c`。清单的目标版本为 2.39.0，29 个源码文件与标签提交 `0140851c283a06a512bb7b381aa16d63217cc62f` 一致，89 个运行时和依赖文件通过哈希校验。此前八个客户端版本的公开 ZIP 和校验附件仍可下载。

- Windows 2.38.0 的 v1.2.8 离线 ZIP 在 Windows x64 上以不含系统 Node.js/npm 的 PATH 验证 `install.cmd`、重复安装、`restore.cmd` 及拒绝 2.36.0 原版。2026-12-06 由同一 ZIP 应用到本机，补丁 ASAR SHA-256 为 `2ccaf8e0fc2e18d0e3e13322a587170cc684601e4439172b955724b112039d24`，保留同版本原版及校验记录。使用桌面「反重力」启动后确认主页、菜单、设置搜索框和模型页的 Gemini API 密钥说明及链接。
- [Windows 2.38.0 公开发行](https://github.com/haha997123/antigravity-chinese-expanded/releases/tag/v1.2.8-ag2.38.0)的 ZIP 与 `SHA256SUMS.txt` 已匿名回下载。发行 ZIP 和本地包的 SHA-256 均为 `a0e5ae1f94f827f0cbf3b315a6ea58dd5ae85fb71ea2b94fbb632ad49f133039`。运行时清单指定客户端 2.38.0，29 个源码文件、89 个随附运行时和依赖文件通过核对，`sourceCommit` `1d9833edd1055c2c4bfcd037a568657549f30d0d` 与发行标签提交一致。此前七个客户端版本的公开 ZIP 和校验附件仍可下载。

- v1.2.5 为 Windows 2.34.0、2.33.0、2.32.2、2.32.1 单独打包离线 ZIP。每个 ZIP 从对应 Google 原版安装器提取的资源上验证 `install.cmd`、重复安装、`restore.cmd`、同版本备份及原生文件完整性。包内清单指定客户端版本，选错离线包时在写入前停止。实机架构验证范围为 Windows x64。
- v1.2.4 将 `install.cmd`、`restore.cmd` 和中文标题开关改为使用包内 Node.js 与锁定依赖，消除了必须预装 Node.js 或现场下载依赖的问题。发行验证覆盖 Windows x64 上从完整 ZIP 解包、移除系统 Node.js/npm 的 PATH 后实际安装、重复安装及逐字节还原，并核对原生程序和 377 个外置资源。ARM64 核对官方二进制、架构和批处理选择分支，实机运行仍待 ARM64 设备验证。
- Windows 2.35.1 本机启动后，实测主窗口、菜单和应用设置中的「防止休眠」。页面内查找的上限计数及插件权限提示来自打包资源和模拟验证。
- v1.0.9 在 Windows 2.33.0 实际会话中核对「查看变更」和「工作时长」，并实测右下角 Gemini 4 Neon 公告正文和 Neon、Argon、Hydrogen、Orchestrator (Neon) 的模型悬浮提示。进度更新数量与无障碍标签由回归用例检查。
- 2.33.0 原版 ASAR 的隔离安装和还原均通过。还原字节与原版一致，377 个外置资源的哈希保持一致。
- 2.32.2 本机主页、设置和模型配额页的中文已观察；MCP 错误、凭据到期及评选等无法自然触发的分支依据当前打包资源及模拟 DOM 检查。
- v1.0.8 右键菜单汉化与 `.cmd` Node 自动探测已完成全套 `npm test` 回归（含 `localization.cjs` 新增用例）及真实 2.32.2 原版 `app.asar.bak`（SHA-256 `056ba838faf9b75c1382a6a0ae003c4b051a3c3e50060a9e5b34987313492d77`）与 `app.asar.unpacked` 的隔离构建（SHA-256 `ce42372c1f1e98607d25b438606cf200c64202d9975b6ec7cea0033be7d2c532`）、模块语法与精确还原校验；因在 Antigravity 客户端内工作时运行中的客户端进程锁定 `app.asar`（`--no-kill` 下 `rename` 返回 `EPERM`）且不可在宿主内强杀进程，需在退出 Antigravity 后运行 `install.cmd` 完成本机覆盖并重启核对实际显示。
- 固定完成通知通过真实处理器的转换夹具验证；重新安装前已经生成的系统通知不会追溯改变。不要为演示通知擅自创建或执行用户任务。
- 普通翻译不联网追译所有未知文本。服务端新公告、新插件介绍、新模型和新句式仍可能需要补丁更新；不得承诺今后没有遗漏。
- 自动中文标题通过内部接口实现，版本升级可能失效。关闭开关不回滚已经保存的中文标题；历史英文标题不会自动批量重命名。
- 新项目随机临时目录名、技术标识和文件名保留原文；中文项目说明及规则偏好可使用 examples 中的通用示例，不上传用户实际全局规则。

## 后续记录格式

每次新增问题记录：客户端版本和补丁版本、触发步骤、英文原文、源码/控件定位、根因、修改文件、测试及实际显示验证、仍未覆盖的条件。版本变化须重新核对这些条件，不能把旧报告改个版本号当新验证。

## 2026-12-12：Windows App 2.40.0（补丁 1.2.15）

已在 Windows x64 原版资源副本上验证安装与还原。补译标签页静音、取消静音及滚动到顶部，保留未读条数和标签页名称。动态静音标签仅在侧栏音频按钮上处理，避免误译用户命名。未验证 ARM64 实机。

## 2026-12-12：Windows App 2.40.0 主界面仍为英文（1.2.16 修复）

1.2.15 安装和还原虽成功，主界面却因官方 Hub 从 HTTPS 改为 HTTP 回环地址而未启动翻译。请升级至 1.2.16，正常退出应用后重新安装，无需先还原。新版仅在 2.40.0 本机 Hub 的活动端口、根路径及主框架启用该适配，不扩大到其他网站或访客页面。Windows x64 实机重启后已核对「新建会话」「项目」「设置」「通知」等固定控件。后续升级需同时复核窗口来源和实际控件文字，不能以安装成功代替界面验证。
