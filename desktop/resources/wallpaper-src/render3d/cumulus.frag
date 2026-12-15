// Cumulus: a cloud sea under one tower, lit by a low sun. Every pixel follows light through a 3D volume; units are kilometres.
#ifdef GOLDEN
const vec3 SUN = normalize(vec3(-.80,.15,.34));
#else
const vec3 SUN = normalize(vec3(-.88,.23,-.16));
#endif
const vec3 CAM = vec3(0.,3.05,0.);
const float FAR = 70.;
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
// the noise read with a smooth curve instead of straight lines between its points: close up, straight lines show as wrinkles
vec4 soft(vec3 p){
  p=p*256.-.5;vec3 i=floor(p),f=p-i,g=1.-f;
  vec3 w0=g*g*g/6.,w1=2./3.-.5*f*f*(2.-f),w2=2./3.-.5*g*g*(2.-g),w3=f*f*f/6.,a=w0+w1,b=w2+w3;
  vec3 l=(i-.5+w1/a)/256.,h=(i+1.5+w3/b)/256.;
  return mix(mix(mix(texture(N,vec3(h.xyz)),texture(N,vec3(l.x,h.yz)),a.x),mix(texture(N,vec3(h.x,l.y,h.z)),texture(N,vec3(l.xy,h.z)),a.x),a.y),
             mix(mix(texture(N,vec3(h.xy,l.z)),texture(N,vec3(l.x,h.y,l.z)),a.x),mix(texture(N,vec3(h.x,l.yz)),texture(N,l),a.x),a.y),a.z);
}
vec4 look(vec3 p,bool fine){return fine?soft(p):texture(N,p);}
float ball(vec3 p,vec3 c,float r){return length(p-c)-r;}
// the big shapes, placed by hand: one tower right of the middle, smaller heads around it
float shape(vec3 p,bool fine){
  vec4 n=look(vec3(p.xz*.045,.37),fine), m=look(vec3(p.xz*.13+.3,.71),fine);
  float top=.95+1.5*smoothstep(.25,.85,n.r)+.75*(m.g-.4);
  float d=(p.y-top)*.72;
  float t=ball(p,vec3(3.4,1.9,15.5),2.2);
  t=smin(t,ball(p,vec3(1.3,1.5,15.),1.5),.4);
  t=smin(t,ball(p,vec3(5.9,1.7,15.8),1.7),.4);
  t=smin(t,ball(p,vec3(3.3,3.9,15.8),1.7),.35);
  t=smin(t,ball(p,vec3(1.9,3.1,15.2),1.0),.3);
  t=smin(t,ball(p,vec3(5.2,3.6,16.),1.3),.3);
  t=smin(t,ball(p,vec3(4.2,5.5,16.),1.45),.3);
  t=smin(t,ball(p,vec3(2.8,5.0,15.8),1.0),.25);
  t=smin(t,ball(p,vec3(4.7,6.5,16.1),.95),.25);
  t=smin(t,ball(p,vec3(6.7,2.7,16.2),1.1),.3);
  t=smin(t,ball(p,vec3(-7.2,1.7,21.),1.8),.5);
  t=smin(t,ball(p,vec3(-5.6,2.2,21.6),1.25),.4);
  t=smin(t,ball(p,vec3(-8.6,2.5,21.8),1.1),.4);
  return smin(d,t,.7);
}
// billows on billows, as a real cumulus grows; lod drops the small ones where they can't be seen
float dist(vec3 p,float lod){
  float d=shape(p,false);
  if(d>1.1)return d-.75;
  bool fine=lod<1.&&d<.9;if(fine)d=shape(p,true);
  vec3 w=(look(p*.11,fine).rgb-.5)*.3;p+=w;
  d-=1.15*(look(p*.16,fine).g-.42);
  float k=smoothstep(.75,.1,d);d-=.62*k*(look(p*.41+.2,fine).g-.42);
  if(lod<2.)d-=.27*(texture(N,p*.97+.5).g-.42);
  if(lod<1.){d-=.12*(texture(N,p*2.3).g-.42);d-=.06*(texture(N,p*5.1).b-.42);d-=.028*(texture(N,p*11.7).b-.42);}
  return d;
}
float dens(float d){return smoothstep(.02,-.16,d);}
const float SIG=19.,SPREAD=.12; // SPREAD: light wanders this far between droplets, which softens the smallest bumps
float hg(float c,float g){float k=1.+g*g-2.*g*c;return (1.-g*g)/(4.*PI*k*sqrt(k));}
vec3 sky(vec3 r){
  float h=max(r.y,0.),c=max(dot(r,SUN),0.);
  vec3 k=mix(vec3(.40,.58,.82),vec3(.035,.135,.40),1.-exp(-h*4.6));
#ifdef GOLDEN
  k=mix(k,vec3(1.,.52,.30),exp(-h*7.)*.85);
#else
  k=mix(k,vec3(.98,.70,.52),exp(-h*11.)*.55);
#endif
  return k+vec3(1.,.78,.52)*(pow(c,6.)*.14+pow(c,60.)*.25);
}
vec3 sunlit(vec3 p,float c,float j){
  float tau=0.,s=.05,t=s*j;
  for(int i=0;i<11;i++){float d=dist(p+SUN*t,i<4?1.:2.);tau+=dens(d)*s*SIG;t+=s;s*=1.42;if(tau>40.)break;}
  float L=0.,a=1.,b=1.,g=1.;
  for(int i=0;i<5;i++){L+=a*exp(-tau*b)*mix(hg(c,.72*g),hg(c,-.22*g),.4);a*=.5;b*=.3;g*=.55;}
#ifdef GOLDEN
  return vec3(1.,.54,.25)*L*19.;
#else
  return vec3(1.,.74,.48)*L*15.;
#endif
}
vec3 trace(vec2 px){
  vec2 uv=(px-.5*R)/R.y;
  vec3 f=normalize(vec3(0.,.075,1.)),r=normalize(cross(vec3(0,1,0),f)),u=cross(f,r);
  vec3 rd=normalize(f*1.45+uv.x*r+uv.y*u);
  float c=dot(rd,SUN),T=1.,t=3.+rnd()*.06,far=0.,wt=0.;
  vec3 C=vec3(0.);
  for(int i=0;i<1400;i++){
    vec3 p=CAM+rd*t;
    if(t>FAR||T<.004||(p.y>8.6&&rd.y>0.))break;
    float d=dist(p,t>34.?2.:t>24.?1.:0.);
    if(d>.03){t+=max(d*.25,.006);continue;} // short steps: longer ones jump past the surface and leave wrinkles
    float st=.035+t*.0011,q=dens(d);
    if(q>.002){
      float a=1.-exp(-q*SIG*st);
      float dep=max(-shape(p,false),0.),up=clamp((p.y-.6)/3.6,0.,1.);
      vec3 amb=mix(vec3(.15,.22,.40),vec3(.23,.36,.64),up)*(.2+.8*exp(-max(-d,0.)*3.6))*mix(.55,1.,exp(-dep*1.1))*.92;
      amb+=vec3(.60,.36,.30)*.07*(1.-up);
      vec3 S=sunlit(p+(vec3(rnd(),rnd(),rnd())-.5)*SPREAD,c,rnd())*(1.-.55*exp(-q*st*SIG*5.))+amb;
      C+=T*a*S;far+=T*a*t;wt+=T*a;T*=1.-a;
    }
    t+=st*(.75+.5*rnd());
  }
  vec3 bg=sky(rd);
  if(wt>0.){float z=far/wt,fog=1.-exp(-pow(z/44.,1.5));C=mix(C,sky(normalize(vec3(rd.x,.015,rd.z)))*wt,fog);}
  return C+bg*T;
}
