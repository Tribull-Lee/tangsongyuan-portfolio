---
title: React 性能笔记：先定位，再优化重渲染
date: 2026-12-06
excerpt: 重渲染不等于 DOM 更新。与其给每个函数包一层 memo，不如先找到真正昂贵的提交，再决定把状态放低还是做记忆化。
tags:
  - React
  - 性能
readingMinutes: 6
image: /images/notes/react-rerender.svg
imageAlt: React 更新流程示意图：状态变化触发重渲染、差异比较和 DOM 提交三个阶段。
---

React 页面变慢时，最容易听到的建议是「加个 `memo`」或「把函数包进 `useCallback`」。这些工具当然有用，但它们并不理解你的组件，只是在比较依赖是否变化。真正应该先回答的问题是：哪一次渲染变贵了，它为什么会发生？

## 重渲染不等于 DOM 更新

组件函数再次执行，只说明 React 重新计算了这棵子树的描述。React 会把新结果与上一次结果比较，只把真正变化的属性写入 DOM。因此「渲染次数多」与「页面慢」有关，却不能直接画等号：一次携带大量计算或创建很多节点的渲染，可能比十次几乎无事的渲染更值得处理。

![React 更新流程示意：状态变化后先重渲染，再比较差异，最后才提交到 DOM。](/images/notes/react-rerender.svg)

React DevTools 的 Profiler 可以录下一次交互，查看哪些组件提交、为什么提交以及各自耗时。先找到最宽、最贵的那一列，再去读对应代码；不要从依赖数组的警告开始盲目修改。

> 先问变化从哪里来，再问如何避免变化。

## 先移动状态，再考虑记忆化

不少「多余渲染」来自状态放得太高。搜索输入框每敲一个字，如果它把草稿保存在整个商品列表页，列表也要跟着重算。把草稿收进输入框自己，只在提交或停止输入后再把查询词交给列表，往往比加缓存更直接。

```tsx
function SearchField({ onSearch }: { onSearch: (keyword: string) => void }) {
  const [draft, setDraft] = useState("");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(draft.trim());
      }}
    >
      <input
        aria-label="搜索商品"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
      />
      <button type="submit">搜索</button>
    </form>
  );
}
```

如果只是希望输入保持流畅，也可以先保留受控输入，再用 `useDeferredValue` 延后昂贵的列表更新。它不会消除计算，但能让紧急的用户输入先被处理，这是比「全部包 memo」更接近体验本身的做法。

## 只优化测量出来很贵的地方

当一次计算确实很重、输入也很稳定时，才考虑 `useMemo`。例如在数千条记录中做组合过滤，可以记忆过滤结果；依赖仍是每次渲染都新建的对象或数组时，`memo` 与 `useCallback` 不会生效，只会增加阅读成本。

```tsx
const visibleRows = useMemo(
  () => rows.filter((row) => matchesFilters(row, filters)),
  [rows, filters],
);
```

`React.memo` 做的是属性比较，不是「这个组件永远不会渲染」。组件内部的 state、context 变化仍会触发更新。把一个大列表拆成行组件并传入稳定标识是一个有效起点，但真正解决问题的地方，常常是让每一行不再依赖会频繁变化的整体对象。

## 列表的 key 是身份，不是序号

在可排序、可筛选或可插入的列表里使用数组下标当 key，会让同一行在不同数据下被 React 认成同一个节点。轻则输入框内容串到另一行，重则浏览器重新创建整段 DOM。稳定的 `id` 才是列表项的身份；没有稳定身份时，应重新审视数据来源。

## 一份检查顺序

| 顺序 | 要检查的事 | 更有用的证据 |
| --- | --- | --- |
| 1 | 是否真的卡顿 | Profiler 中一次真实交互的耗时 |
| 2 | 哪些组件提交了 | Profiler 的 Highlights 与原因 |
| 3 | 能否把状态放低 | 更小的状态所有者与更少的依赖 |
| 4 | 计算是否昂贵 | 对过滤、排序或分组做计时 |
| 5 | 是否需要 memo | 稳定 key、稳定的 props 与可复现的前后对比 |

性能优化不是给每个函数加包装，而是让数据变化的影响范围尽量小。先读清楚渲染路径，再写那一行代码；通常改完还会删掉几处先前的「优化」。
