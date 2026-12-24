// node --experimental-strip-types --test projects.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import {loadProjects,saveProjects,projectOptions} from './projects.ts'

test('full paths separate duplicate names and preserve missing selections',()=>{
  const tasks=['/first/api','/second/api','/first/api'].map(repo=>({repo}))
  assert.deepEqual(projectOptions(tasks, ['/offline/api'], 'API').map(p=>p.total),[2,0,1])
  assert.deepEqual(projectOptions(tasks, [], 'SECOND/'),[{name:'api',path:'/second/api',total:1}])
  assert.equal(projectOptions([], ['/first/api'], '')[0].total,0)
  assert.equal(projectOptions(tasks, ['/first/api'], '')[0].total,2)
})

test('preferences persist, clear, and tolerate malformed or inaccessible storage',()=>{
  const storage=new Map()
  globalThis.window={localStorage:{
    getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value),
    removeItem:key=>storage.delete(key)
  }}
  saveProjects(['/one','/two'])
  assert.deepEqual(loadProjects(),['/one','/two'])
  saveProjects([])
  assert.deepEqual(loadProjects(),[])
  for (const bad of ['{','{}','[1]','["relative"]']){
    window.localStorage.getItem=()=>bad
    assert.deepEqual(loadProjects(),[])
  }
  globalThis.window={get localStorage(){throw new Error('disabled')}}
  assert.doesNotThrow(()=>saveProjects(['/one']))
  assert.deepEqual(loadProjects(),[])
  delete globalThis.window
})
