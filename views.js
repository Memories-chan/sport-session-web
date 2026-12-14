/** 渲染预约卡片、编辑窗口和各栏目页面。 */
// 素材文件名取自初始日期。用户改期后，编号仍按原记录匹配。
const codeDays = new Map(initial.map(({code, date}) => [code, date.slice(-2)]))
const dateDays = new Map(initial.map(({date}) => [date, date.slice(-2)]))

/**
 * 作用：绘制一条预约卡片，用同一份数据展示日期与费用。
 * 输入：item -- 含编号、日期和状态的预约记录。
 * 输出：HTML 字符串。使用示例：renderCard(loadRecords()[0]) 生成第一张卡片。
 */
function renderCard(item) {
  const art = item.id === 'court-b' ? 1 : 0
  const numberDay = codeDays.get(item.code)
  return `<div class="panel art-${art}"><img class="strip" width="1206" height="${art ? 591 : 702}" src="assets/reference/card${art}.png?v=edge-clean2" alt=""><div class="hit" style="left:12.27197%;top:2.84900%;width:73.79768%;height:95.72650%;" data-id="${escapeHTML(item.id)}" data-tap="showRecord" aria-label="预约详情 #${escapeHTML(item.code)} ${fixedFee}"></div>
<span class="venue-character display-only" style="top:${art ? 11.84 : 12.11}%">校</span>
${item.date !== (art ? '2026-12-09' : '2026-12-14') ? `<div class="hit display-only" style="left:31.34328%;top:${art ? 54.82234 : 48.0057}%;height:${art ? 10.99831 : 9.25926}%"><div class="newdate">${escapeHTML(item.label)}</div></div>` : ''}
<div class="card-cost display-only${numberDay ? ' reference-code' : ''}">
  ${numberDay
    ? `<img src="assets/reference/number-${numberDay}.png" alt="#${escapeHTML(item.code)}">`
    : `<span class="record-code"><span class="code-prefix">#</span>${escapeHTML(item.code)}</span>`}
  <span class="record-fee">${fixedFee}</span>
</div>
${(art === 0 && item.status ==='已预约') ? `<div class="hit" style="left:25.87065%;top:77.77778%;width:13.93035%;height:15.38462%;" data-id="${escapeHTML(item.id)}" data-tap="hideRecord" aria-label="取消显示，仅在本机隐藏预约记录"></div>` : ""}${(!art && item.status === '已取消') ? `<div class="hit" style="left:65.50580%;top:10.68376%;width:16.58375%;height:12.25071%;"><div class="cancelled">已取消</div></div>
<div class="hit" style="left:25.62189%;top:77.77778%;width:13.93035%;height:15.38462%;"><div class="blank"></div></div>` : ""}</div>`
}

/**
 * 作用：绘制页码「1」打开的编辑面板。
 * 输入：records -- 可选记录；item -- 当前编辑的记录。
 * 输出：HTML 字符串。使用示例：切换记录后显示该记录已保存的值。
 */
function renderEditor(records,item) {
  const adding = !item
  const date = item?.date || new Date().toLocaleDateString('sv-SE')
  return `<div class="shade"><form class="record-editor" role="dialog" aria-modal="true" aria-label="编辑预约记录" onsubmit="return false">
    <strong>${adding?'新增预约记录':'编辑预约记录'}</strong>
    <label>选择记录<select data-change="editRecord">${records.map(row =>
      `<option value="${escapeHTML(row.id)}" ${row.id===item?.id?'selected':''}>#${escapeHTML(row.code)}${row.hidden?'（已隐藏）':''}</option>`).join('')}<option value="new" ${adding?'selected':''}>＋ 新增预约记录</option></select></label>
    <label>日期<input type="date" name="date" required value="${escapeHTML(date)}"></label>
    ${adding ? '' : `<label>列表显示<select name="visibility">
      <option value="visible" ${item.hidden?'':'selected'}>显示</option>
      <option value="hidden" ${item.hidden?'selected':''}>隐藏</option>
    </select></label>`}
    <p>费用　${fixedFee}</p>
    <div class="editor-actions">${adding?'':'<button type="button" data-tap="deleteRecord">删除</button>'}<button type="button" data-tap="dismissEditor">取消</button><button type="button" data-tap="saveRecord">保存</button></div>
  </form></div>`
}
/**
 * 作用：生成账户与预约管理共用的页头和栏目菜单。
 * 输入：state -- 页面状态。
 * 输出：可显示的 HTML 字符串。
 * 使用示例：renderMenu({section:"records", open:false}) 返回收起的预约菜单。
 */
function renderMenu(state){
 const {section,open,entries}=state
 const brand = section === 'info' ? 'pages/account/art/brand-info.png' : 'assets/brand.png'
 return `<div class="brand"><img class="strip" src="${brand}?v=edge-clean2" alt=""><a class="accountlink" href="#/pages/account/index?section=info" aria-label="我的账号"></a></div>
<div class="menu-shell"><div class="wrap"><img class="strip" src="assets/reference/nav-${escapeHTML(section)}.png?v=edge-clean2" alt=""><a class="back" href="#/pages/home/index" aria-label="返回首页"></a><div class="trigger" data-tap="toggle" aria-label="展开栏目菜单"></div>${(open) ? `<div class="overlay" data-tap="toggle"></div>` : ""}${(open) ? `<div class="list"><img class="strip" src="assets/reference/${escapeHTML(section==='info'?'choices':'choices-'+section)}.png?v=edge-clean2" alt="">${entries.map((item,index)=>`<a class="option" style="top:${escapeHTML(index*19.4)}%" href="#${escapeHTML(item.url)}" aria-label="${escapeHTML(item.name)}"></a>`).join("")}</div>` : ""}</div></div>`
}
/**
 * 作用：生成当前Records视图。
 * 输入：state -- 页面状态。
 * 输出：可显示的 HTML 字符串。
 * 使用示例：页面切换时传入当前状态，返回对应页面。
 */
function renderRecords(state){
 const {tab,popup,day,week,days,year,month,monthLabel,status,records,detail}=state
 const rows=visibleRecords(state)
 const editing = state.editingId && records.find(item => item.id === state.editingId)
 return `${renderMenu(state)}
<div class="panel head"><img class="strip" src="assets/reference/head-${escapeHTML(tab==='我的邀请'?'invite':(tab==='我的排队'?'queue':(status==='已取消'?'cancelled':'base')))}.png?v=edge-clean2" alt=""><div class="hit" style="left:9.95025%;top:21.23142%;width:23.38308%;height:36.09342%;" data-key="tab" data-value="我的预约" data-tap="filter" aria-label="我的预约"></div><div class="hit" style="left:33.33333%;top:21.23142%;width:23.38308%;height:36.09342%;" data-key="tab" data-value="我的邀请" data-tap="filter" aria-label="我的邀请"></div><div class="hit" style="left:56.71642%;top:21.23142%;width:23.38308%;height:36.09342%;" data-key="tab" data-value="我的排队" data-tap="filter" aria-label="我的排队"></div><div class="hit" style="left:9.95025%;top:63.69427%;width:31.50912%;height:27.17622%;" data-tap="openCalendar" aria-label="预约日期">${(day) ? `<span class="day">${escapeHTML(day)}</span>` : ""}</div>${(tab==='我的预约') ? `<div class="hit" style="left:50.66335%;top:60.50955%;width:37.31343%;height:30.78556%;" data-key="popup" data-value="status" data-tap="filter" aria-label="状态">${(status==='全部') ? `<span class="allstate">全部</span>` : ""}</div>` : ""}${(popup) ? `<div class="dismiss" data-key="popup" data-value="" data-tap="filter"></div>` : ""}${(popup==='status') ? `<div class="options"><img class="strip" src="assets/reference/states.png?v=edge-clean2" alt=""><div class="hit" style="left:0.00000%;top:3.90244%;width:100.00000%;height:32.43902%;" data-key="status" data-value="全部" data-tap="filter" aria-label="全部"></div><div class="hit" style="left:0.00000%;top:36.34146%;width:100.00000%;height:32.43902%;" data-key="status" data-value="已预约" data-tap="filter" aria-label="已预约"></div><div class="hit" style="left:0.00000%;top:68.78049%;width:100.00000%;height:32.43902%;" data-key="status" data-value="已取消" data-tap="filter" aria-label="已取消"></div></div>` : ""}${(popup==='calendar') ? `<div class="calendar">${(year===2026 && month===11 && !day) ? `<img class="exactcal" src="assets/reference/calendar.png?v=edge-clean2" alt="">` : ""}<div class="calbar"><span data-shift="-1" data-tap="calendarMonth">‹</span>${escapeHTML(monthLabel)}<span data-shift="1" data-tap="calendarMonth">›</span></div><div class="grid">${week.map(item=>`<span class="muted">${escapeHTML(item)}</span>`).join("")}${days.map(item=>`<div data-value="${escapeHTML(item.date)}" data-key="day" data-tap="filter" class="${escapeHTML(item.date===day?'on':'')}">${escapeHTML(item.label)}</div>`).join("")}</div>${(day) ? `<div class="clear" data-key="day" data-value="" data-tap="filter">清除日期筛选</div>` : ""}</div>` : ""}</div>
${rows.map(renderCard).join('')}
${!rows.length && tab==='我的预约' ? '<div class="records-empty">暂无符合条件的预约记录</div>' : ''}
<div class="panel"><img class="strip" src="assets/reference/${tab==='我的预约'?'tail':'empty-invite'}.png?v=edge-clean2" alt="">
${tab==='我的预约' ? '<button type="button" class="page-one" data-tap="editRecord" aria-label="第1页，管理预约记录"></button>' : ''}</div>
${state.editingId ? renderEditor(records,editing) : ''}
${detail ? renderDetail(detail) : ''}
<dialog id="hidden-notice" aria-labelledby="hidden-heading">
  <img class="notice-check" src="assets/reference/notice-check.png" width="264" height="264" alt="">
  <h2 id="hidden-heading" tabindex="-1" autofocus>您的预约已经成功取消</h2>
  <form method="dialog"><button type="submit" aria-label="关闭"><img src="assets/reference/notice-close.png" width="230" height="111" alt="关闭"></button></form>
</dialog>`
}
/**
 * 作用：生成当前Account视图。
 * 输入：state -- 页面状态。
 * 输出：可显示的 HTML 字符串。
 * 使用示例：页面切换时传入当前状态，返回对应页面。
 */
function renderAccount(state){
 const {section,order,sizes,start,end,size,sort,message}=state
 return `${renderMenu(state)}
${(section==='info') ? `<div class="panel"><img class="strip" src="pages/account/art/info0.png?v=edge-clean2" alt="">
<input class="profile-field" style="top:20.7%" type="text" aria-label="编辑姓名" data-profile="name" maxlength="80" placeholder="••••" value="${escapeHTML(state.profile.name)}" autocomplete="off" autocapitalize="off" spellcheck="false">
<input class="profile-field" style="top:54.5%" type="text" aria-label="编辑NetID" data-profile="netid" maxlength="80" placeholder="••••" value="${escapeHTML(state.profile.netid)}" autocomplete="off" autocapitalize="off" spellcheck="false">
<input class="profile-field" style="top:71.4%" type="text" aria-label="编辑学工号" data-profile="student" maxlength="80" placeholder="••••" value="${escapeHTML(state.profile.student)}" autocomplete="off" autocapitalize="off" spellcheck="false"></div>` : ""}
${(section==='venues') ? `<div class="panel"><img class="strip" src="pages/account/art/venues0.png?v=edge-clean2" alt=""><a class="hit" style="left:9.12106%;top:79.82026%;width:31.50912%;height:12.25490%;" href="#/pages/home/index" aria-label="浏览场馆"></a></div>` : ""}
${(section==='info' || section==='venues') ? `<img class="strip" src="pages/account/art/foot-${escapeHTML(section)}.png?v=edge-clean2" alt="">` : ""}
${(section==='health') ? `<div class="panel"><img class="strip" src="pages/account/art/health0.png?v=edge-clean2" alt=""><img class="strip" src="pages/account/art/health1.png?v=edge-clean2" alt=""><img class="strip" src="pages/account/art/health2.png?v=edge-clean2" alt=""><div class="hit" style="left:14.26202%;top:59.86733%;width:71.80763%;height:5.63847%;" data-message="请前往场馆官方系统办理健康证明。" data-tap="notice" aria-label="开始健康证明申请"></div></div>` : ""}
${(section==='funds') ? `<div class="panel"><img class="strip" src="pages/account/art/funds0.png?v=edge-clean2" alt=""><img class="strip" src="pages/account/art/funds1.png?v=edge-clean2" alt=""><img class="strip" src="pages/account/art/funds2.png?v=edge-clean2" alt=""><label class="hit" style="left:23.21725%;top:36.95593%;width:62.18905%;height:4.21736%;" data-key="start" data-change="select" aria-label="start">${(start!=='2026-12-12') ? `<div class="value">${escapeHTML(start)}</div>` : ""}<input type="date" value="${escapeHTML(start)}" max="${escapeHTML(end)}" aria-label="start"></label><label class="hit" style="left:23.21725%;top:44.52555%;width:62.18905%;height:4.19032%;" data-key="end" data-change="select" aria-label="end">${(end!=='2027-01-12') ? `<div class="value">${escapeHTML(end)}</div>` : ""}<input type="date" value="${escapeHTML(end)}" min="${escapeHTML(start)}" aria-label="end"></label><label class="hit" style="left:15.75456%;top:57.25872%;width:67.57877%;height:4.05515%;" data-key="sort" data-change="select" aria-label="sort">${(sort!=='排序方式') ? `<div class="value">${escapeHTML(sort)}</div>` : ""}<select aria-label="sort">${order.map((v,i)=>`<option value="${i}">${escapeHTML(v)}</option>`).join("")}</select></label><label class="hit" style="left:49.75124%;top:65.90971%;width:12.43781%;height:3.70370%;" data-key="size" data-change="select" aria-label="size">${(size!=='10') ? `<div class="value">${escapeHTML(size)}</div>` : ""}<select aria-label="size">${sizes.map((v,i)=>`<option value="${i}">${escapeHTML(v)}</option>`).join("")}</select></label><div class="hit" style="left:14.51078%;top:22.62774%;width:70.48093%;height:4.32549%;" data-tap="notice" data-message="现金预定 · 需支付 0.00 元" aria-label="查看详情"></div><div class="hit" style="left:14.51078%;top:52.39254%;width:70.48093%;height:4.32549%;" data-tap="notice" data-message="${escapeHTML(start)} 至 ${escapeHTML(end)} 没有交易数据" aria-label="筛选"></div></div>` : ""}
${(message) ? `<div class="shade"><div class="dialog">${escapeHTML(message)}<div class="green" data-tap="notice">确认</div></div></div>` : ""}`
}
/**
 * 作用：生成校园选择页、预约摘要和公告。
 * 输入：state -- 页面状态。
 * 输出：可显示的 HTML 字符串。
 * 使用示例：页面切换时传入当前状态，返回对应页面。
 */
function renderHome(state){
 const {records}=state
 return `<div class="panel"><img class="strip" src="pages/home/art/home1-clean.webp?v=edge-clean2" aria-label="校区选择" alt=""><a class="home-account" href="#/pages/account/index?section=info" aria-label="我的账号"></a></div>
<div class="panel"><img class="strip" src="pages/home/art/home2-clean.webp?v=edge-clean2" aria-label="校区、我的预约和快速预约" alt="">
  <a class="campus-bookings" href="#/pages/records/index" aria-label="我的预约"></a>
</div>
<img class="strip" src="pages/home/art/home3-clean.webp?v=edge-clean2" aria-label="快速预约" alt="">
<section class="home-bookings">
  <h2>我的预约</h2>
  ${records.map(item => `<div class="summary">南校园新体育馆健身房-场地1 ${escapeHTML(item.date)} 18:00 - 20:00</div>`).join('') || '<div class="summary">暂无预约记录</div>'}
  <a class="all" href="#/pages/records/index">查看所有预定</a>
</section>
<div class="home-notices"><img class="strip" src="pages/home/art/home4-clean.webp?v=edge-clean2" alt="通知公告及页脚"></div>`
}

/**
 * 作用：显示预约详情，日期和编号分别匹配原图，改期不影响编号。
 * 输入：detail -- 含日期、中文日期和预约编号的记录。
 * 输出：详情弹窗的 HTML 字符串。
 * 使用示例：renderDetail(readRecord(december16)) 默认显示 16 日的日期及编号。
 */
function renderDetail(detail) {
  // 14 日的信息已在底图上。改期时独立匹配日期，未知值使用转义后的文字。
  const dateDay = dateDays.get(detail.date)
  const codeDay = codeDays.get(detail.code)
  const date = dateDay === '14' ? '' : dateDay
    ? `<img class="modalDate" src="assets/reference/detail-date-${dateDay}.png" alt="${escapeHTML(detail.label)}">`
    : `<div class="modalDate">${escapeHTML(detail.label)}</div>`
  const code = codeDay === '14' ? '' : codeDay
    ? `<img class="modalCode" src="assets/reference/detail-code-${codeDay}.png" alt="#${escapeHTML(detail.code)}">`
    : `<div class="modalCode">#${escapeHTML(detail.code)}</div>`

  return `<div class="shade"><div class="modal panel">
    <img class="strip" src="assets/reference/modal.png?v=edge-clean2" alt="">
    ${date}
    ${code}
    <div class="modalFee">费用： ${fixedFee}</div>
    <div class="okay" data-tap="close" aria-label="确认"></div>
  </div></div>`
}
