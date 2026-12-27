(()=>{

const data=[['CloudFront and private S3','CloudFront serves HTTPS requests from its cache. When it needs a file, Origin Access Control lets it request that object from the private bucket.'],['GitHub Actions and OIDC','The deployment workflow exchanges a GitHub identity token for temporary AWS credentials. It syncs the site files to S3 and refreshes the CloudFront cache.'],['CloudWatch alarms','I configured a CloudFront alarm for server errors. It checks three consecutive five-minute periods and triggers when two meet the 5% error threshold.'],['Lambda rollback','For the serverless backend, I tested a rollback workflow. The goal is to restore a known working version and verify the function again after a failed release.']];
const buttons=[...document.querySelectorAll('#steps button')];buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',x===b));document.querySelector('#panel').innerHTML='<h3>'+data[i][0]+'</h3><p>'+data[i][1]+'</p>'});buttons[0].click();

const $=s=>document.querySelector(s),ctx=$('canvas').getContext('2d'),orb=$('.glass'),title=$('h1'),cap=$('#caption'),msg=$('.message'),pause=$('#motion'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let run=!reduced,theta=0,tilt=.22,goal=.22,progress=0,last=0,raf;
const tau=Math.PI*2,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
const cloud=Array.from({length:1600},(_,i)=>{let y=1-2*(i+.5)/1600,r=Math.sqrt(1-y*y),a=i*2.399963,k=i%13===0?.53+.42*Math.abs(Math.sin(i*32)):.935;return [k*r*Math.cos(a),k*y,k*r*Math.sin(a)]});
const net=cloud.filter((v,i)=>i%13===0),links=[];
net.forEach(([x,y,z],i)=>net.slice(0,i).forEach(([a,b,c],j)=>{if(Math.hypot(x-a,y-b,z-c)<.415)links.push([i,j])}));
function paint(){
 const g=ctx,A=theta+progress*2.7,C=Math.cos(A),S=Math.sin(A),D=Math.cos(tilt),E=Math.sin(tilt),nodes=[];
 g.clearRect(0,0,900,900);g.globalCompositeOperation='lighter';
 cloud.forEach(([x,y,z],i)=>{let X=x*C-z*S,Z=x*S+z*C,Y=y*D-Z*E,d=y*E+Z*D,u=450+446*X,v=450+446*Y;
 if(i%13===0)nodes.push([u,v,d]);else{g.fillStyle='rgba(145,199,255,'+(.31+.24*d)+')';g.fillRect(u,v,2.7+d,2.7+d)}});
 links.forEach(([i,j],n)=>{let [x,y,z]=nodes[i],[u,v,w]=nodes[j];g.strokeStyle='rgba(85,172,255,'+(.31+.14*(z+w))+')';g.lineWidth=1.8;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();if(n%9===0){let f=(theta*2+n*.31)%1;g.fillStyle='#fff';g.fillRect(x+(u-x)*f,y+(v-y)*f,4,4)}});
 for(let [x,y,z] of nodes){let r=5+z*3;let h=g.createRadialGradient(x,y,0,x,y,r*5);h.addColorStop(0,'#ffffff');h.addColorStop(.17,'#a8edff');h.addColorStop(.32,'#2a83ff8a');h.addColorStop(1,'#006aff00');g.fillStyle=h;g.fillRect(x-r*5,y-r*5,r*10,r*10)}
}
function scene(){
 progress=reduced||!run?0:clamp(scrollY/Math.max(1,$('.stage').offsetHeight-$('header').offsetHeight));
 let p=ease(progress/.72);orb.style.transform='translate(-50%,-50%) translateY('+p*13+'vh) scale('+(1+p*2.65)+')';
 orb.style.opacity=1-.64*p-.36*ease((progress-.83)/.17);
 title.style.transform='translateY(-50%) scale('+(1+.5*p)+')';
 title.style.opacity=cap.style.opacity=1-ease(progress/.37);cap.style.visibility=progress>=.37?'hidden':'visible';
 msg.style.opacity=ease((progress-.35)/.33);paint()
}
function frame(t){if(!run)return;if(t-last>=32){if(scrollY<$('.stage').offsetHeight){theta+=.006;tilt+=(goal-tilt)*.06;paint()}last=t}raf=requestAnimationFrame(frame)}
function toggle(){cancelAnimationFrame(raf);pause.textContent=run?'Ⅱ':'▶';pause.setAttribute('aria-label',run?'Pause animation':'Play animation');scene();if(run)raf=requestAnimationFrame(frame)}
pause.onclick=()=>{run=!run;toggle()};
$('header').onpointermove=e=>goal=(e.clientY/innerHeight-.5)*1.5;
addEventListener('scroll',()=>{if(!reduced&&run&&(progress<1||scrollY<innerHeight*2.2))scene()},{passive:true});addEventListener('resize',scene);toggle();
const stack=$('figure'),plates=[...stack.querySelectorAll('i')],control=$('#floatControl');
let floating=!reduced,hovered=false,selected=-1,visible=true,clock=0,previous=null,animation=0;
const positions=[0,0,0],velocities=[0,0,0];
function animatePlates(now){
 animation=0;
 if(!floating||!visible||document.hidden)return;
 const dt=previous===null?0:Math.min(.05,(now-previous)/1000);
 previous=now;clock+=dt;
 const rect=stack.getBoundingClientRect();
 const spread=-11+16*ease((innerHeight-rect.top)/(innerHeight*.68))+(hovered?5:0);
 const decay=Math.exp(-10*dt);
 plates.forEach((plate,j)=>{
   const direction=1-j;
   const lift=selected===3?direction*3:selected===2-j?-3:0;
   const target=direction*spread+lift;
   const error=positions[j]-target, speed=velocities[j]+10*error;
   positions[j]=target+(error+speed*dt)*decay;
   velocities[j]=(velocities[j]-10*speed*dt)*decay;
   const wave=2.9*Math.sin(clock*2*Math.PI/6.8+j*.82);
   plate.style.transform='translate3d(0,'+(positions[j]+wave).toFixed(5)+'%,0) scaleY(.48) rotate(45deg)';
 });
 animation=requestAnimationFrame(animatePlates);
}
function setMotion(){
 cancelAnimationFrame(animation);previous=null;
 control.textContent=floating?'Pause plates':'Play plates';
 if(floating&&visible&&!document.hidden)animation=requestAnimationFrame(animatePlates);
}
control.onclick=()=>{floating=!floating;setMotion()};
pause.addEventListener('click',()=>{floating=run;setMotion()});
stack.addEventListener('pointerenter',e=>{hovered=e.pointerType==='mouse'});
stack.addEventListener('pointerleave',()=>{hovered=false});
document.addEventListener('visibilitychange',setMotion);
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;setMotion()},{rootMargin:'120px'}).observe(stack);
buttons.forEach((button,i)=>button.addEventListener('click',()=>{
 selected=i;
 plates.forEach((plate,j)=>plate.style.filter=i===3||j===2-i?'saturate(1.65)':'grayscale(.65)');
}));
setMotion();
if(!reduced&&'IntersectionObserver' in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('waiting');io.unobserve(e.target)}}));document.querySelectorAll('section h2,details,#about p').forEach(el=>{el.classList.add('reveal','waiting');io.observe(el)})}

})();