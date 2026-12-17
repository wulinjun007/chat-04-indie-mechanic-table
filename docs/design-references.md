# 设计参考：50 个 GitHub 项目

这份清单记录「机制周期表」界面重做时参考的 50 个 GitHub 开源项目（按类别排列，星标数取自 GitHub API，2026-12-17）。它们**只在设计阶段作为规范、组件与动效的参考，没有作为运行时依赖引入**；页面保持零外部请求。

视觉方向参考 `appleslides.com` 的深色 Bento 画廊、左侧场景导航与顶部筛选；Apple Human Interface Guidelines 的层级、留白与触控原则作为总纲（Apple HIG 不是 GitHub 仓库，因此不计入 50 项）。

| # | 项目 | ★ | 类别 | 具体借了什么 |
|---:|---|---:|---|---|
| 1 | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | 130,869 | 设计系统 / 组件 | 可组合、可读的组件结构：卡片、工具栏、分段控件都拆成职责单一的小块。 |
| 2 | [mui/material-ui](https://github.com/mui/material-ui) | 99,500 | 设计系统 / 组件 | 成熟组件库的状态模型：默认、悬停、按下、聚焦、禁用，一个状态都不省。 |
| 3 | [ant-design/ant-design](https://github.com/ant-design/ant-design) | 100,628 | 设计系统 / 组件 | 信息密度与间距节奏：面板内边距、标题层级、统计数字的排布参考。 |
| 4 | [radix-ui/primitives](https://github.com/radix-ui/primitives) | 19,828 | 无障碍原语 | 标签页、对话框、焦点管理与 ARIA 角色的实现约束（世界图谱 Tabs、移动端抽屉）。 |
| 5 | [radix-ui/themes](https://github.com/radix-ui/themes) | 8,937 | 设计系统 / 组件 | 深色主题里的灰阶层次：用透明度与亮度差分层，而不是堆阴影。 |
| 6 | [microsoft/fluentui](https://github.com/microsoft/fluentui) | 20,474 | 设计系统 / 组件 | 动效克制原则：只对状态变化做过渡，不做持续干扰注意力的装饰动画。 |
| 7 | [adobe/react-spectrum](https://github.com/adobe/react-spectrum) | 16,144 | 设计系统 / 组件 | 自适应布局与触控目标：移动端按钮不小于 36–44px，窄屏重新排布而非硬缩。 |
| 8 | [primer/css](https://github.com/primer/css) | 13,065 | 设计系统 / 组件 | 语义化颜色令牌与焦点环：文字对比度 ≥ 4.5:1，键盘焦点始终可见。 |
| 9 | [primer/react](https://github.com/primer/react) | 3,958 | 设计系统 / 组件 | GitHub 风格的紧凑数据展示：星标、许可证、日期的元信息行。 |
| 10 | [carbon-design-system/carbon](https://github.com/carbon-design-system/carbon) | 9,704 | 设计系统 / 组件 | 8pt 间距网格：所有卡片间距、内边距、圆角都落在同一套尺度上。 |
| 11 | [chakra-ui/chakra-ui](https://github.com/chakra-ui/chakra-ui) | 40,806 | 设计系统 / 组件 | 主题令牌思路：家族色、文字色、背景色统一写成 CSS 变量，便于整体调节。 |
| 12 | [saadeghi/daisyui](https://github.com/saadeghi/daisyui) | 43,212 | 设计系统 / 组件 | 语义 class 命名：按钮、徽章、标签、卡片使用清晰可读的组件名。 |
| 13 | [themesberg/flowbite](https://github.com/themesberg/flowbite) | 9,419 | 设计系统 / 组件 | 工具型页面的信息分区：筛选栏、结果区、辅助操作各自成组。 |
| 14 | [tailwindlabs/headlessui](https://github.com/tailwindlabs/headlessui) | 28,864 | 无障碍原语 | 无样式组件的行为与样式分离：Tabs 的键盘左右切换、焦点不丢失。 |
| 15 | [tailwindlabs/tailwindcss](https://github.com/tailwindlabs/tailwindcss) | 99,215 | 设计令牌 | 原子化尺度与 CSS 变量：零构建、零运行时依赖，全部手写为语义 class。 |
| 16 | [openui/open-ui](https://github.com/openui/open-ui) | 4,559 | 设计规范 | 控件语义与命名一致性：按钮、选择器、状态提示使用可预测的术语。 |
| 17 | [heroui-inc/heroui](https://github.com/heroui-inc/heroui) | 31,449 | 设计系统 / 组件 | 动效与视觉反馈的平衡：悬浮只抬升 2–4px，选中用高亮边框和勾选徽章。 |
| 18 | [geist-org/geist-ui](https://github.com/geist-org/geist-ui) | 4,540 | 设计系统 / 组件 | 极简几何与克制的黑白对比：主按钮用白色，彩色只留给内容与状态。 |
| 19 | [storybookjs/storybook](https://github.com/storybookjs/storybook) | 91,981 | 组件工作流 | 组件状态隔离检查：空态、单元素、标准配方、冲突配方都当作独立状态设计。 |
| 20 | [mantinedev/mantine](https://github.com/mantinedev/mantine) | 32,123 | 设计系统 / 组件 | 深色面板与高亮强调色的搭配：保持背景沉静，让选中项成为唯一焦点。 |
| 21 | [vuetifyjs/vuetify](https://github.com/vuetifyjs/vuetify) | 41,058 | 设计系统 / 组件 | 响应式栅格与断点：1440 / 1179 / 960 / 720 / 480 五档布局切换。 |
| 22 | [quasarframework/quasar](https://github.com/quasarframework/quasar) | 27,198 | 设计系统 / 组件 | 跨尺寸适配思路：桌面侧栏、平板顶部栏、手机抽屉三层导航。 |
| 23 | [element-plus/element-plus](https://github.com/element-plus/element-plus) | 27,903 | 设计系统 / 组件 | 表格化数据的可读性：紧凑的元信息、对齐的数字、清晰的空态文案。 |
| 24 | [tusen-ai/naive-ui](https://github.com/tusen-ai/naive-ui) | 18,644 | 设计系统 / 组件 | 中性色阶与强调色比例：页面 90% 是中性色，彩色只标记机制家族与状态。 |
| 25 | [primefaces/primeng](https://github.com/primefaces/primeng) | 12,487 | 设计系统 / 组件 | 主题变量覆盖：家族色通过 `--fc` / `--fr` 注入单个卡片，不影响全局。 |
| 26 | [magicuidesign/magicui](https://github.com/magicuidesign/magicui) | 24,278 | 动效 / 组件 | 高亮与渐变的克制用法：只给标题、光晕和选中态，不铺满整个界面。 |
| 27 | [tremorlabs/tremor](https://github.com/tremorlabs/tremor) | 3,785 | 数据可视化 | 指标卡与迷你图表：验证室用双条形图 + 大数字 + 差值徽章讲清一组实验。 |
| 28 | [alexpate/awesome-design-systems](https://github.com/alexpate/awesome-design-systems) | 26,578 | 设计参考索引 | 设计系统索引方法：按「规范 / 组件 / 无障碍 / 动效」分类整理参考，而不是堆链接。 |
| 29 | [IBM/plex](https://github.com/IBM/plex) | 11,849 | 字体 / 排版 | 等宽数字与符号：机制符号、评分、种子、元信息统一用等宽字体对齐。 |
| 30 | [microsoft/fluentui-system-icons](https://github.com/microsoft/fluentui-system-icons) | 11,064 | 图标 | 统一线宽与圆角端点：36 个机制图标全部采用 24×24、1.7 描边、圆头圆角。 |
| 31 | [google/material-design-icons](https://github.com/google/material-design-icons) | 54,521 | 图标 | 图标语义优先：每个机制先选一个可辨认的动作隐喻，再画细节。 |
| 32 | [lucide-icons/lucide](https://github.com/lucide-icons/lucide) | 26,577 | 图标 | 一致的线性图标语言：按钮、模式标签、家族标识共享同一套视觉重量。 |
| 33 | [feathericons/feather](https://github.com/feathericons/feather) | 26,042 | 图标 | 简洁几何：每个机制图标只保留 1–3 个核心笔画，避免小尺寸糊成一团。 |
| 34 | [tabler/tabler-icons](https://github.com/tabler/tabler-icons) | 23,055 | 图标 | 网格对齐与视觉重心：不同图标在 24×24 网格里保持相近的占位面积。 |
| 35 | [phosphor-icons/web](https://github.com/phosphor-icons/web) | 535 | 图标 | 多字重适配思路：卡片内图标保持 19–22px，装饰图保持 20–24px 的固定比例。 |
| 36 | [simple-icons/simple-icons](https://github.com/simple-icons/simple-icons) | 26,372 | 图标 | 品牌标识的简化处理：外部链接只写项目名与箭头，不搬运第三方 Logo。 |
| 37 | [google-labs-code/design.md](https://github.com/google-labs-code/design.md) | 30,060 | 设计规范 | 把设计决策写清楚：本文件与 README 记录颜色、间距、动效和边界，不靠口头约定。 |
| 38 | [motiondivision/motion](https://github.com/motiondivision/motion) | 36,840 | 动效 | 过渡曲线与时长：交互用 180–280ms，入场用 600–720ms，统一 `cubic-bezier(.22,1,.36,1)`。 |
| 39 | [greensock/GSAP](https://github.com/greensock/GSAP) | 32,440 | 动效 | 交错节奏（stagger）：筛选后的卡片、列表项以 20–30ms 错峰出现，而不是同时闪现。 |
| 40 | [Popmotion/popmotion](https://github.com/Popmotion/popmotion) | 20,172 | 动效 | 弹簧感用于选中反馈：勾选徽章与配方 chip 用轻微过冲曲线，其余保持平滑。 |
| 41 | [mojs/mojs](https://github.com/mojs/mojs) | 18,995 | 动效 | 动效只解释状态：新勾选、新连接、分数变化才动，静止内容不循环抢戏。 |
| 42 | [juliangarnier/anime](https://github.com/juliangarnier/anime) | 76,019 | 动效 | 数值与进度反馈：需求条、评分环在状态变化时平滑过渡，而不是瞬间跳变。 |
| 43 | [airbnb/lottie-web](https://github.com/airbnb/lottie-web) | 33,110 | 动效 | 不引入重型运行时：拒绝 Lottie / 视频背景，图形全部用轻量 SVG 与 CSS 完成。 |
| 44 | [animate-css/animate.css](https://github.com/animate-css/animate.css) | 83,139 | 动效 | 入场动画只播放一次：揭示后移除注意力，不让内容反复淡入淡出。 |
| 45 | [barbajs/barba](https://github.com/barbajs/barba) | 13,017 | 动效 | 不劫持页面切换：本站是单页锚点导航，保持浏览器原生前进后退与深链接。 |
| 46 | [darkroomengineering/lenis](https://github.com/darkroomengineering/lenis) | 17,877 | 动效 | 不接管滚动：尊重系统滚动与 `prefers-reduced-motion`，不使用平滑滚动脚本。 |
| 47 | [dequelabs/axe-core](https://github.com/dequelabs/axe-core) | 8,036 | 无障碍测试 | 自动化审计：t5 使用 axe-core 跑 WCAG 2.1 AA，当前 0 违规（33 项通过）。 |
| 48 | [w3c/aria-practices](https://github.com/w3c/aria-practices) | 1,376 | 无障碍规范 | Tabs、按钮、跳转链接、状态播报：`role=tablist/tab/tabpanel`、`aria-pressed`、`aria-live`。 |
| 49 | [w3c/wcag](https://github.com/w3c/wcag) | 1,547 | 无障碍规范 | AA 对比度、可见焦点、减少动效：正文与辅助文字全部通过 4.5:1，支持 `prefers-reduced-motion`。 |
| 50 | [GoogleChrome/lighthouse](https://github.com/GoogleChrome/lighthouse) | 31,387 | 性能与质量 | 性能预算意识：零外部字体 / 脚本 / 图片请求，全部本地资源，移动端更快出首屏。 |

## 落地结果

- **信息层级**：深色底 + 三级文字灰阶 + 白/彩色状态；主按钮只用白色，彩色留给 7 个机制家族。
- **组件**：侧栏场景卡片、顶部玻璃标签栏、家族筛选 pills、36 个机制方块、配方工作台、导出卡、GitHub 项目卡、全球灵感卡、验证图表。
- **动效**：卡片揭示 720ms、悬浮抬升 2–4px、勾选/配方 chip 弹簧 280–320ms、关系连线绘制 500ms、评分环与需求条 500–750ms；全部支持 `prefers-reduced-motion`。
- **可访问性**：语义化标题与按钮、`aria-pressed` / `aria-live`、Tabs 键盘左右键、跳转链接、可见焦点环、WCAG 2.1 AA 对比度。
- **去 AI 味**：删掉「第一性原理 7 问 / 20 个心智模型 / 100 倍放大」等模板化长文，改成短句、具体数字、可操作步骤与明确的「不知道 / 需要试玩」边界。
- **验证**：`trials/t1_app.mjs` 36/36 通过；`trials/t5_page.mjs` axe 0 违规、390px 无横向溢出、0 脚本错误、0 对外请求。
