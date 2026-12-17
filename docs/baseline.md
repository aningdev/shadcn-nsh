# 交互基线

所有组件、所有主题都遵守的最底层交互规范。主题决定看起来怎样（颜色、圆角、材质、具体时长与尺寸），基线决定每个组件必须表达什么、什么时候表达、彼此是什么关系；换任何一套主题，这里的每一条都仍然成立。值的来源依次是 NSH 指南、[Tone UI](https://tonenote.chendahuang.com/zh/system) 设计系统、平台 HIG（只作为主题值）。

三篇文档各管一层：本文说**组件必须做到什么**，[`component-authoring.md`](component-authoring.md) 说**用本库的辅助怎么写出来**，[`theme.md`](theme.md) 说**值从哪来**。新组件按本文写，审查按本文验；现有组件的差距在 #1107 跟踪。

## 原则

- **内容是主角。** 状态反馈克制，同一时刻只有一个视觉焦点；用留白与层次分组，不靠多加边框。
- **一个状态一种画法。** 同一状态在所有组件里经同一个共享辅助、同一个主题角色画出，组件不各写一套。
- **画出来就要上报。** 每个画出的状态同时出现在无障碍状态里（写法见[外观与覆盖](component-authoring.md#外观与覆盖)）。
- **键盘、读屏、触控与指针同样完整。** 只有指针能走通的交互不算做完。
- **主题给值，基线给关系。** 基线只规定次序与比例（退出比进入快、键盘高亮不带动画），具体数值归主题。
- **设备与偏好只在读取它的那一层决定。** 组件不自带平台分支；平台差异是主题值或 `nsh/base` 的行为。

验收：[baseline-principles.test.tsx](../apps/gallery/tests/baseline-principles.test.tsx)（同一操作可由指针、键盘与触控完成）、[field-state.test.tsx](../apps/gallery/tests/field-state.test.tsx)、[a11y-semantics.test.tsx](../apps/gallery/tests/a11y-semantics.test.tsx)（invalid / busy 上报）、[ui-rules.test.ts](../scripts/lint/ui-rules.test.ts)（状态画法）。

## 状态与优先级

交互组件有八个状态。两个状态同时成立时，优先级高的决定底色、边与墨色；优先级低的只保留不冲突的标记（如选中的勾）。

| 优先级 | 状态     | 规则                                                                                                                                                                                                                                                                                                                                          |
| ------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1      | 禁用     | 整体淡出，只用一种写法，并且可以被应用的 `disabled:` class 覆盖；不响应悬停与按下；不显示报错的边                                                                                                                                                                                                                                             |
| 2      | 加载     | 锁定宽度，内容换成指示器而不改尺寸；不接受再次触发；上报 `busy`                                                                                                                                                                                                                                                                               |
| 3      | 报错     | 危险色的边加 `FieldError` 文案，并上报 `invalid`；失焦或提交后才出现，输入时不出现                                                                                                                                                                                                                                                            |
| 4      | 按下     | 按 NSH 指南的按压值下沉或缩放；松开比按下慢                                                                                                                                                                                                                                                                                                   |
| 5      | 键盘焦点 | 只在键盘操作时出现（`focus-visible:`），指针按下不出现；与选中同时成立时两者都要看得见。颜色按组件定，不随主题换：控件一律 `ring`；字段（正在输入，指针点进也出现）一律 `primary-ink`，与 caret 同色，报错时 `destructive`。一组键盘逐项走的行（列表、listbox）环画在键盘所在的那一行，不画在整组外框；指针按下把键盘位置移到按下的行，但不画 |
| 6      | 选中     | 列表：默认是主题的中性灰，比高亮重一档，靠 check 区分；彩色选中由应用设置；行不描边，不加粗                                                                                                                                                                                                                                                   |
| 7      | 悬停     | 只在有悬停能力的指针设备上出现，触屏点过后不留悬停态                                                                                                                                                                                                                                                                                          |
| 8      | 静息     | 默认外观                                                                                                                                                                                                                                                                                                                                      |

报错只画红边、不上报 `invalid` 视为没做完。必填没有对应的无障碍状态，只能靠可见标签说明，不用 `accessibilityLabel` 后缀冒充。

验收：[state-priority.test.tsx](../apps/gallery/tests/state-priority.test.tsx)、[state-class.test.tsx](../apps/gallery/tests/state-class.test.tsx)、[state-matrix.test.tsx](../apps/gallery/tests/state-matrix.test.tsx)、[look-state.test.tsx](../apps/gallery/tests/look-state.test.tsx)。

## 同族齐整

- **字段类控件**（`Input`、`Select`、`Combobox`、`NumberInput`、`OtpInput`、`DatePicker` 的触发件……）：同一个 `size` 下高度、圆角、底色、边与阴影逐像素一致。高度只从 `fieldSize` / `controlHeight` 读，不写死。
- **操作按钮**：`Button`、`IconButton` 与弹层触发件同一个 `variant` 共用同一份底色、边与圆角；同一个 `size` 的字段与按钮等高。

验收：[field-look.test.tsx](../apps/gallery/tests/field-look.test.tsx)、[fields-class.test.tsx](../apps/gallery/tests/fields-class.test.tsx)、[button-class.test.tsx](../apps/gallery/tests/button-class.test.tsx)。

## 指针、焦点与触控

- 可点区域至少 44×44：图形本身不放大，用透明的点击区扩出去。
- 光标说明能做什么：可点、可编辑文字、可拖、不可用，各用对应的光标。
- 弹层里的滚动不带动底下的页面。

验收：[baseline-pointer.test.tsx](../apps/gallery/tests/baseline-pointer.test.tsx)（44×44 命中区、弹层内滚动、可拖与禁用控件）。光标由平台样式提供，headless 的 `viewStyle` 不暴露 `cursor` 字段。

## 硬件键盘与输入法

- 输入法正在选字时，Return 不提交、不执行。
- Esc 一次只关最上面一层。
- ↑↓ 移动列表高亮时不带动画；↵ 执行高亮项。
- 模态层打开时锁住焦点，关闭后把焦点还给打开它的触发件。
- 弹层与复合控件的键位归 `nsh/base`；本库自建的控件照这几条补齐（见[键盘](component-authoring.md#键盘)）。

验收：[baseline-forms.test.tsx](../apps/gallery/tests/baseline-forms.test.tsx)（Return 提交与输入法组字）、[baseline-layers.test.tsx](../apps/gallery/tests/baseline-layers.test.tsx)（Esc 逐层关闭、模态焦点陷阱）、[dialog-focus-return.test.tsx](../apps/gallery/tests/dialog-focus-return.test.tsx)（关闭归还焦点）。

## 软件键盘

- **贴底的面让开键盘。** toast、对话框卡片与任何贴底浮层在键盘弹起时整体上移，不被遮住。
- **拖拽收键盘。** 对话框与表单里的滚动内容拖动时收起键盘；会话列表跟手收起、拖回时键盘回来；页面级列表不收。
- **键盘外观跟随明暗。** 本库不猜 `keyboardType` / `returnKeyType`，也不在输入时改写值、不拦按键；固定用途的字段（查找、搜索）例外。**应用负责**：输入类型的 `keyboardType`、`returnKeyType`、`autoCapitalize`、`autoCorrect` 由应用按用途设置。
- **标识符与搜索没有自动大写。** 邮箱、用户名、URL、代码、搜索一律 `autoCapitalize="none"`；邮箱、URL、代码再 `autoCorrect={false}`。自动填充用 `autoComplete` 说明字段是什么（`email` / `username` / `tel` / `url` / `one-time-code` / `current-password`），不用 `off` 挡掉正当的自动填充。`apps/website/demos/input.tsx` 的「Autofill and the Return chain」卡是示范。
- **Return 走一条链。** 一串字段用 `returnKeyType="next"` 并把焦点交给下一个；最后一个用 `done`（收键盘）或 `submit`（提交且留着键盘）。没有隐式提交，也不监听全局回车：Enter 提交只挂在最后一个字段上。

验收：[baseline-forms.test.tsx](../apps/gallery/tests/baseline-forms.test.tsx)（贴底 Toast / Dialog 随键盘上移、拖拽收键盘）。输入类型的键盘属性由应用设置，见上文。

## 层级与弹层

- 用够用的最轻一层：就地调整用 popover（不打断），要保留上下文用 sheet，要用户做决定用 dialog（锁焦点），长时间专注编辑才用全屏。
- 叠放次序只有一份：文档 < 吸顶 < 顶栏 < 底栏 < 模态 < popover / 菜单 < toast < tooltip。从对话框里打开的菜单压在对话框上面。
- toast 不抢焦点。

验收：[baseline-layers.test.tsx](../apps/gallery/tests/baseline-layers.test.tsx)。

## 加载与反馈

- **按时长分级。** 150 ms 以内先乐观更新，失败再回滚；150 ms 到 3 s 用锁宽的忙碌态；首次加载用与真实内容等高的骨架；超过 3 s 给出百分比、当前步骤和取消。
- **按范围选位置。** 字段的错误就地显示，改好前一直在；整页的状态用页顶横幅，常驻、可以关；操作结果用 toast，几秒后消失，可以带撤销。
- **按紧急程度播报。** 常规结果用 polite，只有阻断性错误才用 alert。
- **会自己消失的东西等读屏用户。** 读屏在场时不倒数，等用户关；应用在后台时计时器不走。
- **应用负责**：150 ms 内的乐观更新与失败回滚、超过 3 s 的取消调度、页面级错误横幅与业务结果的内容。

验收：[baseline-feedback.test.tsx](../apps/gallery/tests/baseline-feedback.test.tsx)（骨架与内容盒等高、Progress 步骤）、[button-pending.test.tsx](../apps/gallery/tests/button-pending.test.tsx)、[a11y-semantics.test.tsx](../apps/gallery/tests/a11y-semantics.test.tsx)。

## 危险操作

分三级，后果越重，确认越重：

1. **可撤销的**：直接执行，并给出撤销。
2. **单项删除**：弹确认框（`AlertDialog`）。按钮用标题里的动词，默认焦点放在取消上。
3. **全局销毁**：要求输入完整名称，或滑动确认。

验收：[baseline-danger.test.tsx](../apps/gallery/tests/baseline-danger.test.tsx)（AlertDialog 默认焦点与 `alertdialog`、带 action 的 Toast 撤销）。**应用负责**：全局销毁要求输入完整名称或滑动确认。

## 动效与系统偏好

- 退出比进入快，键盘高亮不带动画；同级切换只淡入淡出，层级下钻和返回带一点位移；高频筛选不做动画。
- 减弱动效时所有过渡瞬时、不位移、不用弹簧，只保留透明度的瞬时变化；循环动画静止。
- 进退场与位移只动 opacity/transform，不写 `transition-all`、字面量时长或缓动，弹簧只用于甩动与拖拽；例外是 `box-shadow` 作为高度（elevation）随状态过渡、droplet 入场的 `fromBlur`，以及平台主题 `indicatorGlide` 与 `nsh` 折叠高度 `reveal` 的弹簧，代码以 `// motion:` 注明；完整规则见 [`theme.md`](theme.md#材质-动效协同与交互反馈) 与 [`component-authoring.md`](component-authoring.md#动效)。
- 减弱透明度时材质改为实色；增强对比度时边与焦点环加粗加强。

验收：[motion.test.tsx](../apps/gallery/tests/motion.test.tsx)、[motion-overlay.test.tsx](../apps/gallery/tests/motion-overlay.test.tsx)、[input-motion.test.tsx](../apps/gallery/tests/input-motion.test.tsx)、[ui-rules.test.ts](../scripts/lint/ui-rules.test.ts)（动效写法）。

## 文字

- **容器随字长。** 字号与行高跟用户的文字倍率放大；能长的容器不封顶，只有长不了的固定盒（条、胶囊、`kbd`）封顶，且盒高与文字封在同一倍率。
- **截断是最后一招。** 只在完整文字另有出处时截断：单行身份文字尾部省略并允许收窄，路径与文件名中间省略；正文、标题、描述换行，列表行至多两行。
- **内容可选，chrome 不可选。** 标题、描述、正文、单元格、代码可以选；按钮、图标、头像、时间戳、行号等 chrome 不可选。与拖拽、长按手势冲突时手势赢。

写法见[文字大小与截断](component-authoring.md#文字大小与截断)与[文字选择](component-authoring.md#文字选择)。

验收：[baseline-text.test.tsx](../apps/gallery/tests/baseline-text.test.tsx)（fontScale 容器随文字增长、窄宽度长词截断）、[font-scale.test.tsx](../apps/gallery/tests/font-scale.test.tsx)、[text-selection.test.tsx](../apps/gallery/tests/text-selection.test.tsx)（内容可选、chrome 不可选）；Input / Select / Tabs 的字长由另一批修，见 [font-scale-controls.test.tsx](../apps/gallery/tests/font-scale-controls.test.tsx)。

## 环境

- **安全区四面都要让。** 贴哪条边就让哪条边，包括横屏的左右两侧。
- **状态栏随底面。** 盖住窗口的深色面把状态栏换成浅色字；全屏看图时隐藏。
- **方向随阅读方向镜像。** 布局只用起止（start / end），带方向的图形跟着翻转；代码、diff、终端、OTP、行号这些“数字即内容”的块固定 LTR。
- **折叠与挖孔只在铺满时让。** 铺满窗口的画布让开折叠缝与挖孔；不铺满的浮层不让。
- **语言偏好给默认值。** 周首与 12/24 小时跟随系统的语言偏好，显式 prop 仍能覆盖；时区、度量与温度单位只在组件显示它时读，不猜。

写法见[设备与环境](component-authoring.md#设备与环境)。

验收：[rtl.test.tsx](../apps/gallery/tests/rtl.test.tsx)、[rtl.test.ts](../scripts/lint/rtl.test.ts)、[date-locale.test.tsx](../apps/gallery/tests/date-locale.test.tsx)（语言偏好）。

## 数字

- 展示的负数用真正的减号 `−`（U+2212），空值显示 `—`，会变化的数字用等宽数字。可编辑的数字框（NumberInput）保留键盘输入的 `-`：`nsh/base` 把输入的 `−` 规范化为 `-`，框里显示的就是用户敲的字。
- 万/亿与 K/M 跟着语言切换；格式化归应用，组件只负责不把数字截断、不让它撑破布局。
- 12/24 小时由 `hourCycle` 决定，12 小时制必须带 AM/PM；千分位与日期的本地化格式归应用。

验收：[baseline-numbers.test.tsx](../apps/gallery/tests/baseline-numbers.test.tsx)。**应用负责**：万/亿、K/M、千分位、紧凑写法与日期的本地化格式由应用提供；组件原样呈现、不截断、不撑破布局。

## 文案写法

组件自己说的话从哪来见[文案](component-authoring.md#文案)；这里管字怎么写，演示与文档页的示例同样遵守：

- **句子式大写，菜单元件例外。** 句子式大写（sentence case）是默认写法，按钮、标签、占位符、标题都如此；菜单项照 macOS 用标题大写（Title Case），平台既有的词（`Zoom`、`Maximize`）照平台写。
- **标点按角色定。** 按钮、占位符、标题、导航、提示气泡、空状态标题、单行 toast 结尾不加句号；进行中的动作与还要再开一层输入的控件（选择、更多输入、面板）用 `…`；只有真问题才用 `?`；不用 `!`，句中不用 `;`。
- **按钮先动词后名词。** 上下文已经说清对象时只留动词，不复述标题里的名词；`Done`、`Close`、`Cancel` 照约定写。
- **提示说发生了什么。** 通知与 toast 写实际发生的事，不写 `successfully` 这类副词，不加 `Please`；正文不复述标题；只给一个动作，不给 `OK` / `Got it`。
- **空状态说这里没有什么。** 标题说清缺什么，正文一到两句说为什么、下一步做什么。
- **确认框复用标题的动词。** 标题写成「动词 + 名词」或一个真问题，按钮用标题里的动词（标题 `Delete account`，按钮 `Delete`），取消永远是 `Cancel`。
- **错误先说问题再说怎么办。** 一句话说完，不道歉、不怪用户，不写没主语的 `It`；一个字段只挂一条错误；引用户输入时原样引。
- **提示气泡只有一行。** 不写句末标点，不放链接与按钮。
- **一个动作一个词。** `Create` / `Add` / `Delete` / `Remove` / `Copy` / `Select` 各管各的；中文用「你」不用「您」，「账号」「登录」「退出登录」「时区」「其他」；`Create account` 不写成 Register / Sign up；平台既有的词（macOS 的 `Trash`）照平台写。
- **日期与数字只给词，不给格式。** 月份给两个键：全名（`January`）与日期里的短名（`Sep`），月视图用短名；星期给两个键：表头两字母（`Su`）与读屏用的全名（`Sunday`）。12/24 小时由 `hourCycle` 决定，12 小时制必须带 AM/PM；没有复数（写 `Matches: %{count}`）；千分位与日期的本地化格式归应用；运行时不保证有 `Intl`，所以月份、星期与其它名字都必须是 `ui.yml` 的键。
- **无障碍标签是可执行的动作或名字。** 用句子式大写写动作（`Close the find bar`），不用符号（`✓`），也不写「这是什么」（`Image`、`Sheet`）；播报可以把标题与正文用句号连起来，可见文字不必；`%{name}` 原样插入，不改大小写。

`en` 的这些写法由 `check:ui` 读 `ui.yml` 判定：`!`、句中的 `;`、标签或标题结尾的句号、`successfully` / `Please` / `OK` / `Got it`。

验收：[ui.ts](../scripts/lint/ui.ts)（`bun run check:ui`）、[markdown.test.ts](../scripts/lint/markdown.test.ts)。
