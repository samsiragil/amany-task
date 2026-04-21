// Parse a Notion CSV export and map rows to our task schema shape.
// The exporter uses standard RFC-4180 quoting: fields containing commas,
// newlines, or quotes are wrapped in "..." with embedded quotes doubled.

export function parseCSV(text) {
  const rows = []
  let row = []
  let field = ''
  let inQuotes = false
  const src = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n')

  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"'
          i++
        }
        else {
          inQuotes = false
        }
      }
      else {
        field += c
      }
    }
    else {
      if (c === '"') {
        inQuotes = true
      }
      else if (c === ',') {
        row.push(field)
        field = ''
      }
      else if (c === '\n') {
        row.push(field)
        rows.push(row)
        row = []
        field = ''
      }
      else {
        field += c
      }
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  return rows.filter(r => r.length > 1 || (r.length === 1 && r[0].trim() !== ''))
}

export function parseNotionCSV(text) {
  const rows = parseCSV(text)
  if (rows.length < 2) return []

  const header = rows[0].map(h => h.trim().toLowerCase())
  const idx = name => header.indexOf(name.toLowerCase())

  const col = {
    task: idx('Task'),
    deployStage: idx('Deploy Stage'),
    dueDate: idx('Due Date'),
    level: idx('Level'),
    module: idx('Module'),
    pageSection: idx('Page/Section'),
    parentTask: idx('Parent Task'),
    project: idx('Project'),
    property: idx('Property'),
    reported: idx('Reported'),
    requestedBy: idx('Requested By'),
    status: idx('Status'),
    submodule: idx('Submodule'),
    type: idx('Type'),
  }

  const get = (r, i) => (i >= 0 ? (r[i] ?? '').trim() : '')

  return rows.slice(1)
    .filter(r => get(r, col.task).length > 0)
    .map(r => ({
      task: get(r, col.task),
      deployStage: get(r, col.deployStage),
      dueDate: get(r, col.dueDate),
      level: get(r, col.level),
      module: get(r, col.module),
      pageSection: get(r, col.pageSection),
      parentTask: get(r, col.parentTask),
      project: get(r, col.project),
      property: get(r, col.property),
      reported: get(r, col.reported),
      requestedBy: get(r, col.requestedBy),
      status: get(r, col.status),
      submodule: get(r, col.submodule),
      type: get(r, col.type),
    }))
}

function mapStatus(v) {
  const s = v.toLowerCase().trim()
  if (s === 'done') return 'done'
  if (s === 'in progress' || s === 'in-progress') return 'in_progress'
  if (s === 'archived') return 'archived'
  return 'to_do'
}

function mapLevel(v) {
  const s = v.toLowerCase().trim()
  if (s === 'parent issue') return 'parent_issue'
  if (s === 'child subtask' || s === 'sub-task' || s === 'subtask') return 'child_subtask'
  return 'standalone'
}

function mapType(v) {
  const s = v.toLowerCase().trim()
  if (!s) return null
  if (s.startsWith('meeting')) return 'meeting_discuss'
  if (['feature', 'bug', 'improvement', 'refactor', 'case'].includes(s)) return s
  return null
}

function mapDeployStage(v) {
  const s = v.toLowerCase().trim().replace(/\s+/g, '_')
  if (!s) return null
  if (['development', 'staging', 'production', 'hotfix', 'custom_branch'].includes(s)) return s
  return null
}

// Notion exports dates like "June 23, 2025" or "June 23, 2025 → June 25, 2025".
// We take the first date and convert to ISO YYYY-MM-DD.
function mapDueDate(v) {
  if (!v) return null
  const first = v.split('→')[0].trim()
  const d = new Date(first)
  if (Number.isNaN(d.getTime())) return null
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

export function mapRow(r) {
  return {
    title: r.task,
    status: mapStatus(r.status),
    type: mapType(r.type),
    level: mapLevel(r.level),
    deploy_stage: mapDeployStage(r.deployStage),
    due_date: mapDueDate(r.dueDate),
    page_section: r.pageSection || null,
    property_name: r.property || null,
    is_reported: r.reported.toLowerCase() === 'yes',
    project_name: r.project || null,
    module_name: r.module || null,
    submodule_name: r.submodule || null,
    parent_task_title: r.parentTask || null,
    requester_names: r.requestedBy
      ? r.requestedBy.split(',').map(s => s.trim()).filter(Boolean)
      : [],
  }
}

export function mapNotionCSV(text) {
  return parseNotionCSV(text).map(mapRow)
}
