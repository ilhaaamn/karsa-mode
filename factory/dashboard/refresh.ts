import type {Task} from './app'

// An unchanged journal sends no further notifications after a failed fetch.
export function subscribe(archived:boolean, publish:(tasks:Task[])=>void, online:(live:boolean)=>void){
 const feed=new EventSource('/api/events')
 let generation=0
 let retry:ReturnType<typeof setTimeout>|undefined
 async function load(){
  clearTimeout(retry)
  const current=++generation
  try{
   const response=await fetch('/api/tasks?archived='+archived)
   if(!response.ok) throw new Error()
   const data=await response.json()
   if(!Array.isArray(data)||data.some(t=>!t?.id||!Array.isArray(t.events))) throw new Error()
   if(current===generation){publish(data);online(true)}
  }catch{
   if(current!==generation)return
   online(false)
   retry=setTimeout(load,3000)
  }
 }
 feed.onmessage=load
 feed.onerror=()=>{generation++;clearTimeout(retry);online(false)}
 return ()=>{generation++;clearTimeout(retry);feed.close()}
}
