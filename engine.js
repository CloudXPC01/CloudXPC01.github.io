/* Stack: every set is 142 flat slices drawn one above the other. This file holds the list of work, the renderer, the clips, the words, the viewer and the scroll.
   site/page.js says where each set stands and how one kind of work becomes the next. */
window.STACK = (() => {
const { W: VW, D: VD, H: VH, PLANE, G, slots } = SETS, $ = (s, e = document) => e.querySelector(s), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, mail = c => 'mailto:invincibleshadow1923@gmail.com?subject=' + encodeURIComponent({ video: 'Editing work', games: 'Your games', '3d': 'Your 3D work', design: 'Your design work' }[c] || 'VFX internship');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const E = { io: t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2, out: t => 1 - (1 - t) ** 3, in: t => t * t * t, sine: t => .5 - Math.cos(Math.PI * t) / 2 };

/* ---------- the work ---------- */
/* the words for every project: facts from the live site, said short. more = what a visitor should know about help, AI or borrowed footage */
const HELP = 'The film clips belong to their owners.', KU = 'KCEIL, Karnavati University', UIDC = 'Class assignment, UID, 2026.', SAID = {
  'p-tk-title': { sum: 'The film’s title, standing in the courtyard like cut paper. I rotoscoped the kid so the title sits behind him.' },
  'p-tk-screen': { sum: 'The cinema was playing a recent film. I cleaned the screen and put a 1917 Chaplin silent on it, for a kid watching from outside.' },
  'p-tk-booth': { sum: 'The booth glass reflected a recent film and the dust was real. I painted both out, then added Chaplin and CG dust.' },
  'p-tk-note': { sum: 'A real one would never land on cue. This one is CG, animated in Maya.' },
  'p-traffic-light': { sum: 'A performer trapped behind the lens of a traffic signal. The lamp plate was made with Gemini.', role: 'Keying, compositing', tools: ['After Effects'], where: UIDC, desc: 'My main assignment for the VFX &amp; Compositing module. The lamp plate was made with Gemini. The performer was filmed on green screen, and I composited them behind the lens in After Effects.' },
  'p-spells': { sum: 'I cut her out and gave her a castle. The castle is AI-generated.', role: 'Roto, effects, compositing, colour', where: UIDC },
  'p-banana': { sum: 'Neither was the plushie. I filmed two hands, a piece of paper and an empty counter.', role: 'Filming, tracking, compositing', where: UIDC, more: 'Banana by Arkify 3D, plushie by minorin_, both on Sketchfab.', desc: 'A banana and a plush character are added to the counter while the live-action handoff plays out. Banana model by Arkify 3D, plushie model by minorin_, both on Sketchfab.' },
  'p-camera-track': { lines: ['The barrels', 'are CG'], sum: 'I tracked a handheld camera in 3D and stood two barrels on the paving, bottom left. They hold still while the camera moves.', where: UIDC },
  'p-explosion': { sum: 'Fire, smoke and a shockwave behind a walking figure. The clip was generated with Gemini. The effects are stock elements that I composited.', role: 'Effects compositing', tools: ['After Effects'], where: UIDC },
  'p-aircraft-palm': { sum: 'I filmed an open hand with tracking markers on it, then set a glowing aircraft hovering over the palm.', where: UIDC },
  'p-torch': { sum: 'The green-screen phone is stock footage. I lit it, replaced the screen and swept a torch across it.', where: UIDC },
  'p-market': { sum: 'A fan piece. The market was made with Gemini, and I composited the actor and BB-8 into it.', tools: ['After Effects'], where: UIDC, more: 'Star Wars belongs to its owners.', desc: '<p>A fan piece. The background was made with Gemini. The actor was filmed against a plain wall, and BB-8 comes from a free green-screen clip. I put them together in After Effects. Star Wars belongs to its owners.</p>' },
  'p-nightdrive': { sum: 'You drive a dark road and your headlights are your only weapon. Every flash scares off ghosts and drains the battery.', role: 'Game design', where: 'Semester 5 jury project, UID, 2026. Code assisted by AI.' },
  'p-xpc-lab': { sum: 'You freelance for ridiculous clients from your real desk, with bare hands and a ghost sidekick named XPC.', role: 'Game design', tools: ['Immersive Web SDK', 'three.js'], where: 'My entry for Meta VR Start 2026. Built with Claude Code as my pair programmer.' },
  'p-lockbeat': { sum: 'You pick locks on the beat. Every mistake costs a lockpick.', where: 'Made by a team of six at UID, 2026.' },
  'p-blinkit': { sum: 'A prisoner’s last wish is a New Zealand apple. Blinkit delivers it.', where: 'Student project by a team of six at UID, 2026. Not an official Blinkit ad.' },
  'p-calma': { sum: 'Four reels for a wellness brand, cut around characters and captions.', where: 'CALMÀ, 2026.' },
  'p-niren': { sum: 'It opens on the films you know, then shows you who wrote them.', where: 'Karnavati University, 2025. ' + HELP },
  'p-eyes': { sum: 'My own short film. A young man’s everyday things start to feel alive, and they are watching.', where: 'Made in Bhopal over a summer break with two friends, 2025. Runs 7:50.' },
  'p-cocoa': { sum: 'One talking head, kept moving with animated stats, cutaways and captions timed to each word.', where: 'Client work, 2026. This is a preview of the 92-second reel.' },
  'p-jogi': { sum: 'A promo for the actor’s campus session, built on one line: “Because even the smallest roles matter.”', where: KU + ', 2025. ' + HELP },
  'p-dekh': { sum: 'A promo for the folk rock band Meghdhanush playing live on campus.', where: KU + ', 2025. ' + HELP },
  'p-shahid': { sum: 'An intro film for singer Shahid Mallya’s session on campus.', where: KU + ', 2025. ' + HELP },
  'p-teasers': { sum: 'A vertical teaser for a masterclass with the makers of Dakla.', where: KU + ', 2026.' },
  'p-ggj-reels': { sum: 'Each reel had one job. The first announces the jam, the second asks “Are you prepared?”', where: 'Global Game Jam at UID, 2026. Made with Stuti Padhiyar and Nivritti Shri.' },
  'p-chaturbhuj': { sum: 'A slow, moody reveal of an investigation wall, for the Chaturbhuj fest.', role: 'Editing', where: 'I edited it, 2025. The idea and the shoot were someone else’s.' },
  'p-health': { sum: 'A long talking-head video with a 3D opening and captions.', where: 'Client work, 2026. This is a preview.' },
  'p-sound': { sum: 'Someone misses a bus and gets caught in the rain, told only in sound. Plus sound for two silent clips.', where: 'Sound Design module, UID, 2026. The picture in the clips is not mine.' },
  'p-ducks': { sum: 'Rubber ducks afloat on a phone full of water. I modelled the iPhone and built the shot around it.' },
  'p-headphones': { sum: 'A practice commercial, all macro moves and rack focus.', where: 'Not a commission. The headphone model is not mine.' },
  'p-balls': { sum: 'Swinging balls and a ring, in a loop.' },
  'p-stills': { sum: 'Two renders about light: a sunlit room and a cup of coffee.' },
  'p-props': { sum: 'Two props modelled in Maya. Look closer to see the clay and the wireframe.', where: 'Intro to 3D, UID, 2026.' },
  'p-rig': { sum: 'A full human rig with IK and FK controls. The walkthrough runs at six times speed.', where: 'Intro to 3D, UID, 2026.' },
  'p-fundamentals': { sum: 'A ball with some weight to it, then walk cycles.', where: 'Intro to 3D, UID, 2026.' },
  'p-freshers': { sum: 'Posters for the artists at the university’s Freshers event.', where: 'Student Governing Council, Karnavati University, 2025.' },
  'p-ggj': { sum: 'A badge volunteers would want to keep after the 48 hours, and yellow cards you could spot across campus.', role: 'Badge and card design', where: 'Designed with Thanvi, Maahi, Sukhada Sonawane and Arpan Dasgupta, 2026. The Pokémon are fan art.' },
  'p-wayfinding': { sum: 'We walked the whole campus and tested each arrow from a participant’s point of view.', where: 'Designed with Tarika Mathur, Anushka Saraf and Sukhada Sonawane, 2026.' },
  'p-kceil': { sum: 'A different idea for each member. One is stamped like an approval form.', where: KU + ', 2025.' } }, KEEP = ['p-spells', 'p-banana', 'p-tk-note'];
/* the footage a shot started from, shown next to the finished one */
const RAW = new URL('media/view/', document.currentScript.src).href, raw = (f, caption) => ({ kind: 'video', url: RAW + f, caption, ar: 1.778 }), BEFORE = {
  'p-traffic-light': m => [...m, raw('p-traffic-light-take.mp4', 'The green-screen take'), raw('p-traffic-light-plate.mp4', 'The lamp plate, made with Gemini')],
  'p-spells': m => [m[0], raw('p-spells-plate.mp4', 'Castle: the original plate'), ...m.slice(1)],
  'p-market': m => [{ ...m[0], caption: 'Composite' }, raw('p-market-plate.mp4', 'Original plate. It is flipped in the comp.')],
  'p-camera-track': m => m.map(q => ({ ...q, url: q.url + '#t=3.6' })) };
/* a few notes, said plainer */
const PLAIN = { 'p-shahid': [['After Effects, mixing rhythm, energy and emotion with motion graphics.', 'After Effects, with motion graphics.']],
  'p-ggj-reels': [['turned excitement into a challenge. Each opens on a strong visual hook, with bold motion and fast pacing to stop the scroll.', 'was the challenge. Both move fast.']],
  'p-ggj': [['48 hours, balancing playfulness with clarity and working both in print and on a lanyard.', '48 hours. It had to work in print and on a lanyard.'], ['so yellow dominates for visibility and recall. The four variations, Strength, Teamwork, Creativity and Speed, reflect what a game jam needs.', 'so they are mostly yellow and easy to spot. The four are Strength, Teamwork, Creativity and Speed, because a game jam needs all of them.']],
  'p-wayfinding': [['Routes were mapped around where people enter, the quickest paths to landmarks, and the decision points where clarity matters most. Directional signs use bold contrast, large arrows and minimal text.', 'We mapped routes around where people enter, the quickest ways to landmarks and the spots where you have to choose a path. The directional signs have strong contrast, large arrows and few words.']] };
/* the editing reel opens the Editing tape */
WORK.splice(WORK.findIndex(w => w.cat === 'video'), 0, { id: 'p-reel', cat: 'video', title: 'Editing reel', lines: ['Editing reel'], sum: 'One minute of cuts from ads, a short film, reels and event promos.', role: 'Editing', tools: ['Premiere Pro', 'After Effects'], where: 'I also take paid editing work.', shape: 'wide', links: [], desc: '',
  screens: [{ src: 'media/p-reel.mp4', still: false, ar: 1.778, x: .5, y: .5 }], media: [{ kind: 'video', url: 'https://res.cloudinary.com/fszu09p2/video/upload/v1793741642/rimpzyixl19c7by1ymjw.mp4', caption: 'One minute', ar: 1.778 }] });
for (const w of WORK) { Object.assign(w, SAID[w.id]); if (BEFORE[w.id]) w.media = BEFORE[w.id](w.media); for (const [a, b] of PLAIN[w.id] || []) w.desc = w.desc.replace(a, b); if (w.id.startsWith('p-tk-')) { w.where = 'Time Khoti, a ZEBU live-action short film. I was the VFX lead, with Shria and Samadrita.'; w.media.sort((a, b) => (b.caption === 'Breakdown') - (a.caption === 'Breakdown')); } }
const CATS = [['vfx', 'VFX'], ['games', 'Games'], ['video', 'Editing'], ['3d', '3D'], ['design', 'Design'], ['about', 'About']].map(([id, name], i) => ({ id, name, i }));
/* sky top, sky bottom, cloud, text, light on the set, stars */
const INK = '#10123a', SKY = {
  day: ['#4fa3ff', '#c9ecff', '#ffffff', INK, [1, 1, 1], 0], night: ['#1a1550', '#8a4fc0', '#4a3a93', '#ffffff', [.72, .7, 1.02], 1], mint: ['#7fdcc4', '#f2fbd6', '#ffffff', INK, [1.02, 1, .97], 0], dusk: ['#ff9466', '#ffe3a8', '#ffc9a3', INK, [1.05, .94, .9], 0],
  about: ['#79b8ff', '#ffeedd', '#ffffff', INK, [1.02, 1, 1], 0], games: ['#ffc933', '#fff2bd', '#fff9e3', INK, [1.02, .99, .95], 0], video: ['#62d3e4', '#eafaf0', '#ffffff', INK, [1, 1, 1], 0], '3d': ['#aab7ca', '#eef1f5', '#ffffff', INK, [1, 1, 1.02], 0], design: ['#ff9fba', '#fff0ea', '#ffffff', INK, [1.02, .98, .97], 0] };
const PLACE = { 'p-tk-title': 'pavement', 'p-tk-screen': 'pavement', 'p-tk-booth': 'pavement', 'p-tk-note': 'pavement', 'p-traffic-light': 'street', 'p-explosion': 'street', 'p-camera-track': 'street', 'p-spells': 'castle', 'p-banana': 'counter', 'p-aircraft-palm': 'desk', 'p-torch': 'desk', 'p-market': 'pavement' };
const BASE = { games: 'level', video: 'timeline', '3d': 'grid', design: 'mat', about: 'desk' }, AIR_OF = { pavement: 'dusk', street: 'day', castle: 'night', counter: 'mint', desk: 'about', level: 'games', timeline: 'video', grid: '3d', mat: 'design' };
/* a prop never stands in front of what the shot is about */
const SOME = { 'p-kceil': 2 }, AT = { 'p-traffic-light': [202, 62] }, LEFT = new Set(), START = { 'p-tk-title': 1.6, 'p-camera-track': 1.1 }; for (const w of WORK) if (START[w.id]) w.screens[0].start = START[w.id];
const specOf = s => { const base = PLACE[s.id] || BASE[s.cat], n = Math.min(s.screens.length, s.shape === 'tall' ? SOME[s.id] || 3 : 1); return { base, slots: slots(s.screens[0].ar, n), prop: s.id, at: AT[s.id] || (LEFT.has(s.id) ? [VW - 187, 67] : undefined) }; };
const step = s => { const spec = specOf(s); return { ...s, spec, tilt: s.tilt || -.13, key: [spec.base, spec.prop].join(), sky: s.sky || AIR_OF[spec.base], slots: spec.slots }; };
for (const c of CATS) WORK.filter(w => w.cat === c.id).forEach((w, i) => { if (i % 2) { w.tilt = .15; if (w.shape === 'wide' && !AT[w.id]) LEFT.add(w.id); } });
const work = CATS.flatMap(c => WORK.filter(w => w.cat === c.id)).map(step), first = work[0];
const steps = [{ ...first, id: 'hello', hello: true, title: 'All work', sky: 'dusk', lines: ['Shreyansh', 'Raghuwanshi'] }, ...work, step({ id: 'about', cat: 'about', title: 'About', lines: ['Hi, I’m', 'Shreyansh'], shape: 'wide', screens: [{ src: '../kit/portrait.webp', still: true, ar: 4 / 3, x: .5, y: .35 }], media: [] })];
for (const c of CATS) { c.steps = steps.map((s, i) => i).filter(i => steps[i].cat === c.id && !steps[i].hello); c.first = c.steps[0]; c.n = c.steps.length; }
const catOf = i => CATS.find(c => c.id === steps[i].cat);

const film = $('.film'); let STEP = .45;

/* ---------- WebGL ---------- */
const cv = $('#cv'), stage = $('#stage'), words = $('#words'), gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (gl) { gl.clearColor(1, .58, .4, 1); gl.clear(gl.COLOR_BUFFER_BIT); } /* the page's own orange, not black, until the sky is drawn */
/* if the graphics card drops the page, come straight back to the same project; if that keeps happening, or there is no 3D at all, show the same work as a plain list */
const drops = () => (sessionStorage.drops || '').split(',').filter(t => t && Date.now() - t < 6e4);
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cv.style.visibility = 'hidden'; sessionStorage.drops = [...drops(), Date.now()]; setTimeout(() => location.reload(), 600); });
function plain() { root.classList.add('flat'); $('.film').innerHTML = `<h1>Shreyansh Raghuwanshi</h1><p>VFX and compositing. Animation student at UID, India. Open to remote VFX internships from January 2027.</p>` + CATS.slice(0, 5).map(c => `<section><h2>${c.name}</h2><ul>${WORK.filter(w => w.cat === c.id).map(w => { const m = w.media[0] || w.links?.[0]; return `<li>${m ? `<a href="${m.url}">${w.title}</a>` : `<b>${w.title}</b>`}<span>${w.role || ''}</span></li>`; }).join('')}</ul></section>`).join(''); throw Error('no WebGL2, plain list shown'); }
if (!gl || drops().length > 2) { if (!gl && drops().length && drops().length < 3) { sessionStorage.drops = [...drops(), Date.now()]; setTimeout(() => location.reload(), 1500); throw Error('waiting for the graphics card'); } plain(); }
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), EL = 25 * Math.PI / 180, SQ = Math.sin(EL), SP = Math.cos(EL), NP = 64, TOP = VH + 62;
function tex(f, target = gl.TEXTURE_2D) { const t = gl.createTexture(); gl.bindTexture(target, t); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(target, k, gl.CLAMP_TO_EDGE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(target, k, f); return t; }
function prog(vs, fs) {
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
  return { p, use() { gl.useProgram(p); return u; } };
}
const NOISE = `float rnd(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z*7.1+p.x); } float bay(vec2 p){ ivec2 q=ivec2(p)&3; int v[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(v[q.x+q.y*4])+.5)/16.; }
float val(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(rnd(vec3(i,1)),rnd(vec3(i+vec2(1,0),1)),f.x),mix(rnd(vec3(i+vec2(0,1),1)),rnd(vec3(i+vec2(1,1),1)),f.x),f.y); }
uniform float front,dir; float edge(float z,float r){ return dir>.5?front-z-r*46.:dir<-.5?front-(${VH}.-z)-r*46.:front-r*190.; }`;
const FULL = `out vec2 px; uniform vec2 res; void main(){ vec2 q=vec2(gl_VertexID%2,gl_VertexID/2)*2.; px=q*res; gl_Position=vec4(q*vec2(2,-2)+vec2(-1,1),0,1); }`;
const AIR = prog(FULL, NOISE + `in vec2 px; out vec4 o; uniform float time,par,star,star0,mixr; uniform vec2 res,eye; uniform vec3 a,b,cl,a0,b0,cl0;
vec3 sky(vec2 p,vec2 n,vec3 A,vec3 B,vec3 C,float st){ float g=clamp(p.y/n.y*1.15-.1+(bay(p)-.5)*.13,0.,1.); g=floor(g*6.+.5)/6.; vec3 c=mix(A,B,g); if(st>.5){ float r=rnd(vec3(p,3)); if(r>.9975&&p.y<n.y*.5) c=mix(c,vec3(1,.95,.8),step(.3,fract(r*999.+time*.4))); }
 for(int i=0;i<2;i++){ float f=float(i); vec2 q=vec2(p.x+time*(3.+f*4.)+par*(8.+f*16.)+f*77.,p.y); float cell=floor(q.x/(92.-f*18.)); vec2 l=vec2(mod(q.x,92.-f*18.)-(46.-f*9.),q.y-n.y*(n.x<n.y?.1+.3*rnd(vec3(cell,f,9)):.72+.2*rnd(vec3(cell,f,9)))); if(rnd(vec3(cell,f,4))>.35){ float h=1e3; for(int k=0;k<5;k++){ float t=float(k)-2.; float r=3.+7.*rnd(vec3(cell,t,f+20.))*(1.-abs(t)*.16); h=min(h,length(l-vec2(t*7.,-r*.45))-r); } if(h<0.&&l.y<1.){ float s=l.y>-3.+bay(p)*2.?.0:1.; c=mix(mix(c,C,.6),C,s); } } }
 return c; }
void main(){ vec2 p=floor(px),n=res; float d=length((p-eye)*vec2(1,1.2))+val(p/9.)*46.+bay(p)*18.; o=vec4(d<mixr?sky(p,n,a,b,cl,star):sky(p,n,a0,b0,cl0,star0),1); }`);
const PUT = `uniform vec4 sl[${VH}]; uniform vec2 res,org; uniform float sq,k,slant; vec2 put(vec2 d,vec4 s){ float C=cos(s.x),S=sin(s.x); return org+vec2((slant>.5?d.x:d.x*C-d.y*S)+s.y,(d.x*S+d.y*C)*sq+s.z-s.w)*k; }`;
const SLICE = prog(PUT + `out vec2 c; flat out float z; void main(){ int i=gl_InstanceID; z=float(i); vec2 q=vec2(gl_VertexID%2,gl_VertexID/2); c=q*vec2(${VW},${VD}); gl_Position=vec4(put(c-vec2(${VW / 2},${VD / 2}),sl[i])/res*vec2(2,-2)+vec2(-1,1),0,1); }`,
NOISE + `in vec2 c; flat in float z; uniform sampler2DArray va,vb; uniform vec3 pa[${NP}],pb[${NP}]; uniform vec2 has,ptr,res; uniform float turn,half_,phase,bite,haze,gone; uniform vec3 tint,spark,air; out vec4 o;
ivec2 cell(bool nu,ivec3 q){ return nu?(has.y>.5?ivec2(texelFetch(vb,q,0).rg*255.+.5):ivec2(0)):(has.x>.5?ivec2(texelFetch(va,q,0).rg*255.+.5):ivec2(0)); }
void main(){ ivec2 t=ivec2(floor(c)); if(t.x<0||t.y<0||t.x>=${VW}||t.y>=${VD}) discard; if(half_>0.?t.y<${PLANE}:t.y>=${PLANE}) discard; float r=rnd(vec3(floor(vec2(t)/2.),floor(z/2.))); float b=edge(z,r); bool nu=b>=0.; ivec3 q3=ivec3(t,int(z)); ivec2 v=cell(nu,q3); if(v.y==0) discard; int code=v.y; vec2 s=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y); if(bay(s)<gone) discard;
 float bd=length(s-ptr)-bite*(.7+.6*r); if(bite>1.&&bd<0.) discard; vec3 col;
 if(code>=251){ float on=code==254?1.:(code==251?step(phase,1.):code==252?step(1.,phase)*step(phase,1.4):step(1.4,phase)); vec3 L=code==254?vec3(1,.84,.43):code==251?vec3(1,.27,.24):code==252?vec3(1,.75,.2):vec3(.27,.94,.59); col=L*mix(.34,1.12,on); }
 else { int q=code/4-1; vec3 n=vec3(q%3-1,(q/3)%3-1,q/9-1); float C=cos(turn),S=sin(turn); n=vec3(n.x*C-n.y*S,n.x*S+n.y*C,n.z); if(dot(n,n)>0.) n=normalize(n); bool top=z>=${VH - 1}.||cell(nu,q3+ivec3(0,0,1)).y==0; float l=dot(n,normalize(vec3(-.5,.5,.62)))*.5+.5; l=n.z>.4||top&&dot(n,n)==0.?max(l,.8):l*.92; if((code&1)==1) l=min(l,.5)-.12; l+=(bay(s)-.5)*.07;
  vec3 k3=nu?pb[v.x&${NP - 1}]:pa[v.x&${NP - 1}]; col=(l<.3?k3*vec3(.44,.38,.62):l<.52?k3*vec3(.66,.6,.8):l<.74?k3*vec3(.87,.84,.93):l<.93?k3:min(k3*1.1+vec3(.05,.045,.02),1.))*tint; }
 if(b<7.&&b>-3.&&has.y>.5&&cell(true,q3)!=cell(false,q3)) col=mix(spark,vec3(1),step(abs(b-1.),1.6)); else if(bite>1.&&bd<1.6) col=spark; o=vec4(mix(col,air,haze),1); }`);
const LAY = prog(FULL, `in vec2 px; out vec4 o; uniform sampler2D t; uniform vec2 res; uniform vec3 ink; void main(){ ivec2 p=ivec2(floor(px)); p.y=int(res.y)-1-p.y; vec4 c=texelFetch(t,p,0); if(c.a>.5){ o=vec4(c.rgb,1); return; } float n=0.; for(int i=0;i<4;i++){ ivec2 q=p+ivec2(i==0?1:i==1?-1:0,i==2?1:i==3?-1:0); if(q.x>=0&&q.y>=0&&q.x<int(res.x)&&q.y<int(res.y)) n+=texelFetch(t,q,0).a; } if(n<.5) discard; o=vec4(ink,1); }`);
const FILM = prog(PUT + `uniform vec4 box; out vec2 uv; flat out float row; void main(){ int i=int(box.z)+gl_InstanceID; row=float(gl_InstanceID); vec2 q=vec2(gl_VertexID%2,gl_VertexID/2); float n=box.w-box.z+1.; uv=vec2(q.x,1.-(row+1.-q.y)/n); vec4 s=sl[i]; vec2 p=put(vec2(mix(box.x,box.y,q.x)-${VW / 2}.,${PLANE - VD / 2}.),s); p.y+=(q.y-.5)*(sl[i+1].w-s.w+.26)*k; gl_Position=vec4(p/res*vec2(2,-2)+vec2(-1,1),0,1); }`,
NOISE + `in vec2 uv; flat in float row; uniform sampler2D pic; uniform vec4 cr,strip,area; uniform float plate_,keep,haze,gone; uniform vec3 spark,air; out vec4 o; void main(){ vec2 c=floor(uv*vec2(area.y-area.x,area.w-area.z)/2.); if(bay(floor(uv*vec2(area.y-area.x,area.w-area.z)))<gone) discard; float r=rnd(vec3(c,7)); float b=edge(area.z+row,r); if(keep>0.?b<0.:b>=0.) discard; float d=length(c-strip.xy)+val(c/4.)*20.+r*5.; bool pl=d<strip.z&&d>strip.w; float e=min(abs(d-strip.z)+(strip.z<=0.?99.:0.),abs(d-strip.w)+(strip.w<=0.?99.:0.)); vec2 w=cr.xy+uv*cr.zw; if(plate_>.5) w.y=clamp(w.y,.002,.998)*.5+(pl?.5:0.); vec3 col=texture(pic,w).rgb; if(plate_>.5&&e<1.1||abs(b)<3.) col=r>.5?spark:vec3(1); o=vec4(mix(col,air,haze),1); }`);
const BOT = prog(`in vec4 a; in vec3 b; uniform vec2 res; out vec3 col; void main(){ vec2 q=vec2(gl_VertexID%2,gl_VertexID/2); col=b; vec2 p=floor(a.xy)+q*a.z; gl_Position=a.w<.5?vec4(9):vec4(p/res*vec2(2,-2)+vec2(-1,1),0,1); }`, `in vec3 col; out vec4 o; void main(){ o=vec4(col,1); }`);
const empty = gl.createVertexArray(), bots = gl.createVertexArray(), bb = gl.createBuffer(), NB = 640, bd = new Float32Array(NB * 7); gl.bindVertexArray(bots); gl.bindBuffer(gl.ARRAY_BUFFER, bb); gl.bufferData(gl.ARRAY_BUFFER, bd, gl.DYNAMIC_DRAW); for (const [n, s, o] of [['a', 4, 0], ['b', 3, 16]]) { const i = gl.getAttribLocation(BOT.p, n); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 28, o); gl.vertexAttribDivisor(i, 1); }
let nb = 0; const dot = (x, y, s, r, g, b) => { if (nb >= NB) return; bd.set([x, y, s, 1, r, g, b], nb++ * 7); };
function flush() { if (!nb) return; const q = BOT.use(); gl.bindVertexArray(bots); gl.bindBuffer(gl.ARRAY_BUFFER, bb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, bd.subarray(0, nb * 7)); gl.uniform2f(q.res, view.W / view.u, view.H / view.u); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nb); nb = 0; }
const rgb = (l, c) => gl.uniform3f(l, c[0], c[1], c[2]);

/* ---------- the sets, carved off the page's own thread ---------- */
const sets = new Map(), home = new URL('models.js', document.currentScript.src), carvers = Array.from({ length: (navigator.hardwareConcurrency || 4) > 4 ? 2 : 1 }, () => new Worker(home)); let queue = [];
function carve() { for (const w of carvers) while (!w.job && queue.length) { const s = queue.shift(); if (sets.has(s.key) || carvers.some(q => q.job === s.key)) continue; w.job = s.key; w.postMessage({ key: s.key, spec: s.spec }); } }
for (const w of carvers) w.onmessage = ({ data: m }) => { const t = tex(gl.NEAREST, gl.TEXTURE_2D_ARRAY); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RG8, VW, VD, VH, 0, gl.RG, gl.UNSIGNED_BYTE, m.data); const pal = new Float32Array(NP * 3); m.pal.slice(0, NP).forEach((c, i) => pal.set(c.map(v => v / 255), i * 3)); sets.set(m.key, { t, pal, col: m.pal, pts: m.pts, has: new Map(m.pts.map(p => [p[0] + VW * p[1] + VW * VD * p[2], p[3]])), used: performance.now() }); w.job = null; carve(); };
/* what is needed soon, most urgent first; whatever has not been used for longest makes room */
function need(list) { queue = list.filter((s, i) => s && !sets.has(s.key) && list.findIndex(q => q && q.key === s.key) === i); carve(); const keep = new Set(list.filter(Boolean).map(s => s.key)); for (const i of insts) for (const s of [i.a, i.b, i.next]) if (s) keep.add(s.key); if (sets.size > 15) for (const [k, s] of [...sets].sort((a, b) => a[1].used - b[1].used)) { if (sets.size <= 15) break; if (!keep.has(k)) { gl.deleteTexture(s.t); sets.delete(k); } } }

/* ---------- the clips ---------- */
const clips = new Map(), here = new URL('.', document.currentScript.src);
/* Chrome's hardware H.264 decoder can crash some Intel graphics drivers and take the page with it. VP8 is decoded in software, so the loops in the scene use it; the mp4 is the spare. */
const APPLE = /Apple/.test(navigator.vendor) /* Safari is at its best with mp4 */, VP8 = !APPLE && document.createElement('video').canPlayType('video/webm; codecs="vp8"') !== '', loop = src => VP8 && /^media\/[^/]+\.mp4$/.test(src) ? src.replace('media/', 'media/loops/').replace('.mp4', '.webm') : src;
function clip(scr) {
  let c = clips.get(scr.src); if (c) { c.used = performance.now(); return c; } c = { ok: false, fresh: false, at: 0, scr, used: performance.now(), born: performance.now() }; clips.set(scr.src, c); const low = window.TINY && TINY[scr.src]; if (low) { const m = new Image(); m.onload = () => { if (!c.ok) c.low = m; }; m.src = 'data:image/webp;base64,' + low; } const url = new URL(scr.src, here).href;
  if (scr.still) { c.el = new Image(); c.el.onload = () => { c.ar = c.el.naturalWidth / c.el.naturalHeight; c.fresh = c.ready = true; }; c.el.src = url; }
  else { const v = c.el = c.v = document.createElement('video'); v.muted = v.playsInline = v.loop = true; v.preload = 'auto'; v.addEventListener('loadeddata', () => { c.fresh = true; if (scr.start) v.currentTime = scr.start; }, { once: true }); v.addEventListener('seeked', () => { c.fresh = true; }); if (v.requestVideoFrameCallback) { const f = (n, m) => { c.fresh = true; c.t = m.mediaTime; v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); } else c.old = true; v.addEventListener('error', () => { if (v.src && v.src !== url && c.v) { v.src = url; c.ask = false; v.load(); } }); const go = () => { if (clips.get(scr.src) !== c) return; c.born = performance.now(); v.src = new URL(loop(scr.src), here).href; v.load(); }; up1 ? go() : waiting.push(go); }
  if (clips.size > 11) { const [k, o] = [...clips].sort((a, b) => a[1].used - b[1].used)[0]; if (o !== c) { if (o.v) { o.v.pause(); o.v.removeAttribute('src'); o.v.load(); } if (o.tex) gl.deleteTexture(o.tex); clips.delete(k); } }
  return c;
}
/* An iPhone loads nothing until a clip is asked to play. If it says no (Low Power Mode does), the next tap asks again. */
function wake(c) { if (c.ask || !c.v.src) return; c.ask = 'asked'; const p = c.v.play(); if (p) p.then(() => { c.ask = false; if (calm) c.v.pause(); }, e => { c.ask = e.name === 'AbortError' ? false : 'no'; }); else c.ask = false; }
for (const n of ['touchend', 'click']) addEventListener(n, () => { for (const [, c] of clips) if (c.ask === 'no' && c.want) { c.ask = false; wake(c); } }, true);
function upload(c) { if (c.low && !c.ok && !(c.v ? c.v.readyState > 1 : c.ready)) { if (!c.tex) { c.tex = tex(gl.NEAREST); c.dim = true; gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c.low); c.ar = c.ar || c.low.naturalWidth / c.low.naturalHeight; } return; } const ok = c.v ? c.v.readyState > 1 && !c.v.seeking && (!APPLE || c.t != null || c.old && c.v.currentTime > 0) /* Safari can say it is ready before it has a picture */ : c.ready; if (!ok || !(c.fresh || c.old || !c.ok)) return; c.fresh = false; if (c.dim) { gl.deleteTexture(c.tex); c.tex = null; c.dim = false; c.low = null; if (c.v) c.ar = undefined; } if (!c.tex) c.tex = tex(gl.LINEAR); gl.bindTexture(gl.TEXTURE_2D, c.tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c.el); c.ok = true; }
const crop = (s, ar, b) => { const w = b / ar; return w > 1 ? [0, (1 - 1 / w) * (s.y ?? .5), 1, 1 / w] : [(1 - w) * (s.x ?? .5), 0, w, 1]; };

/* ---------- a set standing somewhere ---------- */
const insts = [];
function Inst() { const o = { a: null, b: null, next: null, t: 1, dir: 1, cx: 0, cy: 0, k: 1, haze: 0, depth: 0, base: 0, show: true, live: true, turn: -.13, tv: 0, hist: [], push: new Float32Array(VH), pv: new Float32Array(VH), burst: 0, bv: 0, jolt: 0, jv: 0, sl: new Float32Array(VH * 4), strip: { r: 0, b: 0, x: 42, y: 26 } }; insts.push(o); return o; }
/* ask a set to become another project. dir: 1 from the ground up, -1 from the top down */
function become(o, s, dir = 1) { if ((o.next || o.b) === s) return; o.next = s; o.nd = dir; for (const q of s.screens) clip(q); }
function move(o, dt) {
  if (o.next && (o.t >= 1 || !o.b)) { const same = o.b && o.b.key === o.next.key && o.b.screens === o.next.screens; if (same) { o.b = o.next; o.next = null; } else if (sets.has(o.next.key)) { o.a = o.b; o.b = o.next; o.next = null; o.t = 0; o.dir = calm ? 0 : o.nd; o.strip.r = o.strip.b = 0; } }
  if (o.t < 1) o.t = Math.min(1, o.t + dt / (calm ? .45 : o.a ? .95 : 1.25) * (o.next ? 2.2 : 1));
}
function slices(o, dt, now, main) {
  if (o.on) { const j = (VH - 1) * 4, m = o.on.sl; for (let z = 0; z < VH; z++) o.sl.set([mix(o.spin || 0, m[j], o.grip), m[j + 1] * o.grip, m[j + 2] * o.grip, z * (o.slant ? 1 : SP) /* it stays put while the set comes apart: there is no room above it */], z * 4); return; }
  const P = hand, u = view.u, sw = o.t < 1 ? Math.sin(Math.PI * E.sine(o.t)) : 0, mx = main ? P.amt * (P.x / view.W - (view.cx * view.u / view.W)) : 0;
  const base = o.b ? o.b.tilt || -.13 : -.13, aim = calm ? base + (main ? view.spin : 0) + (main || view.away ? twist.now : 0) : base + (main ? Math.sin(now * .5) * .05 - mx * .5 + (view.scroll - .5) * -.22 + view.spin : 0) + (main || view.away ? twist.now : 0) + sw * (o.a ? .42 : .9) * (o.dir < 0 ? -1 : 1);
  o.tv += ((aim - o.turn) * 30 - o.tv * 9) * dt; o.turn += o.tv * dt; if (calm) o.turn = aim; o.hist.unshift(o.turn); o.hist.length = Math.min(o.hist.length, 24);
  const on = (main || view.away) && strip.on; o.bv += (((on ? 1 : 0) - o.burst) * 60 - o.bv * 10) * dt; o.burst += o.bv * dt; if (calm) o.burst = on ? 1 : 0; o.jv += (-o.jolt * 260 - o.jv * 13) * dt; o.jolt += o.jv * dt;
  const py = P.y / u, near = main && !calm ? P.amt * (Math.abs(P.x / u - o.cx) < 135 ? 1 : 0) : 0, all = o.base; for (let z = 0; z < VH; z++) {
    const q = Math.min(o.hist.length - 1, z / VH * 14), i = q | 0, a = o.hist[i] + ((o.hist[i + 1] ?? o.hist[i]) - o.hist[i]) * (q - i); let push = 0;
    if (near || o.push[z] || o.pv[z]) { const y0 = o.cy - z * SP, g = Math.exp(-(((y0 - py) / 9) ** 2)) * near * clamp(P.vx / u / 260, -1, 1) * 26; o.pv[z] += ((g - o.push[z]) * 120 - o.pv[z] * 9) * dt; o.push[z] += o.pv[z] * dt; if (Math.abs(o.push[z]) + Math.abs(o.pv[z]) < .002 && !near) o.push[z] = o.pv[z] = 0; push = o.push[z]; }
    const fly = o.burst * (o.room == null ? (z > 137 ? 19 : z > 27 ? 13 : z > 17 ? 5 : z > 8 ? -4 : -13) : (z > 137 ? 32 : z > 27 ? 24 : z > 17 ? 15 : z > 8 ? 7 : 0) * o.room), j = z * 4; o.sl[j] = all + a + o.burst * (o.room ?? 1) * (z > 17 ? 0 : z > 8 ? -.2 : .34); o.sl[j + 1] = push + clamp(o.bv * .3, -1, 1) * Math.sin(z * .55) * 3; o.sl[j + 2] = -o.jolt * z / VH; o.sl[j + 3] = z * SP + fly;
  }
  const t = o.strip; if (on) t.r = calm ? 150 : Math.min(150, t.r + dt * 150); else if (t.r) { t.b += dt * 150; if (calm || t.b > t.r + 6) t.r = t.b = 0; }
}
let buf, fbo = gl.createFramebuffer();
function draw(o, now, main) {
  const { u, dpr, aw, ah } = view; if (!o.b || o.gone >= 1 || o.k < .03 || o.cx + 130 * o.k < 0 || o.cx - 130 * o.k > aw || o.cy - 150 * o.k > ah || o.cy + 40 * o.k < 0) return; const A = o.a && o.t < 1 ? sets.get(o.a.key) : null, B = sets.get(o.b.key); if (!B) return; B.used = performance.now(); if (A) A.used = B.used;
  const front = o.t < 1 ? E.io(o.t) * TOP : 1e3, ox = Math.floor(o.cx), oy = Math.floor(o.cy), fx = Math.round((o.cx - ox) * u * dpr), fy = Math.round((o.cy - oy) * u * dpr), face = o.base + o.turn, back = Math.cos(face) < 0, air = view.air, K = SKY[o.b.sky] || SKY[sky.b], tint = o.a && o.t < 1 ? SKY[o.a.sky][4].map((v, i) => mix(v, K[4][i], E.io(o.t))) : K[4];
  const seat = () => gl.viewport(fx, Math.round(cv.height - ah * u * dpr) - fy, Math.round(aw * u * dpr), Math.round(ah * u * dpr)), common = q => { gl.uniform4fv(q.sl, o.sl); gl.uniform2f(q.res, aw, ah); gl.uniform2f(q.org, ox, oy); gl.uniform1f(q.sq, SQ); gl.uniform1f(q.k, o.k); gl.uniform1f(q.slant, o.slant ? 1 : 0); gl.uniform1f(q.front, front); gl.uniform1f(q.dir, o.dir); gl.uniform1f(q.haze, o.haze); gl.uniform1f(q.gone, o.gone || 0); rgb(q.air, air); rgb(q.spark, SPARK); };
  const pass = half => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, aw, ah); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); let q = SLICE.use(); gl.bindVertexArray(empty); common(q); gl.uniform1f(q.turn, face); gl.uniform1f(q.half_, half); gl.uniform1f(q.phase, now * .45 % 2.6); gl.uniform3f(q.tint, ...tint); gl.uniform2f(q.has, A ? 1 : 0, 1); gl.uniform3fv(q.pb, B.pal); gl.uniform3fv(q.pa, (A || B).pal); gl.uniform2f(q.ptr, hand.x / u, hand.y / u); gl.uniform1f(q.bite, main && half > 0 && !calm && !strip.on ? hand.amt * 7 : 0);
    gl.uniform1i(q.va, 0); gl.uniform1i(q.vb, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, B.t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, (A || B).t); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, VH);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); q = LAY.use(); gl.uniform1i(q.t, 0); rgb(q.ink, INKF.map((v, i) => mix(v, air[i], o.haze))); gl.bindTexture(gl.TEXTURE_2D, buf); gl.uniform2f(q.res, aw, ah); seat(); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const film = (s, keep) => s.slots.forEach((r, i) => { const S = s.screens[i], c = clip(S); upload(c); if (!c.ok && !c.dim) return; const q = FILM.use(); gl.bindVertexArray(empty); common(q); gl.uniform4f(q.box, ...r); gl.uniform4f(q.area, ...r); gl.uniform1f(q.keep, keep); gl.uniform4f(q.cr, ...crop(S, c.ar || S.ar, (r[1] - r[0]) / ((r[3] - r[2]) * SP))); gl.uniform4f(q.strip, o.strip.x, o.strip.y, keep > 0 ? o.strip.r : 0, keep > 0 ? o.strip.b : 0); gl.uniform1f(q.plate_, S.plate ? 1 : 0); gl.uniform1i(q.pic, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, c.tex); seat(); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, r[3] - r[2] + 1); });
  pass(back ? 1 : -1); if (!back) { if (A) film(o.a, -1); film(o.b, 1); } pass(back ? -1 : 1);
  if (o.t < 1 && !calm) { loose(o, B, A, front, now, 1); if (A) loose(o, A, B, front, now, -1); gl.viewport(0, 0, cv.width, cv.height); flush(); }
}
/* the loose ones: cells only the new set has fly in, cells only the old set had fly off */
function loose(o, S, other, front, now, way) {
  const n = S.pts.length, max = other ? 300 : 520; let used = 0; for (let i = 0; i < n && used < max; i++) { const p = S.pts[(i * 7919) % n]; if (other && other.has.get(p[0] + VW * p[1] + VW * VD * p[2]) === p[3]) continue; used++; const z = o.dir < 0 ? VH - p[2] : p[2]; let t = (front - z + (way > 0 ? 30 : -10)) / 62; if (way < 0) t = 1 - t; if (t <= .02 || t >= 1) continue;
    const j = p[2] * 4, a = o.sl[j], C = Math.cos(a), Z = Math.sin(a), dx = p[0] - VW / 2, dy = p[1] - VD / 2, X = o.cx + (dx * C - dy * Z) * o.k, Y = o.cy + ((dx * Z + dy * C) * SQ - o.sl[j + 3]) * o.k, w = (1 - t) ** 2, an = i * 2.4 + now * (1 + (i % 5) * .3), r = (60 + (i * 37 % 90)) * o.k, h = i % 4 === 0, q = S.col[p[3]] || [255, 255, 255];
    dot(X + Math.cos(an) * r * w, Y - w * 70 * o.k + Math.sin(an) * r * .5 * w, 1 + (i % 3 === 0), h ? 1 : q[0] / 255, h ? .42 : q[1] / 255, h ? .17 : q[2] / 255); }
}
const SPARK = hex('#ff6a2b'), INKF = hex(INK);
/* where a point of a set is on the page, in css pixels */
const at = (o, x, y, z) => { const j = clamp(Math.round(z), 0, VH - 1) * 4, C = Math.cos(o.sl[j]), S = Math.sin(o.sl[j]), dx = x - VW / 2, dy = y - VD / 2; return [(o.cx + (dx * C - dy * S + o.sl[j + 1]) * o.k) * view.u, (o.cy + ((dx * S + dy * C) * SQ - o.sl[j + 3] - (z - j / 4) * SP) * o.k) * view.u]; };
const screenBox = (o, i = 0) => { const r = o.b.slots[i], p = [[r[0], r[2]], [r[1], r[2]], [r[0], r[3]], [r[1], r[3]]].map(([x, z]) => at(o, x, PLANE, z)), X = p.map(q => q[0]), Y = p.map(q => q[1]); return { x: Math.min(...X), y: Math.min(...Y), w: Math.max(...X) - Math.min(...X), h: Math.max(...Y) - Math.min(...Y) }; };

/* ---------- sizes, sky ---------- */
const view = { W: 0, H: 0, u: 4, scroll: .5, spin: 0, air: [1, 1, 1], still: false }; let page, sky = { a: 'dusk', b: 'dusk', t: 1 };
function lay() {
  const r = cv.getBoundingClientRect(), W = view.W = r.width, H = view.H = r.height, dpr = view.dpr = Math.min(3, devicePixelRatio || 1), small = view.small = W <= 820 && (H >= 520 || W < 560), band = view.band = $('#switch').offsetHeight; root.classList.toggle('small', small); STEP = matchMedia('(pointer:coarse)').matches ? .7 : .45; film.style.height = `calc(100vh + ${(steps.length - 1) * STEP * 100}vh)`; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const low = view.low = !small && H < 520, head = low ? 30 : 44, u = view.u = Math.max(1, Math.floor(Math.min((small ? W : W * (low ? .56 : W < 1300 ? .7 : .665)) / 238, (small ? H * .47 : H - head - band) / 157) * dpr)) / dpr; view.aw = Math.ceil(W / u) + 1; view.ah = Math.ceil(H / u) + 1; root.classList.toggle('low', low); root.style.setProperty('--u', Math.max(low ? 2 : 3, u) + 'px'); root.style.setProperty('--band', band + 'px');
  const Hb = (H - band) / u, room = Hb - 60 / u - 166; view.cx = (small ? .5 : low ? .715 : W < 1300 ? .652 : .663) * W / u; view.cy = small ? 52 / u + 142 * SP + 2 + (page && page.head || 0) : Hb - VD * SQ * .5 - (room > 0 ? room * .42 : Math.min(0, Hb - head / u - 166)); root.style.setProperty('--floor', (view.cy + 22) * u + 'px');
  if (buf) gl.deleteTexture(buf); buf = tex(gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, view.aw, view.ah, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, buf, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); page && page.lay && page.lay();
}
function setSky(k) { if (sky.b === k) return; if (sky.t > .5) sky.a = sky.b; sky.b = k; sky.t = 0; root.style.setProperty('--fg', SKY[k][3]); root.classList.toggle('dark', SKY[k][3] !== INK); }
function air(dt, now) {
  const { W, H, u } = view; sky.t = Math.min(1, sky.t + dt / (calm ? .3 : 1)); const A = SKY[sky.a], B = SKY[sky.b], q = AIR.use(), e = E.io(sky.t); gl.viewport(0, 0, cv.width, cv.height); gl.bindVertexArray(empty); gl.uniform2f(q.res, W / u, H / u); gl.uniform2f(q.eye, view.cx, view.cy - 60); gl.uniform1f(q.time, calm ? 0 : now % 900); gl.uniform1f(q.par, view.par || 0); gl.uniform1f(q.mixr, sky.t >= 1 ? 1e5 : e * (Math.hypot(W, H) / u * 1.1 + 70)); gl.uniform1f(q.star, B[5]); gl.uniform1f(q.star0, A[5]);
  for (const [l, h] of [[q.a, B[0]], [q.b, B[1]], [q.cl, B[2]], [q.a0, A[0]], [q.b0, A[1]], [q.cl0, A[2]]]) rgb(l, hex(h)); gl.drawArrays(gl.TRIANGLES, 0, 3); const mid = K => { const a = hex(K[0]), b = hex(K[1]); return a.map((v, i) => mix(v, b[i], .55)); }, a = mid(A), b = mid(B); view.air = a.map((v, i) => mix(v, b[i], e));
}

/* ---------- words ---------- */
const OUT_ = 'target="_blank" rel="noopener"'; let big = null, wt = 0; const esc = s => String(s).replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;');
function lean(n) { if (!big || big.lean === n) return; big.lean = n; const { c, face, dark } = big, g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); for (let k = 5; k > 0; k--) g.drawImage(dark, 6 + Math.round(k * n / 2), 1 + k); for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(dark, 6 + x, 1 + y); g.drawImage(face, 6, 1); }
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const OPEN = 'VFX and compositing.</b> Animation student at UID, India. Open to remote VFX internships from January 2027.', ADDR = 'invincibleshadow1923@gmail.com';
function body(s) {
  if (s.hello) return `<p><b>${OPEN}</p><p class="tools">Pick an island, or scroll to walk through everything.<span class="kb"> Hold Shift to pull them apart.</span></p>`;
  if (s.id === 'about') return `<p>I study animation at UID. I’m free for a remote VFX internship from January 2027, and for paid editing work. I use After Effects, Mocha and Maya.</p><p class="mail">${ADDR} <button type="button" class="copy">Copy</button></p>`;
  const t = (s.tools || []).filter(t => !(s.role || '').includes(t)), where = s.where || [s.client, (s.date || '').slice(0, 4)].filter(Boolean).join(', ');
  return `<p>${KEEP.includes(s.id) ? `<b>${esc(s.title)}.</b> ` : ''}${s.sum}</p>${s.role ? `<p><b>${s.role}</b>${t.length ? ` <span class="with">in ${list(t.map(esc))}</span>` : ''}</p>` : ''}${where ? `<p class="tools">${where}${/[.!?]$/.test(where) ? '' : '.'}</p>` : ''}${s.more ? `<p class="tools">${s.more}</p>` : ''}`;
}
const pix = (t, k, col = INK) => { const c = LETTERS.draw([t], () => col); c.style.cssText = `width:${c.width * k}px;height:${c.height * k}px`; c.setAttribute('aria-hidden', 'true'); return c; };
function press(b) { const t = b.dataset.t, k = view.u >= 5 && !view.small ? 3 : 2; b.setAttribute('aria-label', b.getAttribute('aria-label') || t); b.append(pix(t, k)); }
function say(i) {
  const s = steps[i], tag = s.hello ? 'h1' : 'h2', plate = s.screens.some(q => q.plate), tiny = view.small || view.low, held = view.keep || words.contains(document.activeElement); view.keep = false; root.classList.toggle('hello', !!s.hello); words.classList.remove('out', 'in');
  const acts = s.hello ? `<div class="go"><button type="button" class="btn" data-i="1" data-t="Start with VFX"></button></div>` : s.id === 'about' ? `<div class="go"><a class="btn" href="${mail()}" data-t="Email me"></a><a ${OUT_} href="https://www.linkedin.com/in/shreyansh-raghuwanshi23/">LinkedIn</a><a ${OUT_} href="https://www.behance.net/invincishadow">Behance</a></div>`
    : `<div class="go">${s.media.length ? `<button type="button" class="btn watch" data-t="${s.id.startsWith('p-tk-') && !tiny ? 'Watch the breakdown' : s.media.some(m => m.kind === 'video') ? 'Watch' : tiny ? 'Look' : 'Look closer'}" aria-label="${'Open ' + esc(s.title)}"></button>` : ''}${plate ? `<button type="button" class="btn two hold" data-t="${tiny ? 'Hold: before' : 'Hold to take it apart'}"></button>` : ''}${(s.links || []).slice(0, 1).map(l => `<a ${OUT_} href="${l.url}">${esc(l.label)}</a>`).join('')}</div>`;
  words.innerHTML = `<${tag} class="sr">${esc(s.lines.join(' '))}</${tag}><canvas class="big" aria-hidden="true"></canvas><div class="say">${body(s)}</div>${acts}`; words.querySelectorAll('.btn').forEach(press); words.querySelectorAll('.go .btn').forEach((b, n) => { const k = b.classList.contains('hold') ? 'Shift' : n ? '' : 'Enter'; if (k) b.insertAdjacentHTML('beforeend', `<span class="kb" aria-hidden="true">${k}</span>`); }); /* the key that does the same, under the button's words */
  const face = LETTERS.draw(s.lines, y => y < 3 ? '#ffffff' : y > 7 ? '#ffd98a' : '#fff4d6'), w = face.width, h = face.height, c = $('.big', words), room = view.small ? words.clientWidth : view.W * (view.low ? .4 : s.hello ? .365 : view.W < 1300 ? .31 : .345), T = Math.max(1, Math.floor(Math.min(room / (w + 1), view.small ? view.H * (s.lines.length > 2 ? .175 : view.H > 740 ? .15 : .13) / h : view.u * (s.hello ? 2 : 1.75)) * view.dpr)) / view.dpr;
  c.width = w + 16; c.height = h + 7; c.style.width = c.width * T + 'px'; c.style.height = c.height * T + 'px'; c.style.marginLeft = -6 * T + 'px'; big = { c, T, hi: view.low ? Math.floor(Math.min(room / (w + 1), view.u * 2.7) * view.dpr) / view.dpr : T, lean: null, dark: LETTERS.draw(s.lines, () => INK), face }; lean(0); fit(); page.words && page.words(); void words.offsetWidth; words.classList.add('in'); if (held) $('.btn', words)?.focus({ preventScroll: true });
}
/* on a short window the headline gives way first, then the size of the text, and only then the last line */
function fit() {
  words.classList.remove('tight', 'tighter', 'tightest'); const floor = view.H - view.band + 1, over = () => words.scrollHeight > words.clientHeight + 1 || words.offsetTop + words.offsetHeight > floor; const size = t => { const { c } = big; c.style.width = c.width * t + 'px'; c.style.height = c.height * t + 'px'; c.style.marginLeft = -6 * t + 'px'; };
  for (let t = big.hi; t > big.T + .01; t -= 1 / view.dpr) { size(t); if (!over()) return; } if (big.hi > big.T) size(big.now ?? big.T); /* a phone on its side: the name is as large as the words leave room for */
  const shrink = k => { for (let t = (big.now ?? big.T) - 1 / view.dpr; over() && t >= big.T * k; t -= 1 / view.dpr) size(big.now = t); }; if (!over()) return; words.classList.add('tight'); shrink(.74); if (over()) words.classList.add('tighter'); shrink(.52); if (over()) words.classList.add('tightest');
}
function talk(i, wait) { clearTimeout(wt); if (big) words.classList.add('out'); wt = setTimeout(() => say(i), calm || !big ? 0 : Math.max(220, wait || 0)); }

/* ---------- hands ---------- */
const hand = { x: -999, y: -999, px: 0, py: 0, vx: 0, want: 0, amt: 0, drag: 0, down: false }, strip = { on: false }, twist = { a: 0, d: 0, now: 0 }; let tap = 0, pr = null;
const pos = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, soft = e => e.target.closest('a,button,#switch,dialog,.view');
const canHold = () => !steps[cur]?.hello && steps[cur]?.screens.some(q => q.plate);
function hold(on, any) { if (on && !any && !canHold()) return; if (on && !strip.on) for (const o of insts) if (!o.strip.r || o.strip.b) { o.strip.r = 1; o.strip.b = 0; } strip.on = on; $('.hold', words)?.classList.toggle('down', on); }
const up = () => { clearTimeout(tap); if (pr) page.drop && page.drop(pr.moved); pr = null; hand.down = false; if (strip.on) hold(false); };
stage.addEventListener('pointermove', e => { const [x, y] = pos(e); if (pr) { const d = x - pr.x; pr.x = x; if (Math.hypot(x - pr.x0, y - pr.y0) > 12) { clearTimeout(tap); pr.moved = true; } if (pr.moved && !strip.on) page.drag ? page.drag(d) : (view.spin = clamp(view.spin + d / view.u * .012, -1.1, 1.1)); } else if (soft(e)) { hand.want = 0; return; } hand.x = x; hand.y = y; hand.want = 1; });
stage.addEventListener('pointerleave', () => { hand.want = 0; });
stage.addEventListener('pointerdown', e => { if (e.button) return; if (e.target.closest('.hold')) { if (e.pointerType !== 'touch') return hold(true); tap = setTimeout(() => hold(true), 110); return; } /* a finger may only be on its way past */ if (soft(e) || view.open) return; const [x, y] = pos(e); hand.x = x; hand.y = y; hand.want = 1; hand.down = true; pr = { x, x0: x, y0: y, moved: false }; tap = setTimeout(() => hold(true), 220); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { up(); if (e.pointerType !== 'mouse') hand.want = 0; });
stage.addEventListener('contextmenu', e => { if (!e.target.closest('a')) e.preventDefault(); });
words.addEventListener('keydown', e => { if (e.target.closest('.hold') && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) hold(true); } }); words.addEventListener('keyup', () => hold(false)); words.addEventListener('focusout', () => { if (strip.on) hold(false); });
words.addEventListener('click', e => { if (e.target.closest('.watch')) openView(); const c = e.target.closest('.copy'); if (c) navigator.clipboard?.writeText(ADDR).then(() => { c.textContent = 'Copied'; }, () => {}); });

/* ---------- the viewer: grows out of the screen it was playing on ---------- */
const box = $('#view'); let vi = 0, vs = null, from = null, opened = 0, finish = null;
const fitBox = ar => { const W = innerWidth, H = innerHeight; if (view.low) { const R = W - 170, w = Math.min(R - 12, (H - 20) * ar), h = w / ar; return { x: 12 + (R - 12 - w) / 2, y: (H - h) / 2, w, h }; } const pad = view.small ? 0 : 56, h0 = H - (view.small ? 184 + $('.cap', box).offsetHeight : 172), w = Math.min(W - pad * 2, h0 * ar), h = w / ar; return { x: (W - w) / 2, y: (view.small ? 64 : 60) + (h0 - h) / 2, w, h }; };
function frameTo(el, b) { el.style.left = b.x + 'px'; el.style.top = b.y + 'px'; el.style.width = b.w + 'px'; el.style.height = b.h + 'px'; }
/* what the set is showing right now, so the frame is never empty while the full piece loads */
function still(ar) { const S = vs.screens[0], c = clips.get(S.src), e = c && c.ok && c.el; if (!e) return ''; try { const w0 = e.videoWidth || e.naturalWidth, h0 = (e.videoHeight || e.naturalHeight) / (S.plate ? 2 : 1), k = document.createElement('canvas'), w = Math.min(w0, h0 * ar), h = w / ar; k.width = 720; k.height = Math.round(720 / ar); k.getContext('2d').drawImage(e, (w0 - w) / 2, (h0 - h) / 2, w, h, 0, 0, k.width, k.height); return `url(${k.toDataURL('image/jpeg', .86)})`; } catch { return ''; } }
function put(i, grow, d = 1) {
  vi = (i + vs.media.length) % vs.media.length; const m = vs.media[vi], f = $('.frame', box); $('.cap', box).innerHTML = `<b>${esc(vs.title)}</b> ${m.caption && m.caption !== vs.title ? esc(m.caption) : ''}`; const b = fitBox(m.ar || 16 / 9), old = f.firstElementChild, shot = grow ? still(m.ar || 16 / 9) : ''; frameTo(f, b); f.style.background = shot ? `#000 ${shot} center/cover` : ''; if (old && old.pause) old.pause(); const el = document.createElement(m.kind === 'video' ? 'video' : 'img'); box.setAttribute('aria-label', vs.title); if (m.kind === 'video') { el.setAttribute('aria-label', m.caption && m.caption !== vs.title ? m.caption : vs.title); el.controls = el.playsInline = el.autoplay = true; el.onloadedmetadata = () => { el.loop = el.duration < 15; }; /* a three-second shot is watched more than once */ if (m.poster && !shot) el.poster = new URL(m.poster, here).href; el.src = m.url; } else { if (shot) { el.style.opacity = 0; el.onload = () => { el.style.cssText = 'transition:opacity .28s;opacity:1'; }; } el.src = m.url; el.alt = m.caption || vs.title; } f.replaceChildren(el); if (el.play) el.play().catch(() => {});
  const nx = $('.next', box), pv = $('.prev', box), last = vi === vs.media.length - 1; nx.textContent = last ? 'Next project' : 'Next'; nx.hidden = last && !beyond(1); pv.hidden = !vi && !beyond(-1); pv.textContent = vi ? 'Previous' : 'Previous project'; $('.count', box).textContent = vs.media.length > 1 ? `${vi + 1} of ${vs.media.length}` : '';
  if (calm) return; if (grow) { const s = grow; f.animate([{ transform: `translate(${s.x - b.x}px,${s.y - b.y}px) scale(${s.w / b.w},${s.h / b.h})` }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.3,0,.1,1)' }); } else el.animate([{ transform: `translateX(${28 * d}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.1,.7,.2,1)' });
}
const beyond = d => { const s = steps[cur + d]; return s && s.media && s.media.length ? s : null; };
function walk(d) { if (vi + d >= 0 && vi + d < vs.media.length) return put(vi + d, null, d); const s = beyond(d); if (!s) return; go(cur + d); vs = s; notes(); put(d > 0 ? 0 : s.media.length - 1, null, d); }
function notes() { const nt = $('.notes', box); const t = (vs.desc || '') + ((view.small || view.low) && vs.where ? `<p>${vs.where}</p>` : ''); /* a small phone may have had no room for this line */ nt.open = false; nt.hidden = !t; nt.innerHTML = t ? `<summary>Notes and credits</summary><div>${t}</div>` : ''; }
function openView(i = 0, kept) { if (finish) finish(); opened = performance.now(); vs = steps[cur]; if (!vs.media.length) return; from = document.activeElement; note(); if (!kept) history.pushState({ ...history.state, view: 1 }, ''); const r = stage.getBoundingClientRect(), s = screenBox(page.inst(steps[cur].cat)); s.y += r.top; view.open = true; box.showModal(); notes(); root.classList.add('viewing'); put(i, s); const f = $('.frame', box); f.tabIndex = -1; f.focus(); }
function closeView(back) { if (!view.open) return; view.open = false; if (!back && history.state?.view) step_back(); root.classList.remove('viewing'); const f = $('.frame', box), b = f.getBoundingClientRect(), s = screenBox(page.inst(steps[cur].cat)), end = () => { if (!finish) return; finish = null; f.replaceChildren(); box.close(); box.classList.remove('bye'); (from && from.isConnected ? from : $('.watch', words))?.focus({ preventScroll: true }); }; finish = end; f.firstElementChild?.pause?.(); box.classList.add('bye'); if (calm) return end(); f.animate([{ transform: 'none' }, { transform: `translate(${s.x - b.x}px,${s.y - b.y}px) scale(${s.w / b.width},${s.h / b.height})` }], { duration: 380, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).onfinish = e => { end(); e.target.cancel(); }; }
let sw = null; box.addEventListener('touchstart', e => { const t = e.touches[0]; sw = e.touches.length < 2 && !e.target.closest('button,a,.notes') && t.clientY < $('.frame', box).getBoundingClientRect().bottom - 64 ? [t.clientX, t.clientY] : null; }, { passive: true }); box.addEventListener('touchend', e => { const t = e.changedTouches[0]; if (!sw) return; const dx = t.clientX - sw[0], dy = t.clientY - sw[1]; sw = null; if (Math.abs(dx) > 48 && Math.abs(dx) > 2 * Math.abs(dy)) walk(dx < 0 ? 1 : -1); }, { passive: true });
box.addEventListener('cancel', e => { e.preventDefault(); closeView(); }); box.addEventListener('click', e => { if (finish) { if (e.detail > 1) return; finish(); document.elementFromPoint(e.clientX, e.clientY)?.closest('button,a')?.click(); return; } /* it is already on its way out: the click is meant for the page */ const b = e.target.closest('button'); if (b) { if (b.classList.contains('shut')) closeView(); else walk(b.classList.contains('next') ? 1 : -1); } else if (!e.target.closest('.frame,.cap,.notes') && performance.now() - opened > 600) closeView(); }); box.addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey) return; const v = $('.frame video', box), q = e.key.toLowerCase(), free = !e.target.closest('button,a,summary,video'); if (v && q === ' ' && free) v.paused ? v.play().catch(() => {}) : v.pause(); else if (v && q === 'm') v.muted = !v.muted; else if (v && q === 'f') document.fullscreenElement ? document.exitFullscreen() : v.requestFullscreen?.().catch(() => {}); else if (q === 'n' && !$('.notes', box).hidden) $('.notes', box).open = !$('.notes', box).open; if (q === ' ' && free) e.preventDefault(); if (e.target.tagName !== 'VIDEO') { if (e.key === 'ArrowRight') walk(1); if (e.key === 'ArrowLeft') walk(-1); } });

/* ---------- scroll: one notch of the wheel, or one swipe, is one project ---------- */
const px = () => STEP * innerHeight; let cur = -1, want = 0, came = -1e4, wait1 = 0, idle = 0, touching = false, base = 0, y0 = 0, slid = 0; /* base, y0: the project and the place this movement began at */
function where() {
  if (view.still) return; const n = steps.length - 1, m = (scrollY - y0) / px(), th = Math.min(.2, 80 / px()); clearTimeout(idle); idle = setTimeout(settle, 180);
  const i = scrollY < 1 ? 0 : scrollY > n * px() - 1 ? n : clamp(m > th ? base + Math.floor(m - th) + 1 : m < -th ? base + Math.ceil(m + th) - 1 : base, 0, n); view.scroll = clamp(m - i + base + .5); if (i !== want) toward(i);
}
const rest_ = i => { base = i; y0 = i * px(); };
/* a wheel with notches: one notch is one project, however fast they come. Trackpads and fingers scroll the page as usual */
addEventListener('wheel', e => { if (e.ctrlKey || view.open || view.lock || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; const w = e.wheelDeltaY; if (!w || w % 120 || Math.abs(e.deltaY) < 48 || Math.abs(w + 3 * e.deltaY) < 1 || performance.now() - slid < 220) { slid = performance.now(); return; } e.preventDefault(); const i = clamp(want - Math.sign(w) * Math.min(3, Math.abs(w) / 120), 0, steps.length - 1); if (i === want) return; still_(i); toward(i); }, { passive: false });
const still_ = i => { rest_(i); view.still = true; scrollTo({ top: i * px(), behavior: 'instant' }); view.still = false; view.scroll = .5; };
/* once the hand is still, the page rests exactly on the project, so the next notch always counts */
function settle() { if (touching) { view.scroll = .5; return; } still_(want); }
for (const [n, on] of [['touchstart', true], ['touchend', false], ['touchcancel', false]]) addEventListener(n, () => { touching = on; if (on) { base = want; y0 = scrollY; } if (!on) { clearTimeout(idle); idle = setTimeout(settle, 180); } }, { passive: true });
/* a hard flick runs past projects without loading each one: at most three arrivals a second */
function toward(i, now) { want = i; clearTimeout(wait1); const gap = 330 - (performance.now() - came); if (now || gap <= 0) change(i); else wait1 = setTimeout(() => change(want), gap); }
function go(i) { i = clamp(i, 0, steps.length - 1); still_(i); want = i; if (i !== cur) toward(i, true); }
const goCat = id => { const c = CATS.find(q => q.id === id); go(c.first); };
function change(i) {
  if (i === cur) return; came = performance.now(); want = i;
  const old = cur, s = steps[i], c = catOf(i), was = old < 0 ? null : catOf(old); cur = i; view.spin = 0; if (strip.on) hold(false); clearTimeout(change.h); change.h = setTimeout(note, 250); let wait = 0;
  const before = old < 0 ? null : steps[old]; wait = page.turn(s, c, before, was) || 0; if (before) setTimeout(() => { if (cur === i) setSky(s.sky); }, calm ? 0 : page.skyWait || 0); else { sky.a = sky.b = s.sky; sky.t = 1; root.style.setProperty('--fg', SKY[s.sky][3]); }
  talk(i, wait); page.mark && page.mark(i, c, was); count(i, c); const near = [s, ...(page.extra || []), steps[i + 1], steps[i - 1], ...CATS.map(q => steps[q.first]), steps[i + 2], steps[i - 2]]; need(near); setTimeout(() => { if (cur === i && steps[i + 1]) for (const z of steps[i + 1].screens) clip(z); }, 400);
}
addEventListener('scroll', where, { passive: true }); let rz, w0 = innerWidth, h0 = innerHeight; addEventListener('resize', () => { if (innerWidth === w0 && Math.abs(innerHeight - h0) < 130) return; clearTimeout(rz); rz = setTimeout(() => { const i = cur; w0 = innerWidth; h0 = innerHeight; lay(); go(i); clearTimeout(wt); say(cur); if (view.open) frameTo($('.frame', box), fitBox(vs.media[vi].ar || 16 / 9)); }, 150); });
/* Back closes the viewer first, then goes from a project to all the work, then leaves */
let mine = 0; const url = () => steps[cur].hello ? location.pathname + location.search : '#' + steps[cur].id.replace(/^p-/, ''), step_back = () => { mine = performance.now(); history.back(); };
function note() { clearTimeout(change.h); if (cur < 0) return; const h = history.state || {}, c = catOf(cur).id, u = url(); /* deep: they came by a link to one project, and Back should bring them to it again */
  if (steps[cur].hello) { if (h.k === 'in' && !h.view) step_back(); else if (h.k === 'deep') history.pushState({ k: 'home' }, '', u); else history.replaceState({ k: 'home' }, '', u); }
  else if (h.k === 'home') history.pushState({ k: 'in' }, '', u); else if (h.k === 'deep' && h.c !== c && !h.view) history.pushState({ k: 'on' }, '', u); else history.replaceState({ ...h, k: h.k || 'deep', c }, '', u); }
addEventListener('popstate', () => { if (mine && performance.now() - mine < 800 || view.open) { const typed = !mine && !history.state; mine = 0; if (view.open) closeView(true); if (typed) go(Math.max(0, byHash())); else history.replaceState(history.state, '', url()); return; } mine = 0; const i = Math.max(0, byHash()), far = i !== cur; go(i); if (history.state?.view) setTimeout(() => { if (cur === i && !view.open && history.state?.view) openView(0, true); }, far ? 1300 : 0); }); const byHash = () => { const h = location.hash.slice(1); return h ? steps.findIndex(s => s.id === h || s.id === 'p-' + h) : -1; };

/* ---------- keys ----------
   Shift held: everything comes apart. A and D held: turn it. Arrows, Page Up and Down, Space: one project. 1 to 6: a kind of work. Enter: the orange button. C: contact. Esc: all work. ?: this list. */
let mouse = false, clicked = false, shift = 0; addEventListener('pointerdown', () => { mouse = true; drop(); }, true); addEventListener('focusin', () => { clicked = mouse; });
const drop = () => { clearTimeout(shift); shift = 0; if (strip.on) hold(false); }, loose_ = () => { drop(); twist.a = twist.d = 0; };
addEventListener('keydown', e => { if (e.key !== 'Shift' || e.key === 'Tab') mouse = false; }, true);
addEventListener('keydown', e => {
  if (view.open || view.lock || e.altKey || e.ctrlKey || e.metaKey) return drop(); const k = e.key, q = k.toLowerCase();
  if (k === 'Shift') { if (!e.repeat && !shift) shift = setTimeout(() => hold(true, true), 90); return; }
  if (q === 'a' || q === 'd') { twist[q] = 1; return; } if (e.shiftKey) drop();
  const at = e.target.closest?.('a,button'), on = at && (!clicked || at.closest('.card')), card = $('.card:not([hidden])');
  if (k === 'Enter') { if (on || card) return; const b = $('.go .btn', words); if (b) b.click(); } else if (k === ' ' && on) return;
  else if (k === 'Escape' || k === '0') { if (card || !cur) return; go(0); } else if (q === 'c') $('.contact').click(); else if (k === '?') page.help && page.help();
  else { const d = ['ArrowRight', 'ArrowDown', 'PageDown'].includes(k) || k === ' ' && !e.shiftKey ? 1 : ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k) || k === ' ' ? -1 : 0; if (d) go(want + d); else if (k === 'Home') go(0); else if (k === 'End') go(steps.length - 1); else if (+k >= 1 && +k <= CATS.length) goCat(CATS[k - 1].id); else return; }
  e.preventDefault();
});
addEventListener('keyup', e => { const q = e.key.toLowerCase(); if (q === 'shift') drop(); if (q === 'a' || q === 'd') twist[q] = 0; }); addEventListener('blur', loose_); document.addEventListener('visibilitychange', loose_);
/* previous, where you are, next: always in the same place */
const pager = document.createElement('div'); pager.className = 'pager'; const arrow = d => { const k = document.createElement('canvas'), g = k.getContext('2d'); k.width = 9; k.height = 9; g.fillStyle = INK; for (let i = 0; i < 5; i++) g.fillRect(d > 0 ? 4 + i : 4 - i, i, 1, 9 - i * 2); g.fillRect(d > 0 ? 0 : 5, 3, 4, 3); k.setAttribute('aria-hidden', 'true'); return k; };
pager.innerHTML = '<button type="button" class="back"></button><span></span><button type="button" class="on"></button>'; pager.children[0].append(arrow(-1)); pager.children[2].append(arrow(1)); pager.children[0].addEventListener('click', () => go(want - 1)); pager.children[2].addEventListener('click', () => go(want + 1));
function count(i, c) {
  const b = $('.back', pager), n = $('span', pager), f = $('.on', pager), k = steps[i].hello || c.n < 2 ? '' : `${i - c.first + 1} of ${c.n}`; n.textContent = k || (steps[i].hello ? 'Start' : c.name); b.disabled = !i; f.disabled = i === steps.length - 1; b.setAttribute('aria-label', i ? 'Previous: ' + steps[i - 1].title : 'Previous'); f.setAttribute('aria-label', f.disabled ? 'Next' : 'Next: ' + steps[i + 1].title);
  for (const e of document.querySelectorAll('.cnt')) e.textContent = e.closest('[data-cat]').dataset.cat === c.id && k ? k.replace(' of ', '/') : '';
}

/* a row of ticks, one for each project of the category */
function ticks(el, i) { const c = catOf(i); if (el.dataset.c !== c.id) { el.dataset.c = c.id; el.innerHTML = c.steps.map(k => `<button type="button" tabindex="-1" data-i="${k}" aria-label="${esc(steps[k].title)}"><i></i><span>${esc(steps[k].title)}</span></button>`).join(''); el.hidden = c.n < 2; } const on = Math.max(i, c.first); el.querySelectorAll('button').forEach(b => +b.dataset.i === on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }

/* ---------- go ---------- */
let last = 0, up1 = false; const waiting = [] /* the clips wait for the first set, or on a slow line they hold it up */, soon = [], later = f => up1 ? f() : soon.push(f);
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.033, (now - last) / 1000 || .016); last = now; if (document.hidden || cur < 0) return; now /= 1000; hand.amt += (hand.want - hand.amt) * (1 - Math.exp(-dt * 9)); hand.vx += ((hand.x - hand.px) / Math.max(dt, .004) - hand.vx) * Math.min(1, dt * 14); hand.px = hand.x; if (!hand.down) view.spin *= calm ? 0 : Math.exp(-dt * 1.6); const tw = twist.d - twist.a; twist.now = calm ? tw * .9 : tw ? clamp(twist.now + tw * dt * 2.1, -1.15, 1.15) : twist.now * Math.exp(-dt * 3.2);
  const main = page.inst(steps[cur].cat), list = page.layout(dt, now).filter(o => o.show); for (const o of insts) move(o, dt); view.par = main.turn + main.base * 2; air(dt, now); page.under && (page.under(now), flush());
  const play = new Set(); list.sort((a, b) => b.depth - a.depth); for (const o of list) { if (!o.b) continue; slices(o, dt, now, o === main && !view.open && !view.away); if (o === main || o.play) for (const q of o.b.screens) play.add(q.src); draw(o, now, o === main && !view.away); }
  for (const [k, c] of clips) if (c.v) { c.want = play.has(k) && !view.open; if (c.want) { if (c.v.paused && (!calm || c.v.readyState < 2 && performance.now() - c.born > 2500)) wake(c); } else if (!c.v.paused) c.v.pause(); }
  lean(clamp(Math.round(main.turn * 9), -4, 4)); page.after && page.after(dt, now); if (!up1 && main.b) { up1 = true; waiting.forEach(f => f()); root.classList.add('live'); setTimeout(() => soon.forEach(f => f()), 1500); }
}
function start(p) { page = p; page.build && page.build(); stage.append(pager); lay(); if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; if (history.state?.view) history.replaceState({ k: history.state.k }, ''); /* links to the old site, still out there in posts and applications: #/p/p-id, #/all, ?focus=vfx */ const was = location.hash.match(/^#\/(?:p\/(?:p-)?([\w-]+))?/), kind = new URLSearchParams(location.search).get('focus'), first = kind && !location.hash && steps.find(x => !x.hello && x.cat === kind.toLowerCase()); if (was || kind) history.replaceState(history.state, '', location.pathname + (was ? was[1] ? '#' + was[1] : '' : first ? '#' + first.id.replace(/^p-/, '') : location.hash)); const i = byHash(); go(i < 0 ? 0 : i); requestAnimationFrame(frame); document.addEventListener('click', e => { const t = e.target.closest('[data-i],[data-cat]'); if (!t || view.lock) return; e.preventDefault(); const i = t.dataset.i ? +t.dataset.i : null, was = cur; i !== null ? go(i) : goCat(t.dataset.cat); if (cur === was && page.again) page.again(); }); }
return { start, steps, CATS, catOf, Inst, become, view, hand, E, clamp, mix, calm, $, at, screenBox, go, goCat, ticks, need, later, dot, pix, arrow, pager, setSky, SKY, hex, esc, sets, insts, slots, mail, help(f) { page.help = f; }, get cur() { return cur; }, SQ, SP, VW, VD, VH, talk, words, stage };
})();
