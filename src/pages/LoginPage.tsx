import React, { useState } from 'react'

const TRACK_LOGO_URL = 'https://res.cloudinary.com/hkldfk58b/image/upload/v1666933718/sx1vjp0836o280ivvwgi.png'
const CORRECT_ID = 'workboard'
const CORRECT_PASS = 'track2026'

interface LoginPageProps {
  onAuth: () => void
}

export function LoginPage({ onAuth }: LoginPageProps) {
  const [id, setId] = useState('')
  const [pass, setPass] = useState('')
  const [error, setError] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (id === CORRECT_ID && pass === CORRECT_PASS) {
      sessionStorage.setItem('workboard-auth', '1')
      onAuth()
    } else {
      setError(true)
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center gap-2 mb-8">
          <img src={TRACK_LOGO_URL} alt="Track" className="h-8 object-contain" />
          <span className="text-caption font-semibold text-primary tracking-wider uppercase">Workboard</span>
        </div>
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-8">
          <h1 className="text-section font-semibold text-neutral-900 mb-1 text-center">ログイン</h1>
          <p className="text-caption text-neutral-500 text-center mb-6">
            アクセスするには認証が必要です
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-caption font-medium text-neutral-600 mb-1">ID</label>
              <input
                type="text"
                value={id}
                onChange={e => { setId(e.target.value); setError(false) }}
                className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-body focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-micro"
                autoFocus
                autoComplete="username"
              />
            </div>
            <div>
              <label className="block text-caption font-medium text-neutral-600 mb-1">パスワード</label>
              <input
                type="password"
                value={pass}
                onChange={e => { setPass(e.target.value); setError(false) }}
                className="w-full px-3 py-2 rounded-lg border border-neutral-200 text-body focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-micro"
                autoComplete="current-password"
              />
            </div>
            {error && (
              <p className="text-tiny text-negative">IDまたはパスワードが正しくありません</p>
            )}
            <button
              type="submit"
              className="w-full py-2.5 bg-primary text-white rounded-btn text-body font-bold hover:bg-primary-600 active:bg-primary-700 transition-micro"
            >
              ログイン
            </button>
          </form>
        </div>
        <p className="text-center text-tiny text-neutral-400 mt-6">
          Powered by Track · © 2026 Givery, Inc.
        </p>
      </div>
    </div>
  )
}
