import { getCollection, type CollectionEntry } from "astro:content";

export type BlogPost = CollectionEntry<"blog">;

export interface BlogTagStat {
  tag: string;
  count: number;
}

let sortedBlogPostsPromise: Promise<BlogPost[]> | undefined;
let sortedBlogTagsPromise: Promise<BlogTagStat[]> | undefined;

function sortPostsByDateDesc(a: BlogPost, b: BlogPost) {
  return b.data.date.getTime() - a.data.date.getTime();
}

export function getSortedBlogPosts() {
  sortedBlogPostsPromise ??= getCollection("blog", ({ data }) => !data.draft).then(
    (posts) => posts.sort(sortPostsByDateDesc)
  );

  return sortedBlogPostsPromise;
}

export async function getLatestBlogPosts(limit = 10) {
  return (await getSortedBlogPosts()).slice(0, limit);
}

export async function getPostsByTag(tag: string) {
  return (await getSortedBlogPosts()).filter((post) =>
    post.data.tags?.includes(tag)
  );
}

/**
 * Build a plain-text excerpt from raw Markdown/MDX source.
 * Strips MDX import/export lines, JSX/HTML tags, images, link syntax,
 * code fences and common Markdown markers before truncating.
 */
export function getExcerpt(body: string | undefined, maxLength = 150) {
  if (!body) return "";

  const text = body
    .replace(/^\s*(import|export)\s.*$/gm, "") // MDX import/export
    .replace(/```[\s\S]*?```/g, "") // fenced code blocks
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "") // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links -> text
    .replace(/<[^>]+>/g, "") // HTML / JSX tags
    .replace(/`([^`]*)`/g, "$1") // inline code
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "") // headings, quotes, lists
    .replace(/(\*\*|__|\*|_|~~)/g, "") // emphasis
    .replace(/\s+/g, " ")
    .trim();

  return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text;
}

/**
 * Estimate reading time in minutes for mixed CJK + Latin Markdown/MDX content.
 */
export function getReadingTime(body: string | undefined) {
  if (!body) return 1;

  const cleaned = body
    .replace(/^\s*(import|export)\s.*$/gm, "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "");

  const cjkChars = (cleaned.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) ?? []).length;
  const latinWords = cleaned
    .replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, " ")
    .split(/\s+/)
    .filter((w) => /[a-zA-Z0-9]/.test(w)).length;

  const minutes = cjkChars / 300 + latinWords / 200;
  return Math.max(1, Math.ceil(minutes));
}

export function getSortedBlogTags() {
  sortedBlogTagsPromise ??= getSortedBlogPosts().then((posts) => {
    const tagCounts = new Map<string, number>();

    for (const post of posts) {
      for (const tag of post.data.tags ?? []) {
        tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
      }
    }

    return Array.from(tagCounts.entries())
      .sort(([aName, aCount], [bName, bCount]) => {
        if (aCount === bCount) {
          return aName.localeCompare(bName);
        }

        return bCount - aCount;
      })
      .map(([tag, count]) => ({ tag, count }));
  });

  return sortedBlogTagsPromise;
}
