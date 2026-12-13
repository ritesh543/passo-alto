// Bake distant terrain only. Azimuth zero faces the setting sun.
#include <cmath>
#include <algorithm>
#include <cstdio>
#include <cstdlib>
using namespace std;
const int W=6144,H=1024,N=1300;
unsigned char image[H][W][4];
float lut[1024][1024],h[W][N];
float curve(float x){return x*x*(3-2*x);}
float sat(float v){return clamp(v,0.f,1.f);}
float mix(float a,float b,float t){return a+(b-a)*t;}
float n(float x,float y){
 x+=8192;y+=8192;int a=int(x),b=int(y);float u=curve(x-a),v=curve(y-b);
 float *r=lut[a&1023],*s=lut[(a+1)&1023];
 return mix(mix(r[b&1023],r[(b+1)&1023],v),mix(s[b&1023],s[(b+1)&1023],v),u);
}
float mountain(float x,float y){
 float a=0,g=1;
 for(int i=0;i<9;i++){
  float m=1.f-abs(n(x,y));
  a+=g*m*m;g*=.50f*(.65f+.55f*m);
  float u=x*1.63f+y*1.23f;y=y*1.63f-x*1.23f;x=u;
 }
 return a;
}
float radius(int j){return .155f*expf(.0025f*j);}
int main(){
 for(auto &row:lut) for(auto &v:row)v=2.f*rand()/RAND_MAX-1.f;
 for(int i=0;i<W;i++){
  float a=(float(i)/W-.5)*6.2831853,dx=cos(a),dy=sin(a);
  for(int j=0;j<N;j++){
   float r=radius(j),x=r*dx,y=r*dy;
   float m=mountain(x*1.77+1.5+n(2*x,2*y)*.13,y*1.62+.1*n(2*x+7,2*y));
   float rise=curve(sat((r-.45)*.78)), gap=curve(sat((abs(a+.03f)-.035f)*2.5f));
   float a1=.1+.04*n(x*3,y*3)+.09*n(x*2+10,y*2)+.08*m;
   float a2= (.15+.145*gap)*(.2+.77*m+.45*n(x*.75,y*.75));
   float peak=.10+.135*gap+.065*n(x*.82,1.3*y);
   float surface=mix(a1,a2,rise);
   float ht=(surface-.245f-.21f*sat(1.f-r*2.8f))/r+.07*rise;
   ht=min(ht,peak+ .075f*m);
   ht+=.003*n(x*315,y*315)*sat(1.45f-r);
   h[i][j]=ht;
  }
 }
 for(int i=0;i<W;i++){
  float ang=(float(i)/W-.5)*6.2831853f;
  float hist=-5;
  for(int j=1;j<N-1;j++){
   float ht=h[i][j];if(ht<=hist)continue;
   float r=radius(j);
   float dz=(h[(i+1)%W][j]-h[(i-1+W)%W][j])*(W/12.56637);
   float dr=(h[i][j+1]-h[i][j-1])/.005f+ht;
   float light=(-dr*cos(ang)+dz*sin(ang)+.14f)/sqrt(1+dr*dr+dz*dz);
   float ambient=.45f/sqrt(1+dr*dr+dz*dz)+.55f;
   float shadow=1;
   for(int k=3;k<260;k+=1+k/8){
    float x=1+.0025*k*cos(ang),y=-.0025*k*sin(ang),l=sqrt(x*x+y*y);
    int b=int(j+log(l)*400); if(b>=N||b<0)break;
    int u=(i+int(atan2(y,x)*W/6.2831853f)+W)%W;
    shadow=min(shadow,sat(1+(ht+.00036*k-h[u][b]*l)/(.001+.00013*k)));
   }
   float warm=exp(-abs(ang)*2.75f);
   float fog=1-exp(-(.39f+.34f*warm)*r*(.61f+1.22f*exp(-max(-.03f,ht)*11)));
   float sun=sat(light)*shadow*(.23f+.67f*sat(.5f+ht*3));
   float s=ambient*(.68+.32*sat(.6f+dr*.8f));
   float rgb[3]={mix(.032*s+sun*.69,.27+.74*warm,fog),mix(.052*s+sun*.33,.265+.195*warm,fog),mix(.065*s+sun*.16,.37-.095*warm,fog)};
   int lo=clamp(int((hist+.50)*H),0,H),hi=clamp(int((ht+.5)*H),0,H);
   for(int z=lo;z<hi;z++){
    auto p=image[H-z-1][i];
    for(int c=0;c<3;c++)p[c]=255*sqrtf(sat(rgb[c]));
    p[3]=255;
   }
   hist=ht;
  }
 }
 fwrite(image,1,sizeof(image),stdout);
}
