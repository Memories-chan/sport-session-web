/** 管理本机预约列表，兼容旧版逐条保存的日期和状态。 */
const december16 = { id:'court-d', code:'RB-2HBNTO3XE9', date:'2026-12-16' }
const initial = [
  december16,
  { id: 'court-c', code:'RB-11694J33O3', date:'2026-12-15' },
  { id: 'court-a', code:'RB-7O8FA4QNFG', date: '2026-12-14' },
  { id: 'court-b', code:'RB-6RDSZUKKZO', date: '2026-12-09' }
]
// 所有预约共用同一费用，忽略旧记录保存的金额。
const fixedFee = '运动时 ¥5'
const recordsKey = 'sport-records.v3'

/**
 * 作用：合并保存的日期和状态，兼容旧版单独保存的日期。
 * 输入：item -- 含固定 ID、编号与初始日期的记录。
 * 输出：卡片与首页共用的完整记录。
 * 使用示例：readRecord(initial[0]) 首次返回第一条记录的日期和状态。
 */
function readRecord(item) {
  let date = item.date
  let status = '已预约'
  try {
    date = wx.getStorageSync('sport-dates.v1.' + item.id) || date
    if (wx.getStorageSync('sport-cancel.v1.' + item.id)) status = '已取消'
    const saved = JSON.parse(wx.getStorageSync('sport-edit.v1.' + item.id) || 'null')
    if (saved && /^\d{4}-\d{2}-\d{2}$/.test(saved.date)) date = saved.date
  } catch (err) {
    wx.showToast({title:'读取本地预约记录失败'})
  }
  return { ...item, date, label:formatDate(date), status, hidden:false }
}

/**
 * 作用：读取整份预约列表，首次使用时合并截图记录和旧版修改。
 * 输入：无。
 * 输出：包含中文日期的记录数组；已保存的空数组表示全部删除。
 * 使用示例：loadRecords() 首次返回四条预约记录。
 */
function loadRecords() {
  // 首次读取旧列表时只补 16 日这一条，保留用户修改过的日期和隐藏状态。
  const current = wx.getStorageSync(recordsKey)
  const saved = current ?? wx.getStorageSync('sport-records.v2')
  if (saved === null) return initial.map(readRecord)
  const rows = JSON.parse(saved)
  if (current === null && !rows.some(row => row.id === december16.id || row.code === december16.code)) {
    rows.unshift(readRecord(december16))
  }
  // 旧版保存的费用不再参与显示，编号沿用本机已保存的值。
  return rows.map(({id, code, date, status, hidden = false}) => ({
    id, code, date, status, hidden, label:formatDate(date)
  }))
}

/**
 * 作用：取出符合当前标签、日期与状态的记录。
 * 输入：state -- 预约管理页面状态。
 * 输出：筛选后的记录数组。例如选择「我的邀请」时返回空数组。
 */
function visibleRecords(state) {
  if (state.tab !== '我的预约') return []
  return state.records.filter(item => !item.hidden &&
    (state.status === '全部' || item.status === state.status) &&
    (!state.day || item.date === state.day))
}

/**
 * 作用：把存储日期转换为卡片上的中文日期。
 * 输入：date -- 日期选择器使用的 YYYY-MM-DD 字符串。
 * 输出：中文日期，例如 2026年12月9日。
 */
function formatDate(date) {
  const [year, month, day] = date.split('-')
  return year + '年' + Number(month) + '月' + Number(day) + '日'
}

const recordsPage = {
  data: { records: [], editingId:'', popup:'', week:['日','一','二','三','四','五','六'], days:[], monthLabel:'', tab:'我的预约', status:'已预约', day:'', detail:null },

  /**
   * 作用：打开日历，默认定位到参考图所在月份。
   * 输入：无。
   * 输出：无返回值。
   * 使用示例：点击预约日期显示十二月的日期网格。
   */
  openCalendar() {
    const date=this.data.day || '2026-12-12'
    this.renderMonth(Number(date.slice(0,4)),Number(date.slice(5,7))-1)
  },

  /**
   * 作用：切换日历月份。
   * 输入：event -- shift 为上一月或下一月的偏移。
   * 输出：无返回值。
   * 使用示例：点击右箭头显示下一月。
   */
  calendarMonth(event) {
    this.renderMonth(this.data.year,this.data.month+Number(event.currentTarget.dataset.shift))
  },

  /**
   * 作用：生成按星期对齐的月份日期。
   * 输入：year -- 年份；month -- 从零开始的月份，可跨年。
   * 输出：无返回值，更新日历视图。
   * 使用示例：renderMonth(2026,11) 生成十二月，首日为星期二。
   */
  renderMonth(year,month) {
    const first=new Date(year,month,1)
    const days=[]
    for(let i=0;i<first.getDay();i++) days.push({label:'',date:''})
    year=first.getFullYear()
    month=first.getMonth()
    const last=new Date(year,month+1,0).getDate()
    for(let i=1;i<=last;i++){
      const date=year+'-'+('0'+(month+1)).slice(-2)+'-'+('0'+i).slice(-2)
      days.push({label:i+'日',date})
    }
    this.setData({popup:'calendar',year,month,days,monthLabel:year+'年'+(month+1)+'月'})
  },

  /**
   * 作用：按固定 ID 恢复本地日期，首次打开时使用截图日期。
   * 输入：无。
   * 输出：无返回值，刷新卡片日期。
   */
  onLoad() {
    this.setData({ records:loadRecords() })
  },

  /**
   * 作用：通过页码打开编辑器，或在编辑器内切换记录。
   * 输入：event -- 记录选择框的 change 事件，页码点击时无选中值。
   * 输出：无返回值。
   * 使用示例：点分页「1」默认打开当前筛选结果中的第一条记录。
   */
  editRecord(event) {
    const id = event.detail.value || visibleRecords(this.data)[0]?.id || this.data.records[0]?.id
    this.setData({editingId:id || 'new'})
  },

  /**
   * 作用：放弃表单草稿并关闭编辑器。
   * 输入：无。
   * 输出：无返回值。
   * 使用示例：更改日期后点取消，原记录保持原值。
   */
  dismissEditor() { this.setData({editingId:''}) },

  /**
   * 作用：把一次增删改保存到本机，成功后同步页面。
   * 输入：records -- 操作后的完整记录数组。
   * 输出：保存成功返回 true，失败返回 false。
   * 使用示例：persistRecords([]) 保存空列表，重开后仍为空。
   */
  persistRecords(records) {
    try {
      // 中文日期由 date 生成，不重复写入本地存储。
      const saved = JSON.stringify(records, ['id', 'code', 'date', 'status', 'hidden'])
      // 新版独立保存，主动删除 16 日记录后不会再次补回。
      wx.setStorageSync(recordsKey, saved)
    } catch (err) {
      wx.showToast({title:'保存失败，请重试'})
      return false
    }
    this.setData({records, editingId:''})
    return true
  },

  /**
   * 作用：保存日期和显示设置；新增时自动生成独立编号。
   * 输入：event -- 保存按钮事件，表单提供日期及显示设置。
   * 输出：失败返回 false，成功无返回值。
   * 使用示例：将日期改为 2026-12-18 后保存，原编号继续显示。
   */
  saveRecord(event) {
    const form = event.currentTarget.form
    if (!form.reportValidity()) return false
    const fields = new FormData(form)
    const date = fields.get('date')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
    const id = this.data.editingId
    const records = loadRecords()
    const values = {date, label:formatDate(date), hidden:fields.get('visibility') === 'hidden'}
    let restoredStatus
    if (id === 'new') {
      const newId = crypto.randomUUID()
      const code = 'DEMO-' + newId.slice(0, 8).toUpperCase()
      records.unshift({...values, id:newId, code, status:'已预约'})
    } else {
      const record = records.find(row => row.id === id)
      if (!record) {
        wx.showToast({title:'该记录已删除，请重新打开页面'})
        return false
      }
      if (record.hidden && !values.hidden) restoredStatus = record.status
      Object.assign(record, values)
    }
    if (!this.persistRecords(records)) return false
    if (id === 'new' || restoredStatus) {
      this.setData({status:restoredStatus || '已预约', day:'', tab:'我的预约'})
    }
  },

  /**
   * 作用：确认后永久删除当前选中的本机记录。
   * 输入：无。
   * 输出：取消或保存失败返回 false，成功无返回值。
   * 使用示例：选中一条记录并点删除，确认后该记录从列表消失。
   */
  deleteRecord() {
    const id = this.data.editingId
    const record = this.data.records.find(row => row.id === id)
    if (!record || !window.confirm('删除本机记录 #' + record.code + '？')) return false
    if (!this.persistRecords(loadRecords().filter(row => row.id !== id))) return false
  },

  /**
   * 作用：切换标签、日期过滤条件或预约状态。
   * 输入：event -- 元素字段与选择值。
   * 输出：无返回值。
   * 使用示例：点击我的邀请显示邀请列表。
   */
  filter(event) {
    const {key,value}=event.currentTarget.dataset
    this.setData({popup:'',[key]:value})
  },

  /**
   * 作用：按卡片打开详情。
   * 输入：event -- 包含预约 ID 的点击事件。
   * 输出：无返回值。
   * 使用示例：点卡片标题后显示该条详情。
   */
  showRecord(event) {
    const id = event.currentTarget.dataset.id
    const detail = this.data.records.find(item => item.id === id)
    if (detail) this.setData({detail})
  },

  /**
   * 作用：点击卡片的取消按钮时按固定 ID 隐藏该记录。
   * 输入：event -- 包含记录 ID 的点击事件。
   * 输出：保存成功返回 true，失败返回 false。
   * 使用示例：点取消后记录从列表消失，可在页码「1」中恢复。
   */
  hideRecord(event) {
    const id = event.currentTarget.dataset.id
    const records = loadRecords()
    const record = records.find(row => row.id === id)
    // 只修改本机可见性，保留原预约状态，避免重复提示。
    if (!record || record.hidden || record.status !== '已预约') return false
    record.hidden = true
    return this.persistRecords(records)
  },

  /**
   * 作用：关闭详情。
   * 输入：无。
   * 输出：无返回值。
   * 使用示例：点确认后返回列表。
   */
  close() {
    this.setData({detail:null})
  }
}
