import { getCollection, type CollectionEntry } from 'astro:content';

export type Note = CollectionEntry<'notes'>;

// 正式建置排除草稿；本機開發時全部顯示。新到舊排序。
export async function getNotes(): Promise<Note[]> {
  const all = await getCollection('notes', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function notePath(note: Note): string {
  return `/notes/${note.id}/`;
}

// 日期只顯示到日，不帶時區換算（frontmatter 的日期視為 UTC 當天）
export function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}
