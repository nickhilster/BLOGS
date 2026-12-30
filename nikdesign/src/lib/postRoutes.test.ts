import { describe, expect, it } from 'vitest'
import { postHtmlPath } from './postRoutes'

describe('postHtmlPath', () => {
  it('keeps the original essay separate from the response at the old URL', () => {
    expect(postHtmlPath('the-great-9-11')).toBe('/posts/the-great-9-11-essay')
    expect(postHtmlPath('hello-world')).toBe('/posts/hello-world')
  })
})
