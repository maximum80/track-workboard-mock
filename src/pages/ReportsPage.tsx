import React, { useState } from 'react'
import { Save, Plus, Clock, BarChart2 } from 'lucide-react'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts'
import { Tabs, Button, Select, Badge } from '../components/ui'
import { DAILY_REPORTS, PROJECTS } from '../mock-data'
import type { DailyReport } from '../types'

const SKILL_OPTIONS = [
  'プロダクトマネジメント', '顧客折衝', 'フロントエンド', 'TypeScript', 'React',
  'システム設計', 'データモデリング', 'タクソノミー設計', 'プレゼンテーション',
  'ドキュメンテーション', 'コンサルティング', 'プロジェクト管理',
]

const WORKLOAD_WEEKLY = [
  { week: '4/7週', タクソノミーV3: 12, TrackWorkboard: 0, SCSK: 8, TOYOTA: 5, Givery: 0 },
  { week: '4/14週', タクソノミーV3: 15, TrackWorkboard: 0, SCSK: 10, TOYOTA: 8, Givery: 0 },
  { week: '4/21週', タクソノミーV3: 10, TrackWorkboard: 0, SCSK: 12, TOYOTA: 12, Givery: 2 },
  { week: '4/28週', タクソノミーV3: 8, TrackWorkboard: 4, SCSK: 10, TOYOTA: 10, Givery: 3 },
  { week: '5/1週', タクソノミーV3: 10, TrackWorkboard: 9, SCSK: 8, TOYOTA: 7, Givery: 3 },
]

const PIE_DATA = [
  { name: 'タクソノミーV3', value: 55, color: '#1A58AF' },
  { name: 'Track Workboard', value: 13, color: '#4bcacb' },
  { name: 'SCSK導入支援', value: 48, color: '#288f73' },
  { name: 'TOYOTA SEDB', value: 42, color: '#fab631' },
  { name: 'Givery全社', value: 8, color: '#eb6200' },
]

const BAR_COLORS = ['#1A58AF', '#4bcacb', '#288f73', '#fab631', '#eb6200']

// ── Daily Reports Tab ──
function DailyReportsTab() {
  const [selectedReport, setSelectedReport] = useState<DailyReport | null>(DAILY_REPORTS[0])
  const [editMode, setEditMode] = useState(false)
  const [selectedSkills, setSelectedSkills] = useState<string[]>(DAILY_REPORTS[0]?.skillsUsed || [])

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev =>
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Report List */}
      <div className="lg:col-span-1 bg-white rounded-card border border-neutral-100 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100">
          <span className="text-body font-semibold text-neutral-800">日報一覧</span>
          <button
            onClick={() => { setSelectedReport(null); setEditMode(true) }}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-neutral-400 hover:text-primary hover:bg-primary-50 transition-micro"
          >
            <Plus size={14} />
          </button>
        </div>
        <div className="divide-y divide-neutral-50">
          {DAILY_REPORTS.map(report => {
            const project = PROJECTS.find(p => p.id === report.projectId)
            return (
              <button
                key={report.id}
                onClick={() => { setSelectedReport(report); setEditMode(false) }}
                className={`w-full text-left px-4 py-3 hover:bg-surface-muted transition-micro ${selectedReport?.id === report.id ? 'bg-primary-50' : ''}`}
              >
                <div className="text-body font-medium text-neutral-800">{report.date}</div>
                <div className="text-caption text-neutral-400 mt-0.5">{project?.name}</div>
                <div className="flex items-center gap-1 mt-1">
                  <Clock size={11} className="text-neutral-300" />
                  <span className="text-tiny text-neutral-400">{report.hoursLogged}h</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Report Detail / Form */}
      <div className="lg:col-span-2 bg-white rounded-card border border-neutral-100 overflow-hidden">
        {selectedReport && !editMode ? (
          <div>
            <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100">
              <div>
                <div className="text-body font-semibold text-neutral-900">{selectedReport.date} の日報</div>
                <div className="text-caption text-neutral-400 mt-0.5">
                  {PROJECTS.find(p => p.id === selectedReport.projectId)?.name}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 text-caption text-neutral-500">
                  <Clock size={13} />
                  <span>{selectedReport.hoursLogged}h</span>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setEditMode(true)}>編集</Button>
              </div>
            </div>
            <div className="px-5 py-4 space-y-5">
              <div>
                <h3 className="text-caption font-semibold text-neutral-500 uppercase tracking-wider mb-2">本日の成果</h3>
                <ul className="space-y-1.5">
                  {selectedReport.accomplishments.map((a, i) => (
                    <li key={i} className="flex items-start gap-2 text-body text-neutral-700">
                      <span className="text-positive mt-0.5">✓</span>
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-caption font-semibold text-neutral-500 uppercase tracking-wider mb-2">翌日の計画</h3>
                <ul className="space-y-1.5">
                  {selectedReport.plans.map((p, i) => (
                    <li key={i} className="flex items-start gap-2 text-body text-neutral-700">
                      <span className="text-primary mt-0.5">→</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              {selectedReport.issues.length > 0 && (
                <div>
                  <h3 className="text-caption font-semibold text-neutral-500 uppercase tracking-wider mb-2">課題・ブロッカー</h3>
                  <ul className="space-y-1.5">
                    {selectedReport.issues.map((issue, i) => (
                      <li key={i} className="flex items-start gap-2 text-body text-neutral-700">
                        <span className="text-negative mt-0.5">!</span>
                        {issue}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div>
                <h3 className="text-caption font-semibold text-neutral-500 uppercase tracking-wider mb-2">使用スキル</h3>
                <div className="flex flex-wrap gap-1.5">
                  {selectedReport.skillsUsed.map(skill => (
                    <Badge key={skill} variant="info">{skill}</Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100">
              <div className="text-body font-semibold text-neutral-900">日報を作成</div>
            </div>
            <div className="px-5 py-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-caption font-medium text-neutral-700">日付</label>
                  <input
                    type="date"
                    defaultValue="2026-05-08"
                    className="mt-1.5 w-full h-9 rounded-lg border border-neutral-100 bg-white px-3 text-body focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  />
                </div>
                <Select
                  label="プロジェクト"
                  options={PROJECTS.map(p => ({ value: p.id, label: p.name }))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-caption font-medium text-neutral-700">本日の成果</label>
                <textarea
                  rows={3}
                  placeholder="・完了したこと&#10;・達成したこと"
                  className="mt-1.5 w-full rounded-lg border border-neutral-100 bg-white px-3 py-2 text-body placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
                />
              </div>
              <div>
                <label className="text-caption font-medium text-neutral-700">翌日の計画</label>
                <textarea
                  rows={3}
                  placeholder="・明日やること&#10;・予定しているタスク"
                  className="mt-1.5 w-full rounded-lg border border-neutral-100 bg-white px-3 py-2 text-body placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
                />
              </div>
              <div>
                <label className="text-caption font-medium text-neutral-700">課題・ブロッカー</label>
                <textarea
                  rows={2}
                  placeholder="困っていること、ブロックされていること（なければ空欄）"
                  className="mt-1.5 w-full rounded-lg border border-neutral-100 bg-white px-3 py-2 text-body placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-caption font-medium text-neutral-700">稼働時間</label>
                  <input
                    type="number"
                    defaultValue={8}
                    step={0.5}
                    min={0}
                    max={24}
                    className="mt-1.5 w-full h-9 rounded-lg border border-neutral-100 bg-white px-3 text-body focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  />
                </div>
              </div>
              <div>
                <label className="text-caption font-medium text-neutral-700 mb-2 block">使用スキル</label>
                <div className="flex flex-wrap gap-1.5">
                  {SKILL_OPTIONS.map(skill => (
                    <button
                      key={skill}
                      onClick={() => toggleSkill(skill)}
                      className={`text-tiny px-2.5 py-1 rounded-full border transition-micro ${
                        selectedSkills.includes(skill)
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white text-neutral-600 border-neutral-200 hover:border-primary hover:text-primary'
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="ghost" size="sm" onClick={() => setEditMode(false)}>キャンセル</Button>
                <Button icon={Save} size="sm" onClick={() => setEditMode(false)}>保存する</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Workload Tab ──
function WorkloadTab() {
  return (
    <div className="space-y-5">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="kpi-card">
          <div className="text-caption text-neutral-500 font-medium mb-2">今月の総稼働時間</div>
          <div className="text-kpi text-neutral-900">142h</div>
        </div>
        <div className="kpi-card">
          <div className="text-caption text-neutral-500 font-medium mb-2">日平均稼働時間</div>
          <div className="text-kpi text-neutral-900">7.4h</div>
        </div>
        <div className="kpi-card">
          <div className="text-caption text-neutral-500 font-medium mb-2">最多稼働プロジェクト</div>
          <div className="text-section-title font-bold text-neutral-900">タクソノミーV3</div>
          <div className="text-caption text-neutral-400 mt-1">55h (38.7%)</div>
        </div>
        <div className="kpi-card">
          <div className="text-caption text-neutral-500 font-medium mb-2">稼働日数</div>
          <div className="text-kpi text-neutral-900">19日</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Weekly Bar Chart */}
        <div className="bg-white rounded-card border border-neutral-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 size={16} className="text-primary" />
            <h3 className="text-section-title text-neutral-900">週別稼働時間</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={WORKLOAD_WEEKLY} barSize={10}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e6e6e7" vertical={false} />
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#8e9094' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#8e9094' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e6e6e7' }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              {Object.keys(WORKLOAD_WEEKLY[0]).filter(k => k !== 'week').map((key, i) => (
                <Bar key={key} dataKey={key} stackId="a" fill={BAR_COLORS[i]} radius={i === 4 ? [4, 4, 0, 0] : [0, 0, 0, 0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="bg-white rounded-card border border-neutral-100 p-5">
          <h3 className="text-section-title text-neutral-900 mb-4">プロジェクト別稼働内訳</h3>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={PIE_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {PIE_DATA.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: number) => [`${v}h`, '']}
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e6e6e7' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 shrink-0">
              {PIE_DATA.map(item => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-caption text-neutral-600 truncate max-w-[120px]">{item.name}</span>
                  <span className="text-caption font-medium text-neutral-800 ml-auto">{item.value}h</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main ──
export function ReportsPage() {
  const [activeTab, setActiveTab] = useState('daily')

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-page-title text-neutral-900">レポート</h1>
      </div>

      <Tabs
        tabs={[
          { id: 'daily', label: '日報' },
          { id: 'workload', label: '稼働報告' },
        ]}
        active={activeTab}
        onChange={setActiveTab}
      />

      <div>
        {activeTab === 'daily' && <DailyReportsTab />}
        {activeTab === 'workload' && <WorkloadTab />}
      </div>
    </div>
  )
}
