import React from 'react'
import {
  Github, HardDrive, Trello, Share2, MessageSquare, Zap,
  CheckCircle, XCircle, RefreshCw, ExternalLink, GitPullRequest,
} from 'lucide-react'
import { Badge, Button } from '../components/ui'
import { INTEGRATIONS } from '../mock-data'

interface IntegrationCardProps {
  icon: React.ReactNode
  name: string
  description: string
  connected: boolean
  lastSync?: string
  children?: React.ReactNode
}

function IntegrationCard({ icon, name, description, connected, lastSync, children }: IntegrationCardProps) {
  return (
    <div className="bg-white rounded-card border border-neutral-100 p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg border border-neutral-100 flex items-center justify-center bg-white shadow-sm">
            {icon}
          </div>
          <div>
            <div className="text-body font-semibold text-neutral-900">{name}</div>
            <div className="text-caption text-neutral-400 mt-0.5">{description}</div>
          </div>
        </div>
        {connected ? (
          <div className="flex items-center gap-1.5 text-tiny text-positive">
            <CheckCircle size={13} />
            <span className="font-medium">接続済み</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-tiny text-neutral-400">
            <XCircle size={13} />
            <span>未接続</span>
          </div>
        )}
      </div>

      {connected && lastSync && (
        <div className="flex items-center gap-1.5 text-tiny text-neutral-400">
          <RefreshCw size={11} />
          <span>最終同期: {lastSync}</span>
        </div>
      )}

      {children && <div className="border-t border-neutral-50 pt-4">{children}</div>}

      {!connected && (
        <Button variant="outline" size="sm" className="self-start">接続する</Button>
      )}

      {connected && (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm">設定</Button>
          <Button variant="ghost" size="sm">
            <RefreshCw size={13} className="mr-1.5" />
            同期
          </Button>
        </div>
      )}
    </div>
  )
}

function PRStatusBadge({ status }: { status: string }) {
  if (status === 'merged') return <Badge variant="success" dot>マージ済み</Badge>
  if (status === 'open') return <Badge variant="info" dot>オープン</Badge>
  if (status === 'closed') return <Badge variant="muted" dot>クローズ</Badge>
  return <Badge>{status}</Badge>
}

export function IntegrationsPage() {
  const github = INTEGRATIONS.find(i => i.type === 'github')
  const jira = INTEGRATIONS.find(i => i.type === 'jira')
  const gdrive = INTEGRATIONS.find(i => i.type === 'google_drive')
  const sharepoint = INTEGRATIONS.find(i => i.type === 'sharepoint')
  const slack = INTEGRATIONS.find(i => i.type === 'slack')
  const track = INTEGRATIONS.find(i => i.type === 'track')

  const githubData = github?.data as {
    username: string
    repos: string[]
    lastSync: string
    recentPRs: { id: number; title: string; status: string; mergedAt: string | null; repo: string }[]
  } | undefined

  const jiraData = jira?.data as {
    workspace: string
    projectKeys: string[]
    lastSync: string
    recentIssues: { key: string; title: string; status: string; priority: string }[]
  } | undefined

  const gdriveData = gdrive?.data as {
    email: string
    lastSync: string
    recentFiles: { name: string; updatedAt: string; updatedBy: string }[]
  } | undefined

  const trackData = track?.data as {
    userId: string
    email: string
    lastSync: string
    syncedSkills: number
  } | undefined

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-page-title text-neutral-900">連携設定</h1>
        <p className="text-caption text-neutral-500 mt-0.5">外部サービスとの連携を管理します</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

        {/* GitHub */}
        <IntegrationCard
          icon={<Github size={20} className="text-neutral-800" />}
          name="GitHub"
          description="PRとブランチを自動連携"
          connected={!!github?.connected}
          lastSync={githubData?.lastSync?.replace('T', ' ').slice(0, 16)}
        >
          {githubData && (
            <div className="space-y-3">
              <div className="text-caption text-neutral-500">
                ユーザー: <span className="font-medium text-neutral-700">@{githubData.username}</span>
                　リポジトリ: {githubData.repos.length}件
              </div>
              <div>
                <div className="text-caption font-semibold text-neutral-500 mb-2">最近のPR</div>
                <div className="space-y-2">
                  {githubData.recentPRs.map(pr => (
                    <div key={pr.id} className="flex items-start gap-2">
                      <GitPullRequest size={13} className="text-neutral-400 mt-0.5 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-caption text-neutral-700 truncate">{pr.title}</div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <PRStatusBadge status={pr.status} />
                          <span className="text-tiny text-neutral-400">{pr.repo}</span>
                          {pr.mergedAt && <span className="text-tiny text-neutral-400">{pr.mergedAt}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </IntegrationCard>

        {/* Jira */}
        <IntegrationCard
          icon={<Trello size={20} className="text-blue-600" />}
          name="Jira"
          description="課題トラッキングを連携"
          connected={!!jira?.connected}
          lastSync={jiraData?.lastSync?.replace('T', ' ').slice(0, 16)}
        >
          {jiraData && (
            <div className="space-y-3">
              <div className="text-caption text-neutral-500">
                ワークスペース: <span className="font-medium text-neutral-700">{jiraData.workspace}</span>
                　プロジェクト: {jiraData.projectKeys.join(', ')}
              </div>
              <div>
                <div className="text-caption font-semibold text-neutral-500 mb-2">最近の課題</div>
                <div className="space-y-2">
                  {jiraData.recentIssues.map(issue => (
                    <div key={issue.key} className="flex items-start gap-2">
                      <span className="text-tiny font-mono text-primary bg-primary-50 px-1.5 py-0.5 rounded shrink-0 mt-0.5">
                        {issue.key}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-caption text-neutral-700 truncate">{issue.title}</div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge variant={issue.status === 'In Progress' ? 'info' : 'muted'} dot>
                            {issue.status}
                          </Badge>
                          <span className="text-tiny text-neutral-400">{issue.priority}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </IntegrationCard>

        {/* Google Drive */}
        <IntegrationCard
          icon={<HardDrive size={20} className="text-green-600" />}
          name="Google Drive"
          description="ドキュメントを自動同期"
          connected={!!gdrive?.connected}
          lastSync={gdriveData?.lastSync?.replace('T', ' ').slice(0, 16)}
        >
          {gdriveData && (
            <div className="space-y-3">
              <div className="text-caption text-neutral-500 truncate">
                アカウント: <span className="font-medium text-neutral-700">{gdriveData.email}</span>
              </div>
              <div>
                <div className="text-caption font-semibold text-neutral-500 mb-2">最近のファイル</div>
                <div className="space-y-1.5">
                  {gdriveData.recentFiles.map(file => (
                    <div key={file.name} className="flex items-center gap-2">
                      <span className="text-caption">📄</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-caption text-neutral-700 truncate">{file.name}</div>
                        <div className="text-tiny text-neutral-400">{file.updatedAt} · {file.updatedBy}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </IntegrationCard>

        {/* SharePoint */}
        <IntegrationCard
          icon={<Share2 size={20} className="text-blue-700" />}
          name="SharePoint"
          description="Microsoft 365ドキュメント連携"
          connected={!!sharepoint?.connected}
        >
          <div className="text-caption text-neutral-400">
            SharePointと連携してMicrosoft 365のドキュメントをプロジェクトに紐づけることができます。
          </div>
        </IntegrationCard>

        {/* Slack */}
        <IntegrationCard
          icon={<MessageSquare size={20} className="text-purple-600" />}
          name="Slack"
          description="タスク通知をSlackに送信"
          connected={!!slack?.connected}
        >
          <div className="text-caption text-neutral-400">
            タスクの完了・レビュー依頼・期限超過などをSlackチャンネルに自動通知します。
          </div>
        </IntegrationCard>

        {/* Track Platform */}
        <IntegrationCard
          icon={<Zap size={20} className="text-primary" />}
          name="Track Platform"
          description="スキルデータを自動同期"
          connected={!!track?.connected}
          lastSync={trackData?.lastSync?.replace('T', ' ').slice(0, 16)}
        >
          {trackData && (
            <div className="space-y-3">
              <div className="text-caption text-neutral-500">
                ユーザーID: <span className="font-medium text-neutral-700">{trackData.userId}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-center">
                  <div className="text-kpi text-primary">{trackData.syncedSkills}</div>
                  <div className="text-caption text-neutral-400">同期済みスキル</div>
                </div>
              </div>
              <a
                href="https://track.givery.co.jp"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-caption text-primary hover:underline"
              >
                <ExternalLink size={12} />
                Trackプラットフォームで確認
              </a>
            </div>
          )}
        </IntegrationCard>

      </div>
    </div>
  )
}
