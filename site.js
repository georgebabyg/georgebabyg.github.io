(() => {
  const menu=$('menu')
  function menuState(open) {
    menu.classList.toggle('open',open)
    $('toggle').setAttribute('aria-expanded',String(open))
  }
  $('toggle').onclick=()=>menuState(!menu.classList.contains('open'))
  menu.onclick=()=>menuState(false)
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && menu.classList.contains('open')){
      menuState(false)
      $('toggle').focus()
    }
  })
  $('copy').onclick=async()=>{
    const number=$('line')
    const result=$('copy').querySelector('small')
    try{
      await navigator.clipboard.writeText(number.textContent)
      result.textContent='已複製 ✓'
    }catch{
      const range=document.createRange()
      range.selectNodeContents(number)
      getSelection().removeAllRanges()
      getSelection().addRange(range)
      result.textContent='請複製選取文字'
    }
  }
  const stories=[...document.querySelectorAll('.stories article')]
  const links=[...document.querySelectorAll('.worknav a')]
  let scene=-1
  function countUp(){
    const numbers=[...document.querySelectorAll('.stats dd span')]
    const targets=numbers.map(number=>Number(number.textContent))
    const progress={value:0}
    gsap.to(progress,{value:1,ease:'power2.out',duration:1.75,
      scrollTrigger:{trigger:'.stats',start:'top 87%',once:true},
      onUpdate(){
        numbers.forEach((el,i)=>{
          const value=Math.round(targets[i]*progress.value)
          if(el.textContent!==String(value))el.textContent=value
        })
      },
      onComplete:()=>numbers.forEach((el,i)=>{el.textContent=targets[i]})
    })
    numbers.forEach((el,i)=>{
      el.style.minWidth=String(targets[i]).length+'ch'
      el.textContent='0'
    })
    return ()=>numbers.forEach((el,i)=>{el.textContent=targets[i]})
  }

  function filmWalk(){
    const hero=document.querySelector('.hero')
    const cue=hero.querySelector('.scroll')
    const walker=$('heroSprite')
    const state={step:0}
    let last=0
    const render=()=>{
      const step=Math.round(state.step)
      if(last===step)return
      const dir=step>last?-1:1
      last=step
      if(actor.classList.contains('jump'))return
      walker.innerHTML=step===0||step===64?sprite(6):walking(step,dir)
    }
    gsap.timeline({scrollTrigger:{
      trigger:'.film',start:'clamp(top bottom)',end:'top 16%',scrub:.18,invalidateOnRefresh:true
    }}).to(actor,{
      x:()=>{
        const stop=Math.max(hero.clientWidth*.16,cue.offsetLeft+cue.offsetWidth+12)
        return Math.min(0,stop-actor.offsetLeft)
      },
      duration:1,ease:'none'
    },0).to(state,{step:64,duration:1,ease:'none',onUpdate:render},0)
  }

  function workSequence(){
    const root=document.querySelector('.scenes')
    const booth=root.querySelector('.booth')
    const bar=document.querySelector('.worknav')
    // The anchors stay in document flow, so the three links work with native history and touch.
    const stops=stories.map((section,i)=>{
      const marker=document.createElement('span')
      marker.id=section.id
      marker.className='cue'
      marker.setAttribute('aria-hidden','true')
      section.removeAttribute('id')
      root.prepend(marker)
      return marker
    })
    root.classList.add('showtime')
    const photos=stories.map(story=>story.querySelector('figure'))
    let lastPosition=-1
    scene=-1
    // Read the sticky stage's real position. Every position maps to one frame,
    // even after a reverse flick, a browser history jump or a ScrollTrigger refresh.
    let distance,offset,frameId=0,needsMeasure=true,disposed=false
    function paint(){
      frameId=0
      if(disposed)return
      if(needsMeasure){
        needsMeasure=false
        lastPosition=-1
        const navHeight=bar.offsetHeight
        root.style.setProperty('--nav-height',navHeight+'px')
        const height=booth.offsetHeight
        const viewport=document.documentElement.clientHeight
        distance=Math.round(Math.max(290,Math.min(680,viewport*.58)))
        offset=Math.min(navHeight,viewport-height)
        root.style.setProperty('--stage-top',offset+'px')
        root.style.height=(height+distance*(stories.length-1))+'px'
        stops.forEach((marker,i)=>{
          marker.style.top=distance*i+'px'
          marker.style.scrollMarginTop=(offset-14)+'px'
        })
      }
      const position=Math.max(0,Math.min(stories.length-1,(offset-root.getBoundingClientRect().top)/distance))
      if(position===lastPosition)return
      lastPosition=position
      // A short deadband prevents trackpad momentum from toggling two scenes at the boundary.
      const active=Math.abs(position-scene)<.53?scene:Math.round(position)
      if(active!==scene){
        if(scene>=0)photos[scene].style.transform=''
        stories.forEach((story,i)=>{story.inert=i!==active})
        setScene(active)
      }
      // Follow native scroll in either direction, with only one photo on stage.
      const drift=position-active
      photos[active].style.transform='translate3d(0,'+(-drift*distance*.18)+'px,0) rotate('+(-drift*4)+'deg)'
    }
    function requestPaint(){
      if(!disposed && !frameId)frameId=requestAnimationFrame(paint)
    }
    function resize(){
      needsMeasure=true
      requestPaint()
    }
    paint()
    const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null
    observer?.observe(booth)
    observer?.observe(bar)
    window.addEventListener('scroll',requestPaint,{passive:true})
    window.addEventListener('resize',resize)
    window.addEventListener('pageshow',resize)
    ScrollTrigger.addEventListener('refresh',resize)
    const initial=stops.find(stop=>'#'+stop.id===location.hash)
    if(initial && performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
      initial.scrollIntoView({behavior:'instant'})
      requestPaint()
    }
    return ()=>{
      disposed=true
      cancelAnimationFrame(frameId)
      observer?.disconnect()
      window.removeEventListener('scroll',requestPaint)
      window.removeEventListener('resize',resize)
      window.removeEventListener('pageshow',resize)
      ScrollTrigger.removeEventListener('refresh',resize)
      root.classList.remove('showtime')
      root.removeAttribute('style')
      stories.forEach((story,i)=>{
        photos[i].style.removeProperty('transform')
        story.inert=false
        story.id=stops[i].id
        stops[i].remove()
      })
      scenes()
    }
  }

  function setScene(i){
    if(i===scene)return
    scene=i
    const {word,pose}=stories[i].dataset
    const heading=$('bigType')
    heading.textContent=word 
    heading.dataset.word=word
    $('sidekick').innerHTML=sprite(pose)
    links.forEach((link,j)=>{
      if(j===i)link.setAttribute('aria-current','location')
      else link.removeAttribute('aria-current')
    })
    if(!reduced.matches && window.gsap){
      gsap.fromTo(heading,{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:.48,ease:'expo.out',overwrite:true})
      gsap.fromTo('#sidekick',{y:13,rotation:4},{y:0,rotation:0,duration:.46,ease:'power2.out',overwrite:true})
    }
  }
  setScene(0)
  function scenes(){
    const middle=innerHeight*.53
    const i=stories.findIndex(section=>section.getBoundingClientRect().bottom>middle)
    setScene(i<0?stories.length-1:i)
  }
  if(!window.gsap||!window.ScrollTrigger){
    document.addEventListener('scroll',scenes,{passive:true})
    scenes()
    return
  }
  gsap.registerPlugin(ScrollTrigger)
  ScrollTrigger.config({ignoreMobileResize:true})
  gsap.matchMedia().add('(prefers-reduced-motion: reduce)',()=>{
    ScrollTrigger.create({trigger:'#work',start:'top bottom',end:'bottom top',onUpdate:scenes,onRefresh:scenes})
  })
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
    // Keep the cue in sync with the scroll position even when the poster is catching up.
    gsap.to('.hero .scroll, .hero .quick-line',{autoAlpha:0,ease:'none',scrollTrigger:{
      trigger:'.hero',start:'top top',end:'+=64',scrub:true
    }})
    gsap.timeline({scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:.3}})
      .to('.poster',{yPercent:-14,rotation:-4,ease:'none'},0)
      .to('.portrait',{yPercent:4,ease:'none'},0)
      .to('.marks',{rotation:4,scale:1.023,ease:'none'},0)
    filmWalk()
    gsap.fromTo('.reel',{xPercent:0},{xPercent:()=>100*(1-document.querySelector(".film").clientWidth/document.querySelector(".reel").clientWidth)*-1,ease:'none',scrollTrigger:{
      trigger:'.film',start:'top bottom',end:'bottom top',scrub:.45,invalidateOnRefresh:true}})
    gsap.fromTo('.profile figure',{rotation:-9,yPercent:6},{rotation:2,yPercent:-4,ease:'none',
      scrollTrigger:{trigger:'#about',start:'top 95%',end:'bottom 25%',scrub:.4}})
    const restoreStats=countUp()

    gsap.from('#contact .suit',{yPercent:24,rotation:10,scrollTrigger:{trigger:'#contact',start:'top 98%',end:'bottom bottom',scrub:.4}})
    const resetWork=workSequence()
    return ()=>{restoreStats?.();resetWork()}
  })
  document.querySelectorAll('details').forEach(el=>el.addEventListener('toggle',()=>ScrollTrigger.refresh()))
  window.addEventListener('load',()=>ScrollTrigger.refresh(),{once:true})
})()
