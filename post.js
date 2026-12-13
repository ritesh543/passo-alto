import * as T from 'three'
import {sun,V} from './common.js'
export function compose(renderer,camera,scene,quick){
 const full=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),samples:quick?0:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const draft=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const u={colorTex:{value:null},zTex:{value:null},sz:{value:new T.Vector2()},sun:{value:new T.Vector3()},lens:{value:1}}
 const post=new T.Scene(),c=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const shader=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 st;
 void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 st;
 uniform sampler2D colorTex,zTex;
 uniform vec3 sun; uniform vec2 sz;uniform float lens;
 float z(vec2 p){return .065/(1.-texture2D(zTex,p).r*(1.-.065/430.));}
 float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 vec3 pos(vec2 uv){return z(uv)*vec3((uv-.5)*sz/sz.y*lens,-1.);}
 vec3 tone(vec3 x){
 x=mat3(.76,.056,.023,.206,.91,.09,.034,.034,.887)*x;
 vec3 a=x*(x+.0245786)-.000090537;
 vec3 b=x*(.983729*x+.432951)+.238081;
 return clamp(mat3(1.22,-.051,-.013,-.19,1.081,-.065,-.03,-.03,1.078)*(a/b),0.,1.);
 }
 void main(){
 vec2 off=(st-.5)*sz/sz.y;
 vec3 col=textureLod(colorTex,st,0.).rgb;
 vec3 p=pos(st);
 float depth=-p.z;
 float noise=rand(gl_FragCoord.xy);
 vec3 normal=normalize(cross(dFdx(p),dFdy(p)));
 float oc=0.;
 vec3 bloom=vec3(0.);
 vec2 v=vec2(sin(6.28*noise),cos(6.28*noise));
 float radius=clamp(.58*sz.y/(lens*depth),4.,95.);
 for(int i=0;i<16;i++){
 float t=(float(i)+.5)/16.;
 v=mat2(-.737,-.676,.676,-.737)*v;
 vec2 s=st+v*(2.+radius*t*t)/sz;
 vec3 d=pos(s)-p;
 float l=length(d);
 oc+=max(0.,dot(normal,d)/(l+.002)-.15)*max(0.,1.-l*1.33);
 vec3 br=textureLod(colorTex,st+v*(.5+t*t*sz.y*.028)/sz,1.+3.5*t).rgb;
 bloom+=clamp(br-.57,0.,4.);
 }
 col*=max(.27,1.-oc*.123);
 float dist=length(p);
 vec2 light=(sun.xy-st)*sz/sz.y;
 float r=length(light);
 float facing=step(0.,sun.z)*exp(-r*1.44);
 float fog=1.-exp(-max(0.,dist-3.)*.0085);
 if(depth<350.)col=mix(col,vec3(.26,.259,.33)+facing*vec3(.75,.32,.095),fog);
 col+=bloom*.0085;
 vec3 spread=textureLod(colorTex,st,4.5).rgb;
 col+=.059*clamp(spread-.28,0.,2.3);
 col+=.022*min(vec3(2.9),textureLod(colorTex,st,6.7).rgb);
 if(sun.z>0.){
 float scatter=0.;
 for(int i=0;i<24;i++){
 vec2 s=mix(st,sun.xy,(float(i)+noise)/24.);
 scatter+=smoothstep(16.,180.,z(clamp(s,0.,1.)));
 }
 col+=vec3(1.,.37,.11)*scatter*.005*exp(-r*3.);
 }
 col*=1.-.29*dot(off,off);
 col=mix(vec3(dot(col,vec3(.26,.63,.11))),col,1.015);
 col=tone(max(vec3(0.),col*1.24));
 col=pow(col,vec3(.467));
 col=col*1.066-.042+vec3(.003,.009,.022)*(1.-col);
 gl_FragColor=vec4(col+(noise-.5)*.009,1.);
 }`})
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
 return moving=>{
 const r=moving?draft:full
 u.colorTex.value=r.texture
 u.zTex.value=r.depthTexture
 renderer.getDrawingBufferSize(u.sz.value)
 if(moving)u.sz.value.multiplyScalar(Math.min(.77,1300/u.sz.value.x)).floor()
 const {x,y}=u.sz.value;r.setSize(x,y)
 renderer.setRenderTarget(r);renderer.render(scene,camera)
 u.lens.value=2*Math.tan(camera.fov*Math.PI/360)
 const v=sun.clone().transformDirection(camera.matrixWorldInverse)
 u.sun.value.set(.5+v.x/(-v.z*u.lens.value*camera.aspect),.5+v.y/(-v.z*u.lens.value),-v.z)
 renderer.setRenderTarget(null);renderer.render(post,c)
 }
}
