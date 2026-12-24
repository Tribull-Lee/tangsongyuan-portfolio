import {
  EmptyState,
  ErrorState,
  InlineLoadingState,
} from "../components/ContentStates";
import { EmailButton } from "../components/EmailButton";
import { PageIntro } from "../components/PageIntro";
import { ResumeDownload } from "../components/ResumeDownload";
import { Seo } from "../components/Seo";
import { StackPills } from "../components/StackPills";
import { TagList } from "../components/TagList";
import { profile } from "../content/profile";
import { site } from "../content/site";
import { useContentQuery } from "../hooks/useContentQuery";
import { isExternalHref, padIndex } from "../lib/utils";

export default function AboutPage() {
  const education = useContentQuery(
    () => profile.education,
    "about-education",
    220,
  );
  const skills = useContentQuery(() => profile.skills, "about-skills", 260);
  const timeline = useContentQuery(
    () => profile.timeline,
    "about-timeline",
    300,
  );
  const awards = useContentQuery(() => profile.awards, "about-awards", 340);

  return (
    <>
      <Seo
        title="关于"
        description={`关于${site.name}：${site.school}${site.major}专业${site.cohort}本科生，了解教育背景、技能栈、项目与学习时间线。`}
        path="/about"
      />

      <PageIntro
        index="01"
        label="关于"
        title="关于"
        description="一名正在把课堂原理变成作品的计算机专业学生。这里是我的学习背景、技能栈与公开时间线。"
        meta={`${site.school} · ${site.major} · ${site.cohort}`}
      />

      <section
        aria-labelledby="profile-title"
        className="site-container grid gap-12 py-16 sm:py-24 lg:grid-cols-12 lg:gap-10"
      >
        <div className="lg:col-span-5">
          <figure>
            <div className="relative aspect-[4/5] overflow-hidden bg-mist">
              <img
                src={site.hero.portrait}
                alt={site.hero.portraitAlt}
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="mt-4 flex items-center justify-between font-mono text-[10px] leading-6 tracking-[0.08em] text-ink-muted">
              <span>
                {site.nameLatin} <span aria-hidden="true">/</span> {site.year}
              </span>
              <span>{site.location}</span>
            </figcaption>
          </figure>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <p className="eyebrow">自述</p>
          <h2
            id="profile-title"
            className="mt-6 font-display text-[clamp(1.85rem,3.2vw,3rem)] font-medium leading-[1.4] tracking-[-0.04em] text-ink"
          >
            {profile.headline}
          </h2>
          <div className="mt-8 space-y-5 text-base leading-[2] text-ink-soft">
            <p className="text-ink">{profile.bio.lead}</p>
            {profile.bio.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <dl className="mt-10 grid gap-5 border-t border-line pt-6 text-sm leading-7 sm:grid-cols-2">
            <div>
              <dt className="font-mono text-[10px] tracking-[0.12em] text-ink-muted">
                学校 / 专业
              </dt>
              <dd className="mt-1 text-ink-soft">
                {site.school} · {site.major}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] tracking-[0.12em] text-ink-muted">
                届别 / 学历
              </dt>
              <dd className="mt-1 text-ink-soft">
                {site.cohort} · {site.degree}
              </dd>
            </div>
          </dl>

          <div className="mt-10 border-t border-line pt-6">
            <p className="eyebrow">简历</p>
            <div className="mt-4">
              <ResumeDownload />
            </div>
          </div>

          <div className="mt-10 border-t border-line pt-6">
            <p className="eyebrow">在其他地方找到我</p>
            <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-3">
              {site.socials.map((social) => {
                const external = isExternalHref(social.href);
                return (
                  <li key={social.label}>
                    {social.action === "email" ? (
                      <EmailButton className="link-quiet" />
                    ) : (
                      <a
                        href={social.href}
                        {...(external
                          ? { target: "_blank", rel: "noreferrer" }
                          : {})}
                        className="link-quiet"
                      >
                        {social.label}
                        {external && <span aria-hidden="true">↗</span>}
                        {external && (
                          <span className="sr-only">（在新窗口打开）</span>
                        )}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="education-title"
        className="border-t border-line bg-paper-soft"
      >
        <div className="site-container grid gap-10 py-20 sm:py-28 lg:grid-cols-12 lg:gap-10 lg:py-32">
          <div className="lg:col-span-4">
            <p className="eyebrow">02 / 教育背景</p>
            <h2
              id="education-title"
              className="display-title mt-5 text-[clamp(2.5rem,4.5vw,4.2rem)]"
            >
              教育背景。
            </h2>
            <p className="mt-5 max-w-xs text-[15px] leading-[1.9] text-ink-muted">
              把课程学习当作地基，而不是清单。下面是在读信息与正在学习的主要课程方向。
            </p>
          </div>

          <div className="lg:col-span-7 lg:col-start-6" aria-live="polite">
            {education.status === "loading" && (
              <InlineLoadingState label="正在载入教育背景…" rows={2} />
            )}
            {education.status === "error" && (
              <ErrorState
                title="教育背景暂时没有加载出来。"
                onRetry={education.retry}
              />
            )}
            {education.status === "success" &&
              education.data &&
              (education.data.length === 0 ? (
                <EmptyState
                  title="教育背景暂时为空。"
                  description="请稍后再来，或先通过邮箱与我联系。"
                />
              ) : (
                <div className="border-b border-line">
                  {education.data.map((item) => (
                    <div key={`${item.period}-${item.school}`}>
                      <div className="border-t border-line py-7">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p className="font-mono text-[11px] font-medium leading-6 tracking-[0.08em] text-ink-muted">
                              {item.period}
                            </p>
                            <h3 className="mt-3 font-display text-3xl font-medium leading-tight tracking-[-0.035em] text-ink">
                              {item.school}
                            </h3>
                            <p className="mt-2 text-base leading-7 text-ink-soft">
                              {item.major} · {item.degree}
                            </p>
                          </div>
                          <p className="font-mono text-[11px] leading-6 tracking-[0.06em] text-ink-muted">
                            {item.location}
                          </p>
                        </div>
                        {item.courses.length > 0 && (
                          <div className="mt-6 grid gap-3 sm:grid-cols-[7rem_minmax(0,1fr)]">
                            <p className="font-mono text-[10px] uppercase leading-5 tracking-[0.12em] text-ink-muted">
                              核心课程
                            </p>
                            <StackPills
                              items={item.courses}
                              label={`${item.school}核心课程`}
                            />
                          </div>
                        )}
                        <p className="mt-4 text-sm leading-7 text-ink-muted">
                          {item.graduation}。{item.note}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="skills-title"
        className="border-t border-line bg-paper"
      >
        <div className="site-container py-20 sm:py-28 lg:py-32">
          <div className="mb-10 grid gap-6 border-t border-line pt-6 md:grid-cols-12 md:items-end md:gap-8">
            <div className="md:col-span-8">
              <p className="eyebrow">03 / 技能栈</p>
              <h2
                id="skills-title"
                className="display-title mt-5 text-[clamp(2.5rem,4.8vw,4.5rem)]"
              >
                正在使用的技能栈。
              </h2>
            </div>
            <p className="max-w-sm text-[15px] leading-[1.9] text-ink-muted md:col-span-4 md:justify-self-end">
              按问题域而不是热度整理。每一项都对应课程练习或项目里的具体使用，仍在持续补全。
            </p>
          </div>

          <div aria-live="polite">
            {skills.status === "loading" && (
              <InlineLoadingState label="正在载入技能栈…" rows={4} />
            )}
            {skills.status === "error" && (
              <ErrorState
                title="技能栈暂时没有加载出来。"
                onRetry={skills.retry}
              />
            )}
            {skills.status === "success" &&
              skills.data &&
              (skills.data.length === 0 ? (
                <EmptyState
                  title="技能栈暂时为空。"
                  description="可以直接查看项目列表，了解这些技术被用在了哪里。"
                />
              ) : (
                <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
                  {skills.data.map((group) => (
                    <div key={group.label} className="border-t border-ink pt-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-display text-2xl font-medium leading-tight tracking-[-0.03em] text-ink">
                          {group.label}
                        </h3>
                        <span className="font-mono text-[10px] uppercase leading-5 tracking-[0.1em] text-ink-muted">
                          {group.note}
                        </span>
                      </div>
                      <StackPills
                        items={group.items}
                        label={`${group.label}技术栈`}
                        className="mt-4"
                      />
                    </div>
                  ))}
                </div>
              ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="timeline-title"
        className="border-t border-line bg-paper-soft"
      >
        <div className="site-container grid gap-10 py-20 sm:py-28 lg:grid-cols-12 lg:gap-10 lg:py-32">
          <div className="lg:col-span-4">
            <p className="eyebrow">04 / 经历时间线</p>
            <p className="mt-5 font-mono text-[11px] leading-6 tracking-[0.04em] text-ink-muted">
              $ git log --my-path
            </p>
            <h2
              id="timeline-title"
              className="display-title mt-4 text-[clamp(2.5rem,4.5vw,4.2rem)]"
            >
              一路提交，持续更新。
            </h2>
            <p className="mt-5 max-w-xs text-[15px] leading-[1.9] text-ink-muted">
              记录项目实践、社会实践与教育经历，持续更新。
            </p>
          </div>

          <div className="lg:col-span-7 lg:col-start-6" aria-live="polite">
            {timeline.status === "loading" && (
              <InlineLoadingState label="正在载入经历时间线…" rows={4} />
            )}
            {timeline.status === "error" && (
              <ErrorState
                title="经历时间线暂时没有加载出来。"
                onRetry={timeline.retry}
              />
            )}
            {timeline.status === "success" &&
              timeline.data &&
              (timeline.data.length === 0 ? (
                <EmptyState
                  title="时间线暂时为空。"
                  description="可以去项目列表看看已经完成的项目。"
                />
              ) : (
                <ol
                  aria-label="经历时间线列表"
                  className="relative ml-1 border-l border-line pl-7 sm:pl-9"
                >
                  {timeline.data.map((item, index) => (
                    <li
                      key={`${item.period}-${item.title}`}
                      className="relative pb-8 last:pb-0"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -left-[36px] top-1 h-3.5 w-3.5 rounded-full border-2 border-pine bg-paper-soft sm:-left-[44px]"
                      />
                      <p className="font-mono text-[10px] uppercase leading-5 tracking-[0.08em] text-ink-muted">
                        commit {padIndex((timeline.data?.length ?? 0) - index)}{" "}
                        <span aria-hidden="true">/</span> {item.period}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h3 className="font-display text-xl font-medium leading-snug tracking-[-0.025em] text-ink">
                          {item.title}
                        </h3>
                      </div>
                      <p className="mt-1 text-xs leading-6 tracking-[0.04em] text-ink-muted">
                        {item.category}
                      </p>
                      <p className="mt-2 max-w-2xl text-[15px] leading-[1.9] text-ink-soft">
                        {item.description}
                      </p>
                      <TagList tags={item.tags} className="mt-3" />
                    </li>
                  ))}
                </ol>
              ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="awards-title"
        className="border-t border-line bg-paper"
      >
        <div className="site-container grid gap-10 py-20 sm:py-28 lg:grid-cols-12 lg:gap-10 lg:py-32">
          <div className="lg:col-span-4">
            <p className="eyebrow">05 / 奖项与荣誉</p>
            <h2
              id="awards-title"
              className="display-title mt-5 text-[clamp(2.5rem,4.5vw,4.2rem)]"
            >
              奖项与荣誉。
            </h2>
            <p className="mt-5 max-w-xs text-[15px] leading-[1.9] text-ink-muted">
              记录在竞赛、学生工作与社会实践中获得的认可与荣誉。
            </p>
          </div>

          <div className="lg:col-span-7 lg:col-start-6" aria-live="polite">
            {awards.status === "loading" && (
              <InlineLoadingState label="正在载入奖项与荣誉…" rows={2} />
            )}
            {awards.status === "error" && (
              <ErrorState
                title="奖项与荣誉暂时没有加载出来。"
                onRetry={awards.retry}
              />
            )}
            {awards.status === "success" &&
              awards.data &&
              (awards.data.length === 0 ? (
                <EmptyState
                  title="奖项与荣誉暂时为空。"
                  description="如暂无奖项，可以保持为空，或替换为正在参与的竞赛与学习目标。"
                />
              ) : (
                <ul className="border-b border-line">
                  {awards.data.map((item) => (
                    <li
                      key={item.title}
                      className="grid gap-3 border-t border-line py-6 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6"
                    >
                      <p className="font-mono text-[11px] leading-6 tracking-[0.08em] text-ink-muted">
                        {item.period}
                      </p>
                      <div>
                        <h3 className="font-display text-xl font-medium leading-snug tracking-[-0.025em] text-ink">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-[15px] leading-[1.9] text-ink-soft">
                          {item.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ))}
          </div>
        </div>
      </section>
    </>
  );
}
