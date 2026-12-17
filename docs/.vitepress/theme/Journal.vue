<script setup>
import { computed, ref } from 'vue'
import { data } from './journal.data.js'
const selected = ref('全部')
const visible = computed(() =>
  data.articles.filter(
    (a) => selected.value === '全部' || selected.value === a.section
  )
)
</script>

<template>
  <div class="journal">
    <section class="intro">
      <div>
        <p>你好，我是老李。</p>
        <h1>写代码，研究 AI，<br />也记录生活。</h1>
        <a href="#articles" class="read">浏览文章　↓</a>
      </div>
      <img src="/study.png" alt="树影下的书桌、笔记本和咖啡" />
    </section>
    <section class="shelf">
      <div class="bar">
        <h2>AI 自学研习录</h2>
        <a target="_self" href="/ai/">进入专题 ↗</a>
      </div>
      <div class="covers">
        <a
          v-for="(name, i) in data.volumes"
          :key="name"
          :href="'/ai/#/book' + (i + 1)"
          target="_self"
        >
          <img :src="'/ai/assets/images/cover' + (i + 1) + '.svg'" alt="" />
          <strong>{{ name }}</strong>
        </a>
      </div>
    </section>
    <div id="articles">
      <section>
        <div class="bar">
          <h2>最新文章</h2>
          <div class="filters">
            <button
              v-for="s in ['全部', ...data.sections]"
              :key="s"
              :aria-pressed="selected === s"
              @click="selected = s"
            >
              {{ s }}
            </button>
          </div>
        </div>
        <a
          v-for="a in visible"
          :key="a.url"
          class="story"
          :href="a.url"
          :target="a.url === '/ai/' ? '_self' : undefined"
        >
          <strong>{{ a.title }}</strong
          ><time v-if="a.date">{{ a.date }}</time>
          <p>{{ a.summary }}</p>
        </a>
      </section>
      <aside>
        <h2>关于我</h2>
        <p>
          网文内容审核后端工程师。这里写工程实践、AI 学习笔记，也聊投资和育儿。
        </p>
        <a href="/about">了解更多 →</a>
        <h3>学习计划</h3>
        <a href="/ai/#/weeks" target="_self">2027 年 · 21 周实践 ↗</a>
        <p>研习录共收录 {{ data.total }} 篇内容</p>
      </aside>
    </div>
  </div>
</template>
