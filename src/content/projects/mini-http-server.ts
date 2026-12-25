import type { Project } from "./types";

export const miniHttpServer: Project = {
  slug: "mini-http-server",
  title: "迷你 HTTP 服务器",
  year: "2025",
  order: 6,
  featured: false,
  status: "课程设计",
  tags: ["系统", "网络"],
  stack: ["C++17", "Linux", "epoll", "CMake"],
  role: "系统编程课程设计 · 独立开发",
  summary:
    "用 C++ 与 Linux 系统调用实现的静态文件服务器，练习 socket、epoll 与 HTTP 报文边界。",
  cover: "/images/projects/mini-http-server.svg",
  coverAlt:
    "迷你 HTTP 服务器封面示意图：深墨绿终端中有请求行、状态码与文件路径，右侧接出细线表示连接。",
  background:
    "这是一个系统编程课程设计：在 Linux 下用 C++17 实现一个能返回静态文件、支持 keep-alive 的 HTTP/1.1 服务器。目标不是替代生产服务器，而是亲手处理那些调用框架时被隐藏的问题——连接如何建立、数据什么时候读全、一次写不完怎么办。",
  choices: [
    {
      title: "epoll 事件驱动",
      detail:
        "每个连接都开线程的写法直观，但连接数一多就受线程调度和内存限制。使用 epoll 的边缘触发模式配合非阻塞 socket，可以在单线程里管理大量空闲连接，也迫使自己处理每处缓冲区状态。",
    },
    {
      title: "C++17 与 RAII",
      detail:
        "文件描述符、缓冲区和连接对象都具有清晰的生命周期。用 RAII 封装系统资源，在异常或连接关闭时自动释放，能减少手工 close 带来的遗漏。",
    },
    {
      title: "CMake 管理构建",
      detail:
        "把服务器核心逻辑、单元测试与命令行入口分成独立 target，可以在不启动监听的情况下测试请求解析和路径处理，构建也更容易复现。",
    },
  ],
  challenge:
    "一个 HTTP 请求不保证在一次 read 里到达：请求头可能被拆成多个 TCP 分段，正文也不一定完整。类似地，write 可能只写出一部分，直接丢弃返回值会悄悄截断响应。边缘触发的 epoll 还会提醒你：只要没有把缓冲区读到 EAGAIN，就可能再也收不到事件。路径安全也是难点，朴素的字符串拼接很容易被 ../ 绕过。",
  solution:
    "我为每个连接维护读取缓冲、解析阶段与待发送队列。读事件到来时循环读到 EAGAIN，再尝试从缓冲中解析完整请求；写事件只处理当前可写部分，直到队列清空。响应使用标准状态行与必要的头字段，并通过 sendfile 发送静态文件。路径先规范化，再与静态目录的 canonical path 比较前缀，拒绝逃逸请求；请求行长度、头字段数量和 URI 长度都设上限。",
  reflection:
    "写这个项目之后，再看 HTTP 就多了一层「字节怎样流过来」的视角。测试时最难的是复现半包与背压，后来我写了只发送半个请求头、再延迟发送剩余字节的小脚本。若继续做，我会为解析器补上模糊测试，并把日志与超时清理做得更完整。",
  code: {
    filename: "server.cpp",
    language: "cpp",
    code: `for (;;) {
  int count = epoll_wait(epoll_fd, events.data(), events.size(), -1);
  if (count < 0 && errno == EINTR) continue;
  for (int i = 0; i < count; ++i) {
    int fd = events[i].data.fd;
    if (fd == listen_fd) {
      while (int client = accept4(fd, nullptr, nullptr, SOCK_NONBLOCK | SOCK_CLOEXEC) >= 0) {
        addConnection(client);
      }
    } else {
      handleEvent(fd, events[i].events);
    }
  }
}`,
  },
  gallery: [
    {
      src: "/images/projects/mini-http-server-detail.svg",
      alt: "迷你 HTTP 服务器课程设计示意图：左侧列出连接状态与缓冲区，右侧展示一次 HTTP 请求和 304 响应的报文行。",
      caption: "状态机草图：连接在可读、解析、待写与关闭之间迁移。",
    },
  ],
  links: [
    { label: "代码仓库", url: "https://example.com/repos/mini-http-server" },
    { label: "在线演示", url: "https://example.com/demo/mini-http-server" },
  ],
};
