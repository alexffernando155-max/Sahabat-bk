import type { RiasecCode } from '../domain/riasec';

export type UserRole = 'siswa' | 'guru_bk';

export type CounselingStatus = 'menunggu' | 'disetujui' | 'ditolak' | 'diusulkan';

export type SickNoticeStatus = 'menunggu' | 'diterima';

export interface SchoolInfo {
  id: string;
  name: string;
  level: 'SMP' | 'SMA' | 'SMP/SMA';
  city: string;
  adminUid: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email?: string;
  role: UserRole;
  kelas: string;
  schoolId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Counselor {
  id: string;
  name: string;
  specialization: string;
  room: string;
  schoolId: string;
  ownerUid: string;
}

export interface CounselorSlot {
  id: string;
  counselorId: string;
  counselorName: string;
  ownerUid: string;
  dateStr: string;
  timeRange: string;
  isAvailable: boolean;
}

export interface SavedRiasecResult {
  id: string;
  studentUid: string;
  studentName: string;
  studentClass: string;
  scoreR: number;
  scoreI: number;
  scoreA: number;
  scoreS: number;
  scoreE: number;
  scoreC: number;
  dominantCode: string;
  dominantCategory: string;
  createdAtIso: string;
}

export interface CounselingRequest {
  id: string;
  studentUid: string;
  studentName: string;
  studentClass: string;
  counselorId: string;
  counselorName: string;
  requestedDate: string;
  requestedTime: string;
  topic: string;
  reason: string;
  status: CounselingStatus;
  counselorNote: string;
  proposedDate: string;
  proposedTime: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface SickNotice {
  id: string;
  studentUid: string;
  studentName: string;
  studentClass: string;
  absenceDate: string;
  reason: string;
  submittedByParent: boolean;
  parentName: string;
  status: SickNoticeStatus;
  counselorNote: string;
  confirmedByName: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: string;
  authorUid: string;
  authorName: string;
  createdAtIso: string;
}

export interface AppNotification {
  id: string;
  recipientUid: string;
  title: string;
  message: string;
  type: 'bimbingan' | 'sakit' | 'pengumuman';
  relatedId: string;
  isRead: boolean;
  createdAtIso: string;
}

export function scoresFromSavedResult(saved: SavedRiasecResult): Record<RiasecCode, number> {
  return {
    R: saved.scoreR,
    I: saved.scoreI,
    A: saved.scoreA,
    S: saved.scoreS,
    E: saved.scoreE,
    C: saved.scoreC,
  };
}
