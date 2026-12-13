import * as T from 'three'
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import {scene,V,C,loading,texture,mat,mesh,basic,finish,sun,pi,tau,shadow} from './common.js'
import {pass} from './pass.js'
import {house} from './house.js'
import {grove} from './pines.js'
import {compose} from './post.js'

const renderer=new T.WebGLRenderer({powerPreference:'high-performance',preserveDrawingBuffer:true})
document.body.appendChild(renderer.domElement)
const camera=new T.PerspectiveCamera(45,innerWidth/innerHeight,.065,430)
camera.rotation.order='YXZ'
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const quick=location.search.includes('fast')
const cameras=[
 [1.03,1.19,4.68,6.13,1.24,.51,33],
 [10.19,1.08,4.57,5.74,1.36,.59,40],
 [3.64,2.64,9.51,3.63,1.86,-1,42],
 [-2.81,1.6,6.32,6.73,2.71,.11,46],
 [10.8,2.4,-4.1,4.64,1.15,1.63,37],
 [3.52,2.5,9.6,2.9,1.75,-3,43]
]
function setCam([x,y,z,a,b,c,f]){
 camera.position.set(x,y,z);camera.lookAt(a,b,c);camera.fov=f;camera.updateProjectionMatrix()
}
setCam(cameras[0])
const key=new T.DirectionalLight(0xffbc7d,4.21)
key.position.copy(sun).multiplyScalar(65)
key.castShadow=true
key.shadow.mapSize.setScalar(quick?2048:4096)
key.shadow.bias=-.00008;key.shadow.normalBias=.024
Object.assign(key.shadow.camera,{left:-31,right:31,bottom:-22,top:22,near:2,far:132})
scene.add(key,new T.HemisphereLight(0xa2c7ff,0xe9a781,1.04))
async function start(){
 const envPromise=cachedEnvironment()
 const draco=new DRACOLoader(loading).setDecoderPath('scene/')
 const loader=new GLTFLoader(loading).setDRACOLoader(draco)
 const [hdr,ferrari,...models]=await Promise.all([new RGBELoader(loading).loadAsync('scene/sky.hdr'),...['ferrari.glb','namaqualand_cliff_01.gltf','rock_face_02.gltf'].map(n=>loader.loadAsync('scene/'+n))])
 draco.dispose()
 console.timeLog('boot','loaded')
 hdr.mapping=T.EquirectangularReflectionMapping
 scene.environment=hdr;scene.environmentIntensity=.32;scene.environmentRotation.y=3.29
 const done=new Promise(resolve=>loading.onLoad=resolve)
 const ridge=texture('ridge.webp',false);ridge.wrapT=T.ClampToEdgeWrapping
 let sky=mesh(new T.SphereGeometry(315,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{hdr:{value:hdr},lightDir:{value:sun},ridge:{value:ridge}},
 vertexShader:`varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
 fragmentShader:`varying vec3 dir;
 uniform sampler2D hdr,ridge;
 uniform vec3 lightDir;
 void main(){
 vec3 d=normalize(dir);
 float a=atan(d.z,d.x)-atan(lightDir.z,lightDir.x);
 float el=asin(d.y);
 float r=length(d-lightDir);
 float ht=.5102+(el-.16)*mix(.09,.32,smoothstep(.082,.24,el)); vec2 st=vec2(fract(.609375+a*.15915494),ht);
 vec3 sky=texture2D(hdr,st).rgb*vec3(.38,.35,.42);
 sky*=mix(vec3(1.28,.66,.36),vec3(.62,.81,1.0),smoothstep(.1,.54,el));
 sky+=vec3(1.,.42,.089)*(.032/(.017+r*r)+38.*(1.-smoothstep(.013,.015,r)));
 vec4 mountains=texture2D(ridge,vec2(fract(.5+a*.15915494),.5+el));
 vec3 peak=mountains.rgb;
 sky=sky/(1.+.094*sky.r);sky+=vec3(16.,10.,5.)*(1.-smoothstep(.011,.014,r))+vec3(.78,.47,.25)*exp(-r*17.); gl_FragColor=vec4(mix(sky,peak*peak,mountains.a),1.);
 }`
 }),false,false)
 sky.frustumCulled=false;sky.renderOrder=1000
 pass(models);house();grove();finish()
 const car=ferrari.scene
 car.rotation.y=pi-.39
 car.position.set(6.02,.022,.34)
 scene.add(car)
 let paint=new T.MeshPhysicalMaterial({color:0xad0909,roughness:.245,metalness:.63,clearcoat:1,clearcoatRoughness:.068})
 const rim=mat(0x5b5a5a,.23,.92),interior=mat(0x241c19,.79),tire=mat(0x17171a,.75),brakes=mat(0xffad0c,.43,.46)
 const glass=new T.MeshPhysicalMaterial({color:0x283540,roughness:.055,metalness:.39,transparent:true,opacity:.63,depthWrite:false,clearcoat:1,clearcoatRoughness:.035})
 const carbon=mat(0x17191e,.33,.46)
 car.traverse(o=>{
 if(!o.isMesh)return
 let n=o.name
 if(n==='body')o.material=paint
 if(n==='glass')o.material=glass
 if(n.startsWith('rim'))o.material=rim
 if(n.startsWith('tire')||n==='grills')o.material=tire
 if(n.includes('carbon'))o.material=carbon
 if(n==='trim')o.material=carbon
 if(n==='brakes')o.material=brakes
 if(n.startsWith('brake')&&n!=='brakes')o.material=mat(0x56565b,.41,.74)
 if(n==='interior_dark'||n==='leather')o.material=interior
 if(n==='lights_red')o.material=mat(0x970312,.21,.39,{emissive:0x4a0000})
 if(n==='leds')o.material=basic(0xe9f5ff,1.35)
 if(n==='lights')o.material=mat(0x979ba0,.12,.8)
 o.castShadow=o.receiveShadow=true
 })
 const ao=mesh(new T.PlaneGeometry(2.62,5.20).rotateX(-pi/2),basic(0xffffff,1,{map:texture('ferrari_ao.png'),transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.MultiplyBlending}),false,false)
 car.add(ao);ao.position.y=.003
 for(const side of [-1,1])for(const z of [-1.16,1.49]){
 let a=shadow(side*.827,.007,z,.6,.73)
 car.add(a)
 }
 const carBox=new T.Box3().setFromObject(car)
 console.log('bounds',...carBox.min,...carBox.max)
 await done
 console.timeLog('boot','built')
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=true
 const env=await envPromise
 scene.traverse(o=>{
 if(o.material?.userData.window){
 o.material.envMap=env
 o.material.envMapIntensity=1.79
 }
 })
 car.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){
 o.material.envMap=env;o.material.envMapIntensity=1.5
 }})
 console.timeLog('boot','reflected')
 const render=compose(renderer,camera,scene,quick)
 const draw=(moving=false)=>{render(moving);window.drawn=true}
 window.view=(v)=>{setCam(typeof v==='number'?cameras[v]:v);draw()}
 resize()
 function resize(){
 let s=Math.min(devicePixelRatio,2560/innerWidth)
 renderer.setSize(Math.round(innerWidth*s),Math.round(innerHeight*s),false)
 camera.aspect=innerWidth/innerHeight;if(camera.aspect<1.25)camera.fov=2*Math.atan(Math.tan(33*pi/360)*1.25/camera.aspect)*180/pi;camera.updateProjectionMatrix()
 draw()
 }
 addEventListener('resize',resize)
 console.timeEnd('boot');console.log(renderer.info.render)
 controls(draw)
}
function controls(draw){
 let refine,down=false,keys=new Set(),prev=performance.now(),dirty=false
 addEventListener('pointerdown',e=>{down=true;renderer.domElement.setPointerCapture(e.pointerId)})
 addEventListener('pointerup',()=>down=false)
 addEventListener('pointermove',e=>{
 if(!down)return
 camera.rotation.y-=e.movementX*.003;camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-e.movementY*.003,-1.55,1.55)
 dirty=true
 })
 addEventListener('wheel',e=>{camera.translateZ(e.deltaY*.005);dirty=true})
 addEventListener('keydown',e=>{keys.add(e.code)})
 addEventListener('keyup',e=>{keys.delete(e.code)})
 addEventListener('blur',()=>{down=false;keys.clear()})
 function loop(t){
 let dt=Math.min(.1,(t-prev)*.001);prev=t
 const k=n=>Number(keys.has(n))
 let delta=V(k('KeyD')-k('KeyA'),0,k('KeyS')-k('KeyW')).applyQuaternion(camera.quaternion)
 delta.y+=k('KeyE')-k('KeyQ')
 if(delta.lengthSq()){
 camera.position.addScaledVector(delta.normalize(),dt*(k('ShiftLeft')?11:3.7))
 dirty=true
 }
 if(dirty){
 draw(true);dirty=false
 clearTimeout(refine);refine=setTimeout(()=>draw(),170)
 }
 requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop)
}
console.time('boot');start().catch(e=>console.error(e.stack))

async function cachedEnvironment(){
 const response=await fetch(loading.resolveURL('scene/reflections.gz'))
 if(!response.ok)throw new Error('Reflection map failed to load ('+response.status+')')
 // Static hosts can decompress .gz files before the browser returns the body.
 const bytes=new Uint8Array(await response.arrayBuffer())
 const gzip=bytes[0]===31 && bytes[1]===139
 const data=gzip?new Uint8Array(await new Response(
   new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
 ).arrayBuffer()):bytes
 if(data.length!==1536*2048*4)throw new Error('Invalid reflection map size')
 const out=new Uint16Array(data.length)
 const lut=Array.from({length:256},(_,i)=>2**(i-128)/255)
 for(let i=0;i<data.length;i+=4){
 const f=lut[data[i+3]]
 for(let c=0;c<3;c++)out[i+c]=T.DataUtils.toHalfFloat(data[i+c]*f)
 out[i+3]=15360
 }
 const tex=new T.DataTexture(out,1536,2048,T.RGBAFormat,T.HalfFloatType)
 tex.mapping=T.CubeUVReflectionMapping;tex.minFilter=tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 return tex
}
