const $ = id => document.getElementById(id)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
// Reuse the original Muse sheet as SVG textures. Each pose has a single shared outline.
const library = document.createElementNS('http://www.w3.org/2000/svg','svg')
library.setAttribute('width','0')
library.setAttribute('height','0')
library.style.position='absolute'
library.setAttribute('aria-hidden','true')
library.innerHTML='<defs>'+poses.map((pose,id)=>pose ?
  '<clipPath id="cut'+id+'"><path transform="scale('+pose.scale+')" d="'+pose.path+'"/></clipPath>'+
  '<g id="pose'+id+'"><image href="'+pose.file+'" width="180" height="'+pose.h+'" clip-path="url(#cut'+id+')"/></g>'
  :'').join('')+
  '<clipPath id="upper5"><rect width="180" height="162"/></clipPath>'+
  '<clipPath id="front5"><path d="M45 157H81V230H0V183H43Z"/></clipPath>'+
  '<clipPath id="rear5"><path d="M81 157H115L122 179H179V230H81Z"/></clipPath></defs>'
document.body.prepend(library)
// The backpack pose looks left. Pivot the two legs at the hips in opposite phases.
const strides = [0, 8, 18, 32, 44, 35, 20, 9]
function sprite(pose,frame=0) {
  const id=Number(pose)||({run:5,talk:2,cheer:6,pack:5})[pose]||6
  if(pose==='run')return walking(frame,1)
  return '<svg class="sprite" aria-hidden="true" viewBox="0 0 180 '+poses[id].h+'"><use href="#pose'+id+'"/></svg>'
}
function walking(frame,direction){
  const stride=strides[frame%strides.length]/70
  const bob=Math.round(6-5*Math.abs(Math.sin(frame*Math.PI/4)))
  const face=direction>0?'translate(180 0) scale(-1 1)':''
  // Keep the seam at y=157 still. Feet travel farther than the knees, with a five-unit overlap under the jacket.
  const step=x=>'matrix(1 0 '+x+' 1 '+(-157*x)+' 0)' 
  return `<svg class="sprite" aria-hidden="true" viewBox="0 0 180 ${poses[5].h}">
    <g transform="${face} translate(0 ${bob})">
      <use href="#pose5" clip-path="url(#upper5)"/>
      <use href="#pose5" clip-path="url(#rear5)" transform="${step(-stride*.77)}"/>
      <use href="#pose5" clip-path="url(#front5)" transform="${step(stride)}"/>
    </g>
  </svg>`
}
$('avatar').innerHTML=sprite(2)
const intro=$('intro'), actor=$('actor')
$('heroSprite').innerHTML=sprite('cheer')
$('meter').innerHTML='<i></i>'.repeat(10)
let animation, finishTimer, jumpTimer
function finish(){
  cancelAnimationFrame(animation)
  intro.classList.add('end')
  clearTimeout(finishTimer)
  finishTimer=setTimeout(()=>{intro.hidden=true
    document.querySelector('main').inert=false
    document.querySelector('header').inert=false
  },reduced.matches?0:330)
}
function start(){
  clearTimeout(finishTimer)
  cancelAnimationFrame(animation)
  intro.hidden=false
  document.querySelector('main').inert=true
  document.querySelector('header').inert=true
  intro.classList.remove('end')
  const begin=performance.now()
  let last=-1
  const runner=$('runner')
  const bars=Array.from($('meter').children)
  intro.dataset.beat='run'
  $('talk').textContent=''
  function animate(now){
    const ms=now-begin
    const frame=Math.floor(ms/70)
    if(last!==frame){
      last=frame
      const beat=ms<810?'run':ms<1360?'talk':'cheer'
      if(intro.dataset.beat!==beat)intro.dataset.beat=beat
      const t=Math.min(1,ms/810)
      const hop=Math.max(0,1-((ms-1550)/190)**2)
      const squash=beat==='talk'&&ms<940?0.93:1
      const x=-Math.round((1-t)*(1-t*.44)*150)
      const y=(beat==='talk'?-5:beat==='run'?-1:0)-Math.round(24*hop)
      runner.style.transform='translate('+x+'%,'+y+'%) scaleY('+squash+')'
      if(beat==='run'||runner.dataset.pose!==beat){
        runner.dataset.pose=beat
        runner.innerHTML=sprite(beat,frame%8)
      }
      $('talk').textContent=ms<810?'':ms<1130?'大家好，':'大家好，我是庭旭！'
      const energy=Math.min(10,Math.floor(ms/137))
      bars.forEach((bar,i)=>bar.classList.toggle('on',i<energy))
      $('power-count').textContent=energy*10+'%'
    }
    if(ms<2130)animation=requestAnimationFrame(animate)
    else finish()
  }
  animate(begin)
}

$('skip').onclick=finish
$('again').onclick=start
document.addEventListener('keydown',e=>{if(!intro.hidden&&e.key==='Escape')finish()})
reduced.addEventListener('change',()=>{if(reduced.matches)finish()})
actor.onclick=()=>{
  clearTimeout(jumpTimer)
  actor.classList.remove('jump')
  if(!reduced.matches){
    $('heroSprite').innerHTML=sprite('talk')
    setTimeout(()=>{$('heroSprite').innerHTML=sprite('cheer')},120)
  }
  void actor.offsetWidth
  actor.classList.add('jump')
  actor.querySelector('.say').hidden=false
  jumpTimer=setTimeout(()=>{actor.querySelector('.say').hidden=true;actor.classList.remove('jump')},1600)
}
// A manual replay always remains available, including with reduced motion.
if(!reduced.matches && !location.hash){
  try{
    if(!sessionStorage.getItem('intro-shown')){
      sessionStorage.setItem('intro-shown','1')
      start()
    }
  }catch{start()}
}
