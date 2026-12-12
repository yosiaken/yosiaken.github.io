// 筆記的 RSS：/rss.xml。不另裝 @astrojs/rss，欄位少，自己組就好。
import type { APIRoute } from 'astro';
import { getNotes, notePath } from '../lib/notes';
import { t } from '../site';

const esc = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site: base }) => {
  const notes = (await getNotes()).filter((n) => !n.data.draft);
  const home = new URL('/notes/', base);
  const items = notes
    .map((n) => {
      const url = new URL(notePath(n), base).href;
      return `    <item>
      <title>${esc(n.data.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${n.data.date.toUTCString()}</pubDate>
      <description>${esc(n.data.summary)}</description>
    </item>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(t.zh.rssTitle)}</title>
    <link>${home.href}</link>
    <description>${esc(t.zh.notesIntro)}</description>
    <language>zh-TW</language>
    <atom:link href="${new URL('/rss.xml', base).href}" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
