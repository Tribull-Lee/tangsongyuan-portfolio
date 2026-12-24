import { Link } from "react-router-dom";
import { Seo } from "../components/Seo";
import { site } from "../content/site";

type NotFoundPageProps = {
  variant?: "page" | "project" | "note" | "essay";
};

const copyByVariant = {
  page: {
    title: "这条路径还没有内容。",
    description:
      "你访问的地址不存在，或者页面已经搬到了别处。可以回到首页，或从项目列表继续浏览。",
  },
  project: {
    title: "这个项目暂时没有找到。",
    description:
      "你寻找的项目可能已经更换了地址，或尚未发布。不妨回到项目列表，看看其他作品。",
  },
  note: {
    title: "这篇笔记暂时没有找到。",
    description:
      "你寻找的笔记可能已经更换了地址，或还没有公开。可以回到首页，或从项目列表继续浏览。",
  },
  essay: {
    title: "这篇随笔暂时没有找到。",
    description:
      "你寻找的随笔可能已经更换了地址，或还没有公开。可以回到首页，或从项目列表继续浏览。",
  },
} as const;

export default function NotFoundPage({ variant = "page" }: NotFoundPageProps) {
  const copy = copyByVariant[variant];
  return (
    <>
      <Seo
        title="页面未找到"
        description={`你访问的页面不存在或已移动。返回${site.name}的首页，或继续浏览项目。`}
        noIndex
      />
      <section className="site-container overflow-hidden pb-20 pt-12 sm:pb-28 sm:pt-16 lg:pb-36 lg:pt-20">
        <div className="font-mono text-[11px] leading-6 tracking-[0.06em] text-ink-muted">
          <p className="text-ink">404 · 页面未找到</p>
          <p className="mt-1">$ route not found</p>
        </div>
        <p
          aria-hidden="true"
          className="pointer-events-none mt-4 select-none font-display text-[clamp(8rem,26vw,24rem)] font-semibold leading-[0.8] tracking-[-0.085em] text-[#868176]"
        >
          404
        </p>
        <div className="mt-6 max-w-2xl sm:ml-[8%]">
          <h1 className="display-title text-[clamp(2.6rem,5.3vw,5.2rem)] leading-[1.14]">
            {copy.title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-[1.95] text-ink-soft">
            {copy.description}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/" className="btn-primary">
              返回首页
            </Link>
            <Link to="/projects" className="btn-secondary">
              查看项目
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
