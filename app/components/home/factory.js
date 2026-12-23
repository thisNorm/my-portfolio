import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export function createFactory(canvas){
if(!canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true}))return null
const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
const s=new T.Scene(),cam=new T.OrthographicCamera(-8,8,5,-5,.1,100)
const sun=new T.DirectionalLight(0xffedda,2.07);sun.position.set(1,13,-6);sun.target.position.set(5,0,0);s.add(sun.target);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-11,right:11,top:10,bottom:-10,near:.1,far:40})
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00018;sun.shadow.normalBias=.013;sun.shadow.radius=4
s.add(sun,new T.HemisphereLight(0xfffbef,0xd4e1ff,1.52))
const teal=0x144d53,black=0x152d32,red=0xfa5521,blue=0x295cd3,pale=0xf1ead5,silver=0xa7b9bc,white=0xfffcf3,gold=0xffb433
const mats=new Map()
function mat(c){if(typeof c==='object')return c;if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:c===silver?.29:.66,metalness:c===silver?.45:.06}));return mats.get(c)}
function put(parent,o,x=0,y=0,z=0){o.position.set(x,y,z);parent.add(o);return o}
function group(p,x,y,z){return put(p,new T.Group(),x,y,z)}
function mesh(p,g,c,x,y,z){const o=put(p,new T.Mesh(g,mat(c)),x,y,z);o.receiveShadow=o.castShadow=true;return o}
function box(p,x,y,z,w,h,d,c,b=0){return mesh(p,b?new RoundedBoxGeometry(w,h,d,2,b):new T.BoxGeometry(w,h,d),c,x,y,z)}
function rod(p,x,y,z,a,len,c,axis='z'){let o=mesh(p,new T.CylinderGeometry(a,a,len,24),c,x,y,z);if(axis==='z')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.z=Math.PI/2;return o}
function pipe(p,pts,c,a=.028){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(u=>new T.Vector3(...u))),64,a,8,false),c,0,0,0)}
function label(p,x,y,z,w,h,txt,c,bg,top=false,size=78){
 const el=document.createElement('canvas');el.height=128;el.width=Math.ceil(128*w/h);const ctx=el.getContext('2d')
 if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,el.width,128)}
 ctx.font='bold '+size+'px Arial, sans-serif';ctx.fillStyle=c;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,el.width/2,68,el.width*.94)
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,y,z);if(top)o.rotation.x=-Math.PI/2;o.castShadow=false;return o
}
function batch(g){
 g.updateWorldMatrix(true,true);const map=new Map(),inv=g.matrixWorld.clone().invert()
 g.traverse(o=>{if(!o.isMesh||o.material.map)return;const ge=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 ge.applyMatrix4(inv.clone().multiply(o.matrixWorld));if(!map.has(o.material))map.set(o.material,[]);map.get(o.material).push([o,ge])})
 for(const [c,a] of map){if(a.length<2)continue;const m=mergeGeometries(a.map(u=>u[1]));if(m){for(let [o] of a)o.removeFromParent();mesh(g,m,c,0,0,0)}}
}
const ground=mesh(s,new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.205,color:0x182735}),0,-.002,0);ground.rotation.x=-Math.PI/2;ground.castShadow=false
const mechanism=group(s,7.3,1.48,0),bg=group(mechanism,0,0,0),feed=group(mechanism,-4.91,0,0),feedBody=group(feed,4.91,0,0),lanes=[]
const g=document.createElement('canvas');g.width=g.height=128;const ctx=g.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'rgba(38,24,12,.35)');grad.addColorStop(.55,'rgba(42,30,16,.16)');grad.addColorStop(1,'rgba(72,32,12,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(g),transparent:true,depthWrite:false})
function rail(x1,x2,z,w,bg){
 let mid=(x1+x2)/2,len=x2-x1
 box(bg,mid,.59,z,len,.23,w,teal,.06);box(bg,mid,.75,z,len-.03,.15,w-.11,black)
 for(let j=0;j<Math.floor(len/.19);j++)rod(bg,x1+.11+j*.19,.79,z,.089,w-.19,silver)
 for(const side of [-1,1]){
 const zz=z+side*w*.49
 box(bg,mid,.789,zz,len,.18,.09,pale,.035)
 for(let i=x1+.22;i<x2;i+=1.14){rod(bg,i,.79,zz+side*.056,.035,.022,black)}
 for(let i of [x1+.24,x2-.24]){box(bg,i,.3,zz*.99,.12,.52,.13,teal);box(bg,i,.05,zz*.99,.27,.1,.23,black,.03)}
 }

}
rail(-4.91,1.4,0,2.1,feedBody)
for(const zz of [-1.91,0,1.91]){const wing=group(mechanism,1.52,0,zz);lanes.push(wing);rail(1.48,6.25,zz,1.78,group(wing,-1.52,0,-zz))}
box(bg,1.45,.48,0,1.35,.61,5.69,teal,.12)
box(bg,1.45,.82,0,1.37,.14,5.64,black,.047)
for(let zz of [-1.91,0,1.91]){
 for(let i=0;i<3;i++)pipe(bg,[[1.18+i*.15,.9,zz-.24],[1.36+i*.15,.9,zz],[1.18+i*.15,.9,zz+.24]],0xffbc58,.021)
}
const rig=group(mechanism,0,0,0)
box(rig,0,.21,0,2.3,.41,3.29,black,.13);
for(let side of [-1,1]){
 box(rig,0,1.06,side*1.36,2.13,1.7,.6,teal,.12)
 box(rig,0,.54,side*1.4,2.23,.72,.6,0x246966,.105)
 box(rig,0,1.52,side*1.38,2.26,.75,.72,pale,.12)
 box(rig,-1.078,1.19,side*1.2,.11,1.15,.22,red,.044)
}
box(rig,0,1.88,0,2.26,.55,3.46,pale,.132)
box(rig,-.01,2.18,0,1.99,.16,3.11,teal,.094)
box(rig,.38,2.276,0,.92,.065,2.78,black,.032)
for(let i=0;i<13;i++)box(rig,.38,2.315,-1.22+.202*i,.71,.027,.074,teal)
box(rig,-.51,2.276,-.23,.62,.048,2.19,0x236864,.024)
label(rig,-.51,2.306,-.23,1.94,.48,'thisNorm','#fff7e7',null,true,91).rotation.z=-Math.PI/2
for(let i=0;i<3;i++)rod(rig,-.78+.254*i,2.33,1.18,.084,.15,[silver,gold,red][i],'y')
label(rig,-.19,1.62,1.747,1.35,.36,'thisNorm','#122924',null,false,98)
for(let i=0;i<5;i++)box(rig,-.6+i*.181,.55,1.704,.073,.27,.02,black,.01)
for(let i of [-.97,.97])rod(rig,i,1.33,1.744,.045,.02,silver)
rod(rig,.73,1.63,1.78,.202,.18,black);rod(rig,.73,1.63,1.89,.15,.13,red)
mesh(rig,new T.BoxGeometry(.06,.064,2.16),new T.MeshBasicMaterial({color:0x83fff6}),-1.144,1.62,0)
pipe(bg,[[.44,.43,1.68],[.45,.24,1.99],[-.05,.08,2.3],[-1.6,.071,2.42],[-2.1,.071,1.91],[-1.66,.072,1.5],[-1.48,.38,1.07]],red,.071)
pipe(bg,[[-.3,.29,-1.5],[-.59,.08,-2.16],[-.2,.08,-2.97],[.9,.08,-3.15],[1.6,.32,-2.82]],teal,.051)
function paper(p,x,y,z,ry=0,col=white,kind=-1){
 const o=group(p,x,y,z);o.rotation.y=ry
 box(o,0,0,0,1.22,.042,1.5,col,.018)
 box(o,-.19,.026,-.53,.61,.01,.085,black)
 for(let i=0;i<6;i++)box(o,-(i%3)*.063,.026,-.27+.137*i,.95-(i%3)*.126,.009,.037,i===3?red:0x91a6a6)
 box(o,.37,.026,-.54,.22,.01,.12,gold)
 if(kind>=0){
 const c=[blue,red,teal][kind]
 box(o,0,.041,-.615,1.21,.025,.268,c)
 rod(o,.25,.05,.306,.277,.029,c,'y')
 const pts=[[-.135,0],[-.02,.113],[.154,-.103]]
 for(let i=0;i<2;i++){let [x,z]=pts[i],[x1,z1]=pts[i+1];box(o,.25+(x+x1)/2,.078,.306+(z+z1)/2,Math.hypot(x1-x,z1-z)+.034,.023,.068,white).rotation.y=-Math.atan2(z1-z,x1-x)}
 }
 return o
}
batch(bg);batch(rig);batch(feedBody);lanes.forEach(batch)
const supports=group(s,7.3,0,0)
for(let x of [-.82,.82])for(let side of [-1,1]){
 const z=side*(x>4?2.58:1.38)
 rod(supports,x,.78,z,.09,1.56,silver,'y');rod(supports,x,.37,z,.134,.74,teal,'y');rod(supports,x,.052,z,.195,.105,black,'y')
}
batch(supports)
const feet=lanes.map(()=>{
 const foot=group(mechanism,1,0,0)
 for(let side of [-1,1]){
 rod(foot,0,-.71,side*.7,.073,1.56,silver,'y');rod(foot,0,-1.12,side*.7,.104,.69,teal,'y');rod(foot,0,-1.436,side*.7,.157,.086,black,'y')
 }
 batch(foot);return foot
})
const floorShade=group(s,7.75,0,0)
function soft(x,z,w,d){const o=put(floorShade,new T.Mesh(new T.PlaneGeometry(w,d),shadow),x,.012,z);o.rotation.x=-Math.PI/2}
soft(-.3,0,6.6,6.1);soft(3.3,0,7.2,8);soft(-3.7,0,6,3.9)

const inDocs=Array.from({length:3},()=>paper(mechanism,0,0,0))
const outDocs=Array.from({length:3},(_,j)=>paper(mechanism,0,0,0,0,white,j))
const beam=put(mechanism,new T.PointLight(0x63fff5,2,2.7),-1.3,1.35,0)
const clamp=t=>Math.min(1,Math.max(0,t)),ease=t=>clamp(t)**2*(3-2*clamp(t))
function humanScene(){
const room=s;function shade(x,y,z,w,d){let o=put(room,new T.Mesh(new T.PlaneGeometry(w,d),shadow),x,y,z);o.rotation.x=-Math.PI/2}
const desk=group(room,0,0,0),brown=0xa35d39,ink=0x273239,skin=0xf4ac7a,shirt=0x284d75
function ball(p,x,y,z,a,b,c,m){let o=mesh(p,new T.SphereGeometry(1,24,18),m,x,y,z);o.scale.set(a,b,c);return o}
function bar(p,A,B,rad,col){
 const v=new T.Vector3(...A),u=new T.Vector3(...B),o=rod(p,0,0,0,rad,1,col,'y')
 o.position.copy(v).lerp(u,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.clone().sub(v).normalize());o.scale.y=v.distanceTo(u);return o
}
const veneer=document.createElement("canvas");veneer.width=512;veneer.height=1024;const grain=veneer.getContext("2d");grain.fillStyle='#d5a373';grain.fillRect(0,0,512,1024)
for(let j=0;j<850;j++){grain.fillStyle=j%3?'#6138180c':'#ffd89925';grain.fillRect(j*.607,0,j%5*.63,1024)}
const tex=new T.CanvasTexture(veneer);tex.colorSpace=T.SRGBColorSpace
box(desk,.55,2.18,0,3.74,.23,6.06,new T.MeshStandardMaterial({map:tex}),.115)
box(desk,.55,2.04,0,3.47,.1,5.76,brown,.03)
for(let z of [-2.62,2.62])for(let x of [-.93,2.02]){box(desk,x,1,z,.196,2,.2,brown,.03);box(desk,x,.12,z,.207,.23,.209,ink,.025)}
shade(.57,.01,0,6.3,8.05)
box(desk,1.61,1.43,1.85,1.21,1.23,1.53,pale,.045)
for(let y of [1.18,1.76]){box(desk,.98,y,1.85,.074,.54,1.42,0xe5d6b9,.045);box(desk,.93,y,1.85,.073,.05,.46,black,.01)}
const table=group(desk,0,2.3,0)
box(table,.09,.031,0,2.4,.066,4.66,0x386560,.05)
for(let i=0;i<10;i++){
 paper(table,.18+.054*Math.sin(i),.09+i*.05,-1.57+.043*Math.cos(i),-1.57+.06*Math.sin(i))
 if(i<4)paper(table,.22,.09+i*.055,1.56,.05*Math.cos(i)-1.57,white,1)
}
for(let i=0;i<2;i++)paper(table,1.65,.05+.05*i,-.75,Math.sin(i)*.15)
shade(.09,2.377,-1.55,2.5,2.24)
shade(1.6,2.307,-.74,2.1,2.3)
const lamp=group(table,1.79,0,-2.49)
rod(lamp,0,.08,0,.383,.16,teal,'y');bar(lamp,[0,.11,0],[.12,1.33,-.08],.053,ink)
bar(lamp,[.12,1.33,-.08],[-.74,1.81,.12],.062,ink)
ball(lamp,.12,1.33,-.08,.125,.125,.125,gold)
const cap=group(lamp,-.76,1.68,.12);cap.rotation.z=-.47
mesh(cap,new T.CylinderGeometry(.175,.465,.51,32),gold)
rod(cap,0,.3,0,.157,.155,teal,'y');rod(cap,0,-.267,0,.417,.026,new T.MeshBasicMaterial({color:0xfff0ac}),'y')
rod(table,1.67,.31,1.03,.304,.58,0xffeddb,'y');rod(table,1.67,.605,1.03,.254,.016,0x502411,'y')
mesh(table,new T.TorusGeometry(.178,.055,8,24),0xffeddb,1.96,.32,1.03)
rod(table,1.63,.27,2.32,.286,.55,red,'y')
for(let j=0;j<7;j++){let a=j*4.3
 const o=ball(table,1.63+.26*Math.cos(a),.79+.09*Math.sin(j),2.32+.26*Math.sin(a),.146,.44,.14,[0x406a36,0x688a36,0x278154][j%3]);o.rotation.x=.95*Math.sin(a);o.rotation.z=-.95*Math.cos(a)}
for(let i=0;i<3;i++)rod(table,-.46+i*.42,.07,2.63,.053,.37,[blue,red,gold][i],'x')
box(desk,-2.28,1.21,0,1.76,.26,1.69,0x425559,.12)
rod(desk,-2.28,.62,0,.155,1.08,ink,'y')
for(let i=0;i<5;i++){let a=i*1.2566,x=-2.28+1.04*Math.sin(a),z=1.04*Math.cos(a);bar(desk,[-2.28,.21,0],[x,.17,z],.08,ink);ball(desk,x,.1,z,.1,.1,.092,ink)}
box(desk,-3.06,1.95,0,.155,1.66,1.55,0x1b413c,.075)
box(desk,-3.07,2.41,0,.35,1.31,1.73,0x397871,.166)
for(const z of [-.42,.42]){
 bar(desk,[-2.38,1.59,z],[-.85,1.5,z],.314,ink);bar(desk,[-.85,1.5,z],[-.7,.4,z],.251,ink);box(desk,-.48,.227,z,.94,.394,.512,white,.18)
}
shade(-2.14,.012,0,3.5,3.7)
const guy=group(desk,-2.23,1.37,0)
guy.rotation.z=-.162
box(guy,0,.81,0,1.21,1.86,1.69,shirt,.48)
rod(guy,0,1.69,0,.43,.18,0x173653,'y')
for(let side of [-1,1])ball(guy,0,1.39,.61*side,.36,.33,.305,shirt)
rod(guy,0,1.84,0,.331,.51,skin,'y')
const head=group(guy,.11,2.48,0)
box(head,0,0,0,1.35,1.32,1.38,skin,.51)
ball(head,-.096,.378,0,.805,.578,.825,0x302829)
for(let k=0;k<8;k++){let ang=k/8*Math.PI*2;const curl=ball(head,-.09+.55*Math.sin(ang),.557,.54*Math.cos(ang),.32,.255+.05*Math.sin(3*ang),.32,0x302829);curl.rotation.z=-.37}
ball(head,-.48,.068,0,.37,.59,.77,0x272526)
for(let i=0;i<5;i++)ball(head,.49,.47,i*.24-.47,.27,.24+.1*Math.sin(i),.26,0x272526)
for(let side of [-1,1]){
 ball(head,.017,-.055,.67*side,.153,.188,.124,skin)
 ball(head,.664,-.02,.263*side,.056,.074,.051,ink)
 const rim=mesh(head,new T.TorusGeometry(.221,.027,8,28),ink,.709,-.012,.269*side);rim.rotation.y=Math.PI/2
 bar(head,[.71,0,.478*side],[.015,.04,.697*side],.024,ink)
}
bar(head,[.72,0,-.07],[.72,0,.07],.027,ink)
ball(head,.67,-.136,0,.109,.102,.087,skin)
const stamp=group(room,0,0,0)
box(stamp,0,.076,0,.51,.15,.427,red,.052);rod(stamp,0,.209,0,.129,.19,brown,'y');ball(stamp,0,.35,0,.212,.17,.205,red)
const page=paper(room,0,0,0,-1.57)
const seal=group(page,.351,.047,.42)
rod(seal,0,0,0,.185,.024,red,'y')
bar(seal,[-.085,.023,0],[-.018,.023,.066],.024,white);bar(seal,[-.018,.023,.066],[.094,.023,-.068],.023,white)
head.removeFromParent();batch(desk);guy.add(head)
const plan=group(room,-.1,2.405,0)
box(plan,0,0,0,2.02,.027,1.58,0x204a80,.018)
for(let j=0;j<10;j++)box(plan,-.78+j*.17,.016,0,.006,.004,1.28,0x5d8aa6)
for(let j=0;j<8;j++)box(plan,0,.016,-.59+j*.17,1.68,.004,.006,0x5d8aa6)
for(let i of [-.48,0,.48]){rod(plan,i,.024,-.26,.158,.01,pale,'y');rod(plan,i,.032,-.26,.125,.01,blue,'y');box(plan,i,.024,.25,.31,.01,.18,pale)}
box(plan,0,.022,0,1.36,.008,.023,white)
const pencil=group(room,0,0,0);bar(pencil,[0,0,0],[-.65,.97,.19],.057,gold);bar(pencil,[0,0,0],[.061,-.079,-.021],.026,ink)
put(room,new T.PointLight(0xffcb71,2.1,3.6),1.05,3.51,-2.25)

function arm(side){
 let start=[-1.91,2.79,.657*side],joint=ball(room,0,0,0,.235,.235,.235,shirt)
 const upper=rod(room,0,0,0,.237,1,shirt,'y'),lower=rod(room,0,0,0,.192,1,shirt,'y')
 const hand=ball(room,0,0,0,.222,.16,.183,skin)
 function between(o,v,u){o.position.copy(v).lerp(u,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.clone().sub(v).normalize());o.scale.y=v.distanceTo(u)}
 return (x,y,z)=>{
 const at=new T.Vector3(...start),to=new T.Vector3(x,y,z),mid=at.clone().lerp(to,.48);mid.z+=side*.31;mid.y-=.28
 joint.position.copy(mid);between(upper,at,mid);between(lower,mid,to)
 hand.position.copy(to)
 }
}
const a=arm(-1),b=arm(1)
return {room,move(t,mode){
 const reach=ease(t/.28),passed=ease((t-.68)/.3)
 page.position.set(.18-.5*Math.sin(t*3.14),2.397+.522*(1-reach)+.195*passed+.13*Math.sin(passed*3.14),-1.57*(1-reach)+1.56*passed)
 page.rotation.y=-1.57+.11*Math.sin(t*6.28)
 seal.visible=t>.527
 const down=ease((t-.32)/.204)-ease((t-.542)/.14)
 stamp.position.set(-.75+.682*down,3.14-.686*down,.81-.459*down)
 b(stamp.position.x-.161,stamp.position.y+.304,stamp.position.z+.07)
 const ret=ease((t-.8)/.2)
 a(-.49-.39*Math.sin(t*3.14),page.position.y+.16+ret*.32,page.position.z-.31-ret*3.11)
 plan.visible=mode>.025;plan.scale.setScalar(Math.max(.001,mode));page.visible=mode<.46
pencil.visible=mode>.45
if(mode>0){
 const x=-.37+.42*Math.sin(t*6.28),z=.278+.1*Math.cos(t*12.56)
 pencil.position.set(x,2.513,z);stamp.position.lerp(new T.Vector3(.86,2.629,1.64),mode)
 if(mode>.4){a(-.68,2.58,-.52);b(x-.16,2.726,z+.07)}
}
head.rotation.z=-.13-.12*down;head.rotation.y=(.32*(1-reach)-.32*passed+.64*ret)*(1-mode)-.15*mode
}}
}

const person=humanScene()
const track=group(s,1.7,2.29,0)
box(track,0,0,0,1.51,.041,1.72,teal,.02)
for(let j=0;j<8;j++)rod(track,-.61+.176*j,.064,0,.072,1.68,silver)
batch(track)
const transfer=Array.from({length:6},()=>paper(s,0,0,0))
transfer.forEach(batch);inDocs.forEach(batch);outDocs.forEach(batch)
const piles=[-1,0,1].map((j)=>{const pile=group(mechanism,5.53,.918,j*1.91);for(let k=0;k<3;k++)paper(pile,0,k*.053,0,.025*k,white,j+1);batch(pile);return pile})
put(s,new T.DirectionalLight(0xd9faff,.53),7,4,7)
function draw(t,p=0){
 const W=canvas.clientWidth,H=canvas.clientHeight,ratio=W/H,mobile=ratio<.95
 const v=ease(Math.min(1,p/.89)), plan=ease((p-.52)/.46),deploy=ease((p-.08)/.38),expand=ease((p-.36)/.41)
 const start=mobile?10.1:Math.max(13.25,8.85*ratio)
 const end=mobile?14.12:Math.max(20.9,12.35*ratio)
 const span=start+(end-start)*v+Math.sin(p*Math.PI)*1.34
 const target=new T.Vector3(mobile?.05+v*5.16:-.17-start*.185+(5.19+start*.185)*v,1.47+v*.65,(mobile?-1.04:.04)-v*.05)
 const angle=(mobile?.84:.82)+(mobile?.37:-.53)*v
 cam.position.copy(target).add(new T.Vector3(Math.sin(angle)*22,15.6+v*2.25,Math.cos(angle)*22))
 cam.lookAt(target)
 Object.assign(cam,{left:-span/2,right:span/2,top:span/ratio/2,bottom:-span/ratio/2})
 cam.updateProjectionMatrix()
 person.move(t%1,plan)
 mechanism.visible=deploy>.001;mechanism.position.x=2.39+4.91*deploy
 feed.scale.x=Math.max(.001,deploy)
 rig.scale.set(.02+.98*expand,.04+.96*expand,.1+.9*expand)
 rig.position.y=.4*(1-expand)
 bg.scale.set(.015+.985*expand,.04+.96*expand,.16+.84*expand)
 bg.position.x=0
 track.visible=p>.18;track.scale.y=Math.max(.01,ease((p-.18)*5))

 lanes.forEach((o,j)=>{const a=ease((p-.45-j*.049)/.286);o.visible=a>.001;o.scale.x=Math.max(.001,a);o.position.z=(j-1)*1.91*expand;let foot=feet[j];foot.visible=j!==1&&a>.45;foot.position.x=1.52+4.47*a;foot.position.z=o.position.z;foot.scale.y=Math.max(.001,ease((a-.45)/.55));piles[j].visible=p>.78+j*.047})
 supports.visible=deploy>.02;supports.scale.set(.012+deploy*.988,1,Math.max(.02,expand))
 supports.position.x=mechanism.position.x
 floorShade.visible=deploy>.05;floorShade.scale.x=deploy;floorShade.position.x=2.32+deploy*5.43
 const running=ease((p-.57)/.43)
 transfer.forEach((o,j)=>{
 let u=ease((p-.16-j*.044)/.39)
 let start=new T.Vector3(1.67,2.47+j*.052,-.76)
 o.visible=p<.8+j*.024
 o.position.copy(start).lerp(new T.Vector3(2.65+(5-j)*.65+ease((p-.68)/.32)*5,2.462+(j*.04)*(1-running),0),u)
 if(o.position.x>7.33)o.visible=false;o.position.y+=Math.sin(u*Math.PI)*(.53+j*.11)
 o.rotation.y=(1-u)*Math.sin(j)*.19
 })
 inDocs.forEach((o,j)=>{const a=(t*1.02+j/3)%1;o.visible=p>.85&&a<.982;o.position.set(-5.32+5.29*a,.959+.03*Math.sin(a*3.14),0);o.rotation.y=.052*(1-a)})
 outDocs.forEach((o,j)=>{const a=(t*1.02+j/3+.16)%1;o.visible=p>.813&&a>.04;o.position.set(5.49*a,1.168+.074*Math.sin(a*Math.PI),1.91*(j-1)*ease(a*2.4));o.rotation.y=.06*(j-1)*Math.sin(a*Math.PI)})
 beam.intensity=expand*(2.1+1.5*Math.sin(Math.PI*t*5)**2)
 r.render(s,cam)
}
return {draw,resize(){r.setPixelRatio(Math.min(devicePixelRatio,1.5,2000/canvas.clientWidth));r.setSize(canvas.clientWidth,canvas.clientHeight,false)}}
}
