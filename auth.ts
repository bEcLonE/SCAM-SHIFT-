export type Role = 'player' | 'admin'

export type Account = {
  id: string
  username: string
  displayName: string
  role: Role
}

type StoredAccount = Account & { password: string }

export const accountsKey = 'scam-shift.accounts.v1'
export const sessionKey = 'scam-shift.session.v1'

const demoAccounts: StoredAccount[] = [
  { id: 'acc-player01', username: 'player01', password: '123456', displayName: 'Player 01', role: 'player' },
  { id: 'acc-player02', username: 'player02', password: '123456', displayName: 'Player 02', role: 'player' },
  { id: 'acc-admin', username: 'admin', password: '123456', displayName: 'Quản trị viên', role: 'admin' }
]

const storage = () => (typeof localStorage !== 'undefined' ? localStorage : undefined)
const tempStorage = () => (typeof sessionStorage !== 'undefined' ? sessionStorage : undefined)

export function ensureDemoAccounts(): StoredAccount[] {
  const ls = storage()
  if (!ls) return demoAccounts
  try {
    const raw = ls.getItem(accountsKey)
    if (!raw) {
      ls.setItem(accountsKey, JSON.stringify(demoAccounts))
      return demoAccounts
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.length) {
      ls.setItem(accountsKey, JSON.stringify(demoAccounts))
      return demoAccounts
    }
    // Ensure all 3 demo accounts exist with fixed IDs and roles.
    const byId = new Map<string, StoredAccount>()
    for (const item of parsed) {
      if (item && typeof item === 'object' && typeof item.id === 'string' && typeof item.username === 'string' && typeof item.password === 'string' && typeof item.displayName === 'string' && (item.role === 'player' || item.role === 'admin')) {
        byId.set(item.id, item)
      }
    }
    for (const demo of demoAccounts) {
      if (!byId.has(demo.id)) byId.set(demo.id, demo)
    }
    const list = [...byId.values()]
    ls.setItem(accountsKey, JSON.stringify(list))
    return list
  } catch {
    return demoAccounts
  }
}

export function loadSession(): Account | null {
  const ls = storage()
  const ss = tempStorage()
  const accounts = ensureDemoAccounts()
  const findById = (id: string | null) => {
    if (!id) return null
    const found = accounts.find(a => a.id === id)
    return found ? { id: found.id, username: found.username, displayName: found.displayName, role: found.role } : null
  }
  try {
    const raw = ss?.getItem(sessionKey) || ls?.getItem(sessionKey)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { accountId?: string } | null
    return findById(typeof parsed?.accountId === 'string' ? parsed.accountId : null)
  } catch {
    return null
  }
}

export function loginWithCredentials(username: string, password: string, remember = true): { ok: true; account: Account } | { ok: false; error: string } {
  const cleanUser = username.trim().toLowerCase()
  if (!cleanUser || !password) {
    return { ok: false, error: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.' }
  }
  const accounts = ensureDemoAccounts()
  const match = accounts.find(a => a.username.toLowerCase() === cleanUser && a.password === password)
  if (!match) {
    return { ok: false, error: 'Tên đăng nhập hoặc mật khẩu không chính xác.' }
  }
  const account: Account = { id: match.id, username: match.username, displayName: match.displayName, role: match.role }
  const payload = JSON.stringify({ accountId: account.id, signedInAt: new Date().toISOString() })
  try {
    if (remember) {
      storage()?.setItem(sessionKey, payload)
      tempStorage()?.removeItem(sessionKey)
    } else {
      tempStorage()?.setItem(sessionKey, payload)
      storage()?.removeItem(sessionKey)
    }
  } catch { /* Storage optional */ }
  return { ok: true, account }
}

export function logoutSession() {
  try {
    storage()?.removeItem(sessionKey)
    tempStorage()?.removeItem(sessionKey)
  } catch { /* Storage optional */ }
}

export const roleLabel = (role: Role) => (role === 'admin' ? 'Admin' : 'Player')

export const canCreateCase = (account: Account | null): account is Account => !!account
export const canAccessLibrary = (account: Account | null): account is Account => !!account
export const canAccessPeerReview = (account: Account | null): account is Account => !!account
export const canEditCase = (account: Account | null, ownerId?: string): boolean => !!account && !!ownerId && account.id === ownerId
export const canDeleteCase = (account: Account | null, ownerId?: string): boolean => !!account && !!ownerId && account.id === ownerId
export const canReviewCase = (account: Account | null, ownerId?: string): boolean => !!account && !!ownerId && account.id !== ownerId
export const canModerate = (account: Account | null): boolean => !!account && account.role === 'admin'
export const canApproveCase = (account: Account | null, ownerId?: string): boolean => !!account && account.role === 'admin' && !!ownerId && account.id !== ownerId
