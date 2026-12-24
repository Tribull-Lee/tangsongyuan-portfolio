import { useSearchParams } from "react-router-dom";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../components/ContentStates";
import { NoteRow } from "../components/NoteRow";
import { PageIntro } from "../components/PageIntro";
import { Seo } from "../components/Seo";
import { TagFilter } from "../components/TagFilter";
import { noteTags, notes } from "../content/notes";
import { site } from "../content/site";
import { useContentQuery } from "../hooks/useContentQuery";

const loadNotes = () => notes;

export default function NotesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTag = searchParams.get("tag") ?? "全部";
  const { status, data, retry } = useContentQuery(
    loadNotes,
    "notes-list",
    360,
  );

  const allNotes = data ?? [];
  const filteredNotes =
    activeTag === "全部"
      ? allNotes
      : allNotes.filter((note) => note.tags.includes(activeTag));

  const handleTagChange = (tag: string) => {
    const next = new URLSearchParams(searchParams);
    if (tag === "全部") next.delete("tag");
    else next.set("tag", tag);
    setSearchParams(next, { replace: true });
  };

  const meta =
    status === "success"
      ? `${filteredNotes.length} 篇 / 共 ${allNotes.length} 篇`
      : "技术笔记 / 持续更新";

  return (
    <>
      <Seo
        title="笔记"
        description={`${site.name}的技术笔记：${noteTags.join("、")} 等主题，记录原理、实践和仍在思考的问题。`}
        path="/notes"
      />

      <PageIntro
        index="03"
        label="笔记"
        title="笔记"
        description="把学过的原理、踩过的坑和还没有想清楚的问题写下来。技术笔记会持续更新，也会回改。"
        meta={meta}
      />

      <section
        aria-label="技术笔记列表"
        className="site-container pb-20 pt-1 sm:pb-28 lg:pb-36"
      >
        {status === "success" && allNotes.length > 0 && (
          <TagFilter
            options={noteTags}
            active={activeTag}
            onChange={handleTagChange}
            label="按标签筛选笔记"
          />
        )}

        <div className="mt-8" aria-live="polite">
          {status === "loading" && (
            <LoadingState label="正在载入技术笔记…" rows={3} />
          )}

          {status === "error" && (
            <ErrorState
              title="技术笔记没有顺利加载出来。"
              description="可能是加载时的一时停顿。请重新加载一次，或者稍后再回来看看。"
              onRetry={retry}
            />
          )}

          {status === "success" && allNotes.length === 0 && (
            <EmptyState
              title="技术笔记正在整理中。"
              description="下一篇记录很快会出现在这里。也可以先去看看我的项目。"
            />
          )}

          {status === "success" &&
            allNotes.length > 0 &&
            filteredNotes.length === 0 && (
              <EmptyState
                title="这个标签下暂时没有笔记。"
                description={`没有找到与「${activeTag}」相符的笔记。换一个标签，或回到全部笔记看看。`}
                action={
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => handleTagChange("全部")}
                  >
                    查看全部笔记
                  </button>
                }
              />
            )}

          {status === "success" &&
            allNotes.length > 0 &&
            filteredNotes.length > 0 && (
              <div className="border-b border-line">
                {filteredNotes.map((note) => (
                  <NoteRow key={note.slug} note={note} titleAs="h2" />
                ))}
              </div>
            )}
        </div>
      </section>
    </>
  );
}
