export interface CounselingFormInput {
  counselorId: string;
  requestedDate: string;
  requestedTime: string;
  topic: string;
  reason: string;
}

export interface SickNoticeFormInput {
  studentName: string;
  studentClass: string;
  absenceDate: string;
  reason: string;
  submittedByParent: boolean;
  parentName: string;
}

export interface SchoolFormInput {
  name: string;
  level: 'SMP' | 'SMA' | 'SMP/SMA';
  city: string;
}

export interface AnnouncementFormInput {
  title: string;
  category: string;
  content: string;
}

export function validateCounselingForm(input: CounselingFormInput): string | null {
  if (!input.counselorId.trim()) {
    return 'Pilih Guru BK terlebih dahulu.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.requestedDate.trim())) {
    return 'Pilih tanggal bimbingan yang valid.';
  }
  if (!input.requestedTime.trim()) {
    return 'Pilih jam bimbingan yang tersedia.';
  }
  if (!input.topic.trim()) {
    return 'Pilih topik bimbingan.';
  }
  if (input.reason.trim().length < 5) {
    return 'Tuliskan alasan ingin bimbingan minimal 5 karakter.';
  }
  if (input.reason.trim().length > 600) {
    return 'Alasan bimbingan maksimal 600 karakter.';
  }
  return null;
}

export function validateSickNoticeForm(input: SickNoticeFormInput): string | null {
  if (input.studentName.trim().length < 2) {
    return 'Nama siswa minimal 2 karakter.';
  }
  if (!input.studentClass.trim()) {
    return 'Isi kelas siswa terlebih dahulu (contoh: VIII-B atau XI IPA 1).';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.absenceDate.trim())) {
    return 'Pilih tanggal ketidakhadiran yang valid.';
  }
  if (input.reason.trim().length < 3) {
    return 'Tuliskan keterangan singkat ketidakhadiran minimal 3 karakter.';
  }
  if (input.reason.trim().length > 400) {
    return 'Keterangan sakit maksimal 400 karakter.';
  }
  if (input.submittedByParent && input.parentName.trim().length < 2) {
    return 'Isi nama orang tua atau wali yang menyampaikan pemberitahuan.';
  }
  return null;
}

export function validateSchoolForm(input: SchoolFormInput): string | null {
  if (input.name.trim().length < 3) {
    return 'Nama sekolah minimal 3 karakter.';
  }
  if (!['SMP', 'SMA', 'SMP/SMA'].includes(input.level)) {
    return 'Pilih jenjang sekolah SMP, SMA, atau SMP/SMA.';
  }
  if (input.city.trim().length < 2) {
    return 'Masukkan kota atau kabupaten sekolah.';
  }
  return null;
}

export function validateAnnouncementForm(input: AnnouncementFormInput): string | null {
  if (input.title.trim().length < 3) {
    return 'Judul pengumuman minimal 3 karakter.';
  }
  if (input.content.trim().length < 5) {
    return 'Isi pengumuman minimal 5 karakter.';
  }
  return null;
}

export function canAccessCounselorAdmin(role: 'siswa' | 'guru_bk'): boolean {
  return role === 'guru_bk';
}
