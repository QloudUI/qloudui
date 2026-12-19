import { LIVE } from "../supabase/functions/_shared/library.ts";

/*
 * What moves in a library picture. Each picture says it in a few words, like "stars:.2 water:.57": stars above a fifth of the way down,
 * ripples below the waterline. They become one small shader that draws over the picture and leaves the rest of it clear, so a 4K
 * picture stays sharp under it. A GIF has 256 colours and weighs many times more.
 */
export type Fx = `fx:${string}`;
export const isFx = (k: string): k is Fx => k.startsWith("fx:");

/* petals: b is 0 for blossom pink, 1 for deep red. a, b: the one or two numbers after the name. uv: this pixel in the picture, 0,0 at the top left. c: the picture here. o: what is drawn over it. */
const PIECES: Record<string, { a: number; b: number; says: string; frag: string }> = {
  rain: { a: 1, b: 0, says: "rain falls", frag: `o=over(o,vec3(.82,.9,1.),min(.6,rain(2.6)*.7*a));` },
  snow: { a: 1, b: 0, says: "snow falls", frag: `
for(int i=0;i<5;i++){float fi=float(i);vec2 p=gl_FragCoord.xy/R.y;p.y+=T*(.035+fi*.022);p.x+=sin(T*.3+fi*1.7+p.y*3.)*.025+T*.006*(fi-2.);p*=30.-fi*5.2;
vec2 id=floor(p),f=fract(p)-.5;float h=h21(id+fi*13.);f-=(vec2(h21(id+3.7),h21(id+8.1))-.5)*.6;
o=over(o,vec3(.97,.98,1.),step(1.-.4*a,h)*smoothstep(.1+.05*fi*.4,.02,length(f))*(.45+.1*fi));}` },
  petals: { a: 1, b: 0, says: "petals drift by", frag: `
for(int i=0;i<3;i++){float fi=float(i);vec2 p=gl_FragCoord.xy/R.y;p.y+=T*(.04+fi*.022);p.x-=T*(.035+fi*.02)+sin(T*.7+p.y*5.+fi*2.)*.02;p*=15.-fi*4.;
vec2 id=floor(p),f=fract(p)-.5;float h=h21(id+fi*9.),g=T*(.5+h)+h*6.28;f-=(vec2(h21(id+2.3),h21(id+6.9))-.5)*.5;f=mat2(cos(g),-sin(g),sin(g),cos(g))*f;f.x+=f.y*f.y*2.5;f.y*=2.1+.9*sin(T*1.1+h21(id+5.5)*6.28);
o=over(o,mix(mix(vec3(.99,.86,.9),vec3(.94,.62,.72),h21(id+1.1)),vec3(.74,.13,.14)*(.6+.5*h21(id+1.1)),b),step(1.-.2*a,h)*smoothstep(.15,.11,length(f)+f.x*.25)*.88);}` },
  fireflies: { a: .35, b: 0, says: "fireflies glow", frag: `
for(int i=0;i<3;i++){float fi=float(i);vec2 p=uv*vec2(IR.x/IR.y,1.)*(5.+fi*2.5)+fi*3.3;vec2 id=floor(p),f=fract(p)-.5;float h=h21(id+fi*5.);
f-=vec2(sin(T*(.3+h*.4)+h*30.),cos(T*(.25+h*.3)+h*50.))*.28;float d=length(f),l=pow(.5+.5*sin(T*(.7+h)+h*40.),2.);
o.rgb+=vec3(.86,1.,.45)*step(.6,h)*smoothstep(a,a+.1,uv.y)*l*(exp(-d*30.)*.9+exp(-d*9.)*.16);}` },
  embers: { a: .5, b: 0, says: "sparks rise", frag: `
for(int i=0;i<3;i++){float fi=float(i);vec2 p=uv*vec2(IR.x/IR.y,1.);p.y+=T*(.03+fi*.02);p.x+=sin(T*.5+p.y*7.+fi)*.02;p*=13.+fi*6.;
vec2 id=floor(p),f=fract(p)-.5;float h=h21(id+fi*17.);f-=(vec2(h21(id+4.1),h21(id+7.7))-.5)*.7;
o.rgb+=vec3(1.,.55,.2)*step(.9,h)*(exp(-length(f)*26.)+exp(-length(f)*9.)*.18)*smoothstep(.02,.9,uv.y)*smoothstep(.45,.1,abs(uv.x-a))*(.6+.4*sin(T*5.+h*50.));}` },
  dust: { a: 1, b: 0, says: "dust floats in the light", frag: `
for(int i=0;i<3;i++){float fi=float(i);vec2 p=uv*vec2(IR.x/IR.y,1.)*(12.+fi*8.)+vec2(T*(.06+fi*.03),-T*(.04+fi*.02))+vec2(sin(T*.3+fi),cos(T*.25+fi*2.))*.4;
vec2 id=floor(p),f=fract(p)-.5;float h=h21(id+fi*11.);f-=(vec2(h21(id+5.),h21(id+9.))-.5)*.7;
o.rgb+=(c*.6+vec3(.4,.36,.3))*step(.82,h)*smoothstep(.08,0.,length(f))*(.5+.5*sin(T*1.3+h*30.))*smoothstep(.75,.35,lum)*.5*a;}` },
  stars: { a: .5, b: 0, says: "stars twinkle", frag: `{
float sky=smoothstep(a+.04,a-.04,uv.y)*smoothstep(.5,.25,lum);vec2 p=uv*vec2(IR.x/IR.y,1.)*52.;vec2 id=floor(p);float h=h21(id);vec2 f=fract(p)-.5-(vec2(h21(id+3.),h21(id+7.))-.5)*.6;
o.rgb+=vec3(.9,.95,1.)*step(.965,h)*(smoothstep(.09,0.,length(f))+exp(-length(f)*11.)*.25)*pow(.5+.5*sin(T*(.8+h*2.)+h*400.),2.)*sky;
o.rgb+=vec3(1.,.98,.95)*meteor(uv,IR.x/IR.y,19.)*sky*.8;}` },
  mist: { a: .6, b: .25, says: "mist drifts", frag: `{
float m=fbm(vec2(uv.x*2.6-T*.06,uv.y*5.+T*.014))*.6+fbm(vec2(uv.x*4.1+T*.035+4.,uv.y*8.))*.4;
o=over(o,mix(c*.5+lum*.2+.28,c*.84,smoothstep(.5,.8,lum)),smoothstep(.38,.66,m)*smoothstep(max(b,.001),0.,abs(uv.y-a))*.65);}` },
  aurora: { a: 1, b: 0, says: "the northern lights move", frag: `{
float w=smoothstep(.03,.2,c.g-max(c.r,c.b)*.8);float n=fbm(vec2(uv.x*7.+T*.07,uv.y*1.4-T*.03)),n3=fbm(vec2(uv.x*3.-T*.045,uv.y*2.+3.));
vec3 s=texture2D(I,uv+vec2((n-.5)*.05,(n3-.5)*.035)).rgb;o=over(o,s*(.55+.95*n),w);}` },
  water: { a: .6, b: 1, says: "the water ripples", frag: `{
float m=smoothstep(a,a+.03,uv.y)*(b<1.?smoothstep(b+.01,b-.01,uv.x):1.),k=(uv.y-a)/(1.01-a);
float r=n2(vec2(uv.x*(26.-k*12.)+T*.25,uv.y*(150.-k*80.)-T*1.1)),r2=n2(vec2(uv.x*(40.-k*20.)-T*.3,uv.y*(90.-k*40.)+T*.8));
vec3 s=texture2D(I,uv+vec2((r-.5)*(.004+k*.011),(r2-.5)*(.003+k*.007))).rgb;o=over(o,s*(1.+(r+r2-1.)*.22),m);}` },
  spin: { a: .5, b: .5, says: "the light turns", frag: `{
vec2 d=(uv-vec2(a,b))*vec2(IR.x/IR.y,1.);float r=length(d)+.001,g=atan(d.y,d.x)+T*.16-log(r)*1.6;
float n=fbm(vec2(cos(g),sin(g))*3.2+r*5.),w=smoothstep(.08,.5,lum);o=over(o,c*vec3(.95,.62,.38),w*smoothstep(.58,.34,n)*.5);o.rgb+=c*w*smoothstep(.46,.74,n)*(1.1-lum*.6);}` },
  flow: { a: 1, b: 0, says: "the shapes flow slowly", frag: `{
vec2 w=vec2(fbm(uv*2.1+vec2(T*.035,0.)),fbm(uv*2.1+vec2(7.,-T*.03)))-.5;vec3 s=texture2D(I,uv+w*.03*a).rgb;
o=over(o,s*(1.+(fbm(vec2(uv.x*1.6-T*.06,uv.y*2.))-.5)*.5),1.);}` },
  glow: { a: 1, b: 0, says: "the lights breathe", frag: `
o.rgb+=c*smoothstep(.55,.95,mx)*smoothstep(.2,.6,(mx-mn)/(mx+.001))*(.5+.5*sin(T*(1.+n2(uv*5.)*.8)+n2(uv*7.)*6.3))*.38*a;` },
};

/** These redraw the picture itself, so they go first (flow is all of it): anything drawn before them would be covered. */
const UNDER = [PIECES.spin, PIECES.water, PIECES.aurora, PIECES.flow];
const parts = (live: string) => (LIVE.test(live) ? live.split(" ") : []).map((x) => { const [name, a, b] = x.split(":"), p = PIECES[name]; return { p, a: a ? +a : p.a, b: b ? +b : p.b }; });

/** The scene for what a library picture says about itself, or null when it stays still. */
export const fxOf = (live: string | undefined): Fx | null => (live && LIVE.test(live) ? `fx:${live}` : null);

const said = new Map<Fx, { tex: true; over: true; frag: string }>();
export function fxScene(k: Fx) {
  const had = said.get(k);
  if (had) return had;
  const made = { tex: true as const, over: true as const, frag: `
vec4 over(vec4 o,vec3 c,float a){return vec4(c*a+o.rgb*(1.-a),a+o.a*(1.-a));}
void main(){vec2 uv=gl_FragCoord.xy/R;uv.y=1.-uv.y;float ra=R.x/R.y,ia=IR.x/IR.y;uv=(uv-.5)*(ra>ia?vec2(1.,ia/ra):vec2(ra/ia,1.))+.5;
vec3 c=texture2D(I,uv).rgb;float lum=dot(c,vec3(.299,.587,.114)),mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));vec4 o=vec4(0.);
${parts(k.slice(3)).sort((x, y) => UNDER.indexOf(y.p) - UNDER.indexOf(x.p)).map(({ p, a, b }) => `{float a=${a.toFixed(3)},b=${b.toFixed(3)};${p.frag}}`).join("\n")}
gl_FragColor=clamp(o,0.,1.);}` };
  said.set(k, made);
  return made;
}
/** In words, for the Motion switch: "Stars twinkle and the water ripples." */
export const fxWords = (k: Fx) => { const s = parts(k.slice(3)).map(({ p }) => p.says), t = s.length > 1 ? `${s.slice(0, -1).join(", ")} and ${s[s.length - 1]}` : s[0] ?? ""; return `${t[0]?.toUpperCase() ?? ""}${t.slice(1)}.`; };

/* Which of your pictures move: kept beside them by their content, as the theme file only names the picture. */
const KEY = "qloudui.live-pictures";
let raw: string | null = null, kept: Record<string, string> = {};
const read = () => {
  try {
    const now = localStorage.getItem(KEY);
    if (now !== raw) { raw = now; const x: unknown = JSON.parse(now ?? "{}"); kept = x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, string>) : {}; }
  } catch { kept = {}; }
  return kept;
};
export const liveOf = (sha256: string): Fx | null => { const v = read()[sha256]; return typeof v === "string" ? fxOf(v) : null; };
export function keepLive(sha256: string, live: string) {
  if (!fxOf(live) || read()[sha256] === live) return;
  const all = Object.entries({ ...read(), [sha256]: live }).slice(-200);
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(all))); } catch { /* blocked storage: the picture stays still */ }
}
