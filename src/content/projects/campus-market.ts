import type { Project } from "./types";

export const campusMarket: Project = {
  slug: "campus-market",
  title: "校园二手交易平台",
  year: "2026",
  order: 2,
  featured: true,
  status: "课程设计",
  tags: ["全栈", "Web 应用"],
  stack: ["React", "TypeScript", "Spring Boot", "MySQL", "Redis"],
  role: "课程设计 · 全栈开发",
  summary:
    "面向校内闲置流转的全栈课程设计，覆盖发布、检索、收藏与站内留言。",
  cover: "/images/projects/campus-market.svg",
  coverAlt:
    "校园二手交易平台封面示意图：暖灰底上排列着墨绿色商品卡片、搜索栏与交易状态标签。",
  background:
    "学期末的教材、宿舍里的数码配件和低频使用的生活用品，常常只在一栋楼里流转。课程设计希望把它们集中到一个校内信息平台：卖家可以发布商品，买家可以按分类和关键词检索，并通过站内留言确认交易。项目覆盖从需求拆解、数据建模到前后端联调与测试的完整流程。",
  choices: [
    {
      title: "React + TypeScript",
      detail:
        "商品发布表单、状态切换和分页列表的交互较多。组件化让页面可以按职责拆分，TypeScript 则把接口字段和交易状态约束在类型层，减少联调时的猜测。",
    },
    {
      title: "Spring Boot + MySQL",
      detail:
        "课程周期只有一学期，单体分层比拆成多个服务更容易完成和部署。MySQL 负责商品、用户、收藏与消息；事务用于保证预订时状态更新的一致性。",
    },
    {
      title: "Redis 缓存热点列表",
      detail:
        "首页分类与热门商品列表读多写少，使用 Redis 缓存短时常驻的查询结果，并在商品变更后主动失效。它也是一次关于缓存一致性边界的练习。",
    },
  ],
  challenge:
    "最棘手的是同一件商品被多个买家同时预订。页面上的按钮可以禁用，但这只能改善体验，不能保证一致。如果两个请求都先读到「在售」再写入「已预订」，数据库就会产生互相覆盖的结果。此外，关键词与分类组合查询在数据量增大后也出现了明显的慢查询。",
  solution:
    "我把商品状态收敛为明确的状态机：在售 → 已预订 → 已完成，在售状态也可以直接下架。预订使用带状态与版本条件的单条 UPDATE，由数据库的受影响行数判断是否抢到；失败时返回 409，让前端刷新商品状态。查询侧为分类、状态与创建时间建立组合索引，并用分页避免一次性返回全部数据。图片只接受白名单格式与大小，上传后重新生成压缩版本。",
  reflection:
    "这次项目让我第一次认真区分「页面看起来正确」和「数据在并发下仍然正确」。如果重做，我会更早写下接口契约和状态迁移测试，并把「缓存失效失败后怎么办」纳入方案，而不是只在成功路径里考虑它。",
  code: {
    filename: "ItemMapper.java",
    language: "java",
    code: `@Transactional
public void reserve(Long itemId, Long buyerId) {
    int updated = itemMapper.reserve(itemId, buyerId);
    if (updated == 0) {
        throw new ConflictException("商品已被预订或已下架");
    }
}

// SQL: UPDATE item
// SET status = 'RESERVED', buyer_id = ?, version = version + 1
// WHERE id = ? AND status = 'ON_SALE' AND version = ?`,
  },
  gallery: [
    {
      src: "/images/projects/campus-market-detail.svg",
      alt: "校园二手交易平台列表页示意图：左侧为分类筛选，中间是商品卡片和价格，右侧显示在售与已预订状态。",
      caption: "列表页原型：筛选、价格与交易状态被放在同一张卡片里。",
    },
  ],
  links: [
    { label: "代码仓库", url: "https://example.com/repos/campus-market" },
    { label: "在线演示", url: "https://example.com/demo/campus-market" },
  ],
};
