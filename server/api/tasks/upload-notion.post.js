import { serverSupabaseClient } from '#supabase/server'
import Papa from 'papaparse'

export default defineEventHandler(async (event) => {
  const client = await serverSupabaseClient(event)
  const formData = await readMultipartFormData(event)

  if (!formData || formData.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'Tidak ada file yang diunggah.' })
  }

  const file = formData.find((item) => item.name === 'file')
  if (!file || !file.data) {
    throw createError({ statusCode: 400, statusMessage: 'File CSV tidak valid.' })
  }

  // Parse CSV
  const csvString = file.data.toString('utf8')
  const { data: rawTasks, errors } = Papa.parse(csvString, {
    header: true,
    skipEmptyLines: true,
  })

  if (errors.length > 0) {
    console.error('CSV Parsing Errors:', errors)
  }

  // Helper functions
  const parseDate = (dateStr) => {
    if (!dateStr) return null
    // Handle range e.g. "January 2, 2026 → January 5, 2026"
    const firstDateStr = dateStr.split('→')[0].trim()
    const d = new Date(firstDateStr)
    if (isNaN(d.getTime())) return null
    return d.toISOString().split('T')[0]
  }

  const mapDeployStage = (val) => {
    const map = {
      'development': 'development',
      'staging': 'staging',
      'production': 'production',
      'hotfix': 'hotfix',
      'custom branch': 'custom_branch',
    }
    return val ? map[val.toLowerCase()] || null : null
  }

  const mapLevel = (val) => {
    const map = {
      'standalone': 'standalone',
      'parent (issue)': 'parent_issue',
      'child (subtask)': 'child_subtask',
    }
    return val ? map[val.toLowerCase()] || 'standalone' : 'standalone'
  }

  const mapStatus = (val) => {
    const map = {
      'to do': 'to_do',
      'in progress': 'in_progress',
      'done': 'done',
      'archived': 'archived',
    }
    return val ? map[val.toLowerCase()] || 'to_do' : 'to_do'
  }

  const mapType = (val) => {
    const map = {
      'feature': 'feature',
      'bug': 'bug',
      'improvement': 'improvement',
      'refactor': 'refactor',
      'case': 'case',
      'meeting/disccuss': 'meeting_discuss',
      'documentation': 'improvement', // Fallback for unmatched types
    }
    return val ? map[val.toLowerCase()] || null : null
  }

  // Get distinct lookup data from CSV
  const projectNames = new Set()
  const moduleNames = new Set()
  const submoduleNames = new Set()
  const requesterNames = new Set()

  const rows = rawTasks
  for (const row of rows) {
    if (row.Project) projectNames.add(row.Project)
    if (row.Module) moduleNames.add(row.Module)
    if (row.Submodule) submoduleNames.add(row.Submodule)
    if (row['Requested By']) {
      const parts = row['Requested By'].split(',')
      parts.forEach((p) => requesterNames.add(p.trim()))
    }
  }

  // 1. Resolve Projects
  const { data: existingProjects } = await client.from('projects').select('id, name')
  const projectMap = new Map((existingProjects || []).map((p) => [p.name, p.id]))

  for (const pName of Array.from(projectNames)) {
    if (!projectMap.has(pName)) {
      const slug = pName.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      const { data } = await client.from('projects').insert({ name: pName, slug }).select('id').single()
      if (data) projectMap.set(pName, data.id)
    }
  }

  // 2. Resolve Modules
  const { data: existingModules } = await client.from('modules').select('id, name, project_id')
  const moduleMap = new Map((existingModules || []).map((m) => [`${m.project_id}-${m.name}`, m.id]))

  for (const row of rows) {
    const pName = row.Project
    const mName = row.Module
    if (pName && mName) {
      const pId = projectMap.get(pName)
      if (pId) {
        const key = `${pId}-${mName}`
        if (!moduleMap.has(key)) {
          const { data } = await client.from('modules').insert({ project_id: pId, name: mName }).select('id').single()
          if (data) moduleMap.set(key, data.id)
        }
      }
    }
  }

  // 3. Resolve Submodules
  const { data: existingSubmodules } = await client.from('submodules').select('id, name, module_id')
  const submoduleMap = new Map((existingSubmodules || []).map((s) => [`${s.module_id}-${s.name}`, s.id]))

  for (const row of rows) {
    const pName = row.Project
    const mName = row.Module
    const sName = row.Submodule
    if (pName && mName && sName) {
      const pId = projectMap.get(pName)
      if (pId) {
        const mId = moduleMap.get(`${pId}-${mName}`)
        if (mId) {
          const key = `${mId}-${sName}`
          if (!submoduleMap.has(key)) {
            const { data } = await client.from('submodules').insert({ module_id: mId, name: sName }).select('id').single()
            if (data) submoduleMap.set(key, data.id)
          }
        }
      }
    }
  }

  // 4. Resolve Requesters
  const { data: existingRequesters } = await client.from('requesters').select('id, name')
  const requesterMap = new Map((existingRequesters || []).map((r) => [r.name, r.id]))

  for (const rName of Array.from(requesterNames)) {
    if (!requesterMap.has(rName)) {
      const { data } = await client.from('requesters').insert({ name: rName }).select('id').single()
      if (data) requesterMap.set(rName, data.id)
    }
  }

  // 5. Fetch existing tasks for duplicate check
  const { data: existingTasks } = await client.from('tasks').select('id, title')
  const existingTitles = new Set((existingTasks || []).map((t) => t.title))
  const existingTaskMap = new Map((existingTasks || []).map((t) => [t.title, t.id])) // for parent task mapping

  const skipped = []
  const tasksToInsert = []
  const tasksWithRequesters = []
  const tasksWithParents = []

  for (const row of rows) {
    const title = row.Task
    if (!title) continue

    if (existingTitles.has(title)) {
      skipped.push(title)
      continue
    }

    const pId = row.Project ? projectMap.get(row.Project) : null
    const mId = (pId && row.Module) ? moduleMap.get(`${pId}-${row.Module}`) : null
    const sId = (mId && row.Submodule) ? submoduleMap.get(`${mId}-${row.Submodule}`) : null

    tasksToInsert.push({
      title,
      deploy_stage: mapDeployStage(row['Deploy Stage']),
      due_date: parseDate(row['Due Date']),
      level: mapLevel(row.Level),
      status: mapStatus(row.Status),
      type: mapType(row.Type),
      page_section: row['Page/Section'] || null,
      property_name: row.Property || null,
      is_reported: row.Reported?.toLowerCase() === 'yes',
      project_id: pId,
      module_id: mId,
      submodule_id: sId,
    })

    if (row['Requested By']) {
      tasksWithRequesters.push({
        title,
        requesters: row['Requested By'].split(',').map((p) => p.trim())
      })
    }

    if (row['Parent Task']) {
      // Notion format: "Title (https://...)"
      const parentStr = row['Parent Task'].split('(http')[0].trim()
      tasksWithParents.push({
        title,
        parentTitle: parentStr
      })
    }
  }

  // 6. Bulk Insert Tasks
  let insertedCount = 0
  const newlyInsertedTasks = new Map()

  if (tasksToInsert.length > 0) {
    // Supabase allows bulk insert up to a limit, usually fine for a few hundred
    const { data: inserted, error: insertError } = await client.from('tasks').insert(tasksToInsert).select('id, title')
    
    if (insertError) {
      console.error('Insert Tasks Error:', insertError)
      throw createError({ statusCode: 500, statusMessage: 'Gagal menyimpan task ke database.' })
    }

    insertedCount = inserted?.length || 0

    // Combine old and new task maps for parent mapping
    for (const t of (inserted || [])) {
      newlyInsertedTasks.set(t.title, t.id)
      existingTaskMap.set(t.title, t.id)
    }

    // 7. Insert Task Requesters
    const taskRequestersToInsert = []
    for (const item of tasksWithRequesters) {
      const taskId = newlyInsertedTasks.get(item.title)
      if (taskId) {
        for (const rName of item.requesters) {
          const rId = requesterMap.get(rName)
          if (rId) {
            taskRequestersToInsert.push({ task_id: taskId, requester_id: rId })
          }
        }
      }
    }

    if (taskRequestersToInsert.length > 0) {
      const { error: trError } = await client.from('task_requesters').insert(taskRequestersToInsert)
      if (trError) console.error('Insert Task Requesters Error:', trError)
    }

    // 8. Update Parent Tasks
    for (const item of tasksWithParents) {
      const childId = newlyInsertedTasks.get(item.title)
      const parentId = existingTaskMap.get(item.parentTitle)
      if (childId && parentId) {
        await client.from('tasks').update({ parent_task_id: parentId }).eq('id', childId)
      }
    }
  }

  return {
    success: insertedCount,
    skipped: skipped
  }
})
