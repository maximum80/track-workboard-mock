import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Sparkles, Bot, Send, RefreshCw, Play, Pause, RotateCcw,
  ClipboardList, BarChart3, AlertTriangle, Flame, FileEdit, Lightbulb,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Badge, Card, Checkbox, ProgressBar, cn } from '../components/ui'
import { TASKS, PROJECTS } from '../mock-data'
import type { Task } from '../types'

// ── Types ──
type ChatRole = 'user' | 'ai'

interface ActionTask { id: string; title: string; due: string; checked: boolean }
interface ActionProject { id: string; name: string; progress: number }
interface MatrixCell { quadrant: string; label: string; items: string[] }

interface ActionCard {
  type: 'tasks' | 'projects' | 'matrix' | 'link'
  tasks?: ActionTask[]
  projects?: ActionProject[]
  matrix?: MatrixCell[]
  link?: { label: string; to: string }
}

interface ChatMessage {
  id: string
  role: ChatRole
  content: string
  timestamp: Date
  card?: ActionCard
}

// ── Helpers ──
function fmtTime(d: Date) {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function fmtDateJP(d: Date) {
  const days = ['日', '月', '火', '水', '木', '金', '土']
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${days[d.getDay()]}曜日`
}

function renderMarkdown(text: string): React.ReactNode {
  // Split by lines and render with **bold** support
  const lines = text.split('\n')
  return lines.map((line, i) => {
    const parts: React.ReactNode[] = []
    const regex = /\*\*(.+?)\*\*/g
    let lastIdx = 0
    let match: RegExpExecArray | null
    let key = 0
    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIdx) {
        parts.push(<span key={key++}>{line.slice(lastIdx, match.index)}</span>)
      }
      parts.push(<strong key={key++}>{match[1]}</strong>)
      lastIdx = match.index + match[0].length
    }
    if (lastIdx < line.length) {
      parts.push(<span key={key++}>{line.slice(lastIdx)}</span>)
    }
    return (
      <React.Fragment key={i}>
        {parts.length > 0 ? parts : line}
        {i < lines.length - 1 && <br />}
      </React.Fragment>
    )
  })
}

// ── Today's plan helpers ──
function buildTodayTasks(): { id: string; title: string; project: string; priority: Task['priority']; estHours: number }[] {
  const sorted = [...TASKS]
    .filter(t => t.status !== 'done')
    .sort((a, b) => {
      const pri = { high: 0, medium: 1, low: 2 }
      if (pri[a.priority] !== pri[b.priority]) return pri[a.priority] - pri[b.priority]
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    })
    .slice(0, 5)
  return sorted.map(t => ({
    id: t.id,
    title: t.title,
    project: PROJECTS.find(p => p.id === t.projectId)?.name ?? '',
    priority: t.priority,
    estHours: t.estimatedHours ?? 2,
  }))
}

function priorityIcon(p: Task['priority']) {
  if (p === 'high') return '🔴'
  if (p === 'medium') return '🟡'
  return '🟢'
}

function priorityLabel(p: Task['priority']) {
  if (p === 'high') return '高'
  if (p === 'medium') return '中'
  return '低'
}

// ── AI response engine ──
function getAIResponse(input: string): { content: string; card?: ActionCard } {
  const text = input.toLowerCase()
  const raw = input

  if (raw.includes('今日のタスク') || raw.includes('タスクを整理') || raw.includes('今日何を') || text.includes('今日何をすればいい')) {
    return {
      content: `今日のおすすめタスク順です：

🔴 **[高] タクソノミーV3 ロールマッピング確認**
   → 明日期限。吉田さんのレビュー待ちです。

🟡 **[中] SCSK定例MTG議事録作成**
   → 昨日のMTG分。今日中に共有が必要です。

🟡 **[中] Track Workboard カレンダービュー修正**
   → Sprint 2内。3日後が期限です。

🟢 **[低] スキルタグ設計レビュー**
   → 余裕があれば今日中に。

合計見積もり: 約5.5時間`,
      card: {
        type: 'tasks',
        tasks: [
          { id: 'a1', title: 'タクソノミーV3 ロールマッピング確認', due: '明日 (5/9)', checked: false },
          { id: 'a2', title: 'SCSK定例MTG議事録作成', due: '今日 (5/8)', checked: false },
          { id: 'a3', title: 'Track Workboard カレンダービュー修正', due: '5/11', checked: false },
          { id: 'a4', title: 'スキルタグ設計レビュー', due: '今日 (5/8)', checked: false },
        ],
      },
    }
  }

  if (raw.includes('プロジェクト状況') || raw.includes('サマリー') || raw.includes('どうなってる')) {
    return {
      content: `現在のプロジェクト状況です：

📁 **タクソノミーV3開発** - 進捗 72%
   残タスク 7件、次のマイルストーン: 5/20

📁 **Track Workboard実装** - 進捗 15%
   Sprint 1進行中、バーンダウン計画通り

📁 **SCSK様 Track導入支援** - 進捗 45%
   ⚠️ 6月末の判断MTGまで残り54日

📁 **TOYOTA SEDB移行** - 保留中
   担当者確認待ち

特に注意が必要なのは SCSK様の進捗です。マイルストーンの見直しを推奨します。`,
      card: {
        type: 'projects',
        projects: [
          { id: 'p1', name: 'タクソノミーV3開発', progress: 72 },
          { id: 'p2', name: 'Track Workboard実装', progress: 15 },
          { id: 'p3', name: 'SCSK様 Track導入支援', progress: 45 },
          { id: 'p4', name: 'TOYOTA SEDB移行', progress: 10 },
        ],
      },
    }
  }

  if (raw.includes('期限') || raw.includes('危険') || raw.includes('遅れ') || raw.includes('アラート')) {
    return {
      content: `⚠️ 注意が必要なタスクを検出しました：

🔴 **期限超過（2件）**
• TOYOTA仕様確認 → 5/5期限（3日超過）
• SCSK要件定義書レビュー → 5/6期限（2日超過）

🟡 **48時間以内（3件）**
• タクソノミーV3 ロールマッピング → 5/9期限
• Workboard設計レビュー → 5/10期限
• SCSK定例準備 → 5/10期限

対処方法を提案しましょうか？優先順位の調整や担当者への通知ができます。`,
    }
  }

  if (raw.includes('日報') || raw.includes('報告書') || raw.includes('レポート作成')) {
    return {
      content: `本日の日報ドラフトを作成しました：

---
**2026年5月8日 日報**

**【本日の成果】**
- タクソノミーV3 ロールマッピングレビュー完了
- SCSK定例MTG参加・議事録作成
- Track Workboard カレンダービュー実装

**【明日の予定】**
- タクソノミーV3 吉田さんへフィードバック送付
- TOYOTA SEDB移行 担当者確認
- Sprint 2 プランニング

**【課題・連絡事項】**
- TOYOTA保留案件の判断が必要
---

Reports画面から保存できます。修正しますか？`,
      card: {
        type: 'link',
        link: { label: '日報ページへ', to: '/reports' },
      },
    }
  }

  if (raw.includes('優先度') || raw.includes('見直し') || raw.includes('何からやる') || raw.includes('次に')) {
    return {
      content: `現在のタスクを重要度×緊急度で分類しました：

**【即対応】重要 × 緊急**
• タクソノミーV3 ロールマッピング確認（期限: 明日）

**【計画対応】重要 × 非緊急**
• SCSK 導入計画策定（6月末判断に向けて）
• TOYOTA SEDB 移行設計

**【委任候補】非重要 × 緊急**
• SCSK議事録共有（チームメンバーに依頼可能）

**【後回し】非重要 × 非緊急**
• スキルタグ設計レビュー

アイゼンハワーマトリクスに基づく分類です。`,
      card: {
        type: 'matrix',
        matrix: [
          { quadrant: 'q1', label: '即対応', items: ['タクソノミーV3 ロールマッピング'] },
          { quadrant: 'q2', label: '計画対応', items: ['SCSK 導入計画', 'TOYOTA SEDB 移行設計'] },
          { quadrant: 'q3', label: '委任候補', items: ['SCSK議事録共有'] },
          { quadrant: 'q4', label: '後回し', items: ['スキルタグ設計レビュー'] },
        ],
      },
    }
  }

  if (raw.includes('ありがとう') || raw === '了解' || raw === 'OK' || raw === 'ok' || raw === 'Ok') {
    return {
      content: `お役に立てて嬉しいです！他に何かあればいつでも聞いてください 😊
何か気になるプロジェクトや特定のタスクについて詳しく調べましょうか？`,
    }
  }

  if (raw.includes('スキル')) {
    return {
      content: `現在のスキル活動サマリーです：

📈 **今月更新されたスキル（5件）**
• プロダクトマネジメント: Lv.3 → Lv.4（+タスク完了×3）
• データモデリング: Lv.2（新規獲得）
• 顧客折衝: Lv.4（維持）
• TypeScript: Lv.3（維持）
• システム設計: Lv.3（進行中）

💡 **成長のヒント**: タクソノミーV3プロジェクトの完了で「データアーキテクチャ」スキルが獲得できる見込みです。`,
    }
  }

  // default
  return {
    content: `承知しました。「${input}」についてですね。

現在のプロジェクトデータを確認しましたが、具体的にどのプロジェクトや
タスクについて知りたいですか？

例えば以下のことができます：
• 特定プロジェクトの詳細確認
• タスクの優先度整理
• 日報ドラフト作成
• 期限アラートの確認`,
  }
}

// ── Action Card ──
function ActionCardView({ card }: { card: ActionCard }) {
  if (card.type === 'tasks' && card.tasks) {
    return (
      <Card className="mt-3">
        <Card.Body className="p-3 space-y-1.5">
          <div className="text-tiny font-semibold uppercase tracking-wider text-neutral-500 mb-2">タスク一覧</div>
          {card.tasks.map(t => (
            <TaskRow key={t.id} task={t} />
          ))}
        </Card.Body>
      </Card>
    )
  }
  if (card.type === 'projects' && card.projects) {
    return (
      <Card className="mt-3">
        <Card.Body className="p-3 space-y-3">
          <div className="text-tiny font-semibold uppercase tracking-wider text-neutral-500">プロジェクト進捗</div>
          {card.projects.map(p => (
            <div key={p.id}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-caption text-neutral-700 truncate">{p.name}</span>
                <span className="text-tiny font-medium text-neutral-500 tabular-nums">{p.progress}%</span>
              </div>
              <ProgressBar value={p.progress} />
            </div>
          ))}
        </Card.Body>
      </Card>
    )
  }
  if (card.type === 'matrix' && card.matrix) {
    const colors: Record<string, string> = {
      q1: 'bg-negative-50 border-negative-200',
      q2: 'bg-primary-50 border-primary-200',
      q3: 'bg-warning-50 border-warning-200',
      q4: 'bg-neutral-50 border-neutral-200',
    }
    return (
      <Card className="mt-3">
        <Card.Body className="p-3">
          <div className="text-tiny font-semibold uppercase tracking-wider text-neutral-500 mb-2">優先度マトリクス</div>
          <div className="grid grid-cols-2 gap-2">
            {card.matrix.map(m => (
              <div key={m.quadrant} className={cn('rounded-lg border p-2.5', colors[m.quadrant])}>
                <div className="text-caption font-semibold text-neutral-800 mb-1.5">{m.label}</div>
                <ul className="space-y-1">
                  {m.items.map((it, i) => (
                    <li key={i} className="text-tiny text-neutral-600 leading-snug">• {it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card.Body>
      </Card>
    )
  }
  if (card.type === 'link' && card.link) {
    return (
      <div className="mt-3">
        <Link to={card.link.to}>
          <Button variant="secondary" size="sm">{card.link.label}</Button>
        </Link>
      </div>
    )
  }
  return null
}

function TaskRow({ task }: { task: ActionTask }) {
  const [checked, setChecked] = useState(task.checked)
  return (
    <div className="flex items-center gap-2.5 py-1.5 px-2 rounded hover:bg-neutral-50">
      <Checkbox checked={checked} onChange={setChecked} />
      <div className="flex-1 min-w-0">
        <div className={cn('text-caption text-neutral-800 truncate', checked && 'line-through text-neutral-400')}>{task.title}</div>
        <div className="text-tiny text-neutral-500">{task.due}</div>
      </div>
    </div>
  )
}

// ── Quick action buttons ──
const QUICK_ACTIONS = [
  { icon: '📋', label: '今日のタスクを整理して', message: '今日のタスクを整理して' },
  { icon: '📊', label: 'プロジェクト状況を教えて', message: 'プロジェクト状況を教えて' },
  { icon: '⚠️', label: '期限切れ・危険タスクを確認', message: '期限切れ・危険タスクを確認' },
  { icon: '🔥', label: '優先度を見直して', message: '優先度を見直して' },
  { icon: '📝', label: '日報を作成して', message: '日報を作成して' },
  { icon: '💡', label: '次にやるべきことは？', message: '次にやるべきことは？' },
]

const QUICK_ICONS = [ClipboardList, BarChart3, AlertTriangle, Flame, FileEdit, Lightbulb]

// ── Pomodoro Timer ──
function PomodoroTimer({ currentTask }: { currentTask: string }) {
  const FOCUS_SECONDS = 25 * 60
  const [seconds, setSeconds] = useState(FOCUS_SECONDS)
  const [running, setRunning] = useState(false)
  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    if (running) {
      intervalRef.current = window.setInterval(() => {
        setSeconds(s => {
          if (s <= 1) {
            setRunning(false)
            return 0
          }
          return s - 1
        })
      }, 1000)
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [running])

  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  const pct = ((FOCUS_SECONDS - seconds) / FOCUS_SECONDS) * 100
  const radius = 38
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (pct / 100) * circumference

  return (
    <div className="bg-white rounded-card border border-neutral-100 p-4">
      <div className="text-caption font-semibold text-neutral-700 mb-2">フォーカスタイマー</div>
      <div className="flex items-center gap-4">
        <div className="relative w-[88px] h-[88px] shrink-0">
          <svg width="88" height="88" className="-rotate-90">
            <circle cx="44" cy="44" r={radius} stroke="#e6e6e7" strokeWidth="6" fill="none" />
            <circle
              cx="44" cy="44" r={radius}
              stroke="#1A58AF" strokeWidth="6" fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className="transition-all duration-300"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-body font-bold text-neutral-800 tabular-nums">
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-tiny text-neutral-500 mb-1">現在のタスク</div>
          <div className="text-caption font-medium text-neutral-800 line-clamp-2 mb-2">{currentTask || '未選択'}</div>
          <div className="flex gap-1.5">
            <button
              onClick={() => setRunning(r => !r)}
              className="w-7 h-7 rounded-lg bg-primary text-white flex items-center justify-center hover:bg-primary-600 transition-micro"
            >
              {running ? <Pause size={12} /> : <Play size={12} />}
            </button>
            <button
              onClick={() => { setRunning(false); setSeconds(FOCUS_SECONDS) }}
              className="w-7 h-7 rounded-lg border border-neutral-200 text-neutral-600 flex items-center justify-center hover:bg-neutral-50 transition-micro"
            >
              <RotateCcw size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main Page ──
export function CopilotPage() {
  const today = useMemo(() => new Date('2026-05-08T09:00:00'), [])
  const todayTasks = useMemo(() => buildTodayTasks(), [])
  const [taskCompleted, setTaskCompleted] = useState<Record<string, boolean>>({})
  const [selectedTaskTitle, setSelectedTaskTitle] = useState<string>(todayTasks[0]?.title ?? '')
  const [planRefreshing, setPlanRefreshing] = useState(false)

  const briefing = useMemo(() => {
    return `おはようございます、新田さん。
今日は3件の期限が近いタスク、2件のレビュー待ち、
そして SCSK様との定例MTGがあります。
タクソノミーV3の完了率は72%です。`
  }, [])

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      role: 'ai',
      content: `こんにちは、新田さん！Track AI Copilotです。
今日のプロジェクト状況をまとめました：

• アクティブプロジェクト: 3件
• 今週の期限タスク: 5件（うち2件が高優先度）
• 未読コメント: 3件
• バーンダウン: タクソノミーV3が計画比-8%

何でも聞いてください。タスクの整理、プロジェクト状況の確認、日報の下書き作成もできます。`,
      timestamp: today,
    },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [sending, setSending] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const sendMessage = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || sending) return
    setSending(true)
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date(),
    }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'

    setTyping(true)
    const delay = 1000 + Math.random() * 1000
    window.setTimeout(() => {
      const { content, card } = getAIResponse(trimmed)
      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'ai',
        content,
        timestamp: new Date(),
        card,
      }
      setTyping(false)
      setMessages(prev => [...prev, aiMsg])
      setSending(false)
    }, delay)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    const ta = e.target
    ta.style.height = 'auto'
    const lineHeight = 22
    const max = lineHeight * 3 + 16
    ta.style.height = Math.min(ta.scrollHeight, max) + 'px'
  }

  const refreshPlan = () => {
    setPlanRefreshing(true)
    window.setTimeout(() => setPlanRefreshing(false), 1000)
  }

  return (
    <div className="flex h-[calc(100vh-56px)] bg-neutral-50">
      {/* ── Left Column: Today's Plan ── */}
      <aside className="w-[280px] shrink-0 border-r border-neutral-100 bg-white overflow-y-auto scrollbar-thin">
        <div className="p-4 space-y-4">
          {/* Header */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-7 h-7 rounded-lg bg-primary-50 flex items-center justify-center text-primary">
                <Sparkles size={16} />
              </div>
              <div className="text-section text-neutral-900">今日のプラン</div>
            </div>
            <div className="text-tiny text-neutral-500 mb-2.5">{fmtDateJP(today)}</div>
            <button
              onClick={refreshPlan}
              disabled={planRefreshing}
              className="inline-flex items-center gap-1.5 text-caption text-primary hover:text-primary-600 transition-micro disabled:opacity-60"
            >
              <RefreshCw size={12} className={cn(planRefreshing && 'animate-spin')} />
              プランを更新
            </button>
          </div>

          {/* Briefing card */}
          <div className="bg-primary-50 border border-primary-100 rounded-card p-3">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Sparkles size={12} className="text-primary" />
              <div className="text-tiny font-semibold uppercase tracking-wider text-primary">今日のブリーフィング</div>
            </div>
            <div className="text-caption text-neutral-700 leading-relaxed whitespace-pre-line">{briefing}</div>
          </div>

          {/* Tasks */}
          <div>
            <div className="text-tiny font-semibold uppercase tracking-wider text-neutral-500 mb-2">今日のタスク</div>
            <div className="space-y-1.5">
              {todayTasks.map(t => {
                const done = !!taskCompleted[t.id]
                const selected = selectedTaskTitle === t.title
                return (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTaskTitle(t.title)}
                    className={cn(
                      'w-full text-left p-2 rounded-lg border transition-micro',
                      selected ? 'border-primary bg-primary-50/40' : 'border-neutral-100 hover:bg-neutral-50',
                    )}
                  >
                    <div className="flex items-start gap-2">
                      <div onClick={e => e.stopPropagation()}>
                        <Checkbox
                          checked={done}
                          onChange={v => setTaskCompleted(prev => ({ ...prev, [t.id]: v }))}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1 mb-0.5">
                          <span className="text-tiny">{priorityIcon(t.priority)}</span>
                          <span className="text-tiny text-neutral-500">{priorityLabel(t.priority)}</span>
                        </div>
                        <div className={cn('text-caption text-neutral-800 leading-snug line-clamp-2', done && 'line-through text-neutral-400')}>
                          {t.title}
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <Badge variant="muted" className="text-tiny">{t.project}</Badge>
                          <span className="text-tiny text-neutral-400">{t.estHours}h</span>
                        </div>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Pomodoro */}
          <PomodoroTimer currentTask={selectedTaskTitle} />

          {/* Quick actions */}
          <div>
            <div className="text-tiny font-semibold uppercase tracking-wider text-neutral-500 mb-2">クイックアクション</div>
            <div className="grid grid-cols-2 gap-1.5">
              {QUICK_ACTIONS.map((a, idx) => {
                const Icon = QUICK_ICONS[idx]
                return (
                  <button
                    key={a.label}
                    onClick={() => sendMessage(a.message)}
                    disabled={sending}
                    className="flex flex-col items-start gap-1 p-2.5 rounded-lg border border-neutral-100 bg-white text-left hover:border-primary hover:bg-primary-50/40 transition-micro disabled:opacity-50"
                  >
                    <Icon size={14} className="text-primary" />
                    <span className="text-tiny text-neutral-700 leading-snug">{a.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </aside>

      {/* ── Right Column: AI Chat ── */}
      <section className="flex-1 flex flex-col min-w-0 bg-neutral-50">
        {/* Header */}
        <div className="bg-white border-b border-neutral-100 px-6 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center text-primary">
              <Bot size={18} />
            </div>
            <div>
              <div className="text-section text-neutral-900">Track AI Copilot</div>
              <div className="text-tiny text-neutral-500">プロジェクトデータに基づいてアシストします</div>
            </div>
          </div>
          <Badge variant="info">Powered by Claude</Badge>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto scrollbar-thin px-6 py-5 space-y-4">
          {messages.map(m => (
            <MessageBubble key={m.id} message={m} />
          ))}
          {typing && <TypingIndicator />}
          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div className="bg-white border-t border-neutral-100 p-4 shrink-0">
          <div className="flex items-end gap-2 max-w-4xl mx-auto">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Track AI Copilotにメッセージを送信... (Shift+Enter で改行)"
              rows={1}
              disabled={sending}
              className="flex-1 resize-none rounded-lg border border-neutral-200 bg-white px-3 py-2 text-body placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-micro disabled:opacity-60 leading-relaxed"
              style={{ minHeight: '40px', maxHeight: '82px' }}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={sending || !input.trim()}
              className="h-10 w-10 rounded-lg bg-primary text-white flex items-center justify-center hover:bg-primary-600 transition-micro disabled:opacity-50 disabled:pointer-events-none shrink-0"
            >
              {sending ? <RefreshCw size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'
  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[70%]">
          <div className="bg-primary text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-body leading-relaxed whitespace-pre-line">
            {message.content}
          </div>
          <div className="text-tiny text-neutral-400 mt-1 text-right">{fmtTime(message.timestamp)}</div>
        </div>
      </div>
    )
  }
  return (
    <div className="flex gap-3 items-start">
      <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center text-primary shrink-0">
        <Bot size={16} />
      </div>
      <div className="max-w-[80%]">
        <div className="bg-white border border-neutral-100 rounded-2xl rounded-tl-sm px-4 py-3 text-body text-neutral-800 leading-relaxed">
          {renderMarkdown(message.content)}
        </div>
        {message.card && <ActionCardView card={message.card} />}
        <div className="text-tiny text-neutral-400 mt-1">{fmtTime(message.timestamp)}</div>
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex gap-3 items-start">
      <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center text-primary shrink-0">
        <Bot size={16} />
      </div>
      <div className="bg-white border border-neutral-100 rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  )
}
