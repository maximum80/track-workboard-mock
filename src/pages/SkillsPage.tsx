import React from 'react'
import { Zap, ExternalLink, CheckSquare, Star, BookOpen } from 'lucide-react'
import { Badge, ProgressBar, SkillBadge } from '../components/ui'
import { SKILL_ACTIVITIES } from '../mock-data'

const SKILLS_TABLE = [
  { name: 'タクソノミー設計', category: 'プロダクトマネジメント', level: 5, progress: 92, lastUpdated: '2026-04-15' },
  { name: 'プロダクトマネジメント', category: 'プロダクトマネジメント', level: 4, progress: 78, lastUpdated: '2026-05-08' },
  { name: 'プロジェクト管理', category: 'プロダクトマネジメント', level: 4, progress: 72, lastUpdated: '2026-04-30' },
  { name: 'データモデリング', category: 'エンジニアリング', level: 4, progress: 68, lastUpdated: '2026-03-30' },
  { name: 'TypeScript', category: 'エンジニアリング', level: 3, progress: 55, lastUpdated: '2026-05-07' },
  { name: 'React', category: 'エンジニアリング', level: 3, progress: 52, lastUpdated: '2026-05-07' },
  { name: 'システム設計', category: 'エンジニアリング', level: 3, progress: 48, lastUpdated: '2026-04-20' },
  { name: '顧客折衝', category: 'ビジネス開発', level: 4, progress: 75, lastUpdated: '2026-05-08' },
  { name: 'コンサルティング', category: 'ビジネス開発', level: 3, progress: 45, lastUpdated: '2026-05-06' },
  { name: 'プレゼンテーション', category: 'コミュニケーション', level: 4, progress: 80, lastUpdated: '2026-05-08' },
  { name: 'ドキュメンテーション', category: 'コミュニケーション', level: 3, progress: 60, lastUpdated: '2026-05-02' },
  { name: 'ファシリテーション', category: 'コミュニケーション', level: 3, progress: 42, lastUpdated: '2026-04-10' },
]

const CATEGORY_COLORS: Record<string, string> = {
  'プロダクトマネジメント': 'bg-primary-50 text-primary-700',
  'エンジニアリング': 'bg-positive-50 text-positive-700',
  'ビジネス開発': 'bg-warning-50 text-warning-700',
  'コミュニケーション': 'bg-secondary-50 text-secondary-700',
}

function sourceLabel(source: string) {
  if (source === 'task') return <Badge variant="info" dot>タスク</Badge>
  if (source === 'assessment') return <Badge variant="success" dot>アセスメント</Badge>
  if (source === 'badge') return <Badge variant="warning" dot>バッジ</Badge>
  return <Badge>{source}</Badge>
}

function sourceIcon(source: string) {
  if (source === 'task') return <CheckSquare size={13} className="text-primary" />
  if (source === 'assessment') return <BookOpen size={13} className="text-positive" />
  return <Star size={13} className="text-warning-600" />
}

export function SkillsPage() {
  const categories = Array.from(new Set(SKILLS_TABLE.map(s => s.category)))

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-page-title text-neutral-900">スキル連携</h1>
          <p className="text-caption text-neutral-500 mt-0.5">Trackプラットフォームと連携して、タスク完了時にスキルを自動更新します</p>
        </div>
        <a
          href="https://track.givery.co.jp"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-3 h-9 text-caption font-bold rounded-lg bg-primary text-white hover:bg-primary-600 transition-micro"
        >
          <ExternalLink size={14} />
          Trackプラットフォームで確認
        </a>
      </div>

      {/* Banner */}
      <div className="flex items-start gap-4 p-5 bg-gradient-to-r from-primary-50 to-secondary-50 rounded-card border border-primary-100">
        <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center shrink-0">
          <Zap size={20} className="text-white" />
        </div>
        <div className="flex-1">
          <h2 className="text-section-title text-primary-800">タスクからスキルを自動獲得</h2>
          <p className="text-body text-primary-700 mt-1">
            タスクを完了すると、紐づいたスキルタグが自動的にTrackプラットフォームのスキルレベルに反映されます。
            アセスメントやバッジ取得もスキル成長に加算されます。
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            <SkillBadge name="プロダクトマネジメント" level={4} />
            <SkillBadge name="TypeScript" level={3} />
            <SkillBadge name="タクソノミー設計" level={5} />
          </div>
        </div>
      </div>

      {/* Activity Timeline */}
      <div className="bg-white rounded-card border border-neutral-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-100">
          <h2 className="text-section-title text-neutral-900">スキルアクティビティ</h2>
          <p className="text-caption text-neutral-400 mt-0.5">最近のスキル更新履歴</p>
        </div>
        <div className="divide-y divide-neutral-50">
          {SKILL_ACTIVITIES.map(act => (
            <div key={act.id} className="flex items-center gap-4 px-5 py-3 hover:bg-surface-muted transition-micro">
              <div className="w-7 h-7 rounded-full bg-neutral-50 flex items-center justify-center shrink-0">
                {sourceIcon(act.source)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-body font-medium text-neutral-900">{act.skillName}</span>
                  {sourceLabel(act.source)}
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  {Array.from({ length: 5 }, (_, i) => (
                    <span
                      key={i}
                      className={`w-2 h-2 rounded-full ${i < act.skillLevel ? 'bg-primary' : 'bg-neutral-200'}`}
                    />
                  ))}
                  <span className="text-caption text-neutral-400 ml-1">レベル {act.skillLevel}</span>
                </div>
              </div>
              <span className="text-caption text-neutral-400 shrink-0">{act.date}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Skills Table */}
      <div className="space-y-4">
        {categories.map(category => {
          const categorySkills = SKILLS_TABLE.filter(s => s.category === category)
          return (
            <div key={category} className="bg-white rounded-card border border-neutral-100 overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-3 border-b border-neutral-100 bg-surface-muted">
                <span className={`text-tiny font-medium px-2 py-0.5 rounded-full ${CATEGORY_COLORS[category] || 'bg-neutral-50 text-neutral-600'}`}>
                  {category}
                </span>
                <span className="text-caption text-neutral-400">{categorySkills.length}スキル</span>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-neutral-50">
                    <th className="text-left px-5 py-2 text-caption font-semibold text-neutral-500">スキル名</th>
                    <th className="text-left px-5 py-2 text-caption font-semibold text-neutral-500">現在レベル</th>
                    <th className="text-left px-5 py-2 text-caption font-semibold text-neutral-500 w-48">次のレベルまで</th>
                    <th className="text-left px-5 py-2 text-caption font-semibold text-neutral-500">最終更新</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-50">
                  {categorySkills.map(skill => (
                    <tr key={skill.name} className="hover:bg-surface-muted transition-micro">
                      <td className="px-5 py-3">
                        <span className="text-body font-medium text-neutral-800">{skill.name}</span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1.5">
                          {Array.from({ length: 5 }, (_, i) => (
                            <span
                              key={i}
                              className={`w-2.5 h-2.5 rounded-full ${i < skill.level ? 'bg-primary' : 'bg-neutral-200'}`}
                            />
                          ))}
                          <span className="text-caption font-semibold text-primary ml-1">Lv.{skill.level}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <ProgressBar value={skill.progress} className="w-32" />
                          <span className="text-caption text-neutral-400 tabular-nums">{skill.progress}%</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-caption text-neutral-400">{skill.lastUpdated}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        })}
      </div>
    </div>
  )
}
