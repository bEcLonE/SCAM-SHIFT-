import { useEffect, useId, useRef, useState } from 'react'
import { loginWithCredentials, roleLabel } from './auth'
import type { Account } from './auth'
import '../styles/auth.css'

export function AccountControl({
  account,
  onOpenLogin,
  onLogout
}: {
  account: Account | null
  onOpenLogin: () => void
  onLogout: () => void
}) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const dropdownId = useId()
  const initials = account?.displayName.trim().split(/\s+/).slice(-2).map(word => Array.from(word)[0]).join('').toLocaleUpperCase('vi') || '?'

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopImmediatePropagation()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKey, true)
    }
  }, [open])

  if (!account) {
    return (
      <button type="button" className="auth-trigger auth-avatar" onClick={onOpenLogin} aria-label="Đăng nhập" title="Đăng nhập">
        <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2"/></svg>
      </button>
    )
  }

  return (
    <div className="auth-menu-wrap" ref={wrapRef}>
      <button
        type="button"
        className="auth-account-btn auth-avatar"
        ref={triggerRef}
        aria-label={`Tài khoản: ${account.displayName}`}
        title={`${account.displayName} — ${roleLabel(account.role)}`}
        aria-controls={open ? dropdownId : undefined}
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
      >
        <span aria-hidden="true">{initials}</span>
      </button>
      {open && (
        <div className="auth-dropdown" id={dropdownId}>
          <div className="auth-dropdown-info">
            <strong>{account.displayName}</strong>
            <small>@{account.username}</small>
            <span className={`auth-role-badge ${account.role}`}>{roleLabel(account.role)}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              onOpenLogin()
            }}
          >
            Chuyển tài khoản
          </button>
          <button
            type="button"
            className="danger"
            onClick={() => {
              setOpen(false)
              onLogout()
            }}
          >
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  )
}

export function LoginDialog({
  reason,
  onSuccess,
  onGuest
}: {
  reason?: string
  onSuccess: (account: Account) => void
  onGuest: () => void
}) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const userRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    userRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onGuest()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onGuest])

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const result = loginWithCredentials(username, password, remember)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setError('')
    onSuccess(result.account)
  }

  return (
    <div className="auth-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) onGuest() }}>
      <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-dialog-title">
        <header className="auth-modal-brand">
          <strong>SCAM <span>SHIFT</span></strong>
          <small>TRUNG TÂM HỖ TRỢ AN TOÀN SỐ</small>
        </header>
        <form className="auth-form" onSubmit={submit}>
          <h2 id="auth-dialog-title">Đăng nhập</h2>
          <p className="auth-subtitle">{reason || 'Đăng nhập để tham gia xây dựng và đánh giá hồ sơ.'}</p>
          <label>
            <span>Tên đăng nhập</span>
            <input
              ref={userRef}
              type="text"
              autoComplete="username"
              placeholder="Nhập tên đăng nhập"
              value={username}
              onChange={e => { setUsername(e.target.value); setError('') }}
            />
          </label>
          <label>
            <span>Mật khẩu</span>
            <input
              type="password"
              autoComplete="current-password"
              placeholder="Nhập mật khẩu"
              value={password}
              onChange={e => { setPassword(e.target.value); setError('') }}
            />
          </label>
          <label className="auth-remember">
            <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} />
            <span>Ghi nhớ đăng nhập</span>
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button type="submit" className="primary auth-submit">ĐĂNG NHẬP</button>
          <button type="button" className="auth-guest-btn" onClick={onGuest}>
            Tiếp tục với tư cách khách
          </button>
        </form>
      </section>
    </div>
  )
}
