import {Link} from "react-router-dom";
import {Trophy,ClipboardCheck,Users,Plane,Monitor,ArrowUpRight} from "lucide-react";
import {useEffect,useState} from "react";
import {api} from "../services/api";
import type {Participant} from "../types";
import {useAuth} from "../components/AuthProvider";

export default function Home(){
    const [rows,setRows]=useState<Participant[]>([]);
    const {isVolunteer}=useAuth();useEffect(()=>{api.leaderboard().then(setRows).catch(()=>{});},[]);
    return <>
        <div className="hero">
            <div className="eyebrow">FPV RACING · EVENT CONTROL</div>
            <h1>Соревнования<br/><span>начинаются здесь.</span></h1>
            <p>Единая система учёта участников, этапов и результатов соревнований FPV.</p>
            <Link className="btn btn-primary" to="/leaderboard">Открыть рейтинг <ArrowUpRight size={17}/></Link>
            
            <div className="hero-orbit orbit-one"/>

                <div className="hero-orbit orbit-two"/></div>
            
                <div className="stats-grid"><div className="stat-card">
                    <span>Участники</span><strong>{rows.length}</strong>
                    <small>В базе соревнований</small>
                </div>
            
                <div className="stat-card">
                        <span>Этапы</span><strong>03</strong><small>Тест · Симулятор · Полёт</small>
                </div>
               
                <div className="stat-card"><span>Режим</span><strong className="live">LIVE</strong>
                    <small>Общий рейтинг</small>
                </div>
            </div>

            <div className="section-head">
                   
                    <div>
                        <div className="eyebrow">НАВИГАЦИЯ</div><h2>Разделы системы</h2></div>
                    </div>
                    
                    <div className="tiles">
                                <Link to="/test" className="tile"><ClipboardCheck/><b>Тестирование</b>
                                <span>10 вопросов · 5 минут</span></Link><Link to="/leaderboard" className="tile">
                                <Trophy/><b>Общий рейтинг</b><span>Результаты всех этапов</span>
                                </Link>
                                    {isVolunteer&&<><Link to="/attendance" className="tile"><Users/>
                                        <b>Посещаемость</b><span>Отметка участников</span></Link><Link to="/simulator" className="tile"><Monitor/>
                                        <b>Симулятор</b><span>Учёт пройденных ворот</span></Link><Link to="/flights" className="tile"><Plane/>
                                        <b>Реальные полёты</b><span>Учёт результатов полётов</span></Link></>}
                    </div></>
}
