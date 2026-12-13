import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const scene=new T.Scene(), V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=c=>new T.Color(c)
export const sin=Math.sin,cos=Math.cos, pi=Math.PI, tau=2*pi, sat=x=>Math.min(1,Math.max(0,x)),smooth=x=>sat(x)**2*(3-2*sat(x))
let seed=4366
export const rand=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export const sun=V(-.86,.205,-.515).normalize()
export const basic=(color,k=1,extra={})=>new T.MeshBasicMaterial({color:C(color).multiplyScalar(k),...extra})
export const mat=(color,roughness=.86,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra})
export const loading=new T.LoadingManager()
if(window.files){
 let urls={}
 loading.setURLModifier(u=>{
 const n=u.split('/').pop()
 if(!window.files[n])return u
 if(!urls[n]){
 const [mime,data]=window.files[n]
 urls[n]=URL.createObjectURL(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:mime}))
 delete window.files[n]
 }
 return urls[n]})
}
const tl=new T.TextureLoader(loading)
export const texture=(file,srgb=true,repeat=1)=>{
 let t=tl.load('scene/'+file)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=8
 if(srgb)t.colorSpace=T.SRGBColorSpace
 return t
}
export function mapped(id,col,scale,r=.85,n=.7){
 return mat(col,r,0,{map:texture(id+'_diff_1k.jpg',true,1/scale),
 normalMap:texture(id+'_nor_gl_1k.jpg',false,1/scale),normalScale:new T.Vector2(n,n)})
}
export function mesh(g,m,cast=true,receive=true){
 const a=new T.Mesh(g,m);scene.add(a);a.castShadow=cast;a.receiveShadow=receive;return a
}
export function geom(p,uv,ix,colors){
 let g=new T.BufferGeometry()
 for(let [n,d,l] of [['position',p,3],['uv',uv,2],['color',colors,3]])if(d)g.setAttribute(n,new T.Float32BufferAttribute(d,l))
 if(ix)g.setIndex(ix);g.computeVertexNormals();return g
}
const batches=new Map()
export function box(m,x,y,z,w,h,d,rot=0){
 let g=new T.BoxGeometry(w,h,d)
 let {position,normal,uv}=g.attributes
 for(let i=0;i<position.count;i++){
 const X=position.getX(i),Y=position.getY(i),Z=position.getZ(i)
 uv.setXY(i, (normal.getX(i)?Z:X)+(normal.getX(i)?z:x),(normal.getY(i)?Z:Y)+(normal.getY(i)?z:y))
 }
 g.rotateY(rot).translate(x,y,z)
 if(!batches.has(m))batches.set(m,[])
 batches.get(m).push(g)
}
export function finish(){
 for(const [m,gs] of batches){
 const a=mesh(mergeGeometries(gs),m,!m.transparent&&!m.isMeshBasicMaterial)
 for(const g of gs)g.dispose()
 }
 batches.clear()
}
export function instances(g,m,data,cast=true,split=true){
 if(split && data.length>20){
  const bins=new Map()
  for(const d of data){
   const key=Math.floor((d[0]+8)/16)*100+Math.floor((d[2]+8)/16)
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push(d)
  }
  for(const batch of bins.values())instances(g,m,batch,cast,false)
  return
 }
 let inst=new T.InstancedMesh(g,m,data.length),obj=new T.Object3D()
 data.forEach(([x,y,z,w,h,d,ry,c,rx=0,rz=0],i)=>{
 obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix()
 inst.setMatrixAt(i,obj.matrix);if(c)inst.setColorAt(i,c)
 })
 inst.castShadow=cast;inst.receiveShadow=true;scene.add(inst);return inst
}
export function canvasTexture(w,h,paint){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h;paint(canvas.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;return tex
}
const shade=canvasTexture(128,128,(ctx,w,h)=>{
 let grad=ctx.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'rgba(12,8,7,.85)');grad.addColorStop(.48,'rgba(13,10,9,.5)');grad.addColorStop(1,'rgba(12,8,6,0)')
 ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
})
const smat=basic(0xffffff,1,{map:shade,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
export function shadow(x,y,z,w,d,angle=0){
 const a=mesh(new T.PlaneGeometry(w,d).rotateX(-pi/2),smat,false,false)
 a.position.set(x,y,z);a.rotation.y=angle;return a
}
