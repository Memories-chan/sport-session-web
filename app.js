/** 浏览器入口。使用本机存储保存日期，通过地址片段切换页面。 */
const wx = {
  /** 作用：读取本地数据。输入：key -- 记录键。输出：已保存的字符串或空值。 */
  getStorageSync(key) { return localStorage.getItem('sport-session-web:'+key) },
  /** 作用：写入本地数据。输入：key -- 键；value -- 日期或状态。输出：无返回值。 */
  setStorageSync(key,value) { localStorage.setItem('sport-session-web:'+key,value) },
  /** 作用：显示失败提示。输入：options -- 含 title 的提示对象。输出：无返回值。 */
  showToast(options) { window.alert(options.title) }
}
const entries=[
  {name:'我的个人信息',url:'/pages/account/index?section=info'},
  {name:'预约管理',url:'/pages/records/index'},
  {name:'我的体育经费',url:'/pages/account/index?section=funds'},
  {name:'常用场馆',url:'/pages/account/index?section=venues'},
  {name:'我的健康证',url:'/pages/account/index?section=health'}
]
// 转义表只创建一次，供各页面共用。
const htmlEntities = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}
let page, render
/** 作用：安全显示动态文字。输入：value -- 字段值。输出：经 HTML 转义的文字。 */
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g,ch => htmlEntities[ch])
}
/** 作用：更新可见内容。输入：无。输出：无返回值。 */
function refresh() { document.getElementById('app').innerHTML=render(page.data) }
/** 作用：打开地址对应的视图。输入：无。输出：无返回值。 */
function navigate() {
  const [path,query]=location.hash.slice(1).split('?')
  const [model,view]=path==='/pages/account/index'?[accountPage,renderAccount]:path==='/pages/records/index'?[recordsPage,renderRecords]:[homePage,renderHome]
  render=view
  page={...model,data:{...model.data,entries,open:false,section:'records'},
    /** 作用：合并页面字段。输入：change -- 修改项。输出：无返回值。 */
    setData(change){Object.assign(this.data,change)}
  }
  page.onLoad(Object.fromEntries(new URLSearchParams(query)))
  refresh()
  window.scrollTo(0,0)
}
/** 作用：把网页操作交给页面逻辑。输入：event -- 点击或表单事件。输出：无返回值。 */
function dispatch(event) {
  const change=event.type==='change'
  const el=event.target.closest(change?'[data-change]':'[data-tap]')
  if(!el)return
  const name=el.dataset[change?'change':'tap']
  if(name==='toggle')page.data.open=!page.data.open
  else {
    if (!Object.prototype.hasOwnProperty.call(page, name) || typeof page[name] !== 'function') return
    if(change && event.target.type==='date' && !event.target.value)return
    if (page[name]({currentTarget:el,detail:{value:event.target.value}}) === false) return
  }
  refresh()
  // 保存失败时上面已返回。刷新列表后再打开弹窗，关闭时无需再次刷新。
  if (name === 'hideRecord') document.getElementById('hidden-notice').showModal()
}

/**
 * 作用：保存账号页当前输入，不刷新输入框，以保留光标和中文输入状态。
 * 输入：event -- 由三个个人信息输入框之一触发的 input 事件。
 * 输出：无返回值。清空后恢复遮盖。
 * 使用示例：在姓名框输入“小林”，刷新后本机仍显示“小林”。
 */
function saveProfileInput(event) {
  const field = event.target.dataset.profile
  if (page.data.section !== 'info' || !Object.prototype.hasOwnProperty.call(page.data.profile, field)) return
  const value = event.target.value
  page.data.profile[field] = value
  try {
    wx.setStorageSync('profile.' + field, value)
  } catch (err) {
    wx.showToast({title:'本次输入仅在当前页面有效，浏览器未允许保存'})
  }
}
document.addEventListener('input',saveProfileInput)
window.addEventListener('hashchange',navigate)
document.addEventListener('click',dispatch)
document.addEventListener('change',dispatch)
navigate()
