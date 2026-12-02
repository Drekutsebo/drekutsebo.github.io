import React,{createContext,useContext,useEffect,useState} from "react";
import {api} from "../services/api";
type AuthContextType={isVolunteer:boolean;loading:boolean;login:(p:string)=>Promise<void>;logout:()=>void};
const AuthContext=createContext<AuthContextType|null>(null);
export function AuthProvider({children}:{children:React.ReactNode}){
 const [isVolunteer,setVolunteer]=useState(false),[loading,setLoading]=useState(true);
 useEffect(()=>{api.me().then(()=>setVolunteer(true)).catch(()=>setVolunteer(false)).finally(()=>setLoading(false));},[]);
 async function login(p:string){await api.login(p);setVolunteer(true);}
 function logout(){api.logout();setVolunteer(false);}
 return <AuthContext.Provider value={{isVolunteer,loading,login,logout}}>{children}</AuthContext.Provider>;
}
export function useAuth(){const v=useContext(AuthContext);if(!v)throw new Error("useAuth must be used inside AuthProvider");return v;}
