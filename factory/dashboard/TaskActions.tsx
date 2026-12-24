import {useState} from 'react'

// Keep the management credential out of HTTP requests for static files and links.
const fragment = new URLSearchParams(location.hash.slice(1)).get('manage')
if (fragment) {
  history.replaceState(null, '', location.pathname + location.search)
  sessionStorage.setItem('factory-management', fragment)
}
const token = sessionStorage.getItem('factory-management')

type Action = 'archive' | 'restore' | 'delete'
type Props = {
  id: string
  archived: boolean
  done: (message: string) => void
}

export function TaskActions({id, archived, done}: Props) {
  const [deleting, setDeleting] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!token) return <p className="my-3 text-slate-600">
    Open the private link printed by <code>karsa dashboard</code> to manage tasks.
  </p>

  async function change(action: Action) {
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/tasks/' + encodeURIComponent(id) + '/' + action, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', Authorization: 'Bearer ' + token},
        body: JSON.stringify(action === 'delete' ? {confirm: confirmation} : {})
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || 'Task change failed')
      const retained = data.preserved?.length ? ' Preserved files or folders: ' + data.preserved.join(', ') : ''
      done(id + ' ' + action + 'd.' + retained)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Check the connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return <div className="task-actions">
    {!deleting ? <>
      <button disabled={busy} onClick={() => change(archived ? 'restore' : 'archive')}>
        {archived ? 'Restore' : 'Archive'}
      </button>
      {archived && <button className="danger" disabled={busy} onClick={() => setDeleting(true)}>Delete…</button>}
    </> : <>
      <p className="w-full">Permanently delete this task, its history and generated files?
        Git worktrees, branches and edited files will remain. This cannot be undone.</p>
      <label>Type <code>{id}</code> to confirm
        <input autoFocus autoComplete="off" value={confirmation} onChange={e => setConfirmation(e.target.value)}/>
      </label>
      <button disabled={busy} onClick={() => {setDeleting(false); setConfirmation(''); setError('')}}>Cancel</button>
      <button className="danger" disabled={busy || confirmation !== id}
        onClick={() => change('delete')}>Delete permanently</button>
    </>}
    {error && <p role="alert" className="w-full text-red-800">{error}</p>}
  </div>
}
