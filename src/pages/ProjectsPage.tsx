import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, LayoutGrid, List, Calendar } from 'lucide-react'
import { Button, Badge, AvatarGroup, ProgressBar, ToggleGroup } from '../components/ui'
import { PROJECTS } from '../mock-data'
import { NewProjectModal } from '../components/NewProjectModal'
import type { Project } from '../types'

function statusLabel(status: Project['status']) {
  if (status === 'active') return <Badge variant="success" dot>進行中</Badge>
  if (status === 'planning') return <Badge variant="info" dot>計画中</Badge>
  if (status === 'completed') return <Badge variant="muted" dot>完了</Badge>
  if (status === 'on_hold') return <Badge variant="warning" dot>保留</Badge>
  return <Badge>{status}</Badge>
}

function priorityLabel(priority: Project['priority']) {
  if (priority === 'high') return <Badge variant="danger">高</Badge>
  if (priority === 'medium') return <Badge variant="warning">中</Badge>
  return <Badge variant="muted">低</Badge>
}

function progressColor(progress: number) {
  if (progress >= 80) return 'bg-positive'
  if (progress >= 50) return 'bg-primary'
  if (progress >= 20) return 'bg-warning'
  return 'bg-neutral-300'
}

function loadCustom(): Project[] {
  try {
    const raw = localStorage.getItem('wb-projects-custom')
    return raw ? JSON.parse(raw) as Project[] : []
  } catch { return [] }
}

export function ProjectsPage() {
  const navigate = useNavigate()
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [modalOpen, setModalOpen] = useState(false)
  const [custom, setCustom] = useState<Project[]>(loadCustom)
  const allProjects = [...PROJECTS, ...custom]

  const handleCreate = (p: Project) => {
    const next = [...custom, p]
    setCustom(next)
    try { localStorage.setItem('wb-projects-custom', JSON.stringify(next)) } catch {}
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-page-title text-neutral-900">プロジェクト</h1>
          <p className="text-caption text-neutral-500 mt-0.5">{allProjects.length}件のプロジェクト</p>
        </div>
        <div className="flex items-center gap-3">
          <ToggleGroup
            options={[
              { id: 'grid', label: 'グリッド', icon: LayoutGrid },
              { id: 'list', label: 'リスト', icon: List },
            ]}
            value={view}
            onChange={v => setView(v as 'grid' | 'list')}
          />
          <Button icon={Plus} size="sm" onClick={() => setModalOpen(true)}>新規プロジェクト</Button>
        </div>
      </div>

      {/* Grid View */}
      {view === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {allProjects.map(project => (
            <div
              key={project.id}
              onClick={() => navigate(`/projects/${project.id}`)}
              className="bg-white rounded-card border border-neutral-100 p-5 hover:shadow-md transition-shadow cursor-pointer group"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-body font-semibold text-neutral-900 group-hover:text-primary transition-micro truncate">
                    {project.name}
                  </h3>
                  <p className="text-caption text-neutral-500 mt-1 line-clamp-2">{project.description}</p>
                </div>
                <div className="ml-3 shrink-0">{priorityLabel(project.priority)}</div>
              </div>

              {/* Status */}
              <div className="flex items-center gap-2 mb-4">
                {statusLabel(project.status)}
                <span className="text-tiny text-neutral-400">更新: {project.endDate.replace('2026-', '')}</span>
              </div>

              {/* Progress */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-caption text-neutral-500">進捗</span>
                  <span className="text-caption font-semibold text-neutral-700">{project.progress}%</span>
                </div>
                <ProgressBar value={project.progress} color={progressColor(project.progress)} />
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1 mb-4">
                {project.tags.map(tag => (
                  <span key={tag} className="text-tiny px-2 py-0.5 bg-neutral-50 text-neutral-600 rounded-full border border-neutral-100">
                    {tag}
                  </span>
                ))}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-neutral-50">
                <AvatarGroup names={project.team} max={4} />
                <div className="flex items-center gap-1 text-caption text-neutral-400">
                  <Calendar size={12} />
                  <span>{project.endDate.replace('2026-', '')}まで</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List View */}
      {view === 'list' && (
        <div className="bg-white rounded-card border border-neutral-100 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-100 bg-surface-muted">
                <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500">プロジェクト名</th>
                <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500">ステータス</th>
                <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500 w-32">進捗</th>
                <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500">チーム</th>
                <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500">期限</th>
                <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500">優先度</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-50">
              {allProjects.map(project => (
                <tr
                  key={project.id}
                  onClick={() => navigate(`/projects/${project.id}`)}
                  className="hover:bg-surface-muted cursor-pointer transition-micro"
                >
                  <td className="px-4 py-3">
                    <div className="text-body font-medium text-neutral-900">{project.name}</div>
                    <div className="text-caption text-neutral-400 mt-0.5 truncate max-w-xs">{project.description}</div>
                  </td>
                  <td className="px-4 py-3">{statusLabel(project.status)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <ProgressBar value={project.progress} color={progressColor(project.progress)} className="w-20" />
                      <span className="text-caption font-medium text-neutral-600 tabular-nums w-8">{project.progress}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <AvatarGroup names={project.team} max={3} />
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-body text-neutral-600">{project.endDate}</span>
                  </td>
                  <td className="px-4 py-3">{priorityLabel(project.priority)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <NewProjectModal open={modalOpen} onClose={() => setModalOpen(false)} onCreate={handleCreate} />
    </div>
  )
}
