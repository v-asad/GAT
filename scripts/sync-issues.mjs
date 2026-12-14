// Creates labels, milestones and one issue per roadmap task. Idempotent: skips existing ones.
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const repo = 'v-asad/GAT'
const gh = (args, input) => execFileSync('gh', args, { encoding: 'utf8', input })
const api = (path, fields = {}, method = 'POST') => {
  const args = ['api', '-X', method, `repos/${repo}/${path}`]
  for (const [k, v] of Object.entries(fields))
    args.push(Array.isArray(v) ? '-f' : '-f', `${k}=${v}`)
  return JSON.parse(gh(args))
}
const rm = JSON.parse(readFileSync('docs/roadmap.json', 'utf8'))
const labels = {
  infra: '2f5bff',
  design: 'c8b6ff',
  app: 'ffd23f',
  core: '14121f',
  content: 'b6f04a',
  ai: 'ff8a1f',
  quality: '4cc3ff',
  docs: 'aaaaaa',
  task: 'ededed',
  release: 'ff5a3c',
}
const have = new Set(
  JSON.parse(gh(['api', `repos/${repo}/labels?per_page=100`])).map((l) => l.name),
)
for (const [name, color] of Object.entries(labels))
  if (!have.has(name)) api('labels', { name, color })
const ms = Object.fromEntries(
  JSON.parse(gh(['api', `repos/${repo}/milestones?state=all&per_page=100`])).map((m) => [
    m.title,
    m.number,
  ]),
)
for (const r of rm.releases) {
  const t = `v${r.v}`
  if (!ms[t]) ms[t] = api('milestones', { title: t, description: `${r.name}: ${r.goal}` }).number
}
const issues = JSON.parse(
  gh(['issue', 'list', '-R', repo, '--state', 'all', '--limit', '200', '--json', 'number,title']),
)
const map = {}
for (const t of rm.tasks) {
  const title = `[${t.id}] ${t.title}`
  const found = issues.find((i) => i.title === title)
  if (found) {
    map[t.id] = found.number
    continue
  }
  const body = `${t.desc}\n\n**Release:** v${t.r}\n**Area:** ${t.area}\n\n### Acceptance criteria\n${t.ac.map((a) => `- [ ] ${a}`).join('\n')}\n`
  const out = JSON.parse(
    gh(
      ['api', '-X', 'POST', `repos/${repo}/issues`, '--input', '-'],
      JSON.stringify({ title, body, labels: ['task', t.area], milestone: ms[`v${t.r}`] }),
    ),
  )
  map[t.id] = out.number
  process.stdout.write(`${t.id}→#${out.number} `)
}
writeFileSync('docs/issues.json', JSON.stringify({ milestones: ms, issues: map }, null, 2) + '\n')
console.log('\ndone')
