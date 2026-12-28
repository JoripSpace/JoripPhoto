// 작은 격자에서 물결 높이를 계산한다. 한 번에 만 칸 안팎이라 부담이 거의 없다.
export function createWaves(w,h){
 const height=new Float32Array(w*h),speed=new Float32Array(w*h)
 let quiet=0
 return {
  w,h,height,
  poke(x,y,power,radius=.018){
   quiet=0;const cx=x*w,cy=y*h,r=Math.max(1.6,radius*w)
   for(let j=Math.max(1,Math.floor(cy-r*2));j<Math.min(h-1,cy+r*2);j++)for(let i=Math.max(1,Math.floor(cx-r*2));i<Math.min(w-1,cx+r*2);i++){const q=((i-cx)**2+(j-cy)**2)/(r*r);height[j*w+i]-=power*Math.exp(-q*1.6)*(radius>.1?.25:1)}
  },
  step(){
   if(quiet>30)return false
   let peak=0
   for(let n=0;n<2;n++){
    for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const k=j*w+i;speed[k]=(speed[k]+(height[k-1]+height[k+1]+height[k-w]+height[k+w]-4*height[k])*.24)*.982}
    for(let k=0;k<height.length;k++){height[k]=(height[k]+speed[k])*.997;const a=Math.abs(height[k]);if(a>peak)peak=a}
   }
   quiet=peak<.0012?quiet+1:0
   if(quiet>30)height.fill(0)
   return true
  },
 }
}
