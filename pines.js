import * as T from 'three'
import {V,C,mesh,geom,mat,texture,canvasTexture,rand,instances,sat,smooth,pi,tau,sin,cos,shadow} from './common.js'
import {height,road} from './pass.js'
function bough(ctx,w,h){
 ctx.lineCap='round'
 function stroke(x,y,X,Y,r,col){
 ctx.lineWidth=r;ctx.strokeStyle=col
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
 }
 function twig(x,y,ax,ay,lvl){
 let n=[15,7,6][lvl]
 stroke(x,y,x+ax,y+ay,[6,3,1.5][lvl],'#58483b')
 for(let k=0;k<n;k++){
 const t=(k+rand(.1,.95))/n,X=x+ax*t,Y=y+ay*t
 for(let s of [-1,1]){
 let a=s*rand(.39,1.29),l=rand(.26,.43)*(1-.67*t)
 let u=(ax*cos(a)-ay*sin(a))*l,v=(ay*cos(a)+ax*sin(a))*l
 if(lvl<2)twig(X,Y,u,v,lvl+1)
 else{
 let c=rand(38,84)+28*(1-Y/h)
 stroke(X,Y,X+u*1.9,Y+v*1.9,rand(1.25,2.96),'rgb('+c+','+c*1.22+','+c*.78+')')
 }
 }
 }
 }
 twig(w*.5,h-7,3,-h*.91,0)
}
function crown(size){
 let p=[],uv=[],ix=[],col=[]
 function vertex(v,u,w,f){
 p.push(...v);uv.push(u,w);col.push(f*.86,f,f*.94)
 }
 const levels=size?17:13
 for(let j=0;j<levels;j++){
 const t=j/levels
 let y=.14+t*.847,L=.157*(1-t)**.59*(.81+.23*sin(t*4.3))*rand(.92,1.3)
 let n=Math.round((size?8:6)-3*t)
 for(let i=0;i<n;i++){
 let a=i*tau/n+2.4*j+rand(-.32,.32),l=L*rand(.55,1.36),dy=rand(-.49,.25)+t*t*.59
 const o=V(0,y+rand(-.021,.019),0),b=V(cos(a),dy,sin(a)).multiplyScalar(l)
 for(let k=0;k<2;k++){
 const tilt=k?rand(.52,1.3):rand(-.64,.03)
 let d=V(-sin(a)*cos(tilt),sin(tilt),cos(a)*cos(tilt)).multiplyScalar(l*.53)
 let e=o.clone().add(b),idx=p.length/3,f=rand(.58,1.39)*(.65+t*.67)
 vertex(o.clone().sub(d),0,0,.29*f);vertex(o.clone().add(d),1,0,.29*f)
 vertex(e.clone().add(d),1,1,1.21*f);vertex(e.clone().sub(d),0,1,1.21*f)
 ix.push(idx,idx+2,idx+1,idx,idx+3,idx+2)
 }
 }
 }
 for(let i=0;i<11;i++){
 let a=2.4*i,t=i/11
 let o=V(0,.855+.103*t,0),e=o.clone().add(V(.044*(1-t)*cos(a),.05,.044*(1-t)*sin(a)))
 let d=V(-sin(a),0,cos(a)).multiplyScalar(.026-.011*t),idx=p.length/3
 vertex(o.clone().sub(d),0,0,.52);vertex(o.clone().add(d),1,0,.52)
 vertex(e.clone().add(d),1,1,1.25);vertex(e.clone().sub(d),0,1,1.25)
 ix.push(idx,idx+2,idx+1,idx,idx+3,idx+2)
 }
 let g=geom(p,uv,ix,col)
 const norm=g.attributes.normal
 for(let i=0;i<norm.count;i++){
 let v=V(p[i*3],.062,p[i*3+2]).normalize()
 norm.setXYZ(i,...v)
 }
 return g
}
function grass(blades,tall){
 let p=[],uv=[],ix=[],colors=[]
 for(let i=0;i<blades;i++){
 let a=rand(0,tau),x=cos(a),z=sin(a),r=rand(0,.48),h=(1.2-r)*rand(.55,1.2),w=rand(.006,.017)*(tall?1.06:1),bend=rand(.1,.53)
 const tint=C(tall?(i%3?0x898c4c:0xaea479):(i%4?0x8a8745:0x687447)).multiplyScalar(rand(.39,1.07))
 let k=p.length/3
 for(let [t,side] of [[0,-1],[0,1],[.54,-1],[.54,1],[1,0]]){
 let R=r+bend*t*t
 p.push(x*R+z*side*w,h*t*(1-t*r*.91),z*R-x*side*w);uv.push(side,t)
 colors.push(...tint.clone().multiplyScalar(.12+t))
 }
 ix.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)
 }
 return geom(p,uv,ix,colors)
}
export function grove(){
 let near=[],far=[],blades=[],tufts=[]
 function tree(x,z,h,w=1){
 let y=height(x,z)
 const tr=[x,y-.51,z,h*w,h,h*w,rand(0,tau),C(0xffffff).multiplyScalar(rand(.63,1.21)),rand(-.073,.073),rand(-.047,.047)]
 ;(Math.hypot(x-5,z)<26?near:far).push(tr)
 }
 for(const v of [[-5.9,12,14],[-6.5,17,18],[-9,-16,11],[-11.3,-19,13],[7,-9.8,12],[8.6,10.8,15,1.14],[10,-12,9],[11,12.2,11],[5.1,-12,6],[15.4,11.3,17],[6.2,12.2,8],[6.1,-14,14],[18,-13.3,19],[4,-21,13],[1,-26,15],[20,14.1,13],[22,-11,14],[26,4,15]])tree(...v)
 for(let i=0;i<230;i++){
 const x=rand(-48,47),z=rand(-49,49),d=x-road(z)
 if(Math.abs(d)<5.71||d>0&&x<25&&Math.abs(z)<13||d<0&&Math.abs(z)<15&&d>-20)continue
 tree(x,z,rand(6,20),rand(.73,1.35))
 }
 let b=canvasTexture(512,512,bough)
 let leaf=new T.MeshLambertMaterial({map:b,vertexColors:true,alphaTest:.325,side:T.DoubleSide,color:0xc8e4d8,emissive:0x030504})
 leaf.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal *= faceDirection;')}
 const trunk=mat(0x928376,1,0,{map:texture('fir_tree_01_bark_diff.jpg')})
 const bark=new T.CylinderGeometry(.001,.014,.96,8).translate(0,.48,0)
 let uv=bark.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*6)
 instances(bark,trunk,[...near,...far])
 instances(crown(true),leaf,near)
 instances(crown(false),leaf,far,false)
 const meadow=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x040403})
 for(let i=0;i<1980;i++){
 let z=rand(-42,42),s=i%2?1:-1,d=rand(3.71,i%3?6:13),x=road(z)+s*d
 if(s>0&&Math.abs(z)<8.51||Math.abs(z)<12&&x>10)continue
 let w=rand(.27,1.01),h=w*rand(.19,.82)
 if(d<4.05)h*=.5
 blades.push([x,height(x,z)-.04,z,w,h,w,rand(0,tau)])
 }
 for(let [x,y,z,r] of [[6.97,.86,6.1,1.02],[7.23,.81,-6.09,.98],[10.97,1.37,6.59,.6],[10.97,1.34,-4.78,.59]]){
 for(let i=0;i<3;i++)tufts.push([x,y,z,r,r*rand(.74,1.4),r,rand(0,tau)])
 }
 for(let i=0;i<130;i++){
 let x=rand(10.85,11.79),z=i%2?rand(1.91,7.3):rand(-8.34,-4.3)
 tufts.push([x,.84,z,.56,rand(.23,.97),.56,rand(0,tau)])
 }
 for(let i=0;i<126;i++){
 let x=rand(4.2,10),z=(i%2?1:-1)*rand(7.35,9.61)
 if(x>=7.52&&Math.abs(z)<8.56)continue
 tufts.push([x,height(x,z),z,.86,rand(.55,1),.86,rand(0,tau)])
 }
 instances(grass(21,false),meadow,blades,false)
 instances(grass(128,true),meadow,tufts)
}
