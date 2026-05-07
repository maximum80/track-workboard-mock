import React, { useState } from 'react'
import { Modal, Input, Select, Button, Checkbox } from './ui'
import type { Project, ProjectStatus, Priority } from '../types'

const TEAM_POOL = ['新田章太', '吉田賢志朗', '中村周作', '田中誠', '鈴木花子', '山田浩二', '佐藤健太', '高橋美咲']

interface NewProjectModalProps {
  open: boolean
  onClose: () => void
  onCreate: (project: Project) => void
}

export function NewProjectModal({ open, onClose, onCreate }: NewProjectModalProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<ProjectStatus>('planning')
  const [priority, setPriority] = useState<Priority>('medium')
  const [startDate, setStartDate] = useState('2026-05-08')
  const [endDate, setEndDate] = useState('2026-12-31')
  const [team, setTeam] = useState<Set<string>>(new Set(['新田章太']))
  const [tagsRaw, setTagsRaw] = useState('')
  const [error, setError] = useState('')

  const reset = () => {
    setName(''); setDescription(''); setStatus('planning'); setPriority('medium')
    setStartDate('2026-05-08'); setEndDate('2026-12-31'); setTeam(new Set(['新田章太']))
    setTagsRaw(''); setError('')
  }

  const submit = () => {
    if (!name.trim()) { setError('プロジェクト名は必須です'); return }
    const project: Project = {
      id: `proj-custom-${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
      status,
      progress: 0,
      startDate,
      endDate,
      team: Array.from(team),
      tags: tagsRaw.split(',').map(t => t.trim()).filter(Boolean),
      priority,
    }
    onCreate(project)
    reset()
    onClose()
  }

  const toggleMember = (name: string) => {
    setTeam(prev => {
      const next = new Set(prev)
      next.has(name) ? next.delete(name) : next.add(name)
      return next
    })
  }

  return (
    <Modal open={open} onClose={() => { reset(); onClose() }} title="新規プロジェクト" size="lg">
      <div className="space-y-4">
        <Input
          label="プロジェクト名 *"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="例: タクソノミーV4企画"
          error={error}
        />
        <div className="space-y-1.5">
          <label className="text-caption font-medium text-neutral-700">説明</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-neutral-100 bg-white px-3 py-2 text-body placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            placeholder="プロジェクトの概要を入力"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Select
            label="ステータス"
            value={status}
            onChange={e => setStatus(e.target.value as ProjectStatus)}
            options={[
              { value: 'planning', label: '計画中' },
              { value: 'active', label: '進行中' },
            ]}
          />
          <Select
            label="優先度"
            value={priority}
            onChange={e => setPriority(e.target.value as Priority)}
            options={[
              { value: 'high', label: '高' },
              { value: 'medium', label: '中' },
              { value: 'low', label: '低' },
            ]}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="開始日" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
          <Input label="終了日" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <label className="text-caption font-medium text-neutral-700">チームメンバー</label>
          <div className="grid grid-cols-2 gap-1.5 p-3 rounded-lg border border-neutral-100">
            {TEAM_POOL.map(member => (
              <label key={member} className="flex items-center gap-2 cursor-pointer hover:bg-neutral-50 px-2 py-1 rounded">
                <Checkbox checked={team.has(member)} onChange={() => toggleMember(member)} />
                <span className="text-body text-neutral-700">{member}</span>
              </label>
            ))}
          </div>
        </div>
        <Input
          label="タグ（カンマ区切り）"
          value={tagsRaw}
          onChange={e => setTagsRaw(e.target.value)}
          placeholder="例: フロントエンド, React, MVP"
        />
        <div className="flex justify-end gap-2 pt-2 border-t border-neutral-100">
          <Button variant="ghost" size="sm" onClick={() => { reset(); onClose() }}>キャンセル</Button>
          <Button size="sm" onClick={submit}>作成する</Button>
        </div>
      </div>
    </Modal>
  )
}
