"""Generate the local, code-themed artwork used by the portfolio.

The generated SVG files live in public/images and are committed as static assets,
so this script only needs to run when the artwork should be regenerated.
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJECTS = ROOT / "public" / "images" / "projects"
NOTES = ROOT / "public" / "images" / "notes"
PROJECTS.mkdir(parents=True, exist_ok=True)
NOTES.mkdir(parents=True, exist_ok=True)

PAPER = "#f3f0ea"
PAPER_LIGHT = "#faf7f0"
PAPER_SOFT = "#e8e3d9"
INK = "#17221f"
INK_SOFT = "#34423e"
MUTED = "#56625d"
LINE = "#c9c2b6"
PINE = "#143d36"
PINE_DEEP = "#0c2925"
PINE_SOFT = "#24564b"
MIST = "#b7c7be"
GOLD = "#d2b17d"
WHITE = "#ffffff"
FONT = "'Noto Sans SC','Microsoft YaHei','PingFang SC',Arial,sans-serif"
MONO = "'JetBrains Mono','Cascadia Mono','Consolas','Courier New',monospace"


def esc(value):
    return str(value).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def txt(x, y, value, size, fill=INK, weight=500, family=FONT, anchor="start", spacing=0, opacity=1):
    return (
        f'<text x="{x}" y="{y}" font-family="{family}" font-size="{size}" '
        f'font-weight="{weight}" fill="{fill}" text-anchor="{anchor}" '
        f'letter-spacing="{spacing}" opacity="{opacity}">{esc(value)}</text>'
    )


def rect(x, y, w, h, fill, rx=0, stroke="none", sw=1, opacity=1):
    return (
        f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" '
        f'stroke="{stroke}" stroke-width="{sw}" opacity="{opacity}"/>'
    )


def line(x1, y1, x2, y2, stroke, width=1, opacity=1, dash=None):
    dash_attr = f' stroke-dasharray="{dash}"' if dash else ""
    return (
        f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" '
        f'stroke-width="{width}" opacity="{opacity}"{dash_attr}/>'
    )


def circle(cx, cy, r, fill="none", stroke="none", width=1, opacity=1):
    return (
        f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}" stroke="{stroke}" '
        f'stroke-width="{width}" opacity="{opacity}"/>'
    )


def path(d, fill="none", stroke="none", width=1, opacity=1, dash=None):
    dash_attr = f' stroke-dasharray="{dash}"' if dash else ""
    return (
        f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" '
        f'opacity="{opacity}"{dash_attr}/>'
    )


def grain_defs(seed=4):
    return f"""
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" seed="{seed}" result="noise"/>
      <feColorMatrix in="noise" type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope="0.16"/></feComponentTransfer>
    </filter>"""


def shell(width, height, body, seed=4, extra_defs=""):
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img">
  <defs>{grain_defs(seed)}{extra_defs}</defs>
  {body}
  <rect width="{width}" height="{height}" filter="url(#grain)" opacity="0.2" pointer-events="none"/>
</svg>
"""


def grid_lines(x0, y0, x1, y1, step_x, step_y, stroke=LINE, opacity=0.4, width=1):
    parts = []
    x = x0
    while x <= x1:
        parts.append(line(x, y0, x, y1, stroke, width, opacity))
        x += step_x
    y = y0
    while y <= y1:
        parts.append(line(x0, y, x1, y, stroke, width, opacity))
        y += step_y
    return "".join(parts)


def cover_base(index, category, year, dark=False):
    fg = PAPER_LIGHT if dark else INK
    muted = "#b8c8c0" if dark else MUTED
    divider = WHITE if dark else INK
    return "".join(
        [
            txt(80, 66, f"项目 {index:02d} / 06", 20, fg, 600, spacing=1.5),
            txt(80, 98, category, 17, muted, 500, spacing=0.8),
            txt(1520, 66, year, 23, fg, 600, anchor="end", spacing=1.2),
            txt(1520, 98, "唐宋元", 17, muted, 500, anchor="end", spacing=1.2),
            line(80, 126, 1520, 126, divider, 1, 0.2 if dark else 0.35),
        ]
    )


def detail_base(index, label, dark=False):
    fg = PAPER_LIGHT if dark else INK
    muted = "#b8c8c0" if dark else MUTED
    divider = WHITE if dark else INK
    return "".join(
        [
            txt(80, 72, f"图版 {index:02d} / 06", 20, fg, 600, spacing=1.5),
            txt(1520, 72, label, 18, muted, 500, anchor="end", spacing=0.6),
            line(80, 100, 1520, 100, divider, 1, 0.2 if dark else 0.35),
        ]
    )


def chips(x, y, labels, dark=False, size=17, gap=14):
    parts = []
    current_x = x
    for label in labels:
        text_width = sum(1.73 * size if ord(char) > 127 else 0.62 * size for char in label)
        width = int(text_width + 30)
        bg = "rgba(255,255,255,0.07)" if dark else "rgba(243,240,234,0.62)"
        stroke = "rgba(255,255,255,0.28)" if dark else "rgba(23,34,31,0.2)"
        fg = PAPER_LIGHT if dark else INK_SOFT
        parts.append(rect(current_x, y, width, 38, bg, rx=19, stroke=stroke, sw=1))
        parts.append(txt(current_x + 15, y + 25, label, size, fg, 500, family=MONO))
        current_x += width + gap
    return "".join(parts)


def write_project(name, body, width=1600, height=1200, seed=4, extra_defs=""):
    (PROJECTS / name).write_text(
        shell(width, height, body, seed=seed, extra_defs=extra_defs), encoding="utf-8"
    )


def write_note(name, body, seed=4):
    (NOTES / name).write_text(shell(1600, 1000, body, seed=seed), encoding="utf-8")


# 01 — 校园二手交易平台 ---------------------------------------------------------


def campus_market_cover():
    body = [
        rect(0, 0, 1600, 1200, "#e8e4db"),
        grid_lines(80, 160, 1520, 1120, 100, 100, LINE, 0.28),
        cover_base(1, "全栈 / 课程设计", "2026"),
        txt(80, 280, "CAMPUS MARKET / 01", 20, INK, 600, family=MONO, spacing=1.2),
        txt(76, 438, "校园二手", 116, INK, 600, spacing=-5),
        txt(76, 574, "交易平台", 116, INK, 600, spacing=-5),
        txt(84, 638, "让闲置在校园里继续流动。", 26, MUTED),
        txt(84, 690, "发布 · 检索 · 站内留言", 21, MUTED, 500, family=MONO, spacing=0.2),
        chips(80, 980, ["React", "TypeScript", "Spring Boot"]),
        chips(80, 1040, ["MySQL", "Redis", "课程设计"]),
        rect(720, 170, 800, 880, "#a9a195", rx=20, opacity=0.25),
        rect(720, 170, 800, 880, "#f7f3eb", rx=20, stroke="#bbb3a6", sw=1.5),
        '<defs><clipPath id="campus-ui"><rect x="720" y="170" width="800" height="880" rx="20"/></clipPath></defs>',
        '<g clip-path="url(#campus-ui)">',
        rect(720, 170, 150, 880, PINE_DEEP),
        txt(748, 220, "MARKET", 15, PAPER, 600, family=MONO, spacing=1.3),
        line(746, 244, 842, 244, WHITE, 1, 0.22),
    ]
    nav = ["首页", "分类", "发布", "我的"]
    for index, label in enumerate(nav):
        nav_y = 300 + index * 50
        if index == 0:
            body.append(rect(736, nav_y - 27, 118, 38, "#235148", rx=6))
        body.append(txt(752, nav_y, label, 19, PAPER_LIGHT, 600 if index == 0 else 500))
    body.extend(
        [
            circle(786, 944, 25, "#b5c4bc"),
            txt(786, 950, "T", 20, PINE_DEEP, 600, family=MONO, anchor="middle"),
            txt(752, 1000, "ts y / 2027", 13, MIST, 500, family=MONO, spacing=0.4),
            txt(906, 226, "最近发布", 29, INK, 600, spacing=-0.5),
            txt(906, 258, "共 24 件闲置 · 东湖校区", 17, MUTED),
            rect(906, 286, 430, 48, "#efeae1", rx=24, stroke="#d4cdc0"),
            circle(934, 310, 7, "none", MUTED, 2),
            line(939, 315, 946, 322, MUTED, 2),
            txt(958, 316, "搜索教材 / 数码 / 生活用品", 17, MUTED),
            rect(1352, 286, 128, 48, PINE, rx=24),
            txt(1416, 317, "发布 +", 18, WHITE, 600, anchor="middle"),
        ]
    )

    def listing(x, y, title, meta, price, pill, fill, color, icon_kind):
        parts = [
            rect(x, y, 278, 292, PAPER_LIGHT, rx=13, stroke="#d5cec2", sw=1.2),
            rect(x + 14, y + 14, 250, 124, fill, rx=9),
        ]
        if icon_kind == "book":
            parts.extend(
                [
                    rect(x + 84, y + 38, 82, 92, color, rx=4),
                    rect(x + 94, y + 30, 82, 92, PAPER_LIGHT, rx=4, stroke=color, sw=2),
                    line(x + 108, y + 54, x + 162, y + 54, color, 4, 0.55),
                    line(x + 108, y + 72, x + 150, y + 72, color, 4, 0.35),
                ]
            )
        elif icon_kind == "keyboard":
            parts.extend(
                [
                    rect(x + 49, y + 38, 180, 78, color, rx=9),
                    rect(x + 68, y + 56, 25, 22, PAPER_LIGHT, rx=3),
                    rect(x + 103, y + 56, 25, 22, PAPER_LIGHT, rx=3),
                    rect(x + 138, y + 56, 25, 22, PAPER_LIGHT, rx=3),
                    rect(x + 173, y + 56, 25, 22, PAPER_LIGHT, rx=3),
                    rect(x + 95, y + 88, 88, 12, PAPER_LIGHT, rx=5),
                ]
            )
        else:
            parts.extend(
                [
                    circle(x + 139, y + 64, 32, "none", color, 6),
                    line(x + 139, y + 96, x + 139, y + 128, color, 8),
                    line(x + 102, y + 128, x + 176, y + 128, color, 8),
                ]
            )
        parts.extend(
            [
                txt(x + 16, y + 180, title, 22, INK, 600),
                txt(x + 16, y + 207, meta, 15, MUTED),
                txt(x + 16, y + 252, price, 30, PINE, 600, family=MONO),
            ]
        )
        pill_width = max(58, len(pill) * 17 + 20)
        pill_fill = "#efe2c7" if pill == "已预订" else "#e4eee8"
        pill_fg = "#574326" if pill == "已预订" else PINE
        parts.append(rect(x + 278 - pill_width - 16, y + 222, pill_width, 32, pill_fill, rx=16))
        parts.append(
            txt(x + 278 - pill_width / 2 - 16, y + 243, pill, 15, pill_fg, 600, anchor="middle")
        )
        return "".join(parts)

    body.append(listing(908, 360, "《算法导论》", "九成新 · 自提", "¥ 48", "在售", "#d3c7b6", PINE_SOFT, "book"))
    body.append(listing(1210, 360, "机械键盘 87 键", "青轴 · 附键帽", "¥ 120", "在售", "#c1cbc3", INK, "keyboard"))
    body.append(listing(908, 690, "宿舍折叠台灯", "三档色温 · 九成新", "¥ 35", "已预订", "#d7c8ab", PINE_SOFT, "lamp"))
    body.extend(
        [
            rect(1210, 690, 278, 292, "none", rx=13, stroke="#a39c8f", sw=1.5),
            '<rect x="1210" y="690" width="278" height="292" rx="13" fill="none" stroke="#a39c8f" stroke-width="1.5" stroke-dasharray="8 7"/>',
            txt(1349, 824, "+", 44, MUTED, 400, anchor="middle"),
            txt(1349, 868, "发布闲置", 20, MUTED, 500, anchor="middle"),
            txt(920, 1020, "桌面端原型 / 课程设计", 15, MUTED, 500, family=MONO),
            "</g>",
        ]
    )
    write_project("campus-market.svg", "".join(body), seed=3)


def campus_market_detail():
    body = [
        rect(0, 0, 1600, 1000, "#e6e1d7"),
        grid_lines(80, 130, 1520, 900, 100, 100, LINE, 0.18),
        detail_base(1, "校园二手交易平台 / 列表与交易状态"),
        rect(80, 140, 280, 760, PAPER_LIGHT, rx=14, stroke="#cec7ba"),
        txt(108, 190, "筛选", 28, INK, 600),
        line(108, 214, 332, 214, LINE, 1, 0.8),
        txt(108, 254, "分类", 16, MUTED, 600, family=MONO, spacing=0.4),
    ]
    categories = ["教材", "数码", "生活用品", "其他"]
    for index, label in enumerate(categories):
        y = 292 + index * 40
        checked = index == 0
        body.append(rect(108, y - 17, 20, 20, PINE if checked else "none", rx=4, stroke=PINE if checked else "#a9a294", sw=1.5))
        if checked:
            body.append(path(f"M 113 {y - 7} l 4 5 l 7 -9", "none", WHITE, 2.2))
        body.append(txt(142, y, label, 20, INK_SOFT))
    body.extend(
        [
            txt(108, 486, "价格区间", 16, MUTED, 600, family=MONO, spacing=0.4),
            line(108, 530, 332, 530, "#b8b0a2", 3),
            line(108, 530, 218, 530, PINE, 3),
            circle(218, 530, 8, PAPER_LIGHT, PINE, 3),
            txt(108, 572, "¥0", 15, MUTED, 500, family=MONO),
            txt(332, 572, "¥500", 15, MUTED, 500, family=MONO, anchor="end"),
            txt(108, 630, "成色", 16, MUTED, 600, family=MONO, spacing=0.4),
        ]
    )
    body.extend([chips(108, 656, ["九成新", "八成新"], size=15, gap=12)])
    body.extend(
        [
            rect(108, 790, 224, 46, "none", rx=23, stroke="#a59e90", sw=1.2),
            txt(220, 820, "重置筛选", 17, INK_SOFT, 500, anchor="middle"),
            txt(400, 170, "符合条件的闲置 / 12 件", 18, MUTED, 500, family=MONO),
        ]
    )

    def row(y, title, meta, price, status, fill, kind):
        parts = [rect(400, y, 760, 150, PAPER_LIGHT, rx=13, stroke="#d4cdc0")]
        parts.append(rect(418, y + 16, 130, 118, fill, rx=9))
        if kind == "book":
            parts.extend(
                [
                    rect(448, y + 36, 62, 78, PINE_SOFT, rx=3),
                    rect(456, y + 28, 66, 78, PAPER_LIGHT, rx=3, stroke=PINE_SOFT, sw=2),
                    line(468, y + 52, 508, y + 52, PINE_SOFT, 3, 0.5),
                ]
            )
        elif kind == "keyboard":
            parts.extend(
                [
                    rect(446, y + 42, 92, 60, INK, rx=7),
                    rect(458, y + 55, 14, 13, PAPER, rx=2),
                    rect(478, y + 55, 14, 13, PAPER, rx=2),
                    rect(498, y + 55, 14, 13, PAPER, rx=2),
                    rect(470, y + 77, 56, 9, PAPER, rx=4),
                ]
            )
        else:
            parts.extend(
                [
                    circle(489, y + 59, 23, "none", PINE_SOFT, 5),
                    line(489, y + 82, 489, y + 112, PINE_SOFT, 6),
                    line(462, y + 112, 516, y + 112, PINE_SOFT, 6),
                ]
            )
        parts.extend(
            [
                txt(578, y + 52, title, 27, INK, 600),
                txt(578, y + 84, meta, 17, MUTED),
                txt(578, y + 126, price, 29, PINE, 600, family=MONO),
            ]
        )
        pill_fill = "#efe2c7" if status == "已预订" else "#e4eee8"
        pill_fg = "#574326" if status == "已预订" else PINE
        parts.append(rect(1068, y + 28, 76, 34, pill_fill, rx=17))
        parts.append(txt(1106, y + 51, status, 16, pill_fg, 600, anchor="middle"))
        return "".join(parts)

    body.append(row(200, "《算法导论》第 3 版", "九成新 · 东湖校区自提", "¥ 48", "在售", "#d3c7b6", "book"))
    body.append(row(370, "87 键机械键盘", "青轴 · 附可换键帽", "¥ 120", "在售", "#c1cbc3", "keyboard"))
    body.append(row(540, "宿舍折叠台灯", "三档色温 · 九成新", "¥ 35", "已预订", "#d7c8ab", "lamp"))
    body.extend(
        [
            txt(400, 762, "上一页", 17, MUTED, 500, family=MONO),
            txt(760, 762, "01 / 03", 17, INK, 600, family=MONO, anchor="middle"),
            txt(1160, 762, "下一页 →", 17, INK, 500, family=MONO, anchor="end"),
            rect(400, 800, 760, 92, "#f0ece3", rx=12, stroke="#d4cdc0"),
            txt(428, 838, "查询侧", 15, MUTED, 600, family=MONO, spacing=0.5),
            txt(428, 868, "组合索引 (category, status, created_at) + 分页", 19, INK_SOFT),
            rect(1200, 140, 320, 760, PINE_DEEP, rx=16),
            txt(1230, 192, "交易状态", 27, WHITE, 600),
            txt(1230, 222, "ITEM STATE MACHINE", 12, MIST, 500, family=MONO, spacing=1),
        ]
    )
    steps = [("在售", "ON_SALE", 300), ("已预订", "RESERVED", 430), ("已完成", "COMPLETED", 560)]
    body.append(line(1260, 328, 1260, 558, WHITE, 2, 0.22))
    for index, (label, code, y) in enumerate(steps):
        body.append(circle(1260, y, 13, GOLD if index == 1 else PINE_DEEP, WHITE, 2))
        body.append(txt(1290, y + 6, label, 24, WHITE, 600))
        body.append(txt(1290, y + 32, code, 12, MIST, 500, family=MONO, spacing=0.8))
    body.extend(
        [
            rect(1230, 652, 260, 80, "rgba(255,255,255,0.06)", rx=10, stroke="rgba(255,255,255,0.2)", sw=1),
            txt(1252, 686, "取消 / CANCEL", 16, GOLD, 600, family=MONO),
            txt(1252, 712, "已预订 → 在售", 17, PAPER_LIGHT),
            txt(1230, 792, "UPDATE item", 15, MIST, 500, family=MONO),
            txt(1230, 818, "SET status = ?", 15, PAPER_LIGHT, 500, family=MONO),
            txt(1230, 844, "WHERE id = ? AND version = ?", 14, PAPER_LIGHT, 500, family=MONO),
            txt(1230, 878, "affected rows = 1 ?", 14, GOLD, 500, family=MONO),
            rect(400, 910, 760, 1, INK, opacity=0.2),
        ]
    )
    write_project("campus-market-detail.svg", "".join(body), 1600, 1000, seed=8)


# 02 — 课程知识图谱 -------------------------------------------------------------


def knowledge_graph_nodes(highlight=True):
    nodes = [
        ("程序设计", 830, 300, 62),
        ("数据结构", 1060, 430, 76),
        ("算法设计", 1330, 310, 66),
        ("操作系统", 1330, 600, 76),
        ("计算机网络", 1060, 770, 72),
        ("数据库系统", 800, 600, 72),
        ("进程调度", 1500, 530, 54),
    ]
    positions = {name: (x, y, r) for name, x, y, r in nodes}
    edges = [
        ("程序设计", "数据结构"),
        ("数据结构", "算法设计"),
        ("数据结构", "操作系统"),
        ("数据结构", "数据库系统"),
        ("算法设计", "操作系统"),
        ("数据库系统", "操作系统"),
        ("操作系统", "计算机网络"),
        ("操作系统", "进程调度"),
    ]
    chain = {
        ("程序设计", "数据结构"),
        ("数据结构", "操作系统"),
        ("操作系统", "进程调度"),
    }
    parts = []
    for start, end in edges:
        sx, sy, _ = positions[start]
        ex, ey, _ = positions[end]
        active = highlight and (start, end) in chain
        parts.append(
            line(sx, sy, ex, ey, GOLD if active else MIST, 4 if active else 2, 0.9 if active else 0.28)
        )
    for name, x, y, radius in nodes:
        on_chain = name in {"程序设计", "数据结构", "操作系统", "进程调度"}
        fill = "#1c4b41" if on_chain else "#143a33"
        stroke = GOLD if on_chain else "#b8d0c5"
        parts.append(circle(x, y, radius, fill, stroke, 2.2 if on_chain else 1.5, 1))
        parts.append(txt(x, y + 7, name, 21, PAPER_LIGHT, 600, anchor="middle"))
    return "".join(parts)


def knowledge_graph_cover():
    body = [
        rect(0, 0, 1600, 1200, PINE_DEEP),
        grid_lines(80, 160, 1520, 1120, 95, 95, "#d6e2dc", 0.055),
        cover_base(2, "数据 / 课程项目 / 开发中", "2026", dark=True),
        txt(80, 280, "COURSE KNOWLEDGE GRAPH / 02", 18, MIST, 500, family=MONO, spacing=1),
        txt(76, 438, "课程", 116, WHITE, 600, spacing=-5),
        txt(76, 574, "知识图谱", 116, WHITE, 600, spacing=-5),
        txt(84, 640, "把先修关系画成可以查询的路径。", 25, MIST),
        rect(80, 758, 500, 178, "#091f1c", rx=13, stroke="rgba(255,255,255,0.16)", sw=1.2),
        txt(106, 798, "MATCH path =", 16, "#bfd5ca", 500, family=MONO),
        txt(106, 830, "  (t:Topic {name: $topic})", 16, "#edf3ef", 500, family=MONO),
        txt(106, 862, "  <-[:REQUIRES*1..3]-(lesson)", 16, "#edf3ef", 500, family=MONO),
        txt(106, 900, "RETURN [n IN nodes(path) | n.name]", 16, GOLD, 500, family=MONO),
        chips(80, 994, ["Python", "FastAPI", "Neo4j"]),
        chips(80, 1052, ["React", "D3.js", "课程项目"]),
        knowledge_graph_nodes(),
        txt(760, 220, "示例路径 / 3 条边", 16, MIST, 500, family=MONO),
        txt(1310, 906, "REQUIRES · 有向关系", 15, MIST, 500, family=MONO),
        line(1089, 906, 1300, 906, MUTED, 1, 0.55),
    ]
    write_project("course-knowledge-graph.svg", "".join(body), seed=5)


def knowledge_graph_detail():
    body = [
        rect(0, 0, 1600, 1000, PINE_DEEP),
        grid_lines(80, 130, 1520, 900, 100, 100, "#d6e2dc", 0.045),
        detail_base(2, "课程知识图谱 / 查询路径", dark=True),
        rect(80, 140, 390, 760, "#0a221f", rx=16, stroke="rgba(255,255,255,0.18)", sw=1.2),
        txt(110, 190, "查询 #01", 15, MIST, 500, family=MONO, spacing=0.6),
        txt(110, 244, "起点", 16, MIST, 500, family=MONO),
        rect(110, 262, 330, 56, "#123b34", rx=8, stroke="rgba(255,255,255,0.25)", sw=1.2),
        txt(130, 300, "操作系统", 26, WHITE, 600),
        txt(110, 362, "最大深度 / 3 层", 15, MIST, 500, family=MONO),
        txt(110, 422, "MATCH path =", 15, "#bfd5ca", 500, family=MONO),
        txt(110, 452, "  (t:Topic {name: $topic})", 15, WHITE, 500, family=MONO),
        txt(110, 482, "  <-[:REQUIRES*1..3]-(lesson)", 15, WHITE, 500, family=MONO),
        txt(110, 512, "RETURN [n IN nodes(path) | n.name]", 15, GOLD, 500, family=MONO),
        rect(110, 548, 330, 50, PINE_SOFT, rx=8),
        txt(275, 580, "运行查询", 19, WHITE, 600, anchor="middle"),
        line(110, 628, 440, 628, WHITE, 1, 0.18),
        txt(110, 666, "命中 4 条先修路径", 19, PAPER_LIGHT, 600),
        txt(110, 698, "全部节点去重 / 最长 3 跳", 15, MIST, 500, family=MONO),
    ]
    body.extend(chips(110, 744, ["无循环", "来源可追溯"], dark=True, size=15, gap=12))
    body.extend(
        [
            txt(560, 180, "先修关系图 / 当前结果", 18, MIST, 500, family=MONO),
            txt(1520, 180, "5 个节点 · 4 条边", 16, MIST, 500, family=MONO, anchor="end"),
            kd_nodes(),
            txt(560, 878, "选中路径：操作系统 → 数据结构 → 程序设计", 19, PAPER_LIGHT, 500),
            txt(560, 910, "（沿 REQUIRES 关系反向展开）", 15, MIST, 500),
            line(560, 854, 1520, 854, WHITE, 1, 0.15),
        ]
    )
    write_project("course-knowledge-graph-detail.svg", "".join(body), 1600, 1000, seed=9)


def kd_nodes():
    nodes = [
        ("程序设计", 650, 300, 72),
        ("数据结构", 850, 520, 84),
        ("算法设计", 1120, 350, 78),
        ("操作系统", 1300, 570, 86),
        ("计算机网络", 1100, 760, 78),
        ("数据库系统", 630, 720, 80),
        ("进程调度", 1470, 390, 60),
    ]
    positions = {name: (x, y, r) for name, x, y, r in nodes}
    edges = [
        ("程序设计", "数据结构"),
        ("数据结构", "算法设计"),
        ("数据结构", "操作系统"),
        ("数据结构", "数据库系统"),
        ("数据库系统", "操作系统"),
        ("算法设计", "操作系统"),
        ("操作系统", "计算机网络"),
        ("操作系统", "进程调度"),
    ]
    chain = {
        ("程序设计", "数据结构"),
        ("数据结构", "操作系统"),
        ("操作系统", "进程调度"),
    }
    parts = []
    for start, end in edges:
        sx, sy, _ = positions[start]
        ex, ey, _ = positions[end]
        active = (start, end) in chain
        parts.append(
            line(sx, sy, ex, ey, GOLD if active else MIST, 5 if active else 2.2, 0.95 if active else 0.24)
        )
    for name, x, y, radius in nodes:
        active = name in {"程序设计", "数据结构", "操作系统", "进程调度"}
        parts.append(circle(x, y, radius, "#1c4b41" if active else "#143a33", GOLD if active else "#b8d0c5", 2.5 if active else 1.5))
        parts.append(txt(x, y + 8, name, 24 if radius > 65 else 20, PAPER_LIGHT, 600, anchor="middle"))
    return "".join(parts)


# 03 — 轻量博客系统 -------------------------------------------------------------


def blog_cover():
    body = [
        rect(0, 0, 1600, 1200, "#e7e2d8"),
        grid_lines(80, 160, 1520, 1120, 100, 100, LINE, 0.25),
        cover_base(3, "全栈 / 开源", "2025"),
        txt(80, 280, "LIGHTWEIGHT BLOG / 03", 20, INK, 600, family=MONO, spacing=1),
        txt(76, 438, "轻量", 126, INK, 600, spacing=-5),
        txt(76, 578, "博客系统", 126, INK, 600, spacing=-5),
        txt(84, 642, "让写作回到 Markdown 文件。", 26, MUTED),
        txt(84, 692, "构建时渲染 · 标签归档 · 离线搜索", 20, MUTED, 500, family=MONO),
        chips(80, 980, ["React", "TypeScript", "Node.js"]),
        chips(80, 1040, ["SQLite", "Markdown", "开源"]),
        rect(752, 178, 768, 880, "#b8b0a4", rx=18, opacity=0.22),
        rect(740, 164, 780, 880, "#f8f4ec", rx=18, stroke="#b7afa2", sw=1.5),
        '<defs><clipPath id="blog-ui"><rect x="740" y="164" width="780" height="880" rx="18"/></clipPath></defs>',
        '<g clip-path="url(#blog-ui)">',
        rect(740, 164, 780, 76, "#0e2b27"),
        circle(772, 202, 7, "#c7a87b"),
        circle(796, 202, 7, "#9bb6a9"),
        circle(820, 202, 7, "#778b83"),
        txt(858, 208, "posts / hello.md", 16, "#d4e2da", 500, family=MONO),
        txt(1486, 208, "已保存", 15, "#9bb6a9", 500, family=MONO, anchor="end"),
        rect(740, 240, 392, 804, "#11372f"),
        line(1132, 240, 1132, 1044, "#a89f92", 1, 0.5),
    ]
    code_lines = [
        (808, 312, "# 轻量博客", "#f1d2a5"),
        (808, 352, "Markdown → 构建", "#e9f1ed"),
        (808, 392, "", "#e9f1ed"),
        (808, 432, "- 文章即文件", "#b9d7c9"),
        (808, 472, "- 构建时渲染", "#b9d7c9"),
        (808, 512, "- 搜索可离线", "#b9d7c9"),
        (808, 552, "- 没有后台", "#b9d7c9"),
        (808, 632, "```ts", "#8eaca0"),
        (808, 672, "const post = parse(file)", "#e9f1ed"),
        (808, 712, "await build(post)", "#e9f1ed"),
        (808, 752, "```", "#8eaca0"),
        (808, 832, "// 一次构建，静态产物", "#8eaca0"),
    ]
    for x, y, value, fill in code_lines:
        if value:
            body.append(txt(x, y, value, 23, fill, 500, family=MONO, spacing=-0.3))
    body.extend(
        [
            txt(1180, 316, "轻量博客", 46, INK, 600, spacing=-1),
            txt(1182, 352, "2025.08 / 工程笔记", 16, MUTED, 500, family=MONO),
            line(1180, 380, 1472, 380, LINE, 1, 0.9),
            txt(1180, 438, "写作，不必先打开发布后台。", 21, INK_SOFT, 600),
        ]
    )
    for index, width in enumerate([292, 256, 280, 230]):
        body.append(rect(1180, 470 + index * 26, width, 9, "#c7c0b3", rx=4.5, opacity=0.8))
    body.extend(
        [
            txt(1180, 608, "为什么写", 26, INK, 600),
            rect(1180, 632, 300, 154, PINE_DEEP, rx=10),
            txt(1200, 668, "// 构建即可靠", 16, MIST, 500, family=MONO),
            txt(1200, 700, "render(markdown)", 16, "#d8e5dd", 500, family=MONO),
            txt(1200, 732, "highlight(code)", 16, "#d8e5dd", 500, family=MONO),
            txt(1200, 764, "write(rss)", 16, GOLD, 500, family=MONO),
            line(1180, 830, 1472, 830, LINE, 1, 0.9),
            txt(1180, 878, "Markdown 是内容源，", 20, INK_SOFT),
            txt(1180, 908, "而不是一次性的导出格式。", 20, INK_SOFT),
            txt(1180, 980, "→ 阅读 / 标签 / 归档", 18, PINE, 600, family=MONO),
        ]
    )
    body.append("</g>")
    write_project("lightweight-blog.svg", "".join(body), seed=6)


def blog_detail():
    body = [
        rect(0, 0, 1600, 1000, "#e7e2d8"),
        grid_lines(80, 130, 1520, 900, 100, 100, LINE, 0.18),
        detail_base(3, "轻量博客系统 / 文章与构建"),
        rect(80, 146, 68, 30, "#e3ece6", rx=15),
        txt(114, 167, "工程实践", 14, PINE, 600, anchor="middle"),
        txt(80, 226, "2026.11.14", 16, MUTED, 500, family=MONO, spacing=0.6),
        txt(80, 258, "阅读 5 分钟", 16, MUTED, 500, family=MONO),
        txt(78, 354, "Git 工作流：", 58, INK, 600, spacing=-2),
        txt(78, 430, "让提交记录说清楚发生了什么", 58, INK, 600, spacing=-2),
        line(80, 470, 1010, 470, INK, 1, 0.3),
        txt(80, 520, "提交不是保存快捷键。一个提交最好只回答一件事：", 22, INK_SOFT),
        txt(80, 558, "它为什么发生，改变了什么。", 22, INK_SOFT),
        rect(80, 594, 4, 78, PINE),
        txt(104, 630, "一条可运行的主线，", 28, PINE, 600),
        txt(104, 668, "比一条漂亮的分支图更重要。", 28, PINE, 600),
        rect(80, 720, 930, 196, PINE_DEEP, rx=12),
        txt(110, 762, "$ git switch main", 20, "#b9d7c9", 500, family=MONO),
        txt(110, 798, "$ git pull --ff-only", 20, "#b9d7c9", 500, family=MONO),
        txt(110, 834, "$ git switch -c feat/project-filter", 20, GOLD, 500, family=MONO),
        txt(110, 882, "提交小 / 同步早 / 合并前验证", 18, MIST, 500, family=MONO),
        rect(1040, 146, 480, 770, "#f8f4ec", rx=16, stroke="#cfc7ba", sw=1.3),
        txt(1072, 194, "构建过程 / PIPELINE", 15, MUTED, 600, family=MONO, spacing=0.6),
    ]

    pipeline = [
        ("01", "Markdown", "文章、标题与元信息", "#e4eee8"),
        ("02", "校验", "schema 检查日期与标签", "#efe8db"),
        ("03", "渲染", "高亮代码并生成页面", "#e4eee8"),
        ("04", "输出", "HTML · RSS · 搜索索引", "#efe8db"),
    ]
    for index, (number, title, detail, fill) in enumerate(pipeline):
        y = 224 + index * 134
        body.append(rect(1072, y, 416, 98, fill, rx=11, stroke="#d5cec2"))
        body.append(txt(1094, y + 38, number, 16, MUTED, 500, family=MONO))
        body.append(txt(1140, y + 38, title, 24, INK, 600))
        body.append(txt(1140, y + 70, detail, 17, MUTED))
        if index < len(pipeline) - 1:
            body.append(line(1280, y + 98, 1280, y + 132, PINE, 2, 0.4))
        body.append(circle(1280, y + 116, 5, PINE))
    body.extend(
        [
            txt(1072, 798, "可复现：内容 + 代码 → 静态站点", 18, PINE, 600),
            txt(1072, 836, "不需要数据库，不依赖外部 CMS", 16, MUTED),
            txt(1072, 874, "npm run build", 16, MUTED, 500, family=MONO),
        ]
    )
    write_project("lightweight-blog-detail.svg", "".join(body), 1600, 1000, seed=11)


# 04 — 算法可视化实验室 ---------------------------------------------------------


def algorithm_cover():
    body = [
        rect(0, 0, 1600, 1200, "#ebe6dc"),
        grid_lines(80, 160, 1520, 1120, 100, 100, LINE, 0.3),
        cover_base(4, "前端 / 算法 / 开源", "2025"),
        txt(80, 280, "ALGORITHM LAB / 04", 20, INK, 600, family=MONO, spacing=1),
        txt(76, 438, "算法可视化", 112, INK, 600, spacing=-5),
        txt(76, 568, "实验室", 124, INK, 600, spacing=-5),
        txt(84, 634, "让算法不只给结果，也展示过程。", 26, MUTED),
        rect(80, 692, 560, 108, "#f8f4ec", rx=11, stroke="#cbc4b7"),
        txt(104, 734, "yield { type: 'compare',", 18, PINE, 500, family=MONO),
        txt(104, 768, "        indices: [j, j + 1] }", 18, PINE, 500, family=MONO),
        chips(80, 980, ["React", "TypeScript", "SVG"]),
        chips(80, 1040, ["Vitest", "开源", "生成器步骤"]),
        rect(720, 170, 800, 880, "#f8f4ec", rx=17, stroke="#c4bcaf", sw=1.4),
        txt(758, 226, "冒泡排序", 29, INK, 600),
        txt(758, 258, "12 个元素 / 速度 1×", 16, MUTED, 500, family=MONO),
        circle(1404, 226, 25, PINE),
        path("M 1398 214 L 1416 226 L 1398 238 Z", WHITE),
        txt(1442, 232, "自动播放", 16, MUTED),
        line(758, 280, 1482, 280, LINE, 1, 0.8),
        txt(758, 318, "STEP 07 / 42", 14, MUTED, 500, family=MONO, spacing=0.6),
    ]
    heights = [160, 310, 230, 420, 270, 110, 380, 200, 330, 150, 260, 345]
    values = [32, 78, 54, 96, 63, 24, 88, 47, 72, 36, 59, 81]
    for index, (height, value) in enumerate(zip(heights, values)):
        x = 758 + index * 58
        color = GOLD if index in (3, 4) else (PINE if index not in (0, 9) else PINE_SOFT)
        body.append(rect(x, 870 - height, 38, height, color, rx=5))
        body.append(
            txt(x + 19, 898, value, 14, MUTED if index not in (3, 4) else "#6d5128", 500, family=MONO, anchor="middle")
        )
    body.extend(
        [
            line(758, 870, 1482, 870, INK, 1.2, 0.45),
            txt(758, 964, "compare · [3, 4]", 19, PINE, 600, family=MONO),
            txt(1482, 964, "比较相邻元素，准备交换", 18, MUTED, anchor="end"),
            rect(758, 990, 724, 4, "#d8d1c5", rx=2),
            rect(758, 990, 162, 4, PINE, rx=2),
        ]
    )
    write_project("algorithm-lab.svg", "".join(body), seed=7)


def algorithm_detail():
    body = [
        rect(0, 0, 1600, 1000, "#e8e3d9"),
        grid_lines(80, 130, 1520, 900, 100, 100, LINE, 0.2),
        detail_base(4, "算法可视化实验室 / 执行步骤"),
        rect(80, 140, 1020, 760, "#f8f4ec", rx=16, stroke="#c8c0b3", sw=1.3),
        txt(120, 194, "bubbleSort(values)", 27, INK, 600, family=MONO, spacing=-0.6),
        txt(1060, 194, "STEP 07 / 42", 15, MUTED, 500, family=MONO, anchor="end", spacing=0.4),
        line(120, 218, 1060, 218, LINE, 1, 0.8),
        rect(120, 246, 450, 40, "#ece7dd", rx=20, stroke="#d1c9bc"),
        circle(146, 266, 7, "none", MUTED, 2),
        line(151, 271, 157, 277, MUTED, 2),
        txt(172, 272, "搜索 / 排序 / 寻路 / 数据结构", 15, MUTED),
    ]
    heights = [180, 260, 330, 220, 390, 290, 140, 250, 205, 420, 315, 120, 280, 360]
    values = [34, 58, 76, 47, 92, 65, 28, 55, 44, 98, 70, 22, 61, 83]
    for index, (height, value) in enumerate(zip(heights, values)):
        x = 126 + index * 64
        color = GOLD if index in (3, 4) else PINE
        body.append(rect(x, 748 - height, 42, height, color, rx=5))
        body.append(
            txt(x + 21, 778, value, 15, "#6d5128" if index in (3, 4) else MUTED, 500, family=MONO, anchor="middle")
        )
    body.extend(
        [
            line(120, 748, 1060, 748, INK, 1.2, 0.45),
            txt(120, 834, "compare · [3, 4]", 18, PINE, 600, family=MONO),
            txt(1060, 834, "每次 yield 一个不可变状态快照", 17, MUTED, anchor="end"),
            rect(120, 858, 940, 4, "#d6cfc2", rx=2),
            rect(120, 858, 280, 4, PINE, rx=2),
            rect(1130, 140, 390, 760, "#f3efe6", rx=16, stroke="#c8c0b3", sw=1.3),
            txt(1160, 190, "步骤日志", 26, INK, 600),
            txt(1160, 220, "steps.map(render)", 14, MUTED, 500, family=MONO),
            line(1160, 242, 1490, 242, LINE, 1, 0.8),
        ]
    )
    steps = [
        ("04", "compare  [1, 2]", False),
        ("05", "swap     [1, 2]", False),
        ("06", "compare  [2, 3]", False),
        ("07", "swap     [2, 3]", True),
        ("08", "compare  [3, 4]", False),
        ("09", "compare  [4, 5]", False),
        ("10", "swap     [4, 5]", False),
    ]
    for index, (number, text, active) in enumerate(steps):
        y = 278 + index * 62
        if active:
            body.append(rect(1154, y - 30, 342, 48, "#e8d9bd", rx=8, stroke=GOLD))
            body.append(rect(1154, y - 30, 4, 48, "#b7955e", rx=2))
        body.append(txt(1172, y, number, 15, MUTED, 500, family=MONO))
        body.append(txt(1226, y, text, 17, "#533f22" if active else INK_SOFT, 600 if active else 500, family=MONO))
    body.extend(
        [
            line(1160, 740, 1490, 740, LINE, 1, 0.8),
            txt(1160, 782, "比较 37 次", 18, INK_SOFT, 600),
            txt(1160, 816, "交换 18 次", 18, INK_SOFT, 600),
            txt(1160, 858, "O(n²) · 原地排序", 15, MUTED, 500, family=MONO),
        ]
    )
    write_project("algorithm-lab-detail.svg", "".join(body), 1600, 1000, seed=13)


# 05 — 迷你 HTTP 服务器 ----------------------------------------------------------


def http_server_cover():
    body = [
        rect(0, 0, 1600, 1200, PINE_DEEP),
        grid_lines(80, 160, 1520, 1120, 95, 95, "#d6e2dc", 0.05),
        cover_base(5, "系统 / 课程设计 / C++", "2025", dark=True),
        txt(80, 280, "MINI HTTP SERVER / 05", 19, MIST, 500, family=MONO, spacing=1),
        txt(76, 438, "迷你", 118, WHITE, 600, spacing=-5),
        txt(76, 568, "HTTP 服务器", 96, WHITE, 600, spacing=-4),
        txt(84, 634, "在 Linux 上，从 socket 到 epoll。", 26, MIST),
        txt(84, 690, "非阻塞 I/O · 连接状态机 · 静态文件", 20, MIST, 500, family=MONO),
        chips(80, 980, ["C++17", "Linux", "epoll"], dark=True),
        chips(80, 1040, ["CMake", "课程设计"], dark=True),
        rect(752, 178, 768, 880, "#061b18", rx=17, opacity=0.55),
        rect(740, 164, 780, 880, "#071f1c", rx=17, stroke="rgba(255,255,255,0.18)", sw=1.4),
        rect(740, 164, 780, 64, "#0e2c28", rx=17),
        rect(740, 200, 780, 28, "#0e2c28"),
        circle(772, 196, 6, GOLD),
        circle(794, 196, 6, MIST),
        circle(816, 196, 6, "#607f73"),
        txt(1120, 202, "~/systems/httpd", 15, MIST, 500, family=MONO, anchor="middle"),
    ]
    terminal = [
        ("$ ./httpd --port 8080", WHITE),
        ("listening on 127.0.0.1:8080", "#b9d7c9"),
        ("", WHITE),
        ("accept    fd=8  client=127.0.0.1", MIST),
        ("epoll_wait → 2 events", GOLD),
        ("read      fd=8  bytes=182", PAPER_LIGHT),
        ("parse     GET /notes HTTP/1.1", PAPER_LIGHT),
        ("respond   200 OK  /notes", "#b9d7c9"),
        ("respond   304 Not Modified  /style.css", "#b9d7c9"),
        ("close     fd=8", MIST),
        ("", WHITE),
        ("status    connections=3  uptime=00:04:27", MIST),
    ]
    for index, (value, fill) in enumerate(terminal):
        if value:
            body.append(txt(786, 286 + index * 44, value, 20, fill, 500, family=MONO, spacing=-0.3))
    body.extend(
        [
            rect(786, 900, 688, 96, "rgba(255,255,255,0.05)", rx=10, stroke="rgba(255,255,255,0.16)", sw=1),
            txt(808, 942, "// 读事件：循环读到 EAGAIN", 16, "#b9d7c9", 500, family=MONO),
            txt(808, 972, "// 写事件：只写当前可写的部分", 16, "#b9d7c9", 500, family=MONO),
        ]
    )
    write_project("mini-http-server.svg", "".join(body), seed=12)


def http_server_detail():
    body = [
        rect(0, 0, 1600, 1000, "#e7e2d8"),
        grid_lines(80, 130, 1520, 900, 100, 100, LINE, 0.18),
        detail_base(5, "迷你 HTTP 服务器 / 一次请求"),
        rect(80, 140, 720, 770, "#071f1c", rx=16, stroke="#aeb9af", sw=1.2),
        rect(80, 140, 720, 58, "#0e2c28", rx=16),
        rect(80, 170, 720, 28, "#0e2c28"),
        circle(110, 170, 6, GOLD),
        circle(132, 170, 6, MIST),
        circle(154, 170, 6, "#607f73"),
        txt(440, 176, "server.log", 15, MIST, 500, family=MONO, anchor="middle"),
    ]
    log_lines = [
        ("$ ./httpd --port 8080", WHITE),
        ("epoll_wait → 1 event", GOLD),
        ("accept    fd=8", PAPER_LIGHT),
        ("read      fd=8  bytes=64", PAPER_LIGHT),
        ("read      fd=8  bytes=118", PAPER_LIGHT),
        ("parse     request complete /notes", "#b9d7c9"),
        ("open      public/notes.html", MIST),
        ("sendfile  fd=8  offset=0  count=3482", PAPER_LIGHT),
        ("respond   200 OK  bytes=3482", "#b9d7c9"),
        ("", WHITE),
        ("next      read fd=8  bytes=189", PAPER_LIGHT),
        ("parse     If-None-Match: \"v3\"", "#b9d7c9"),
        ("respond   304 Not Modified", GOLD),
        ("close     fd=8  partial writes=0", MIST),
    ]
    for index, (value, fill) in enumerate(log_lines):
        if value:
            body.append(txt(116, 252 + index * 44, value, 19, fill, 500, family=MONO, spacing=-0.3))
    body.extend(
        [
            rect(840, 140, 680, 248, PAPER_LIGHT, rx=14, stroke="#c9c1b4", sw=1.2),
            txt(872, 184, "请求 / REQUEST", 15, MUTED, 600, family=MONO, spacing=0.6),
            txt(872, 236, "GET /notes HTTP/1.1", 25, PINE, 600, family=MONO, spacing=-0.5),
            txt(872, 278, "Host: localhost:8080", 18, INK_SOFT, 500, family=MONO),
            txt(872, 312, "Connection: keep-alive", 18, INK_SOFT, 500, family=MONO),
            txt(872, 346, "Accept: text/html", 18, INK_SOFT, 500, family=MONO),
            rect(840, 414, 680, 254, PAPER_LIGHT, rx=14, stroke="#c9c1b4", sw=1.2),
            txt(872, 458, "响应 / RESPONSE", 15, MUTED, 600, family=MONO, spacing=0.6),
            txt(872, 508, "HTTP/1.1 200 OK", 25, PINE, 600, family=MONO, spacing=-0.5),
            txt(872, 548, "Content-Type: text/html; charset=utf-8", 17, INK_SOFT, 500, family=MONO),
            txt(872, 582, "Content-Length: 3482", 17, INK_SOFT, 500, family=MONO),
            txt(872, 616, "ETag: \"v3\"", 17, INK_SOFT, 500, family=MONO),
            txt(872, 650, "Connection: keep-alive", 17, INK_SOFT, 500, family=MONO),
            rect(840, 694, 680, 216, "#efe9df", rx=14, stroke="#c9c1b4", sw=1.2),
            txt(872, 736, "第二次请求 / 验证", 15, MUTED, 600, family=MONO, spacing=0.6),
            txt(872, 782, "If-None-Match: \"v3\"", 20, INK, 500, family=MONO),
            txt(1118, 782, "→", 24, PINE, 600, family=MONO),
            txt(1170, 782, "304 Not Modified", 20, PINE, 600, family=MONO),
            txt(872, 818, "正文不重传，只确认资源没有变化。", 18, INK_SOFT),
            txt(872, 874, "半包 / 背压 / 路径规范化 / 超时清理", 16, MUTED, 500, family=MONO),
        ]
    )
    write_project("mini-http-server-detail.svg", "".join(body), 1600, 1000, seed=14)


# 06 — 课程资料问答助手 ---------------------------------------------------------


def qa_cover():
    body = [
        rect(0, 0, 1600, 1200, "#e8e3da"),
        grid_lines(80, 160, 1520, 1120, 100, 100, LINE, 0.25),
        cover_base(6, "AI 应用 / 自主项目 / 开发中", "2026"),
        txt(80, 280, "COURSE ASSISTANT / 06", 20, INK, 600, family=MONO, spacing=1),
        txt(76, 438, "课程资料", 114, INK, 600, spacing=-5),
        txt(76, 574, "问答助手", 114, INK, 600, spacing=-5),
        txt(84, 640, "先找依据，再组织答案。", 26, MUTED),
        txt(84, 690, "检索增强问答 · 引用来源 · 明确拒答", 20, MUTED, 500, family=MONO),
        chips(80, 980, ["Python", "FastAPI", "PostgreSQL"]),
        chips(80, 1040, ["pgvector", "React", "RAG"]),
        rect(740, 170, 780, 880, "#f8f4ec", rx=17, stroke="#c4bcaf", sw=1.4),
        txt(772, 218, "COURSE ASSISTANT", 15, MUTED, 600, family=MONO, spacing=0.8),
        circle(1464, 212, 5, PINE),
        txt(1452, 217, "资料已索引", 15, PINE, 500, anchor="end"),
        line(772, 240, 1488, 240, LINE, 1, 0.8),
        rect(966, 272, 510, 78, PINE, rx=20),
        txt(992, 320, "进程调度有哪些常见算法？", 23, WHITE, 500),
        rect(776, 390, 700, 318, "#fffdf8", rx=15, stroke="#d3ccbf", sw=1.2),
        txt(806, 430, "回答 / 基于 3 条检索片段", 14, MUTED, 600, family=MONO, spacing=0.4),
        txt(806, 480, "常见调度算法", 28, INK, 600),
        txt(806, 524, "先来先服务（FCFS）", 21, INK_SOFT),
        txt(806, 562, "最短作业优先（SJF）", 21, INK_SOFT),
        txt(806, 600, "时间片轮转（RR） · 优先级调度", 21, INK_SOFT),
        txt(806, 649, "目标不同，选择也不同：响应时间、吞吐量、公平性。", 18, MUTED),
        rect(806, 666, 42, 26, "#e5dfd2", rx=6),
        txt(827, 684, "[1]", 14, PINE, 600, anchor="middle", family=MONO),
        rect(856, 666, 42, 26, "#e5dfd2", rx=6),
        txt(877, 684, "[2]", 14, PINE, 600, anchor="middle", family=MONO),
        txt(772, 772, "检索片段 / SOURCES", 14, MUTED, 600, family=MONO, spacing=0.4),
        rect(772, 792, 324, 200, "#f0ebe1", rx=12, stroke="#d1c9bb"),
        txt(796, 830, "课件 3.2 · 第 18 页", 16, PINE, 600, family=MONO),
        rect(796, 852, 260, 8, "#c7c0b2", rx=4),
        rect(796, 876, 220, 8, "#c7c0b2", rx=4),
        rect(796, 900, 250, 8, "#c7c0b2", rx=4),
        txt(796, 958, "相似度 0.84", 14, MUTED, 500, family=MONO),
        rect(1110, 792, 338, 200, "#f0ebe1", rx=12, stroke="#d1c9bb"),
        txt(1134, 830, "实验说明 · 第 4 页", 16, PINE, 600, family=MONO),
        rect(1134, 852, 268, 8, "#c7c0b2", rx=4),
        rect(1134, 876, 238, 8, "#c7c0b2", rx=4),
        rect(1134, 900, 262, 8, "#c7c0b2", rx=4),
        txt(1134, 958, "相似度 0.79", 14, MUTED, 500, family=MONO),
    ]
    write_project("course-qa-assistant.svg", "".join(body), seed=15)


def qa_detail():
    body = [
        rect(0, 0, 1600, 1000, "#e8e3da"),
        grid_lines(80, 130, 1520, 900, 100, 100, LINE, 0.18),
        detail_base(6, "课程资料问答助手 / 引用与检索"),
        rect(80, 140, 840, 760, "#f8f4ec", rx=16, stroke="#c8c0b3", sw=1.3),
        txt(112, 188, "问题 / QUESTION", 14, MUTED, 600, family=MONO, spacing=0.5),
        rect(112, 210, 776, 72, PINE, rx=18),
        txt(140, 256, "进程调度有哪些常见算法？", 24, WHITE, 500),
        line(112, 314, 888, 314, LINE, 1, 0.8),
        txt(112, 352, "回答 / ANSWER", 14, MUTED, 600, family=MONO, spacing=0.5),
        txt(112, 402, "常见的有先来先服务（FCFS）、最短作业优先（SJF）", 23, INK, 500),
        txt(112, 440, "和时间片轮转（RR）。如果更关注响应时间，时间片", 23, INK, 500),
        txt(112, 478, "轮转通常更合适 [1]；如果作业长度已知且关注平均", 23, INK, 500),
        txt(112, 516, "等待时间，SJF 往往更优 [2]。", 23, INK, 500),
        rect(112, 548, 50, 32, "#e4ded1", rx=7),
        txt(137, 570, "[1]", 16, PINE, 600, anchor="middle", family=MONO),
        rect(172, 548, 50, 32, "#e4ded1", rx=7),
        txt(197, 570, "[2]", 16, PINE, 600, anchor="middle", family=MONO),
        rect(112, 620, 776, 196, "#f0ebe1", rx=12, stroke="#d1c9bb"),
        txt(136, 658, "回答后检查 / 后端", 14, MUTED, 600, family=MONO, spacing=0.4),
        txt(136, 700, "引用编号必须存在于本次检索片段中：2 / 2 通过", 20, INK_SOFT, 600),
        txt(136, 738, "如果最高相似度低于阈值，或片段不覆盖关键实体：", 18, MUTED),
        txt(136, 772, "→ 明确说明资料里没有答案，不使用模型猜测。", 19, PINE, 600),
        txt(112, 864, "每个编号都可以回看原文。", 18, MUTED),
        rect(960, 140, 560, 760, "#f3efe6", rx=16, stroke="#c8c0b3", sw=1.3),
        txt(992, 190, "检索片段 / SOURCES", 14, MUTED, 600, family=MONO, spacing=0.5),
        rect(992, 220, 496, 310, "#fffdf8", rx=13, stroke="#d4cdc0", sw=1.2),
        txt(1020, 262, "片段 01 · 课件 3.2 · 第 18 页", 17, PINE, 600, family=MONO),
        txt(1020, 306, "时间片轮转（Round Robin）适合", 21, INK_SOFT),
        txt(1020, 342, "分时系统。每个进程获得一个时间片，", 21, INK_SOFT),
        txt(1020, 378, "时间片用完即回到就绪队列；", 21, INK_SOFT),
        txt(1020, 414, "它更关注响应时间与公平性。", 21, INK_SOFT),
        rect(1014, 292, 220, 34, "#e6d8bd", rx=5, opacity=0.6),
        txt(1020, 466, "命中 1 个查询关键词 · 相似度 0.84", 15, MUTED, 500, family=MONO),
        rect(992, 548, 496, 288, "#fffdf8", rx=13, stroke="#d4cdc0", sw=1.2),
        txt(1020, 590, "片段 02 · 实验说明 · 第 4 页", 17, PINE, 600, family=MONO),
        txt(1020, 634, "最短作业优先（Shortest Job First）", 21, INK_SOFT),
        txt(1020, 670, "优先运行估计执行时间最短的作业。", 21, INK_SOFT),
        txt(1020, 706, "作业长度已知且以平均等待时间为", 21, INK_SOFT),
        txt(1020, 742, "目标时，SJF 通常更优。", 21, INK_SOFT),
        txt(1020, 804, "命中 2 个查询关键词 · 相似度 0.79", 15, MUTED, 500, family=MONO),
        txt(992, 870, "检索 3 条 / 引用 2 条 / 阈值 0.62", 15, MUTED, 500, family=MONO),
    ]
    write_project("course-qa-assistant-detail.svg", "".join(body), 1600, 1000, seed=16)


# 技术笔记示意图 -----------------------------------------------------------------


def note_react():
    body = [
        rect(0, 0, 1600, 1000, "#e8e4db"),
        grid_lines(80, 130, 1520, 900, 100, 100, LINE, 0.24),
        txt(80, 74, "TECH NOTES / REACT", 17, MUTED, 600, family=MONO, spacing=1),
        txt(78, 158, "一次更新，经过三次工作", 54, INK, 600, spacing=-1.5),
        txt(80, 200, "重渲染只是中间那一步；真正慢在哪里，需要测量。", 22, MUTED),
    ]
    titles = ["触发", "重渲染", "提交"]
    descs = [
        ("state / props / context", "变化先排队，再调度。"),
        ("组件函数再次执行", "拿到新的元素描述。"),
        ("只更新变化的 DOM", "React 比较前后两棵树。"),
    ]
    for index, x in enumerate([80, 580, 1080]):
        y = 250
        body.append(rect(x, y, 440, 400, "#f8f4ec", rx=16, stroke="#c7bfb2", sw=1.3))
        body.append(txt(x + 32, y + 56, f"0{index + 1}", 18, MUTED, 600, family=MONO, spacing=0.6))
        body.append(txt(x + 32, y + 120, titles[index], 42, INK, 600, spacing=-1))
        body.append(txt(x + 32, y + 168, descs[index][0], 20, PINE, 600, family=MONO, spacing=-0.4))
        body.append(txt(x + 32, y + 208, descs[index][1], 20, MUTED))
        if index < 2:
            body.append(line(x + 444, y + 200, x + 492, y + 200, INK, 2, 0.45))
            body.append(path(f"M {x + 482} {y + 193} L {x + 494} {y + 200} L {x + 482} {y + 207}", "none", INK, 2, 0.6))
    # state -> render
    for index, value in enumerate(["x", "y", "z"]):
        body.append(rect(120 + index * 92, 460, 62, 44, "#e4ded1", rx=8, stroke="#cfc7ba"))
        body.append(txt(151 + index * 92, 489, value, 18, INK_SOFT, 600, family=MONO, anchor="middle"))
    body.append(txt(132, 550, "新的状态快照", 16, MUTED, 500, family=MONO))
    # render -> elements
    for index, width in enumerate([310, 270, 330, 220]):
        body.append(rect(612, 450 + index * 33, width, 12, "#c9c1b4" if index != 1 else PINE, rx=6, opacity=0.85))
    body.extend([txt(612, 600, "<Profile user={user} />", 18, PINE, 600, family=MONO)])
    # DOM commit
    for index, width in enumerate([320, 280, 240]):
        body.append(rect(1112, 450 + index * 42, width, 18, "#e4ded1" if index != 1 else "#e6d6b8", rx=5, stroke="#c8bea9" if index == 1 else "none"))
    body.append(txt(1112, 610, "仅变化的节点被写入", 16, MUTED, 500, family=MONO))
    body.extend(
        [
            rect(80, 710, 1440, 170, PINE_DEEP, rx=15),
            txt(116, 776, "重渲染 ≠ DOM 更新", 42, WHITE, 600, spacing=-1),
            txt(116, 826, "先用 Profiler 找到昂贵的提交，再决定移动状态，或做记忆化。", 22, MIST),
            txt(1400, 828, "MEASURE FIRST", 16, GOLD, 500, family=MONO, anchor="end", spacing=1.2),
        ]
    )
    write_note("react-rerender.svg", "".join(body), seed=21)


def note_git():
    body = [
        rect(0, 0, 1600, 1000, "#e9e5dc"),
        grid_lines(80, 130, 1520, 900, 100, 100, LINE, 0.22),
        txt(80, 74, "TECH NOTES / GIT", 17, MUTED, 600, family=MONO, spacing=1),
        txt(78, 158, "一条主线，短分支", 54, INK, 600, spacing=-1.5),
        txt(80, 200, "提交描述完整的小变化，功能分支尽快回到可运行的主线。", 22, MUTED),
    ]
    # branch graph
    body.append("<defs><marker id=\"branch-arrow\" markerWidth=\"10\" markerHeight=\"10\" refX=\"8\" refY=\"5\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 Z\" fill=\"#143d36\"/></marker></defs>")
    body.extend(
        [
            path("M 120 610 H 1500", "none", INK, 4, 0.35),
            path("M 380 610 C 510 610 500 390 630 390 H 1000 C 1120 390 1110 610 1230 610", "none", PINE, 5, 0.9),
            rect(120, 512, 88, 34, "#e1ebe5", rx=17),
            txt(164, 535, "main", 16, PINE, 600, anchor="middle", family=MONO),
            rect(630, 318, 300, 36, "#e4eee8", rx=18, stroke="#bcd0c5"),
            txt(780, 343, "feat/project-filter", 17, PINE, 600, anchor="middle", family=MONO),
        ]
    )
    main_commits = [(180, "3f2a1c"), (300, "7d8b0e"), (380, "c41a92"), (760, "e8f21b"), (1010, "a62d70"), (1230, "merge 4b19e0"), (1380, "6d93af"), (1490, "0c84d1")]
    for x, label in main_commits:
        merge = label.startswith("merge")
        fill = GOLD if merge else "#e9e5dc"
        body.append(circle(x, 610, 15 if merge else 11, fill, INK, 4))
        body.append(txt(x, 678, label, 13, "#6d542f" if merge else MUTED, 500, family=MONO, anchor="middle"))
    for x, label in [(630, "f18c3d"), (820, "b904e7"), (1000, "5a2d8c")]:
        body.append(circle(x, 390, 12, PINE, "#e9e5dc", 3))
        body.append(txt(x, 354, label, 13, MUTED, 500, family=MONO, anchor="middle"))
    body.extend(
        [
            txt(520, 710, "fork", 14, MUTED, 500, family=MONO, anchor="middle"),
            txt(1110, 710, "合并前：类型检查 + 测试 + 构建", 16, INK_SOFT, 500, family=MONO, anchor="middle"),
            txt(120, 790, "每次提交都能单独解释，也更容易回退。", 19, MUTED),
        ]
    )
    cards = [
        ("提交小", "一个提交说明一件事"),
        ("分支短", "从最新主线分出，尽早同步"),
        ("先验证", "合并前运行类型、测试与构建"),
    ]
    for index, (title, detail) in enumerate(cards):
        x = 80 + index * 490
        body.append(rect(x, 830, 460, 100, "#f8f4ec", rx=12, stroke="#ccc4b7"))
        body.append(txt(x + 28, 876, title, 25, INK, 600))
        body.append(txt(x + 28, 908, detail, 18, MUTED))
    write_note("git-workflow.svg", "".join(body), seed=22)


def note_http():
    body = [
        rect(0, 0, 1600, 1000, "#e8e4db"),
        grid_lines(80, 130, 1520, 900, 100, 100, LINE, 0.22),
        txt(80, 74, "TECH NOTES / HTTP", 17, MUTED, 600, family=MONO, spacing=1),
        txt(78, 158, "新鲜度 → 验证 → 复用", 54, INK, 600, spacing=-1.5),
        txt(80, 200, "先看还能不能直接用；不能时，只问一句有没有变化。", 22, MUTED),
        "<defs><marker id=\"cache-arrow\" markerWidth=\"10\" markerHeight=\"10\" refX=\"8\" refY=\"5\" orient=\"auto\"><path d=\"M0,0 L10,5 L0,10 Z\" fill=\"#143d36\"/></marker></defs>",
    ]
    boxes = [
        ("浏览器缓存", "BROWSER", "private cache", "max-age / ETag", 80, "#f8f4ec"),
        ("共享缓存", "CDN / PROXY", "shared cache", "s-maxage / public", 590, "#f2ede3"),
        ("源站", "ORIGIN", "source of truth", "ETag / Last-Modified", 1100, "#e4eee8"),
    ]
    for title, tag, desc, policy, x, fill in boxes:
        body.extend(
            [
                rect(x, 270, 420, 280, fill, rx=16, stroke="#c6beb0", sw=1.3),
                txt(x + 30, 318, tag, 15, MUTED, 600, family=MONO, spacing=0.8),
                txt(x + 30, 378, title, 34, INK, 600, spacing=-0.5),
                txt(x + 30, 426, desc, 19, MUTED),
                line(x + 30, 458, x + 390, 458, LINE, 1, 0.8),
                txt(x + 30, 502, policy, 17, PINE, 500, family=MONO),
            ]
        )
    body.extend(
        [
            line(510, 356, 580, 356, PINE, 2, 0.8),
            path("M 568 346 L 580 356 L 568 366", "none", PINE, 2, 0.8),
            txt(545, 338, "请求", 16, MUTED, 500, anchor="middle"),
            line(1020, 356, 1090, 356, PINE, 2, 0.8),
            path("M 1078 346 L 1090 356 L 1078 366", "none", PINE, 2, 0.8),
            txt(1055, 338, "回源", 16, MUTED, 500, anchor="middle"),
            line(1100, 486, 1000, 486, GOLD, 2.5, 0.9),
            path("M 1012 476 L 1000 486 L 1012 496", "none", GOLD, 2.5, 0.9),
            txt(1050, 518, "304 · 只验证", 16, "#6d542f", 600, anchor="middle"),
            line(590, 486, 490, 486, GOLD, 2.5, 0.9),
            path("M 502 476 L 490 486 L 502 496", "none", GOLD, 2.5, 0.9),
            txt(545, 518, "复用", 16, "#6d542f", 600, anchor="middle"),
            rect(80, 620, 710, 200, PINE_DEEP, rx=13),
            txt(112, 664, "响应头 / RESPONSE", 14, MIST, 500, family=MONO, spacing=0.6),
            txt(112, 712, "Cache-Control: public, max-age=3600", 22, WHITE, 500, family=MONO, spacing=-0.4),
            txt(112, 754, "ETag: \"v3\"", 22, GOLD, 500, family=MONO, spacing=-0.4),
            txt(112, 792, "stale-while-revalidate=60", 19, "#b9d7c9", 500, family=MONO),
            txt(830, 670, "带哈希的静态资源", 23, INK, 600),
            txt(830, 710, "可以长期缓存：文件名变了，", 20, MUTED),
            txt(830, 744, "内容才会变。", 20, MUTED),
            txt(830, 796, "入口 HTML 则应短缓存或每次验证。", 20, PINE, 600),
            txt(80, 880, "fresh = 直接用　　stale = 先验证　　no-store = 不保存", 20, MUTED, 500, family=MONO),
        ]
    )
    write_note("http-caching.svg", "".join(body), seed=23)


def note_structures():
    body = [
        rect(0, 0, 1600, 1000, "#e9e5dc"),
        grid_lines(80, 130, 1520, 900, 100, 100, LINE, 0.22),
        txt(80, 74, "TECH NOTES / DATA STRUCTURES", 17, MUTED, 600, family=MONO, spacing=1),
        txt(78, 158, "先问：最频繁的操作是什么？", 54, INK, 600, spacing=-1.5),
        txt(80, 200, "结构是为操作服务的。复杂度是起点，不变量和边界条件同样重要。", 22, MUTED),
    ]
    panels = [(80, "动态数组", "按索引随机访问"), (590, "二叉堆", "不断取当前最优"), (1100, "有序映射", "范围与前驱后继")]
    for index, (x, title, subtitle) in enumerate(panels):
        body.extend(
            [
                rect(x, 250, 420, 530, "#f8f4ec", rx=16, stroke="#c7bfb2", sw=1.3),
                txt(x + 30, 304, f"0{index + 1}", 16, MUTED, 600, family=MONO),
                txt(x + 30, 358, title, 33, INK, 600, spacing=-0.7),
                txt(x + 30, 394, subtitle, 18, MUTED),
                line(x + 30, 418, x + 390, 418, LINE, 1, 0.8),
            ]
        )
    # array
    for index, value in enumerate([64, 31, 88, 12, 47, 93]):
        x = 112 + index * 59
        fill = PINE if index in (2, 3) else "#e4ded1"
        text = WHITE if index in (2, 3) else INK
        body.append(rect(x, 494, 56, 64, fill, rx=7, stroke="#b8b0a2" if index not in (2, 3) else "none", sw=1))
        body.append(txt(x + 28, 538, value, 21, text, 600, family=MONO, anchor="middle"))
    body.extend(
        [
            txt(110, 612, "a[i] → O(1)", 19, PINE, 600, family=MONO),
            txt(110, 672, "连续内存，尾部追加均摊 O(1)；", 18, MUTED),
            txt(110, 704, "中间插入需要搬移元素。", 18, MUTED),
        ]
    )
    # heap
    nodes = [(4, 800, 478, 27), (7, 720, 574, 25), (6, 880, 574, 25), (9, 680, 668, 23), (8, 760, 668, 23), (11, 880, 668, 23), (10, 940, 668, 23)]
    positions = {value: (x, y) for value, x, y, _ in nodes}
    for value, x, y, radius in nodes:
        parent = {7: 4, 6: 4, 9: 7, 8: 7, 11: 6, 10: 6}.get(value)
        if parent is not None:
            px, py = positions[parent]
            body.append(line(px, py, x, y, PINE, 3, 0.45))
    for value, x, y, radius in nodes:
        body.append(circle(x, y, radius, PINE if value == 4 else "#e4eee8", WHITE if value == 4 else PINE, 2))
        body.append(txt(x, y + 6, value, 19, WHITE if value == 4 else PINE, 600, family=MONO, anchor="middle"))
    body.extend(
        [
            txt(620, 734, "极值 O(1)，插入 / 删除 O(log n)", 18, PINE, 600, family=MONO),
            txt(624, 760, "父子偏序，不是完全排序。", 18, MUTED),
        ]
    )
    # ordered map
    map_nodes = [(40, 1310, 484), (20, 1220, 574), (60, 1400, 574), (10, 1174, 668), (30, 1264, 668), (50, 1354, 668), (70, 1444, 668)]
    pos = {value: (x, y) for value, x, y in map_nodes}
    for value, x, y in map_nodes:
        parent = {20: 40, 60: 40, 10: 20, 30: 20, 50: 60, 70: 60}.get(value)
        if parent is not None:
            px, py = pos[parent]
            body.append(line(px, py, x, y, PINE, 3, 0.45))
    for value, x, y in map_nodes:
        body.append(circle(x, y, 25, "#e4eee8", PINE, 2))
        body.append(txt(x, y + 6, value, 19, PINE, 600, family=MONO, anchor="middle"))
    body.extend(
        [
            txt(1130, 734, "按 key 有序，O(log n)", 18, PINE, 600, family=MONO),
            txt(1134, 760, "范围视图与前驱后继都自然。", 18, MUTED),
            txt(80, 864, "选型从操作出发，验证从不变量和边界出发。", 29, INK, 600, spacing=-0.5),
            txt(1520, 864, "TIME × SPACE × ORDER", 15, MUTED, 500, family=MONO, anchor="end", spacing=0.8),
        ]
    )
    write_note("data-structures.svg", "".join(body), seed=24)


def main():
    campus_market_cover()
    campus_market_detail()
    knowledge_graph_cover()
    knowledge_graph_detail()
    blog_cover()
    blog_detail()
    algorithm_cover()
    algorithm_detail()
    http_server_cover()
    http_server_detail()
    qa_cover()
    qa_detail()
    note_react()
    note_git()
    note_http()
    note_structures()
    print("Generated 6 project covers, 6 detail illustrations, and 4 note diagrams.")


if __name__ == "__main__":
    main()
