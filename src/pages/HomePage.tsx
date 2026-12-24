import { Link } from "react-router-dom";
import {
  EmptyState,
  ErrorState,
  InlineLoadingState,
  LoadingState,
} from "../components/ContentStates";
import { EssayRow } from "../components/EssayRow";
import { HeroPoster } from "../components/HeroPoster";
import { NoteRow } from "../components/NoteRow";
import { ProjectCard } from "../components/ProjectCard";
import { Seo } from "../components/Seo";
import { StackPills } from "../components/StackPills";
import { essays } from "../content/essays";
import { notes } from "../content/notes";
import { profile } from "../content/profile";
import { featuredProjects } from "../content/projects";
import { site } from "../content/site";
import { useContentQuery } from "../hooks/useContentQuery";

const loadFeaturedProjects = () => featuredProjects.slice(0, 3);
const loadSkillGroups = () => profile.skills;
const loadLatestNotes = () => notes.slice(0, 3);
const loadLatestEssays = () => essays.slice(0, 3);

export default function HomePage() {
  const featured = useContentQuery(
    loadFeaturedProjects,
    "home-featured-projects",
    360,
  );
  const skillGroups = useContentQuery(
    loadSkillGroups,
    "home-skill-groups",
    400,
  );
  const latestNotes = useContentQuery(
    loadLatestNotes,
    "home-latest-notes",
    440,
  );
  const latestEssays = useContentQuery(
    loadLatestEssays,
    "home-latest-essays",
    480,
  );

  return (
    <>
      <Seo
        title={`${site.name}｜${site.major} · ${site.cohort}`}
        description={site.description}
        path="/"
      />

      <HeroPoster />

      <section aria-labelledby="featured-title" className="bg-paper">
        <div className="site-container py-20 sm:py-28 lg:py-36">
          <div className="mb-10 grid gap-6 border-t border-line pt-6 md:grid-cols-12 md:items-end md:gap-8">
            <div className="md:col-span-8">
              <p className="eyebrow">01 / 精选项目</p>
              <h2
                id="featured-title"
                className="display-title mt-5 text-[clamp(2.5rem,5.2vw,4.9rem)]"
              >
                用代码，把想法做成可用的东西。
              </h2>
            </div>
            <div className="md:col-span-4 md:justify-self-end md:pb-1">
              <Link to="/projects" className="link-quiet">
                查看全部项目
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          {featured.status === "loading" && (
            <LoadingState label="正在整理精选项目…" rows={3} />
          )}
          {featured.status === "error" && (
            <ErrorState
              title="精选项目暂时没有加载出来。"
              onRetry={featured.retry}
            />
          )}
          {featured.status === "success" &&
            featured.data &&
            (featured.data.length === 0 ? (
              <EmptyState
                title="项目正在整理中。"
                description="新的项目很快就会出现在这里，也可以先浏览完整的项目列表。"
                action={
                  <Link to="/projects" className="btn-secondary">
                    查看全部项目
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-x-8 gap-y-14 lg:grid-cols-12">
                {featured.data.map((project, index) => (
                  <ProjectCard
                    key={project.slug}
                    project={project}
                    index={index}
                    titleAs="h3"
                    priority={index === 0}
                    className={
                      index === 0
                        ? "lg:col-span-7"
                        : index === 1
                          ? "lg:col-span-5 lg:mt-24"
                          : "lg:col-span-8 lg:col-start-3"
                    }
                  />
                ))}
              </div>
            ))}
        </div>
      </section>

      <section
        aria-labelledby="stack-title"
        className="border-t border-line bg-paper-soft"
      >
        <div className="site-container grid gap-10 py-20 sm:py-28 lg:grid-cols-12 lg:gap-10 lg:py-32">
          <div className="lg:col-span-4">
            <p className="eyebrow">02 / 技术栈</p>
            <h2
              id="stack-title"
              className="display-title mt-5 text-[clamp(2.5rem,4.8vw,4.5rem)]"
            >
              工具箱与基本功。
            </h2>
            <p className="mt-5 max-w-sm text-[15px] leading-[1.9] text-ink-muted">
              从语言、前后端到计算机基础，下面是目前主要使用的工具与正在建立的知识结构。具体到每个项目用了什么，会在项目详情里说明原因。
            </p>
          </div>

          <div
            className="lg:col-span-7 lg:col-start-6"
            aria-live="polite"
          >
            {skillGroups.status === "loading" && (
              <InlineLoadingState label="正在载入技术栈…" rows={4} />
            )}
            {skillGroups.status === "error" && (
              <ErrorState
                title="技术栈暂时没有加载出来。"
                onRetry={skillGroups.retry}
              />
            )}
            {skillGroups.status === "success" &&
              skillGroups.data &&
              (skillGroups.data.length === 0 ? (
                <EmptyState
                  title="技能栈正在整理中。"
                  description="可以去关于页看看教育背景与经历，或者直接浏览项目。"
                />
              ) : (
                <div className="border-b border-line">
                  {skillGroups.data.map((group) => (
                    <div
                      key={group.label}
                      className="grid gap-3 border-t border-line py-5 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:items-start sm:gap-7"
                    >
                      <div>
                        <h3 className="font-display text-xl font-medium leading-snug tracking-[-0.02em] text-ink">
                          {group.label}
                        </h3>
                        <p className="mt-1 font-mono text-[10px] uppercase leading-5 tracking-[0.1em] text-ink-muted">
                          {group.note}
                        </p>
                      </div>
                      <StackPills
                        items={group.items}
                        label={`${group.label}技术栈`}
                      />
                    </div>
                  ))}
                </div>
              ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="notes-home-title"
        className="border-t border-line bg-paper"
      >
        <div className="site-container py-20 sm:py-28 lg:py-36">
          <div className="mb-10 grid gap-6 border-t border-line pt-6 md:grid-cols-12 md:items-end md:gap-8">
            <div className="md:col-span-8">
              <p className="eyebrow">03 / 技术笔记</p>
              <h2
                id="notes-home-title"
                className="display-title mt-5 text-[clamp(2.5rem,5.2vw,4.9rem)]"
              >
                最近写下的技术笔记。
              </h2>
            </div>
            <div className="md:col-span-4 md:justify-self-end md:pb-1">
              <Link to="/notes" className="link-quiet">
                全部笔记
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          {latestNotes.status === "loading" && (
            <LoadingState label="正在翻开最近的技术笔记…" rows={3} />
          )}
          {latestNotes.status === "error" && (
            <ErrorState
              title="最近的技术笔记暂时没有加载出来。"
              onRetry={latestNotes.retry}
            />
          )}
          {latestNotes.status === "success" &&
            latestNotes.data &&
            (latestNotes.data.length === 0 ? (
              <EmptyState
                title="笔记正在整理中。"
                description="下一篇记录很快会出现在这里，也可以先看看全部笔记。"
                action={
                  <Link to="/notes" className="btn-secondary">
                    查看全部笔记
                  </Link>
                }
              />
            ) : (
              <div className="border-b border-line">
                {latestNotes.data.map((note) => (
                  <NoteRow key={note.slug} note={note} titleAs="h3" />
                ))}
              </div>
            ))}
        </div>
      </section>

      <section
        aria-labelledby="essays-home-title"
        className="border-t border-line bg-paper-soft"
      >
        <div className="site-container py-20 sm:py-28 lg:py-36">
          <div className="mb-10 grid gap-6 border-t border-line pt-6 md:grid-cols-12 md:items-end md:gap-8">
            <div className="md:col-span-8">
              <p className="eyebrow">04 / 随笔</p>
              <h2
                id="essays-home-title"
                className="display-title mt-5 text-[clamp(2.5rem,5.2vw,4.9rem)]"
              >
                写代码之外 也写一点生活
              </h2>
            </div>
            <div className="md:col-span-4 md:justify-self-end md:pb-1">
              <Link to="/essays" className="link-quiet">
                全部随笔
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          {latestEssays.status === "loading" && (
            <LoadingState label="正在翻开最近的随笔…" rows={3} />
          )}
          {latestEssays.status === "error" && (
            <ErrorState
              title="最近的随笔暂时没有加载出来。"
              onRetry={latestEssays.retry}
            />
          )}
          {latestEssays.status === "success" &&
            latestEssays.data &&
            (latestEssays.data.length === 0 ? (
              <EmptyState
                title="随笔正在整理中。"
                description="等第一篇随笔写下来，它会出现在这里。"
                action={
                  <Link to="/essays" className="btn-secondary">
                    查看全部随笔
                  </Link>
                }
              />
            ) : (
              <div className="border-b border-line">
                {latestEssays.data.map((essay) => (
                  <EssayRow key={essay.slug} essay={essay} titleAs="h3" />
                ))}
              </div>
            ))}
        </div>
      </section>

      <section
        aria-labelledby="about-home-title"
        className="theme-dark bg-pine-deep text-white"
      >
        <div className="site-container grid gap-10 py-20 sm:py-28 lg:grid-cols-12 lg:gap-10 lg:py-36">
          <div className="lg:col-span-4">
            <p className="eyebrow text-white/75">05 / 关于</p>
          </div>
          <div className="lg:col-span-8">
            <h2
              id="about-home-title"
              className="max-w-4xl font-display text-[clamp(2.3rem,4.6vw,4.8rem)] font-medium leading-[1.25] tracking-[-0.045em] text-white"
            >
              {profile.headline}
            </h2>
            <p className="mt-8 max-w-2xl text-base leading-[1.95] text-white/80">
              {profile.bio.lead}
              {profile.bio.paragraphs[0]}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link
                to="/about"
                className="link-quiet text-white hover:opacity-70"
              >
                关于我
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
