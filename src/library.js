// Mannequin pose library + pose comparison (moved from prototype).
export const R=Math.PI/180;
const P=[
['ยืนตรง','ยืน',0,1,[-8,-5],[8,5],[-3,-3],[3,3]],
['ยืนเท้าสะเอว','ยืน',0,1,[-40,40],[40,-40],[-8,-6],[8,6]],
['ยืนพักขา ทิ้งน้ำหนักข้างเดียว','ยืน',-6,1,[-8,-4],[35,-35],[2,2],[18,-4]],
['ยืนกอดอก','ยืน',0,1,[-18,95],[18,-95],[-6,-6],[6,6]],
['ยืนคิด เท้าคาง','ยืน',0,.9,[12,165],[25,-75],[-5,-5],[6,6]],
['ยืนดูโทรศัพท์','ยืน',3,1,[8,150],[-8,-150],[-4,-4],[4,4]],
['กางแขน','ยืน',0,1,[-90,-90],[90,90],[-6,-6],[6,6]],
['ชูสองแขน','แอ็กชัน',0,1,[-165,-172],[165,172],[-8,-8],[8,8]],
['โบกมือ','ยืน',0,1,[-8,-5],[115,170],[-4,-4],[4,4]],
['ชี้ไปข้างหน้า','ยืน',0,.9,[-6,-4],[92,90],[-6,-4],[8,6]],
['มือประสานหลังศีรษะ','ยืน',0,1,[-140,110],[140,-110],[-6,-6],[6,6]],
['เดิน','เคลื่อนไหว',2,.35,[22,40],[-22,-8],[-18,-8],[20,5]],
['วิ่ง','เคลื่อนไหว',15,.35,[-45,40],[45,135],[-30,-105],[55,5]],
['กระโดดกางแขนขา','แอ็กชัน',0,1,[-140,-150],[140,150],[-28,-28],[28,28]],
['กระโดดงอเข่า','แอ็กชัน',-5,.5,[-150,-165],[150,165],[70,-20],[80,-10]],
['ท่าชกมวย','แอ็กชัน',8,.6,[30,150],[60,165],[-22,-12],[25,12]],
['เตะสูง','แอ็กชัน',-20,.45,[-60,-20],[40,120],[-8,-4],[100,92]],
['ขว้างลูกบอล','แอ็กชัน',-12,.5,[-100,-165],[70,95],[-30,-20],[40,10]],
['ยิงธนู','แอ็กชัน',0,.45,[-95,85],[90,90],[-22,-20],[22,20]],
['ซูเปอร์ฮีโร่ชูหมัด','แอ็กชัน',0,1,[-170,-176],[22,12],[-10,-6],[25,-30]],
['ปีนป่าย','แอ็กชัน',0,1,[-160,-172],[150,120],[-110,-10],[10,5]],
['ก้าวยาว (ลันจ์)','โยคะ',0,.4,[-170,-175],[170,175],[-40,-75],[80,0]],
['ก้มแตะปลายเท้า','โยคะ',115,.4,[5,0],[10,5],[0,0],[3,0]],
['ท่าต้นไม้','โยคะ',0,1,[-150,160],[150,-160],[0,0],[62,-60]],
['ท่านักรบ','โยคะ',0,1,[-90,-90],[90,90],[-80,0],[45,45]],
['ท่าบัลเลต์ อาราเบสก์','โยคะ',35,.4,[-170,-175],[82,85],[0,0],[-105,-105]],
['ท่าแพลงก์','โยคะ',80,.3,[0,0],[4,0],[-80,-82],[-78,-80]],
['นั่งเก้าอี้','นั่ง',0,.35,[12,60],[8,55],[85,0],[88,5]],
['นั่งเท้าคาง','นั่ง',30,.35,[25,170],[40,75],[85,0],[88,-5]],
['นั่งขัดสมาธิ','นั่ง',0,1,[-18,-40],[18,40],[-75,95],[75,-95]],
['นั่งกอดเข่า','นั่ง',20,.35,[60,115],[55,110],[125,10],[118,5]],
['นั่งพื้นเหยียดขา','นั่ง',-12,.35,[-30,-28],[-24,-24],[90,90],[88,92]],
['คุกเข่าข้างเดียว','นั่ง',0,.4,[15,30],[-15,-5],[0,-90],[80,0]],
['นั่งยองๆ','นั่ง',10,1,[20,80],[-20,-80],[-80,-5],[80,5]],
['นอนหงาย','นอน',-90,.6,[85,88],[90,95],[90,90],[92,92]],
['นอนตะแคงยันศอก','นอน',-75,.5,[0,-90],[60,85],[95,92],[85,100]],
];
const LEN={ua:.6,fa:.55,th:.85,sh:.8};
const dir=a=>[Math.sin(a*R),Math.cos(a*R)];
const add=(p,v,k)=>[p[0]+v[0]*k,p[1]+v[1]*k];
function gen(e){
  const [nm,tag,t,w,ra,la,rl,ll]=e;
  const up=[Math.sin(t*R),-Math.cos(t*R)],sd=[Math.cos(t*R),Math.sin(t*R)];
  const hip=[0,0],neck=add(hip,up,1);
  const k={};
  k.rs=add(neck,sd,-.38*w);k.ls=add(neck,sd,.38*w);
  k.rh=add(hip,sd,-.2*w);k.lh=add(hip,sd,.2*w);
  k.nose=add(neck,up,.38);
  k.re=add(k.rs,dir(ra[0]),LEN.ua);k.rw=add(k.re,dir(ra[1]),LEN.fa);
  k.le=add(k.ls,dir(la[0]),LEN.ua);k.lw=add(k.le,dir(la[1]),LEN.fa);
  k.rk=add(k.rh,dir(rl[0]),LEN.th);k.ra=add(k.rk,dir(rl[1]),LEN.sh);
  k.lk=add(k.lh,dir(ll[0]),LEN.th);k.la=add(k.lk,dir(ll[1]),LEN.sh);
  return k;
}
// search tags per pose: [danbooru tag, Japanese keyword (pixiv/X), English words]
const TG={'ยืนตรง':['standing','立ち絵','standing'],'ยืนเท้าสะเอว':['hands_on_hips','腰に手','hands on hips'],'ยืนพักขา ทิ้งน้ำหนักข้างเดียว':['contrapposto','コントラポスト','contrapposto'],'ยืนกอดอก':['crossed_arms','腕組み','crossed arms'],'ยืนคิด เท้าคาง':['hand_on_own_chin','考える','hand on chin'],'ยืนดูโทรศัพท์':['holding_phone','スマホ','holding phone'],'กางแขน':['outstretched_arms','両手を広げる','arms spread'],'ชูสองแขน':['arms_up','バンザイ','arms up'],'โบกมือ':['waving','手を振る','waving'],'ชี้ไปข้างหน้า':['pointing','指差し','pointing'],'มือประสานหลังศีรษะ':['arms_behind_head','頭の後ろで手を組む','hands behind head'],'เดิน':['walking','歩く','walking'],'วิ่ง':['running','走る','running'],'กระโดดกางแขนขา':['jumping','ジャンプ','jumping'],'กระโดดงอเข่า':['jumping','ジャンプ','jumping'],'ท่าชกมวย':['fighting_stance','構え','fighting stance'],'เตะสูง':['kicking','キック','kick'],'ขว้างลูกบอล':['throwing','投げる','throwing'],'ยิงธนู':['drawing_bow','弓を引く','drawing a bow'],'ซูเปอร์ฮีโร่ชูหมัด':['arm_up','拳を突き上げる','fist raised'],'ปีนป่าย':['climbing','登る','climbing'],'ก้าวยาว (ลันจ์)':['stretching','ストレッチ','lunge'],'ก้มแตะปลายเท้า':['bent_over','前屈','bending forward'],'ท่าต้นไม้':['yoga','ヨガ','yoga tree pose'],'ท่านักรบ':['yoga','ヨガ','yoga warrior pose'],'ท่าบัลเลต์ อาราเบสก์':['ballet','バレエ','ballet arabesque'],'ท่าแพลงก์':['exercising','筋トレ','plank'],'นั่งเก้าอี้':['sitting','椅子に座る','sitting on chair'],'นั่งเท้าคาง':['head_rest','頬杖','chin rest'],'นั่งขัดสมาธิ':['indian_style','あぐら','sitting cross-legged'],'นั่งกอดเข่า':['hugging_own_legs','体育座り','hugging knees'],'นั่งพื้นเหยียดขา':['sitting','足を伸ばして座る','sitting legs out'],'คุกเข่าข้างเดียว':['on_one_knee','片膝立ち','on one knee'],'นั่งยองๆ':['squatting','しゃがむ','squatting'],'นอนหงาย':['on_back','仰向け','lying on back'],'นอนตะแคงยันศอก':['on_side','横向き寝','lying on side']};
const LIB=P.map((e,i)=>({id:'m'+i,name:e[0],tag:e[1],kp:gen(e),view:e[3]>=.8?'front':'side',st:TG[e[0]]}));
const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
const SEG=[['rs','re',1],['re','rw',1],['ls','le',1],['le','lw',1],['rh','rk',1],['rk','ra',1],['lh','lk',1],['lk','la',1],['HIP','SH',1.5],['SH','nose',.5],['rs','ls',.4],['rh','lh',.3]];
function pt(k,n){if(n==='HIP')return k.rh&&k.lh?mid(k.rh,k.lh):null;if(n==='SH')return k.rs&&k.ls?mid(k.rs,k.ls):null;return k[n]||null}
function feats(k){
  const sh=pt(k,'SH'),hp=pt(k,'HIP');const T=sh&&hp?Math.hypot(sh[0]-hp[0],sh[1]-hp[1]):1;
  return SEG.map(([a,b,w])=>{const p=pt(k,a),q=pt(k,b);if(!p||!q)return null;const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy);if(!l)return null;
    const ww=w<1?w*Math.min(1,l/(T*.5)):w;return [dx/l,dy/l,ww]});
}
function mirror(k){const m={};for(const n in k){const v=k[n];if(!v)continue;const s=n==='nose'?n:(n[0]==='r'?'l':'r')+n.slice(1);m[s]=[-v[0],v[1]]}return m}
function dist(fa,fb){let s=0,W=0;for(let i=0;i<fa.length;i++){const a=fa[i],b=fb[i];if(!a||!b)continue;const w=Math.min(a[2],b[2]);s+=w*(1-(a[0]*b[0]+a[1]*b[1]))/2;W+=w}return W?s/W:1}
const score=d=>Math.round(100*Math.exp(-d*6));

/** Closest library pose to keypoints k (mirror allowed). */
export function nearestPose(k){
  const f=feats(k),fm=feats(mirror(k));let best=null;
  for(const x of LIB){const g=x.f||(x.f=feats(x.kp));const d=Math.min(dist(f,g),dist(fm,g));
    if(!best||d<best.d)best={d,x}}
  return {name:best.x.name,danbooru:best.x.st[0],score:score(best.d)};
}
export {P,TG,LIB,gen,feats,mirror,dist,score};
