import {useEffect,useState} from "react";import {api} from "../services/api";import type {Participant} from "../types";import ParticipantPicker from "../components/ParticipantPicker";
function useParticipants(){const [items,setItems]=useState<Participant[]>([]);useEffect(()=>{api.participants().then(setItems).catch(()=>{});},[]);return items;}
export function Attendance(){const items=useParticipants();const [marked,setMarked]=useState<Record<number,boolean>>({});const [msg,setMsg]=useState("");useEffect(()=>{setMarked(Object.fromEntries(items.map(p=>[p.id,Boolean(p.attended)])));},[items]);async function toggle(id:number,v:boolean){try{await api.attendance(id,v);setMarked(s=>({...s,[id]:v}));setMsg("Посещаемость сохранена");}catch(e){setMsg(e instanceof Error?e.message:"Ошибка");}}return <><Heading title="Посещаемость" desc="Отметьте присутствие участников."/><div className="panel"><div className="table-wrap"><table><thead><tr><th>Участник</th><th>Группа</th><th>Присутствие</th></tr></thead><tbody>{items.map(p=><tr key={p.id}><td>{p.fullName}</td><td>{p.groupName||"—"}</td><td><label className="switch"><input type="checkbox" checked={!!marked[p.id]} onChange={e=>toggle(p.id,e.target.checked)}/><span>Присутствует</span></label></td></tr>)}</tbody></table></div>{msg&&<p className="success">{msg}</p>}</div></>}
export function GateScore({kind}:{kind:"simulator"|"flights"}){const items=useParticipants();const [id,setId]=useState(0),[gates,setGates]=useState(""),[msg,setMsg]=useState("");async function save(e:React.FormEvent){e.preventDefault();try{await api.score(kind,id,Number(gates));setMsg("Результат сохранён");setGates("");}catch(e){setMsg(e instanceof Error?e.message:"Ошибка сохранения");}}return <><Heading title={kind==="simulator"?"Результаты симулятора":"Результаты реальных полётов"} desc="Введите количество успешно пройденных ворот."/><form className="panel form-panel" onSubmit={save}><label>Участник</label><ParticipantPicker items={items} value={id} onChange={setId}/><label>Количество ворот</label><input type="number" min="0" max="10000" value={gates} onChange={e=>setGates(e.target.value)} required placeholder="Например, 12"/><button className="btn btn-primary" disabled={!id}>Сохранить результат</button>{msg&&<p className="success">{msg}</p>}</form></>}
export function Participants(){
 const [items,setItems]=useState<Participant[]>([]),[loading,setLoading]=useState(true);
 const [fullName,setFullName]=useState(""),[groupName,setGroupName]=useState(""),[search,setSearch]=useState("");
 const [editing,setEditing]=useState<number|null>(null),[msg,setMsg]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const [file,setFile]=useState<File|null>(null);
 async function refresh(){setLoading(true);try{setItems(await api.participants());}catch(e){setError(e instanceof Error?e.message:"Не удалось загрузить участников");}finally{setLoading(false);}}
 useEffect(()=>{void refresh();},[]);
 function resetForm(){setFullName("");setGroupName("");setEditing(null);}
 async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");setMsg("");try{
   if(editing===null){await api.createParticipant(fullName,groupName);setMsg("Участник добавлен");}
   else {await api.updateParticipant(editing,fullName,groupName);setMsg("Данные участника обновлены");}
   resetForm();await refresh();
  }catch(e){setError(e instanceof Error?e.message:"Не удалось сохранить участника");}finally{setBusy(false);}}
 function edit(p:Participant){setEditing(p.id);setFullName(p.fullName);setGroupName(p.groupName||"");setError("");setMsg("");window.scrollTo({top:0,behavior:"smooth"});}
 async function upload(){if(!file)return;setBusy(true);setError("");setMsg("");try{const text=await file.text();const lines=text.replace(/^\uFEFF/,"").split(/\r?\n/).filter(Boolean);const rows=lines.slice(1).map(line=>{const [name,...rest]=line.split(",");return {fullName:name.replace(/^"|"$/g,"").trim(),groupName:rest.join(",").replace(/^"|"$/g,"").trim()};}).filter(x=>x.fullName);const r=await api.importParticipants(rows);setMsg(`Импортировано/обновлено: ${r.imported}`);setFile(null);await refresh();}catch(e){setError(e instanceof Error?e.message:"Ошибка импорта");}finally{setBusy(false);}}
 const filtered=items.filter(p=>`${p.fullName} ${p.groupName||""}`.toLocaleLowerCase().includes(search.toLocaleLowerCase()));
 return <>
  <Heading title="Участники" desc="Добавляйте участников, исправляйте данные и управляйте общим списком соревнований."/>
  <form className="panel form-panel" onSubmit={save}>
   <div className="panel-head"><b>{editing===null?"Добавить участника":"Редактировать участника"}</b>{editing!==null&&<button type="button" className="btn btn-ghost" onClick={resetForm}>Отмена</button>}</div>
   <label htmlFor="participant-name">ФИО участника</label><input id="participant-name" value={fullName} onChange={e=>setFullName(e.target.value)} maxLength={160} required placeholder="Иванов Иван Иванович"/>
   <label htmlFor="participant-group">Группа</label><input id="participant-group" value={groupName} onChange={e=>setGroupName(e.target.value)} maxLength={80} placeholder="Например, ИС-21"/>
   <button className="btn btn-primary" disabled={busy||!fullName.trim()}>{busy?"Сохранение…":editing===null?"Добавить участника":"Сохранить изменения"}</button>
   {msg&&<p className="success">{msg}</p>}{error&&<p className="error">{error}</p>}
  </form>
  <div className="panel">
   <div className="panel-head"><div><b>Список участников</b><small>Всего: {items.length}</small></div><input className="participant-search" aria-label="Поиск участников" placeholder="Поиск по ФИО или группе" value={search} onChange={e=>setSearch(e.target.value)} style={{maxWidth:280}}/></div>
   {loading?<p className="muted">Загрузка списка…</p>:<div className="table-wrap"><table><thead><tr><th>ФИО</th><th>Группа</th><th>Действие</th></tr></thead><tbody>
    {filtered.map(p=><tr key={p.id}><td className="participant-name">{p.fullName}</td><td>{p.groupName||"—"}</td><td><button type="button" className="btn btn-ghost" onClick={()=>edit(p)}>Изменить</button></td></tr>)}
    {!filtered.length&&<tr><td colSpan={3} className="empty">{items.length?"Ничего не найдено":"Участников пока нет"}</td></tr>}
   </tbody></table></div>}
  </div>
  <div className="panel form-panel"><b>Импорт из CSV</b><p className="muted">Можно по-прежнему загрузить подготовленный список. Первая строка — заголовок: fullName,group.</p><input type="file" accept=".csv,text/csv" onChange={e=>setFile(e.target.files?.[0]||null)}/><button type="button" className="btn btn-ghost" disabled={!file||busy} onClick={upload}>Загрузить CSV</button></div>
 </>;
}
function Heading({title,desc}:{title:string;desc:string}){return <div className="page-heading"><div className="eyebrow">VOLUNTEER CONTROL</div><h1>{title}</h1><p>{desc}</p></div>}
