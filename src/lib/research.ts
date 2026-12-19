import { getCollection, type CollectionEntry } from 'astro:content';

export type Research = CollectionEntry<'research'>;

// 只回傳要列出的研究（listed），新到舊排序。
export async function getResearch(): Promise<Research[]> {
  const all = await getCollection('research', ({ data }) => data.listed);
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
