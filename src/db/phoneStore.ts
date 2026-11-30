import Dexie, { type Table } from 'dexie'
import { istStamp } from '../domain/eventTime'
import { appendEvent } from '../domain/hashChain'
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

export const DEMO_PROFILE: Profile = {
  id: 'demo-farmer',
  name: 'डेमो डेटा — राजू पाटील',
  mobile: '9876543210',
  policyNumber: 'MH-WARDHA-1001',
  bankBranch: 'वर्धा',
  demo: true,
}

export const phoneStore = {
  async getProfile(id: string): Promise<Profile | undefined> {
    return phone.profiles.get(id)
  },
  async listProfiles(): Promise<Profile[]> {
    return phone.profiles.toArray()
  },
  async upsertProfile(profile: Profile): Promise<void> {
    await phone.profiles.put(profile)
  },
  async createDemoProfile(): Promise<void> {
    const existing = await phone.profiles.get(DEMO_PROFILE.id)
    if (!existing) await phone.profiles.put(DEMO_PROFILE)
    const already = await phone.cases.where('profileId').equals(DEMO_PROFILE.id).count()
    if (already === 0) {
      const now = istStamp()
      const day = now.slice(0, 10)
      const eventTimeIso = `${day}T06:00:00+05:30`
      const rec: CaseRecord = {
        id: 'demo-case',
        profileId: DEMO_PROFILE.id,
        createdAt: now,
        forOtherFarmer: false,
        mobile: DEMO_PROFILE.mobile,
        policyNumber: DEMO_PROFILE.policyNumber,
        bankBranch: DEMO_PROFILE.bankBranch,
        crop: 'soybean',
        village: 'खेडगाव',
        district: 'वर्धा',
        loss: 'hail',
        eventTimeIso,
        discoveryTimeIso: eventTimeIso,
        evidence: {
          photos: false,
          policy: false,
          passbook: false,
          witness: false,
          survey: false,
        },
        events: [],
      }
      rec.events = [
        await appendEvent(
          [],
          'report_confirmed',
          {
            crop: rec.crop,
            village: rec.village,
            loss: rec.loss,
            eventTimeIso,
            farmer: DEMO_PROFILE.name,
            demo: true,
          },
          now,
        ),
      ]
      await phone.cases.put(rec)
    }
    localStorage.setItem(ACTIVE_KEY, DEMO_PROFILE.id)
  },
  async deleteDemoProfile(): Promise<void> {
    await phone.cases.where('profileId').equals(DEMO_PROFILE.id).delete()
    await phone.profiles.delete(DEMO_PROFILE.id)
    if (localStorage.getItem(ACTIVE_KEY) === DEMO_PROFILE.id) localStorage.removeItem(ACTIVE_KEY)
  },
  async activeId(): Promise<string> {
    return localStorage.getItem(ACTIVE_KEY) ?? ''
  },
  async setActive(id: string): Promise<void> {
    if (id) localStorage.setItem(ACTIVE_KEY, id)
    else localStorage.removeItem(ACTIVE_KEY)
  },
  async listAllCases(): Promise<CaseRecord[]> {
    const rows = await phone.cases.toArray()
    return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },
  async listCases(profileId: string): Promise<CaseRecord[]> {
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
  },
}