import { useId, useRef, type CSSProperties } from "react";
import { X } from "lucide-react";
import { site } from "../content/site";

type EmailButtonProps = {
  className?: string;
  style?: CSSProperties;
};

export function EmailButton({
  className = "",
  style,
}: EmailButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();

  const openDialog = () => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  };

  const closeDialog = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className={className}
        style={style}
        onClick={openDialog}
      >
        邮箱
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={headingId}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDialog();
        }}
        className="m-auto max-h-none w-[min(88vw,28rem)] max-w-[92vw] bg-transparent p-0 text-white backdrop:bg-[#0b1514]/75 backdrop:backdrop-blur-sm"
      >
        <div className="theme-dark relative border border-white/15 bg-pine-deep p-7 text-white shadow-2xl sm:p-9">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase leading-5 tracking-[0.16em] text-white/70">
                contact / email
              </p>
              <h2
                id={headingId}
                className="mt-2 font-display text-2xl font-medium leading-tight tracking-[-0.02em] text-white"
              >
                我的邮箱
              </h2>
            </div>
            <button
              type="button"
              aria-label="关闭邮箱弹窗"
              onClick={closeDialog}
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-white/20 text-white transition-opacity duration-200 hover:opacity-65"
            >
              <X size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          <a
            href={`mailto:${site.email}`}
            className="mt-7 block select-all break-all font-mono text-lg font-medium leading-7 text-white underline decoration-white/35 underline-offset-[6px] transition-opacity duration-200 hover:opacity-70 sm:text-2xl sm:leading-9"
          >
            {site.email}
          </a>
          <p className="mt-4 text-sm leading-7 text-white/70">
            点击地址可通过系统邮件应用写邮件，也可以直接选中复制。
          </p>
        </div>
      </dialog>
    </>
  );
}
