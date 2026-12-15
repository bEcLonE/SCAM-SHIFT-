import type { Account } from '../ui/auth'
import { parseCase, validateCase } from './custom-cases'
import type { CustomCase } from './custom-cases'

export type ApprovedOfficialCase = {
  caseId: string
  approvedAt: string
  approvedBy: string
  data: CustomCase
}

export const approvedOfficialKey = 'scam-shift.approved-official.v1'

const ls = () => (typeof localStorage !== 'undefined' ? localStorage : undefined)

export function loadApprovedOfficialCases(): ApprovedOfficialCase[] {
  try {
    const raw = ls()?.getItem(approvedOfficialKey)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const out: ApprovedOfficialCase[] = []
    for (const item of parsed) {
      if (!item || typeof item !== 'object' || typeof item.caseId !== 'string' || typeof item.approvedAt !== 'string' || typeof item.approvedBy !== 'string') continue
      try {
        const data = parseCase(item.data)
        out.push({ caseId: item.caseId, approvedAt: item.approvedAt, approvedBy: item.approvedBy, data })
      } catch { /* ignore invalid entry */ }
    }
    return out
  } catch {
    return []
  }
}

function saveApprovedOfficialCases(list: ApprovedOfficialCase[]) {
  try {
    ls()?.setItem(approvedOfficialKey, JSON.stringify(list))
  } catch { /* Storage optional */ }
}

export function approveCaseToOfficial(
  account: Account | null,
  c: CustomCase
): { ok: true; list: ApprovedOfficialCase[] } | { ok: false; error: string } {
  if (!account || account.role !== 'admin') {
    return { ok: false, error: 'Chỉ Quản trị viên mới có quyền phê duyệt màn chơi lên màn chính thức.' }
  }
  const errors = validateCase(c)
  if (errors.length) {
    return { ok: false, error: errors[0].message }
  }
  const entry: ApprovedOfficialCase = {
    caseId: c.id,
    approvedAt: new Date().toISOString(),
    approvedBy: account.displayName,
    data: JSON.parse(JSON.stringify(c))
  }
  const next = [entry, ...loadApprovedOfficialCases().filter(item => item.caseId !== c.id)]
  saveApprovedOfficialCases(next)
  return { ok: true, list: next }
}

export function removeApprovedFromOfficial(
  account: Account | null,
  caseId: string
): { ok: true; list: ApprovedOfficialCase[] } | { ok: false; error: string } {
  if (!account || account.role !== 'admin') {
    return { ok: false, error: 'Chỉ Quản trị viên mới có quyền gỡ màn chơi khỏi màn chính thức.' }
  }
  const next = loadApprovedOfficialCases().filter(item => item.caseId !== caseId)
  saveApprovedOfficialCases(next)
  return { ok: true, list: next }
}
