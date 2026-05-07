import React, { useState } from 'react'
import { Plus, Filter } from 'lucide-react'
import { Button, Badge, Avatar, Checkbox, Select, SearchInput, Modal, Input } from '../components/ui'
import { TASKS, PROJECTS } from '../mock-data'
import type { Task } from '../types'

function statusBadge(status: Task['status']) {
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

export function TasksPage() {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [statusFilter, setStatusFilter] = useState('all')
  const [projectFilter, setProjectFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [addModal, setAddModal] = useState(false)

  const filtered = TASKS.filter(task => {
    if (statusFilter !== 'all' && task.status !== statusFilter) return false
    if (projectFilter !== 'all' && task.projectId !== projectFilter) return false
    if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false
    if (search && !task.title.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const allSelected = filtered.length > 0 && filtered.every(t => selected.has(t.id))
  const toggleAll = () => {
    if (allSelected) {
      setSelected(prev => {
        const next = new Set(prev)
        filtered.forEach(t => next.delete(t.id))
        return next
      })
    } else {
      setSelected(prev => {
        const next = new Set(prev)
        filtered.forEach(t => next.add(t.id))
        return next
      })
    }
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-page-title text-neutral-900">マイタスク</h1>
          <p className="text-caption text-neutral-500 mt-0.5">{filtered.length}件のタスク</p>
        </div>
        <Button icon={Plus} size="sm" onClick={() => setAddModal(true)}>タスクを追加</Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 p-4 bg-white rounded-card border border-neutral-100">
        <Filter size={14} className="text-neutral-400" />
        <SearchInput value={search} onChange={setSearch} placeholder="タスクを検索..." />
        <Select
          options={[
            { value: 'all', label: '全ステータス' },
            { value: 'todo', label: '未着手' },
            { value: 'in_progress', label: '進行中' },
            { value: 'review', label: 'レビュー' },
            { value: 'done', label: '完了' },
          ]}
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="w-36"
        />
        <Select
          options={[
            { value: 'all', label: '全プロジェクト' },
            ...PROJECTS.map(p => ({ value: p.id, label: p.name })),
          ]}
          value={projectFilter}
          onChange={e => setProjectFilter(e.target.value)}
          className="w-48"
        />
        <Select
          options={[
            { value: 'all', label: '全優先度' },
            { value: 'high', label: '高' },
            { value: 'medium', label: '中' },
            { value: 'low', label: '低' },
          ]}
          value={priorityFilter}
          onChange={e => setPriorityFilter(e.target.value)}
          className="w-28"
        />
        {selected.size > 0 && (
          <span className="text-caption text-neutral-500 ml-auto">{selected.size}件選択中</span>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-card border border-neutral-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-surface-muted border-b border-neutral-100">
              <th className="px-4 py-3 w-8">
                <Checkbox checked={allSelected} onChange={toggleAll} />
              </th>
              <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500">タスク名</th>
              <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500">プロジェクト</th>
              <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500">ステータス</th>
              <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500">優先度</th>
              <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500">担当者</th>
              <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500">期限</th>
              <th className="text-left px-4 py-3 text-caption font-semibold text-neutral-500">スキルタグ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-50">
            {filtered.map(task => {
              const project = PROJECTS.find(p => p.id === task.projectId)
              return (
                <tr
                  key={task.id}
                  className={`hover:bg-surface-muted transition-micro ${selected.has(task.id) ? 'bg-primary-50' : ''}`}
                >
                  <td className="px-4 py-3">
                    <Checkbox checked={selected.has(task.id)} onChange={() => toggleSelect(task.id)} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-body font-medium text-neutral-900">{task.title}</div>
                    {task.githubPR && (
                      <div className="text-tiny text-positive mt-0.5">PR連携あり</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-caption text-neutral-600">{project?.name}</span>
                  </td>
                  <td className="px-4 py-3">{statusBadge(task.status)}</td>
                  <td className="px-4 py-3">{priorityBadge(task.priority)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Avatar name={task.assignee} size="sm" />
                      <span className="text-caption text-neutral-600">{task.assignee}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-caption text-neutral-500">{task.dueDate}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {task.skillTags.slice(0, 2).map(tag => (
                        <span key={tag} className="text-tiny px-1.5 py-0.5 bg-primary-50 text-primary rounded-full whitespace-nowrap">
                          {tag}
                        </span>
                      ))}
                      {task.skillTags.length > 2 && (
                        <span className="text-tiny text-neutral-400">+{task.skillTags.length - 2}</span>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-caption text-neutral-400">
                  条件に一致するタスクがありません
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Task Modal */}
      <Modal open={addModal} onClose={() => setAddModal(false)} title="タスクを追加" size="md">
        <div className="space-y-4">
          <Input label="タスク名" placeholder="タスクのタイトルを入力" />
          <Select
            label="プロジェクト"
            options={PROJECTS.map(p => ({ value: p.id, label: p.name }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="優先度"
              options={[
                { value: 'high', label: '高' },
                { value: 'medium', label: '中' },
                { value: 'low', label: '低' },
              ]}
            />
            <Input label="期限" type="date" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setAddModal(false)}>キャンセル</Button>
            <Button size="sm" onClick={() => setAddModal(false)}>追加する</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
