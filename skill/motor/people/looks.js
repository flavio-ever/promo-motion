// What people are made of. Everything here is data: add your own with M.people.add('hair',{name:{…}}), the same for skin, hairColor,
// body, tops, bottoms, hats, faces, hands, gaits, moves and props.
M.people=(()=>{
// Eight tones from light to deep; a look may also bring its own '#rrggbb'.
const skin=['#FBE0CF','#F6CDB0','#EBB48F','#D99B72','#BE7F55','#9C6240','#84502F','#673F2C'];
const hairColor={
  black:'#1E1A20',
  dark:'#3A2620',
  brown:'#6A4028',
  auburn:'#93432B',
  ginger:'#C9682F',
  blond:'#DDAE5C',
  gray:'#A9ADB8',
  white:'#E9E9EE'};
// Lengths in units; an adult man is about 760 tall. R head, sh shoulder, wd/hd depth of waist and hip, ar/lr radius of the limbs.
const body={
  man:{R:57,jaw:.66,neck:22,nr:22,sh:80,chest:44,waist:58,wd:42,hip:55,hd:44,torso:214,arm:[122,106],ar:[25,20,15.5],leg:[188,180],lr:[34,25,19],bust:0,eye:1},
  woman:{R:56,jaw:.54,neck:24,nr:20,sh:63,chest:38,waist:44,wd:34,hip:58,hd:45,torso:198,arm:[112,98],ar:[19.5,16,12.5],leg:[184,174],lr:[33,22,16],bust:13,eye:1.08},
  teen:{R:57,jaw:.6,neck:19,nr:17,sh:62,chest:36,waist:46,wd:35,hip:48,hd:39,torso:176,arm:[100,88],ar:[19.5,16,13],leg:[152,146],lr:[28,21,16.5],bust:0,eye:1.08,young:true},
  child:{R:59,jaw:.68,neck:9,nr:15,sh:45,chest:32,waist:39,wd:32,hip:39,hd:34,torso:128,arm:[70,60],ar:[17.5,14.5,12],leg:[90,86],lr:[24,19,15.5],bust:0,eye:1.2,young:true}};
// Hair. line: where it starts, as height on the head (90 is the top) by distance from the middle of the face (0 front, 90 ear, 180
// back). th: thickness. strands: [side angle, height, length, width at the root, at the tip]; they hang, swing and rest on the body.
// top, front: more volume there. part: the side it is combed to. fringe: cut straight on the forehead. tufts: messy points. blob, n: size and
// number of the curls. halo: curls behind the head too. full: thick down to its end. curtain: the angle where it is parted, falling to
// both sides. sweep: how low it falls from there. tuck: it goes behind the ears. Loose hair takes its outline from loose.js: shape
// says which, end is how low it goes (in units of the radius of the head), flick how far its end turns out, soften how round its
// corners are, tip how much its end is an arc. locs, braid, tie, ball, cloth: what the hair is. keep: how stiff. spread: how much the
// strands open. wave: how much they wave. Less is better: get the outline right first.
const S=(...a)=>a,both=(...L)=>L.flatMap(([q,...r])=>[[q,...r],[-q,...r]]);
const crop=[[0,37],[34,41],[54,34],[66,6],[80,-12],[92,8],[104,4],[120,-28],[180,-40]],pulled=[[0,43],[40,38],[62,20],[78,-2],[92,6],[108,-14],[140,-34],[180,-38]],open=[[0,54],[14,46],[36,28],[56,4],[70,-26],[90,-50],[180,-62]],swept=[[0,44],[20,40],[40,30],[56,18],[70,13],[84,10],[95,-2],[106,-24],[180,-36]],fringe=[[0,22],[48,20],[62,-2],[74,-34],[180,-54]];
const hair={
  none:null,
  buzz:{line:crop,th:2.5,soft:1},
  short:{line:crop,th:9,top:7,part:.4},
  quiff:{line:[[0,43],[34,41],[52,33],[66,10],[80,-9],[92,8],[104,4],[120,-28],[180,-40]],th:8,top:3,front:11,part:.7},
  side:{line:crop,th:9,top:10,part:1},
  curls:{line:[[0,36],[44,33],[64,12],[82,-3],[104,-2],[124,-22],[180,-38]],th:11,blob:16,n:17},
  afro:{line:[[0,36],[45,33],[64,14],[80,-8],[110,-14],[180,-28]],th:30,blob:24,n:19,halo:1},
  bowl:{line:fringe,th:9,top:4,fringe:1,full:1},
  messy:{line:[[0,28],[40,32],[60,16],[74,-14],[92,0],[120,-30],[180,-42]],th:9,top:4,tufts:1},
  bob:{line:swept,th:12,top:6,curtain:28,sweep:.62,full:1,strands:both(S(94,28,96,12,12),S(118,20,90,12,12),S(148,10,82,12,12),S(176,6,80,12,12)),keep:.6,spread:.02,shape:'bob',end:1.42,soften:8,tip:3},
  flip:{line:swept,th:12,top:7,curtain:-16,full:1,strands:both(S(94,28,94,12,12),S(118,20,92,12,12),S(148,10,86,12,12),S(176,6,84,12,12)),keep:.5,spread:.02,shape:'flip',end:1.36,soften:4,tip:2,flick:.5},
  long:{line:swept,th:11,top:5,curtain:16,sweep:.7,full:1,strands:both(S(94,28,212,21,10),S(116,18,218,23,11),S(146,4,218,24,11),S(176,2,220,24,11)),keep:.18,shape:'long',end:3.6,soften:14,tip:8},
  bangs:{line:[[0,24],[50,23],[60,18],[70,14],[84,10],[95,-2],[106,-24],[180,-36]],th:11,top:5,fringe:1,full:1,strands:both(S(94,28,212,21,10),S(116,18,218,23,11),S(146,4,218,24,11),S(176,2,220,24,11)),keep:.18,shape:'long',end:3.6,soften:14,tip:8},
  wavy:{line:swept,th:15,top:8,curtain:-20,sweep:.7,full:1,wave:5,strands:both(S(94,28,192,24,13),S(116,18,194,25,13),S(146,4,192,25,13),S(176,2,192,25,13)),keep:.22,shape:'long',end:3.3,soften:14,tip:8},
  ponytail:{line:pulled,th:8,top:4,tie:1,strands:[S(180,40,176,30,9),S(168,42,156,26,8)],keep:.05},
  bun:{line:pulled,th:8,top:4,ball:[180,62,33]},
  braids:{line:open,th:8,top:0,tie:1,braid:1,strands:both(S(84,-24,150,12,10)),keep:.08},
  pigtails:{line:fringe,th:8,top:0,fringe:1,tie:1,strands:both(S(104,14,98,24,12)),keep:.12,spread:.24},
  locs:{line:swept,th:12,top:5,curtain:12,tuck:1,locs:1,full:1,strands:both(S(94,12,150,13,11),S(110,8,156,13,11),S(127,6,150,13,11),S(145,4,156,13,11),S(166,2,152,13,11)),keep:.12},
  scarf:{line:[[0,40],[34,34],[52,14],[60,-14],[66,-44],[180,-76]],th:11,top:2,cloth:1,full:1}};
// Tops. sleeve: how much of the arm it covers. hem: where it ends (0 hip, 1 neck). neck: crew, collar, jacket, hood or none.
const tops={
  tee:{sleeve:.43,hem:-.07,neck:'crew'},
  polo:{sleeve:.43,hem:-.02,neck:'collar'},
  long:{sleeve:.97,hem:-.07,neck:'crew'},
  shirt:{sleeve:.95,hem:-.02,neck:'collar',buttons:1,cuffs:1},
  hoodie:{sleeve:.97,hem:-.07,neck:'hood',loose:5,cuffs:2},
  blazer:{sleeve:.95,hem:-.15,neck:'jacket',loose:5,cuffs:1},
  coat:{sleeve:.95,hem:-.15,neck:'jacket',loose:7,cuffs:1,skirt:.8,over:1},
  tank:{sleeve:0,hem:-.07,neck:'crew',low:1},
  dress:{sleeve:.3,hem:.1,neck:'crew',low:1,skirt:1.12},
  crop:{sleeve:0,hem:.5,neck:'crew',low:1},
  bare:{sleeve:0,hem:-.07,neck:'none',bare:1}};
// Bottoms. leg: how much of the leg the cloth covers; skirt: the same, as one piece that sways.
const bottoms={
  pants:{leg:2},
  leggings:{leg:2,tight:1},
  shorts:{leg:.86},
  briefs:{leg:.24},
  skirt:{skirt:.92},
  longskirt:{skirt:1.75}};
const shoes=['sneakers','boots','flats','barefoot'];
// Hats sit on the head whatever way it turns. fit: how the crown is made; brim: width in head radii.
const hats={
  cap:{fit:'cap',peak:1},
  beanie:{fit:'cap',cuff:1},
  straw:{fit:'dome',h:1.3,w:.98,brim:1.75,band:1},
  fedora:{fit:'dome',h:1.36,w:.94,brim:1.48,band:1,dent:1},
  helmet:{fit:'dome',h:1.26,w:1.14,brim:1.24,ridge:1},
  chef:{fit:'puff'},
  crown:{fit:'crown'},
  party:{fit:'cone'},
  headphones:{fit:'phones'},
  bow:{fit:'bow'}};
// Shape of the head. chin: how far down it goes; jaw: how wide it is there. body gives the usual one.
const heads={
  oval:{chin:1.22,jaw:.6},
  round:{chin:1.12,jaw:.84},
  square:{chin:1.17,jaw:1},
  long:{chin:1.36,jaw:.72},
  heart:{chin:1.26,jaw:.3}};
// Faces are fixed drawings: one replaces the other, nothing slides. [brow height, brow slant (+ worried, - angry), mouth curve,
// mouth opening, mouth width, eye opening, blush, words]. The words, separated by spaces, are what makes a face its own:
// eyes: white (seen all around), squeeze (> <), wink, hearts, stars, spiral, up, away. brows: raise (only one).
// mouth: smirk (one corner), grin (all teeth), grit (clenched), wail (open and crooked), wave (trembling), side (small, to one side), tongue, tip.
// the rest: tears, tear, cry, sweat, scrunch (nose), red, green, pale.
const faces={
  neutral:[0,.05,.12,0,.78,1,.1],
  smile:[.15,.05,.75,0,1,1,.4],
  happy:[.5,.05,1,.7,1.1,1,.6],
  grin:[.35,.05,1,0,1.4,1,.6,'grin'],
  laugh:[.8,.15,1,1,1.45,.1,.9],
  joy:[.6,.3,1,1,1.4,.1,.8,'squeeze tears'],
  proud:[.45,-.1,.8,0,1,.1,.4,'smirk'],
  smirk:[.1,-.25,.8,0,1.05,.8,.2,'smirk raise'],
  shy:[.45,.6,.6,0,.62,1,1.3,'away'],
  love:[.55,.1,1,.85,1.2,1,1,'hearts'],
  amazed:[.95,.1,.8,.9,.9,1.25,.5,'stars'],
  wink:[.3,0,1,0,1,1,.5,'wink smirk raise'],
  silly:[.5,.1,1,0,1.05,1,.6,'wink tongue raise'],
  sad:[.25,1.05,-.8,0,.85,1,0],
  tearful:[.3,1.15,-.6,0,.75,1,.3,'tear wave'],
  cry:[.15,1.1,-.9,.8,1.1,.1,.5,'cry wail'],
  worried:[.35,.8,-.2,0,.8,1.05,0,'sweat wave'],
  scared:[1,.9,-.4,0,1,1.2,0,'white grit sweat pale'],
  surprised:[1.15,.15,0,1,.6,1.2,.2,'white'],
  doubt:[.1,-.1,-.3,0,1,1,0,'raise side'],
  thinking:[.3,.15,.05,0,.8,1,0,'up side raise'],
  focused:[-.2,-.6,.3,0,.8,1,0,'tip'],
  bored:[0,.1,-.2,0,.9,.45,0],
  disgust:[-.1,-.4,-.6,0,.95,.72,0,'scrunch tongue raise'],
  angry:[-.35,-1.1,-.8,0,.95,.86,.2,'scrunch'],
  furious:[-.55,-1.2,-.9,0,1.15,1.05,.4,'white grit scrunch red'],
  hurt:[-.15,.5,-.5,0,.95,.1,.2,'squeeze grit'],
  dizzy:[.3,.5,0,0,.85,1,0,'spiral wave'],
  sleepy:[.8,.5,0,1,.75,.1,.1],
  asleep:[.05,.15,.35,0,.6,.05,.3],
  sick:[.1,.8,0,0,.9,.45,0,'green wave']};
const colors={top:'#3E6FB5',inner:'#FFFFFF',bottom:'#34405E',shoes:'#F4F4F7',sole:'#D9DCE6',tie:'#E2574C',scarf:'#2F8F83',hat:'#D8503F',band:'#3A2620',apron:'#E9D8B8',glasses:'#2A2A38',extra:'#F2B63C',base:'#8C93A8'};
const look={body:'man',skin:3,hair:'short',hairColor:'dark',top:'tee',bottom:'pants',shoes:'sneakers',build:0,colors:{}};
// Things hands can hold. at: the point that stays in the hand (the drawing's origin). base: from there to the floor when it lies down.
// two: half the distance between the hands. up: it stays upright; otherwise it follows the arm. weight 0..1 changes the posture.
const props={
  phone:{base:34,up:1,weight:0,face:'phone',svg:(c='#22263A')=>`<rect x="-19" y="-52" width="38" height="78" rx="8" fill="${c}"/><rect x="-15" y="-46" width="30" height="64" rx="4" fill="#BFE3F7"/>`},
  cup:{base:26,up:1,weight:0,svg:(c='#E2574C')=>`<path d="M-18-26H18L14 26H-14Z" fill="${c}"/><rect x="-21" y="-33" width="42" height="10" rx="5" fill="#fff"/>`},
  book:{base:30,up:1,weight:.1,svg:(c='#5B6BD6')=>`<path d="M-44-34Q-22-44 0-32 22-44 44-34V26Q22 16 0 28-22 16-44 26Z" fill="${c}"/><path d="M-38-32Q-20-40 0-28 20-40 38-32V20Q20 12 0 23-20 12-38 20Z" fill="#fff"/><path d="M0-28V23" stroke="#D5D9E3" stroke-width="3"/>`},
  clipboard:{base:44,up:1,weight:.1,svg:(c='#B9793F')=>`<rect x="-34" y="-52" width="68" height="92" rx="7" fill="${c}"/><rect x="-27" y="-42" width="54" height="76" rx="3" fill="#fff"/><rect x="-13" y="-60" width="26" height="15" rx="5" fill="#8A93A8"/><path d="M-17-22H17M-17-6H17M-17 10H6" stroke="#B9C1D3" stroke-width="5" stroke-linecap="round"/>`},
  ball:{base:34,up:1,weight:.1,roll:1,svg:(c='#F2B63C')=>`<circle r="34" fill="${c}"/><path d="M-34 0Q0-16 34 0M0-34Q-16 0 0 34" stroke="#241A3E" stroke-opacity=".35" stroke-width="4" fill="none"/>`},
  box:{base:58,two:76,up:1,weight:.7,svg:(c='#D9A877')=>`<rect x="-76" y="-58" width="152" height="116" rx="6" fill="${c}"/><rect x="-76" y="-58" width="152" height="22" rx="6" fill="#241A3E" opacity=".1"/><rect x="-14" y="-58" width="28" height="116" fill="#F3DFC3" opacity=".8"/>`},
  tray:{base:10,two:62,up:1,weight:.3,svg:(c='#A9B2C6')=>`<rect x="-72" y="-5" width="144" height="13" rx="6" fill="${c}"/><path d="M-34-42H-6L-10-5H-30Z" fill="#fff"/><circle cx="28" cy="-19" r="15" fill="#E2574C"/>`},
  plant:{base:40,two:34,up:1,weight:.4,svg:(c='#C8683F')=>`<g fill="#4E9A5B"><ellipse cx="-24" cy="-52" rx="14" ry="36" transform="rotate(-32-24-52)"/><ellipse cx="24" cy="-52" rx="14" ry="36" transform="rotate(32 24-52)"/><ellipse cy="-64" rx="15" ry="42"/></g><path d="M-36-18H36L28 40H-28Z" fill="${c}"/><rect x="-41" y="-26" width="82" height="16" rx="5" fill="${c}"/>`},
  bag:{base:104,weight:.35,hang:1,svg:(c='#2F8F83')=>`<path d="M-24 30Q-24-4 0-4T24 30" fill="none" stroke="#241A3E" stroke-opacity=".55" stroke-width="7"/><path d="M-42 28H42L50 104H-50Z" fill="${c}"/>`},
  umbrella:{base:60,up:1,weight:.1,svg:(c='#E2574C')=>`<path d="M0-250V52Q0 66 12 66T24 52" fill="none" stroke="#4A3B32" stroke-width="7" stroke-linecap="round"/><path d="M-170-196Q-150-316 0-322 150-316 170-196 142-216 113-196 85-216 56-196 28-216 0-196-28-216-56-196-85-216-113-196-142-216-170-196Z" fill="${c}"/>`},
  balloon:{base:40,up:1,weight:0,lift:1,svg:(c='#E2574C')=>`<path d="M0 0Q14-60-4-120T0-206" fill="none" stroke="#8A93A8" stroke-width="3"/><ellipse cy="-262" rx="50" ry="60" fill="${c}"/><path d="M-9-198H9L0-212Z" fill="${c}"/><ellipse cx="-18" cy="-284" rx="10" ry="16" fill="#fff" opacity=".4"/>`},
  flower:{base:50,up:1,weight:0,svg:(c='#E8517A')=>`<path d="M0 40V-60M0 0Q22-14 26-32M0 14Q-22 0-26-16" stroke="#4E9A5B" stroke-width="6" fill="none" stroke-linecap="round"/>${[0,72,144,216,288].map(r=>`<ellipse cy="-90" rx="14" ry="20" fill="${c}" transform="rotate(${r} 0-70)"/>`).join('')}<circle cy="-70" r="12" fill="#F2B63C"/>`},
  sign:{base:130,up:1,weight:.1,svg:(c='#F2B63C',t='')=>`<rect x="-6" y="-60" width="12" height="190" rx="4" fill="#B9793F"/><rect x="-112" y="-190" width="224" height="134" rx="14" fill="${c}"/><text y="-108" text-anchor="middle" font-family="F,sans-serif" font-weight="700" font-size="50" fill="#241A3E">${t}</text>`},
  mic:{base:30,up:1,weight:0,svg:(c='#22263A')=>`<path d="M-9-22H9L6 44H-6Z" fill="${c}"/><circle cy="-34" r="19" fill="#8A93A8"/><path d="M-18-36H18" stroke="#5B6378" stroke-width="4"/>`},
  hammer:{base:14,weight:.4,svg:(c='#B9793F')=>`<rect x="-8" y="-88" width="16" height="120" rx="7" fill="${c}"/><path d="M-36-108H26Q40-108 42-90L26-84H-36Z" fill="#6E7891"/>`},
  brush:{base:12,weight:0,svg:(c='#E2574C')=>`<rect x="-6" y="-46" width="12" height="82" rx="6" fill="#B9793F"/><rect x="-13" y="-62" width="26" height="20" rx="3" fill="#A9B2C6"/><path d="M-13-62Q-12-94 4-100 14-84 13-62Z" fill="${c}"/>`},
  key:{base:12,weight:0,svg:(c='#E3AE45')=>`<path d="M-6-20H6V-92H-6ZM6-90H22V-76H6ZM6-66H18V-54H6Z" fill="${c}"/><circle r="22" cy="-4" fill="none" stroke="${c}" stroke-width="12"/>`},
  suitcase:{base:128,weight:.6,hang:1,svg:(c='#5B6BD6')=>`<path d="M-26 34V6Q-26-3-16-3H16Q26-3 26 6V34" fill="none" stroke="#3A4059" stroke-width="9"/><rect x="-66" y="32" width="132" height="94" rx="12" fill="${c}"/><path d="M-34 32V126M34 32V126" stroke="#241A3E" stroke-opacity=".25" stroke-width="7"/>`}};
const D={skin,hairColor,body,hair,tops,bottoms,shoes,hats,heads,faces,colors,look,props,hands:{},gaits:{},moves:{}};
return Object.assign(D,{add(kind,more){if(!D[kind])throw Error('people.add: no '+kind+'. Use '+Object.keys(D).filter(k=>typeof D[k]==='object').join(', '));Object.assign(D[kind],more);return D;}});
})();
