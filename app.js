'use strict'
const $=s=>document.querySelector(s), dialog=$('dialog'), form=$('form')
const icons={
left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',plus:'M5 12h14M12 5v14',
book:'M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M4 19q0-2 2-2h13M8 8h7M8 12h4',
gear:'M10 2h4l.7 2.5 2 .9 2.4-.9 2 3.5-1.8 1.8v4.4l1.8 1.8-2 3.5-2.4-.9-2 .9L14 22h-4l-.7-2.5-2-.9-2.4.9-2-3.5 1.8-1.8V9.8L2.9 8l2-3.5 2.4.9 2-.9z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
edit:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',close:'M6 6l12 12M6 18L18 6',
cal:'M3 6q0-2 2-2h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2ZM7 2v5M17 2v5M3 10h18',
food:'M4 3v6q0 3 3 3t3-3V3M7 3v18M19 21V3q-5 2-5 11h5',
bowl:'M2 12h20q-2 8-10 8T2 12M9 21h6M7 9l12-7M12 9l10-4',
cup:'M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 9h2a3 3 0 0 1 0 6h-2M7 3v2m6-2v2',
gas:'M3 21V5q0-2 2-2h7q2 0 2 2v16M2 21h14M4 10h9M14 13q3 0 3 3v1a2 2 0 0 0 4 0V8l-4-4M18 6v4h3',
road:'M7 3L2 21m15-18 5 18M12 4v3m0 4v3m0 4v3',
park:'M7 3h10q4 0 4 4v10q0 4-4 4H7q-4 0-4-4V7q0-4 4-4zM10 17V7h3a3 3 0 0 1 0 6h-3',
home:'M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9',
heart:'M12 21C-9 7 6-2 12 7c6-9 21 0 0 14Z',
shield:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM12 8v7m-3.5-3.5h7',
cloud:'M7 19a5 5 0 1 1 0-10 6 6 0 0 1 12 2 4 4 0 0 1 0 8Z',
star:'M12 2v20M2 12h20M5 5l14 14M5 19L19 5',
car:'M3 17v-6l3-6h12l3 6v6H3zm0-6h18M6 14h2m8 0h2M5 17v3m14-3v3',
tag:'M3 3h9l10 10-9 9L3 12ZM8 8h.2'}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
document.querySelectorAll('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.i)))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad=n=>String(n).padStart(2,'0')
const malaysia=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10)
function today(d){if(!d)return malaysia();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const dayLabel=date=>Number(date.slice(8))+' '+months[Number(date.slice(5,7))-1]
const current=()=>periodOf({date:today()}), label=m=>months[Number(m.slice(5))-1]+' '+m.slice(0,4)
const fixed=n=>(n/100).toFixed(2), rm=n=>'RM '+fixed(n).replace(/\B(?=(\d{3})+\.)/g,',')
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2)
const seeds=[['food','Workday meals'],['bowl','Weekend meals'],['cup','Snacks'],['gas','Fuel'],['road','Tolls'],['park','Parking'],['home','Rent'],['heart','Family support'],['shield','Medical insurance'],['cloud','iCloud'],['star','Claude subscription'],['car','Car maintenance']]
// Translate only unchanged built-in labels in legacy ledgers and backups.
const legacyNames=['上班日饭钱','周末饭钱','加餐','油钱','过路费','停车费','房租','给家里','医药卡保险','iCloud','Claude 订阅','车子保养']
const palette=['2262ce e8f1ff','dd7217 fff0de','8a50d6 f2eaff','078976 dcf7f0','4863d5 e9edff','0784ad e0f5ff','b07821 fff2d8','da526f ffe7ef']
// Explicit payroll calendar. Do not infer working days from weekends.
const payDates=['2026-12-30',...[28,25,30,29,28,29,29,27,29,27,29,30].map((day,i)=>'2027-'+pad(i+1)+'-'+day)]
const dueAt=date=>Date.parse(date+'T00:00:00+08:00')
function nextMonth(m){
 const n=Number(m.slice(5))
 return n===12?(Number(m.slice(0,4))+1)+'-01':m.slice(0,5)+pad(n+1)
}
const payPeriod=date=>nextMonth(date.slice(0,7))
const payDate=m=>payDates.find(date=>payPeriod(date)===m)
const nextPay=m=>payDate(nextMonth(m))
function periodOf({date}){
 const m=date.slice(0,7)
 const payday=nextPay(m)
 return payday&&date>=payday?nextMonth(m):m
}
function cycleText(m){
 const start=payDate(m)||m+'-01',end=nextPay(m)
 const last=end?new Date(dueAt(end)-1+8*3600000).toISOString().slice(0,10):null
 const fmt=dayLabel
 return last?fmt(start)+' – '+fmt(last):'From '+fmt(start)
}
const KEY='blueledger.v1:'+new URL('.',location.href).pathname
let month=current(), clockMonth=month, data={income:{},defaults:Array(14).fill(0),salary:[],cats:seeds.map(([key,name])=>({key,name,kind:key==='car'?'Savings':'Expense',start:'0000-00',end:'',rates:[]})),logs:[]}, raw=null, locked=false,timer
function message(s){
 if(dialog.open){$('#error').textContent=s;return}
 clearTimeout(timer);$('#toast').hidden=false;$('#toast').textContent=s;timer=setTimeout(()=>$('#toast').hidden=true,3500)
}
try{raw=localStorage.getItem(KEY);if(raw!==null)data=validate(JSON.parse(raw))}
catch{locked=true;alert('Could not load your ledger. Only defaults are shown and saving is disabled to protect your data. Check browser storage permissions and refresh.')}
function accrue(d,now){
 let added=0
 for(const date of payDates){
  if(now<dueAt(date)||Object.hasOwn(d.income,date))continue
  const n=rate(d.salary,date.slice(0,7),d.defaults[0])
  if(n>0){d.income[date]=n;added++}
 }
 return added
}
function save(change,msg='Saved',target=month,automatic=false){
 try{
  if(locked)throw Error()
  if(localStorage.getItem(KEY)!==raw)return message('Another tab updated your ledger. Refresh and try again.')
  const copy=structuredClone(data)
  const now=Date.now()
  accrue(copy,now)
  change(copy)
  accrue(copy,now)
  const next=JSON.stringify(validate(copy))
  localStorage.setItem(KEY,next)
  raw=next;data=copy
 }catch{return message('Could not save. Your data is unchanged. Check storage space and permissions.')}
 if(!automatic)dialog.close()
 month=target;render()
 if(!automatic||!dialog.open)message(msg)
}
function active(c,m){return c.start<=m&&(!c.end||m<c.end)}
const cat=k=>data.cats.find(c=>c.key===k)
function rate(arr,m,fallback){
 return arr.filter(r=>r.m<=m).sort((a,b)=>b.m.localeCompare(a.m))[0]?.n??fallback
}
function budget(c,m=month){
 const i=seeds.findIndex(x=>x[0]===c.key)
 let d=i<0?0:data.defaults[i+1]
 if(c.key==='cloud'&&Number(m.slice(5))>5)d=data.defaults[13]
 if(c.key==='star'&&!m.endsWith('-01'))d=0
 return rate(c.rates,m,d)
}
// Salary changes keep their original payday-month keys for existing backups.
const salaryMonth=()=>payDate(month)?.slice(0,7)||month
const salary=()=>rate(data.salary,salaryMonth(),data.defaults[0])
// Derive each closed cycle from the ledger so corrections and imports stay idempotent.
function savings(){
 const byPeriod=new Map(),manualByCat=new Map()
 const now=malaysia()
 let manual=0,automatic=0
 for(const l of data.logs){
  if(l.date>now)continue
  const m=periodOf(l)
  const row=byPeriod.get(m)||{spent:0,saved:0}
  if(cat(l.key).kind==='Savings'){
   row.saved+=l.n
   manual+=l.n
   manualByCat.set(l.key,(manualByCat.get(l.key)||0)+l.n)
  }else row.spent+=l.n
  byPeriod.set(m,row)
 }
 const closed=[]
 for(const date of payDates){
  const m=payPeriod(date),income=data.income[date],end=nextPay(m)
  if(!income||!end||!data.income[end])continue
  const {spent=0,saved=0}=byPeriod.get(m)||{}
  const n=Math.max(0,income-spent-saved)
  automatic+=n
  closed.unshift({m,income,spent,saved,n,end})
 }
 return {automatic,manual,total:manual+automatic,manualByCat,closed}
}
function showSavings(){
 const {automatic,manual,total,manualByCat,closed}=savings()
 pop('My savings',`<section class="stash"><span>Total savings</span><b>${rm(total)}</b>
 <div class="row"><span>Automatic transfers</span><strong>${rm(automatic)}</strong></div>
 <div class="row"><span>Manual deposits</span><strong>${rm(manual)}</strong></div></section>
 ${Array.from(manualByCat,([key,n])=>`<div class="row item"><span>${esc(cat(key).name)}</span><b>${rm(n)}</b></div>`).join('')}
 <p class="hint">On payday, any salary left after expenses and manual deposits goes into savings. Overspending does not reduce savings. Editing past entries updates these totals.</p>
 <h3>Savings by cycle</h3>
 ${closed.map(r=>`<details><summary><span>${label(r.m)}<br><small>${dayLabel(r.end)} ${r.end.slice(0,4)}</small></span><b class="credit">+ ${rm(r.n)}</b></summary>
 ${[['Salary',r.income],['Expenses',r.spent],['Manual deposits',r.saved]].map(([s,n])=>`<div class="row hint"><span>${s}</span><b>${rm(n)}</b></div>`).join('')}
 ${btn('cycle','View this cycle '+icon('right'),r.m)}</details>`).join('')||'<p class="hint">Your first breakdown will appear at the end of your first pay cycle.</p>'}`)
}

function render(){
 $('#period').innerHTML=icon('cal')+label(month)
 const date=payDate(month)
 const received=date?(data.income[date]||0):nextPay(month)?0:salary()
 const initial=month===payDates[0].slice(0,7)
 const pending=initial||Boolean(date&&!received)
 const start=initial?payDates[0]:date
 const planned=initial?payPeriod(start):month
 const waiting=pending&&Date.now()<dueAt(start)
 const status=waiting?'Payday · '+dayLabel(start)+' '+start.slice(0,4)+' · 00:00 MYT':initial?'Before first payday':pending?'Awaiting salary':cycleText(month)+' · Paid'
 const sums=new Map()
 for(const l of data.logs)if(periodOf(l)===month)sums.set(l.key,(sums.get(l.key)||0)+l.n)
 let spent=0,total=0,groups={Expense:'',Savings:''}
 data.cats.forEach((c,i)=>{
  if(!active(c,month)&&!sums.has(c.key))return
  const used=sums.get(c.key)||0,b=!pending&&active(c,month)?budget(c):0,left=b-used,saving=c.kind==='Savings'
  if(!saving){spent+=used;total+=b}
  const [ink,bg]=palette[i%8].split(' ')
  const warn=pending?'':left<0?'--tone:#ce3346;--bar:#ea4558':left*5<b?'--tone:#986000;--bar:#ffbd19':''
  groups[c.kind]+=`<button class="tile" style="${warn}" data-a="detail" data-key="${c.key}">
  <div><span class="badge" style="--ink:#${ink};--bg:#${bg}">${icon(seeds.some(x=>x[0]===c.key)?c.key:'tag')}</span><span class="name">${esc(c.name)}</span>
  <span class="amount"><small>${pending?'Available':left<0?(saving?'Above goal':'Over'):saving?'To save':'Remaining'}</small>${rm(pending?0:Math.abs(left))}</span></div>
  <div class="track"><i style="width:${!pending&&used?Math.min(100,100*used/b):0}%"></i></div>
  <div class="line"><span>${pending?'Planned':saving?'Goal':'Budget'} ${rm(pending&&active(c,planned)?budget(c,planned):b)}</span><span>${saving?'Saved':'Spent'} ${rm(used)}</span></div></button>`
 })
 $('main').innerHTML=`<section class="hero"><label>Salary balance <button data-a="salary" aria-label="Edit salary">${icon('edit')}</button></label>
 <div class="big"><small>RM</small>${rm(pending?0:received-spent).slice(3)}</div>
 ${date||nextPay(month)?`<div class="payday">${status}</div>`:''}
 <div class="stats">${[[date?'Salary':'Net pay',received],['Spent',spent],['Budget left',pending?0:total-spent]].map(([t,n])=>`<div><label>${t}</label><b>${rm(n)}</b></div>`).join('')}</div></section>
 ${pending&&(!initial||waiting)?`<section class="pending"><b>${label(planned)} budget pending</b><div>${!salary()?'Import your private setup link or set your salary to activate your budgets on payday.':waiting?'Your planned amounts become available when your salary is credited.':'Waiting for the salary entry to be saved.'}</div>${!salary()?btn('setup','Import private setup link','','manage'):''}</section>`:''}
 <button class="savingLink"  data-a="savings">${icon('book')}<span>My savings</span><b>${rm(savings().total)}</b>${icon('right')}</button>
 <h2>Budgets<button class="manage" data-a="manage">${icon('edit')}Manage categories</button></h2><section class="grid">${groups.Expense||'No expense categories yet'}</section>
 <h2>Savings<small>Excluded from spending</small></h2><section class="grid">${groups.Savings||'No savings categories yet'}</section>`
}
function pop(title,body,submit,action){
 form.innerHTML=`<h2 id="title">${esc(title)}<button type="button" data-a="close" aria-label="Close">${icon('close')}</button></h2>${body}<div role="alert" id="error"></div>${submit?`<button class="primary">${submit}</button>`:''}`
 form.onsubmit=e=>{e.preventDefault();action?.()}
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
const btn=(a,t,key='',cls='item')=>`<button type="button" class="${cls}" data-a="${a}" data-key="${key}">${t}</button>`
const money=(v='')=>`<input required inputmode="decimal" placeholder="0.00" id="money" value="${v}" maxlength="12">`
function cents(s){
 if(!/^(?:\d{1,9}(?:\.\d{0,2})?|\.\d{1,2})$/.test(s.trim()))throw Error('Enter a non-negative amount with up to 9 digits and 2 decimal places.')
 return Math.round(Number(s)*100)
}
function amount(cb){let n;try{n=cents($('#money').value)}catch(e){return message(e.message)}cb(n)}
function entry(key,log){
 let date=log?.date||(month===current()?today():payDate(month)||month+'-01')
 pop(log?'Edit entry':'Add entry',`<label>Amount (RM)${money(log?fixed(log.n):'')}</label><label>Category<select id="category" required></select></label>
 <label>Note<input id="note" placeholder="Optional" maxlength="300" value="${esc(log?.note||'')}"></label>
 <label>Date<input id="date" type="date" required min="1000-01-01" max="9999-12-31" value="${date}"></label>${log?btn('remove','Delete entry',log.id,'danger'):''}`,'Save',()=>amount(n=>{
  if(!n)return message('Enter an amount greater than zero.')
  const line={id:log?.id||id(),date:$('#date').value,key:$('#category').value,n,note:$('#note').value}
  save(d=>{if(log)d.logs[d.logs.findIndex(x=>x.id===log.id)]=line;else d.logs.push(line)},'Entry saved',periodOf(line))
 }))
 function options(){
  const selected=$('#category').value||key
  $('#category').innerHTML=data.cats.filter(c=>active(c,periodOf({date:$('#date').value}))||(c.key===log?.key&&log.date===$('#date').value)).map(c=>`<option value="${c.key}" ${selected===c.key?'selected':''}>${esc(c.name)}${c.kind==='Savings'?' · Savings':''}</option>`).join('')
  if(selected)$('#category').value=selected
 }
 options();$('#date').onchange=options;$('#money').focus();$('#money').select()
}
function historyList(k,all=false){
 const income=Object.entries(data.income).map(([date,n])=>({date,n,income:true}))
 const list=[...data.logs,...(k?[]:income)].filter(x=>(!k||x.key===k)&&(all||periodOf(x)===month)).reverse().sort((a,b)=>b.date.localeCompare(a.date))
 pop(k?cat(k).name:'Transactions',`<div class="row">${btn('local',label(month),k,all?'':'primary')}${btn('all','All months',k,all?'primary':'')}</div>
 ${k?btn('editCat','Edit category and budget '+icon('edit'),k):''}
 <p class="hint">Entries: ${list.length}. Tap an expense or savings entry to edit or delete it.</p>
 ${list.map(l=>l.income?`<div class="row item"><span>Salary<br><small>${l.date} 00:00 · Automatic deposit</small></span><b class="credit">+ ${rm(l.n)}</b></div>`:btn('edit',`<span>${esc(l.note||cat(l.key).name)}<br><small>${l.date} · ${esc(cat(l.key).name)} · ${cat(l.key).kind}</small></span><b>${rm(l.n)}</b>`,l.id)).join('')}${btn('add','+ Add entry',k,'primary')}`)
}
const effective=()=>`<p class="hint">Applies from ${label(month)} until the next scheduled change.</p>`
function update(arr,n,m=month){const r=arr.find(x=>x.m===m);if(r)r.n=n;else arr.push({m,n})}
function editCat(c){
 const used=c&&data.logs.some(l=>l.key===c.key)
 pop(c?'Edit category':'Add category',`<label>Name<input required id="name" maxlength="32" value="${esc(c?.name||'')}"></label><label>Type<select id="kind" ${used?'disabled':''}><option>Expense</option><option ${c?.kind==='Savings'?'selected':''}>Savings</option></select></label>
 <label>Monthly amount (RM)${money(c?fixed(budget(c)):'')}</label>${effective()}
 ${c?'<p class="hint">Renaming a category updates past entries. Once it has entries, its type is fixed.</p>':''}
 ${['star','cloud'].includes(c?.key)?'<p class="hint">Changing the amount replaces the seasonal budget with a fixed monthly amount.</p>':''}
 ${c?btn('deleteCat','Delete category',c.key,'danger'):''}`,'Save',()=>amount(n=>{
  const name=$('#name').value.trim(),kind=$('#kind').value
  if(!name||data.cats.some(x=>x.key!==c?.key&&x.name===name&&(!x.end||x.end>month)))return message('Enter a unique category name.')
  save(d=>{
   if(!c)d.cats.push({key:id(),name,kind,start:month,end:'',rates:[{m:month,n}]})
   else{const x=d.cats.find(x=>x.key===c.key);Object.assign(x,{name,kind});if(n!==budget(c))update(x.rates,n)}
  })
 }))
}
function validMonth(s){return typeof s==='string'&&/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(s)}
function validate(d){
 const check=v=>{if(!v)throw Error('Invalid file format or data')}
 const safe=k=>typeof k==='string'&&/^[a-z0-9]{1,50}$/.test(k)
 const number=n=>Number.isSafeInteger(n)&&n>=0&&n<1e11
 function rates(arr){
  const months=new Set()
  for(const r of arr){check(validMonth(r.m)&&!months.has(r.m)&&number(r.n));months.add(r.m)}
 }
 check(Array.isArray(d.defaults)&&d.defaults.length===14&&d.defaults.every(number))
 if(d.income===undefined)d.income={}
 check(d.income&&typeof d.income==='object'&&!Array.isArray(d.income))
 for(const [date,n] of Object.entries(d.income))check(payDates.includes(date)&&number(n)&&n>0&&dueAt(date)<=Date.now())
 rates(d.salary)
 const map=new Map(),ids=new Set()
 for(const c of d.cats){
  const index=seeds.findIndex(([key])=>key===c.key)
  if(index>=0&&c.name===legacyNames[index])c.name=seeds[index][1]
  if(c.kind==='支出')c.kind='Expense'
  if(c.kind==='储蓄')c.kind='Savings'
  check(safe(c.key)&&!map.has(c.key)&&typeof c.name==='string'&&c.name.trim()&&c.name.length<=32&&['Expense','Savings'].includes(c.kind))
  check((validMonth(c.start)||c.start==='0000-00')&&(c.end===''||validMonth(c.end)&&c.end>c.start))
  rates(c.rates);map.set(c.key,c)
 }
 for(const l of d.logs){
  check(safe(l.id)&&!ids.has(l.id)&&map.has(l.key)&&number(l.n)&&l.n>0&&typeof l.note==='string'&&l.note.length<=300)
  check(typeof l.date==='string'&&validMonth(l.date.slice(0,7))&&/^\d{4}-\d\d-\d\d$/.test(l.date)&&today(new Date(l.date+'T12:00:00'))===l.date&&(active(map.get(l.key),periodOf(l))||active(map.get(l.key),l.date.slice(0,7))))
  ids.add(l.id)
 }
 return d
}
const header=['Type','Category ID','Name','Kind','Date or start month','End month (exclusive)','Amount (RM)','Note','Entry ID']
const protect=s=>/^[\s=+@'\-]/.test(s)?"'"+s:s
function download(){
 try{
  const rows=[header,['BlueLedger1','','','','','',fixed(data.defaults[0]),data.defaults.join('|'),'']]
  for(const c of data.cats){
   rows.push(['Category',c.key,protect(c.name),c.kind,c.start,c.end,'','',''])
   for(const r of c.rates)rows.push(['Budget',c.key,'','',r.m,'',fixed(r.n),'',''])
  }
  for(const r of data.salary)rows.push(['Salary setting','','','',r.m,'',fixed(r.n),'',''])
  for(const [date,n] of Object.entries(data.income))rows.push(['Salary','','','Income',date,'',fixed(n),'00:00 +08:00',''])
  for(const l of data.logs)rows.push(['Entry',l.key,protect(cat(l.key).name),cat(l.key).kind,l.date,'',fixed(l.n),protect(l.note),l.id])
  rows.push(['End','','','','','','','',String(rows.length)])
  const csv=rows.map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\r\n')
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));a.download='Huiyik’s Finance Tracker-'+today()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }catch{message('Export failed. Check your browser download permissions.')}
}
function parseCSV(s){
 const rows=[];let row=[],v='',quoted=false
 for(let i=0;i<s.length;i++){
  const ch=s[i]
  if(ch==='"'){if(quoted&&s[i+1]==='"'){v+='"';i++}else quoted=!quoted}
  else if(!quoted&&[',','\n','\r'].includes(ch)){
   row.push(v);v=''
   if(ch!==','){rows.push(row);row=[];if(ch==='\r'&&s[i+1]==='\n')i++}
  }else v+=ch
 }
 if(quoted)throw Error()
 if(row.length||v)rows.push([...row,v])
 return rows
}
function restore(s){
 const rows=parseCSV(s.replace(/^\ufeff/,'').trimEnd()),end=rows.pop()
 if(end?.[0]==='结束'&&rows[0]?.join() === '类型,分类编号,名称,用途,日期或起始月,截止月(不含),金额RM,备注,记录编号'){
  rows[0]=header
  end[0]='End'
  const types=new Map([['分类','Category'],['预算','Budget'],['薪水','Salary setting'],['薪水收入','Salary'],['流水','Entry']])
  for(const row of rows)row[0]=types.get(row[0])??row[0]
 }
 if(end[0]!=='End'||end[8]!==String(rows.length)||rows.shift().join()!==header.join())throw Error()
 const meta=rows.shift()
 if(meta[0]!=='BlueLedger1')throw Error()
 const defaults=meta[7]?meta[7].split('|').map(Number):[cents(meta[6]),...data.defaults.slice(1)]
 const d={defaults,income:{},salary:[],cats:[],logs:[]}
 for(const row of rows){
  if(row.length!==9)throw Error()
  const [t,key,name,kind,date,end,val,note,id]=row
  if(t==='Category')d.cats.push({key,name:name.replace(/^'/,''),kind,start:date,end,rates:[]})
  else if(t==='Budget')d.cats.find(c=>c.key===key).rates.push({m:date,n:cents(val)})
  else if(t==='Salary setting')d.salary.push({m:date,n:cents(val)})
  else if(t==='Salary'){
   if(!payDates.includes(date)||Object.hasOwn(d.income,date))throw Error()
   d.income[date]=cents(val)
  }
  else if(t==='Entry')d.logs.push({id,key,date,n:cents(val),note:note.replace(/^'/,'')})
  else throw Error()
 }
 return validate(d)
}
function settings(){
 pop('Settings & backup',btn('salary','Monthly take-home pay <b>'+rm(salary())+'</b>')+btn('manage','Manage categories and budgets')+btn('setup','Import private setup link')+btn('export','Export CSV backup')+btn('import','Import CSV backup')+`<input type="file" hidden style="display:none" accept=".csv,text/csv" id="file">
 <p class="hint">Your ledger is stored in this browser on this device. Clearing site data may erase it. Back up regularly and import only complete CSV files exported from Huiyik’s Finance Tracker.</p><p class="hint" id="offline">${offline}</p><small>Version 7 · <a href="./update.html">Check for updates</a></small>`)
 $('#file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  try{
   const d=restore(await file.text())
   pop('Restore backup',`This backup contains ${d.cats.length} categories and ${d.logs.length+Object.keys(d.income).length} entries. Restoring it replaces all months. Export your current ledger first.`,'Replace all data',()=>save(x=>Object.assign(x,d),'Backup restored'))
  }catch{message('Could not read this file. Select an original, unmodified Huiyik’s Finance Tracker CSV backup.');e.target.value=''}
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b)return
 const {a,key:k}=b.dataset,c=cat(k)
 switch(a){
 case 'prev':case 'next':{
  const dt=new Date(month+'-01T12:00:00');dt.setMonth(dt.getMonth()+(a==='next'?1:-1))
  const m=today(dt).slice(0,7);if(validMonth(m)){month=m;render()}break}
 case 'pick':
  pop('Select month',`<input type="month" id="pick" value="${month}" required>`+btn('now','Go to current cycle'),'View',()=>{
   if(!validMonth($('#pick').value))return message('Use YYYY-MM format.')
   month=$('#pick').value;dialog.close();render()
  });break
 case 'now':month=current();dialog.close();render();break
 case 'close':dialog.close();break
 case 'savings':showSavings();break
 case 'cycle':month=k;dialog.close();render();break
 case 'history':case 'detail':case 'local':case 'all':historyList(k,a==='all');break
 case 'add':entry(k);break
 case 'edit':entry('',data.logs.find(x=>x.id===k));break
 case 'remove':pop('Delete this entry?','Your balance will update after deletion.','Delete',()=>save(d=>d.logs=d.logs.filter(l=>l.id!==k),'Entry deleted'));break
 case 'salary':pop('Edit take-home pay','Monthly salary (RM)'+money(fixed(salary()))+effective()+'<p class="hint">The first payday is 30 Dec 2026 at 00:00 Malaysia time. The dates below are the 2027 paydays, also at midnight. Each payday starts the next month’s budget. Past deposits stay unchanged.</p><div class="schedule">'+payDates.slice(1).map(date=>`<small>${dayLabel(date)}</small>`).join('')+'</div>','Save',()=>amount(n=>save(d=>update(d.salary,n,salaryMonth()))));break
 case 'manage':pop('Manage categories',btn('editCat','+ Add category','','primary')+data.cats.filter(x=>active(x,month)).map(x=>btn('editCat',`<span>${esc(x.name)} · ${x.kind}</span><b>${rm(budget(x))}</b>`,x.key)).join(''));break
 case 'editCat':editCat(c);break
 case 'deleteCat':
  if(data.logs.some(l=>l.key===k&&periodOf(l)>=month))return message('Move or delete entries from this cycle and later cycles first.')
  pop('Delete category?',`Remove “${esc(c.name)}” from ${label(month)} onward? Previous cycles will stay unchanged.`,'Delete',()=>save(d=>{
   if(c.start===month)d.cats=d.cats.filter(x=>x.key!==k)
   else d.cats.find(x=>x.key===k).end=month
  },'Category deleted'));break
 case 'settings':settings();break
 case 'setup':
  pop('Set up budget','<label>Paste your private link<input id="setup" autocomplete="off"></label>','Preview',()=>setup($('#setup').value.trim()));break
 case 'export':download();break
 case 'import':$('#file').click();break
 }
})
function syncIncome(){
 if(locked)return
 const now=Date.now()
 if(payDates.some(date=>now>=dueAt(date)&&!data.income[date]&&rate(data.salary,date.slice(0,7),data.defaults[0])>0)){
  save(()=>{},'Salary credited',month,true)
 }
}
let alarm
function rollover(){
 clearTimeout(alarm)
 const now=Date.now()
 const next=payDates.map(dueAt).find(t=>t>now)
 alarm=setTimeout(rollover,next?Math.min(30000,next-now):30000)
 syncIncome()
 const m=current()
 if(clockMonth!==m){
  if(month===clockMonth&&(!dialog.open||$('#title').textContent==='My savings')){month=m;render()}else if(dialog.open)return
  clockMonth=m
  if(dialog.open&&$('#title').textContent==='My savings')showSavings()
 }
}
window.addEventListener('storage',e=>{
 if(e.key!==KEY||dialog.open||!e.newValue)return
 try{data=validate(JSON.parse(e.newValue));raw=e.newValue;render()}
 catch{message('Could not load changes from another tab. Please refresh.')}
})
window.addEventListener('pageshow',rollover)
window.addEventListener('focus',rollover)
document.addEventListener('visibilitychange',rollover);dialog.onclose=rollover
render()
rollover()
let offline='Offline mode requires HTTPS or localhost.'
function statusText(t){offline=t;if($('#offline'))$('#offline').textContent=t}
async function register(){
 try{
  if(!('serviceWorker' in navigator)||location.protocol==='file:')return
  statusText('Preparing offline files…')
  const sw=navigator.serviceWorker
  if(sw.controller)sw.addEventListener('controllerchange',()=>{
   if(dialog.open)dialog.addEventListener('close',()=>location.reload(),{once:true})
   else location.reload()
  },{once:true})
  const reg=await sw.register('./sw.js?release=7',{updateViaCache:'none'})
  reg.installing?.addEventListener('statechange',e=>{if(e.target.state==='redundant')statusText('Could not save offline files. Reconnect and refresh.')})
  await navigator.serviceWorker.ready
  statusText('Ready for offline use')
 }catch{statusText('Could not save offline files. Check your connection and storage permissions.');message(offline)}
}
register()

function setup(link){
 try{
  const encoded=link.split('#setup=')[1]
  const defaults=JSON.parse(atob(encoded.replaceAll('-','+').replaceAll('_','/')))
  validate({...data,defaults})
  if(data.defaults.every((v,i)=>v===defaults[i]))return message('This budget is already set up.')
  pop('Import private budget',`Take-home pay is ${rm(defaults[0])}. This updates default pay and category budgets for all months. Manual changes and entries stay intact. Keep this link private.`,'Import',()=>save(d=>d.defaults=defaults,'Saved on this device'))
 }catch{message('Invalid setup link. Copy the entire link and try again.')}
}
function readLink(){
 if(!location.hash.startsWith('#setup='))return
 const link=location.href
 try{history.replaceState(null,'',location.pathname+location.search)}catch{message('Could not hide your setup link. Do not share this address.')}
 setup(link)
}
window.addEventListener('hashchange',readLink)
readLink()
