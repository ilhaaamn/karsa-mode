import test from 'node:test'
import assert from 'node:assert/strict'
import {columns,lifecycle} from './lifecycle.ts'
import {subscribe} from './refresh.ts'

const stage=skill=>({type:'stage.started',skill})
const submitted={type:'spec.submitted',spec_version:2}
const approval={type:'spec.approved',spec_version:2}
const task=(status,events=[],extra={})=>lifecycle({status,events,stage:'',spec_version:0,...extra})

test('allocation, planning, incomplete history and direct execution',()=>{
 assert.equal(columns.length,7)
 assert.equal(task('Allocated').lane,'Backlog')
 assert.equal(task('Running',[stage('clarify')]).lane,'Planning')
 assert.equal(task('Running',[],{stage:'unknown'}).lane,'Planning')
 assert.equal(task('Running',[stage('implement')]).lane,'Implementation')
 assert.equal(task('Running',[],{stage:'verify'}).lane,'Implementation')
})
test('only the current revision grants Ready, and starting work clears the prompt',()=>{
 const events=[stage('specify'),{...approval,spec_version:1},submitted,{type:'stage.completed',skill:'specify'}]
 const view=()=>task('Running',events,{spec_version:2})
 assert.deepEqual(view(),{lane:'Planned',badge:'Awaiting approval',reason:'Approve specification v2'})
 events.push(approval,stage('decompose'))
 assert.deepEqual(view(),{lane:'Planned',badge:'Ready',reason:''})
 events.push(stage('implement'))
 assert.equal(view().lane,'Implementation')
 assert.equal(view().reason,'')
})
test('repeated pauses keep review until resume, cancel or archive',()=>{
 const events=[stage('review'),{type:'blocked'},{type:'blocked'}]
 for(const status of ['Blocked','Waiting','Interrupted']){
  assert.deepEqual(task(status,events,{detail:'Access'}),{lane:'Review',badge:status,reason:'Access'})
 }
 assert.deepEqual(task('Running',[...events,{type:'task resume'}]),{lane:'Review',badge:'Active',reason:''})
 assert.equal(task('Cancelled',events).reason,'')
 assert.equal(task('Blocked',events,{archived:true}).reason,'')
 assert.equal(task('Blocked',[...events,{type:'merge enqueue'}]).lane,'Integration')
 assert.equal(task('Done',events).lane,'Done')
})
test('retry retains prior snapshot and recovers without another journal change',async t=>{
 let feed,retry
 const published=[],live=[]
 class Feed{constructor(){feed=this}close(){}}
 const original=globalThis.EventSource
 globalThis.EventSource=Feed
 t.after(()=>{globalThis.EventSource=original})
 t.mock.method(globalThis,'setTimeout',fn=>{retry=fn})
 const responses=[true,false,true]
 t.mock.method(globalThis,'fetch',async()=>({ok:responses.shift(),json:async()=>[{id:'task',events:[]}]}))
 const close=subscribe(false,data=>published.push(data),value=>live.push(value))
 await feed.onmessage()
 await feed.onmessage()
 assert.equal(published.length,1)
 await retry()
 assert.equal(published.length,2)
 assert.deepEqual(live,[true,false,true])
 close()
})

test('integration verification stays in Integration on interruption until rework',()=>{
 const events=[stage('review'),{type:'integration.queued'},{type:'merge prepare'},stage('verify'),{type:'interrupted'}]
 assert.equal(task('Interrupted',events).lane,'Integration')
 events.push({type:'task resume'})
 assert.equal(task('Running',events).lane,'Integration')
 events.push(stage('implement'))
 assert.equal(task('Running',events).lane,'Implementation')
})

test('progress can announce implementation after approval without stage start',()=>{
 const events=[stage('specify'),submitted,approval,{type:'progress',skill:'implement'}]
 assert.deepEqual(task('Running',events,{stage:'implement',spec_version:2}),{lane:'Implementation',badge:'Active',reason:''})
})
