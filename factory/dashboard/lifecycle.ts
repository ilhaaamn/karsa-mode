import type {Task} from './app'

export const columns = ['Backlog','Planning','Planned','Implementation','Review','Integration','Done'] as const
type Lane = typeof columns[number]
export const integrating = ['Queued','Preparing','Integrating','Promoting']
const planning = ['navigate','clarify','explore','research','architect','specify','decompose','parallelize','triage','model-domain','challenge']
const building = ['implement','test-drive','verify','iterate','debug','refactor','migrate','secure','benchmark','release','pipeline','enforce','observe']

function stageLane(skill:string, previous:Lane):Lane {
 if(skill==='review') return 'Review'
 if(skill==='integration') return 'Integration'
 if(building.includes(skill)) return 'Implementation'
 if(planning.includes(skill)) return previous==='Planned'?'Planned':'Planning'
 return previous
}

// The journal is ordered by insertion. Wait and resume events may inherit a stale skill.
function position(t:Task):Lane {
 if(t.status==='Done') return 'Done'
 if(integrating.includes(t.status)) return 'Integration'
 let lane:Lane='Backlog'
 let merging=false
 for(const e of t.events){
  if(e.type==='spec.submitted' && e.spec_version===t.spec_version) lane='Planned'
  if(['integration.queued','merge enqueue','merge prepare','merge promote','merge recover'].includes(e.type)){
   merging=true
   lane='Integration'
  }
  // Integration can run its own checks. A fresh stage after a pause starts rework.
  if(['blocked','interrupted','waiting','task resume'].includes(e.type)) merging=false
  if(merging) continue
  if(e.type==='stage.started'||e.type==='stage.completed'||e.type==='progress'){
   lane=stageLane(e.skill,lane)
  }
 }
 if(lane==='Backlog') lane=stageLane(t.stage,lane)
 if(lane==='Backlog' && t.spec_version) lane='Planned'
 if(t.status==='Review' && lane!=='Planned') return 'Review'
 if(lane==='Backlog' && t.status!=='Allocated') return 'Planning'
 return lane
}

export function lifecycle(t:Task){
 const lane=position(t)
 const paused=['Blocked','Waiting','Interrupted'].includes(t.status)
 const approved=t.spec_version>0 && t.events.some(e=>e.type==='spec.approved' && e.spec_version===t.spec_version)
 const badge=t.status==='Cancelled'||paused||lane==='Done'||integrating.includes(t.status)?t.status
   :lane==='Planned'?approved?'Ready':'Awaiting approval'
   :lane==='Backlog'?'Idle':'Active'
 const reason=paused?t.detail||t.status:badge==='Awaiting approval'?'Approve specification v'+t.spec_version:''
 return {lane,badge,reason:t.archived?'':reason}
}
