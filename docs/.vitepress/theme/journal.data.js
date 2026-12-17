import { createContentLoader } from 'vitepress'
import { readFileSync } from 'node:fs'
import volumes from '../../../ai-content/volumes.json'

const sections = { tech: '技术', lab: '项目', notes: '读书', essay: '随笔' }

export default createContentLoader('{tech,lab,notes,essay}/*.md', {
  includeSrc: true,
  transform(pages) {
    const articles = pages
      .filter(({ url }) => !url.endsWith('/') && url !== '/notes/ai-roadmap')
      .map(({ url, frontmatter, src }) => ({
        url,
        section: sections[url.split('/')[1]],
        title: frontmatter.title || src.match(/^# (.+)$/m)?.[1],
        date: frontmatter.date
          ? new Date(frontmatter.date).toISOString().slice(0, 10)
          : '',
        summary: frontmatter.description || src.match(/^> (.+)$/m)?.[1],
      }))
      .sort(
        (a, b) => b.date.localeCompare(a.date) || a.url.localeCompare(b.url)
      )
    articles.push({
      url: '/ai/',
      section: '读书',
      title: 'AI 自学研习录',
      summary: '四册教材、论文笔记与 2027 年学习计划',
    })
    const catalog = readFileSync('docs/public/ai/data/search.json', 'utf8')
    const total = Object.keys(JSON.parse(catalog)).length
    return { articles, volumes, total, sections: Object.values(sections) }
  },
})
