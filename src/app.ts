import { createApp } from 'vue'
import initBoot from './boot';
import './app.scss'
import 'uno.css'
const App = createApp({
  // 入口组件不需要实现 render 方法，即使实现了也会被 taro 所覆盖
})
//初始化启动
initBoot(App);
export default App
