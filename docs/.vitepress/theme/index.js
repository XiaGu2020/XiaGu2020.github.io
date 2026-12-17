import DefaultTheme from 'vitepress/theme'
import Journal from './Journal.vue'
import './journal.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('Journal', Journal)
  },
}
