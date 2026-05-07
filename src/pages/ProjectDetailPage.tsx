import React, { useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  LayoutGrid, AlignLeft, BarChart2, FileText,
  Plus, GitPullRequest, Calendar as CalendarIcon, ChevronRight, ChevronDown,
  Users, ListChecks, ChevronLeft, Eye, Edit3, Link as LinkIcon,
  HardDrive, ExternalLink, BookOpen, TrendingUp,
} from 'lucide-react'
import { Tabs, Badge, Avatar, ProgressBar, Button, ToggleGroup, cn } from '../components/ui'
import { PROJECTS, TASKS, WBS_ITEMS } from '../mock-data'
import {
  DOCUMENTS, SPRINTS, SUBTASKS, COMMENTS, ACTIVITY_LOG,
  TASK_SPRINT_MAP, TASK_STORY_POINTS, TASK_PROGRESS, WORKFORCE_DATA,
} from '../mock-data-extra'
import { TaskDetailPanel } from '../components/TaskDetailPanel'
import { renderMarkdown } from '../components/Markdown'
import type { Task, WBSItem, Document } from '../types'

// ── Badge helpers ──
function taskStatusBadge(status: Task['status']) {
  if (status === 'todo') return <Badge variant="muted">未着手</Badge>
  if (status === 'in_progress') return <Badge variant="info" dot>進行中</Badge>
  if (status === 'review') return <Badge variant="warning" dot>レビュー</Badge>
  if (status === 'done') return <Badge variant="success" dot>完了</Badge>
  return <Badge>{status}</Badge>
}

function priorityBadge(priority: Task['priority']) {
  if (priority === 'high') return <Badge variant="danger">高</Badge>
  if (priority === 'medium') return <Badge variant="warning">中</Badge>
  return <Badge variant="muted">低</Badge>
}

function priorityCardClass(priority: Task['priority']) {
  if (priority === 'high') return 'border-l-4 border-l-negative'
  if (priority === 'medium') return 'border-l-4 border-l-warning'
  return 'border-l-4 border-l-positive'
}

// ── Hydrate task with subtasks/comments/log/etc from mock-extra ──
function hydrateTask(t: Task): Task {
  return {
    ...t,
    subtasks: SUBTASKS.filter(s => s.taskId === t.id),
    comments: COMMENTS.filter(c => c.taskId === t.id),
    activityLog: ACTIVITY_LOG.filter(l => l.taskId === t.id),
    sprintId: TASK_SPRINT_MAP[t.id],
    storyPoints: TASK_STORY_POINTS[t.id],
    progress: TASK_PROGRESS[t.id] ?? (t.status === 'done' ? 100 : 0),
  }
}

// ── Kanban Board ──
const KANBAN_COLS: { id: Task['status']; label: string; color: string }[] = [
  { id: 'todo', label: 'TODO', color: 'bg-neutral-400' },
  { id: 'in_progress', label: '進行中', color: 'bg-primary' },
  { id: 'review', label: 'レビュー', color: 'bg-warning-500' },
  { id: 'done', label: '完了', color: 'bg-positive' },
]

function KanbanBoard({ tasks, onSelect }: { tasks: Task[]; onSelect: (t: Task) => void }) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
      {KANBAN_COLS.map(col => {
        const colTasks = tasks.filter(t => t.status === col.id)
        return (
          <div key={col.id} className="kanban-col shrink-0">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-neutral-100">
              <div className={`w-2 h-2 rounded-full ${col.color}`} />
              <span className="text-body font-semibold text-neutral-700">{col.label}</span>
              <span className="ml-auto text-tiny text-neutral-400 bg-neutral-100 px-1.5 py-0.5 rounded-full">
                {colTasks.length}
              </span>
            </div>
            <div className="flex flex-col gap-2 p-3 flex-1 overflow-y-auto scrollbar-thin">
              {colTasks.map(task => (
                <div
                  key={task.id}
                  onClick={() => onSelect(task)}
                  className="bg-white rounded-card border border-neutral-100 p-3 hover:shadow-sm transition-shadow cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <p className="text-body text-neutral-800 leading-snug">{task.title}</p>
                    {priorityBadge(task.priority)}
                  </div>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {task.skillTags.slice(0, 2).map(tag => (
                      <span key={tag} className="text-tiny px-1.5 py-0.5 bg-primary-50 text-primary rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <Avatar name={task.assignee} size="sm" />
                    <div className="flex items-center gap-1 text-tiny text-neutral-400">
                      <CalendarIcon size={11} />
                      <span>{task.dueDate.replace('2026-', '')}</span>
                    </div>
                  </div>
                  {task.githubPR && (
                    <div className="flex items-center gap-1 mt-2 text-tiny text-positive">
                      <GitPullRequest size={11} />
                      <span>PR連携あり</span>
                    </div>
                  )}
                </div>
              ))}
              <button className="flex items-center gap-2 px-3 py-2 text-caption text-neutral-400 hover:text-primary hover:bg-primary-50 rounded-lg transition-micro">
                <Plus size={14} />
                タスクを追加
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ── Calendar View ──
function CalendarView({ tasks, onSelect }: { tasks: Task[]; onSelect: (t: Task) => void }) {
  const today = new Date('2026-05-08')
  const [year, setYear] = useState(2026)
  const [month, setMonth] = useState(5) // 1-indexed

  const firstDay = new Date(year, month - 1, 1)
  const lastDay = new Date(year, month, 0)
  const daysInMonth = lastDay.getDate()
  const startWeekday = firstDay.getDay() // 0=Sun

  const cells: ({ day: number; date: string } | null)[] = []
  for (let i = 0; i < startWeekday; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    cells.push({ day: d, date: ds })
  }
  while (cells.length < 35) cells.push(null)

  const tasksByDate = useMemo(() => {
    const map: Record<string, Task[]> = {}
    tasks.forEach(t => { (map[t.dueDate] ||= []).push(t) })
    return map
  }, [tasks])

  const prev = () => {
    if (month === 1) { setYear(year - 1); setMonth(12) }
    else setMonth(month - 1)
  }
  const next = () => {
    if (month === 12) { setYear(year + 1); setMonth(1) }
    else setMonth(month + 1)
  }
  const gotoToday = () => { setYear(today.getFullYear()); setMonth(today.getMonth() + 1) }

  const priorityColor = (p: Task['priority']) => p === 'high' ? 'bg-negative-50 border-negative-200 text-negative-700'
    : p === 'medium' ? 'bg-warning-50 border-warning-200 text-warning-700'
    : 'bg-positive-50 border-positive-200 text-positive-700'

  return (
    <div className="bg-white rounded-card border border-neutral-100 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100">
        <div className="flex items-center gap-2">
          <button onClick={prev} className="w-8 h-8 rounded-lg hover:bg-neutral-100 flex items-center justify-center text-neutral-600">
            <ChevronLeft size={16} />
          </button>
          <span className="text-section text-neutral-900 px-3">{year}年 {month}月</span>
          <button onClick={next} className="w-8 h-8 rounded-lg hover:bg-neutral-100 flex items-center justify-center text-neutral-600">
            <ChevronRight size={16} />
          </button>
        </div>
        <Button size="sm" variant="outline" onClick={gotoToday}>今日</Button>
      </div>
      <div className="grid grid-cols-7 border-b border-neutral-100 bg-surface-muted">
        {['日', '月', '火', '水', '木', '金', '土'].map(d => (
          <div key={d} className="text-center text-caption font-semibold text-neutral-500 py-2">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((cell, i) => {
          const isToday = cell && cell.date === '2026-05-08'
          const dayTasks = cell ? (tasksByDate[cell.date] || []) : []
          return (
            <div key={i} className={cn(
              'min-h-[110px] border-b border-r border-neutral-50 p-1.5',
              !cell && 'bg-surface-muted',
              i % 7 === 6 && 'border-r-0',
            )}>
              {cell && (
                <>
                  <div className={cn(
                    'text-caption font-medium mb-1',
                    isToday ? 'inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary text-white' : 'text-neutral-700',
                  )}>{cell.day}</div>
                  <div className="space-y-1">
                    {dayTasks.slice(0, 3).map(t => (
                      <button
                        key={t.id}
                        onClick={() => onSelect(t)}
                        className={cn('w-full text-left text-tiny px-1.5 py-1 rounded border truncate', priorityColor(t.priority))}
                        title={t.title}
                      >
                        {t.title}
                      </button>
                    ))}
                    {dayTasks.length > 3 && (
                      <div className="text-tiny text-neutral-400 px-1.5">+{dayTasks.length - 3}件</div>
                    )}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── WBS Tree (existing) ──
function WBSRow({ item, depth = 0 }: { item: WBSItem; depth?: number }) {
  const [expanded, setExpanded] = useState(true)
  const hasChildren = item.children && item.children.length > 0
  return (
    <>
      <tr className="border-b border-neutral-50 hover:bg-surface-muted transition-micro">
        <td className="px-4 py-2.5">
          <div className="flex items-center gap-2" style={{ paddingLeft: depth * 20 }}>
            {hasChildren ? (
              <button onClick={() => setExpanded(!expanded)} className="text-neutral-400 hover:text-neutral-600">
                {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
            ) : (
              <div className="w-3.5 h-3.5 border-l border-b border-neutral-200 ml-0.5" />
            )}
            <span className={`text-body ${depth === 0 ? 'font-semibold text-neutral-800' : 'text-neutral-700'}`}>
              {item.title}
            </span>
          </div>
        </td>
        <td className="px-4 py-2.5"><Avatar name={item.assignee} size="sm" /></td>
        <td className="px-4 py-2.5 text-caption text-neutral-500">{item.startDate.replace('2026-', '')}</td>
        <td className="px-4 py-2.5 text-caption text-neutral-500">{item.endDate.replace('2026-', '')}</td>
        <td className="px-4 py-2.5">
          <div className="flex items-center gap-2">
            <ProgressBar value={item.progress} className="w-24" />
            <span className="text-caption font-medium text-neutral-600 tabular-nums">{item.progress}%</span>
          </div>
        </td>
        <td className="px-4 py-2.5">{taskStatusBadge(item.status)}</td>
      </tr>
      {hasChildren && expanded && item.children!.map(child => (
        <WBSRow key={child.id} item={child} depth={depth + 1} />
      ))}
    </>
  )
}

function WBSView({ items }: { items: WBSItem[] }) {
  return (
    <div className="bg-white rounded-card border border-neutral-100 overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="bg-surface-muted border-b border-neutral-100">
            <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500">タスク名</th>
            <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500">担当者</th>
            <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500">開始日</th>
            <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500">終了日</th>
            <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500 w-44">進捗</th>
            <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500">状態</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => <WBSRow key={item.id} item={item} />)}
        </tbody>
      </table>
    </div>
  )
}

// ── Timeline (Gantt) ──
const WEEKS = ['5/1', '5/8', '5/15', '5/22', '6/1', '6/8', '6/15', '6/22', '7/1', '7/8', '7/15', '7/22', '8/1']
const TIMELINE_START = new Date('2026-05-01')
const WEEK_PX = 64
function dateToOffset(dateStr: string) {
  const d = new Date(dateStr)
  const days = (d.getTime() - TIMELINE_START.getTime()) / (1000 * 60 * 60 * 24)
  return Math.max(0, (days / 7) * WEEK_PX)
}
function dateToDuration(start: string, end: string) {
  const s = new Date(start), e = new Date(end)
  const days = (e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)
  return Math.max(WEEK_PX / 2, (days / 7) * WEEK_PX)
}
const GANTT_COLORS = ['bg-primary', 'bg-secondary-600', 'bg-positive', 'bg-warning-600', 'bg-accent', 'bg-primary-700']
function flattenWBS(items: WBSItem[]): WBSItem[] {
  const result: WBSItem[] = []
  for (const item of items) { result.push(item); if (item.children) result.push(...item.children) }
  return result
}
function TimelineView({ items }: { items: WBSItem[] }) {
  const flat = flattenWBS(items)
  const totalWidth = WEEKS.length * WEEK_PX + 240
  return (
    <div className="bg-white rounded-card border border-neutral-100 overflow-hidden">
      <div className="overflow-x-auto scrollbar-thin">
        <div style={{ minWidth: totalWidth }}>
          <div className="flex border-b border-neutral-100 bg-surface-muted">
            <div className="w-60 shrink-0 px-4 py-2.5 text-caption font-semibold text-neutral-500 border-r border-neutral-100">タスク名</div>
            <div className="flex">
              {WEEKS.map(w => (
                <div key={w} className="text-center text-tiny text-neutral-400 py-2.5 border-r border-neutral-50" style={{ width: WEEK_PX }}>{w}</div>
              ))}
            </div>
          </div>
          {flat.map((item, idx) => {
            const depth = item.parentId ? 1 : 0
            const left = dateToOffset(item.startDate)
            const width = dateToDuration(item.startDate, item.endDate)
            const colorClass = GANTT_COLORS[idx % GANTT_COLORS.length]
            return (
              <div key={item.id} className="flex border-b border-neutral-50 hover:bg-surface-muted transition-micro">
                <div className="w-60 shrink-0 px-4 py-2 text-body truncate border-r border-neutral-100" style={{ paddingLeft: 16 + depth * 16 }}>
                  <span className={depth === 0 ? 'font-medium text-neutral-800' : 'text-neutral-600'}>{item.title}</span>
                </div>
                <div className="flex-1 relative py-2" style={{ height: 40 }}>
                  <div className={`gantt-bar absolute top-1.5 ${colorClass}`} style={{ left, width }} title={`${item.startDate} 〜 ${item.endDate}`}>
                    {width > 80 && item.progress > 0 && `${item.progress}%`}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ── Notion-like Documents ──
function DocumentsView({ projectId }: { projectId: string }) {
  const initial = useMemo(() => DOCUMENTS.filter(d => d.projectId === projectId), [projectId])
  const [docs, setDocs] = useState<Document[]>(initial)
  const [activeId, setActiveId] = useState<string>(initial[0]?.id || '')
  const [mode, setMode] = useState<'edit' | 'preview'>('preview')
  const active = docs.find(d => d.id === activeId)

  React.useEffect(() => {
    const next = DOCUMENTS.filter(d => d.projectId === projectId)
    setDocs(next)
    setActiveId(next[0]?.id || '')
  }, [projectId])

  const updateActive = (patch: Partial<Document>) => {
    if (!active) return
    setDocs(prev => prev.map(d => d.id === active.id ? { ...d, ...patch, updatedAt: new Date().toISOString().slice(0, 10), updatedBy: '新田章太' } : d))
  }
  const addDoc = () => {
    const id = `doc-${Date.now()}`
    const today = new Date().toISOString().slice(0, 10)
    const next: Document = {
      id, projectId, title: '無題のページ', content: '# 無題のページ\n\nここに内容を入力...',
      createdAt: today, updatedAt: today, updatedBy: '新田章太',
    }
    setDocs(prev => [...prev, next])
    setActiveId(id)
    setMode('edit')
  }
  const addLink = () => {
    if (!active) return
    const url = prompt('URLを入力してください')
    if (!url) return
    const title = prompt('タイトルを入力してください') || 'リンク'
    const type: 'google_drive' | 'sharepoint' = url.includes('sharepoint') ? 'sharepoint' : 'google_drive'
    updateActive({ externalLinks: [...(active.externalLinks || []), { title, url, type }] })
  }

  return (
    <div className="bg-white rounded-card border border-neutral-100 overflow-hidden flex" style={{ minHeight: 500 }}>
      {/* Sidebar */}
      <div className="w-[240px] border-r border-neutral-100 flex flex-col shrink-0">
        <div className="px-3 py-3 border-b border-neutral-100">
          <button onClick={addDoc} className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-caption font-medium text-primary hover:bg-primary-50 transition-micro">
            <Plus size={14} />新規ページ
          </button>
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-thin py-2">
          {docs.map(doc => (
            <button
              key={doc.id}
              onClick={() => setActiveId(doc.id)}
              className={cn(
                'w-full flex items-center gap-2 px-3 py-2 text-body text-left transition-micro',
                doc.id === activeId ? 'bg-primary-50 text-primary font-medium' : 'text-neutral-700 hover:bg-neutral-50',
              )}
            >
              <BookOpen size={14} className="shrink-0" />
              <span className="truncate">{doc.title}</span>
            </button>
          ))}
          {docs.length === 0 && (
            <p className="px-3 py-4 text-caption text-neutral-400">ドキュメントがありません</p>
          )}
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 min-w-0 overflow-y-auto">
        {active ? (
          <div className="px-8 py-6 max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-2">
              <input
                value={active.title}
                onChange={e => updateActive({ title: e.target.value })}
                className="text-page-title text-neutral-900 font-bold w-full bg-transparent outline-none border-none"
                placeholder="無題のページ"
                style={{ fontSize: 28 }}
              />
              <div className="flex rounded-lg border border-neutral-100 overflow-hidden shrink-0">
                <button onClick={() => setMode('edit')} className={cn('flex items-center gap-1 px-2.5 h-7 text-tiny font-medium', mode === 'edit' ? 'bg-primary text-white' : 'bg-white text-neutral-600')}><Edit3 size={11} />編集</button>
                <button onClick={() => setMode('preview')} className={cn('flex items-center gap-1 px-2.5 h-7 text-tiny font-medium border-l border-neutral-100', mode === 'preview' ? 'bg-primary text-white' : 'bg-white text-neutral-600')}><Eye size={11} />プレビュー</button>
              </div>
            </div>
            <div className="text-caption text-neutral-400 mb-4">最終更新: {active.updatedAt} by {active.updatedBy}</div>

            {mode === 'edit' ? (
              <textarea
                value={active.content}
                onChange={e => updateActive({ content: e.target.value })}
                rows={18}
                className="w-full rounded-lg border border-neutral-100 p-4 text-body text-neutral-700 font-mono outline-none focus:border-primary"
              />
            ) : (
              <div className="min-h-[300px]">{renderMarkdown(active.content)}</div>
            )}

            {/* External Links */}
            <div className="mt-8 pt-4 border-t border-neutral-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-caption font-semibold text-neutral-700">外部リンク</span>
                <button onClick={addLink} className="flex items-center gap-1 text-caption text-primary hover:underline">
                  <Plus size={12} />リンク追加
                </button>
              </div>
              <div className="space-y-1.5">
                {(active.externalLinks || []).map((l, i) => (
                  <a
                    key={i} href={l.url} target="_blank" rel="noreferrer"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-muted border border-neutral-100 hover:border-primary transition-micro"
                  >
                    {l.type === 'google_drive' ? <HardDrive size={14} className="text-primary" /> : <LinkIcon size={14} className="text-primary" />}
                    <span className="flex-1 text-body text-neutral-700 truncate">{l.title}</span>
                    <ExternalLink size={12} className="text-neutral-400" />
                  </a>
                ))}
                {(active.externalLinks || []).length === 0 && (
                  <p className="text-caption text-neutral-400">外部リンクはありません</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-neutral-400 text-body">ページを選択してください</div>
        )}
      </div>
    </div>
  )
}

// ── Workforce Tab ──
function WorkforceView({ projectId }: { projectId: string }) {
  const data = WORKFORCE_DATA[projectId]
  if (!data) {
    return <div className="bg-white rounded-card border border-neutral-100 p-8 text-center text-neutral-400">Workforce情報がありません</div>
  }

  return (
    <div className="space-y-4">
      {/* Banner */}
      <div className="flex items-center justify-between p-5 rounded-card bg-gradient-to-r from-primary-50 to-secondary-50 border border-primary-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary text-white flex items-center justify-center font-bold">TW</div>
          <div>
            <div className="text-section text-neutral-900">Track Workforce</div>
            <div className="text-caption text-neutral-600">このプロジェクトのWorkforce情報</div>
          </div>
        </div>
        <Button size="sm" variant="primary" icon={ExternalLink}>Workforceで開く</Button>
      </div>

      {/* 3-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Members */}
        <div className="bg-white rounded-card border border-neutral-100 p-5">
          <div className="flex items-center gap-2 mb-3">
            <Users size={16} className="text-primary" />
            <h3 className="text-section text-neutral-900">プロジェクト体制</h3>
          </div>
          <div className="space-y-2">
            {data.members.map(m => (
              <div key={m.name} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-surface-muted">
                <Avatar name={m.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="text-body text-neutral-800 truncate">{m.name}</div>
                  <div className="text-caption text-neutral-400 truncate">{m.role}</div>
                </div>
                <span className="text-caption font-semibold text-primary tabular-nums">{m.allocation}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Contract */}
        <div className="bg-white rounded-card border border-neutral-100 p-5">
          <div className="flex items-center gap-2 mb-3">
            <FileText size={16} className="text-primary" />
            <h3 className="text-section text-neutral-900">契約情報</h3>
          </div>
          <dl className="space-y-2 text-body">
            <div>
              <dt className="text-caption text-neutral-400">契約タイプ</dt>
              <dd className="text-neutral-800 font-medium">{data.contract.type}</dd>
            </div>
            <div>
              <dt className="text-caption text-neutral-400">契約期間</dt>
              <dd className="text-neutral-800">{data.contract.period}</dd>
            </div>
            <div>
              <dt className="text-caption text-neutral-400">金額</dt>
              <dd className="text-neutral-800 font-semibold">{data.contract.amount}</dd>
            </div>
            <div className="pt-2">
              {data.contract.status === 'active' ? <Badge variant="success" dot>有効</Badge>
                : data.contract.status === 'pending' ? <Badge variant="warning" dot>保留</Badge>
                : <Badge variant="muted">期限切れ</Badge>}
            </div>
          </dl>
        </div>

        {/* Documents */}
        <div className="bg-white rounded-card border border-neutral-100 p-5">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen size={16} className="text-primary" />
            <h3 className="text-section text-neutral-900">ドキュメント</h3>
          </div>
          <div className="space-y-1.5">
            {data.documents.map(doc => (
              <div key={doc.name} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-surface-muted">
                <FileText size={13} className="text-primary shrink-0" />
                <span className="flex-1 text-caption text-neutral-700 truncate">{doc.name}</span>
                <span className="text-tiny text-neutral-400 shrink-0">{doc.updatedAt.replace('2026-', '')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hours table */}
      <div className="bg-white rounded-card border border-neutral-100 overflow-hidden">
        <div className="px-4 py-3 border-b border-neutral-100">
          <h3 className="text-section text-neutral-900">稼働状況</h3>
        </div>
        <table className="w-full">
          <thead>
            <tr className="bg-surface-muted border-b border-neutral-100">
              <th className="text-left px-4 py-2.5 text-caption font-semibold text-neutral-500">メンバー</th>
              <th className="text-left px-4 py-2.5 text-caption font-semibold text-neutral-500">今月稼働</th>
              <th className="text-left px-4 py-2.5 text-caption font-semibold text-neutral-500">予定稼働</th>
              <th className="text-left px-4 py-2.5 text-caption font-semibold text-neutral-500">差異</th>
              <th className="text-left px-4 py-2.5 text-caption font-semibold text-neutral-500">スキル</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-50">
            {data.hours.map(h => {
              const diff = h.thisMonth - h.planned
              return (
                <tr key={h.name} className="hover:bg-surface-muted transition-micro">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Avatar name={h.name} size="sm" />
                      <span className="text-body text-neutral-800">{h.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-body text-neutral-700 tabular-nums">{h.thisMonth}h</td>
                  <td className="px-4 py-3 text-body text-neutral-500 tabular-nums">{h.planned}h</td>
                  <td className={cn('px-4 py-3 text-body tabular-nums font-medium', diff > 10 ? 'text-negative' : diff < -10 ? 'text-warning-700' : 'text-neutral-600')}>
                    {diff > 0 ? '+' : ''}{diff}h
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {h.skills.map(s => (
                        <span key={s} className="text-tiny px-1.5 py-0.5 bg-primary-50 text-primary rounded-full">{s}</span>
                      ))}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Backlog Tab ──
function BacklogView({ projectId, tasks, onSelect }: { projectId: string; tasks: Task[]; onSelect: (t: Task) => void }) {
  const projectSprints = SPRINTS.filter(s => s.projectId === projectId)
  const [sprintFilter, setSprintFilter] = useState<string>('backlog')
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const filtered = tasks.filter(t => {
    if (sprintFilter === 'backlog') return !t.sprintId
    return t.sprintId === sprintFilter
  })
  const total = filtered.reduce((sum, t) => sum + (t.storyPoints || 0), 0)

  const toggle = (id: string) => {
    setSelected(prev => {
      const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n
    })
  }

  const moveToSprint = () => {
    if (selected.size === 0) return
    const target = projectSprints.find(s => s.status === 'active') || projectSprints[0]
    if (!target) return
    alert(`${selected.size}件を ${target.name} に追加しました（モック）`)
    setSelected(new Set())
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <select
          value={sprintFilter}
          onChange={e => setSprintFilter(e.target.value)}
          className="h-9 rounded-lg border border-neutral-100 bg-white px-3 pr-8 text-body focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="backlog">バックログ</option>
          {projectSprints.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <span className="text-caption text-neutral-500">{filtered.length}件 · 合計 {total}pt</span>
        {selected.size > 0 && (
          <Button size="sm" variant="primary" onClick={moveToSprint}>選択をスプリントに追加 ({selected.size})</Button>
        )}
      </div>

      <div className="bg-white rounded-card border border-neutral-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-surface-muted border-b border-neutral-100">
              <th className="px-4 py-2.5 w-8"></th>
              <th className="text-left px-4 py-2.5 text-caption font-semibold text-neutral-500">タスク名</th>
              <th className="text-left px-4 py-2.5 text-caption font-semibold text-neutral-500 w-20">ポイント</th>
              <th className="text-left px-4 py-2.5 text-caption font-semibold text-neutral-500 w-20">優先度</th>
              <th className="text-left px-4 py-2.5 text-caption font-semibold text-neutral-500">担当者</th>
              <th className="text-left px-4 py-2.5 text-caption font-semibold text-neutral-500">ステータス</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-50">
            {filtered.map(t => (
              <tr key={t.id} className="hover:bg-surface-muted transition-micro">
                <td className="px-4 py-2.5">
                  <input type="checkbox" checked={selected.has(t.id)} onChange={() => toggle(t.id)} className="w-4 h-4 accent-primary" />
                </td>
                <td className="px-4 py-2.5">
                  <button onClick={() => onSelect(t)} className="text-body text-neutral-800 text-left hover:text-primary">{t.title}</button>
                </td>
                <td className="px-4 py-2.5 text-body font-medium text-neutral-700 tabular-nums">{t.storyPoints || '-'}</td>
                <td className="px-4 py-2.5">{priorityBadge(t.priority)}</td>
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <Avatar name={t.assignee} size="sm" />
                    <span className="text-caption text-neutral-600">{t.assignee}</span>
                  </div>
                </td>
                <td className="px-4 py-2.5">{taskStatusBadge(t.status)}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-12 text-center text-caption text-neutral-400">該当タスクがありません</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// suppress unused
void priorityCardClass

// ── Main Component ──
export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('board')
  const [boardView, setBoardView] = useState<'kanban' | 'calendar'>('kanban')
  const [openTask, setOpenTask] = useState<Task | null>(null)

  const project = PROJECTS.find(p => p.id === id)
  const projectTasks = useMemo(() => TASKS.filter(t => t.projectId === id).map(hydrateTask), [id])
  const projectWBS = WBS_ITEMS.filter(w => w.projectId === id)

  if (!project) {
    return <div className="text-center py-16 text-neutral-400">プロジェクトが見つかりません</div>
  }

  return (
    <div className="space-y-5">
      {/* Project Header */}
      <div className="bg-white rounded-card border border-neutral-100 p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-page-title text-neutral-900">{project.name}</h1>
            <p className="text-body text-neutral-500 mt-1">{project.description}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {project.tags.map(tag => (
                <span key={tag} className="text-tiny px-2 py-0.5 bg-neutral-50 text-neutral-600 rounded-full border border-neutral-100">{tag}</span>
              ))}
            </div>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-kpi text-primary font-bold">{project.progress}%</div>
            <div className="text-caption text-neutral-400">完了</div>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5 pt-4 border-t border-neutral-100">
          <div>
            <div className="text-caption text-neutral-400">開始日</div>
            <div className="text-body font-medium text-neutral-800">{project.startDate}</div>
          </div>
          <div>
            <div className="text-caption text-neutral-400">終了日</div>
            <div className="text-body font-medium text-neutral-800">{project.endDate}</div>
          </div>
          <div>
            <div className="text-caption text-neutral-400">チーム</div>
            <div className="flex items-center gap-1.5 mt-1">
              {project.team.slice(0, 3).map(name => (
                <Avatar key={name} name={name} size="sm" />
              ))}
              {project.team.length > 3 && (
                <span className="text-caption text-neutral-400">+{project.team.length - 3}</span>
              )}
            </div>
          </div>
          <div>
            <div className="text-caption text-neutral-400">タスク数</div>
            <div className="text-body font-medium text-neutral-800">{projectTasks.length}件</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { id: 'board', label: 'ボード', icon: LayoutGrid },
          { id: 'wbs', label: 'WBS', icon: AlignLeft },
          { id: 'timeline', label: 'タイムライン', icon: BarChart2 },
          { id: 'backlog', label: 'バックログ', icon: ListChecks },
          { id: 'docs', label: 'ドキュメント', icon: FileText },
          { id: 'workforce', label: 'Workforce連携', icon: Users },
          { id: 'analytics', label: '分析', icon: TrendingUp },
        ]}
        active={activeTab}
        onChange={(tab) => {
          if (tab === 'analytics') {
            navigate(`/projects/${id}/analytics`)
          } else {
            setActiveTab(tab)
          }
        }}
      />

      {/* Tab Content */}
      <div>
        {activeTab === 'board' && (
          <div className="space-y-3">
            <div className="flex justify-end">
              <ToggleGroup
                options={[
                  { id: 'kanban', label: 'カンバン', icon: LayoutGrid },
                  { id: 'calendar', label: 'カレンダー', icon: CalendarIcon },
                ]}
                value={boardView}
                onChange={v => setBoardView(v as 'kanban' | 'calendar')}
              />
            </div>
            {boardView === 'kanban'
              ? <KanbanBoard tasks={projectTasks} onSelect={setOpenTask} />
              : <CalendarView tasks={projectTasks} onSelect={setOpenTask} />
            }
          </div>
        )}
        {activeTab === 'wbs' && <WBSView items={projectWBS} />}
        {activeTab === 'timeline' && <TimelineView items={projectWBS} />}
        {activeTab === 'backlog' && <BacklogView projectId={id!} tasks={projectTasks} onSelect={setOpenTask} />}
        {activeTab === 'docs' && <DocumentsView projectId={id!} />}
        {activeTab === 'workforce' && <WorkforceView projectId={id!} />}
      </div>

      {/* Task Detail Panel */}
      {openTask && (
        <TaskDetailPanel
          task={openTask}
          onClose={() => setOpenTask(null)}
          onUpdate={(updated) => setOpenTask(updated)}
        />
      )}
    </div>
  )
}
