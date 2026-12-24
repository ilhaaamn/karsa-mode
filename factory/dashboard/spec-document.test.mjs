import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {createServer} from 'vite'

test('renders the Specify reference as semantic HTML without active embedded content',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},
    optimizeDeps:{noDiscovery:true},esbuild:{jsx:'automatic'},appType:'custom'})
  try {
    const {SpecDocument}=await server.ssrLoadModule('/SpecDocument.tsx')
    const source=await readFile(new URL('../../skills/specify/references/spec.md',import.meta.url),'utf8')
    const html=renderToStaticMarkup(createElement(SpecDocument,{source:source+
      '\n\n- **Check** the result\n\n<script>alert(1)</script>\n\n![pixel](https://example.org/pixel)'}))
    assert.match(html,/<h1>/)
    assert.match(html,/<strong>Outcome<\/strong>/)
    assert.match(html,/<th>Starting state<\/th>/)
    assert.equal(html.match(/<th>/g).length,5)
    assert.equal(html.match(/<tr>/g).length,4)
    assert.match(html,/<li><strong>Check/)
    assert.doesNotMatch(html,/<script|<img|example.org/)
  } finally { await server.close() }
})
