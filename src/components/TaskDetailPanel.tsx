import React, { useState, useEffect } from 'react'
import { X, Plus, Trash2, FileText, Send, Eye, Edit3 } from 'lucide-react'
import { Badge, Avatar, Button, cn } from './ui'
import { renderMarkdown } from './Markdown'
import type { Task, SubTask, Comment, ActivityLog, TaskStatus, Priority } from '../types'

interface TaskDetailPanelProps {
  task: Task | null
  onClose: () => void
  onUpdate: (task: Task) => void
}

const STATUS_OPTIONS: { value: TaskStatus; label: string; variant: 'muted' | 'info' | 'warning' | 'success' }[] = [
  { value: 'todo', label: '未着手', variant: 'muted' },
  { value: 'in_progress', label: '進行中', variant: 'info' },
  { value: 'review', label: 'レビュー', variant: 'warning' },
  { value: 'done', label: '完了', variant: 'success' },
]

const PRIORITY_OPTIONS: { value: Priority; label: string; variant: 'danger' | 'warning' | 'muted' }[] = [
  { value: 'high', label: '高', variant: 'danger' },
  { value: 'medium', label: '中', variant: 'warning' },
  { value: 'low', label: '低', variant: 'muted' },
]

const MOCK_ATTACHMENTS = [
  { name: '仕様書.pdf', size: '2.3 MB' },
  { name: 'デザインモック.fig', size: '8.1 MB' },
]

export function TaskDetailPanel({ task, onClose, onUpdate }: TaskDetailPanelProps) {
  const [draft, setDraft] = useState<Task | null>(task)
  const [descMode, setDescMode] = useState<'edit' | 'preview'>('preview')
  const [newSubtask, setNewSubtask] = useState('')
  const [newComment, setNewComment] = useState('')
  const [titleEditing, setTitleEditing] = useState(false)

  useEffect(() => {
    setDraft(task)
    setDescMode('preview')
    setTitleEditing(false)
  }, [task?.id])

  if (!task || !draft) return null

  const update = (patch: Partial<Task>) => {
    const next = { ...draft, ...patch }
    setDraft(next)
    onUpdate(next)
  }

  const subtasks: SubTask[] = draft.subtasks || []
  const comments: Comment[] = draft.comments || []
  const logs: ActivityLog[] = draft.activityLog || []

  const addSubtask = () => {
    if (!newSubtask.trim()) return
    const st: SubTask = {
      id: `${draft.id}-st-${Date.now()}`,
      taskId: draft.id,
      title: newSubtask.trim(),
      completed: false,
    }
    update({ subtasks: [...subtasks, st] })
    setNewSubtask('')
  }
  const toggleSubtask = (id: string) => {
    update({ subtasks: subtasks.map(s => s.id === id ? { ...s, completed: !s.completed } : s) })
  }
  const removeSubtask = (id: string) => {
    update({ subtasks: subtasks.filter(s => s.id !== id) })
  }

  const submitComment = () => {
    if (!newComment.trim()) return
    const c: Comment = {
      id: `cmt-${Date.now()}`,
      taskId: draft.id,
      authorName: '新田章太',
      content: newComment.trim(),
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    }
    update({ comments: [...comments, c] })
    setNewComment('')
  }

  const changeStatus = (s: TaskStatus) => {
    if (s === draft.status) return
    const oldLabel = STATUS_OPTIONS.find(o => o.value === draft.status)?.label
    const newLabel = STATUS_OPTIONS.find(o => o.value === s)?.label
    const log: ActivityLog = {
      id: `log-${Date.now()}`,
      taskId: draft.id,
      authorName: '新田章太',
      action: `ステータスを ${oldLabel} → ${newLabel} に変更`,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    }
    update({ status: s, activityLog: [...logs, log] })
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <style>{`@keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } } .transition-panel { animation: slideInRight 200ms ease-out; }`}</style>
      <div
        className="relative bg-white h-full shadow-xl overflow-y-auto w-[600px] transition-panel"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white z-10 flex items-start justify-between gap-3 px-6 py-4 border-b border-neutral-100">
          <div className="flex-1 min-w-0">
            {titleEditing ? (
              <input
                autoFocus
                value={draft.title}
                onChange={e => update({ title: e.target.value })}
                onBlur={() => setTitleEditing(false)}
                onKeyDown={e => { if (e.key === 'Enter') setTitleEditing(false) }}
                className="w-full text-page-title text-neutral-900 bg-transparent outline-none border-b border-primary"
              />
            ) : (
              <h2
                onClick={() => setTitleEditing(true)}
                className="text-page-title text-neutral-900 cursor-text hover:bg-neutral-50 -mx-1 px-1 rounded"
              >
                {draft.title}
              </h2>
            )}
            <p className="text-tiny text-neutral-400 mt-1">ID: {draft.id}</p>
          </div>
          <button onClick={onClose} className="text-neutral-400 hover:text-neutral-600 transition-micro shrink-0">
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-6">
          {/* Meta row */}
          <div className="grid grid-cols-2 gap-3 text-caption">
            <div>
              <div className="text-neutral-400 mb-1">ステータス</div>
              <div className="flex flex-wrap gap-1">
                {STATUS_OPTIONS.map(s => (
                  <button
                    key={s.value}
                    onClick={() => changeStatus(s.value)}
                    className={cn(
                      'px-2 py-0.5 text-tiny rounded-full border transition-micro',
                      draft.status === s.value
                        ? 'border-primary text-primary bg-primary-50'
                        : 'border-neutral-100 text-neutral-500 hover:border-neutral-300',
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-neutral-400 mb-1">優先度</div>
              <div className="flex gap-1">
                {PRIORITY_OPTIONS.map(p => (
                  <button
                    key={p.value}
                    onClick={() => update({ priority: p.value })}
                    className={cn(
                      'px-2 py-0.5 text-tiny rounded-full border transition-micro',
                      draft.priority === p.value
                        ? 'border-primary text-primary bg-primary-50'
                        : 'border-neutral-100 text-neutral-500 hover:border-neutral-300',
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-neutral-400 mb-1">担当者</div>
              <div className="flex items-center gap-2">
                <Avatar name={draft.assignee} size="sm" />
                <span className="text-body text-neutral-700">{draft.assignee}</span>
              </div>
            </div>
            <div>
              <div className="text-neutral-400 mb-1">期限</div>
              <input
                type="date"
                value={draft.dueDate}
                onChange={e => update({ dueDate: e.target.value })}
                className="text-body text-neutral-700 outline-none bg-transparent"
              />
            </div>
          </div>

          {/* Skill tags */}
          {draft.skillTags.length > 0 && (
            <div>
              <div className="text-caption text-neutral-400 mb-1.5">スキルタグ</div>
              <div className="flex flex-wrap gap-1">
                {draft.skillTags.map(tag => (
                  <span key={tag} className="text-tiny px-2 py-0.5 bg-primary-50 text-primary rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Progress */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-caption text-neutral-400">進捗</span>
              <span className="text-caption font-semibold text-neutral-700">{draft.progress ?? 0}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={draft.progress ?? 0}
              onChange={e => update({ progress: Number(e.target.value) })}
              className="w-full accent-primary"
            />
          </div>

          {/* Description */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-caption font-semibold text-neutral-700">説明</span>
              <div className="flex rounded-lg border border-neutral-100 overflow-hidden">
                <button
                  onClick={() => setDescMode('edit')}
                  className={cn(
                    'flex items-center gap-1 px-2.5 h-7 text-tiny font-medium',
                    descMode === 'edit' ? 'bg-primary text-white' : 'bg-white text-neutral-600',
                  )}
                ><Edit3 size={11} />編集</button>
                <button
                  onClick={() => setDescMode('preview')}
                  className={cn(
                    'flex items-center gap-1 px-2.5 h-7 text-tiny font-medium border-l border-neutral-100',
                    descMode === 'preview' ? 'bg-primary text-white' : 'bg-white text-neutral-600',
                  )}
                ><Eye size={11} />プレビュー</button>
              </div>
            </div>
            {descMode === 'edit' ? (
              <textarea
                value={draft.description}
                onChange={e => update({ description: e.target.value })}
                rows={6}
                className="w-full rounded-lg border border-neutral-100 p-3 text-body text-neutral-700 font-mono outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
              />
            ) : (
              <div className="rounded-lg border border-neutral-100 p-3 min-h-[80px] bg-surface-muted">
                {draft.description ? renderMarkdown(draft.description) : <p className="text-caption text-neutral-400">説明がありません</p>}
              </div>
            )}
          </div>

          {/* Subtasks */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-caption font-semibold text-neutral-700">
                サブタスク ({subtasks.filter(s => s.completed).length}/{subtasks.length})
              </span>
            </div>
            <div className="space-y-1.5">
              {subtasks.map(s => (
                <div key={s.id} className="flex items-center gap-2 group">
                  <input
                    type="checkbox"
                    checked={s.completed}
                    onChange={() => toggleSubtask(s.id)}
                    className="w-4 h-4 accent-primary"
                  />
                  <span className={cn('flex-1 text-body', s.completed ? 'text-neutral-400 line-through' : 'text-neutral-700')}>
                    {s.title}
                  </span>
                  <button
                    onClick={() => removeSubtask(s.id)}
                    className="opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-negative transition-micro"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              <div className="flex items-center gap-2 pt-1">
                <Plus size={14} className="text-neutral-400" />
                <input
                  value={newSubtask}
                  onChange={e => setNewSubtask(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') addSubtask() }}
                  placeholder="サブタスクを追加..."
                  className="flex-1 text-body bg-transparent outline-none placeholder:text-neutral-300"
                />
              </div>
            </div>
          </div>

          {/* Attachments */}
          <div>
            <div className="text-caption font-semibold text-neutral-700 mb-2">添付ファイル（Google Drive）</div>
            <div className="space-y-1.5">
              {MOCK_ATTACHMENTS.map(a => (
                <div key={a.name} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-muted border border-neutral-100">
                  <FileText size={14} className="text-primary" />
                  <span className="flex-1 text-body text-neutral-700 truncate">{a.name}</span>
                  <span className="text-tiny text-neutral-400">{a.size}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Log + Comments */}
          <div>
            <div className="text-caption font-semibold text-neutral-700 mb-2">アクティビティ</div>
            <div className="space-y-3">
              {[...comments.map(c => ({ kind: 'comment' as const, item: c })),
                ...logs.map(l => ({ kind: 'log' as const, item: l }))]
                .sort((a, b) => (a.item.createdAt < b.item.createdAt ? -1 : 1))
                .map(({ kind, item }) => kind === 'comment' ? (
                  <div key={item.id} className="flex items-start gap-2.5">
                    <Avatar name={item.authorName} size="sm" />
                    <div className="flex-1 min-w-0 bg-surface-muted rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-caption font-medium text-neutral-700">{item.authorName}</span>
                        <span className="text-tiny text-neutral-400">{item.createdAt}</span>
                      </div>
                      <p className="text-body text-neutral-700">{item.content}</p>
                    </div>
                  </div>
                ) : (
                  <div key={item.id} className="flex items-center gap-2 text-caption text-neutral-500 pl-9">
                    <span className="font-medium text-neutral-700">{item.authorName}</span>
                    <span>が</span>
                    <span>{item.action}</span>
                    <span className="text-tiny text-neutral-400 ml-auto">{item.createdAt}</span>
                  </div>
                ))}
              {comments.length === 0 && logs.length === 0 && (
                <p className="text-caption text-neutral-400">まだアクティビティがありません</p>
              )}
            </div>

            {/* Comment form */}
            <div className="mt-4 flex gap-2">
              <Avatar name="新田章太" size="sm" />
              <div className="flex-1">
                <textarea
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  rows={2}
                  placeholder="コメントを入力..."
                  className="w-full rounded-lg border border-neutral-100 p-2.5 text-body text-neutral-700 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
                />
                <div className="flex justify-end mt-1.5">
                  <Button size="sm" icon={Send} onClick={submitComment} disabled={!newComment.trim()}>送信</Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
