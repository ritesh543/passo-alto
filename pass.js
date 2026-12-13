import * as T from 'three'
import {V,C,mesh,geom,box,mat,basic,mapped,texture,rand,instances,sat,smooth,pi,tau,sin,cos,shadow} from './common.js'
export function road(z){
 let s=Math.max(0,Math.abs(z)-6)
 return (z<0?-1:1)*9.3*(1-cos(s*.163))*.5
}
const grade=z=>Math.max(0,Math.abs(z)-7)**1.45*(z<0?.022:-.018)
const roll=(x,z)=>sin(.84*x+z*.41)+.6*cos(x*2.4-z*.8)+.33*sin(6*x+5*z)+.14*sin(x*13+z*20)
export function height(x,z){
 const d=x-road(z),r=Math.abs(d)-3.36,w=smooth((r+.2)/1.45)
 if(d<0)return grade(z)-.095+w*(roll(x,z)*.19-.9*Math.max(0,r-1.9)**1.04)
 const space=smooth((Math.abs(z)-8)/9)
 let rise=Math.max(0,Math.min(x-23+space*15,r-1.6))
 return grade(z)*smooth((Math.abs(z)-9)/8)-.092+w*(roll(x,z)*(.115*space+.065*smooth((x-22)/5)) +1.35*Math.max(0,sin(z*.32+x*.2))*space*smooth((r-2)/3)+Math.min(21,rise*.79))
}
function strip(left,right,y,m,start=-51,end=51,step=.32){
 let p=[],uv=[],ix=[],t=0,k=0
 for(let z=start;;z=Math.min(z+step,end)){
 for(let edge of [left,right]){p.push(road(z)+edge,grade(z)+y,z);uv.push(edge,t)}
 if(k)ix.push(k-2,k,k-1,k-1,k,k+1)
 k+=2;if(z===end)break
 t+=Math.hypot(step,road(z+step)-road(z))
 }
 return mesh(geom(p,uv,ix),m,false)
}
export function pass(models){
 let p=[],uv=[],ix=[],col=[],rails=[]
 const n=320
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
 let x=100*(i/n-.5),z=102*(j/n-.5),y=height(x,z),k=p.length/3
 p.push(x,y,z);uv.push(x,z)
 let c=.59+.16*sin(.9*x+z*.79)+.12*cos(z*1.7-x)+.1*roll(x,z)
 col.push(c*.79,c*.79,c*.65)
 if(i*j)ix.push(k-n-2,k-1,k-n-1,k-n-1,k-1,k)
 }
 let mud=mapped('rocky_terrain_02',0xcac4ad,3.7,.93,1.1)
 mud.vertexColors=true
 mesh(geom(p,uv,ix,col),mud,true)
 const asphalt=mapped('asphalt_04',0x858485,3.7,.72,.87)
 asphalt.roughnessMap=texture('asphalt_04_rough_1k.jpg',false,1/4.1)
 const white=asphalt.clone(),gold=asphalt.clone()
 white.color.set(0xffffff).multiplyScalar(2.45);gold.color.set(0xffb336).multiplyScalar(2.7)
 white.roughness=gold.roughness=.98
 strip(-3.64,3.64,0,asphalt)
 for(let s of [-1,1]){
 strip(s*.087-.047,s*.087+.047,.005,gold)
 strip(s*3.24-.064,s*3.24+.064,.005,white)
 }
 const metal=mat(0x93989a,.47,.77),dark=mat(0x292620,.77),reflector=mat(0xff9f45,.22,.1,{emissive:0x873600})
 for(let sign of [-1,1]){
 let last=null
 for(let z=-50;z<=50;z+=1.9){
 if(sign>0&&Math.abs(z)<15){last=null;continue}
 let x=road(z)+sign*3.91,y=grade(z)
 box(metal,x,y+.24,z,.115,1.06,.16)
 const r=sign*-.085
 box(dark,x+r,y+.58,z,.068,.235,.168)
 box(reflector,x+r,y+.6,z,.065,.105,.174)
 if(last){
 let [lx,ly,lz]=last,dx=x-lx,dz=z-lz,ang=Math.atan2(dx,dz),len=Math.hypot(dx,dz)
 for(let [off,b,h] of [[.5,.04,.235],[.59,.096,.056],[.412,.096,.056]]){
 let g=new T.BoxGeometry(b,h,len+.03)
 const pos=g.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)+pos.getZ(i)*(y-ly)/len)
 g.rotateY(ang).translate((x+lx)/2+2*r,(y+ly)/2+off,(z+lz)/2)
 rails.push(g)
 }
 }
 last=[x,y,z]
 }
 }
 // Join rails into a single draw.
 
 let P=[],N=[],U=[],I=[]
 for(const g of rails){
 let idx=P.length/3;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);U.push(...g.attributes.uv.array);I.push(...g.index.array.map(k=>idx+k))
 }
 const rail=geom(P,U,I);rail.setAttribute('normal',new T.Float32BufferAttribute(N,3));mesh(rail,metal)
 const cliff=[],rock=[],small=[]
 for(const [x,z,w,h,d] of [[17,-16,11,9,9],[14,-18,12,9,9],[22,-13,13,14,12],[24,-7,11,10,9],[25,9,12,13,14],[17,15,12,6,11],[12,17,8,5,8],[9,-21,11,7,10],[4,-26,12,8,12],[4,-32,10,5,10]]){
 cliff.push([x,height(x,z)-h*.15,z,w,h,d,-pi/2+rand(-.4,.4),C(0xb1b0b5),-.25])
 }
 for(let i=0;i<57;i++){
 let z=rand(-51,51),x=road(z)+rand(10,29)
 if(Math.abs(z)<14&&x<28)continue
 let a=rand(5,16)
 cliff.push([x,height(x,z)-2,z,a,a*rand(.55,1.2),a*.93,-pi/2+rand(-.54,.54),C(0xdbdad3).multiplyScalar(rand(.61,1.17)),rand(-.4,0)])
 }
 for(let i=0;i<116;i++){
 const z=rand(-51,51),side=i%3?1:-1
 let x=road(z)+side*rand(5.9,11)
 if(side>0&&Math.abs(z)<10.5)continue
 let a=rand(.8,3.4)
 rock.push([x,height(x,z)-.29*a,z,a*1.13,a*rand(.55,1.4),a,-pi/2*side+rand(-.7,.7),C(0xb6b1ac).multiplyScalar(rand(.6,1.3)),rand(-.4,.4)])
 }
 for(let i=0;i<300;i++){
 let z=rand(-46,46),x=road(z)+(i%2?-1:1)*rand(3.67,5.7)
 if(x>road(z)&&Math.abs(z)<8)continue
 let a=rand(.05,.38)
 small.push([x,height(x,z)-a*.3,z,a,a*.8,a*1.5,rand(0,tau),C(0x988f89).multiplyScalar(rand(.58,1.4))])
 }
 function batch(model,data){
 const {geometry:g,material:m}=model.scene.children[0]
 g.center();g.computeBoundingBox()
 const b=g.boundingBox.getSize(V())
 g.scale(1/b.x,1/b.y,1/b.z);g.translate(0,.5,0)
 m.normalScale.setScalar(1.46);m.side=T.DoubleSide;m.shadowSide=T.DoubleSide;m.envMapIntensity=1.11
 instances(g,m,data)
 }
 batch(models[0],cliff);// Broken talus beneath the main exposure
 for(const [x,z,w,h] of [[4.1,-16,4,3.2],[6.7,-14.2,4,2.4],[6.9,-17.6,8,6.9],[2.2,-20.1,5,4.8],[.65,-22.6,5,4.2],[8.3,-12.7,3.4,2.4],[5.6,-15.7,3,3.3],[7.6,-18.8,6,7.6]]){
   rock.push([x,height(x,z)-.51,z,w,h,w*.74,-1.14+cos(z)*.5,C(0xddd8cd),-.13,sin(x)*.49])
 }
 for(let i=0;i<12;i++){
   let z=-13-i*.94,x=road(z)+5.83+.88*sin(i*2.37)
   rock.push([x,height(x,z)-.48,z,3.35,1.55+2.31*Math.abs(sin(i*1.3)),2.75,-1.22+cos(z)*.43,C(0xc1bbb7),-.27,sin(x*5.2)*.51])
 }
 batch(models[1],rock.filter(a=>a[0]>road(a[2])||Math.abs(a[2])>14))
 instances(new T.DodecahedronGeometry(.58,0),mat(0xbbb6ab,.92),small,false)
}
