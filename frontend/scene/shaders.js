const HEAD=`#version 300 es
precision highp float;
uniform vec2 uSize;uniform vec2 uBeam;uniform float uPower,uLight;uniform sampler2D uWave;
out vec4 o;
const vec3 SHADE=vec3(.905,.95,.962),SUN=vec3(1.045,1.005,.945);
vec2 slope(vec2 p){vec2 u=p/uSize,e=1.5/vec2(textureSize(uWave,0));return vec2(texture(uWave,u+vec2(e.x,0)).r-texture(uWave,u-vec2(e.x,0)).r,texture(uWave,u+vec2(0,e.y)).r-texture(uWave,u-vec2(0,e.y)).r);}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
// 창살 사이로 든 햇빛: 비스듬히 누운 여섯 칸 창
float pane(vec2 p){
 float r=max(150.,min(uSize.x,uSize.y)*.25);vec2 d=(p-uBeam)/r;
 d=vec2(d.x*.94+d.y*.34,d.y*.97-d.x*.10);
 vec2 a=abs(d)-vec2(.98,1.22);float box=1.-smoothstep(-.07,.05,max(a.x,a.y));
 float bar=smoothstep(.022,.062,abs(d.x))*smoothstep(.022,.062,abs(abs(d.y)-.41));
 return uPower*box*bar;
}
// 커튼을 걷으면 가운데부터 햇빛이 번진다
float room(vec2 p){return smoothstep(-.07,.07,uLight*.66-.08-abs(p.x/uSize.x-.5));}
float sun(vec2 p){return max(pane(p),room(p));}
// 물이 바닥에 만드는 빛그물
float net(vec2 p){
 vec2 q=mod(p/430.*6.2832,6.2832)-250.,i=q;float c=1.;
 for(int n=0;n<4;n++){float t=2.3*(1.-3.5/float(n+1));i=q+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(q.x/(sin(i.x+t)/.005),q.y/(cos(i.y+t)/.005)));}
 c=1.17-pow(c/4.,1.4);return min(1.,pow(abs(c),8.));
}
`
export const VERT=`#version 300 es
uniform vec2 uSize;uniform vec4 uBox;uniform float uRot;out vec2 vP;out vec2 vL;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec2 l=q*(uBox.zw*.5+44.);float c=cos(uRot),s=sin(uRot);vL=l;vP=uBox.z<0.?(q*.5+.5)*uSize:uBox.xy+vec2(l.x*c-l.y*s,l.x*s+l.y*c);vec2 n=vP/uSize*2.-1.;gl_Position=vec4(n.x,-n.y,0,1);}`
// 맑은 물을 채운 쟁반: 그늘진 자리와 햇빛 든 자리의 색이 다르다
export const LIQUID=HEAD+`in vec2 vP;in vec2 vL;
void main(){
 vec2 g=slope(vP),p=vP+g*260.;
 float s=sun(p),n=net(p+g*300.);
 vec3 tray=mix(vec3(.70,.83,.85),vec3(.63,.79,.82),vP.y/uSize.y);
 vec3 c=mix(tray*(1.+n*.10),tray*vec3(1.27,1.09,1.05)+vec3(1.,.95,.86)*n*.26,s);
 c*=1.+g.x*1.6+g.y*2.2;
 c+=vec3(1.)*max(0.,g.y*1.1-g.x*.7)*.7;
 o=vec4(c,1);
}`
// 인화지: 빛을 받은 자리가 어두운 곳부터 떠오른다
export const PAPER=HEAD+`in vec2 vP;in vec2 vL;uniform vec4 uBox;uniform sampler2D uPhoto,uDev;uniform float uLift;
void main(){
 vec2 half_=uBox.zw*.5,g=slope(vP)*(1.-uLift*.6);
 vec2 l=vL+g*150.;
 vec2 q=abs(l)-half_+3.;float edge=length(max(q,0.))+min(max(q.x,q.y),0.)-3.;
 float shadow=(1.-smoothstep(-12.,34.,max(abs(vL.x-6.-8.*uLift)-half_.x,abs(vL.y-10.-14.*uLift)-half_.y)))*.17;
 float inside=1.-smoothstep(-.7,.7,edge);
 float m=uBox.z*.045;
 vec2 area=vec2(uBox.z-2.*m,uBox.w-m-m*2.4),uv=(l+half_-vec2(m,m))/area;
 vec2 f=smoothstep(vec2(-.002),vec2(.002),uv)*smoothstep(vec2(1.002),vec2(.998),uv);float pic=f.x*f.y;
 vec2 pr=vec2(textureSize(uPhoto,0));float pa=pr.x/pr.y,aa=area.x/area.y;vec2 cu=(uv-.5)*(pa>aa?vec2(aa/pa,1.):vec2(1.,pa/aa))+.5;
 vec3 photo=texture(uPhoto,cu).rgb;float dev=texture(uDev,uv).r,lum=dot(photo,vec3(.3,.59,.11));
 float grain=hash(floor(vL*1.4)+7.)-.5;
 float k=smoothstep(lum*.62,lum*.62+.38,dev*1.02+grain*.16*(1.-dev));
 vec3 paper=vec3(.975,.968,.95),blank=vec3(.955,.95,.935);
 // 막 떠오를 때는 옅은 갈색이었다가 제 색을 찾는다
 vec3 warm=mix(vec3(.42,.27,.17),paper,smoothstep(0.,.95,lum));
 vec3 c=mix(paper,mix(blank,mix(warm,photo,smoothstep(.35,.95,dev)),k),pic);
 float s=sun(vP),shine=max(0.,g.y*1.4-g.x*.8);
 c*=mix(SHADE,SUN,s)*(1.+(g.x+g.y)*1.8);
 c+=vec3(1.,.95,.8)*net(vP+g*300.)*s*.07+shine*.5;
 o=vec4(c*inside,inside+(1.-inside)*shadow);
}`
