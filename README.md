<div align="center">

# 赛博喝彩 · Cyber Cheers

**你燃烧的token，都会化作陪伴你的微光**

[下载 v1.1.0](https://github.com/gundaruvu/dsh-cyber-cheers/releases/download/v1.1.0/dsh-praise-token-1.1.0.tgz)　·　[25 秒看完五个主题](https://github.com/gundaruvu/dsh-cyber-cheers/releases/download/v1.1.0/cyber-cheers.mp4)　·　[安装指南](#安装指南)　·　[反馈与建议](https://github.com/gundaruvu/dsh-cyber-cheers/issues)

</div>

[![万家灯火 · 孔明灯升空，两岸亮起烟花。点击下载五主题演示](docs/city.jpg)](https://github.com/gundaruvu/dsh-cyber-cheers/releases/download/v1.1.0/cyber-cheers.mp4)

你发出今天的第一条消息，河对岸亮起几扇窗。调完一处难缠的 bug，再抬头时，孔明灯已经飘过屋顶。等最后一轮对话结束，两岸的烟花刚好绽开。

**赛博喝彩** 是 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 桌面版的非官方动态背景插件。它把今天的 Token 用量画进夜景里。平时留出中间的位置给对话，发送消息和完成一轮任务时，画面会短暂回应你。所有用量统计都在本地完成，无需额外调用模型。

## 今天想在哪里工作？

**万家灯火**　从上图的河岸开始。暖窗沿街亮起，孔明灯慢慢升空，完成一轮对话时可以看到烟花。

| 流萤之树 | 银河漫游 |
| :--- | :--- |
| ![溪边长出发光的绿叶](docs/tree.jpg) | ![湖面上方的星带与星座](docs/galaxy.jpg) |
| 树冠渐渐长满绿叶。等一片叶子落下，看看溪面泛起的涟漪。 | 星星慢慢聚成银河。偶尔有星鲸游过，完成一轮对话时会划过流星雨。 |
| **猫咪营火** | **巨蛋之夜** |
| ![猫咪在帐篷和营火之间休息](docs/camp.jpg) | ![看台上多色荧光棒和追光](docs/concert.jpg) |
| 从两只猫到十三只，火也越烧越旺。把鼠标移到左下角小黑猫附近，试试看它会去追什么。 | 从前排到高处，彩色荧光棒逐区亮起。追光扫过时，看台上会掀起一阵人浪。 |

以上是全景演示画面。日常使用时，正文下方会压低亮度，输入、选字、滚动和点击照常操作。

## 安装指南

已在 Windows 的 DSH 桌面版 `0.2.2-rc.5` 上验证。需要能在终端运行 `dsh` 命令。

1. 下载 [dsh-praise-token-1.1.0.tgz](https://github.com/gundaruvu/dsh-cyber-cheers/releases/download/v1.1.0/dsh-praise-token-1.1.0.tgz)，保留原文件名，无需解压。
2. 在下载目录打开 PowerShell，执行下方两行命令。
3. 完全退出并重新打开 DSH，进入新对话，点击右上角的 **✧ 星光**。

```powershell
$bundle = (Resolve-Path -LiteralPath './dsh-praise-token-1.1.0.tgz').Path.Replace('\','/')
dsh plugin --profile desktop add "file:$bundle" --ignore-scripts
```

> **想先试试看？** 从仓库的 **Code → Download ZIP** 下载源码并完整解压，双击 `预览.html` 即可在浏览器里切换场景、拖动进度和预览喝彩。请保留旁边的 `art` 目录。

## 不用等一天，先看一次满景

<img src="docs/menu.png" alt="星光菜单中模拟 Token 已开启，满景 100%" width="245" align="right">

**1. 看看起点和满景相差多少**

打开「模拟 Token」，再把滑块从起点慢慢拖到 100%。试试在同一进度下切换主题，看看树冠长到哪儿了，营地里又来了几只猫。

**2. 让画面回应一次**

打开「动态效果」，点击「预览喝彩」。想看清整个场景，可以点缩略图上的「全景预览」。全景有独立的进度条，按 Esc 退出。

**3. 调到适合阅读的程度**

| 调节项 | 作用 |
| --- | --- |
| 背景浓度 | 10% 至 100%，决定夜景的明暗 |
| 覆盖高度 | 25% 至 100%，决定背景从底部延伸多高 |
| 动态效果 | 关闭后保留静态场景 |
| 显示背景 | 暂时收起画面，继续记录当天用量 |

**4. 回到真实进度**

关闭模拟或重新加载即可。模拟期间真实用量继续累计，预览不会增加用量，也不会影响明天的目标。

<br clear="all">

## 今天的满景需要多少 Token？

每天按设备本地时间，取**今天之前三个完整自然日的日均用量 × 80%**，四舍五入到整数。五个主题共用同一份进度。

| 前三天 | 前两天 | 昨天 | 今天满景 | 今天已用 | 画面进度 |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 4000 万 | 5000 万 | 6000 万 | 4000 万 | 2000 万 | 50% |

- 三天中有一天缺少记录、读不到统计，或三天总量为零，默认满景为 **5000 万 Token**。有明确记录的零用量日期会计入平均值。
- 到达 100% 后，夜景保持满景，完成对话仍有喝彩。跨过本地午夜后，新一天重新积累。
- 这个目标只控制画面进度。它不会限制模型使用，也不会额外消耗 Token。

## 常见问题

<details>
<summary><b>为什么刚装好就显示「历史不足」？</b></summary>

插件从启用时开始积累记录。如果本机已有 `dsh-profile-stats`，会尝试读取其同一时区的完整按日统计。两份记录重叠时，同一天取较大值，避免重复相加。没有安装这个插件也可以正常使用。

</details>

<details>
<summary><b>统计包含哪些内容？会上传对话吗？</b></summary>

统计范围是同一台设备的 DSH 数据目录，包含该桌面宿主的后台会话，用量可能与账单不同。插件只在本机保存当天日期、Token 用量、完成轮数和前三天可用的用量合计，不保存提示词或回复正文，不上传使用统计。

默认文件为 `~/.dsh/dsh-praise-token/today.json`。设置了 `DSH_HOME` 时使用指定目录。外观偏好保存在客户端。

</details>

<details>
<summary><b>为什么聊天里看到的画面和预览不同？</b></summary>

全景预览展示完整构图，聊天时会给正文和输入框留出阅读空间。窗口较窄时，部分近景可能被遮住。可以先将覆盖高度调到 100%，再单独调整浓度。若画面静止，请检查「动态效果」开关。

</details>

<details>
<summary><b>怎样卸载？</b></summary>

在插件管理中移除「赛博喝彩」，或执行下方命令后重启 DSH。为兼容已有配置，插件沿用原技术标识 `dsh-praise-token`。

```powershell
dsh plugin --profile desktop remove dsh-praise-token
```

</details>

## 本地开发

```powershell
git clone https://github.com/gundaruvu/dsh-cyber-cheers.git
cd dsh-cyber-cheers
node build.mjs
node --test host.test.js
```

| 文件 | 用途 |
| --- | --- |
| `index.js` | 接收 DSH 用量事件，维护每日统计与满景阈值 |
| `src/scenes.js`、`src/camp.js` | 绘制五个场景和猫咪动作 |
| `src/engine.js` | 加载素材，调度绘制与动效 |
| `src/ui.js`、`src/style.css` | 星光菜单、模拟进度和全景预览 |
| `build.mjs` | 从共享源码生成 `client.js` 和 `预览.html` |

需要在 DSH 中调试时，在项目根目录运行以下命令并重启桌面端。链接安装需要保留源码目录。修改 `src` 后请重新构建。

```powershell
$target = (Get-Location).Path.Replace('\','/')
dsh plugin --profile desktop add "link:$target" --offline --ignore-scripts
```

欢迎在 [Issues](https://github.com/gundaruvu/dsh-cyber-cheers/issues) 分享你最常用的主题，或者说说还想在哪种风景里工作。反馈显示问题时，请附上 DSH 版本、窗口大小、背景浓度和覆盖高度，截图前记得遮住私人对话。

