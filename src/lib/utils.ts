export function cn(
  ...values: Array<string | false | null | undefined>
): string {
  return values.filter(Boolean).join(" ");
}

export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  return `${year} 年 ${Number(month)} 月 ${Number(day)} 日`;
}

export function formatDateDot(isoDate: string): string {
  return isoDate.replaceAll("-", ".");
}

export function padIndex(index: number): string {
  return String(index).padStart(2, "0");
}

export function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}
