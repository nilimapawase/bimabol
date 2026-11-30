import type { CaseRecord, PhotoBlob, Profile } from './types'
import { clearAll as clearPrivacyStore } from '../storage/store'
import { phoneStore } from './phoneStore'

let sqlite: boolean | null = null

function clearStoreCache() {
  sqlite = null
}

async function probeServer(): Promise<boolean> {
  try {
    const res = await fetch('/api/health', { cache: 'no-store' })
    const body = (await res.json()) as { store?: string }
    return res.ok && body.store === 'sqlite'
  } catch {
    return false
  }
}

/** Docker, local dev, and port 9091 expose SQLite. Vercel HTTPS keeps the record on the phone. */
async function hasSqlite(): Promise<boolean> {
  if (sqlite === true) return true
  if (sqlite === false) return false
  const ok = await probeServer()
  sqlite = ok
  return ok
}

export async function checkServerStore(): Promise<boolean> {
  const ok = await probeServer()
  if (ok) sqlite = true
  return ok
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      'content-type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })
  if (!res.ok) {
    const detail = await res.text()
    throw new Error(`${res.status} ${path} ${detail}`)
  }
  return res.json() as Promise<T>
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  const size = 0x8000
  for (let i = 0; i < bytes.length; i += size) {
    binary += String.fromCharCode(...bytes.subarray(i, i + size))
  }
  return btoa(binary)
}

export const db = {
  profiles: {
    async get(id: string): Promise<Profile | undefined> {
      if (!(await hasSqlite())) return phoneStore.getProfile(id)
      const res = await fetch(`/api/profiles/${encodeURIComponent(id)}`)
      if (res.status === 404) return undefined
      if (!res.ok) throw new Error('profile')
      return res.json() as Promise<Profile>
    },
  },
  cases: {
    async get(id: string): Promise<CaseRecord | undefined> {
      if (!(await hasSqlite())) return phoneStore.getCase(id)
      const res = await fetch(`/api/cases/${encodeURIComponent(id)}`)
      if (res.status === 404) return undefined
      if (!res.ok) throw new Error('case')
      return res.json() as Promise<CaseRecord>
    },
    async put(rec: CaseRecord): Promise<void> {
      if (!(await hasSqlite())) {
        await phoneStore.putCase(rec)
        return
      }
      await api(`/api/cases/${encodeURIComponent(rec.id)}`, {
        method: 'PUT',
        body: JSON.stringify(rec),
      })
    },
  },
  photos: {
    async add(photo: PhotoBlob): Promise<void> {
      if (!(await hasSqlite())) {
        await phoneStore.addPhoto(photo)
        return
      }
      const buf = photo.blob ? new Uint8Array(await photo.blob.arrayBuffer()) : new Uint8Array()
      await api(`/api/cases/${encodeURIComponent(photo.caseId)}/photos`, {
        method: 'POST',
        body: JSON.stringify({
          id: photo.id,
          sha256: photo.sha256,
          capturedAt: photo.capturedAt,
          mime: photo.mime,
          base64: bytesToBase64(buf),
        }),
      })
    },
  },
}

export async function wipeAllData(): Promise<void> {
  if (await hasSqlite()) await api('/api/data', { method: 'DELETE' })
  await phoneStore.wipe()
  clearStoreCache()
  clearPrivacyStore()
  if ('caches' in window) {
    const keys = await caches.keys()
    await Promise.all(keys.map((k) => caches.delete(k)))
  }
}

export async function getActiveProfileId(): Promise<string> {
  if (!(await hasSqlite())) return phoneStore.activeId()
  const active = await api<{ id: string }>('/api/active-profile')
  if (active.id) return active.id
  const list = await listProfiles()
  if (!list[0]) return ''
  await setActiveProfileId(list[0].id)
  return list[0].id
}

export async function setActiveProfileId(id: string): Promise<void> {
  if (!(await hasSqlite())) {
    await phoneStore.setActive(id)
    return
  }
  await api('/api/active-profile', { method: 'PUT', body: JSON.stringify({ id }) })
}

export async function listProfiles(): Promise<Profile[]> {
  if (!(await hasSqlite())) return phoneStore.listProfiles()
  return api<Profile[]>('/api/profiles')
}

export async function upsertProfile(profile: Profile): Promise<void> {
  if (!(await hasSqlite())) {
    await phoneStore.upsertProfile(profile)
    return
  }
  await api('/api/profiles', { method: 'PUT', body: JSON.stringify(profile) })
}

export async function listAllCases(): Promise<CaseRecord[]> {
  if (!(await hasSqlite())) return phoneStore.listAllCases()
  return api<CaseRecord[]>('/api/cases')
}

export async function listCases(profileId: string): Promise<CaseRecord[]> {
  if (!profileId) return []
  if (!(await hasSqlite())) return phoneStore.listCases(profileId)
  return api<CaseRecord[]>(`/api/cases?profileId=${encodeURIComponent(profileId)}`)
}

export async function getCase(id: string): Promise<CaseRecord | undefined> {
  return db.cases.get(id)
}

export async function saveCase(rec: CaseRecord): Promise<void> {
  await db.cases.put(rec)
}
