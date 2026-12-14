/** 账户栏目使用本地数据。交易记录仅展示素材中的空列表。 */
const accountSections = ['info', 'funds', 'venues', 'health']
const accountPage = {
  data:{start:'2026-12-12',end:'2027-01-12',order:['日期降序','日期升序'],sizes:['10','20','50'],size:'10',sort:'排序方式',message:''},
  /**
   * 作用：根据菜单参数选择栏目。
   * 输入：query -- 路由参数，section 为栏目键。
   * 输出：无返回值。
   * 使用示例：打开 ?section=funds 显示经费视图。
   */
  onLoad(query){
    const section=accountSections.includes(query.section)?query.section:'info'
    const profile = { name: '', netid: '', student: '' }
    if (section === 'info') {
      try {
        for (const key of Object.keys(profile)) {
          profile[key] = wx.getStorageSync('profile.' + key) || ''
        }
      } catch (err) {
        wx.showToast({title:'浏览器未允许读取本地信息'})
      }
    }
    this.setData({section,profile})
  },
  /**
   * 作用：更新交易列表的筛选条件。
   * 输入：event -- 选择器字段和值。
   * 输出：无返回值。
   * 使用示例：选择每页 20 条后显示 20。
   */
  select(event){
    const key=event.currentTarget.dataset.key
    let value=event.detail.value
    if(key==='sort') value=this.data.order[value]
    if(key==='size') value=this.data.sizes[value]
    this.setData({[key]:value})
  },
  /**
   * 作用：展示或关闭本地详情和筛选反馈。
   * 输入：event -- 元素的提示文案，空值表示关闭。
   * 输出：无返回值。
   * 使用示例：点击查看详情显示需支付金额，确认后关闭。
   */
  notice(event){this.setData({message:event.currentTarget.dataset.message||''})}
}
