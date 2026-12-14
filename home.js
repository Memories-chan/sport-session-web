/** 校园选择页与预约管理共用本机预约列表。 */
const homePage = {
  data: { records: [] },

  /**
   * 作用：按日期从早到晚展示最近的三条已预约记录。
   * 输入：无。
   * 输出：无返回值，更新首页摘要。
   * 使用示例：进入首页触发 onLoad()，默认依次显示 14、15、16 日。
   */
  onLoad() {
    const records = visibleRecords({
      records: loadRecords(),
      tab: '我的预约',
      status: '已预约'
    })
    records.sort((a, b) => a.date.localeCompare(b.date))
    this.setData({ records: records.slice(-3) })
  }
}
