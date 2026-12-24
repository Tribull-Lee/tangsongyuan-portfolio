import type { ProjectStatus } from "../content/projects";

const statusTone: Record<ProjectStatus, string> = {
  已上线: "border-pine bg-pine text-white",
  开源: "border-pine/35 bg-paper-soft text-pine-deep",
  开发中: "border-[#b39a6c] bg-[#f5eedf] text-[#533f22]",
  课程设计: "border-ink/20 bg-paper text-ink-soft",
};

type ProjectStatusBadgeProps = {
  status: ProjectStatus;
  className?: string;
};

export function ProjectStatusBadge({
  status,
  className = "",
}: ProjectStatusBadgeProps) {
  return (
    <span
      data-status={status}
      className={`inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium leading-4 tracking-[0.04em] ${statusTone[status]} ${className}`}
    >
      {status}
    </span>
  );
}
