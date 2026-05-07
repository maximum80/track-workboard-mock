import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FolderKanban, CheckSquare, Clock, Zap,
  GitPullRequest, Star, AlertCircle, ArrowRight,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { KpiCard, Badge, Avatar, ProgressBar, Card } from '../components/ui'
import { PROJECTS, TASKS, SKILL_ACTIVITIES } from '../mock-data'

const SKILL_GROWTH_DATA = [
  { month: '12月', points: 42 },
  { month: '1月', points: 58 },
  { month: '2月', points: 71 },
  { month: '3月', points: 89 },
  { month: '4月', points: 95 },
  { month: '5月', points: 112 },
]

type ActivityType = 'task' | 'skill' | 'pr' | 'report'
const ACTIVITY_FEED: { id: string; type: ActivityType; text: string; time: string; project?: string }[] = [
  { id: 'a1', type: 'task', text: 'リクルート社向けV3プレゼン資料作成 を完了', time: '今日 10:30', project: 'タクソノミーV3開発' },
  { id: 'a2', type: 'skill', text: 'プロダクトマネジメント スキルLv4 を獲得', time: '今日 10:30' },
  { id: 'a3', type: 'pr', text: 'PR #1234 タクソノミーV3 スキル習熟度API がマージされました', time: '昨日 17:45' },
  { id: 'a4', type: 'task', text: 'スキル習熟度APIエンドポイント設計 をレビュー中に移動', time: '昨日 14:20', project: 'タクソノミーV3開発' },
  { id: 'a5', type: 'skill', text: 'TypeScript スキルLv3 を獲得', time: '5/7 18:00' },
  { id: 'a6', type: 'report', text: '日報を作成しました（5/7）', time: '5/7 19:30' },
  { id: 'a7', type: 'task', text: 'Track Workboard デザインシステム構築 を完了', time: '5/7 17:00', project: 'Track Workboard実装' },
]

function ActivityIcon({ type }: { type: ActivityType }) {
  if (type === 'task') return <CheckSquare size={14} className="text-primary" />
  if (type === 'skill') return <Star size={14} className="text-warning-600" />
  if (type === 'pr') return <GitPullRequest size={14} className="text-positive" />
  return <Clock size={14} className="text-neutral-400" />
}

function statusBadge(status: string) {
  if (status === 'todo') return <Badge variant="muted">未着手</Badge>
  if (status === 'in_progress') return <Badge variant="info" dot>進行中</Badge>
  if (status === 'review') return <Badge variant="warning" dot>レビュー</Badge>
  if (status === 'done') return <Badge variant="success" dot>完了</Badge>
  return <Badge>{status}</Badge>
}

export function DashboardPage() {
  const navigate = useNavigate()
  const myTasks = TASKS.filter(t => t.assignee === '新田章太' && t.status !== 'done').slice(0, 5)
  const activeProjects = PROJECTS.filter(p => p.status === 'active')

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="アクティブプロジェクト"
          value="3"
          change={0}
          trend="flat"
          icon={<FolderKanban size={16} />}
        />
        <KpiCard
          label="今週のタスク完了"
          value="12件"
          change={20}
          trend="up"
          icon={<CheckSquare size={16} />}
        />
        <KpiCard
          label="稼働時間（今月）"
          value="142h"
          change={5}
          trend="up"
          icon={<Clock size={16} />}
        />
        <KpiCard
          label="スキルアップデート"
          value="5件"
          change={25}
          trend="up"
          icon={<Zap size={16} />}
        />
      </div>

      {/* Middle Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Tasks */}
        <Card>
          <Card.Body className="p-0">
            <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100">
              <h2 className="text-section-title text-neutral-900">マイタスク</h2>
              <button
                onClick={() => navigate('/tasks')}
                className="flex items-center gap-1 text-caption text-primary hover:underline"
              >
                すべて見る <ArrowRight size={12} />
              </button>
            </div>
            <div className="divide-y divide-neutral-50">
              {myTasks.map(task => {
                const project = PROJECTS.find(p => p.id === task.projectId)
                return (
                  <div key={task.id} className="flex items-center gap-3 px-5 py-3 hover:bg-surface-muted transition-micro">
                    <div className="flex-1 min-w-0">
                      <div className="text-body text-neutral-800 truncate">{task.title}</div>
                      <div className="text-caption text-neutral-400 mt-0.5">{project?.name}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {statusBadge(task.status)}
                      <span className="text-caption text-neutral-400">{task.dueDate.replace('2026-', '')}</span>
                    </div>
                  </div>
                )
              })}
              {myTasks.length === 0 && (
                <div className="px-5 py-8 text-center text-caption text-neutral-400">
                  アクティブなタスクはありません
                </div>
              )}
            </div>
          </Card.Body>
        </Card>

        {/* Project Progress */}
        <Card>
          <Card.Body className="p-0">
            <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100">
              <h2 className="text-section-title text-neutral-900">プロジェクト進捗</h2>
              <button
                onClick={() => navigate('/projects')}
                className="flex items-center gap-1 text-caption text-primary hover:underline"
              >
                すべて見る <ArrowRight size={12} />
              </button>
            </div>
            <div className="divide-y divide-neutral-50">
              {activeProjects.map(project => (
                <div
                  key={project.id}
                  className="px-5 py-3 hover:bg-surface-muted transition-micro cursor-pointer"
                  onClick={() => navigate(`/projects/${project.id}`)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-body font-medium text-neutral-800 truncate">{project.name}</span>
                    <span className="text-caption font-semibold text-primary ml-2 shrink-0">{project.progress}%</span>
                  </div>
                  <ProgressBar value={project.progress} />
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex -space-x-1.5">
                      {project.team.slice(0, 3).map(name => (
                        <Avatar key={name} name={name} size="sm" className="ring-1 ring-white" />
                      ))}
                      {project.team.length > 3 && (
                        <div className="w-7 h-7 rounded-full bg-neutral-100 text-neutral-500 text-tiny font-medium flex items-center justify-center ring-1 ring-white">
                          +{project.team.length - 3}
                        </div>
                      )}
                    </div>
                    <span className="text-caption text-neutral-400">{project.endDate.replace('2026-', '')}まで</span>
                  </div>
                </div>
              ))}
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activity Feed */}
        <Card>
          <Card.Body className="p-0">
            <div className="px-5 py-4 border-b border-neutral-100">
              <h2 className="text-section-title text-neutral-900">最近のアクティビティ</h2>
            </div>
            <div className="divide-y divide-neutral-50">
              {ACTIVITY_FEED.map(item => (
                <div key={item.id} className="flex items-start gap-3 px-5 py-3">
                  <div className="w-6 h-6 rounded-full bg-neutral-50 flex items-center justify-center shrink-0 mt-0.5">
                    <ActivityIcon type={item.type} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-body text-neutral-700">{item.text}</p>
                    {item.project && (
                      <span className="text-tiny text-primary bg-primary-50 px-1.5 py-0.5 rounded-full">{item.project}</span>
                    )}
                  </div>
                  <span className="text-tiny text-neutral-400 shrink-0 mt-0.5">{item.time}</span>
                </div>
              ))}
            </div>
          </Card.Body>
        </Card>

        {/* Skill Growth Chart */}
        <Card>
          <Card.Body>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-section-title text-neutral-900">スキル成長（過去6ヶ月）</h2>
              <button
                onClick={() => navigate('/skills')}
                className="flex items-center gap-1 text-caption text-primary hover:underline"
              >
                詳細 <ArrowRight size={12} />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={SKILL_GROWTH_DATA} barSize={24}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6e6e7" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#8e9094' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#8e9094' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e6e6e7' }}
                  formatter={(v: number) => [`${v}pt`, 'スキルポイント']}
                />
                <Bar dataKey="points" fill="#1A58AF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {SKILL_ACTIVITIES.slice(0, 4).map(act => (
                <div key={act.id} className="flex items-center gap-2 text-caption">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }, (_, i) => (
                      <span key={i} className={`w-1.5 h-1.5 rounded-full ${i < act.skillLevel ? 'bg-primary' : 'bg-neutral-200'}`} />
                    ))}
                  </div>
                  <span className="text-neutral-700 truncate">{act.skillName}</span>
                </div>
              ))}
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* Alert */}
      <div className="flex items-start gap-3 p-4 bg-warning-50 border border-warning-200 rounded-card">
        <AlertCircle size={16} className="text-warning-700 shrink-0 mt-0.5" />
        <div>
          <p className="text-body font-medium text-warning-800">TOYOTA SEDB移行がブロック中</p>
          <p className="text-caption text-warning-700 mt-0.5">Azure AD仕様変更によりSSO実装が一時停止。TMC窓口担当者との再調整が必要です。</p>
        </div>
      </div>
    </div>
  )
}
