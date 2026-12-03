const KEY='class-advent-v1';
export const uid=()=>Math.random().toString(36).slice(2,9);
export const ymd=(d=new Date())=>{const z=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`};
const base=()=>({init:true,className:'5학년 1반',title:'우리 반 크리스마스 어드벤트',target:`${new Date().getFullYear()}-12-24`,holidays:[],skipWeekend:true,dLabel:'크리스마스',countMode:'school',bg:'',students:[],gifts:[],history:[]});
// 기본 선물: 어느 교실에나 있을 만한 것들
// 네 번째 값 = 나올 수 있는 횟수 (기본 24명에 맞춰 합계 24)
export const DEFAULT_GIFTS=[['🐻','젤리','말랑말랑 곰젤리',5],['🍬','사탕','달콤한 사탕',5],['🍫','초콜릿','달콤한 초콜릿',5],['🎵','신청곡 틀기','점심시간에 내 노래!',3],['🍱','급식 우선권','급식 줄 맨 앞으로',3],['✏️','연필','반짝이는 새 연필',3]];
// 추가 후보 (설정 > 선물에서 눌러서 추가)
export const GIFT_PRESETS=[
  {group:'🎟️ 특권형',items:[['🧹','청소 면제권','오늘 청소는 쉬어요'],['🎨','칠판 그림 그리기','쉬는 시간에 칠판을 내 마음대로'],['🥇','줄 맨 앞에 서기','하루 동안 맨 앞자리'],['🎲','놀이시간 게임 고르기','오늘 놀이는 내가 정해요']]},
  {group:'🍬 간식형',items:[['🍪','쿠키','바삭바삭 쿠키'],['🧃','음료수','시원한 음료수']]},
  {group:'✏️ 학용품형',items:[['📒','미니 수첩','나만의 작은 수첩'],['🧽','지우개','깨끗하게 지워요'],['🔖','책갈피','읽던 곳을 표시해요']]},
];
export const toGift=([emoji,name,desc,max])=>({id:uid(),emoji,name,desc,max:max??''});
export const defaultGifts=()=>DEFAULT_GIFTS.map(toGift);
export const demo=()=>({...base(),students:Array.from({length:24},(_,i)=>({id:uid(),name:`${i+1}번`})),gifts:defaultGifts()});
export const empty=()=>({...base(),className:'우리 반',gifts:defaultGifts()});
export const load=()=>{let d={};try{d=JSON.parse(localStorage.getItem(KEY))||{}}catch{}return {...base(),init:false,...d}};export const save=s=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{alert('저장 공간이 부족합니다. 배경 이미지를 작은 파일로 바꿔 주세요.')}};
export const clearAll=()=>localStorage.removeItem(KEY);
export const isSchoolDay=(s,d=new Date())=>!((s.skipWeekend&&[0,6].includes(d.getDay()))||s.holidays.includes(ymd(d)));
export const daysLeft=s=>{let n=0;const d=new Date();d.setHours(0,0,0,0);const e=new Date(s.target+'T00:00:00');for(;d<=e;d.setDate(d.getDate()+1))if(isSchoolDay(s,d))n++;return n};
export const active=s=>s.history.filter(h=>!h.cancelled);
export const remaining=s=>{const done=new Set(active(s).map(h=>h.studentId));return s.students.filter(x=>!done.has(x.id))};
// 선물 횟수: max가 비어 있으면 무제한
export const giftUsed=(s,g)=>active(s).filter(h=>h.giftId?h.giftId===g.id:h.giftName===g.name).length;
export const giftLeft=(s,g)=>g.max===''||g.max==null?Infinity:Math.max(0,g.max-giftUsed(s,g));
export const availableGifts=s=>s.gifts.filter(g=>g.name.trim()&&giftLeft(s,g)>0);
export const calendarLeft=s=>{const d=new Date();d.setHours(0,0,0,0);const e=new Date(s.target+'T00:00:00');return isNaN(e)?0:Math.max(0,Math.round((e-d)/864e5))};
