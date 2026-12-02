import type {Participant} from "../types";
export default function ParticipantPicker({items,value,onChange}:{items:Participant[];value:number|string;onChange:(v:number)=>void}){
 return <select value={value} onChange={e=>onChange(Number(e.target.value))}><option value="">Выберите участника</option>{items.map(p=><option key={p.id} value={p.id}>{p.fullName}{p.groupName?` · ${p.groupName}`:""}</option>)}</select>;
}
