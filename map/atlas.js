// Screen-space lettering stays upright even as the county meshes turn.
function createAtlas({regions,label,choose,all,visitLocal}){
  const stage=$('map'), note=$('stop-note'), walker=$('traveler')
  const mobile=matchMedia('(max-width:740px)')
  const layout={
    Z:[17,6.5],W:[50,6.5],X:[83,6.5],
    H:[0,19],J:[0,27],K:[0,35],B:[0,43],N:[0,51],Q:[0,59],I:[0,67],
    D:[0,75],E:[0,83],T:[0,91],
    C:[100,18],A:[100,26],F:[100,34],G:[100,42],U:[100,53],M:[100,62],
    V:[100,76],L:[100,90]
  }
  const buttons={},lines={},insets='ZWX',ns='http://www.w3.org/2000/svg'
  const names={A:'台北市',Z:'馬祖',W:'金門',X:'澎湖',L:'蘭嶼'}
  const close=$('stop-close')
  let model=null,selected='',current=null,counts={},rows=[],points={},cardRows=[]
  const nameOf=id=>names[id]||label(regions[id])
  const code=region=>Object.keys(regions).find(k=>regions[k]===region)
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
  function dismiss(){
    note.hidden=true
    if(note.contains(document.activeElement))buttons[selected]?.focus({preventScroll:true})
  }
  function pick(id){
    if(id==='O')return empty(id,'新竹市')
    if(id==='P')return empty(id,'雲林縣')
    if(!regions[id])return
    if(!counts[id])return empty(id,nameOf(id))
    choose(regions[id])
    if(mobile.matches){
      const bottom=stage.getBoundingClientRect().bottom
      const available=window.innerHeight-note.offsetHeight-10
      if(bottom>available)window.scrollBy({top:bottom-available,behavior:reduced.matches?'instant':'smooth'})
    }
  }
  function empty(id,name){
    choose(all)
    selected=id
    updateButtons()
    $('stop-area').textContent=name+' · 0 場'
    $('stop-event').textContent='這段期間尚無演講紀錄。'
    $('stop-links').hidden=$('metro-explain').hidden=$('nearby').hidden=true
    note.hidden=false
    model?.update(counts,id)
    updateLayout()
  }
  for(const [id,[x,y]] of Object.entries(layout)){
    const btn=document.createElement('button')
    btn.className='county-label '+(insets.includes(id)?'isle':x===0?'west':'east')
    btn.type='button'
    btn.dataset.county=id
    btn.style.top=y+'%'
    if(insets.includes(id))btn.style.left=x+'%'
    btn.setAttribute('aria-controls','stop-note')
    btn.onclick=()=>pick(id)
    btn.onpointerenter=e=>{if(e.pointerType==='mouse')model?.highlight(id)}
    btn.onpointerleave=()=>model?.highlight('')
    buttons[id]=btn
    $('pins').append(btn)
    if(insets.includes(id))continue
    const g=document.createElementNS(ns,'g')
    g.innerHTML='<path/><circle r="3.1"/>'
    $('leaders').append(g)
    lines[id]=g
  }
  const travelerSprite=()=>sprite('pack')
  walker.innerHTML=travelerSprite()
  
  function updateLayout(projection=points){
    points=projection
    if(!points.A)return
    const w=stage.clientWidth,h=stage.clientHeight
    for(const [id,g] of Object.entries(lines)){
      const [cx,cy]=points[id],west=layout[id][0]===0
      const x=west?buttons[id].offsetLeft+buttons[id].offsetWidth+3:buttons[id].offsetLeft-3
      const y=layout[id][1]*h/100
      const path='M'+x+' '+y+'H'+(x+(cx-x)*.38)+'L'+cx+' '+cy
      g.firstElementChild.setAttribute('d',path)
      g.lastElementChild.setAttribute('cx',cx)
      g.lastElementChild.setAttribute('cy',cy)
    }
    if(!points[selected])return
    const [x,y]=points[selected]
    walker.style.left=x+'px';walker.style.top=y+'px'
    if(note.hidden||mobile.matches)return
    const nw=note.offsetWidth,nh=note.offsetHeight
    const right=x<w*.498
    const left=clamp(right?x+22:x-22-nw,6,w-nw-6)
    const top=clamp(y-nh*.54,8,h-nh-8)
    note.style.left=left+'px'
    note.style.top=top+'px'
    note.style.setProperty('--tip-y',clamp(y-top,21,nh-20)+'px')
    note.classList.toggle('on-right',right)
  }
  function pins(subset){
    rows=subset
    counts={}
    for(const row of rows){
      const id=code(row.region)
      counts[id]=(counts[id]||0)+1
    }
    for(const [id,btn] of Object.entries(buttons)){
      const n=counts[id]||0
      btn.innerHTML='<span>'+nameOf(id)+'</span>'+(n?'<b>'+n+'</b>':'')
      btn.setAttribute('aria-label',nameOf(id)+' '+n+' 場'+(id==='A'?'（雙北合列）':''))
      btn.title=btn.getAttribute('aria-label')
      btn.classList.toggle('visited',n>0)
    }
    updateLayout()
  }
  function updateButtons(){
    for(const [id,btn] of Object.entries(buttons)){
      btn.setAttribute('aria-pressed',String(selected===id))
      if(lines[id])lines[id].classList.toggle('current',selected===id)
    }
  }
  function show(key,row,subset,isPlaying){
    const id=key===all?'':code(key)
    const previous=selected
    selected=id
    current=row
    updateButtons()
    model?.update(counts,id)
    note.hidden=!id
    walker.hidden=!id
    if(!id){window.gsap?.killTweensOf(walker);return}
    cardRows=rows.filter(r=>r.region===key)
    const local=cardRows.indexOf(row)
    $('stop-area').textContent=nameOf(id)+' · '+cardRows.length+' 場'
    $('stop-event').textContent=row.date+'　'+row.name
    $('metro-explain').hidden=id!=='A'
    $('nearby').hidden=cardRows.length<2
    $('nearby').replaceChildren(...cardRows.map((s,i)=>{
      const li=document.createElement('li'),b=document.createElement('button')
      b.textContent=s.date+'　'+s.name
      if(i===local)b.setAttribute('aria-current','step')
      b.onclick=()=>visitLocal(s)
      li.append(b)
      return li
    }))
    $('stop-links').hidden=cardRows.length<=1
    $('map-counter').textContent=(local+1)+' / '+cardRows.length
    $('map-prev').disabled=local<=0
    $('map-next').disabled=local===cardRows.length-1
    const box=$('nearby'),item=box.children[local]
    if(item)box.scrollTop=item.offsetTop
    walker.classList.toggle('walking',!!previous&&id!==previous&&!reduced.matches)
    updateLayout()
    if(!reduced.matches&&previous!==id&&previous&&window.gsap){
      const before=points[previous],after=points[id]
      if(before&&after)gsap.fromTo(walker,{x:before[0]-after[0],y:before[1]-after[1]},{x:0,y:0,duration:.48,ease:'power2.inOut',overwrite:true})
    }
  }
  $('map-next').onclick=()=>visitLocal(cardRows[cardRows.indexOf(current)+1])
  $('map-prev').onclick=()=>visitLocal(cardRows[cardRows.indexOf(current)-1])
  close.onclick=()=>{const previous=selected;choose(all);buttons[previous]?.focus({preventScroll:true})}
  $('reset-map').onclick=()=>{choose(all);model?.reset()}
  $('tour').addEventListener('keydown',e=>{if(e.key==='Escape'&&!note.hidden)close.click()})
  mobile.addEventListener('change',()=>updateLayout())
  new ResizeObserver(()=>updateLayout()).observe(note)
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting&&mobile.matches)dismiss()
  }).observe(stage)
  async function init(){
    try{
      const [{createRelief},{counties}]=await Promise.all([
        import('../vendor/tour-3d.js?v=shadow1'),import('../assets/counties.js?v=countyd')
      ])
      model=createRelief({host:$('relief'),counties,onPick:pick,onProject:updateLayout,reduced})
      model.update(counts,selected)
    }catch(error){
      console.warn('Atlas unavailable',error)
      $('relief').textContent='地圖暫時無法載入，仍可點選地名或清單查詢。'
    }
  }
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){observer.disconnect();init()}
    })
    observer.observe(stage)
  }else init()
  return {pins,show,dismiss}
}
