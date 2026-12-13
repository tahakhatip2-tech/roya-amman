import { createContext,useContext,useCallback,type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
export type Language='ar'|'en';
export type AppSession={user:User|null;language:Language;setLanguage:(l:Language)=>void;dark:boolean;setDark:(d:boolean)=>void};
const Context=createContext<AppSession>({user:null,language:'ar',setLanguage:()=>{},dark:false,setDark:()=>{}});
export function PlatformProvider({value,children}:{value:AppSession;children:ReactNode}){return <Context.Provider value={value}>{children}</Context.Provider>}
export const usePlatform=()=>useContext(Context);
export function useText(){const {language}=usePlatform();return useCallback((ar:string,en:string)=>language==='ar'?ar:en,[language]);}
