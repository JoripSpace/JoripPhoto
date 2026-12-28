const HEAD=`#version 300 es
precision highp float;
uniform vec2 uSize;uniform vec2 uBeam;uniform float uPower,uLight,uTime;uniform sampler2D uWave;
out vec4 o;
vec2 slope(vec2 p){vec2 u=p/uSize,e=1.5/vec2(textureSize(uWave,0));return vec2(texture(uWave,u+vec2(e.x,0)).r-texture(uWave,u-vec2(e.x,0)).r,texture(uWave,u+vec2(0,e.y)).r-texture(uWave,u-vec2(0,e.y)).r);}
float lamp(vec2 p){vec2 d=(p-vec2(uSize.x*.7,-uSize.y*.12))/max(uSize.x,uSize.y);return .2+.95*exp(-dot(d,d)*3.4);}
float spot(vec2 p){float r=max(150.,min(uSize.x,uSize.y)*.25),d=length(p-uBeam)/r;return uPower*((1.-smoothstep(.35,1.12,d))*.95+.14*exp(-d*d*.5));}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
`
export const VERT=`#version 300 es
uniform vec2 uSize;uniform vec4 uBox;uniform float uRot;out vec2 vP;out vec2 vL;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec2 l=q*(uBox.zw*.5+44.);float c=cos(uRot),s=sin(uRot);vL=l;vP=uBox.z<0.?(q*.5+.5)*uSize:uBox.xy+vec2(l.x*c-l.y*s,l.x*s+l.y*c);vec2 n=vP/uSize*2.-1.;gl_Position=vec4(n.x,-n.y,0,1);}`
// 현상액: 붉은 전구와 손전등이 수면에 비친다
export const LIQUID=HEAD+`in vec2 vP;in vec2 vL;
void main(){
 vec2 g=slope(vP),p=vP+g*260.;
 float rib=smoothstep(.0,.09,abs(fract((p.x*.94+p.y*.34)/64.)-.5));
 vec3 steel=vec3(.73,.75,.74)*(.93+.07*rib);
 vec2 b=(vP+g*900.-vec2(uSize.x*.5,uSize.y*.16))/vec2(uSize.x*.2,uSize.y*.2);
 float bulb=exp(-dot(b,b)*2.2);
 vec3 red=vec3(1.,.075,.03)*(lamp(vP)*.15*(.75+.25*rib)+bulb*.2+max(0.,g.y*1.1-g.x*.7)*1.6);
 vec2 h=(vP+g*620.-uBeam)/46.;
 vec3 white=steel*spot(p)*.34+uPower*exp(-dot(h,h))*.5;
 vec3 lit=steel*(1.+g.x*2.4+g.y*3.);
 o=vec4(mix(red+white,lit,uLight),1);
}`
// 인화지: 빛을 받은 자리가 어두운 곳부터 떠오른다
export const PAPER=HEAD+`in vec2 vP;in vec2 vL;uniform vec4 uBox;uniform sampler2D uPhoto,uDev;uniform float uLift;
void main(){
 vec2 half_=uBox.zw*.5,g=slope(vP)*(1.-uLift*.6);
 vec2 l=vL+g*150.;
 vec2 q=abs(l)-half_+3.;float edge=length(max(q,0.))+min(max(q.x,q.y),0.)-3.;
 float shadow=(1.-smoothstep(-12.,34.,max(abs(vL.x-6.*uLift)-half_.x,abs(vL.y-10.-14.*uLift)-half_.y)))*.5;
 float inside=1.-smoothstep(-.7,.7,edge);
 float m=uBox.z*.045;
 vec2 area=vec2(uBox.z-2.*m,uBox.w-m-m*2.4),uv=(l+half_-vec2(m,m))/area;
 vec2 f=smoothstep(vec2(-.002),vec2(.002),uv)*smoothstep(vec2(1.002),vec2(.998),uv);float pic=f.x*f.y;
 vec2 pr=vec2(textureSize(uPhoto,0));float pa=pr.x/pr.y,aa=area.x/area.y;vec2 cu=(uv-.5)*(pa>aa?vec2(aa/pa,1.):vec2(1.,pa/aa))+.5;
 vec3 photo=texture(uPhoto,cu).rgb;float dev=texture(uDev,uv).r,lum=dot(photo,vec3(.3,.59,.11));
 float grain=hash(floor(vL*1.4)+7.)-.5;
 float k=smoothstep(lum*.62,lum*.62+.38,dev*1.02+grain*.16*(1.-dev));
 vec3 paper=vec3(.965,.955,.93);
 vec3 c=mix(paper,mix(paper,photo,k),pic);
 float shine=max(0.,g.y*1.4-g.x*.8);
 float caustic=1.+(g.x+g.y)*2.6;
 vec3 red=vec3(1.,.085,.04)*dot(c,vec3(.3,.59,.11))*lamp(vP)*.92*caustic+vec3(1.,.1,.05)*shine*1.3;
 vec3 white=c*spot(vP)*caustic+shine*spot(vP)*.6;
 vec3 lit=c*(1.+(g.x+g.y)*1.6)+shine*.5;
 vec3 col=mix(red+white,lit,uLight);
 o=vec4(col*inside,inside+(1.-inside)*shadow);
}`
