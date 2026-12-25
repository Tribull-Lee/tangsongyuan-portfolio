import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { ProjectStatusBadge } from "../components/ProjectStatusBadge";
import { Seo } from "../components/Seo";
import { StackPills } from "../components/StackPills";
import { TagList } from "../components/TagList";
import {
  getAdjacentProjects,
  getProjectBySlug,
  projects,
} from "../content/projects";
import { isExternalHref, padIndex } from "../lib/utils";
import NotFoundPage from "./NotFoundPage";

type ProjectSectionProps = {
  index: string;
  label: string;
  title: string;
  children: ReactNode;
};

function ProjectSection({
  index,
  label,
  title,
  children,
}: ProjectSectionProps) {
  return (
    <section className="grid gap-4 border-t border-line py-9 sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:gap-7">
      <p className="eyebrow">
        {index} / {label}
      </p>
      <div>
        <h2 className="font-display text-[clamp(1.7rem,2.7vw,2.3rem)] font-medium leading-tight tracking-[-0.035em] text-ink">
          {title}
        </h2>
        <div className="mt-4 text-base leading-[2] text-ink-soft">{children}</div>
      </div>
    </section>
  );
}

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const project = getProjectBySlug(slug);

  if (!project) return <NotFoundPage variant="project" />;

  const index = projects.findIndex((item) => item.slug === project.slug);
  const { previous, next } = getAdjacentProjects(project.slug);

  return (
    <article>
      <Seo
        title={project.title}
        description={`${project.summary} ${project.year} 年，${project.role}。`}
        path={`/projects/${project.slug}`}
        image={project.cover}
        type="article"
      />

      <header className="site-container pb-14 pt-10 sm:pb-20 sm:pt-14">
        <Link to="/projects" className="link-quiet">
          <span aria-hidden="true">←</span>
          返回项目列表
        </Link>

        <p className="mt-8 font-mono text-[11px] leading-6 tracking-[0.08em] text-ink-muted">
          ~/projects/{project.slug}
        </p>

        <div className="mt-6 grid gap-8 border-b border-line pb-12 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-8">
            <p className="eyebrow">
              {padIndex(index + 1)} / {project.tags[0]} / {project.year}
            </p>
            <h1 className="display-title mt-6 text-[clamp(2.9rem,7vw,6.8rem)] leading-[1.05]">
              {project.titleLines
                ? project.titleLines.map((line) => (
                    <span key={line} className="inline-block">
                      {line}
                    </span>
                  ))
                : project.title}
            </h1>
          </div>
          <div className="lg:col-span-4 lg:justify-self-end lg:pb-2">
            <p className="max-w-md text-base leading-[1.9] text-ink-soft">
              {project.summary}
            </p>
            <div className="mt-5">
              <ProjectStatusBadge status={project.status} />
            </div>
          </div>
        </div>
      </header>

      <div className="site-container">
        <img
          src={project.cover}
          alt={project.coverAlt}
          width={1600}
          height={1200}
          fetchPriority="high"
          decoding="async"
          className="aspect-[16/10] h-auto w-full object-cover"
        />
      </div>

      <div className="site-container mt-12 grid grid-cols-1 gap-12 pb-16 sm:mt-16 sm:pb-24 lg:grid-cols-12 lg:gap-10">
        <aside className="min-w-0 lg:col-span-3">
          <h2 className="eyebrow">项目信息</h2>
          <dl className="mt-6 space-y-5 border-t border-line pt-5 text-sm leading-7">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                年份
              </dt>
              <dd className="mt-0.5 text-ink-soft">{project.year}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                角色
              </dt>
              <dd className="mt-0.5 text-ink-soft">{project.role}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                状态
              </dt>
              <dd className="mt-1.5">
                <ProjectStatusBadge status={project.status} />
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                技术栈
              </dt>
              <dd className="mt-2">
                <StackPills
                  items={project.stack}
                  label={`${project.title}技术栈`}
                />
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                分类标签
              </dt>
              <dd className="mt-1.5">
                <TagList tags={project.tags} />
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap gap-3 lg:flex-col lg:items-start">
            {project.links.map((link) => {
              const external = isExternalHref(link.url);
              return (
                <a
                  key={link.label}
                  href={link.url}
                  {...(external
                    ? { target: "_blank", rel: "noreferrer" }
                    : {})}
                  aria-label={`${link.label}：${project.title}${external ? "（在新窗口打开）" : ""}`}
                  className="link-quiet"
                >
                  {link.label}
                  {external && <span aria-hidden="true">↗</span>}
                </a>
              );
            })}
          </div>
        </aside>

        <div className="min-w-0 lg:col-span-8 lg:col-start-5">
          <ProjectSection index="01" label="背景" title="从什么问题出发">
            <p>{project.background}</p>
          </ProjectSection>

          <section className="grid gap-4 border-t border-line py-9 sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:gap-7">
            <p className="eyebrow">02 / 技术选型</p>
            <div>
              <h2 className="font-display text-[clamp(1.7rem,2.7vw,2.3rem)] font-medium leading-tight tracking-[-0.035em] text-ink">
                在约束里做选择
              </h2>
              <ol className="mt-5">
                {project.choices.map((choice, choiceIndex) => (
                  <li
                    key={choice.title}
                    className="border-t border-line py-5 first:border-t-0 first:pt-0 last:pb-0"
                  >
                    <p className="font-mono text-[10px] leading-5 tracking-[0.1em] text-ink-muted">
                      {padIndex(choiceIndex + 1)}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-medium leading-snug tracking-[-0.025em] text-ink">
                      {choice.title}
                    </h3>
                    <p className="mt-2 text-[15px] leading-[1.9] text-ink-soft">
                      {choice.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <ProjectSection index="03" label="核心难点" title="卡在哪里">
            <p>{project.challenge}</p>
          </ProjectSection>

          <ProjectSection index="04" label="解决方案" title="如何解决">
            <p>{project.solution}</p>
          </ProjectSection>

          <ProjectSection index="05" label="复盘" title="回头看">
            <p>{project.reflection}</p>
          </ProjectSection>

          <section className="mt-2 border-t border-line pt-9">
            <p className="eyebrow">代码片段</p>
            <h2 className="mt-4 font-display text-[clamp(1.7rem,2.7vw,2.3rem)] font-medium leading-tight tracking-[-0.035em] text-ink">
              关键实现
            </h2>
            <div className="code-block mt-5">
              <div className="code-block__bar" aria-hidden="true">
                <span>{project.code.filename}</span>
                <span>{project.code.language}</span>
              </div>
              <pre
                tabIndex={0}
                role="region"
                aria-label={`${project.code.filename} 代码片段`}
              >
                <code>{project.code.code}</code>
              </pre>
            </div>
          </section>
        </div>
      </div>

      {project.gallery.length > 0 && (
        <section
          aria-label="项目图版"
          className="site-container border-t border-line py-12 sm:py-16"
        >
          <p className="eyebrow">图版 / 界面示意</p>
          <div
            className={`mt-7 grid gap-x-8 gap-y-10 ${
              project.gallery.length > 1 ? "md:grid-cols-2" : ""
            }`}
          >
            {project.gallery.map((item) => (
              <figure key={item.src}>
                <img
                  src={item.src}
                  alt={item.alt}
                  width={1600}
                  height={1000}
                  loading="lazy"
                  decoding="async"
                  className={`aspect-[16/10] h-auto w-full border border-ink/10 ${
                    item.fit === "contain"
                      ? "bg-paper-soft object-contain"
                      : "object-cover"
                  }`}
                />
                <figcaption className="mt-3 text-xs leading-6 tracking-[0.04em] text-ink-muted">
                  {item.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <nav
        aria-label="项目导航"
        className="mt-8 border-t border-line sm:mt-12"
      >
        <div className="site-container grid sm:grid-cols-2">
          {previous && (
            <Link
              to={`/projects/${previous.slug}`}
              className="group flex flex-col gap-2 border-b border-line py-10 transition-opacity duration-300 hover:opacity-60 sm:border-b-0 sm:border-r sm:pr-8"
            >
              <span className="eyebrow">上一个项目</span>
              <span className="font-display text-3xl font-medium leading-tight tracking-[-0.035em] text-ink">
                {previous.title}
              </span>
            </Link>
          )}
          {next && (
            <Link
              to={`/projects/${next.slug}`}
              className="group flex flex-col gap-2 border-b border-line py-10 transition-opacity duration-300 hover:opacity-60 sm:col-start-2 sm:items-end sm:justify-self-end sm:border-b-0 sm:pl-8 sm:text-right"
            >
              <span className="eyebrow">下一个项目</span>
              <span className="font-display text-3xl font-medium leading-tight tracking-[-0.035em] text-ink">
                {next.title}
              </span>
            </Link>
          )}
        </div>
      </nav>
    </article>
  );
}
