export type ProjectStatus = "已上线" | "开源" | "开发中" | "课程设计";

export type ProjectLink = {
  label: string;
  url: string;
};

export type ProjectChoice = {
  title: string;
  detail: string;
};

export type ProjectCode = {
  filename: string;
  language: string;
  code: string;
};

export type ProjectGalleryItem = {
  src: string;
  alt: string;
  caption: string;
  fit?: "cover" | "contain";
};

export type Project = {
  slug: string;
  title: string;
  titleLines?: string[];
  year: string;
  order: number;
  featured: boolean;
  status: ProjectStatus;
  tags: string[];
  stack: string[];
  role: string;
  summary: string;
  cover: string;
  coverAlt: string;
  background: string;
  choices: ProjectChoice[];
  challenge: string;
  solution: string;
  reflection: string;
  code: ProjectCode;
  gallery: ProjectGalleryItem[];
  links: ProjectLink[];
};
