(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const stories=[...document.querySelectorAll('.story')]
stories.forEach(section=>section.classList.add('motion-story'))
if(reduce.matches){stories.forEach(section=>section.dataset.motion='visible');return}
document.documentElement.classList.add('motion-on')

const reveal=section=>{
 section.dataset.motion='visible'
 section.querySelectorAll('[data-show]').forEach(el=>el.classList.remove('wait'))
}
if('IntersectionObserver'in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){reveal(entry.target);observer.unobserve(entry.target)}
 }),{threshold:.16,rootMargin:'0px 0px -4% 0px'})
 stories.forEach(section=>observer.observe(section))
}else stories.forEach(reveal)

const fine=matchMedia('(hover: hover) and (pointer: fine)').matches
const hero=document.querySelector('.hero'),heroImage=hero?.querySelector(':scope>img')
if(hero&&heroImage){
 let targetX=0,targetY=0,currentX=0,currentY=0,targetScroll=0,currentScroll=0,frame=0
 const queue=()=>{if(!frame)frame=requestAnimationFrame(draw)}
 function draw(){
  frame=0
  currentX+=(targetX-currentX)*.09;currentY+=(targetY-currentY)*.09;currentScroll+=(targetScroll-currentScroll)*.09
  const scale=1.055+Math.min(.028,currentScroll/innerHeight*.028)
  heroImage.style.transform=`translate3d(${currentX.toFixed(2)}px,${(currentY-currentScroll*.055).toFixed(2)}px,0) scale(${scale.toFixed(4)})`
  if(Math.abs(targetX-currentX)+Math.abs(targetY-currentY)+Math.abs(targetScroll-currentScroll)>.08)queue()
 }
 if(fine){
  hero.addEventListener('pointermove',event=>{
   const rect=hero.getBoundingClientRect()
   targetX=(.5-(event.clientX-rect.left)/rect.width)*18
   targetY=(.5-(event.clientY-rect.top)/rect.height)*12
   queue()
  },{passive:true})
  hero.addEventListener('pointerleave',()=>{targetX=targetY=0;queue()})
 }
 addEventListener('scroll',()=>{targetScroll=Math.min(innerHeight,scrollY);queue()},{passive:true})
 queue()
}

if(fine)stories.forEach(section=>{
 const pair=section.querySelector('.pair')
 if(!pair)return
 let nextX=0,nextY=0,tiltFrame=0
 const render=()=>{
  tiltFrame=0
  pair.style.transform=`perspective(1200px) rotateX(${nextY.toFixed(2)}deg) rotateY(${nextX.toFixed(2)}deg) translateZ(0)`
 }
 pair.addEventListener('pointermove',event=>{
  if(section.dataset.motion!=='visible')return
  const rect=pair.getBoundingClientRect()
  nextX=((event.clientX-rect.left)/rect.width-.5)*2.4
  nextY=(.5-(event.clientY-rect.top)/rect.height)*2
  if(!tiltFrame)tiltFrame=requestAnimationFrame(render)
 },{passive:true})
 pair.addEventListener('pointerleave',()=>{nextX=nextY=0;if(!tiltFrame)tiltFrame=requestAnimationFrame(render)})
})
})()
