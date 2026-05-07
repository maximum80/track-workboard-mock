import React, { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

interface BreadcrumbItem {
  label: string
  to?: string
}

function usePageMeta() {
  const location = useLocation()
  const path = location.pathname

  if (path === '/') {
    return { title: 'ダッシュボード', breadcrumb: undefined, showBack: false }
  }
  if (path === '/projects') {
    return { title: 'プロジェクト', breadcrumb: undefined, showBack: false }
  }
  if (path.startsWith('/projects/')) {
    return {
      title: 'プロジェクト詳細',
      breadcrumb: [{ label: 'プロジェクト', to: '/projects' }] as BreadcrumbItem[],
      showBack: true,
    }
  }
  if (path === '/tasks') {
    return { title: 'マイタスク', breadcrumb: undefined, showBack: false }
  }
  if (path === '/reports') {
    return { title: 'レポート', breadcrumb: undefined, showBack: false }
  }
  if (path === '/skills') {
    return { title: 'スキル連携', breadcrumb: undefined, showBack: false }
  }
  if (path === '/integrations') {
    return { title: '連携設定', breadcrumb: undefined, showBack: false }
  }
  return { title: 'Track Workboard', breadcrumb: undefined, showBack: false }
}

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const { title, breadcrumb, showBack } = usePageMeta()

  return (
    <div className="min-h-screen w-full flex">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
      />
      <div className="relative flex flex-col flex-grow min-w-0">
        <div className="absolute inset-0 flex flex-col">
          <Header
            title={title}
            breadcrumb={breadcrumb}
            showBack={showBack}
          />
          <div className="relative flex-grow overflow-hidden">
            <div className="absolute inset-0 overflow-y-auto scrollbar-thin">
              <div className="flex flex-col flex-grow gap-6 px-6 py-5">
                <Outlet />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
