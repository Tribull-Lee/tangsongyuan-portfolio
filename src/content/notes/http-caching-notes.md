---
title: HTTP 缓存：从 Cache-Control 到条件请求
date: 2026-10-21
excerpt: 强缓存与协商缓存分别解决什么问题？用 ETag、304 和不同资源的缓存寿命，把浏览器为什么快说清楚。
tags:
  - HTTP
  - 网络
readingMinutes: 7
image: /images/notes/http-caching.svg
imageAlt: HTTP 缓存路径示意图：浏览器与共享缓存先检查新鲜度，过期后带 ETag 向源站发起条件请求。
---

浏览器看起来「记住」了一个页面，可能意味着它把内容存了起来，也可能意味着它只记住了内容的指纹。HTTP 缓存的核心问题正是这两个：这份响应还能直接用吗？如果不能，能否只问一句「有没有变」，而不用重传整个正文？

![HTTP 缓存路径示意：浏览器、共享缓存与源站之间，分别经过新鲜度判断与条件请求。](/images/notes/http-caching.svg)

## 新鲜度与验证是两件事

`Cache-Control` 决定响应可以被谁、存多久：

| 指令 | 大致含义 |
| --- | --- |
| `max-age=3600` | 从生成响应起，3600 秒内对浏览器是新鲜的 |
| `s-maxage=600` | 对共享缓存（如 CDN）使用 600 秒新鲜度 |
| `public` / `private` | 是否允许共享缓存保存；带用户信息的响应通常应是 `private` |
| `no-cache` | 不是不缓存，而是使用前必须先向源站验证 |
| `no-store` | 不应保存响应；适合敏感数据 |
| `immutable` | 在新鲜期内不必重新验证，常配带内容哈希的静态资源 |

新鲜期为 0 并不意味着缓存消失，只表示每次复用前都要验证。验证靠的是 `ETag`（或 `Last-Modified`）：浏览器发送 `If-None-Match`，源站发现内容没有变化，就返回没有正文的 `304 Not Modified`。

`stale-while-revalidate` 提供了另一种折中：先允许使用已经过期一会儿的响应，同时在后台发起验证。它适合可以短暂接受旧内容、但不想让用户等待的页面。具体是否生效还取决于缓存策略与实现，不能只因为响应头被原样返回就假定一定命中。

## 一个条件请求的过程

```ts
let cached: { etag: string; body: string } | null = null;

async function loadNotes() {
  const response = await fetch("/api/notes", {
    headers: cached ? { "If-None-Match": cached.etag } : {},
  });

  if (response.status === 304 && cached) {
    return JSON.parse(cached.body);
  }
  if (!response.ok) throw new Error("笔记加载失败");

  const body = await response.text();
  cached = { etag: response.headers.get("ETag") ?? "", body };
  return JSON.parse(body);
}
```

真实浏览器通常会自动完成强缓存与条件请求，无需手写这段逻辑。它仍然有助于理解为什么开发者工具里有一条 304 请求：网络并没有传输正文，但浏览器确实询问了源站。

## 给不同资源不同的寿命

构建产生的文件名通常包含内容哈希，例如 `index-a7f92c.js`。内容一变，文件名就变，因此可以让这些静态资源长期缓存：

```text
Cache-Control: public, max-age=31536000, immutable
```

反过来，`index.html` 通常是带哈希文件名的入口，不应缓存太久，否则用户可能长期拿到旧 HTML，继续请求已经不存在的旧资源。实际策略往往是「入口短缓存或每次验证，资源长缓存」。

带 `Vary: Accept-Encoding` 的响应提醒缓存：压缩与未压缩版本不同。若根据 Cookie、语言或设备返回不同内容，还需要相应的 `Vary` 或 `private` 策略。缓存键没有考虑的维度，都会变成串内容的风险。

## 什么时候不该缓存

支付结果、一次性验证码、带个人隐私的接口响应不应被共享缓存保存。写操作（如 `POST`）通常不会自动进入缓存，但这不代表可以忽略重放和幂等性设计。对本站的联系表单，默认约定是提交后由服务端处理，不在浏览器端缓存成功结果。

验证缓存是否按预期工作，应该看响应头和真实网络条件：在开发者工具中禁用缓存只能代表一种情况，另外还需要检查带查询参数、刷新页面以及通过 CDN 访问时的行为。最后，用一张表记录每种资源的缓存键、寿命与失效方式，比记住某个「万能」响应头更有用。
