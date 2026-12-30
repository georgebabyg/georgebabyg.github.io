// The county meshes and the accessible SVG fallback share the exact same rings.
function createAtlas({positions,label,choose,all}){
  const map=$('map')
  const traveler=$('traveler')
  const geometry=Object.entries(countyRings).map(([name,rings])=>({
    name,rings:rings.map(r=>r.map(n=>[n%420,Math.floor(n/420)]))
  }))
  const keys=Object.keys(positions)
  const metro=keys.find(k=>k.includes('／'))
  const islet=keys.find(k=>k.startsWith('台東縣（'))
  const offshore=keys.find(k=>k.startsWith('連江縣'))
  const countyFor=key=>key===metro?'台北市':key===islet?'台東縣':key===offshore?'連江縣':key
  const topologyPath=rings=>rings.map(r=>'M'+r.map(p=>p.join(' ')).join('L')+'Z').join('')
  const paths=geometry.map(({name,rings})=>{
    const holes=name==='新北市'?countyRings['台北市']:name==='嘉義縣'?countyRings['嘉義市']:[]
    const holePaths=holes.map(r=>r.map(n=>[n%420,Math.floor(n/420)]))
    return '<path class="land" fill-rule="evenodd" data-county="'+name+'" d="'+topologyPath([...rings,...holePaths])+'"/>'
  })
  $('land').innerHTML=paths.join('')
  $('hatching').innerHTML=paths.join('').replaceAll('class="land"','fill="url(#hatch)"').replace(/data-county="[^"]*"/g,'')
  $('source').innerHTML='縣市界線取自 <a href="https://github.com/dkaoster/taiwan-atlas">taiwan-atlas／內政部</a>，金門、馬祖為放大示意。'
  const card=$('stop-note')
  let anchor=null,selected=all,currentStop=null,locations=new Set()
  let lastX=0,lastY=0
  function pick(county){
    const name=county==='連江縣'?offshore:county==='台北市'?metro:county
    if(locations.has(name))choose(name)
    else if(name==='新北市'&&locations.has(metro))choose(metro)
    else if(name==='台東縣'&&locations.has(islet))choose(islet)
  }
  function moveTo(key,from){
    if(!positions[key])return
    const [x,y]=positions[key]
    const journey={t:0}
    const east=x>=lastX
    const a=lastX,b=lastY
    const distance=Math.hypot(x-a,y-b)
    if(anchor&&window.gsap)gsap.killTweensOf(anchor)
    anchor=journey
    traveler.style.visibility='visible'
    const instant=!from||reduced.matches||!window.gsap||distance<1
    if(instant){
      const u=x,v=y
      lastX=u;lastY=v
      traveler.setAttribute('transform','translate('+u+' '+v+')')
      anchor=null
      return
    }
    let frame=-1
    gsap.to(journey,{t:1,duration:.78,ease:'power2.inOut',onUpdate(){
      const t=journey.t
      const u=x,v=y
      lastX=a+(u-a)*t
      lastY=b+(v-b)*t-Math.sin(Math.PI*t)*Math.min(62,distance*.38)
      traveler.setAttribute('transform','translate('+lastX+' '+lastY+')')
      const next=Math.floor(t*12)
      if(next!==frame){
        frame=next
        traveler.innerHTML=walking(frame,east?1:-1).replace('class="sprite"','x="-22" y="-45" width="44" height="45"')
      }
    },onComplete(){
      anchor=null
      traveler.innerHTML=sprite(5).replace('class="sprite"','x="-22" y="-45" width="44" height="45"')
    }})
  }
  function pins(rows){
    locations=new Set(rows.map(s=>s.region))
    $('pins').innerHTML=keys.filter(k=>locations.has(k)).map(k=>{
      const [x,y,tx,ty]=positions[k]
      const count=rows.filter(s=>s.region===k).length
      const caption=k===metro?'雙北':label(k).replace(/[市縣]$/,'')
      const end=tx+(x>tx?34:-34)
      return '<g class="pin" tabindex="0" role="button" data-region="'+k+'" aria-controls="list" aria-label="'+label(k)+' '+count+' 場">'+
        '<path d="M'+x+' '+y+' L'+end+' '+ty+'"/><circle cx="'+x+'" cy="'+y+'" r="4.5"/>'+
        '<rect x="'+(tx-43)+'" y="'+(ty-16)+'" width="86" height="32" rx="3" fill-opacity="0"/>'+
        '<text x="'+tx+'" y="'+(ty+5)+'" text-anchor="middle">'+caption+' '+count+'</text></g>'
    }).join('')
  }
  function sync(){
    const active=new Set(Array.from(locations,countyFor))
    const county=countyFor(selected)
    for(const el of $('land').children){
      const name=el.dataset.county
      el.classList.toggle('active',active.has(name))
      el.classList.toggle('chosen',name===county)
    }
    for(const pin of $('pins').children){
      const on=pin.dataset.region===selected
      pin.classList.toggle('chosen',on)
      pin.setAttribute('aria-pressed',String(on))
    }
  }
  function show(key,current,rows){
    const from=selected===all?null:selected
    selected=key
    sync()
    card.hidden=key===all||!positions[key]
    if(card.hidden){
      if(anchor&&window.gsap)gsap.killTweensOf(anchor)
      anchor=null
      traveler.style.visibility='hidden'
      currentStop=null
      return
    }
    const [x,y]=positions[key]
    const tx=x<=225?x+100:x-100
    card.style.left=Math.max(99,Math.min(341,tx))/440*100+'%'
    card.style.top=Math.max(89,Math.min(398,y<175?y+103:y-98))/500*100+'%'
    $('stop-area').textContent=label(key)+'　'+current.date
    $('stop-event').textContent=current.name
    if(key!==from||current!==currentStop)moveTo(key,from)
    currentStop=current
  }
  $('land').onclick=e=>{if(e.target.dataset.county)pick(e.target.dataset.county)}
  $('stop-close').onclick=()=>choose(all)
  $('tour').addEventListener('keydown',e=>{if(e.key==='Escape')choose(all)})
  return {pins,show}
}
