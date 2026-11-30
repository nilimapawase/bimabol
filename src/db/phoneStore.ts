import Dexie, { type Table } from 'dexie'
import type { CaseRecord, PhotoBlob, Profile } from './types'

const ACTIVE_KEY = 'bimabol-active-profile'

class PhoneDB extends Dexie {
  profiles!: Table<Profile, string>
  cases!: Table<CaseRecord, string>
  photos!: Table<PhotoBlob, string>

  constructor() {
    super('bimabol-phone')
    this.version(1).stores({
      profiles: 'id, name',
      cases: 'id, profileId, createdAt',
      photos: 'id, caseId',
    })
  }
}

const phone = new PhoneDB()

async function seed(): Promise<void> {
  if ((await phone.profiles.count()) > 0) return
  await phone.profiles.bulkPut([
    {
      id: 'demo-farmer',
      name: 'डेमो डेटा — राजू पाटील',
      mobile: '9876543210',
      policyNumber: 'MH-WARDHA-1001',
      bankBranch: 'वर्धा',
      demo: true,
    },
    {
      id: 'operator-1',
      name: 'ऑपरेटर — सीएससी',
      mobile: '9123456780',
      policyNumber: '',
      bankBranch: 'वर्धा',
    },
  ])
  if (!localStorage.getItem(ACTIVE_KEY)) localStorage.setItem(ACTIVE_KEY, 'demo-farmer')
}

export const phoneStore = {
  async getProfile(id: string): Promise<Profile | undefined> {
    await seed()
    return phone.profiles.get(id)
  },
  async listProfiles(): Promise<Profile[]> {
    await seed()
    return phone.profiles.toArray()
  },
  async upsertProfile(profile: Profile): Promise<void> {
    await seed()
    await phone.profiles.put(profile)
  },
  async activeId(): Promise<string> {
    await seed()
    return localStorage.getItem(ACTIVE_KEY) ?? 'demo-farmer'
  },
  async setActive(id: string): Promise<void> {
    localStorage.setItem(ACTIVE_KEY, id)
  },
  async listAllCases(): Promise<CaseRecord[]> {
    await seed()
    const rows = await phone.cases.toArray()
    return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },
  async listCases(profileId: string): Promise<CaseRecord[]> {
    await seed()
    const rows = await phone.cases.where('profileId').equals(profileId).toArray()
    return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },
  async getCase(id: string): Promise<CaseRecord | undefined> {
    return phone.cases.get(id)
  },
  async putCase(rec: CaseRecord): Promise<void> {
    await phone.cases.put(rec)
  },
  async addPhoto(photo: PhotoBlob): Promise<void> {
    await phone.photos.put(photo)
  },
  async wipe(): Promise<void> {
    await phone.cases.clear()
    await phone.profiles.clear()
    await phone.photos.clear()
    localStorage.removeItem(ACTIVE_KEY)
    await seed()
  },
}
