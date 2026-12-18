(()=>{
const hero=document.querySelector('.hero')
const c=document.querySelector('.heroMedia canvas'),gl=c.getContext('webgl'),img=document.querySelector('.heroMedia img')
let active=true,clock=0,last=0,mx=.5,my=.5,x=.5,y=.5,age=10,px=0,py=0
window.addEventListener('pointermove',e=>{
 const r=c.getBoundingClientRect()
 if(!active||e.clientY<r.top||e.clientY>r.bottom)return
 mx=e.clientX/r.width;my=(e.clientY-r.top)/r.height
 if(age>.62){age=0;px=mx;py=my}
})
if(gl){
const p=gl.createProgram()
function add(stage,src){
 const s=gl.createShader(stage);gl.shaderSource(s,src);gl.compileShader(s)
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
 gl.attachShader(p,s)
}
add(gl.VERTEX_SHADER,`attribute vec2 a;varying vec2 uv;void main(){uv=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}`)
add(gl.FRAGMENT_SHADER,`precision highp float;
uniform sampler2D photo;uniform float t,ratio,age,zoom;uniform vec2 mouse,origin;
varying vec2 uv;
void main(){
 vec2 crop=min(vec2(1.),vec2(ratio/1.777,1.777/ratio));
 vec2 q=(uv-vec2(.58,.5))*crop+vec2(.58,.5);
 float near= smoothstep(.16,.86,q.y)+.6*(1.-smoothstep(.0,.18,q.x));
 q=.5+(q-.5)*(.962-zoom*.118)+(mouse-.5)*vec2(.026,.016)*(.3+near);
 float edge=.476+.056*smoothstep(.38,.48,q.x)+.49*max(0.,q.x-.68)*2.;
 float water=smoothstep(edge,edge+.027,q.y)*smoothstep(.06,.115,q.x)*(1.-smoothstep(.94,.99,q.y+max(0.,q.x-.57)*.75));
 float pier=smoothstep(.731,.75,q.x)*(1.-smoothstep(.89,.905,q.x))*(1.-smoothstep(.02,.044,abs(q.y-.682)));
 water*=1.-pier;
 float d=length((uv-origin)*vec2(ratio,1.85));
 float ripple=sin(145.*d-10.*age)*exp(-pow(abs(d-age*.073)*21.,2.))*max(0.,1.-age*.52);
 float waves=sin(374.*q.y+sin(22.*q.x+1.2*t)+1.5*t)+.53*sin(580.*q.y-31.*q.x-1.83*t);
 q.y+=water*(.0012*waves+.009*ripple);
 vec3 color=texture2D(photo,q).rgb;
 gl_FragColor=vec4(color+water*(.007*waves+.041*ripple),1.);
}`)
gl.linkProgram(p);gl.useProgram(p)
const locations={}
const loc=n=>locations[n]??=gl.getUniformLocation(p,n)
let frame=0
function resume(){if(active&&!document.hidden&&!frame)frame=requestAnimationFrame(draw)}
const a=gl.getAttribLocation(p,'a')
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
function draw(now){
 frame=0
 if(!active||document.hidden)return
 const depth=Math.max(0,Math.min(1,-c.getBoundingClientRect().top/c.clientHeight))
 gl.uniform1f(loc('zoom'),depth)
 document.querySelector('.heroText').style.opacity=Math.max(0,1-depth*2.35)
 const dt=Math.min(.05,(now-last)/1000);last=now
 if(active){clock+=dt;age+=dt;x+=(mx-x)*dt*5;y+=(my-y)*dt*5}
 hero.style.setProperty('--scene-rx',(1.5-(y-.5)*3.2).toFixed(2)+'deg')
 hero.style.setProperty('--scene-ry',(-8+(x-.5)*7.5).toFixed(2)+'deg')
 hero.style.setProperty('--scene-x',((x-.5)*13).toFixed(1)+'px')
 hero.style.setProperty('--scene-y',((y-.5)*-9).toFixed(1)+'px')
 hero.style.setProperty('--scene-scroll',(depth*42).toFixed(1)+'px')
 const scale=Math.min(1.65,devicePixelRatio,Math.sqrt(2250000/(c.clientWidth*c.clientHeight)))
 const w=Math.round(c.clientWidth*scale),h=Math.round(c.clientHeight*scale)
 if(c.width!=w||c.height!=h){c.width=w;c.height=h;gl.viewport(0,0,w,h)}
 gl.uniform1f(loc('t'),clock);gl.uniform1f(loc('age'),age);gl.uniform1f(loc('ratio'),w/h)
 gl.uniform2f(loc('mouse'),x,y);gl.uniform2f(loc('origin'),px,py)
 gl.drawArrays(gl.TRIANGLES,0,3);resume()
}
img.decode().then(()=>{
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img)
 const preference=matchMedia('(prefers-reduced-motion: reduce)')
 let visible=true
 function update(){active=visible&&!preference.matches;c.hidden=preference.matches;if(c.hidden)document.querySelector('.heroText').style.opacity='';resume()}
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe(c.parentElement)
 preference.addEventListener('change',update)
 document.addEventListener('visibilitychange',resume)
 c.addEventListener('webglcontextlost',()=>{c.hidden=true;active=false;document.querySelector('.heroText').style.opacity=''})
 hero.addEventListener('pointerleave',()=>{mx=my=.5})
 update()
}).catch(()=>{c.hidden=true})
}
})()
