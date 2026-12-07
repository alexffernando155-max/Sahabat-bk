import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateCounselingForm,
  validateSickNoticeForm,
  validateSchoolForm,
  validateAnnouncementForm,
  canAccessCounselorAdmin,
} from './validation';

test('validateCounselingForm enforces required fields and length limits', () => {
  assert.ok(
    validateCounselingForm({
      counselorId: '',
      requestedDate: '2026-12-10',
      requestedTime: '09:00 - 09:45',
      topic: 'Minat & Jurusan',
      reason: 'Ingin konsultasi hasil RIASEC',
    }),
  );

  assert.ok(
    validateCounselingForm({
      counselorId: 'c1',
      requestedDate: '2026-12-10',
      requestedTime: '09:00 - 09:45',
      topic: 'Minat & Jurusan',
      reason: 'abc',
    }),
  );

  assert.equal(
    validateCounselingForm({
      counselorId: 'c1',
      requestedDate: '2026-12-10',
      requestedTime: '09:00 - 09:45',
      topic: 'Minat & Jurusan',
      reason: 'Ingin konsultasi pemilihan peminatan SMA.',
    }),
    null,
  );
});

test('validateSickNoticeForm requires parent name only when submittedByParent is true', () => {
  assert.ok(
    validateSickNoticeForm({
      studentName: 'Raka Pratama',
      studentClass: 'IX-A',
      absenceDate: '2026-12-08',
      reason: 'Demam dan perlu istirahat di rumah.',
      submittedByParent: true,
      parentName: '',
    }),
  );

  assert.equal(
    validateSickNoticeForm({
      studentName: 'Raka Pratama',
      studentClass: 'IX-A',
      absenceDate: '2026-12-08',
      reason: 'Demam dan perlu istirahat di rumah.',
      submittedByParent: true,
      parentName: 'Ibu Sari',
    }),
    null,
  );

  assert.equal(
    validateSickNoticeForm({
      studentName: 'Raka Pratama',
      studentClass: 'IX-A',
      absenceDate: '2026-12-08',
      reason: 'Kurang enak badan dan istirahat di rumah.',
      submittedByParent: false,
      parentName: '',
    }),
    null,
  );
});

test('validateSchoolForm and validateAnnouncementForm validate inputs', () => {
  assert.equal(
    validateSchoolForm({ name: 'SMP Negeri 1 Harapan', level: 'SMP', city: 'Bandung' }),
    null,
  );
  assert.ok(validateSchoolForm({ name: 'SD', level: 'SMP', city: '' }));
  assert.equal(
    validateAnnouncementForm({
      title: 'Jadwal Konseling Semester Genap',
      category: 'Jadwal',
      content: 'Siswa kelas IX dapat menjadwalkan konsultasi peminatan SMA/SMK mulai Senin.',
    }),
    null,
  );
});

test('canAccessCounselorAdmin restricts student role from Guru BK admin views', () => {
  assert.equal(canAccessCounselorAdmin('siswa'), false);
  assert.equal(canAccessCounselorAdmin('guru_bk'), true);
});
