import { Link } from "react-router-dom";
import type { Project } from "../content/projects";
import { isExternalHref, padIndex } from "../lib/utils";
import { ProjectStatusBadge } from "./ProjectStatusBadge";
import { StackPills } from "./StackPills";
import { TagList } from "./TagList";

type ProjectCardProps = {
  project: Project;
  index: number;
  titleAs?: "h2" | "h3";
  priority?: boolean;
  className?: string;
};

export function ProjectCard({
  project,
  index,
  titleAs = "h2",
  priority = false,
  className = "",
}: ProjectCardProps) {
  const Heading = titleAs;
  return (
    <article
      data-status={project.status}
      className={`group border-t border-line pt-5 ${className}`}
    >
      <Link
        to={`/projects/${project.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className="block overflow-hidden bg-paper-deep"
      >
        <img
          src={project.cover}
          alt={project.coverAlt}
          width={1600}
          height={1200}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="aspect-[4/3] h-auto w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
        />
      </Link>

      <div className="mt-5 flex items-center justify-between gap-4">
        <ProjectStatusBadge status={project.status} />
        <p className="font-mono text-[11px] font-medium leading-5 tracking-[0.08em] text-ink-muted">
          {padIndex(index + 1)} <span aria-hidden="true">/</span> {project.year}
        </p>
      </div>

      <div className="mt-3 flex items-start justify-between gap-5">
        <Heading className="font-display text-[1.75rem] font-medium leading-tight tracking-[-0.035em] text-ink sm:text-[2rem]">
          <Link
            to={`/projects/${project.slug}`}
            className="transition-colors duration-300 hover:text-pine"
          >
            {project.titleLines
              ? project.titleLines.map((line) => (
                  <span key={line} className="inline-block">
                    {line}
                  </span>
                ))
              : project.title}
          </Link>
        </Heading>
        <span
          aria-hidden="true"
          className="mt-1 text-xl leading-none text-ink transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
        >
          ↗
        </span>
      </div>

      <p className="mt-3 max-w-[40rem] text-[15px] leading-[1.85] text-ink-muted">
        {project.summary}
      </p>
      <TagList tags={project.tags} className="mt-4" />
      <StackPills
        items={project.stack}
        label={`${project.title}的技术栈`}
        className="mt-3"
      />

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-xs leading-6">
        {project.links.map((link) => {
          const external = isExternalHref(link.url);
          return (
            <a
              key={link.label}
              href={link.url}
              {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
              aria-label={`${link.label}：${project.title}${external ? "（在新窗口打开）" : ""}`}
              className="link-quiet text-xs"
            >
              {link.label}
              <span aria-hidden="true">↗</span>
            </a>
          );
        })}
        <Link
          to={`/projects/${project.slug}`}
          aria-label={`查看详情：${project.title}`}
          className="link-quiet ml-auto text-xs"
        >
          查看详情
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
