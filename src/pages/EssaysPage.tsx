import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../components/ContentStates";
import { EssayRow } from "../components/EssayRow";
import { PageIntro } from "../components/PageIntro";
import { Seo } from "../components/Seo";
import { essays } from "../content/essays";
import { site } from "../content/site";
import { useContentQuery } from "../hooks/useContentQuery";

const loadEssays = () => essays;

export default function EssaysPage() {
  const { status, data, retry } = useContentQuery(
    loadEssays,
    "essays-list",
    360,
  );

  const meta =
    status === "success" && data
      ? `${data.length} 篇随笔`
      : "个人随笔 / 持续更新";

  return (
    <>
      <Seo
        title="随笔"
        description={`${site.name}的随笔：写代码之外的生活观察、阅读感受，以及一些没有急于得出结论的念头。`}
        path="/essays"
      />

      <PageIntro
        index="04"
        label="随笔"
        title="随笔"
        description="写代码之外，也写一点生活。这里放着一些观察、阅读和日常里慢慢想明白的小事。"
        meta={meta}
      />

      <section
        aria-label="随笔列表"
        className="site-container pb-20 pt-1 sm:pb-28 lg:pb-36"
      >
        <div className="mt-8" aria-live="polite">
          {status === "loading" && (
            <LoadingState label="正在载入随笔…" rows={3} />
          )}

          {status === "error" && (
            <ErrorState
              title="随笔没有顺利加载出来。"
              description="可能是加载时的一时停顿。请重新加载一次，或者稍后再回来看看。"
              onRetry={retry}
            />
          )}

          {status === "success" && data && data.length === 0 && (
            <EmptyState
              title="随笔正在整理中。"
              description="第一篇随笔还在路上，也可以先去看看我的技术笔记。"
            />
          )}

          {status === "success" && data && data.length > 0 && (
            <div className="border-b border-line">
              {data.map((essay) => (
                <EssayRow key={essay.slug} essay={essay} titleAs="h2" />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
