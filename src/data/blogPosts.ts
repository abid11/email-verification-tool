import { BLOG_POSTS_PART_1, type BlogPost, type BlogSection } from './blogPostsPart1';
import { BLOG_POSTS_PART_2 } from './blogPostsPart2';

export type { BlogPost, BlogSection };

export const BLOG_POSTS: BlogPost[] = [
  ...BLOG_POSTS_PART_1,
  ...BLOG_POSTS_PART_2,
];

export const BLOG_CATEGORIES: string[] = [
  'All',
  ...Array.from(new Set(BLOG_POSTS.map((p) => p.category))),
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
