'use strict'
const $ = (id) => document.getElementById(id),
  all = (q, p = document) => Array.from(p.querySelectorAll(q))
const { pages, vols } = library,
  pool = Object.values(pages),
  by = (k) => pool.filter((v) => v.kind === k)
const books = by('book'),
  volume = (n) => books.filter((a) => a.vol === n),
  numbers = ['一', '二', '三', '四']
const plates = vols.map(
  (_, i) => '<img alt="" src="assets/images/cover' + (i + 1) + '.svg">'
)
const nav = {
  home: '首页',
  books: '四册教材',
  wiki: '知识百科',
  papers: '论文馆',
  labs: '实验中心',
  weeks: '学习计划',
  mine: '我的阅读',
}
const types = {
  wiki: '知识百科',
  paper: '论文馆',
  week: '周课',
  lab: '实验',
  other: '课堂练习',
  book: '教材',
}
const intro = [
  'AI 发展史、数学与经典机器学习',
  '神经网络、视觉、序列与强化学习',
  '从 Transformer 到大模型的演进',
  '编程、实验设计、复现与研究方法',
]
const goal = [
  '把一个含糊的判断变成可验证的问题，交出一份可信的基线。',
  '追踪信号的流动，从一次反向传播走到策略更新。',
  '读懂原论文如何提出问题、如何验证，以及结论的适用范围。',
  '让另一位读者拿着材料，重做一次实验并指出失败条件。',
]
const safe = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[
        c
      ])
  )
const go = (id, t, cl = '') =>
  '<a href="#/' + id + '" class="' + cl + '">' + t + '</a>'
function buckets(arr, key = 'group') {
  let map = new Map()
  for (let x of arr) {
    let k = x[key]
    if (!map.has(k)) map.set(k, [])
    map.get(k).push(x)
  }
  return [...map]
}
const storage = 'AI-study-notebook-v1'
let state = {
    favorites: {},
    done: {},
    history: [],
    positions: {},
    notes: {},
    size: 18,
    leading: 1.95,
    dark: matchMedia('(prefers-color-scheme: dark)').matches,
    folds: {},
  },
  failed = false
function validate(data) {
  const validId = (k) => typeof k === 'string' && Object.hasOwn(pages, k)
  const flag = (v) => typeof v === 'boolean'
  const rules = {
    favorites: flag,
    done: flag,
    positions: (v) => Number.isSafeInteger(v) && v >= 0,
    notes: (v) => typeof v === 'string',
    folds: flag,
  }
  if (
    !data ||
    !Array.isArray(data.history) ||
    !data.history.every(validId) ||
    !flag(data.dark) ||
    !Number.isInteger(data.size) ||
    data.size < 15 ||
    data.size > 24 ||
    !Number.isFinite(data.leading) ||
    data.leading < 1.5 ||
    data.leading > 2.5
  )
    throw Error()
  const next = {
    history: data.history.slice(0, 100),
    size: data.size,
    leading: data.leading,
    dark: data.dark,
  }
  for (const [key, check] of Object.entries(rules)) {
    const map = data[key]
    if (!map || typeof map !== 'object' || Array.isArray(map)) throw Error()
    for (const [k, v] of Object.entries(map))
      if (
        k in Object.prototype ||
        (key !== 'folds' && !validId(k)) ||
        !check(v)
      )
        throw Error()
    next[key] = map
  }
  return next
}
function bindBackup() {
  $('export').onclick = () => {
    const link = document.createElement('a')
    link.download = 'ai-reading.json'
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify({ version: 1, data: state })], {
        type: 'application/json',
      })
    )
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  $('import').onclick = () => $('backup').click()
  $('backup').onchange = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    let next
    try {
      const backup = JSON.parse(await file.text())
      if (backup.version !== 1) throw Error()
      next = validate(backup.data)
    } catch {
      return toast('文件格式、内容或版本无效，原记录已保留。')
    }
    if (
      id !== 'mine' ||
      !confirm('用导入文件覆盖当前浏览器的阅读进度、收藏、笔记和设置？')
    )
      return
    try {
      localStorage.setItem(storage, JSON.stringify(next))
    } catch {
      return toast('无法写入浏览器存储，原记录已保留。')
    }
    state = next
    apply()
    route()
    toast('已恢复阅读记录')
  }
}
let id = '',
  current,
  section,
  order = [],
  tocs = [],
  fr = null,
  freeze = false,
  job = 0,
  timer
const main = $('main'),
  root = document.documentElement
history.scrollRestoration = 'manual'
function toast(t) {
  $('msg').textContent = t
  $('msg').classList.add('on')
  clearTimeout(timer)
  timer = setTimeout(() => $('msg').classList.remove('on'), 2800)
}
function save() {
  try {
    localStorage.setItem(storage, JSON.stringify(state))
  } catch {
    if (!failed) toast('浏览器未允许持久存储，本次仅在当前页面记录')
    failed = true
  }
}
function apply() {
  root.classList.toggle('dark', state.dark)
  $('moon').textContent = state.dark ? '☀' : '☾'
  root.style.setProperty('--font', state.size + 'px')
  root.style.setProperty('--spacing', state.leading)
  for (let k of ['size', 'leading']) {
    $(k).value = state[k]
    $(k + 'Label').textContent = state[k] + (k === 'size' ? ' px' : '')
  }
  if (fr && fr.contentDocument) {
    const doc = fr.contentDocument
    doc.documentElement.classList.toggle('dark', state.dark)
    doc.documentElement.style.setProperty('--size', state.size + 'px')
    doc.body.style.lineHeight = state.leading
  }
}
$('moon').onclick = () => {
  state.dark = !state.dark
  apply()
  save()
}
$('prefs').onclick = () => $('settings').showModal()
for (let k of ['size', 'leading'])
  $(k).oninput = (e) => {
    state[k] = Number(e.target.value)
    apply()
    save()
  }
function place(p) {
  return p.vol ? '第' + numbers[p.vol - 1] + '册' : types[p.kind]
}
function label(p) {
  return (
    (p.num && p.num !== '序章' ? p.num + '　' : p.num ? '序章　' : '') +
    safe(p.short || p.title)
  )
}
function mark(p) {
  return state.done[p.id] ? '✓ ' : ''
}
function articleLink(p) {
  return go(p.id, mark(p) + label(p), id === p.id ? 'sel' : '')
}
function disclosure(k, t, html, active = false) {
  const open = active || state.folds[k] === true
  return (
    '<details data-fold="' +
    safe(k) +
    '" ' +
    (open ? 'open' : '') +
    '><summary>' +
    safe(t) +
    '</summary>' +
    html +
    '</details>'
  )
}
function tree() {
  let side =
    '<div class="smallnav"><a href="/">返回博客</a>' +
    $('nav').innerHTML +
    '</div>'
  if (section === 'books' || id === 'home' || id === 'desk') {
    side += '<h5>教材目录</h5>'
    vols.forEach((t, j) => {
      let n = j + 1,
        active = id === 'book' + n || current?.vol === n
      let tree =
        go(
          'book' + n,
          '分册导读 →',
          id === 'book' + n ? 'indent sel' : 'indent'
        ) +
        buckets(volume(n))
          .map(([g, v]) =>
            disclosure(
              n + g,
              g,
              v.map(articleLink).join(''),
              v.includes(current)
            )
          )
          .join('')
      side += disclosure('vol' + n, numbers[j] + ' · ' + t, tree, active)
    })
    side += go('desk', '东汐渡 · 课堂信件')
  } else if (id === 'mine') {
    side +=
      '<h5>阅读记录</h5>' +
      ['学习进度', '我的收藏', '最近阅读', '已学完', '实验记录']
        .map((t, i) => go('mine/sec' + i, t))
        .join('')
  } else {
    const set = groups()
    side += '<h5>' + nav[section] + '</h5>' + go(section, '总览 →')
    for (let [g, rows] of set)
      side += disclosure(
        section + g,
        g + ' · ' + rows.length,
        rows.map(articleLink).join(''),
        rows.includes(current)
      )
  }
  side +=
    '<h5>快速入口</h5>' +
    go('b1-01', '第一封信') +
    go('b3-00', 'Transformer 序章') +
    go('mine', '我的阅读')
  $('left').innerHTML = side
  all('details', $('left')).forEach(
    (d) =>
      (d.querySelector('summary').onclick = () => {
        state.folds[d.dataset.fold] = !d.open
        save()
      })
  )
  positionTree()
}
function positionTree() {
  let active = $('left').querySelector('details a.sel')
  if (active) {
    active.setAttribute('aria-current', 'page')
    let a = active.getBoundingClientRect(),
      r = $('left').getBoundingClientRect()
    $('left').scrollTop += a.top - r.top - r.height * 0.32
  } else $('left').scrollTop = 0
}
function groups() {
  const list = by(
    { wiki: 'wiki', papers: 'paper', labs: 'lab', weeks: 'week' }[section]
  )
  return section === 'papers'
    ? buckets(list).sort(([a], [b]) => b.localeCompare(a))
    : buckets(list)
}
function cards() {
  return (
    '<div class="cards">' +
    vols
      .map((n, j) => {
        const items = volume(j + 1),
          done = items.filter((x) => x.full).length
        let count = items.filter((x) => x.num !== '序章').length
        return go(
          'book' + (j + 1),
          plates[j] +
            '<div><small>第' +
            numbers[j] +
            '册　/　' +
            (j === 2 ? count + ' 讲＋序章' : done + ' / ' + count + ' 讲') +
            '</small><h3>' +
            n +
            '</h3><p>' +
            intro[j] +
            '</p><div class="track"><i style="width:' +
            (done / items.length) * 100 +
            '%"></i></div><b>进入分册　↗</b></div>',
          'cover'
        )
      })
      .join('') +
    '</div>'
  )
}
function home() {
  let last = state.history.find((x) => pages[x])
  let out =
    '<div class="hero"><div><div class="eyeline">自学总教参　 /　四册 · ' +
    (books.length - 1) +
    ' 讲＋序章</div><h1>从智能的起源<br>到独立研究<span>。</span></h1><p>用故事读懂原理，用数学检验直觉，<br>再用一场实验辨清结论的边界。</p><div class="actions">' +
    go('b1-01', '开始学习　→', 'primary') +
    (last
      ? go(last, '继续阅读 ↗', 'second')
      : go('books', '浏览全书', 'second')) +
    '</div></div><div class="land">' +
    $('painting').innerHTML +
    '</div></div>'
  out +=
    '<div class="stats">' +
    [
      ['books', '4', '册教材'],
      ['wiki', by('wiki').length, '篇笔记'],
      ['papers', by('paper').length, '份资料'],
      ['labs', by('lab').length, '项实验'],
      ['weeks', by('week').length, '周实践'],
    ]
      .map(([k, n, t]) => go(k, '<b>' + n + '</b> ' + t))
      .join('') +
    '</div>'
  out +=
    '<div class="sec"><h2>四册教材</h2><span><a href="#/wiki-ai-self-study">全书地图</a>　·　<a href="files/AI自学研习录-21组独立试答.html" target="_blank" rel="noopener">21 组独立试答 ↗</a></span></div>' +
    cards()
  out +=
    '<h2>知识演进地图</h2><div class="road">' +
    [
      ['b1-01', '行为与判断'],
      ['b1-06', '统计学习'],
      ['book2', '神经网络'],
      ['b3-00', '注意力'],
      ['b3-23', '检索与生成'],
      ['b3-49', '工具与行动'],
      ['b3-60', '评估与交付'],
    ]
      .map(([k, t], i) => go(k, '<small>0' + (i + 1) + '</small>' + t))
      .join('') +
    '</div><h2>怎样使用这套教材</h2><div class="routes">' +
    [
      [
        'b1-01',
        '第一次学 AI',
        '从东汐渡六讲开始。每讲先猜一次，读完再用南桥来信检验判断。',
      ],
      [
        'b3-00',
        '沿论文追问题',
        '先看译馆的剪刀和墨水。逐讲回答迁移题，再到论文馆核对实验。',
      ],
      [
        'w01',
        '按项目做实验',
        '从样本身份到交接答辩。每周留一件能让同伴重做的成果。',
      ],
    ]
      .map(([k, t, d]) => go(k, '<b>' + t + ' ↗</b><p>' + d + '</p>'))
      .join('') +
    '</div>'
  out +=
    '<h2>论文时间线</h2><div class="road">' +
    buckets(by('paper'))
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => go(v[0].id, k + ' · ' + v.length))
      .join('') +
    go('papers', '完整年表 →') +
    '</div>'
  return (
    out +
    '<h2>最近阅读与收藏</h2>' +
    rows(
      [
        ...new Set([
          ...state.history.slice(0, 3),
          ...Object.keys(state.favorites)
            .filter((k) => state.favorites[k])
            .slice(0, 3),
        ]),
      ]
        .map((k) => pages[k])
        .filter(Boolean)
    ) +
    go('mine', '我的阅读 →')
  )
}
function rows(arr) {
  return arr.length
    ? '<div class="entries">' +
        arr
          .map((a) =>
            go(
              a.id,
              '<small>' +
                place(a) +
                (a.vol && !a.full ? ' · 预读' : '') +
                '</small><div><b>' +
                mark(a) +
                label(a) +
                '</b><p>' +
                safe(a.short ? a.title : a.desc || a.story || a.group) +
                '</p></div><span>↗</span>'
            )
          )
          .join('') +
        '</div>'
    : '<p class="muted">这里还没有记录。</p>'
}
function listing() {
  if (id === 'home') return home()
  if (id === 'books')
    return (
      '<div class="eyeline">总目录</div><h1>四册教材</h1><p>从第一封信读起，或按<a href="#/wiki-ai-self-study">全书地图</a>选择路线。读完每一组，可以用<a href="files/AI自学研习录-21组独立试答.html" target="_blank" rel="noopener">21 组独立试答 ↗</a>检验自己的判断。</p>' +
      cards()
    )
  if (id === 'mine') {
    let finished = pool.filter((x) => state.done[x.id])
    return (
      '<div class="eyeline">仅保存在当前浏览器</div><h1>我的阅读</h1><div class="actions"><button id="export" class="primary">导出记录</button><button class="second" id="import">导入记录</button><input hidden type="file" id="backup" accept=".json"></div><h2>学习进度</h2><div class="routes">' +
      [
        ['正文', books.filter((x) => x.full)],
        ['实验', by('lab')],
        ['周课', by('week')],
      ]
        .map(
          ([k, list]) =>
            '<div><b>' +
            k +
            '　' +
            list.filter((x) => state.done[x.id]).length +
            ' / ' +
            list.length +
            '</b></div>'
        )
        .join('') +
      '</div><h2>我的收藏</h2>' +
      rows(pool.filter((x) => state.favorites[x.id])) +
      '<h2>最近阅读</h2>' +
      rows(state.history.map((k) => pages[k]).filter(Boolean)) +
      '<h2>已学完</h2>' +
      rows(finished) +
      '<h2>实验记录</h2>' +
      rows(pool.filter((x) => state.notes[x.id]))
    )
  }
  if (/^book[1-4]$/.test(id)) {
    let n = +id.slice(-1),
      list = volume(n)
    return (
      '<div class="volhead"><div><div class="eyeline">第' +
      numbers[n - 1] +
      '册　 /　' +
      list.length +
      ' 个章节</div><h1>' +
      vols[n - 1] +
      '</h1><p>' +
      goal[n - 1] +
      '</p>' +
      go(list[0].id, list[0].full ? '开始阅读 →' : '查看预读 →', 'primary') +
      '</div>' +
      plates[n - 1] +
      '</div>' +
      buckets(list)
        .map(([t, ar]) => '<h2>' + safe(t) + '</h2>' + rows(ar))
        .join('')
    )
  }
  let head = {
    wiki: '按问题查笔记，也可以直接搜索正文和标签。',
    papers:
      '按资料发表年份倒序编排。点开条目可查看阅读重点、关联讲次和外部原文。',
    weeks: '2027 年 1 月 1 日至 5 月 27 日。每周五开课，周四验收。',
    labs: '五个模块，20 项原理与方法，10 个动手实验。记录自动保存在本机。',
  }[id]
  const items = groups().flatMap(([, rows]) => rows)
  const finished = items.filter((x) => state.done[x.id]).length
  const progress = ['weeks', 'labs'].includes(id)
    ? '<div class="completion"><progress aria-label="已完成" value="' +
      finished +
      '" max="' +
      items.length +
      '"></progress>已完成 ' +
      finished +
      ' / ' +
      items.length +
      '</div>'
    : ''
  return (
    '<div class="eyeline">研习目录　/　' +
    items.length +
    ' 项</div><h1>' +
    nav[id] +
    '</h1><p>' +
    head +
    '</p>' +
    progress +
    (id === 'weeks'
      ? '<a href="files/AI-21-Weeks-2027.zip">下载练习包</a>　<a href="files/AI-21-Weeks-2027.ics">课程日历</a>'
      : '') +
    groups()
      .map(([g, items]) => '<h2>' + safe(g) + '</h2>' + rows(items))
      .join('')
  )
}

function article(x, body) {
  let related = x.links.map((k) => pages[k]).filter(Boolean)
  let others = pool
    .filter((y) => y.links.includes(x.id) && !x.links.includes(y.id))
    .slice(0, 7)
  related.push(...others)
  let idx = order.indexOf(x),
    prev = order[idx - 1],
    next = order[idx + 1]
  let path =
    go('home', '首页') +
    '　/　' +
    go(
      x.vol ? 'book' + x.vol : section,
      x.vol ? vols[x.vol - 1] : nav[section]
    ) +
    '　/　' +
    safe(x.group)
  if (x.id === 'b3-00')
    body = '<iframe id="first" title="Transformer 深度序章"></iframe>'
  let top =
    '<div class="crumb">' +
    path +
    '</div><div class="eyeline">' +
    place(x) +
    '　' +
    (x.num || '') +
    (x.full === false ? '　·　预读提纲' : '') +
    '</div><h1>' +
    safe(x.story || x.title) +
    '</h1><div class="tools"><span>' +
    safe(x.story ? x.title : x.kind === 'week' ? x.desc : x.tags || '') +
    '</span><button id="star"></button><button id="done"></button></div>'
  let memo = ['lab', 'week'].includes(x.kind)
    ? '<h2>我的记录</h2><textarea id="memo" placeholder="实验条件、观察结果与尚待核实的问题…">' +
      safe(state.notes[x.id]) +
      '</textarea><small>仅保存在本浏览器，可从「我的阅读」返回。</small>'
    : ''
  return (
    top +
    '<div class="prose ' +
    x.kind +
    '">' +
    body +
    '</div>' +
    memo +
    (related.length ? '<h2>关联阅读</h2>' + rows(related) : '') +
    '<div class="prev">' +
    (prev ? go(prev.id, '← ' + label(prev)) : '<span></span>') +
    (next ? go(next.id, label(next) + ' →') : go(section, '回到目录 →')) +
    '</div>'
  )
}
function controls() {
  let x = current
  const paint = () => {
    $('star').textContent = state.favorites[id] ? '★ 已收藏' : '☆ 收藏'
    $('done').textContent = state.done[id]
      ? '✓ 已学完'
      : x.full === false
      ? '已预读'
      : '标为学完'
  }
  $('star').onclick = () => {
    state.favorites[id] = !state.favorites[id]
    paint()
    save()
  }
  $('done').onclick = () => {
    state.done[id] = !state.done[id]
    paint()
    tree()
    headings()
    save()
  }
  if ($('memo'))
    $('memo').oninput = (e) => {
      state.notes[id] = e.target.value
      save()
    }
  paint()
  if (main.querySelector('.experiment')) initLab(main)
}
function first(body) {
  fr = $('first')
  let f = fr
  f.onload = () => {
    if (fr !== f) return
    let doc = f.contentDocument
    let st = doc.createElement('style')
    st.textContent =
      '.bar{display:none!important}html,body{height:auto!important;min-height:0!important;overflow:hidden!important}main{margin-top:0!important;padding-top:0!important}p{line-height:inherit!important}'
    doc.head.append(st)
    doc.getElementById('toB1').onclick = (ev) => {
      ev.preventDefault()
      location.hash = '/b3-01'
    }
    doc.addEventListener(
      'click',
      (ev) => {
        let a = ev.target.closest('a[href^="#"]')
        if (a) {
          ev.preventDefault()
          ev.stopImmediatePropagation()
          if (a.id === 'toB1') location.hash = '/b3-01'
          else jump(a.hash.slice(1))
        }
      },
      true
    )
    apply()
    new ResizeObserver(() => {
      if (fr === f)
        f.style.height =
          Math.ceil(doc.body.getBoundingClientRect().height + 4) + 'px'
    }).observe(doc.body)
    f.style.height = doc.body.scrollHeight + 'px'
    headings()
    restore()
  }
  f.srcdoc = body
}
function headings() {
  let src = fr ? fr.contentDocument : main
  let heads = all('h2,h3,h4', src).filter(
    (h) =>
      !h.closest('details,.entries,.cards,.routes,.bridge .tiny') &&
      h.textContent.trim()
  )
  if (!current) heads = heads.filter((h) => h.tagName === 'H2')
  tocs = heads.map((h, i) => ({ h, k: 'sec' + i, t: h.textContent.trim() }))
  $('right').innerHTML =
    '<h5>本页目录</h5>' +
    tocs
      .map((x) => go(id + '/' + x.k, safe(x.t), 'headinglink ' + x.h.tagName))
      .join('') +
    (current ? '<hr>' + go(section, '返回' + nav[section]) : '') +
    '<button onclick="window.scrollTo(0,0)">回到顶部 ↑</button>'
  $('mobiletoc')?.remove()
  if (tocs.length && !root.classList.contains('front'))
    $('left')
      .querySelector('.smallnav')
      .insertAdjacentHTML(
        'afterend',
        '<details id="mobiletoc"><summary>本页目录</summary>' +
          tocs
            .map((x) =>
              go(id + '/' + x.k, safe(x.t), 'headinglink ' + x.h.tagName)
            )
            .join('') +
          '</details>'
      )
  indicator()
}
function topof(el) {
  return (
    el.getBoundingClientRect().top +
    scrollY +
    (fr && el.ownerDocument === fr.contentDocument
      ? fr.getBoundingClientRect().top
      : 0)
  )
}
function jump(tag) {
  let doc = fr?.contentDocument || document
  let el = tocs.find((y) => y.k === tag)?.h || doc.getElementById(tag)
  let clean = (t) => t.replace(/[\s\\*#]/g, '')
  if (!el && tag)
    el = all('h1,h2,h3,h4,h5,h6,li', fr ? doc : main).find(
      (y) =>
        clean(y.textContent) === clean(tag) ||
        (tag.startsWith('^') && y.textContent.includes(tag))
    )
  if (!el) {
    scrollTo(0, 0)
    return
  }
  for (let p = el.parentElement; p; p = p.parentElement)
    if (p.tagName === 'DETAILS') p.open = true
  scrollTo(0, Math.max(0, topof(el) - 84))
}
function indicator() {
  $('progress').style.width =
    100 * Math.min(1, scrollY / Math.max(1, root.scrollHeight - innerHeight)) +
    '%'
  let n = -1
  tocs.forEach((x, i) => {
    if (topof(x.h) < scrollY + 145) n = i
  })
  all('.headinglink', $('right')).forEach((a, i) => {
    a.classList.toggle('sel', i === n)
    if (i === n) {
      let t = a.getBoundingClientRect()
      if (t.top < 80 || t.bottom > innerHeight)
        $('right').scrollTop += t.top - innerHeight * 0.4
    }
  })
}
let pending = false
function rememberPage() {
  if (!current || freeze) return
  state.positions[id] = Math.round(scrollY)
}
let savejob
addEventListener(
  'scroll',
  () => {
    if (!pending) {
      pending = true
      requestAnimationFrame(() => {
        pending = false
        indicator()
        rememberPage()
      })
    }
    clearTimeout(savejob)
    savejob = setTimeout(save, 300)
  },
  { passive: true }
)
addEventListener('pagehide', () => {
  rememberPage()
  save()
})
function target() {
  let s = location.hash.replace(/^#\/?/, '').split('/')
  try {
    return [s[0] || 'home', decodeURIComponent(s.slice(1).join('/'))]
  } catch {
    return ['home', '']
  }
}
function restore() {
  let tick = ++job
  requestAnimationFrame(() => {
    if (tick !== job) return
    let [, frag] = target()
    if (frag) jump(frag)
    else scrollTo(0, current ? state.positions[id] || 0 : 0)
    freeze = false
    indicator()
  })
}
function closeMenu() {
  root.classList.remove('drawer')
}
let request
async function route() {
  closeMenu()
  const [key, frag] = target()
  if (!freeze && id === key && frag) {
    jump(frag)
    return
  }
  rememberPage()
  freeze = true
  job++
  fr = null
  tocs = []
  request?.abort()
  id =
    Object.hasOwn(pages, key) ||
    Object.hasOwn(nav, key) ||
    /^book[1-4]$/.test(key)
      ? key
      : 'home'
  if (key !== id) toast('这个链接已变更，已返回首页')
  current = pages[id]
  let body
  if (current) {
    const controller = (request = new AbortController())
    main.textContent = '正在加载…'
    $('right').replaceChildren()
    try {
      const response = await fetch('data/' + id + '.html', {
        signal: controller.signal,
      })
      if (!response.ok) throw Error()
      body = await response.text()
      if (controller.signal.aborted) return
    } catch {
      if (controller.signal.aborted) return
      current = null
      main.innerHTML =
        '<h1>文章暂时无法加载</h1><button id="retry">重试</button>　' +
        go('home', '返回首页')
      $('retry').onclick = route
      return
    }
  }
  section = current
    ? {
        book: 'books',
        week: 'weeks',
        wiki: 'wiki',
        paper: 'papers',
        lab: 'labs',
        other: 'books',
      }[current.kind]
    : id.startsWith('book')
    ? 'books'
    : id
  $('nav').innerHTML = Object.entries(nav)
    .map(([k, t]) => go(k, t, section === k ? 'sel' : ''))
    .join('')
  if (current) {
    state.history = [
      id,
      ...state.history.filter((k) => k !== id && pages[k]),
    ].slice(0, 100)
    order = current.vol ? volume(current.vol) : by(current.kind)
  }
  document.title =
    (current?.title || nav[id] || vols[+id.slice(-1) - 1]) + ' · AI 自学研习录'
  root.classList.toggle('front', id === 'home' || id === 'books')
  main.innerHTML = current ? article(current, body) : listing()
  tree()
  save()
  if (current) controls()
  if (id === 'mine') bindBackup()
  if (id === 'b3-00') {
    first(body)
    return
  }
  headings()
  restore()
}
$('burger').onclick = () => {
  if (root.classList.toggle('drawer')) positionTree()
}
$('veil').onclick = closeMenu
addEventListener('hashchange', route)
document.addEventListener('click', (ev) => {
  let a = ev.target.closest('a[href^="#/"]')
  if (!a) return
  if ($('finder').open) $('finder').close()
  closeMenu()
  if (a.hash === location.hash) {
    ev.preventDefault()
    let t = target()[1]
    if (t) jump(t)
    else scrollTo(0, 0)
  }
})
let searchIndex, loadingIndex
function makeIndex(text) {
  return pool.map((x) => {
    const title = [x.title, x.story, x.short, x.num, x.slug]
      .filter(Boolean)
      .join(' ')
    const z = [title, x.group, x.tags, x.desc, text[x.id]]
      .filter(Boolean)
      .join(' ')
    return { x, title: title.toLowerCase(), raw: z, z: z.toLowerCase() }
  })
}
async function results() {
  const terms = $('query')
    .value.trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
  const match = $('matches')
  if (!terms.length) {
    match.innerHTML =
      '<p>按标题、原文、标签或论文名搜索</p>' +
      ['注意力', 'GRPO', '贝叶斯', 'KV Cache', 'LoRA', '训练集']
        .map((t) => '<button class="suggest">' + t + '</button>')
        .join('')
    all('.suggest', match).forEach(
      (a) =>
        (a.onclick = () => {
          $('query').value = a.textContent
          results()
        })
    )
    return
  }
  if (!searchIndex) {
    match.textContent = '正在加载搜索索引…'
    if (loadingIndex) return
    try {
      loadingIndex = fetch('data/search.json')
      const response = await loadingIndex
      if (!response.ok) throw Error()
      searchIndex = makeIndex(await response.json())
      return results()
    } catch {
      match.textContent = '索引加载失败，请重新输入关键词重试。'
    } finally {
      loadingIndex = null
    }
    return
  }
  let list = searchIndex
    .filter((e) => terms.every((t) => e.z.includes(t)))
    .sort(
      (a, b) =>
        Number(b.title.includes(terms[0])) - Number(a.title.includes(terms[0]))
    )
  match.innerHTML =
    '<p>' +
    (list.length
      ? '找到 ' + list.length + ' 条结果'
      : '没有匹配项，试试更短的关键词。') +
    '</p>'
  let j = 0
  function more() {
    match.querySelector('.more')?.remove()
    match.insertAdjacentHTML(
      'beforeend',
      list
        .slice(j, j + 35)
        .map(({ x, raw, z }) => {
          let a = z.indexOf(terms[0]),
            b = a + terms[0].length
          return go(
            x.id,
            '<small>' +
              place(x) +
              '　' +
              safe(x.group) +
              '</small><b>' +
              label(x) +
              '</b><div>' +
              safe(raw.slice(Math.max(a - 30, 0), a)) +
              '<mark>' +
              safe(raw.slice(a, b)) +
              '</mark>' +
              safe(raw.slice(b, b + 62)) +
              '</div>'
          )
        })
        .join('')
    )
    j += 35
    if (j < list.length) {
      let btn = document.createElement('button')
      btn.className = 'more'
      btn.textContent = '更多结果'
      btn.onclick = more
      match.append(btn)
    }
  }
  more()
}
function look() {
  if (!$('finder').open) $('finder').showModal()
  $('query').select()
  results()
}
$('search').onclick = look
$('query').oninput = results
$('query').onkeydown = (e) => {
  if (e.key === 'Enter' && !e.isComposing)
    $('matches').querySelector('a')?.click()
}
addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    look()
  }
  if (e.key === 'Escape') closeMenu()
})
try {
  const saved = localStorage.getItem(storage)
  if (saved) state = validate(JSON.parse(saved))
} catch {
  toast('本地记录不可用，请检查浏览器存储权限。')
}
apply()
route()

document.addEventListener(
  'keydown',
  (e) => {
    if (e.key === 'Escape' && $('finder').open) {
      e.preventDefault()
      $('finder').close()
    }
  },
  true
)
