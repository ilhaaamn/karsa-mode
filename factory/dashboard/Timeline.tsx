import type {Entry,Task} from './app'
import {SpecDocument} from './SpecDocument'

export const time=(value:string)=>new Date(value.replace(' ','T')+'Z').toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})

function workflow(e:Entry){
 if(e.type.startsWith('spec.'))return 'specify'
 if(e.skill)return e.skill
 if(/^(review|finding)\./.test(e.type))return 'review'
 if(e.type.startsWith('integration.'))return 'integration'
 return ''
}

function outcome(task:Task,name:string,history:Entry[]){
 const active=task.stage===name
 const running=active && ['Running','Review','Integrating'].includes(task.status)
 if(active && ['Blocked','Interrupted','Waiting','Cancelled'].includes(task.status))
  return [task.status==='Waiting'?'record':'attention',task.status]
 for(let i=history.length-1;i>=0;i--){
  const e=history[i]
  switch(e.type){
   case 'progress':case 'task resume':case 'stage.started':
    if(e.type==='progress' && !running)continue
    return running
     ? ['current','In progress'] : ['record','Started']
   case 'stage.completed':return ['done','Completed']
   case 'spec.submitted':return ['record','Awaiting approval']
   case 'spec.approved':return ['done','Approved']
   case 'review.completed':
    return e.payload.verdict==='approved'?['done','Approved']:['attention',String(e.payload.verdict)]
   case 'stage.failed':return ['attention','Failed']
   case 'blocked':case 'interrupted':case 'gate.failed':return ['attention',e.type.replace('.',' ')]
   case 'waiting':return ['record','Waiting']
  }
 }
 return ['record','Activity recorded']
}

export function Timeline({task,rows}:{task:Task,rows:Entry[]}){
 if(!rows.length)return <p>No records yet.</p>
 const visible=new Set(rows.map(e=>e.event_id))
 const groups=new Map<string,{history:Entry[],records:Entry[]}>()
 for(const e of task.events){
  const name=workflow(e)
  if(!groups.has(name))groups.set(name,{history:[],records:[]})
  const group=groups.get(name)!
  group.history.push(e)
  if(visible.has(e.event_id))group.records.push(e)
 }
 const steps=[...groups].filter(([name,g])=>name && g.records.length)
 const activity=groups.get('')?.records
 return <>
  {steps.length>0 && <ol className="timeline" aria-label="Workflow history">
   {steps.reverse().map(([name,{history,records}],index)=>{
    const [state,status]=outcome(task,name,history)
    const latest=records[records.length-1]
    return <li key={name} className={state} aria-current={state==='current'?'step':undefined}>
     <span className="marker" aria-hidden="true">{state==='done'?'✓':state==='attention'?'!':steps.length-index}</span>
     <div className="event">
      <strong>{name==='specify'?'Specification':name}</strong>
      <div className="outcome">{status}</div>
      <small title={latest.created+' UTC'}>{time(latest.created)}</small>
      <History records={records} task={task}/>
     </div>
    </li>
   })}
  </ol>}
  {!!activity?.length && <History records={activity} task={task} label="Task activity"/>}
 </>
}

function History({records,task,label='History'}:{records:Entry[],task:Task,label?:string}){
 const reports=records.map(e=>({
  e, fields:Object.entries(e.payload).filter(([,v])=>v!=null && (typeof v!=='string'||v.trim()!==''))
 })).filter(({fields})=>fields.length)
 if(!reports.length)return null
 return <details className="workflow-history">
  <summary>{label} ({reports.length})</summary>
  {reports.reverse().map(({e,fields})=><Report key={e.event_id} e={e} fields={fields} task={task}/>)}
 </details>
}

function Report({e,fields,task}:{e:Entry,fields:[string,unknown][],task:Task}){
 const previous=e.spec_version<task.spec_version
 const other=e.candidate&&task.candidate&&e.candidate!==task.candidate&&e.candidate!==task.integration
 return <div className="report">
 <strong>{e.type.replace('.',' ')}{e.skill && ' · '+e.skill}</strong>
 <small title={e.created+' UTC'}>{time(e.created)} · {e.spec_version?'Spec v'+e.spec_version:'No spec'} {previous&&' · Earlier spec'} {other&&' · Other candidate'}</small>
 {e.candidate&&<code className="block">{e.candidate}</code>}
 {fields.map(([k,v])=>e.type.startsWith('spec.')&&k==='text'&&typeof v==='string'
   ? <SpecDocument key={k} source={v}/>
   : <pre key={k}><b>{k} </b>{typeof v==='string'?v:JSON.stringify(v,null,2)}</pre>)}</div>
}
