// What people are made of. Everything here is data: add your own with M.people.add('hair',{name:{…}}), the same for skin, hairColor,
// body, tops, bottoms, hats, faces, hands, gaits, moves and props.
M.people=(()=>{
// Eight tones from light to deep; a look may also bring its own '#rrggbb'.
const skin=['#FBE0CF','#F6CDB0','#EBB48F','#D99B72','#BE7F55','#9C6240','#7A4A30','#573423'];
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
  woman:{R:56,jaw:.54,neck:24,nr:16.5,sh:63,chest:38,waist:44,wd:34,hip:58,hd:45,torso:198,arm:[112,98],ar:[19.5,16,12.5],leg:[184,174],lr:[33,22,16],bust:13,eye:1.08},
  teen:{R:57,jaw:.6,neck:19,nr:17,sh:62,chest:36,waist:46,wd:35,hip:48,hd:39,torso:176,arm:[100,88],ar:[19.5,16,13],leg:[152,146],lr:[28,21,16.5],bust:0,eye:1.08,young:true},
  child:{R:59,jaw:.68,neck:9,nr:15,sh:45,chest:32,waist:39,wd:32,hip:39,hd:34,torso:128,arm:[70,60],ar:[17.5,14.5,12],leg:[90,86],lr:[24,19,15.5],bust:0,eye:1.2,young:true}};
// Hair. line: where it starts, as height on the head (90 is the top) by distance from the middle of the face (0 front, 90 ear, 180
// back). th: thickness. strands: [side angle, height, length, width at the root, at the tip]; they hang, swing and rest on the body.
const S=(...a)=>a,both=(...L)=>L.flatMap(([q,...r])=>[[q,...r],[-q,...r]]);
const crop=[[0,37],[34,41],[54,34],[66,6],[80,-12],[92,8],[104,4],[120,-28],[180,-40]],pulled=[[0,43],[40,38],[62,20],[78,-2],[92,6],[108,-14],[140,-34],[180,-38]],open=[[0,54],[14,46],[36,28],[56,4],[70,-26],[90,-50],[180,-62]],fringe=[[0,15],[48,13],[62,-6],[74,-34],[180,-54]];
const hair={
  none:null,
  buzz:{line:crop,th:2.5,soft:1},
  short:{line:crop,th:9,top:7,part:.4},
  quiff:{line:[[0,42],[30,40],[50,34],[64,8],[80,-10],[92,8],[104,4],[120,-28],[180,-40]],th:8,top:3,front:11,part:.7},
  side:{line:crop,th:9,top:10,part:1},
  curls:{line:crop,th:9,blob:17,n:15},
  afro:{line:[[0,34],[45,32],[66,8],[84,-20],[180,-46]],th:27,blob:25,n:17},
  bowl:{line:fringe,th:9,top:4},
  messy:{line:[[0,28],[40,32],[60,16],[74,-14],[92,0],[120,-30],[180,-42]],th:10,spikes:1},
  bob:{line:fringe,th:10,top:2,strands:both(S(70,-6,64,20,15),S(96,-6,66,22,16),S(128,-10,64,22,16),S(162,-14,60,22,16)),keep:.5,spread:-.05},
  long:{line:open,th:9,top:2,strands:both(S(74,0,176,15,8),S(98,-6,196,21,10),S(126,-10,200,23,11),S(158,-14,196,24,11)),keep:.16},
  wavy:{line:open,th:13,top:4,wave:7,strands:both(S(70,2,150,19,11),S(94,-4,172,24,13),S(124,-10,176,25,13),S(158,-14,172,25,13)),keep:.2},
  ponytail:{line:pulled,th:7,top:3,tie:1,strands:[S(180,34,168,25,8),S(168,36,152,21,7)],keep:.05},
  bun:{line:pulled,th:7,top:3,ball:[180,58,30]},
  braids:{line:open,th:8,top:0,tie:1,braid:1,strands:both(S(82,-26,150,15,9)),keep:.08},
  pigtails:{line:fringe,th:8,top:0,tie:1,strands:both(S(104,14,92,20,7)),keep:.06},
  locs:{line:[[0,42],[36,36],[56,14],[74,-14],[180,-44]],th:12,strands:both(S(56,14,104,8.5,7),S(72,0,128,9,7),S(88,-6,138,9,7),S(104,-10,144,9,7),S(122,-12,146,9,7),S(142,-14,146,9,7),S(164,-16,146,9,7)),keep:.12},
  scarf:{line:[[0,40],[34,34],[52,14],[60,-14],[66,-44],[180,-76]],th:13,top:2,cloth:1}};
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
// Faces are fixed drawings: one replaces the other, nothing slides. [brow height, brow slant (+ worried, - angry), mouth curve,
// mouth opening, mouth width, eye opening, blush, extra]
const faces={
  neutral:[0,0,.12,0,.8,1,0],
  smile:[.15,.05,.75,0,1,1,.35],
  happy:[.45,.05,1,.55,1.12,.9,.55],
  laugh:[.6,.1,1,.95,1.2,.12,.7],
  joy:[.7,.1,1,.8,1.15,.12,.6,'tears'],
  proud:[.3,-.1,.9,0,1,.12,.35],
  shy:[.3,.5,.55,0,.7,.9,1.2,'away'],
  love:[.5,.1,1,.4,1.05,1,.8,'hearts'],
  amazed:[.95,.1,.8,.8,.9,1.2,.4,'stars'],
  wink:[.3,0,.9,0,1,1,.4,'wink'],
  sad:[.1,.85,-.7,0,.75,.85,0],
  cry:[.2,1,-.9,.5,.85,.12,.2,'cry'],
  worried:[.35,.75,-.35,.12,.7,1.08,0,'sweat'],
  scared:[.9,.9,-.6,.6,.9,1.25,0,'sweat'],
  surprised:[1.1,.15,0,.9,.55,1.25,.2],
  doubt:[.35,0,-.25,0,.75,.8,0,'raise'],
  thinking:[.3,.2,-.1,0,.55,.95,0,'up'],
  focused:[-.25,-.45,.1,0,.6,.75,0],
  angry:[-.45,-.95,-.5,0,.8,.85,0],
  furious:[-.6,-1.15,-.8,.7,1,.9,.8],
  hurt:[-.2,.6,-.55,.35,.85,0,.3],
  dizzy:[.2,.5,-.2,.3,.6,1,0,'spiral'],
  sleepy:[-.05,.35,-.05,0,.6,.45,0],
  asleep:[.05,.1,.25,0,.6,0,.2],
  sick:[.1,.7,-.5,.2,.8,.5,0,'green']};
const colors={top:'#3E6FB5',inner:'#FFFFFF',bottom:'#34405E',shoes:'#F4F4F7',sole:'#D9DCE6',tie:'#E2574C',hat:'#D8503F',band:'#3A2620',apron:'#E9D8B8',glasses:'#2A2A38',extra:'#F2B63C',base:'#8C93A8'};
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
const D={skin,hairColor,body,hair,tops,bottoms,shoes,hats,faces,colors,look,props,hands:{},gaits:{},moves:{}};
return Object.assign(D,{add(kind,more){if(!D[kind])throw Error('people.add: no '+kind+'. Use '+Object.keys(D).filter(k=>typeof D[k]==='object').join(', '));Object.assign(D[kind],more);return D;}});
})();
