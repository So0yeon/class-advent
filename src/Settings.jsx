import {useState} from 'react';
import {uid,remaining,daysLeft,active,GIFT_PRESETS,DEFAULT_GIFTS,toGift,defaultGifts,giftUsed,giftLeft,calendarLeft} from './store';
import {hardReload,resetAndReload} from './update';

export default function Settings({s,setS,back}){
  const [tab,setTab]=useState('class'),[bulk,setBulk]=useState(''),[hol,setHol]=useState(''),[sel,setSel]=useState(()=>new Set());
  const up=p=>setS(x=>({...x,...p})),ask=(m,f)=>confirm(m)&&f();
  const doneIds=new Set(active(s).map(h=>h.studentId));
  const addStudents=()=>{const n=bulk.split('\n').map(t=>t.trim()).filter(Boolean);if(!n.length)return;up({students:[...s.students,...n.map(name=>({id:uid(),name}))]});setBulk('')};
  const setGift=(id,p)=>up({gifts:s.gifts.map(g=>g.id===id?{...g,...p}:g)});
  const pickBg=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{const k=Math.min(1,1920/im.width),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);up({bg:c.toDataURL('image/jpeg',.8)})};im.src=URL.createObjectURL(f)};
  const dl=daysLeft(s);

  // 학생 선택 · 일괄 삭제
  const ids=s.students.map(x=>x.id),selN=ids.filter(id=>sel.has(id)).length,allOn=ids.length>0&&selN===ids.length;
  const toggle=id=>setSel(p=>{const n=new Set(p);n.has(id)?n.delete(id):n.add(id);return n});
  const toggleAll=()=>setSel(allOn?new Set():new Set(ids));
  const delSelected=()=>ask(`선택한 학생 ${selN}명을 삭제할까요?`,()=>{up({students:s.students.filter(x=>!sel.has(x.id))});setSel(new Set())});
  const delAll=()=>ask(`학생 ${ids.length}명을 모두 삭제할까요?\n(추첨 기록은 그대로 남아요)`,()=>{up({students:[]});setSel(new Set())});

  // 선물 후보
  const have=new Set(s.gifts.map(g=>g.name.trim()));
  const groups=[{group:'⭐ 기본 선물',items:DEFAULT_GIFTS},...GIFT_PRESETS];
  const addPreset=it=>up({gifts:[...s.gifts,toGift(it)]});
  const resetAll=()=>ask('학생·선물·추첨 기록 등 모든 데이터를 지우고 처음 화면으로 돌아갈까요?\n되돌릴 수 없어요.',resetAndReload);
  const named=s.gifts.filter(g=>g.name.trim()),unlimited=named.some(g=>g.max===''||g.max==null);
  const leftTotal=named.reduce((a,g)=>a+giftLeft(s,g),0),need=remaining(s).length;
  const setMax=(id,v)=>setGift(id,{max:v===''?'':Math.max(0,Math.min(999,parseInt(v)||0))});

  return <div className="panel settings">
    <div className="srow"><h2>⚙ 선생님 설정</h2>
      <span className="inl"><button className="btn sm ghost" onClick={hardReload} title="데이터는 그대로 두고 최신 버전으로 새로 불러와요">🔄 새로고침</button><button className="btn sm danger" onClick={resetAll} title="모든 데이터를 지우고 새로고침해요">🧹 전체 초기화</button><button className="btn" onClick={back}>← 돌아가기</button></span></div>
    <div className="tabs">{[['class','학급'],['gift','선물'],['log','추첨 관리']].map(([k,l])=><button key={k} className={tab===k?'on':''} onClick={()=>setTab(k)}>{l}</button>)}</div>

    {tab==='class'&&<div className="cols">
      <section><label>학급 이름<input value={s.className} onChange={e=>up({className:e.target.value})}/></label>
        <label>이벤트 제목<input value={s.title} onChange={e=>up({title:e.target.value})}/></label>
        <label>목표 날짜<input type="date" value={s.target} onChange={e=>up({target:e.target.value})}/></label>
        <label>카운트다운 문구<span className="inl dl"><input value={s.dLabel} placeholder="크리스마스" onChange={e=>up({dLabel:e.target.value})}/><span className="dlx">까지 N일 남았어요</span></span></label>
        <div className="seg" role="radiogroup" aria-label="남은 날 계산 방식">{[['school','학교 가는 날만'],['calendar','달력 날짜 그대로']].map(([k,l])=><button key={k} role="radio" aria-checked={s.countMode===k} className={s.countMode===k?'on':''} onClick={()=>up({countMode:k})}>{l}</button>)}</div>
        <p className="note">{s.countMode==='calendar'?`오늘부터 목표일까지 달력상 ${calendarLeft(s)}일이에요.`:`주말·공휴일을 빼고 학교 가는 날 ${dl}일이에요 (오늘 포함).`}</p>
        <label className="chk"><input type="checkbox" checked={s.skipWeekend} onChange={e=>up({skipWeekend:e.target.checked})}/> 주말 제외</label>
        <label>제외할 공휴일·휴업일<span className="inl"><input type="date" value={hol} onChange={e=>setHol(e.target.value)}/><button className="btn sm" onClick={()=>{if(hol&&!s.holidays.includes(hol))up({holidays:[...s.holidays,hol].sort()});setHol('')}}>추가</button></span></label>
        <div className="tags">{s.holidays.map(h=><span key={h} className="chip">{h} <a onClick={()=>up({holidays:s.holidays.filter(x=>x!==h)})}>✕</a></span>)}</div>
        <label>배경 이미지<input type="file" accept="image/*" onChange={pickBg}/></label>
        {s.bg&&<button className="btn sm ghost" onClick={()=>up({bg:''})}>배경 이미지 제거</button>}
        <p className="note">남은 영업일 {dl}일 / 학생 {s.students.length}명{s.students.length>dl&&' ⚠ 영업일이 부족해요'}</p></section>
      <section><label>학생 추가 (줄바꿈으로 여러 명)<textarea rows="4" value={bulk} onChange={e=>setBulk(e.target.value)}/></label><button className="btn sm" onClick={addStudents}>학생 추가</button>
        {ids.length>0&&<div className="bulkbar">
          <label className="chk"><input type="checkbox" checked={allOn} onChange={toggleAll}/> 전체 선택</label>
          <span className="inl"><button className="btn sm danger" disabled={!selN} onClick={delSelected}>선택 삭제{selN?` (${selN})`:''}</button><button className="btn sm ghost" onClick={delAll}>모두 삭제</button></span>
        </div>}
        <div className="list">{s.students.map(st=><div key={st.id} className={`item ${sel.has(st.id)?'picked':''}`}>
          <input type="checkbox" checked={sel.has(st.id)} onChange={()=>toggle(st.id)} aria-label={`${st.name} 선택`}/>
          <input value={st.name} onChange={e=>up({students:s.students.map(x=>x.id===st.id?{...x,name:e.target.value}:x)})}/>
          {doneIds.has(st.id)&&<span className="got" title="이미 선물을 받았어요">🎁</span>}
          <a onClick={()=>ask(`${st.name} 학생을 삭제할까요?`,()=>up({students:s.students.filter(x=>x.id!==st.id)}))}>삭제</a></div>)}</div>
        <p className="note">남은 학생 {remaining(s).length}명 · 🎁 = 이미 받은 학생</p></section></div>}

    {tab==='gift'&&<div className="cols giftcols">
      <section>
        <div className="srow"><b className="sub">우리 반 선물 {s.gifts.length}개</b>
          <span className="inl"><button className="btn sm" onClick={()=>up({gifts:[...s.gifts,{id:uid(),emoji:'🎁',name:'',desc:''}]})}>+ 직접 만들기</button>
          <button className="btn sm ghost" onClick={()=>ask('선물 목록을 기본 선물 6개(횟수 포함)로 되돌릴까요?',()=>up({gifts:defaultGifts()}))}>기본으로</button></span></div>
        <div className="list tall">{s.gifts.length?s.gifts.map(g=><div key={g.id} className="item"><input className="em" value={g.emoji} onChange={e=>setGift(g.id,{emoji:e.target.value})}/><input value={g.name} placeholder="선물 이름" autoFocus={!g.name} onChange={e=>setGift(g.id,{name:e.target.value})}/><input value={g.desc} placeholder="설명 (선택)" onChange={e=>setGift(g.id,{desc:e.target.value})}/><span className="cnt" title="나올 수 있는 횟수 (비우면 무제한)"><input type="number" min="0" inputMode="numeric" value={g.max??''} placeholder="∞" onChange={e=>setMax(g.id,e.target.value)}/><small>{giftUsed(s,g)}번 나옴</small></span><a onClick={()=>ask(`'${g.name||'이름 없는 선물'}' 선물을 삭제할까요?`,()=>up({gifts:s.gifts.filter(x=>x.id!==g.id)}))}>삭제</a></div>):<em>선물이 없어요. 오른쪽 후보를 누르거나 직접 만들어 주세요.</em>}</div>
        <p className="note">숫자 칸 = 그 선물이 나올 수 있는 횟수예요. 비워 두면(∞) 무제한이에요.{!unlimited&&named.length>0&&<> 남은 선물 <b>{leftTotal}</b>개 / 남은 학생 <b>{need}</b>명{leftTotal<need&&<span className="bad"> ⚠ 선물이 {need-leftTotal}개 부족해요</span>}</>}</p>
      </section>
      <section className="presets"><b className="sub">선물 후보 <small>눌러서 추가</small></b>
        {groups.map(gr=><div key={gr.group}><div className="pg">{gr.group}</div><div className="tags">{gr.items.map(it=>{const on=have.has(it[1]);
          return <button key={it[1]} className={`pchip ${on?'on':''}`} disabled={on} onClick={()=>addPreset(it)} title={it[2]}>{it[0]} {it[1]}{on&&' ✓'}</button>})}</div></div>)}
        <p className="note">추첨할 때 목록에서 무작위로 하나가 뽑혀요.</p>
      </section></div>}

    {tab==='log'&&<section><div className="list tall">{s.history.length?s.history.map(h=><div key={h.id} className={`item ${h.cancelled?'off':''}`}><span>{h.date}</span><b>{h.studentName}</b><span>{h.giftEmoji} {h.giftName}</span>
        <a onClick={()=>ask(h.cancelled?'이 결과를 복구할까요?':'이 결과를 취소할까요? 해당 학생은 다시 추첨 대상이 됩니다.',()=>up({history:s.history.map(x=>x.id===h.id?{...x,cancelled:!x.cancelled}:x)}))}>{h.cancelled?'복구':'취소'}</a></div>):<em>기록이 없어요</em>}</div>
      <div className="srow"><button className="btn sm danger" onClick={()=>ask('추첨 기록을 모두 초기화할까요?',()=>up({history:[]}))}>추첨 결과 초기화</button>
      <button className="btn sm danger" onClick={resetAll}>전체 데이터 초기화</button></div></section>}
    <p className="note">⚠ 모든 데이터는 이 브라우저에만 저장됩니다. 브라우저 저장 공간을 지우면 사라질 수 있어요. (새로고침해도 데이터는 그대로예요)</p>
  </div>;
}
