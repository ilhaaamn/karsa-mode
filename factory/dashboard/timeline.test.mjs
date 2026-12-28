import test from 'node:test'
import assert from 'node:assert/strict'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {createServer} from 'vite'

test('timeline distinguishes retries, completed stages and blocked work',async()=>{
 const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},
   optimizeDeps:{noDiscovery:true},esbuild:{jsx:'automatic'},appType:'custom'})
 try {
  const {Timeline}=await server.ssrLoadModule('/Timeline.tsx')
  const events=['stage.started','stage.completed','stage.started','progress'].map((type,i)=>({
    type,event_id:String(i),skill:'verify',created:'2026-01-01 00:00:00',payload:{text:'Note '+i}
  }))
  const render=(status,rows=events)=>renderToStaticMarkup(createElement(Timeline,{
    task:{stage:'verify',status,events},rows
  }))
  const completed={...events[1],skill:'parallelize',spec_version:1}
  const original=events.slice()
  for(const payload of [{text:null},{text:''},{text:'  '},{}]){
    events.splice(0,events.length,{...completed,payload})
    const empty=render('Done')
    assert.match(empty,/Completed/)
    assert.doesNotMatch(empty,/workflow-history|class="report"|stage completed|<pre>/)
  }
  events.push({...completed,event_id:'note',type:'progress',payload:{text:'Ready'}},
    {...completed,event_id:'result',payload:{text:null,count:0,failed:false}})
  const mixed=render('Done')
  assert.match(mixed,/History \(2\)/)
  assert.match(mixed,/Ready/)
  assert.match(mixed,/count <\/b>0/)
  assert.match(mixed,/failed <\/b>false/)
  assert.doesNotMatch(mixed,/null/)
  assert.equal(events.at(-1).payload.text,null)
  events.splice(0,events.length,...original)
  const html=render('Running')
  assert.equal(html.match(/aria-current="step"/g)?.length,1)
  assert.equal(html.match(/class="marker"/g)?.length,1)
  assert.doesNotMatch(html,/✓/)
  assert.match(html,/Stage completed/i)
  assert.ok(html.indexOf('Note 3')<html.indexOf('Note 0'))
  assert.doesNotMatch(render('Running',events.slice(0,3)),/Note 3/)
  assert.match(html,/<summary>History .*4.*<\/summary>/)
  events.push({...events[3],type:'blocked',event_id:'4'})
  assert.doesNotMatch(render('Blocked'),/In progress/)
  assert.match(render('Blocked'),/class="attention"/)
  events.push({...events[3],event_id:"5"})
  assert.match(render("Running"),/In progress/)
  assert.doesNotMatch(render("Running"),/class="attention"/)
  events.splice(0,events.length,...['registered','spec.submitted','spec.approved'].map((type,i)=>({
    type,event_id:String(i),skill:'',spec_version:i?1:0,created:'2026-01-01 00:00:00',payload:{}
  })))
  assert.match(render('Running'),/✓/)
  events.push({...events[1],event_id:'3',spec_version:2})
  const revised=render('Running')
  assert.equal(revised.match(/class="marker"/g)?.length,1)
  assert.match(revised,/Awaiting approval/)
  assert.doesNotMatch(revised,/Task activity/)
  events[0].payload={text:'Registered'}
  assert.match(render('Running'),/Task activity/)
  assert.doesNotMatch(revised,/✓/)
  events.splice(0,events.length,...['stage.started','stage.failed'].map((type,i)=>({...events[i],skill:"verify",type})))
  assert.match(render("Running"),/class="attention"/)
 } finally {await server.close()}
})
