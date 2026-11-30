import type { CaseRecord, PhotoBlob, Profile } from './types'
import { clearAll as clearPrivacyStore } from '../storage/store'
import { phoneStore } from './phoneStore'

export async function checkServerStore(): Promise<boolean> {
  try {
    const res = await fetch('/api/health', { cache: 'no-store' })
    const body = (await res.json()) as { store?: string }
    return res.ok && body.store === 'reference'
  } catch {
    return false
  }
}

export const db = {
  profiles: {
    async get(id: string): Promise<Profile | undefined> {
      return phoneStore.getProfile(id)
    },
  },
  cases: {
    async get(id: string): Promise<CaseRecord | undefined> {
      return phoneStore.getCase(id)
    },
    async put(rec: CaseRecord): Promise<void> {
      await phoneStore.putCase(rec)
    },
  },
  photos: {
    async add(photo: PhotoBlob): Promise<void> {
      await phoneStore.addPhoto(photo)
    },
  },
}

export async function wipeAllData(): Promise<void> {
  await phoneStore.wipe()
  clearPrivacyStore()
  if ('caches' in window) {
    const keys = await caches.keys()
    await Promise.all(keys.map((k) => caches.delete(k)))
  }
}

export async function getActiveProfileId(): Promise<string> {
  return phoneStore.activeId()
}

export async function setActiveProfileId(id: string): Promise<void> {
  await phoneStore.setActive(id)
}

export async function listProfiles(): Promise<Profile[]> {
  return phoneStore.listProfiles()
}

export async function upsertProfile(profile: Profile): Promise<void> {
  await phoneStore.upsertProfile(profile)
}

export async function listAllCases(): Promise<CaseRecord[]> {
  return phoneStore.listAllCases()
}

export async function listCases(profileId: string): Promise<CaseRecord[]> {
  if (!profileId) return []
  return phoneStore.listCases(profileId)
}

export async function getCase(id: string): Promise<CaseRecord | undefined> {
  return db.cases.get(id)
}

export async function saveCase(rec: CaseRecord): Promise<void> {
  await db.cases.put(rec)
}

export { phoneStore, DEMO_PROFILE } from './phoneStore'