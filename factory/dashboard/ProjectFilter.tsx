import {useEffect, useRef, useState} from 'react'
import {projectOptions} from './projects'

type Props = {
  tasks: {repo: string}[]
  selected: string[]
  change: (paths: string[]) => void
}

export function ProjectFilter({tasks, selected, change}: Props) {
  const [open, setOpen] = useState(false)
  const [query, search] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const options = projectOptions(tasks, selected, query)
  const label = selected.length === 0 ? 'All projects'
    : selected.length === 1 ? selected[0].split('/').pop() || selected[0]
    : selected.length + ' projects'

  useEffect(() => {
    if (!open) return
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  return <div className="project-picker" ref={root}
    onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}
    onKeyDown={event => {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }}>
    <button ref={trigger} className="project-button" aria-expanded={open}
      title={selected.join('\n') || label} onClick={() => {search(''); setOpen(!open)}}>
      <span>{label}</span> <span aria-hidden="true">▾</span>
    </button>
    {open && <div className="project-menu" role="group" aria-label="Project filter">
      <input type="search" autoFocus aria-label="Search projects" placeholder="Search projects or paths"
        value={query} onChange={event => search(event.target.value)} />
      <button className="all-projects" aria-pressed={!selected.length}
        onClick={() => {change([]); search('')}}>All projects <small>{tasks.length}</small></button>
      <div className="project-options">
        {options.map(({path, total, name}) =>
          <label key={path}>
            <input type="checkbox" checked={selected.includes(path)}
              onChange={event => change(event.target.checked
                ? [...selected, path] : selected.filter(p => p !== path))} />
            <span>{name}<small>{path}</small></span>
            <small>{total}</small>
          </label>)}
        {!options.length && <p>No matching projects</p>}
      </div>
    </div>}
  </div>
}
