import * as T from 'three'
import {box as b,mesh,mapped,mat,basic,C,V,pi,shadow,rand} from './common.js'
const amber=0xffad58
export function house(){
 const stone=mapped('stacked_stone_wall',0x9d9b98,3.2,.92,1.15),
 plaster=mapped('concrete_wall_004',0xfdfbf5,4.3,.77,.45),
 deck=mapped('wood_floor_deck',0xb39672,2.3,.52,.3),
 teak=mat(0x905030,.56),oak=mat(0x573524,.54),
 black=mat(0x1b1d20,.41,.52),brass=mat(0xb09466,.31,.75),
 light=basic(0xffbe79,4),led=basic(0xffc383,8),
 slate=mapped('asphalt_04',0xadaba6,3.5,.56,.19),
 driveway=mapped('concrete_pavers_02',0xb1b0ab,3.31,.49,.57),
 white=mat(0xd0b194,.8,0,{emissive:0x72350e}),
 sand=mat(0xa69983,.78),sofa=mat(0xd8bd9d,.87,0,{emissive:0x5f3216})
 const glass=new T.MeshPhysicalMaterial({color:0x727c85,roughness:.057,metalness:.63,transparent:true,opacity:.57,depthWrite:false,side:T.DoubleSide,envMapIntensity:1.45})
 glass.userData.window=true;const screen=glass.clone();screen.opacity=.34;screen.color.set(0x869293)
 // Stone apron, floating stair treads and planting beds
 b(driveway,9,-.12,0,11.3,.278,14)
 b(slate,3.68,.009,0,.27,.032,14)
 for(let s of [-1,1]){
 b(slate,7.9,.045,s*6.98,9,.145,.23)
 b(stone,10.5,.24,s*7.79,6,.72,1.42)
 b(slate,10.5,.6,s*7.79,6.13,.11,1.56)
 }
 b(stone,17,.18,0,10.5,1.05,21)
 b(slate,16.53,.72,0,11.64,.19,21.55)
 for(let i=0;i<5;i++){
 let y=.09+i*.155,x=9.02+.47*i
 b(plaster,x,y,-1.2,.57,.115,5.6)
 b(black,x+.1,y-.088,-1.2,.45,.062,5.47)
 b(light,x-.13,y-.069,-1.2,.035,.03,5.38)
 }
 for(let [z,d] of [[-6.45,4.75],[4.6,5.95]]){
 b(stone,11.54,.345,z,1.94,.91,d)
 b(slate,11.54,.824,z,2.03,.086,d+.04)
 b(black,11.31,.872,z,1.33,.016,d-.36)
 b(light,10.55,.75,z,.025,.021,d-.18)
 }
 // Concrete cantilevers with recessed timber soffits
 for(let [x,y,z,w,d] of [[16.48,4.21,-.7,14.34,22.65],[16.14,7.91,-2.13,13.64,18.36]]){
 b(plaster,x,y,z,w,.45,d)
 b(black,x,y+.256,z,w+.035,.075,d+.038)
 b(black,x,y-.24,z,w-.04,.049,d-.05)
 b(deck,x,y-.284,z,w-.24,.064,d-.26)
 b(light,x-w/2+.24,y-.322,z,.032,.014,d-.6)
 for(let i=-4;i<=4;i++){
 b(black,x-w/2+1.24,y-.32,z+i*1.93,.17,.015,.17)
 b(led,x-w/2+1.24,y-.332,z+i*1.93,.109,.01,.109)
 }
 }
 // Lobby, lounge and upper suite
 for(let [y,x,a,e] of [[.82,12.37,-10.1,9.8],[4.44,11.52,-9.51,5.3]]){
 const l=e-a,z=(e+a)/2,h=3.18
 b(white,20.21,y+1.59,z,.26,h+.02,l)
 b(deck,16.21,y+.017,z,7.95,.034,l)
 for(let zz of [a,e]){b(stone,17,y+1.59,zz,8.4,h+.02,.36)}
 b(glass,x,y+1.56,z,.025,3.08,l)
 const count=Math.ceil(l/1.55)
 for(let i=0;i<=count;i++)b(black,x-.045,y+1.55,a+i*l/count,.122,3.14,i%4?.055:.13)
 for(let yy of [.083,2.98])b(black,x-.055,y+yy,z,.13,.126,l)
 for(let zz of [a+.43,a+.98,a+l*.44,a+l*.45,e-.75,e-1.2]){
 for(let i=0;i<11;i++){
 b(white,x+.4+.044*Math.sin(i*2),y+1.56,zz+.047*i,.1,3.08,.058)
 }
 }
 for(let zz of [z+3.75,z-4.28]){
 b(oak,19.75,y+1.6,zz,.89,3.2,4.66)
 for(let i=0;i<4;i++){
 b(teak,19.2,y+.54+i*.62,zz,.46,.057,4.65)
 for(let j=0;j<6;j++){
   let k=1.5*Math.sin(i+j*4.1+zz)
   let h=.21+.18*Math.abs(Math.cos(i*4+j))
   b([brass,black,white,oak][(j+i)%4],19.22,y+.562+i*.62+h/2,zz+k,.234,h,.083)
 }
 b(light,19.08,y+.48+i*.62,zz,.034,.032,4.5)
 }
 b(sofa,x+2.76,y+.39,zz,1.03,.64,3.42)
 b(sand,x+3.15,y+.69,zz,.27,.67,3.38)
 b(black,x+1.52,y+.27,zz,.56,.083,1.94)
 for(let s of [-1,1])b(brass,x+1.52,y+.147,zz+s*.8,.41,.294,.029)
 }
 for(let i=0;i<5;i++){
 let yy=y+1.94+.36*Math.sin(i*7.4)
 b(black,x+1.9,(yy+y+3.2)/2,z+1.3+i*.46,.017,y+3.2-yy,.017)
 let lamp=mesh(new T.SphereGeometry(.128,18,12),led,false)
 lamp.position.set(x+1.9,yy,z+1.3+i*.46)
 }
 b(light,19.07,y+2.97,z,.035,.048,l-.75)
 b(white,19.47,y+1.5,z,.14,2.93,2.9)
 }
 // Full-height stone core, pivot door and bronze fins
 b(stone,12.1,4.32,-5.88,2.35,8.29,3.46)
 b(black,12.1,8.49,-5.88,2.45,.09,3.56)
 b(black,12.16,2.38,-2.71,.33,3.14,2.66)
 b(deck,11.976,2.356,-2.71,.089,2.98,2.4)
 b(brass,11.87,2.29,-1.82,.073,1.68,.048)
 b(stone,12,2.38,8.72,2.32,3.22,2.78)
 for(let [x,y,z,count] of [[11.85,2.38,3.9,21],[11.12,6.03,2.25,20],[11.12,6.03,-9.55,10]]){
 for(let j=0;j<count;j++)b(j%4?teak:oak,x,y,z+j*.163,.31,3.12,.08,-.26)
 }
 b(plaster,15.18,6.01,5.57,10.33,3.12,.47)
 b(plaster,14.83,6.01,-10,10.71,3.12,.44)
 b(screen,9.6,4.99,-.8,.036,1.05,21.86)
 for(let y of [4.48,5.51])b(black,9.6,y,-.8,.078,.053,21.9)
 for(let j=-11;j<10;j+=1.62)b(black,9.6,4.99,j,.04,1.03,.025)
 for(let z of [-11.7,10.08])b(screen,14.53,4.99,z,9.89,1.04,.034)
 for(let z of [-8.7,9.7]){
 b(black,10.42,2.33,z,.21,3.18,.21)
 }
 for(let [x,y,z,r] of [[6.97,.035,6.1,1.6],[7.23,.035,-6.09,1.52],[10.97,.879,6.59,.95],[10.97,.879,-4.78,.91]]){
 let pot=mesh(new T.CylinderGeometry(r*.35,r*.23,r*.53,32),slate)
 pot.position.set(x,y+r*.265,z);shadow(x,y,z,r*1.61,r*1.61)
 }
 for(let [x,y,z] of [[6.97,.046,6.1],[7.23,.046,-6.09]]){
 let a=shadow(x,y,z,1.55,1.55)
 a.material=a.material.clone();a.material.opacity=1
 }
 for(let [x,y,z,power,distance] of [[12.78,2.76,.36,11,5],[13.13,6.04,-2.76,18,6],[10.36,2.6,-5.85,7.4,3.7],[10.88,2.81,5.4,6,3.8]]){
 let light=new T.PointLight(amber,power,distance,1.8);light.position.set(x,y,z);scene.add(light)
 }
}
import {scene} from './common.js'

