import { useSearchParams } from "react-router-dom";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../components/ContentStates";
import { PageIntro } from "../components/PageIntro";
import { ProjectCard } from "../components/ProjectCard";
import { Seo } from "../components/Seo";
import { TagFilter } from "../components/TagFilter";
import { projectTags, projects } from "../content/projects";
import { site } from "../content/site";
import { useContentQuery } from "../hooks/useContentQuery";

const loadProjects = () => projects;

export default function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTag = searchParams.get("tag") ?? "全部";
  const { status, data, retry } = useContentQuery(
    loadProjects,
    "projects-list",
    360,
  );

  const allProjects = data ?? [];
  const filteredProjects =
    activeTag === "全部"
      ? allProjects
      : allProjects.filter((project) => project.tags.includes(activeTag));

  const handleTagChange = (tag: string) => {
    const next = new URLSearchParams(searchParams);
    if (tag === "全部") next.delete("tag");
    else next.set("tag", tag);
    setSearchParams(next, { replace: true });
  };

  const meta =
    status === "success"
      ? `${filteredProjects.length} 个项目 / 共 ${allProjects.length} 个`
      : "课程设计 / 自主项目 / 持续更新";

  return (
    <>
      <Seo
        title="项目"
        description={`浏览${site.name}的课程设计与自主项目：${projects.map((project) => project.title).join("、")}。`}
        path="/projects"
      />

      <PageIntro
        index="02"
        label="项目"
        title="项目"
        description="从课堂作业到自主实践，把学到的东西做成能运行、能解释、也能回头修改的作品。"
        meta={meta}
      />

      <section
        aria-label="项目列表"
        className="site-container pb-20 pt-1 sm:pb-28 lg:pb-36"
      >
        {status === "success" && allProjects.length > 0 && (
          <TagFilter
            options={projectTags}
            active={activeTag}
            onChange={handleTagChange}
            label="按标签筛选项目"
          />
        )}

        <div className="mt-8" aria-live="polite">
          {status === "loading" && (
            <LoadingState label="正在载入项目…" rows={3} />
          )}

          {status === "error" && (
            <ErrorState
              title="项目没有顺利加载出来。"
              description="可能是加载时的一时停顿。请重新加载一次，或者稍后再回来看看。"
              onRetry={retry}
            />
          )}

          {status === "success" && allProjects.length === 0 && (
            <EmptyState
              title="项目正在整理中。"
              description="新的项目很快就会出现在这里。也可以先去看看我的技术笔记。"
            />
          )}

          {status === "success" &&
            allProjects.length > 0 &&
            filteredProjects.length === 0 && (
              <EmptyState
                title="这个标签下暂时没有项目。"
                description={`没有找到与「${activeTag}」相符的项目。换一个标签，或回到全部项目看看。`}
                action={
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => handleTagChange("全部")}
                  >
                    查看全部项目
                  </button>
                }
              />
            )}

          {status === "success" &&
            allProjects.length > 0 &&
            filteredProjects.length > 0 && (
              <div className="grid gap-x-8 gap-y-16 md:grid-cols-2 md:gap-y-20">
                {filteredProjects.map((project, index) => (
                  <ProjectCard
                    key={project.slug}
                    project={project}
                    index={projects.findIndex((item) => item.slug === project.slug)}
                    titleAs="h2"
                    priority={index < 2}
                  />
                ))}
              </div>
            )}
        </div>
      </section>
    </>
  );
}
