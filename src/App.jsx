import {useEffect,useRef,useState} from 'react';
import Confetti from './Confetti';
import Settings from './Settings';
import {hasUpdate,hardReload} from './update';
import {load,save,demo,empty,daysLeft,active,remaining,isSchoolDay,uid,ymd,availableGifts,calendarLeft} from './store';
const WD=['일','월','화','수','목','금','토'];
const prettyDate=t=>{const d=new Date(t+'T00:00:00');return isNaN(d)?{md:t,wd:''}:{md:`${d.getMonth()+1}월 ${d.getDate()}일`,wd:WD[d.getDay()]+'요일'}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const flakes=Array.from({length:45},(_,i)=>({l:(i*37)%100,d:8+(i*7)%10,s:(i*3)%9,z:3+(i%5)*2}));
// 전구 줄: 세 번 늘어지는 전선(Q 곡선) 위에 전구를 정확히 매단다
const BULBS=24,SWAGS=3;
const bulbs=Array.from({length:BULBS},(_,i)=>{const x=(i+.5)/BULBS,t=(x*SWAGS)%1;return {x:x*100,y:2+88*t*(1-t),c:i%4,d:(i*.37)%1.6}});
const wire='M0 2'+Array.from({length:SWAGS},(_,k)=>` Q${k*100+50} 46 ${k*100+100} 2`).join('');

function Lights(){
  return <div className="lights" aria-hidden="true">
    <svg viewBox="0 0 300 34" preserveAspectRatio="none"><path d={wire}/></svg>
    {bulbs.map((b,i)=><i key={i} className={`bulb c${b.c}`} style={{left:b.x+'%',top:b.y+'px',animationDelay:b.d+'s'}}/>)}
  </div>;
}
function Scene(){
  return <div className="scene" aria-hidden="true">
    <i className="moon"/>
    <i className="tree t1"/><i className="tree t2"/><i className="tree t3"/><i className="tree t4"/><i className="tree t5"/>
    <i className="hill h1"/><i className="hill h2"/>
  </div>;
}
function Snow(){
  return <div className="snow" aria-hidden="true">{flakes.map((f,i)=><i key={i} style={{left:f.l+'%',width:f.z,height:f.z,animationDuration:f.d+'s',animationDelay:-f.s+'s'}}/>)}</div>;
}

export default function App(){
  const [s,setS]=useState(load),[view,setView]=useState('main'),[phase,setPhase]=useState('idle');
  const [upd,setUpd]=useState(false),[name,setName]=useState(''),[res,setRes]=useState(null),[fire,setFire]=useState(0),lock=useRef(false);
  useEffect(()=>{save(s)},[s]);
  useEffect(()=>{const c=()=>hasUpdate().then(v=>v&&setUpd(true));c();const t=setInterval(c,10*60*1000);return()=>clearInterval(t)},[]);
  const gifts=s.init?availableGifts(s):[];
  const left=remaining(s),dl=s.init?daysLeft(s):0,today=ymd();
  const done=s.init&&active(s).some(h=>h.date===today);
  const why=!s.students.length?'학생 명단을 등록해 주세요':!s.gifts.some(g=>g.name.trim())?'선물을 등록해 주세요':!gifts.length?'남은 선물이 없어요 · 설정에서 선물 횟수를 늘려 주세요':!left.length?'모든 학생이 추첨되었어요 🎉':!isSchoolDay(s)?'오늘은 쉬는 날이에요':done?'오늘의 추첨은 이미 끝났어요':'';
  const draw=async()=>{
    if(lock.current||why)return;lock.current=true;
    const w=left[Math.random()*left.length|0],g=gifts[Math.random()*gifts.length|0];
    setPhase('shake');await wait(1400);setPhase('spin');
    for(let n=0;n<26;n++){setName(left[Math.random()*left.length|0].name);await wait(60+n*n*.35)}
    setName(w.name);setPhase('pick');await wait(1100);setPhase('open');await wait(1300);
    const rec={id:uid(),date:today,studentId:w.id,studentName:w.name,giftId:g.id,giftName:g.name,giftEmoji:g.emoji||'🎁',giftDesc:g.desc||''};
    setS(p=>({...p,history:[...p.history,rec]}));setRes(rec);setPhase('reveal');
    setFire(f=>f+1);setTimeout(()=>setFire(f=>f+1),700);
  };
  const close=()=>{setPhase('idle');setRes(null);setName('');lock.current=false};
  const busy=phase!=='idle'&&phase!=='reveal';
  if(!s.init)return <div className="stage"><Scene/><Snow/><Lights/>
    <div className="panel welcome">
      <div className="wtree">🎄</div>
      <h1>우리 반 어드벤트</h1>
      <p>매일 한 명의 주인공에게<br/>작은 선물이 도착해요 ✨</p>
      <button className="btn" onClick={()=>setS(demo())}>기본 설정으로 시작 (1번~24번)</button>
      <button className="btn ghost" onClick={()=>setS(empty())}>빈 학급으로 시작</button>
    </div></div>;
  if(view==='settings')return <div className="stage"><Scene/><Lights/><Settings s={s} setS={setS} back={()=>setView('main')}/></div>;
  const hist=active(s).slice().reverse();
  const pct=s.students.length?active(s).length/s.students.length*100:0;
  return <div className={`stage ${s.bg?'custom':''}`} style={s.bg?{'--bg':`url(${s.bg})`}:undefined}>
    <Scene/><Snow/><Lights/>
    <div className={`dim ${busy?'on':''}`}/>
    {upd&&!busy&&<button className="update" onClick={hardReload}>✨ 새 버전이 나왔어요 · 눌러서 새로고침</button>}
    <header className="panel top">
      <div className="ttl"><span className="cls">{s.className}</span><h1>{s.title}</h1></div>
      <div className="meta">
        <div className="days">{s.dLabel?.trim()&&<small>{s.dLabel.trim()}까지</small>}<b>{s.countMode==='calendar'?calendarLeft(s):dl}</b><small>일 남았어요</small></div>
        {(()=>{const p=prettyDate(s.target);return <div className="tgt"><small>목표일</small><b>{p.md}</b>{p.wd&&<span>{p.wd}</span>}</div>})()}
      </div>
      {!busy&&<button className="gear" onClick={()=>setView('settings')} title="선생님 설정">⚙ 설정</button>}
    </header>
    {s.students.length>dl&&<div className="warn">⚠ 남은 학교 영업일({dl}일)이 학생 수({s.students.length}명)보다 적어요</div>}
    <main className="center">
      <div className={`box ${phase} ${busy?'active':''}`}>
        {Array.from({length:14},(_,i)=><b key={i} className="sp" style={{'--a':`${i*360/14}deg`,'--d':`${i*.07}s`}}/>)}
        <div className="glow"/><div className="lid"><i/></div><div className="body"><i/></div>
      </div>
      <div className="slot">{(phase==='spin'||phase==='pick'||phase==='open')?<span className={phase==='pick'?'locked':''}>{name}</span>:<span className="hint">선물을 기다리는 친구 <b>{left.length}</b>명</span>}</div>
      <button className="btn big" disabled={!!why||phase!=='idle'} onClick={draw}>{phase==='idle'?'🎁 오늘의 추첨':'두근두근…'}</button>
      <div className="why">{why||'버튼을 눌러 오늘의 주인공을 만나보세요'}</div>
    </main>
    <footer className="panel bottom">
      <div className="prog"><span>🎅 <b>{active(s).length}</b> / {s.students.length}명 받았어요</span><div className="bar"><div style={{width:pct+'%'}}/></div></div>
      <div className="chips">{hist.length?hist.map(h=><span key={h.id} className="chip">{h.giftEmoji} <b>{h.studentName}</b> <small>{h.date.slice(5).replace('-','/')}</small></span>):<em>아직 선물을 받은 친구가 없어요</em>}</div>
    </footer>
    {phase==='open'&&<div className="flash"/>}
    {phase==='reveal'&&res&&<div className="reveal"><Snow/>
      <div className="star"><span>오늘의 주인공!</span></div>
      <div className="wname">{res.studentName}</div>
      <div className="gcard"><div className="gem">{res.giftEmoji}</div><div className="gname">{res.giftName}</div>{res.giftDesc&&<div className="gdesc">{res.giftDesc}</div>}</div>
      <button className="btn" onClick={close}>메리 크리스마스! 🎄</button></div>}
    <Confetti fire={fire}/>
  </div>;
}
