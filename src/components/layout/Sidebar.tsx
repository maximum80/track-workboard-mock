import React, { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  ChevronDown, ChevronRight,
  PanelLeftClose, PanelLeft,
  LayoutDashboard, FolderKanban, CheckSquare, FileText, Zap, Plug, Sparkles,
  Github, HardDrive, Trello,
} from 'lucide-react'
import { cn } from '../ui'
import { Avatar } from '../ui'

const TRACK_LOGO_URL = 'https://res.cloudinary.com/hkldfk58b/image/upload/v1666933718/sx1vjp0836o280ivvwgi.png'

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

interface NavItem {
  id: string
  label: string
  to: string
  icon: React.ElementType
  children?: { label: string; to: string }[]
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'ダッシュボード',
    to: '/',
    icon: LayoutDashboard,
  },
  {
    id: 'projects',
    label: 'プロジェクト',
    to: '/projects',
    icon: FolderKanban,
    children: [
      { label: 'タクソノミーV3開発', to: '/projects/proj-taxonomy-v3' },
      { label: 'Track Workboard実装', to: '/projects/proj-workboard' },
      { label: 'SCSK様 Track導入支援', to: '/projects/proj-scsk' },
      { label: 'TOYOTA SEDB移行', to: '/projects/proj-toyota' },
      { label: 'Givery全社スキル導入', to: '/projects/proj-givery-skill' },
    ],
  },
  {
    id: 'tasks',
    label: 'マイタスク',
    to: '/tasks',
    icon: CheckSquare,
  },
  {
    id: 'reports',
    label: 'レポート',
    to: '/reports',
    icon: FileText,
    children: [
      { label: '日報作成', to: '/reports?tab=daily' },
      { label: '稼働報告', to: '/reports?tab=workload' },
    ],
  },
  {
    id: 'skills',
    label: 'スキル連携',
    to: '/skills',
    icon: Zap,
  },
  {
    id: 'copilot',
    label: 'AI Copilot',
    to: '/copilot',
    icon: Sparkles,
  },
  {
    id: 'integrations',
    label: '連携設定',
    to: '/integrations',
    icon: Plug,
    children: [
      { label: 'GitHub', to: '/integrations#github' },
      { label: 'Google Drive', to: '/integrations#google_drive' },
      { label: 'Jira', to: '/integrations#jira' },
    ],
  },
]

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation()
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({
    projects: true,
  })

  const toggleItem = (id: string) => {
    setExpandedItems(prev => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <aside className={cn(
      'h-screen bg-sidebar-bg flex flex-col transition-all duration-250 ease-out border-r border-neutral-100 shrink-0',
      collapsed ? 'w-[56px]' : 'w-[240px]',
    )}>
      {/* Logo */}
      <div className={cn(
        'flex items-center h-14 px-3 border-b border-neutral-100',
        collapsed ? 'justify-center' : 'gap-3',
      )}>
        {collapsed ? (
          <div className="w-7 h-7 flex items-center justify-center shrink-0">
            <img src={TRACK_LOGO_URL} alt="Track" className="w-full h-full object-contain" />
          </div>
        ) : (
          <div className="flex-1 flex items-center gap-2.5 min-w-0">
            <img src={TRACK_LOGO_URL} alt="Track" className="h-6 object-contain shrink-0" />
            <div className="text-body font-semibold text-neutral-800 truncate">Workboard</div>
          </div>
        )}
        <button
          onClick={onToggle}
          className="w-7 h-7 flex items-center justify-center rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-sidebar-hover transition-micro shrink-0"
        >
          {collapsed ? <PanelLeft size={16} /> : <PanelLeftClose size={16} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin px-2 py-3 space-y-0.5">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon
          const isActive = item.to === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(item.to)
          const isExpanded = expandedItems[item.id]
          const hasChildren = item.children && item.children.length > 0

          return (
            <div key={item.id}>
              {collapsed ? (
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  title={item.label}
                  className={({ isActive: navActive }) => cn(
                    'w-full flex items-center justify-center px-2 py-2 rounded-lg text-body transition-micro',
                    navActive || isActive
                      ? 'text-primary bg-primary-50 font-medium'
                      : 'text-sidebar-text hover:text-primary hover:bg-sidebar-hover',
                  )}
                >
                  <Icon size={18} className="shrink-0" />
                </NavLink>
              ) : hasChildren ? (
                <button
                  onClick={() => toggleItem(item.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-body transition-micro',
                    isActive
                      ? 'text-primary bg-primary-50 font-medium'
                      : 'text-sidebar-text hover:text-primary hover:bg-sidebar-hover',
                  )}
                >
                  <Icon size={18} className="shrink-0" />
                  <span className="flex-1 text-left truncate">{item.label}</span>
                  {isExpanded
                    ? <ChevronDown size={14} className="shrink-0" />
                    : <ChevronRight size={14} className="shrink-0" />}
                </button>
              ) : (
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive: navActive }) => cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-body transition-micro',
                    navActive
                      ? 'text-primary bg-primary-50 font-medium'
                      : 'text-sidebar-text hover:text-primary hover:bg-sidebar-hover',
                  )}
                >
                  <Icon size={18} className="shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              )}

              {!collapsed && hasChildren && isExpanded && (
                <div className="ml-5 mt-0.5 space-y-0.5 border-l border-neutral-100 pl-3">
                  {item.children!.map(child => (
                    <NavLink
                      key={child.to}
                      to={child.to}
                      className={({ isActive: navActive }) => cn(
                        'flex items-center gap-2 px-2 py-1.5 rounded-lg text-caption transition-micro',
                        navActive
                          ? 'text-primary bg-primary-50 font-medium'
                          : 'text-neutral-600 hover:text-primary hover:bg-neutral-50',
                      )}
                    >
                      <span className="truncate leading-snug">{child.label}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-neutral-100 px-3 py-3">
        {collapsed ? (
          <div className="flex justify-center">
            <Avatar name="新田章太" size="sm" />
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <Avatar name="新田章太" size="sm" />
            <div className="flex-1 min-w-0">
              <div className="text-caption font-medium text-neutral-700 truncate">新田章太</div>
              <div className="text-tiny text-neutral-400 truncate">shota.nitta@givery.co.jp</div>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}

// suppress unused import warnings
const _unused = { Github, HardDrive, Trello }
void _unused
