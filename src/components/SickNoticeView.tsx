import React, { useState } from 'react';
import { CheckCircle2, FileHeart, ShieldAlert, UserCheck } from 'lucide-react';
import { validateSickNoticeForm } from '../domain/validation';
import type { SickNotice, UserProfile } from '../types/models';

interface SickNoticeViewProps {
  user: UserProfile;
  notices: SickNotice[];
  onSubmitNotice: (input: {
    studentName: string;
    studentClass: string;
    absenceDate: string;
    reason: string;
    submittedByParent: boolean;
    parentName: string;
  }) => Promise<void>;
  onConfirmNotice: (notice: SickNotice, counselorNote: string) => Promise<void>;
}

export const SickNoticeView: React.FC<SickNoticeViewProps> = ({
  user,
  notices,
  onSubmitNotice,
  onConfirmNotice,
}) => {
  const [studentName, setStudentName] = useState(user.displayName);
  const [studentClass, setStudentClass] = useState(user.kelas || '');
  const [absenceDate, setAbsenceDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('');
  const [submittedByParent, setSubmittedByParent] = useState(false);
  const [parentName, setParentName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [confirmNotes, setConfirmNotes] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSuccess(null);
    const err = validateSickNoticeForm({
      studentName,
      studentClass,
      absenceDate,
      reason,
      submittedByParent,
      parentName,
    });
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      await onSubmitNotice({
        studentName,
        studentClass,
        absenceDate,
        reason,
        submittedByParent,
        parentName,
      });
      setReason('');
      setParentName('');
      setSubmittedByParent(false);
      setFormSuccess('Pemberitahuan sakit berhasil dikirim kepada Guru BK.');
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Gagal mengirim pemberitahuan.');
    } finally {
      setSubmitting(false);
    }
  };

  if (user.role === 'guru_bk') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Daftar Pemberitahuan Sakit Siswa
          </h1>
          <p className="text-sm text-slate-600">
            Tinjau laporan ketidakhadiran siswa karena sakit dan berikan konfirmasi penerimaan.
          </p>
        </div>

        {notices.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-sm text-slate-500">
            Belum ada pemberitahuan sakit yang masuk.
          </div>
        ) : (
          <div className="space-y-4">
            {notices.map((notice) => (
              <div
                key={notice.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span
                        className={`font-bold ${
                          notice.status === 'diterima' ? 'text-emerald-700' : 'text-blue-700'
                        }`}
                      >
                        {notice.status === 'diterima'
                          ? 'Diterima Guru BK'
                          : 'Menunggu Konfirmasi'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Kelas {notice.studentClass}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Tanggal: {notice.absenceDate}</span>
                      {notice.submittedByParent && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-violet-700">
                            Melalui Orang Tua/Wali ({notice.parentName})
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-base font-bold text-slate-900">
                      {notice.studentName}
                    </h2>
                    <p className="text-sm text-slate-600">{notice.reason}</p>
                    {notice.status === 'diterima' && (
                      <p className="text-xs text-slate-500 pt-1">
                        Dikonfirmasi oleh {notice.confirmedByName}: {notice.counselorNote}
                      </p>
                    )}
                  </div>
                </div>

                {notice.status === 'menunggu' && (
                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      aria-label={`Catatan konfirmasi untuk ${notice.studentName}`}
                      value={confirmNotes[notice.id] ?? ''}
                      onChange={(e) =>
                        setConfirmNotes((prev) => ({ ...prev, [notice.id]: e.target.value }))
                      }
                      placeholder="Catatan singkat (opsional, mis. Semoga lekas pulih)"
                      className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => onConfirmNotice(notice, confirmNotes[notice.id] ?? '')}
                      className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Konfirmasi Diterima
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
            <FileHeart className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">
              Pemberitahuan Sakit Siswa
            </h1>
            <p className="text-sm text-slate-500">
              Sampaikan ketidakhadiran karena sakit kepada Guru BK secara ringkas dan aman.
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-violet-50/70 border border-violet-200 flex items-start gap-2.5 text-xs text-slate-700">
          <ShieldAlert className="w-4 h-4 text-violet-700 shrink-0 mt-0.5" />
          <span>
            Untuk menjaga privasi, cukup tuliskan keterangan sakit secara umum (tidak perlu
            mencantumkan detail medis atau hasil pemeriksaan dokter yang sensitif).
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="sick-name" className="block text-sm font-medium text-slate-700">
                Nama Siswa
              </label>
              <input
                id="sick-name"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Nama lengkap siswa"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sick-class" className="block text-sm font-medium text-slate-700">
                Kelas
              </label>
              <input
                id="sick-class"
                type="text"
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
                placeholder="Contoh: VIII-A atau XI IPA 2"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="sick-date" className="block text-sm font-medium text-slate-700">
              Tanggal Tidak Masuk
            </label>
            <input
              id="sick-date"
              type="date"
              value={absenceDate}
              onChange={(e) => setAbsenceDate(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="space-y-2 pt-1">
            <label className="flex items-start gap-3 cursor-pointer p-3.5 rounded-xl border border-slate-200 bg-slate-50/70">
              <input
                type="checkbox"
                checked={submittedByParent}
                onChange={(e) => setSubmittedByParent(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-blue-700 rounded"
              />
              <span className="text-sm text-slate-800">
                <span className="font-semibold block">
                  Disampaikan melalui Orang Tua / Wali
                </span>
                <span className="text-xs text-slate-500">
                  Centang opsi ini apabila pemberitahuan dikirimkan oleh orang tua atau wali siswa.
                </span>
              </span>
            </label>

            {submittedByParent && (
              <div className="space-y-1.5">
                <label htmlFor="sick-parent" className="block text-sm font-medium text-slate-700">
                  Nama Orang Tua / Wali
                </label>
                <input
                  id="sick-parent"
                  type="text"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  placeholder="Nama orang tua atau wali yang mengirim izin"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="sick-reason" className="block text-sm font-medium text-slate-700">
              Keterangan Sakit
            </label>
            <textarea
              id="sick-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Contoh: Sedang demam dan perlu beristirahat di rumah selama 1 hari."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {formError && (
            <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
              {formError}
            </p>
          )}
          {formSuccess && (
            <p role="status" className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
              {formSuccess}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            {submitting ? 'Mengirim...' : 'Kirim Pemberitahuan ke Guru BK'}
          </button>
        </form>
      </section>

      {/* Status Pemberitahuan Sakit */}
      <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Status Pemberitahuan Sakit
        </h2>

        {notices.length === 0 ? (
          <p className="text-sm text-slate-500">
            Belum ada pemberitahuan sakit yang dikirimkan.
          </p>
        ) : (
          <div className="space-y-3 divide-y divide-slate-100">
            {notices.map((notice) => (
              <div key={notice.id} className="pt-3 first:pt-0 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`font-bold ${
                      notice.status === 'diterima' ? 'text-emerald-700' : 'text-blue-700'
                    }`}
                  >
                    {notice.status === 'diterima'
                      ? 'Diterima Guru BK'
                      : 'Menunggu Konfirmasi'}
                  </span>
                  <span className="text-slate-500 tabular-nums">{notice.absenceDate}</span>
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  {notice.studentName} ({notice.studentClass})
                </p>
                <p className="text-xs text-slate-600">{notice.reason}</p>
                {notice.submittedByParent && (
                  <p className="text-xs text-violet-700 flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5" />
                    Disampaikan oleh Wali: {notice.parentName}
                  </p>
                )}
                {notice.counselorNote && (
                  <p className="text-xs text-slate-600 bg-slate-50 rounded-lg p-2.5">
                    Konfirmasi ({notice.confirmedByName}): {notice.counselorNote}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
