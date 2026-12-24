import {useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {ProjectFilter} from './ProjectFilter'
import {loadProjects,saveProjects} from './projects'
import {SpecDocument} from './SpecDocument'
import {TaskActions} from './TaskActions'
import './style.css'

type Entry={type:string,created:string,candidate:string,spec_version:number,skill:string,event_id:string,payload:Record<string,unknown>}
type Task={archived:boolean,spec_version:number,integration_path:string,id:string,title:string,status:string,stage:string,agent:string,repo:string,detail:string,
  base_branch:string,base_commit:string,branch:string,worktree:string,candidate:string,integration:string,updated:string,created:string,events:Entry[]}
const lanes:Record<string,string[]>={
  Running:['Allocated','Running'],Waiting:['Blocked','Waiting','Interrupted'],Review:['Review'],
  Integration:['Queued','Preparing','Integrating','Promoting'],Done:['Done'],Cancelled:['Cancelled']}
const tabs:Record<string,string[]>={Overview:[],Spec:['spec'],Decisions:['decision'],Reviews:['review','finding'],Evidence:['gate','evidence'],Git:[],Timeline:[]}
const pages=['Overview','Board','Projects','Decisions','Reviews','Worktrees','Merge queue','Inbox','Archived']
const project=(t:Task)=>t.repo.split('/').pop()||t.repo
const count=(n:number)=>n+' task'+(n===1?'':'s')
const time=(value:string)=>new Date(value.replace(' ','T')+'Z').toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})
const isReport=(page:string)=>page==='Reviews'||page==='Decisions'
const entries=(t:Task,tab:string)=>t.events.filter(e=>!tabs[tab]?.length||tabs[tab].includes(e.type.split('.')[0]))
const unique=(s:string[])=>[...new Set(s)]
function App(){
 const [tasks,set]=useState<Task[]>([]),[page,go]=useState('Board'),[live,online]=useState(false)
 const [message,notify]=useState('')
 const [revision,refresh]=useState(0)
 const archived=page==='Archived'
 const [status,byStatus]=useState('')
 const [selected,setSelected]=useState(loadProjects)
 const repo=selected.length>0
 function filter(paths:string[]){setSelected(paths);saveProjects(paths)}
 const [agent,who]=useState(''),[search,query]=useState('')
 const [key,select]=useState(''),[tab,show]=useState('Overview')
 useEffect(()=>{
   const feed=new EventSource('/api/events')
   let n=0
   feed.onmessage=async()=>{
     const i=++n
     try{
       const response=await fetch('/api/tasks?archived='+archived)
       if(!response.ok) throw new Error()
       const data=await response.json()
       if(n===i){set(data);online(true)}
     }catch{online(false)}
   }
   feed.onerror=()=>online(false)
   return ()=>{n++;feed.close()}
 },[archived,revision])
 const active=tasks.find(t=>t.id===key)
 useEffect(()=>{
   function close(e:KeyboardEvent){if(e.key==='Escape')select('')}
   window.addEventListener('keydown',close)
   return ()=>window.removeEventListener('keydown',close)
 },[])
 const list=tasks.filter(t=>(!status||t.status===status)&&(!repo||selected.includes(t.repo))&&(!agent||t.agent===agent)&&JSON.stringify(t).toLowerCase().includes(search.trim().toLowerCase()))
 function card(t:Task){
   return <button className="card" key={t.id} onClick={()=>{select(t.id);show(page in tabs?page:['Worktrees','Merge queue'].includes(page)?'Git':'Overview')}}>
    <small title={t.repo}>{project(t)} · {t.id.slice(-6)}</small>
    <strong>{t.title}</strong>
    <span className="pill">{t.status}{t.stage&&' · '+t.stage}</span> {t.agent}
    {t.detail&&<p className="line-clamp-2">{t.detail}</p>}
    <footer><span>{t.events.filter(e=>e.type==='stage.completed').length} stages completed</span>
    <time title={t.updated+' UTC'}>Updated {time(t.updated)}</time>
    Spec {t.spec_version?'v'+t.spec_version:'—'}　 Decisions {entries(t,'Decisions').length}　 Reviews {t.events.filter(e=>e.type==='review.completed').length}</footer>
   </button>
 }
 const rows=list.filter(t=>page==='Inbox'?lanes.Waiting.includes(t.status):page==='Merge queue'?lanes.Integration.includes(t.status):page==='Worktrees'?t.worktree||t.integration_path:!isReport(page)||entries(t,page).length)
 const projects=unique(rows.map(t=>t.repo)).sort()
 const clear=()=>{query('');filter([]);who('');byStatus('')}
 const extra=unique(rows.map(t=>t.status)).filter(s=>!Object.values(lanes).flat().includes(s))
 const columns:Record<string,string[]>=extra.length?{...lanes,Other:extra}:lanes
 return <>
  <header className="flex items-center gap-3"><b className="logo">K</b>Karsa Factory
   <small className="ml-auto">{live?'● Live':'○ Reconnecting'}　/　Local</small></header>
  <nav>{pages.map(p=><button key={p} aria-pressed={p===page} onClick={()=>{if((p==='Archived')!==archived){set([]);online(false)};go(p);notify('')}}>{p}</button>)}</nav>
  <main>
   {message&&<div role="status" className="mb-4 rounded-lg bg-emerald-50 p-3 break-words">
     <button className="float-right" onClick={()=>notify('')}>Dismiss</button>{message}
   </div>}
   <div className="flex flex-wrap gap-3 items-center mb-7"><h1 className="mr-auto">{page} <small>{count(rows.length)}</small></h1>
    <input type="search" aria-label="Search tasks and reports" placeholder="Search tasks and reports" value={search} onChange={e=>query(e.target.value)}/>
    <ProjectFilter tasks={tasks} selected={selected} change={filter}/>
    <select value={agent} aria-label="Agent" onChange={e=>who(e.target.value)}><option value="">All agents</option>{unique(tasks.map(t=>t.agent)).map(p=><option key={p}>{p}</option>)}</select>
    <select value={status} aria-label="Status" onChange={e=>byStatus(e.target.value)}><option value="">All statuses</option>{unique(tasks.map(t=>t.status)).sort().map(s=><option key={s}>{s}</option>)}</select>
    {(repo||agent||search||status)&&<button onClick={clear}>Clear filters</button>}
   </div>
   {page==='Overview'&&<p className="mb-5">{unique(list.map(t=>t.repo)).length} projects · {unique(list.map(t=>t.agent)).length} agents · {list.filter(t=>lanes.Waiting.includes(t.status)).length} waiting</p>}
   {!rows.length?<div className="empty"><strong>{!tasks.length&&!live?'Connecting to the local factory…':!tasks.length?(archived?'No archived tasks':'No tasks yet'):repo||agent||search||status?'No matching tasks':'No tasks in '+page}</strong>
     {!archived&&!tasks.length&&live&&<p>Start an <code>/orc</code> task to see its progress here.</p>}
     {!!tasks.length&&(repo||agent||search||status)&&<button onClick={clear}>Show all tasks in this view</button>}</div>:
    page==='Projects'?projects.map(path=>{
      const group=rows.filter(t=>t.repo===path)
      return <div key={path} className="project"><h2>{project(group[0])} <small>{count(group.length)}</small></h2>
      <small>{path}</small><div className="cards">{group.map(card)}</div></div>
    }):page==='Board'||page==='Overview'?<div className="flex gap-3 overflow-auto">
     {Object.entries(columns).map(([label,states],i)=>{
       const items=rows.filter(t=>states.includes(t.status))
       if(i===5&&!items.length)return null
       return <section key={label}><h2><i style={{background:['#3974dc','#da932b','#975ad2','#128785','#55a95c','#888','#64748b'][i]}}/>{label} <small>{items.length}</small></h2>
        {items.map(card)}{!items.length&&<div className="placeholder">No tasks</div>}</section>
     })}
   </div>:rows.map(t=><article key={t.id}>{card(t)}<div>{t.repo} · {t.status}
     {page==='Worktrees'&&<pre>{[t.worktree,t.integration_path].filter(Boolean).join('\n')}</pre>}
     {isReport(page)&&entries(t,page).reverse().map(e=><Report key={e.event_id} task={t} e={e}/>)}</div></article>)}

  </main>
  {active&&<div className="overlay" onClick={()=>select('')}><aside className={tab==='Spec'?'spec-drawer':''} role="dialog"  aria-label="Task details" onClick={e=>e.stopPropagation()}>
    <button className="float-right" onClick={()=>select('')}>Close ×</button><small>{active.id} · {active.status}</small><h1>{active.title}</h1>
    {['Done','Cancelled'].includes(active.status)&&<TaskActions key={active.id} id={active.id} archived={active.archived}
      done={text=>{select('');notify(text);refresh(v=>v+1)}}/>}
    <nav>{Object.keys(tabs).map(p=><button key={p} aria-pressed={tab===p} onClick={()=>show(p)}>{p}</button>)}</nav>
    {tab==='Overview'?<pre>{[active.repo,'Agent · '+active.agent,'Stage · '+(active.stage||'—'),active.detail,'Started '+time(active.created),'Updated '+time(active.updated),...active.events.filter(e=>e.type.startsWith('stage.')).reverse().map(e=>time(e.created)+' · '+e.skill+' · '+e.type.split('.')[1])].join('\n')}</pre>:
    tab==='Spec'?<Specifications task={active}/>:
    tab==='Git'?<pre>{['base_branch','base_commit','branch','worktree','candidate','integration_path','integration'].map(k=>k+'   '+(active[k as keyof Task]||'—')).join('\n')}</pre>:
    entries(active,tab).length?entries(active,tab).slice().reverse().map(e=><Report key={e.event_id} task={active} e={e}/>):<p>No records yet.</p>}
  </aside></div>}
 </>
}
function Specifications({task}: {task: Task}) {
 const events = entries(task, 'Spec')
 const versions = unique(events.map(e => String(e.spec_version))).sort((a,b) => Number(b)-Number(a))
 if (!versions.length) return <p>No specification recorded.</p>
 return <div key={task.id}>{versions.map((version, index) => {
   const records = events.filter(e => String(e.spec_version) === version)
   const submitted = records.find(e => e.type === 'spec.submitted')
   const restored = records.find(e => e.type === 'spec.reconstructed')
   const approvals = records.filter(e => e.type === 'spec.approved')
   const document = restored || submitted
   const content = <>
     <div className="spec-meta">
       <b>Specification v{version}</b>
       <span className={approvals.length ? 'pill' : ''}>
         {approvals.length ? (restored ? 'Original scope approved' : 'Approved') : 'No approval recorded'}
       </span>
       {document && <small>{time(document.created)}</small>}
     </div>
     {document && <SpecDocument source={String(document.payload.text ?? '')}/>}
     {restored && submitted && <details><summary>Original recorded submission</summary>
       <SpecDocument source={String(submitted.payload.text ?? '')}/>
     </details>}
     {approvals.map(e => <div key={e.event_id} className="spec-approval">
       <b>Approval recorded · {time(e.created)}</b>
       <p>{String(e.payload.text ?? '')}</p>
     </div>)}
   </>
   return index === 0 ? <div key={version}>{content}</div>
     : <details key={version}><summary>Earlier specification v{version}</summary>{content}</details>
 })}</div>
}

function Report({e,task}:{e:Entry,task:Task}){
 const previous=e.spec_version<task.spec_version
 const other=e.candidate&&task.candidate&&e.candidate!==task.candidate&&e.candidate!==task.integration
 return <section className="report"><strong>{e.type==='review.completed'?String(e.payload.reviewer)+' · '+String(e.payload.verdict):e.type.replace('.',' ')} {e.skill&&' · '+e.skill}</strong>
 <small title={e.created+' UTC'}>{time(e.created)} · {e.spec_version?'Spec v'+e.spec_version:'No spec'} {previous&&' · Earlier spec'} {other&&' · Other candidate'}</small>
 {e.candidate&&<code className="block">{e.candidate}</code>}
 {Object.entries(e.payload).map(([k,v])=>e.type.startsWith('spec.')&&k==='text'&&typeof v==='string'
   ? <SpecDocument key={k} source={v}/>
   : <pre key={k}><b>{k} </b>{typeof v==='string'?v:JSON.stringify(v,null,2)}</pre>)}</section>
}
createRoot(document.getElementById('root')!).render(<App/>)
