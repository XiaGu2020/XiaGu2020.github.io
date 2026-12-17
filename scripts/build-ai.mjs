import { readFile, readdir, writeFile, mkdir, rm } from 'node:fs/promises'
import { basename, extname, join } from 'node:path'
import { createMarkdownRenderer } from 'vitepress'

const root = 'docs/public/ai'
const output = join(root, 'data')
const vols = JSON.parse(await readFile('ai-content/volumes.json', 'utf8'))
const md = await createMarkdownRenderer(process.cwd(), {}, '/')
const routes = new Set([
  'home',
  'books',
  'wiki',
  'papers',
  'labs',
  'mine',
  'weeks',
  ...vols.map((_, i) => 'book' + (i + 1)),
])
const files = await readdir('ai-content', { recursive: true })
const articles = []
const ids = new Set()
const diskNames = new Set()
for (const file of files.sort()) {
  if (!/\.(md|html)$/.test(file)) continue
  const source = (await readFile(join('ai-content', file), 'utf8')).replaceAll(
    '\r\n',
    '\n'
  )
  const split = source.indexOf('\n---\n')
  if (split < 0) throw Error(file + ' 缺少元数据分隔符')
  const page = JSON.parse(source.slice(0, split))
  const { id, kind, title } = page
  if (
    !/^[a-zA-Z0-9][\w.-]*$/.test(id) ||
    id !== basename(file, extname(file)) ||
    diskNames.has(id.toLowerCase()) ||
    routes.has(id) ||
    id in Object.prototype
  )
    throw Error(file + ' 编号无效或重复')
  if (
    !title ||
    !page.group ||
    !['book', 'week', 'paper', 'wiki', 'lab', 'other'].includes(kind) ||
    (kind === 'book' && !vols[page.vol - 1])
  )
    throw Error(file + ' 分类或标题错误')
  ids.add(id)
  diskNames.add(id.toLowerCase())
  page.links ??= []
  if (!Array.isArray(page.links)) throw Error(file + ' links 必须是数组')
  const raw = source.slice(split + 5).trim()
  const body = file.endsWith('.md')
    ? md.render(raw).replace(/ <a class="header-anchor"[^>]*>.*?<\/a>/g, '')
    : raw
  if (
    !body ||
    /obsidian:\/\/|file:\/\/|\/Users\/|~\/WorkBuddy\/|ghp_[\w]{30,}|sk-[\w-]{24,}|-----BEGIN [A-Z ]*PRIVATE KEY-----/i.test(
      source
    )
  )
    throw Error(file + ' 正文为空或含待核对的本机路径、凭据')
  articles.push({ page, body })
}
articles.sort((a, b) => (a.page.order ?? Infinity) - (b.page.order ?? Infinity))
const search = {}
const downloads = await readdir(join(root, 'files'))
for (const { page, body } of articles) {
  const refs = [...page.links]
  for (const [, url] of body.matchAll(/\bhref=["']([^"']+)["']/gi)) {
    if (url.startsWith('#/')) refs.push(url.split('/')[1])
    else if (
      url.startsWith('files/') &&
      !downloads.includes(decodeURIComponent(url.slice(6)))
    )
      throw Error(page.id + ' 缺少附件 ' + url)
  }
  for (const ref of refs)
    if (!ids.has(ref) && !routes.has(ref))
      throw Error(page.id + ' 引用不存在 ' + ref)
  search[page.id] = body
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&')
}
await rm(output, { recursive: true, force: true })
await mkdir(output, { recursive: true })
for (const { page, body } of articles)
  await writeFile(join(output, page.id + '.html'), body)
const pages = Object.fromEntries(articles.map(({ page }) => [page.id, page]))
await writeFile(join(output, 'search.json'), JSON.stringify(search))
await writeFile(
  join(output, 'catalog.js'),
  'const library = ' + JSON.stringify({ pages, vols }) + ';\n'
)
console.log('研习录已生成 ' + articles.length + ' 篇')
