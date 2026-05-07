import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ComposedChart, Line, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, AreaChart,
} from 'recharts'
import { ArrowLeft } from 'lucide-react'
import { KpiCard, Card, Button } from '../components/ui'
import { PROJECTS, TASKS } from '../mock-data'
import {
  SPRINTS, BURNDOWN_DATA, VELOCITY_DATA, WORKLOAD_DATA, CUMULATIVE_FLOW_DATA,
} from '../mock-data-extra'

export function AnalyticsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const project = PROJECTS.find(p => p.id === id)
  const projectSprints = SPRINTS.filter(s => s.projectId === id)
  const activeSprint = projectSprints.find(s => s.status === 'active') || projectSprints[0]
  const [selectedSprintId, setSelectedSprintId] = useState(activeSprint?.id || '')

  if (!project) {
    return <div className="py-16 text-center text-neutral-400">プロジェクトが見つかりません</div>
  }

  const projectTasks = TASKS.filter(t => t.projectId === id)
  const total = projectTasks.length
  const done = projectTasks.filter(t => t.status === 'done').length
  const remaining = total - done
  const pct = total > 0 ? Math.round((done / total) * 100) : 0

  const burndown = BURNDOWN_DATA[selectedSprintId] || BURNDOWN_DATA[Object.keys(BURNDOWN_DATA)[0]] || []

  const burndownChart = burndown.map(p => ({
    date: p.date.replace('2026-', ''),
    ideal: p.ideal,
    actual: p.actual,
    diff: p.actual !== null ? Math.max(0, p.actual - p.ideal) : 0,
  }))

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate(`/projects/${id}`)}>戻る</Button>
        <div>
          <h1 className="text-page-title text-neutral-900">{project.name} - 分析</h1>
          <p className="text-caption text-neutral-500 mt-0.5">スプリント分析・ベロシティ・ワークロード</p>
        </div>
        <div className="ml-auto">
          <select
            value={selectedSprintId}
            onChange={e => setSelectedSprintId(e.target.value)}
            className="h-9 rounded-lg border border-neutral-100 bg-white px-3 pr-8 text-body focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          >
            {projectSprints.map(s => (
              <option key={s.id} value={s.id}>{s.name} ({s.status === 'active' ? '進行中' : s.status === 'completed' ? '完了' : '計画中'})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="総タスク" value={`${total}件`} />
        <KpiCard label="完了" value={`${done}件`} change={pct} trend={pct >= 70 ? 'up' : 'flat'} />
        <KpiCard label="残り" value={`${remaining}件`} />
        <KpiCard label="完了率" value={`${pct}%`} trend={pct >= 70 ? 'up' : pct >= 40 ? 'flat' : 'down'} />
      </div>

      {/* Burndown */}
      <Card>
        <Card.Body>
          <h2 className="text-section-title text-neutral-900 mb-3">バーンダウンチャート</h2>
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={burndownChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e6e6e7" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8e9094' }} />
              <YAxis tick={{ fontSize: 11, fill: '#8e9094' }} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="diff" name="差異" fill="#fde1aa" stroke="none" />
              <Line type="monotone" dataKey="ideal" name="理想" stroke="#8e9094" strokeDasharray="5 5" dot={false} />
              <Line type="monotone" dataKey="actual" name="実績" stroke="#1A58AF" strokeWidth={2} dot={{ r: 3 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </Card.Body>
      </Card>

      {/* Velocity + Cumulative Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <Card.Body>
            <h2 className="text-section-title text-neutral-900 mb-3">ベロシティ</h2>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={VELOCITY_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6e6e7" vertical={false} />
                <XAxis dataKey="sprint" tick={{ fontSize: 11, fill: '#8e9094' }} />
                <YAxis tick={{ fontSize: 11, fill: '#8e9094' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="planned" name="計画" fill="#94baef" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" name="実績" fill="#1A58AF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card.Body>
        </Card>

        <Card>
          <Card.Body>
            <h2 className="text-section-title text-neutral-900 mb-3">累積フロー図</h2>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={CUMULATIVE_FLOW_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6e6e7" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8e9094' }} />
                <YAxis tick={{ fontSize: 11, fill: '#8e9094' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="todo" stackId="1" name="未着手" stroke="#1A58AF" fill="#1A58AF" />
                <Area type="monotone" dataKey="in_progress" stackId="1" name="進行中" stroke="#4bcacb" fill="#4bcacb" />
                <Area type="monotone" dataKey="review" stackId="1" name="レビュー" stroke="#fab631" fill="#fab631" />
                <Area type="monotone" dataKey="done" stackId="1" name="完了" stroke="#288f73" fill="#288f73" />
              </AreaChart>
            </ResponsiveContainer>
          </Card.Body>
        </Card>
      </div>

      {/* Workload */}
      <Card>
        <Card.Body>
          <h2 className="text-section-title text-neutral-900 mb-3">チームワークロード（今月）</h2>
          <div className="space-y-3">
            {WORKLOAD_DATA.map(w => {
              const over = w.actual > w.capacity
              const pct = Math.min(120, Math.round((w.actual / w.capacity) * 100))
              return (
                <div key={w.name} className="flex items-center gap-3">
                  <div className="w-24 text-body text-neutral-700 shrink-0">{w.name}</div>
                  <div className="flex-1 relative h-6 rounded-lg bg-neutral-100 overflow-hidden">
                    <div
                      className={`h-full rounded-lg transition-all ${over ? 'bg-negative' : 'bg-primary'}`}
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                    <div className="absolute top-0 bottom-0 w-px border-l border-dashed border-neutral-400" style={{ left: `${(w.capacity / (w.capacity * 1.2)) * 100}%` }} />
                  </div>
                  <div className="w-32 text-caption text-neutral-600 shrink-0 text-right tabular-nums">
                    <span className={over ? 'text-negative font-semibold' : ''}>{w.actual}h</span>
                    <span className="text-neutral-400"> / {w.capacity}h</span>
                  </div>
                </div>
              )
            })}
          </div>
        </Card.Body>
      </Card>
    </div>
  )
}
