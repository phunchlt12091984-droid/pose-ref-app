// Pose detection + camera angle (moved from prototype).
import {R} from './library.js';
export const ANG={view:{front:['หันหน้าตรง','','正面',''],three:['หันเฉียง','','斜め','three quarter view'],side:['ด้านข้าง','from_side','横向き','side view'],back:['ด้านหลัง','from_behind','後ろ姿','from behind']},
  pitch:{above:['มุมสูง (กล้องมองลง)','from_above','俯瞰','from above'],eye:['ระดับสายตา','','',''],below:['มุมต่ำ (กล้องมองขึ้น)','from_below','煽り','from below']},
  frame:{full:['เต็มตัว','full_body','全身','full body'],cowboy:['ถึงต้นขา','cowboy_shot','','cowboy shot'],upper:['ครึ่งตัว','upper_body','上半身','upper body'],portrait:['ใบหน้า/ไหล่','portrait','顔アップ','portrait']}};
export function camera(Lm,Wd,k){
  const a={view:'front',pitch:'eye',frame:'full',yaw:0,tilt:0};
  if(Wd){const ls=Wd[11],rs=Wd[12],lh=Wd[23],rh=Wd[24];
    a.yaw=Math.atan2(ls.z-rs.z,ls.x-rs.x)/R;const y=Math.abs(a.yaw);
    a.view=y<30?'front':y<62?'three':y<118?'side':'back';
    const faceVis=Math.max(...[0,2,5].map(i=>Lm[i].visibility??1));
    if(faceVis<.35&&a.view!=='side')a.view='back';
    const ux=(ls.x+rs.x-lh.x-rh.x)/2,uy=(ls.y+rs.y-lh.y-rh.y)/2,uz=(ls.z+rs.z-lh.z-rh.z)/2;
    const upright=Math.abs(Math.atan2(ux,-uy)/R)<45;
    a.tilt=Math.atan2(-uz,-uy)/R;
    if(upright)a.pitch=a.tilt>16?'above':a.tilt<-16?'below':'eye';
  }
  a.frame=k.la||k.ra?'full':k.lk||k.rk?'cowboy':k.lh||k.rh?'upper':'portrait';
  return a;
}


let detP=null;
/** onProgress(text) receives Thai status lines while the model loads. */
async function loadDetector(onProgress=()=>{}){
  const base=new URL('../vendor/',import.meta.url).href;
  const mp=await import('../vendor/vision_bundle.mjs');
  const res=await fetch(base+'pose_model.js');if(!res.ok)throw new Error('โหลดโมเดลไม่ได้ ('+res.status+')');
  const total=7703683;const rd=res.body.getReader();const parts=[];let got=0;
  for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;onProgress(`กำลังโหลดโมเดลจับท่า ${(got/1048576).toFixed(1)} / ${(total/1048576).toFixed(1)} MB`)}
  const all8=new Uint8Array(got);let o=0;for(const p of parts){all8.set(p,o);o+=p.length}
  const txt=new TextDecoder().decode(all8);const b64=txt.slice(txt.indexOf('"')+1,txt.lastIndexOf('"'));
  const bin=atob(b64);const buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);
  onProgress('กำลังเริ่มตัวตรวจจับท่าทาง…');
  const fs=await mp.FilesetResolver.forVisionTasks(base+'wasm');
  return mp.PoseLandmarker.createFromOptions(fs,{baseOptions:{modelAssetBuffer:buf,delegate:'CPU'},runningMode:'IMAGE',numPoses:6,minPoseDetectionConfidence:.4,minPosePresenceConfidence:.4});
}
export function getDetector(onProgress){return detP||(detP=loadDetector(onProgress).catch(e=>{detP=null;throw e}))}
const MAP={nose:0,ls:11,rs:12,le:13,re:14,lw:15,rw:16,lh:23,rh:24,lk:25,rk:26,la:27,ra:28};
/** All people in img, left to right: [{kp, ang, cx}] */
export async function detectAll(img){
  const d=await getDetector();const r=d.detect(img);const W=img.naturalWidth||img.width,H=img.naturalHeight||img.height;const out=[];
  (r.landmarks||[]).forEach((L,i)=>{const k={};
    for(const n in MAP){const p=L[MAP[n]];if(p&&(p.visibility==null||p.visibility>.4))k[n]=[p.x*W,p.y*H]}
    if(!k.ls||!k.rs)return;
    k.lh=k.lh||[L[23].x*W,L[23].y*H];k.rh=k.rh||[L[24].x*W,L[24].y*H];
    out.push({kp:k,ang:camera(L,r.worldLandmarks&&r.worldLandmarks[i],k),cx:(k.ls[0]+k.rs[0])/2});
  });
  return out.sort((a,b)=>a.cx-b.cx);
}
