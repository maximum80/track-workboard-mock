import type { Document, Sprint, SubTask, Comment, ActivityLog, BurndownPoint } from './types'

export const DOCUMENTS: Document[] = [
  {
    id: 'doc-001',
    projectId: 'proj-taxonomy-v3',
    title: 'プロジェクト概要',
    content: `# タクソノミーV3プロジェクト概要

## 目的
109ロール・4トラック構造のスキルタクソノミーV3を設計・実装する。

## スコープ
- ケイパビリティ定義
- 評価単位命名
- Criteria設計
- スキル習熟度（1-5）

## チーム
- PM: 新田章太
- 設計: 吉田賢志朗
- 実装: 中村周作

## マイルストーン
- フェーズ1（要件定義）: 完了
- フェーズ2（Criteria定義）: 進行中
- フェーズ3（実装）: 進行中
`,
    createdAt: '2026-02-01',
    updatedAt: '2026-05-07',
    updatedBy: '新田章太',
    externalLinks: [
      { title: 'V3設計仕様書 v2.3', url: 'https://drive.google.com/file/d/v3-spec', type: 'google_drive' },
    ],
  },
  {
    id: 'doc-002',
    projectId: 'proj-taxonomy-v3',
    title: 'ミーティングメモ 2026/05/07',
    content: `# 2026/05/07 進捗MTG

## 出席者
- 新田章太
- 吉田賢志朗
- 中村周作

## 決定事項
- **エンジニアリングトラック** Criteria定義完了を確認
- ビジネストラックは5/15までに完了予定
- API実装は \`POST /skills/proficiency\` のスキーマで進める

## アクション
- 中村: APIレビュー対応
- 吉田: ビジネストラック残り15ロール
- 新田: V3/V4スコープドキュメント仕上げ
`,
    createdAt: '2026-05-07',
    updatedAt: '2026-05-07',
    updatedBy: '新田章太',
  },
  {
    id: 'doc-003',
    projectId: 'proj-taxonomy-v3',
    title: '技術仕様書',
    content: `# 技術仕様書

## アーキテクチャ
- フロント: React + TypeScript
- バックエンド: Node.js
- DB: PostgreSQL

## API
- \`GET /taxonomy/v3/roles\`
- \`GET /taxonomy/v3/criteria/:roleId\`
- \`POST /skills/proficiency\`

## データモデル
- Role
- Capability
- Criteria
- ProficiencyLevel (1-5)
`,
    createdAt: '2026-03-01',
    updatedAt: '2026-04-20',
    updatedBy: '中村周作',
    externalLinks: [
      { title: 'API設計書（スキル習熟度）', url: 'https://drive.google.com/file/d/api-spec', type: 'google_drive' },
    ],
  },
  {
    id: 'doc-004',
    projectId: 'proj-workboard',
    title: 'プロジェクト概要',
    content: `# Track Workboard

## ビジョン
NotionライクなプロジェクトマネジメントツールをTrackエコシステムに統合する。

## 主要機能
- カンバンボード
- WBS / ガントチャート
- 日報機能
- ドキュメント管理
- スプリント管理

## ステータス
**進行中** — 5月7日デザインシステム着手済み
`,
    createdAt: '2026-05-01',
    updatedAt: '2026-05-08',
    updatedBy: '新田章太',
  },
  {
    id: 'doc-005',
    projectId: 'proj-workboard',
    title: 'ミーティングメモ 2026/05/07',
    content: `# Workboardキックオフ

- デザインシステム合意（demo-showcaseベース）
- 初期スコープ確定
- 5/20までにカンバンMVP

## 担当
- 新田: デザイン・UI
- 中村: バックエンドAPI
`,
    createdAt: '2026-05-07',
    updatedAt: '2026-05-07',
    updatedBy: '新田章太',
  },
]

export const SPRINTS: Sprint[] = [
  {
    id: 'sprint-tx-1',
    projectId: 'proj-taxonomy-v3',
    name: 'Sprint 1',
    startDate: '2026-04-15',
    endDate: '2026-04-29',
    goal: 'エンジニアリングトラックCriteria完了',
    status: 'completed',
  },
  {
    id: 'sprint-tx-2',
    projectId: 'proj-taxonomy-v3',
    name: 'Sprint 2',
    startDate: '2026-05-01',
    endDate: '2026-05-15',
    goal: 'ビジネストラックCriteria + UIコンポーネント',
    status: 'active',
  },
  {
    id: 'sprint-wb-1',
    projectId: 'proj-workboard',
    name: 'Sprint 1',
    startDate: '2026-05-01',
    endDate: '2026-05-15',
    goal: 'デザインシステム + カンバンMVP',
    status: 'active',
  },
  {
    id: 'sprint-wb-2',
    projectId: 'proj-workboard',
    name: 'Sprint 2',
    startDate: '2026-05-16',
    endDate: '2026-05-30',
    goal: 'ガント・日報API',
    status: 'planning',
  },
  {
    id: 'sprint-scsk-1',
    projectId: 'proj-scsk',
    name: 'Sprint 1',
    startDate: '2026-05-01',
    endDate: '2026-05-15',
    goal: 'ロールマッピング・POC環境',
    status: 'active',
  },
  {
    id: 'sprint-scsk-2',
    projectId: 'proj-scsk',
    name: 'Sprint 2',
    startDate: '2026-05-16',
    endDate: '2026-05-30',
    goal: '提案書・ワークショップ準備',
    status: 'planning',
  },
]

// Burndown for active proj-taxonomy-v3 sprint-tx-2 (2026-05-01 〜 2026-05-15)
export const BURNDOWN_DATA: Record<string, BurndownPoint[]> = {
  'sprint-tx-2': (() => {
    const total = 24
    const days = 15
    return Array.from({ length: days }, (_, i) => {
      const day = i + 1
      const dateStr = `2026-05-${String(day).padStart(2, '0')}`
      const ideal = Math.max(0, Math.round(total - (total / (days - 1)) * i))
      // actual data only up to today (5/8 = day 8)
      const actual = day <= 8 ? Math.max(6, total - Math.round(i * 1.7) - (i > 4 ? 1 : 0)) : null
      return { date: dateStr, ideal, actual }
    })
  })(),
  'sprint-wb-1': (() => {
    const total = 16
    const days = 15
    return Array.from({ length: days }, (_, i) => {
      const day = i + 1
      const dateStr = `2026-05-${String(day).padStart(2, '0')}`
      const ideal = Math.max(0, Math.round(total - (total / (days - 1)) * i))
      const actual = day <= 8 ? Math.max(10, total - Math.round(i * 0.8)) : null
      return { date: dateStr, ideal, actual }
    })
  })(),
}

// Generate subtasks for tasks
function makeSubtasks(taskId: string, items: { title: string; completed: boolean }[]): SubTask[] {
  return items.map((it, i) => ({
    id: `${taskId}-st-${i + 1}`,
    taskId,
    title: it.title,
    completed: it.completed,
  }))
}

export const SUBTASKS: SubTask[] = [
  ...makeSubtasks('task-001', [
    { title: 'エンジニアリングロール40件のCriteria下書き', completed: true },
    { title: 'ビジネスロール35件のCriteria下書き', completed: false },
    { title: 'コーポレートロール34件のCriteria下書き', completed: false },
  ]),
  ...makeSubtasks('task-002', [
    { title: 'OpenAPIスキーマ作成', completed: true },
    { title: 'PRレビュー対応', completed: true },
    { title: 'ドキュメント更新', completed: false },
  ]),
  ...makeSubtasks('task-003', [
    { title: 'ロールマッピング画面ワイヤーフレーム', completed: false },
    { title: 'スキルレベル可視化コンポーネント', completed: false },
  ]),
  ...makeSubtasks('task-005', [
    { title: 'V3スコープ整理', completed: true },
    { title: 'V4スコープ整理', completed: false },
    { title: 'ロードマップ図作成', completed: false },
  ]),
  ...makeSubtasks('task-007', [
    { title: 'カラム表示', completed: true },
    { title: 'タスクカード描画', completed: true },
    { title: 'D&D実装', completed: false },
  ]),
  ...makeSubtasks('task-010', [
    { title: '既存職種ヒアリング', completed: true },
    { title: 'ギャップ分析', completed: false },
    { title: 'マッピング案レビュー', completed: false },
  ]),
  ...makeSubtasks('task-012', [
    { title: 'ROI試算', completed: false },
    { title: '提案書本文', completed: false },
  ]),
]

export const COMMENTS: Comment[] = [
  { id: 'cmt-1', taskId: 'task-001', authorName: '新田章太', content: 'エンジニアリングトラック分のレビューありがとうございました。', createdAt: '2026-05-06 10:30' },
  { id: 'cmt-2', taskId: 'task-001', authorName: '吉田賢志朗', content: 'ビジネストラック分は5/15目標で進めます。', createdAt: '2026-05-07 14:00' },
  { id: 'cmt-3', taskId: 'task-002', authorName: '中村周作', content: 'PRをmainにマージしました。', createdAt: '2026-05-07 17:30' },
  { id: 'cmt-4', taskId: 'task-003', authorName: '新田章太', content: 'デザインモック共有します。', createdAt: '2026-05-08 09:00' },
  { id: 'cmt-5', taskId: 'task-007', authorName: '中村周作', content: 'カラム表示まで完了。次はD&D。', createdAt: '2026-05-08 11:00' },
  { id: 'cmt-6', taskId: 'task-010', authorName: '田中誠', content: 'SCSK様からヒアリング結果を共有いただきました。', createdAt: '2026-05-07 16:00' },
  { id: 'cmt-7', taskId: 'task-012', authorName: '新田章太', content: 'ROI試算のドラフト作成中です。', createdAt: '2026-05-08 10:00' },
]

export const ACTIVITY_LOG: ActivityLog[] = [
  { id: 'log-1', taskId: 'task-001', authorName: '吉田賢志朗', action: 'ステータスを TODO → 進行中 に変更', createdAt: '2026-04-20 09:00' },
  { id: 'log-2', taskId: 'task-001', authorName: '新田章太', action: '優先度を 中 → 高 に変更', createdAt: '2026-04-22 14:30' },
  { id: 'log-3', taskId: 'task-002', authorName: '中村周作', action: 'ステータスを 進行中 → レビュー に変更', createdAt: '2026-05-05 18:00' },
  { id: 'log-4', taskId: 'task-002', authorName: '新田章太', action: 'GitHub PR をリンク', createdAt: '2026-05-05 18:10' },
  { id: 'log-5', taskId: 'task-007', authorName: '中村周作', action: 'ステータスを TODO → 進行中 に変更', createdAt: '2026-05-03 10:00' },
  { id: 'log-6', taskId: 'task-007', authorName: '中村周作', action: '進捗を 0% → 30% に更新', createdAt: '2026-05-08 11:00' },
  { id: 'log-7', taskId: 'task-010', authorName: '田中誠', action: 'ステータスを TODO → 進行中 に変更', createdAt: '2026-05-01 09:30' },
]

// Sprint assignments for tasks (taskId → sprintId)
export const TASK_SPRINT_MAP: Record<string, string> = {
  'task-001': 'sprint-tx-2',
  'task-002': 'sprint-tx-2',
  'task-003': 'sprint-tx-2',
  'task-005': 'sprint-tx-2',
  'task-006': 'sprint-wb-1',
  'task-007': 'sprint-wb-1',
  'task-010': 'sprint-scsk-1',
  'task-011': 'sprint-scsk-1',
  'task-012': 'sprint-scsk-2',
}

export const TASK_STORY_POINTS: Record<string, number> = {
  'task-001': 8,
  'task-002': 5,
  'task-003': 8,
  'task-004': 3,
  'task-005': 5,
  'task-006': 3,
  'task-007': 8,
  'task-008': 8,
  'task-009': 5,
  'task-010': 13,
  'task-011': 8,
  'task-012': 5,
  'task-013': 3,
  'task-014': 13,
  'task-015': 13,
  'task-016': 8,
  'task-017': 8,
  'task-018': 5,
  'task-019': 3,
  'task-020': 5,
}

export const TASK_PROGRESS: Record<string, number> = {
  'task-001': 70,
  'task-002': 90,
  'task-003': 0,
  'task-004': 100,
  'task-005': 40,
  'task-006': 100,
  'task-007': 30,
  'task-010': 45,
  'task-011': 85,
  'task-012': 25,
}

export const VELOCITY_DATA = [
  { sprint: 'Sprint 1', planned: 26, actual: 24 },
  { sprint: 'Sprint 2', planned: 32, actual: 18 },
  { sprint: 'Sprint 3', planned: 28, actual: 0 },
  { sprint: 'Sprint 4', planned: 30, actual: 0 },
]

export const WORKLOAD_DATA = [
  { name: '新田章太', actual: 142, capacity: 160 },
  { name: '吉田賢志朗', actual: 168, capacity: 160 },
  { name: '中村周作', actual: 138, capacity: 160 },
  { name: '田中誠', actual: 120, capacity: 160 },
  { name: '佐藤健太', actual: 175, capacity: 160 },
]

export const CUMULATIVE_FLOW_DATA = (() => {
  const days = 15
  return Array.from({ length: days }, (_, i) => {
    const day = i + 1
    const dateStr = `5/${day}`
    return {
      date: dateStr,
      todo: Math.max(2, 10 - i),
      in_progress: Math.min(8, 2 + Math.round(i * 0.4)),
      review: Math.min(5, Math.round(i * 0.3)),
      done: Math.round(i * 1.2),
    }
  })
})()

// Workforce data per project
export const WORKFORCE_DATA: Record<string, {
  members: { name: string; role: string; allocation: number }[]
  contract: { type: string; period: string; amount: string; status: 'active' | 'pending' | 'expired' }
  documents: { name: string; type: string; updatedAt: string }[]
  hours: { name: string; thisMonth: number; planned: number; skills: string[] }[]
}> = {
  'proj-taxonomy-v3': {
    members: [
      { name: '新田章太', role: 'PM', allocation: 60 },
      { name: '吉田賢志朗', role: 'タクソノミー設計', allocation: 80 },
      { name: '中村周作', role: 'バックエンド', allocation: 100 },
      { name: '田中誠', role: 'コーポレートCriteria', allocation: 50 },
      { name: '鈴木花子', role: 'QA', allocation: 30 },
    ],
    contract: { type: '社内プロジェクト', period: '2026-02-01 〜 2026-06-30', amount: '内製', status: 'active' },
    documents: [
      { name: 'V3 設計仕様書 v2.3.pdf', type: 'pdf', updatedAt: '2026-05-07' },
      { name: 'SOW_V3開発.pdf', type: 'pdf', updatedAt: '2026-02-01' },
      { name: '進捗MTG議事録 2026-05-07.docx', type: 'word', updatedAt: '2026-05-07' },
    ],
    hours: [
      { name: '新田章太', thisMonth: 90, planned: 96, skills: ['プロダクトマネジメント', 'ファシリテーション'] },
      { name: '吉田賢志朗', thisMonth: 130, planned: 128, skills: ['タクソノミー設計', 'データモデリング'] },
      { name: '中村周作', thisMonth: 158, planned: 160, skills: ['TypeScript', 'API設計'] },
      { name: '田中誠', thisMonth: 60, planned: 80, skills: ['コンサルティング'] },
    ],
  },
  'proj-workboard': {
    members: [
      { name: '新田章太', role: 'PM / フロント', allocation: 40 },
      { name: '中村周作', role: 'バックエンド', allocation: 60 },
    ],
    contract: { type: '社内プロジェクト', period: '2026-05-01 〜 2026-07-31', amount: '内製', status: 'active' },
    documents: [
      { name: 'Workboard要件定義書.pdf', type: 'pdf', updatedAt: '2026-05-01' },
      { name: 'デザインシステム仕様.docx', type: 'word', updatedAt: '2026-05-07' },
    ],
    hours: [
      { name: '新田章太', thisMonth: 52, planned: 64, skills: ['React', 'TypeScript'] },
      { name: '中村周作', thisMonth: 80, planned: 96, skills: ['TypeScript', 'API設計'] },
    ],
  },
  'proj-scsk': {
    members: [
      { name: '新田章太', role: 'PM', allocation: 30 },
      { name: '田中誠', role: 'コンサル', allocation: 70 },
      { name: '山田浩二', role: 'インフラ', allocation: 80 },
    ],
    contract: { type: '受託契約', period: '2026-03-15 〜 2026-08-31', amount: '¥48,000,000', status: 'active' },
    documents: [
      { name: 'SCSK様 契約書.pdf', type: 'pdf', updatedAt: '2026-03-15' },
      { name: 'SOW_SCSK導入支援.pdf', type: 'pdf', updatedAt: '2026-03-10' },
      { name: '導入提案書ドラフト.pptx', type: 'ppt', updatedAt: '2026-05-06' },
    ],
    hours: [
      { name: '新田章太', thisMonth: 40, planned: 48, skills: ['顧客折衝'] },
      { name: '田中誠', thisMonth: 110, planned: 112, skills: ['コンサルティング'] },
      { name: '山田浩二', thisMonth: 130, planned: 128, skills: ['AWS', 'インフラ'] },
    ],
  },
  'proj-toyota': {
    members: [
      { name: '新田章太', role: 'PM', allocation: 20 },
      { name: '吉田賢志朗', role: 'SSO実装', allocation: 50 },
      { name: '佐藤健太', role: 'データ移行', allocation: 100 },
    ],
    contract: { type: '受託契約', period: '2025-10-01 〜 2026-09-30', amount: '¥120,000,000', status: 'active' },
    documents: [
      { name: 'TMC様 契約書.pdf', type: 'pdf', updatedAt: '2025-10-01' },
      { name: 'TOYOTA SEDB移行計画書.xlsx', type: 'excel', updatedAt: '2026-04-30' },
    ],
    hours: [
      { name: '佐藤健太', thisMonth: 175, planned: 160, skills: ['Python', 'データ移行'] },
      { name: '吉田賢志朗', thisMonth: 38, planned: 80, skills: ['Azure AD', 'SSO'] },
    ],
  },
  'proj-givery-skill': {
    members: [
      { name: '新田章太', role: 'PM', allocation: 20 },
      { name: '吉田賢志朗', role: '設計', allocation: 30 },
      { name: '高橋美咲', role: 'HR制度設計', allocation: 50 },
    ],
    contract: { type: '社内プロジェクト', period: '2026-06-01 〜 2026-12-31', amount: '内製', status: 'pending' },
    documents: [
      { name: 'Givery社内タクソノミー草案.docx', type: 'word', updatedAt: '2026-05-05' },
    ],
    hours: [
      { name: '新田章太', thisMonth: 12, planned: 32, skills: ['プロダクトマネジメント'] },
      { name: '高橋美咲', thisMonth: 30, planned: 80, skills: ['HR制度設計'] },
    ],
  },
}
