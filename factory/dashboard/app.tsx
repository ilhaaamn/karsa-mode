import {TaskDrawer} from './TaskDrawer'
import {Timeline,time} from './Timeline'
import {useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {ProjectFilter} from './ProjectFilter'
import {loadProjects,saveProjects} from './projects'
import {SpecDocument} from './SpecDocument'
import {TaskActions} from './TaskActions'
import './style.css'

import {columns,integrating,lifecycle} from './lifecycle'
import {subscribe} from './refresh'

export type Entry={type:string,created:string,candidate:string,spec_version:number,skill:string,event_id:string,payload:Record<string,unknown>}
export type Task={archived:boolean,spec_version:number,integration_path:string,id:string,title:string,status:string,stage:string,agent:string,repo:string,detail:string,
  base_branch:string,base_commit:string,branch:string,worktree:string,candidate:string,integration:string,updated:string,created:string,events:Entry[]}
const tabs:Record<string,string[]>={Overview:[],Spec:['spec'],Decisions:['decision'],Reviews:['review','finding'],Evidence:['gate','evidence'],Git:[],Timeline:[]}
const pages=['Overview','Board','Projects','Decisions','Reviews','Worktrees','Merge queue','Inbox','Cancelled','Archived']
const project=(t:Task)=>t.repo.split('/').pop()||t.repo
const count=(n:number)=>n+' task'+(n===1?'':'s')
const isReport=(page:string)=>page==='Reviews'||page==='Decisions'
const entries=(t:Task,tab:string)=>t.events.filter(e=>!tabs[tab]?.length||tabs[tab].includes(e.type.split('.')[0]))
const unique=(s:string[])=>[...new Set(s)]
const parents = {
 Backlog:'Backlog', Planning:'Planning', Planned:'Planning',
 Implementation:'In Progress', Review:'In Progress', Integration:'In Progress', Done:'Done'
} as const
const parentColumns=unique(columns.map(lane=>parents[lane]))
const viewKey='karsa.board.view'
function loadView(){
 try{return localStorage.getItem(viewKey)==='Detailed'?'Detailed':'Parent'}
 catch{return 'Parent'}
}

function App(){
 const [view,setView]=useState(loadView)
 function chooseView(value:string){
   setView(value)
   try{localStorage.setItem(viewKey,value)}catch{/* Keep the session choice. */}
 }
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
 useEffect(()=>subscribe(archived,set,online),[archived,revision])
 const active=tasks.find(t=>t.id===key)
 useEffect(()=>{
   function close(e:KeyboardEvent){if(e.key==='Escape')select('')}
   window.addEventListener('keydown',close)
   return ()=>window.removeEventListener('keydown',close)
 },[])
 const list=tasks.filter(t=>(!status||t.status===status)&&(!repo||selected.includes(t.repo))&&(!agent||t.agent===agent)&&JSON.stringify(t).toLowerCase().includes(search.trim().toLowerCase()))
 const cards=list.map(t=>({...t,...lifecycle(t)}))
 const attention=cards.filter(t=>t.reason)
 function openTask(id:string){
   select(id)
   show(page in tabs?page:['Worktrees','Merge queue'].includes(page)?'Git':'Overview')
 }
 function card(t:typeof cards[number]){
   return <button className="card" key={t.id} onClick={()=>openTask(t.id)}>
    <small title={t.repo}>{project(t)} · {t.id.slice(-6)}</small>
    <strong>{t.title}</strong>
    {(page==='Overview'||page==='Board')&&view==='Parent'&&<span className="mr-2 font-semibold">{t.lane}</span>}
    <span className="pill"  data-status={t.badge}>{t.badge}</span> {t.stage&&t.stage+' · '} {t.agent}
    {t.detail&&<p className="line-clamp-2">{t.detail}</p>}
    <footer><span>{t.events.filter(e=>e.type==='stage.completed').length} stages completed</span>
    <time title={t.updated+' UTC'}>Updated {time(t.updated)}</time>
    Spec {t.spec_version?'v'+t.spec_version:'—'}　 Decisions {entries(t,'Decisions').length}　 Reviews {t.events.filter(e=>e.type==='review.completed').length}</footer>
   </button>
 }
 const board=page==='Board'||page==='Overview'
 const rows=page==='Inbox'?attention:cards.filter(t=>
   board?t.status!=='Cancelled':
   page==='Cancelled'?t.status==='Cancelled':
   page==='Merge queue'?integrating.includes(t.status):page==='Worktrees'?t.worktree||t.integration_path:!isReport(page)||entries(t,page).length)
 const projects=unique(rows.map(t=>t.repo)).sort()
 const clear=()=>{query('');filter([]);who('');byStatus('')}
 return <>
  <header className="flex items-center gap-3"><b className="logo">K</b>Karsa Factory
   <small className="ml-auto">{live?'● Live':'○ Reconnecting'}　/　Local</small></header>
  <nav>{pages.map(p=><button key={p} aria-pressed={p===page} onClick={()=>{if((p==='Archived')!==archived){set([]);online(false)};go(p);notify('')}}>{p}{p==='Inbox'&&!archived&&<span className="inbox-count">{attention.length}</span>}</button>)}</nav>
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
   {page==='Overview'&&<p className="mb-5">{unique(rows.map(t=>t.repo)).length} projects · {unique(rows.map(t=>t.agent)).length} agents · {attention.length} need attention</p>}
   {page==='Overview'&&attention.length>0&&<div className="attention" role="region" aria-label="Inbox">
     <h2>Inbox <span className="inbox-count">{attention.length}</span></h2>
     {attention.map(t=><button key={t.id} onClick={()=>openTask(t.id)}>
       <span><small>{project(t)} · {t.id.slice(-6)}</small><b className="block">{t.title}</b></span>
       <span>{t.lane} · {t.badge}</span>
       <span>{t.reason===t.badge?'Open task for details':t.reason}</span>
     </button>)}
   </div>}
   {board&&<div className="board-view" role="group" aria-label="Board view">
     {['Parent','Detailed'].map(value=><button key={value} aria-pressed={view===value}
       onClick={()=>chooseView(value)}>{value}</button>)}
   </div>}
   {!rows.length?<div className="empty"><strong>{!tasks.length&&!live?'Connecting to the local factory…':!tasks.length?(archived?'No archived tasks':'No tasks yet'):repo||agent||search||status?'No matching tasks':'No tasks in '+page}</strong>
     {!archived&&!tasks.length&&live&&<p>Start an <code>/orc</code> task to see its progress here.</p>}
     {!!tasks.length&&(repo||agent||search||status)&&<button onClick={clear}>Show all tasks in this view</button>}</div>:
    page==='Projects'?projects.map(path=>{
      const group=rows.filter(t=>t.repo===path)
      return <div key={path} className="project"><h2>{project(group[0])} <small>{count(group.length)}</small></h2>
      <small>{path}</small><div className="cards">{group.map(card)}</div></div>
    }):board?<div className="flex gap-3 overflow-auto">
     {(view==='Parent'?parentColumns:columns).map((label,i)=>{
       const items=rows.filter(t=>(view==='Parent'?parents[t.lane]:t.lane)===label)
       return <section key={label}><h2><i style={{background:['#3974dc','#da932b','#975ad2','#128785','#55a95c','#888','#64748b'][i]}}/>{label} <small>{items.length}</small></h2>
        {items.map(card)}{!items.length&&<div className="placeholder">No tasks</div>}</section>
     })}
   </div>:rows.map(t=><article key={t.id}>{card(t)}<div>{page==='Inbox'&&<><strong>{t.lane} · {t.badge}</strong><p>{t.reason}</p></>}{t.repo} · {t.status}
     {page==='Worktrees'&&<pre>{[t.worktree,t.integration_path].filter(Boolean).join('\n')}</pre>}
     {isReport(page)&&<Timeline task={t} rows={entries(t,page)}/>}</div></article>)}

  </main>
  <TaskDrawer spec={tab==='Spec'} close={()=>select('')}>{active&&<aside className={tab==='Spec'?'spec-drawer':''} role="dialog" aria-label="Task details">
    <button className="float-right" onClick={()=>select('')}>Close ×</button><small>{active.id} · {active.status}</small><h1>{active.title}</h1>
    {['Done','Cancelled'].includes(active.status)&&<TaskActions key={active.id} id={active.id} archived={active.archived}
      done={text=>{select('');notify(text);refresh(v=>v+1)}}/>}
    <nav>{Object.keys(tabs).map(p=><button key={p} aria-pressed={tab===p} onClick={()=>show(p)}>{p}</button>)}</nav>
    {tab==='Overview'?<><pre>{[active.repo,'Agent · '+active.agent,'Stage · '+(active.stage||'—'),active.detail,'Started '+time(active.created),'Updated '+time(active.updated)].join('\n')}</pre>
      <Timeline task={active} rows={active.events}/></>:
    tab==='Spec'?<Specifications task={active}/>:
    tab==='Git'?<pre>{['base_branch','base_commit','branch','worktree','candidate','integration_path','integration'].map(k=>k+'   '+(active[k as keyof Task]||'—')).join('\n')}</pre>:
    <Timeline task={active} rows={entries(active,tab)}/>}
  </aside>}</TaskDrawer>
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

createRoot(document.getElementById('root')!).render(<App/>)
