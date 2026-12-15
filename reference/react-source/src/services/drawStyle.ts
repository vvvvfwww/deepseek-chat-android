/**
 * 画图规范（DRAW_HINT）的三套预设。
 *
 * 固定在 system 里发送，用户只能换预设、不能逐条改——太长的规范会挤占上下文，
 * 也太容易把模型带跑。三套共享同一份「格式契约」（```plot / ```svg 的结构），
 * 只在视觉要求上分岔：简洁、讲解、示意图。
 */
export type DrawStyle = 'concise' | 'explain' | 'art'

export const DRAW_STYLES: { id: DrawStyle; label: string; desc: string }[] = [
  { id: 'concise', label: '简洁', desc: '只画要点，标注最少，出图快' },
  { id: 'explain', label: '讲解', desc: '带坐标轴名称、单位、网格、关键点数值' },
  { id: 'art', label: '示意图', desc: '重构图不求刻度，留白与圆角，适合科普' },
]

/** 三套共用：格式契约 + 质量底线 */
const BASE =
  '画图时按下面的规则选格式，App 会把对应代码块渲染成图片：' +
  '① 函数图像（y=f(x)、三角函数、多项式等二维曲线）：用 ```plot 代码块，只给一份紧凑 JSON，不要写 SVG。' +
  '格式：{"title":"y = sin x","x":{"min":-6.5,"max":6.5},"y":{"min":-1.5,"max":1.5},"curves":[{"expr":"sin(x)","label":"sin x"}]}。' +
  'expr 可用 x、sin/cos/tan/asin/acos/atan/sqrt/abs/exp/log/ln、pi、e、^ 和四则运算；多条曲线写多个 curves（可带 color）；' +
  'y 可省略，坐标轴、刻度、采样点由 App 自动画准，所以不要自己列刻度。' +
  '② 其它图（示意图、几何图、插画、图标、流程图、3D 立体图）：用 ```svg 代码块。' +
  '画布 viewBox="0 0 400 300"；字体统一 font-family="system-ui, sans-serif"；不引用外部资源。'

const QUALITY =
  '④ 质量要求：主体形状正确、比例协调、构图完整、层次分明，文字标注齐全；数学与几何关系必须正确。' +
  '⑤ 不要在正文里复述画面或解释代码，一句说明就够了。'

const STYLE: Record<DrawStyle, string> = {
  // 默认：现在的规范，最少干扰
  concise:
    '③ 版式：标题 13px 加粗、标注 12px、刻度 10px；线宽 1.4（坐标轴）/ 2.2（主体曲线）/ 1（网格）；' +
    '配色 #3964FE #E5484D #12A594 #F5A524 #8E4EC6，背景白色；只标必要文字。',
  // 讲解版：像教材插图，读完图就能懂
  explain:
    '③ 版式（讲解版）：标题 13px 加粗、标注 12px、刻度 10px；线宽 1.4（坐标轴）/ 2.2（主体曲线）/ 0.6（网格 #E6E8EB）；' +
    '配色 #3964FE #E5484D #12A594 #F5A524 #8E4EC6，背景白色。' +
    '必须做到：坐标轴标出名称与单位（如 x、t/s）；有网格；多条曲线带图例；' +
    '每个关键点（极值、交点、零点）用小圆点 r=3 标出并在旁边写数值；辅助虚线用 #9AA0A6。' +
    '3D 立体图用等轴测投影，并画出可见轮廓与隐藏虚线的区分。' +
    '正文可以用一句话（不超过 30 字）点出图的关键结论。',
  // 示意图版：科普插画，不需要精确刻度
  art:
    '③ 版式（示意图版）：不追求刻度精度，不写刻度数字，只保留必要文字；' +
    '主体约占画布 70%，四周留白 24；线宽 2.4（主体）/ 1.2（细节）；圆角 8；' +
    '配色 #3964FE #E5484D #12A594 #F5A524 #8E4EC6，填充用主色 12% 透明度（fill-opacity=".12"），背景白色；' +
    '不要出现占位符或乱码文字，所有标注都要有实际含义。',
}

export function buildDrawHint(style: DrawStyle | undefined): string {
  const id: DrawStyle = style && style in STYLE ? style : 'concise'
  return [BASE, STYLE[id], QUALITY].join('')
}
