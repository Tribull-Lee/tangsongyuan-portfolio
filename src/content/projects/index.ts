import { algorithmLab } from "./algorithm-lab";
import { campusMarket } from "./campus-market";
import { courseKnowledgeGraph } from "./course-knowledge-graph";
import { courseQaAssistant } from "./course-qa-assistant";
import { lightweightBlog } from "./lightweight-blog";
import { miniHttpServer } from "./mini-http-server";
import { ncuLibSeat } from "./ncu-libseat";
import { onlineAddressBook } from "./online-address-book";
import type { Project } from "./types";

export type {
  Project,
  ProjectChoice,
  ProjectCode,
  ProjectGalleryItem,
  ProjectLink,
  ProjectStatus,
} from "./types";

export const projects: Project[] = [
  ncuLibSeat,
  onlineAddressBook,
  campusMarket,
  courseKnowledgeGraph,
  lightweightBlog,
  algorithmLab,
  miniHttpServer,
  courseQaAssistant,
].sort((a, b) => a.order - b.order);

export const projectTags = Array.from(
  new Set(projects.flatMap((project) => project.tags)),
);

export const featuredProjects = projects.filter((project) => project.featured);

export function getProjectBySlug(slug: string | undefined) {
  return projects.find((project) => project.slug === slug);
}

export function getAdjacentProjects(slug: string) {
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) return { previous: null, next: null };
  return {
    previous: projects[index - 1] ?? null,
    next: projects[index + 1] ?? null,
  };
}
