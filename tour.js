const lectures = [["2015-05-09","東海扶青團","待確認"],
  ["2015-08-07","小劇場學校","待確認"],
  ["2015-10-22","南山人壽","待確認"],
  ["2015-11-25","台東體中","台東縣"],
  ["2015-11-25","台東高商","台東縣"],
  ["2015-12-24","初鹿國中","台東縣"],
  ["2016-01-15","大武國中","台東縣"],
  ["2016-02-24","東石高中","嘉義縣"],
  ["2016-03-02","台東高中","台東縣"],
  ["2016-03-29","嘉華中學","嘉義市"],
  ["2016-04-29","五育高中","南投縣"],
  ["2016-05-25","賓茂國中","台東縣"],
  ["2016-05-27","知本國中","台東縣"],
  ["2016-06-01","草屯商工","南投縣"],
  ["2016-06-03","海端國中","台東縣"],
  ["2016-06-25","馬祖成功人士講座","連江縣（馬祖）"],
  ["2016-09-07","福友扶輪社","待確認"],
  ["2016-10-31","寶桑國中","台東縣"],
  ["2016-11-01","六嘉國中","嘉義縣"],
  ["2016-12-21","旗美高中","高雄市"],
  ["2016-12-29","六龜高中","高雄市"],
  ["2017-01-11","員林農工","彰化縣"],
  ["2017-01-14","東豐扶輪社","待確認"],
  ["2017-02-16","溪湖扶輪社","彰化縣"],
  ["2017-04-10","東北扶輪社","待確認"],
  ["2017-05-03","關山工商","台東縣"],
  ["2017-05-16","後壁高中","台南市"],
  ["2017-05-23","花蓮高中","花蓮縣"],
  ["2017-06-07","二林高工","彰化縣"],
  ["2017-09-29","蘭嶼高中","台東縣（蘭嶼）"],
  ["2017-10-25","曾文農工","台南市"],
  ["2017-11-15","內埔高工","屏東縣"],
  ["2017-11-16","臺北大學","新北市"],
  ["2017-11-30","萬能科技大學","桃園市"],
  ["2017-12-24","馬祖同學會","連江縣（馬祖）"],
  ["2017-12-27","光啟高中","桃園市"],
  ["2018-01-06","大同高中","屏東縣"],
  ["2018-04-13","南平中學","花蓮縣"],
  ["2018-04-20","金門農工","金門縣"],
  ["2018-05-04","信義國中","待確認"],
  ["2018-05-23","來義高中","屏東縣"],
  ["2018-05-26","方曙商工","桃園市"],
  ["2018-05-29","臺北大學","新北市"],
  ["2018-09-06","板橋扶輪社","新北市"],
  ["2018-10-16","新化高工","台南市"],
  ["2018-11-23","彰化師範大學","彰化縣"],
  ["2018-12-05","關西高中","新竹縣"],
  ["2018-12-19","中興商工","待確認"],
  ["2019-03-21","媒關係就有關係","待確認"],
  ["2019-04-11","新營高工","台南市"],
  ["2019-04-19","大竹國中","桃園市"],
  ["2019-10-17","大坡國中","台東縣"],
  ["2019-11-19","聯合利華","待確認"],
  ["2019-12-07","正德高中","彰化縣"],
  ["2019-12-21","花蓮高工","花蓮縣"],
  ["2020-05-01","台東高商","台東縣"],
  ["2020-05-27","金華國中","待確認"],
  ["2020-06-17","東石高中","嘉義縣"],
  ["2020-07-10","中國人壽","待確認"],
  ["2020-10-28","中山國中","待確認"],
  ["2020-11-18","羅東高工","宜蘭縣"],
  ["2020-11-20","金門高中","金門縣"],
  ["2021-03-03","嘉義高商","嘉義市"]]
// Poster groups can cover multiple counties. Keep those stops out of county totals.
const areas = {
  '台北／雙北':['小劇場學校','南山人壽','福友扶輪社','東豐扶輪社','信義國中','金華國中','中國人壽','媒關係就有關係','聯合利華'],
  '台中市':['東海扶青團'], '基隆市':['東北扶輪社'], '苗栗縣':['中興商工'], '高雄市':['中山國中']
}
const stops = lectures.map(([date,name,county])=>{
  const region=county==='待確認'?Object.keys(areas).find(k=>areas[k].includes(name)):county
  return {date,name,region:region||'待確認'}
})
const positions = {
  '連江縣（馬祖）':[58, 61, 56, 24], '金門縣':[54, 136, 52, 105],
  '基隆市':[282, 86, 363, 45], '台北／雙北':[267, 89, 203, 46],
  '新北市':[288, 107, 365, 89], '桃園市':[237, 102, 158, 78],
  '新竹縣':[229, 131, 143, 113], '苗栗縣':[206, 148, 121, 149],
  '台中市':[201, 182, 102, 184], '彰化縣':[162, 202, 79, 219],
  '南投縣':[209, 219, 341, 238], '嘉義縣':[148, 255, 65, 256],
  '嘉義市':[163, 255, 62, 290], '台南市':[146, 294, 59, 327],
  '高雄市':[157, 333, 69, 365], '屏東縣':[185, 362, 93, 409],
  '宜蘭縣':[274, 135, 361, 144], '花蓮縣':[253, 211, 356, 192],
  '台東縣':[222, 312, 318, 326], '台東縣（蘭嶼）':[267, 404, 338, 433]
}
const label = name => name.replace('連江縣（馬祖）','馬祖').replace('台東縣（蘭嶼）','蘭嶼')
const all='全部地區'
let subset=stops,region=all,timer=null,index=0
let route=stops
$('year').innerHTML='<option value="">全部年份</option>'+[...new Set(stops.map(s=>s.date.slice(0,4)))].map(y=>'<option>'+y+'</option>').join('')
$('traveler').innerHTML=sprite('pack').replace('class="sprite"','x="-22" y="-43" width="44" height="42"')
const atlas=createAtlas({positions,label,choose,all})

// The county controls, list and scrubber always share exactly one ordered selection.
function options(){
  subset=stops.filter(row=>row.date.startsWith($('year').value))
  $('total').textContent=($('year').value||'2015 – 2021')+'　共 '+subset.length+' 場'
  const available=Object.keys(positions).filter(key=>subset.some(row=>row.region===key))
  $('place').replaceChildren(...[all,...available].map(key=>new Option(label(key),key)))
  atlas.pins(subset)
}
function renderList(){
  $('list').innerHTML=route.map((row,i)=>{
    const where=region===all?'<span class="list-place">'+label(row.region)+'</span>':''
    return '<li><button type="button" data-stop="'+i+'"><time datetime="'+row.date+'">'+row.date+'</time><span>'+row.name+'</span>'+where+'</button></li>'
  }).join('')
  $('list').scrollTop=0
}
function draw(){
  const current=route[index]
  const key=region===all && !started?all:current.region
  const count=(index+1)+' / '+route.length
  $('status').textContent='共 '+route.length+' 場'
  $('area-note').hidden=!region.includes('／')
  $('stop-index').textContent=count
  $('map-counter').textContent=count
  $('progress').value=index
  $('progress').setAttribute('aria-valuetext',current.date+' '+current.name+'，第 '+(index+1)+' 場，共 '+route.length+' 場')
  $('stop-links').hidden=route.length===1
  $('play').disabled=route.length===1
  for(const id of ['map-prev','stop-prev'])$(id).disabled=index===0
  for(const id of ['map-next','stop-next'])$(id).disabled=index===route.length-1
  const list=$('list')
  const selected=started?list.children[index]:null
  for(const row of list.children){
    const active=row===selected
    row.classList.toggle('current',active)
    if(active)row.firstElementChild.setAttribute('aria-current','step')
    else row.firstElementChild.removeAttribute('aria-current')
  }
  if(selected){
    const top=selected.offsetTop
    if(top<list.scrollTop)list.scrollTop=top
    else if(top+selected.offsetHeight>list.scrollTop+list.clientHeight){
      list.scrollTop=top+selected.offsetHeight-list.clientHeight
    }
  }
  atlas.show(key,current,subset,!!timer)
}
function pause(){
  $('tour').classList.remove('playing')
  clearInterval(timer)
  timer=null
  $('play').textContent='▶ 播放巡迴'
}
let started=false
function choose(name){
  if(name!==all&&!subset.some(s=>s.region===name))return
  pause()
  if(region===name&&name!==all)return
  region=name
  started=name!==all
  route=started?subset.filter(s=>s.region===region):subset
  $('place').value=region
  index=0
  $('progress').hidden=region!==all||route.length<2
  $('progress').max=route.length-1
  renderList()
  draw()
}
function visit(i){
  if(i<0||i>=route.length)return
  started=true
  index=i
  draw()
}
function stepBy(n){
  pause()
  visit(index+n)
}
$('list').onclick=e=>{
  const button=e.target.closest('[data-stop]')
  if(!button)return
  pause()
  visit(Number(button.dataset.stop))
}
for(const id of ['map-prev','stop-prev'])$(id).onclick=()=>stepBy(-1)
for(const id of ['map-next','stop-next'])$(id).onclick=()=>stepBy(1)
$('year').onchange=()=>{options();choose(all)}
$('place').onchange=e=>choose(e.target.value)
$('progress').oninput=e=>{pause();visit(+e.target.value)}
$('map').onclick=e=>{
  const node=e.target.closest('[data-region]')
  if(node)choose(node.dataset.region)
}
$('map').onkeydown=e=>{
  if(e.target.dataset.region&&(e.key==='Enter'||e.key===' ')){
    e.preventDefault()
    choose(e.target.dataset.region)
  }
}
$('play').onclick=()=>{
  if(timer){pause();return}
  if(route.length===1)return
  visit(index===route.length-1?0:index)
  $('play').textContent='Ⅱ 暫停巡迴'
  $('tour').classList.add('playing')
  timer=setInterval(()=>{
    visit(index+1)
    if(index===route.length-1)pause()
  },2200)
}
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    if(!entries[0].isIntersecting)pause()
  })
  observer.observe($('tour'))
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
options()
choose(all)
