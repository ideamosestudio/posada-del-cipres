const $=(q,r=document)=>r.querySelector(q),all=(q,r=document)=>[...r.querySelectorAll(q)]
const header=$('header'),menu=$('.menu'),motion=matchMedia('(prefers-reduced-motion: reduce)')
function openMenu(open){
 header.classList.toggle('open',open);document.body.classList.toggle('lock',open)
 menu.setAttribute('aria-expanded',open);$('main').inert=$('footer').inert=open
}
menu.onclick=()=>openMenu(!header.classList.contains('open'))
all('header a').forEach(a=>{a.onclick=()=>openMenu(false);if(a.pathname===location.pathname)a.setAttribute('aria-current','page')})
addEventListener('resize',()=>{if(innerWidth>960&&header.classList.contains('open'))openMenu(false)})
addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){openMenu(false);menu.focus()}})
function scrollHeader(){header.classList.toggle('pinned',scrollY>54)}
scrollHeader();addEventListener('scroll',scrollHeader,{passive:true})
if(!motion.matches&&'IntersectionObserver'in window){
 const reveal=new IntersectionObserver(list=>list.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('wait');reveal.unobserve(e.target)}}),{rootMargin:'0px 0px -3% 0px'})
 all('[data-show]').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight){e.classList.add('wait');reveal.observe(e)}})
}
const canvas=$('canvas')
if(canvas&&!motion.matches){
 const ctx=canvas.getContext('2d')
 let w,h,last=0,id
 const flakes=Array.from({length:105},()=>({x:Math.random(),y:Math.random(),r:Math.random()**3}))
 function size(){w=canvas.width=canvas.offsetWidth;h=canvas.height=canvas.offsetHeight}
 function draw(now){
 const dt=Math.min(.08,(now-last)/1000);last=now;ctx.clearRect(0,0,w,h)
 for(const o of flakes){
 o.y=(o.y+dt*(9+o.r*32)/h)%1;o.x=(1+o.x+dt*(5+Math.sin(now*.001+o.y*9)*11)/w)%1
 ctx.fillStyle='rgba(255,255,249,'+(.16+o.r*.34)+')';ctx.beginPath();ctx.arc(w*o.x,h*o.y,.45+o.r*1.55,0,Math.PI*2);ctx.fill()
 }
 id=requestAnimationFrame(draw)
 }
 size();addEventListener('resize',size)
 new IntersectionObserver(([e])=>{cancelAnimationFrame(id);if(e.isIntersecting)id=requestAnimationFrame(draw)}).observe(canvas)
}
const book=$('.book'),form=$('#enquiry')
const format=d=>d?d.split('-').reverse().join('/'):'Elegí fecha'
function iso(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function after(s){const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+1);return iso(d)}
function dates(f){
 const a=f.elements.entrada,b=f.elements.salida
 a.min=iso(new Date())
 function check(){
 b.min=after(a.value||a.min)
 if(b.value&&b.value<b.min)b.value=''
 a.required=!!b.value||f===book;b.required=!!a.value||f===book
 if(f===book){
 $('b',a.parentNode).textContent=format(a.value);$('b',b.parentNode).textContent=format(b.value)
 const g=f.elements.huespedes;$('b',g.parentNode).textContent=g.selectedOptions[0].text
 }
 }
 f.addEventListener('input',check);f.addEventListener('change',check);check()
}
if(book){
 dates(book)
 all('input',book).forEach(el=>el.onclick=()=>{try{el.showPicker()}catch{}})
 book.onsubmit=e=>{
 e.preventDefault()
 const data=new URLSearchParams(new FormData(book))
 location.href=new URL('contacto/?'+data+'#consulta',document.baseURI).href
 }
}
if(form){
 const params=new URLSearchParams(location.search),f=form.elements
 for(const name of ['entrada','salida','huespedes','tipo'])if(params.get(name))f[name].value=params.get(name)
 if(!f.tipo.value)f.tipo.selectedIndex=0
 dates(form)
 f.nombre.oninput=()=>f.nombre.setCustomValidity('')
 form.onsubmit=e=>{
 e.preventDefault()
 if(!f.nombre.value.trim()){f.nombre.setCustomValidity('Escribí tu nombre');f.nombre.reportValidity();return}
 const msg=['Hola, soy '+f.nombre.value.trim()+'. Quisiera consultar por una estadía en Posada del Ciprés.',f.entrada.value&&'Del '+format(f.entrada.value)+' al '+format(f.salida.value),'Huéspedes: '+f.huespedes.value,'Habitación: '+f.tipo.value,f.email.value&&'Email: '+f.email.value,f.telefono.value&&'Teléfono: '+f.telefono.value,f.mensaje.value].filter(Boolean).join('\n')
 const to=e.submitter?.value==='mail'?'mailto:reservas@posadadelcipres.com.ar?subject=Consulta%20de%20estad%C3%ADa&body=':'https://wa.me/5492944368734?text='
 location.href=to+encodeURIComponent(msg)
 }
}
const dlg=$('dialog')
if(dlg){
 const photos=all('[data-cat]')
 let visible=photos,index=0,x
 all('[data-filter]').forEach(b=>b.onclick=()=>{
 all('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',el===b))
 photos.forEach(el=>el.hidden=b.dataset.filter!=='0'&&b.dataset.filter!==el.dataset.cat)
 visible=photos.filter(el=>!el.hidden)
 })
 function show(n){
 index=(n+visible.length)%visible.length
 const src=$('img',visible[index]),img=$('img',dlg)
 img.src=src.src;img.alt=src.alt;$('figcaption',dlg).textContent=(index+1)+' / '+visible.length+'   ·   '+src.alt
 }
 photos.forEach(b=>b.onclick=()=>{show(visible.indexOf(b));dlg.showModal();document.body.classList.add('lock')})
 $('.close').onclick=()=>dlg.close();dlg.onclose=()=>document.body.classList.remove('lock')
 $('.back').onclick=()=>show(index-1);$('.next').onclick=()=>show(index+1)
 dlg.onkeydown=e=>{if(e.key==='ArrowLeft')show(index-1);if(e.key==='ArrowRight')show(index+1)}
 dlg.ontouchstart=e=>x=e.touches[0].clientX
 dlg.ontouchend=e=>{const dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>45)show(index-Math.sign(dx))}
 dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
}
if($('.quotes')){
 const quotes=all('blockquote');let at=0
 all('.controls button').forEach((b,j)=>b.onclick=()=>{
 at=(at+(j?1:-1)+quotes.length)%quotes.length
 quotes.forEach((q,i)=>q.hidden=i!==at);$('.controls span').textContent='0'+(at+1)+' / 03'
 })
}
