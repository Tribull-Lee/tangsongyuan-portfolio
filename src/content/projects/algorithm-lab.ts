import type { Project } from "./types";

export const algorithmLab: Project = {
  slug: "algorithm-lab",
  title: "算法可视化实验室",
  year: "2025",
  order: 5,
  featured: false,
  status: "开源",
  tags: ["前端", "算法"],
  stack: ["React", "TypeScript", "SVG", "Vitest"],
  role: "自主项目 · 前端 / 可视化",
  summary:
    "用可交互的动画演示排序、寻路与数据结构操作，把算法的中间状态变成看得见的过程。",
  cover: "/images/projects/algorithm-lab.svg",
  coverAlt:
    "算法可视化实验室封面示意图：暖灰纸面上排列着高低不同的墨绿色柱形，下方标注比较与交换步骤。",
  background:
    "看代码或背复杂度，很容易记住结论却不理解过程。我做了这个纯前端的小实验：选择一种算法，调整数据规模与速度，逐步观察比较、交换和访问了哪些元素。它既用于自己复习，也用于给同学讲解为什么某一步是必要的。",
  choices: [
    {
      title: "生成器函数描述步骤",
      detail:
        "算法本身写成 generator，每次 yield 一个不可变的状态快照。播放器只消费步骤，不关心排序还是寻路；这样算法函数可以脱离界面单独测试。",
    },
    {
      title: "SVG 绘制图形",
      detail:
        "柱形、节点和连线数量可控，SVG 足以胜任，同时保留文字与焦点语义。D3 只在早期用于比例尺与路径计算，最终界面仍由 React 声明式地渲染。",
    },
    {
      title: "Vitest 验证步骤序列",
      detail:
        "可视化最容易出现的 bug 是「看起来正确」。固定输入下断言比较、交换次数与最终序列，可以在改动播放器或动画时及时发现算法输出被破坏。",
    },
  ],
  challenge:
    "把算法状态直接写进 React 组件，会让「下一步长什么样」和控制播放的逻辑纠缠在一起；一旦要支持暂停、回退和调速，状态很难推理。交互和动画还多了一层可访问性要求：有些用户会开启减少动画，或者只想看结果，他们不应该被迫等待一段无法操作的动画。",
  solution:
    "我让算法只负责生成步骤序列，播放器只负责维护当前步骤下标，图形只负责渲染快照。播放、暂停、单步与回退都是对下标操作，动画只是相邻快照之间的过渡。开启 prefers-reduced-motion 后默认直接显示结果，并提供逐步模式；键盘可以控制播放与前后步进，节点变化用带 aria-live 的文字摘要同步播报。",
  reflection:
    "写完之后，我对「算法正确」和「算法体验正确」有了不同的感受。前者靠测试，后者靠真实地慢下来观察每一步。接下来想补上复杂度随输入规模变化的实验，而不是再增加更多视觉特效。",
  code: {
    filename: "bubble-sort.ts",
    language: "ts",
    code: `export type Step = {
  type: "compare" | "swap";
  indices: [number, number];
};

export function* bubbleSort(values: readonly number[]): Generator<Step, number[]> {
  const a = [...values];
  for (let end = a.length - 1; end > 0; end -= 1) {
    for (let j = 0; j < end; j += 1) {
      yield { type: "compare", indices: [j, j + 1] };
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        yield { type: "swap", indices: [j, j + 1] };
      }
    }
  }
  return a;
}`,
  },
  gallery: [
    {
      src: "/images/projects/algorithm-lab-detail.svg",
      alt: "算法可视化实验室界面示意图：顶部是播放控制条，中间为柱形比较动画，底部列出当前比较与交换的步骤摘要。",
      caption: "播放器原型：控制条、柱形比较与文字步骤摘要同步。",
    },
  ],
  links: [
    { label: "代码仓库", url: "https://example.com/repos/algorithm-lab" },
    { label: "在线演示", url: "https://example.com/demo/algorithm-lab" },
  ],
};
