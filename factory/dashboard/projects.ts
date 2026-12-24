const storageKey = 'karsa.projects.v1'

export function loadProjects(): string[] {
  try {
    const values: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]')
    if (Array.isArray(values) && values.every(path => typeof path === 'string' && path.startsWith('/'))) {
      return [...new Set<string>(values)]
    }
  } catch { /* Private browsing or a corrupt preference. */ }
  return []
}

export function saveProjects(paths: string[]) {
  try {
    if (paths.length) window.localStorage.setItem(storageKey, JSON.stringify(paths))
    else window.localStorage.removeItem(storageKey)
  } catch { /* The current session can still use React state. */ }
}

export function projectOptions(tasks: {repo: string}[], selected: string[], query: string) {
  const counts = new Map<string, number>()
  for (const path of selected) counts.set(path, 0)
  for (const {repo} of tasks) counts.set(repo, (counts.get(repo) ?? 0) + 1)
  const term = query.trim().toLowerCase()
  return Array.from(counts, ([path, total]) => ({
    path, total, name: path.split('/').pop() || path
  })).filter(item => item.path.toLowerCase().includes(term))
    .sort((a,b) => a.name.localeCompare(b.name) || a.path.localeCompare(b.path))
}
