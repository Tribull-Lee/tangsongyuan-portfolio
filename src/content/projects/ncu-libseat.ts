import type { Project } from "./types";

export const ncuLibSeat: Project = {
  slug: "ncu-libseat",
  title: "南昌大学图书馆抢座系统",
  titleLines: ["南昌大学", "图书馆抢座系统"],
  year: "2026",
  order: 0,
  featured: true,
  status: "开源",
  tags: ["桌面工具", "自动化"],
  stack: [
    "Python",
    "JavaScript",
    "WebSocket",
    "Windows UI Automation",
    "OCR",
    "PyInstaller",
  ],
  role: "个人项目 · 独立开发",
  summary:
    "面向南昌大学图书馆预约系统的本地 Windows 桌面工具：按优先级尝试最多 10 个座位，在官方 17:00 次日预约窗口提交，并支持自动刷新微信登录态。",
  cover: "/images/projects/ncu-libseat.png",
  coverAlt:
    "南昌大学图书馆抢座系统项目封面：左侧是项目名称与预约功能关键词，右侧是 LibSeat 主界面真实截图，账号姓名与日志中的身份信息已打码。",
  background:
    "每天 17:00，南昌大学图书馆开放次日座位预约，热门楼层和座位很快就会被选完。NCU LibSeat 把这段重复操作收进一个只在 Windows 本机运行的桌面工具：登录后在本机网页选择场馆和最多 10 个优先座位，到点按顺序尝试官方预约，并在成功后用只读接口复核。它只面向本人账号的正常预约，不识别验证码、不绕过风控，也不代抢。",
  choices: [
    {
      title: "Python 标准库 + 本机 Web 界面",
      detail:
        "server.py 用 ThreadingHTTPServer 提供本机 API、托管 web/ 下的原生 HTML、CSS 和 JavaScript 页面，默认只监听 127.0.0.1。既可以用 py -I server.py 直接运行，也可以用 PyInstaller 打包成 Windows exe，不需要部署服务器。",
    },
    {
      title: "把 40006 当作流程的一部分",
      detail:
        "明日预约调用 prereserve.save，遇到 40006 时先进入官方 WebSocket 排队，放行后重试同一个候选座位，而不是立刻换座；提交成功后用只读查询复核日期和座位。当天实时预约使用独立的 reserveSeat 流程，两种模式不混用。",
    },
    {
      title: "可演练、可停止的自动化",
      detail:
        "座位按点选顺序编号，最多 10 个，前一个失败才尝试下一个。演练模式不调用预约写接口；微信登录态刷新通过 Windows UI Automation 和本机 OCR 走官方 OAuth 流程。验证码、登录失效、结果不确定或手动停止时，程序立即停下，不盲目重试。",
    },
  ],
  challenge:
    "真正的难点不是发送一次预约请求，而是把一条会被时间、排队和登录态反复打断的链路做稳：17:00 的请求可能先返回 40006，需要等官方队列放行；登录凭据约一小时过期，微信端还要重新完成 OAuth；验证码、登录失效、网络超时和手动停止也都可能发生在任意一步。处理得含糊，就可能在结果未知时重复提交或换错座位。",
  solution:
    "程序把明日预约和当天预约拆成两条独立流程：提前获取座位图并对时，座位候选严格按优先级尝试；遇到 40006 进入官方 WebSocket 队列，放行后只重试当前座位，成功后用只读接口复核。微信登录态由 UI Automation 和 OCR 走官方 OAuth 更新；任何验证码、登录失效或结果不确定的响应都会终止当次任务。本机 HTTP 只绑定 127.0.0.1，并拒绝非本机 Host、跨源 Origin 和非 JSON 的 POST，Cookie、配置与历史记录只保存在本地。",
  reflection:
    "这个项目让我把「能自动操作」推进到了「知道何时不能继续」：排队、对时、演练和异常停止，比成功路径更能决定工具是否可靠。2026 年 12 月 25 日 17:00 的一次真实明日预约中，程序经历了 40006、官方 WebSocket 队列、同座重试、提交成功和只读复核，完整走通了这条链路。自动化仍然应该尊重官方规则和账号边界，不确定时停下来让人核对。",
  code: {
    filename: "bot.py",
    language: "python",
    code: `if kind == "queue":
    log.info("明日预约返回 40006，进入官方 WebSocket 排队（不换座/不并发）…")
    qres = c.prereserve_queue(
        timeout=float(cfg.get("prereserve_queue_timeout_seconds", 300)),
        stop=stop,
        log_fn=lambda m: log.info("明日预约排队：%s", m),
    )
    if not qres.get("ok"):
        return 1
    resp = c.prereserve_save(lib_id, key)
    kind, code, msg = classify_prereserve(resp)

if kind == "success":
    verify = c.prereserve_status()
    summary = prereserve_summary(verify)
    log.info("明日预约只读复核：%s", short_json(summary, 320))
    return 0`,
  },
  gallery: [
    {
      src: "/images/projects/ncu-libseat-live.png",
      alt: "LibSeat 真实主界面截图：顶部为连接与登录状态，左侧是倒计时、场馆选择与座位图，右侧是运行状态、最近记录和已打码的日志。",
      caption:
        "真实主界面截图（账号姓名、学号与日志中的身份信息已打码）：左侧选择场馆与优先座位，右侧查看运行状态。",
      fit: "contain",
    },
  ],
  links: [
    {
      label: "GitHub 仓库",
      url: "https://github.com/Tribull-Lee/ncu-libseat",
    },
    {
      label: "下载 Windows 版",
      url: "https://github.com/Tribull-Lee/ncu-libseat/releases/latest",
    },
  ],
};
