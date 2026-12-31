/** The English response owns the old URL; the essay keeps its source slug and Markdown URL. */
export function postHtmlPath(slug: string): string {
  return slug === 'the-great-9-11'
    ? '/posts/the-great-9-11-essay'
    : `/posts/${slug}`
}
