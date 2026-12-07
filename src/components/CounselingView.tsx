import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CalendarClock,
  Check,
  Clock,
  Plus,
  RefreshCw,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { validateCounselingForm } from '../domain/validation';
import type {
  CounselingRequest,
  Counselor,
  CounselorSlot,
  UserProfile,
} from '../types/models';

interface CounselingViewProps {
  user: UserProfile;
  counselors: Counselor[];
  slots: CounselorSlot[];
  requests: CounselingRequest[];
  onCreateRequest: (input: {
    counselorId: string;
    requestedDate: string;
    requestedTime: string;
    topic: string;
    reason: string;
  }) => Promise<void>;
  onRespondRequest: (
    req: CounselingRequest,
    action: 'disetujui' | 'ditolak' | 'diusulkan',
    note: string,
    proposedDate?: string,
    proposedTime?: string,
  ) => Promise<void>;
  onStudentReplyProposal: (req: CounselingRequest, accept: boolean) => Promise<void>;
  onAddSlot: (counselorId: string, dateStr: string, timeRange: string) => Promise<void>;
  onToggleSlot: (slotId: string, nextAvailable: boolean) => Promise<void>;
  onDeleteSlot: (slotId: string) => Promise<void>;
}

const TOPICS = [
  'Konsultasi Minat & Jurusan',
  'Kesulitan Belajar & Manajemen Waktu',
  'Hubungan Pertemanan & Sosial',
  'Pengembangan Diri & Percaya Diri',
  'Persiapan Lanjutan Studi / Karier',
  'Lainnya',
];

function statusLabel(status: CounselingRequest['status']): { text: string; color: string } {
  switch (status) {
    case 'disetujui':
      return { text: 'Disetujui', color: 'text-emerald-700' };
    case 'ditolak':
      return { text: 'Ditolak', color: 'text-red-700' };
    case 'diusulkan':
      return { text: 'Jadwal Baru Diusulkan', color: 'text-violet-700' };
    default:
      return { text: 'Menunggu Konfirmasi', color: 'text-blue-700' };
  }
}

export const CounselingView: React.FC<CounselingViewProps> = ({
  user,
  counselors,
  slots,
  requests,
  onCreateRequest,
  onRespondRequest,
  onStudentReplyProposal,
  onAddSlot,
  onToggleSlot,
  onDeleteSlot,
}) => {
  // Student booking state
  const [selectedCounselorId, setSelectedCounselorId] = useState<string>(counselors[0]?.id || '');
  const [requestedDate, setRequestedDate] = useState<string>(() =>
    new Date(Date.now() + 86400000).toISOString().slice(0, 10),
  );
  const [requestedTime, setRequestedTime] = useState<string>('');
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [reason, setReason] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Guru BK slot form state
  const [slotCounselorId, setSlotCounselorId] = useState<string>(counselors[0]?.id || '');
  const [slotDate, setSlotDate] = useState<string>(() =>
    new Date(Date.now() + 86400000).toISOString().slice(0, 10),
  );
  const [slotTime, setSlotTime] = useState<string>('09:00 - 09:45');
  const [slotError, setSlotError] = useState<string | null>(null);

  // Guru BK response state
  const [activeActionReqId, setActiveActionReqId] = useState<string | null>(null);
  const [activeActionType, setActiveActionType] = useState<'ditolak' | 'diusulkan' | null>(null);
  const [counselorNote, setCounselorNote] = useState('');
  const [proposedDate, setProposedDate] = useState('');
  const [proposedTime, setProposedTime] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const activeCounselorId = selectedCounselorId || counselors[0]?.id || '';
  const availableSlotsForSelected = useMemo(
    () => slots.filter((s) => s.counselorId === activeCounselorId && s.isAvailable),
    [slots, activeCounselorId],
  );

  const handleSelectSlot = (slot: CounselorSlot) => {
    setRequestedDate(slot.dateStr);
    setRequestedTime(slot.timeRange);
    setFormError(null);
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSuccess(null);
    const err = validateCounselingForm({
      counselorId: activeCounselorId,
      requestedDate,
      requestedTime,
      topic,
      reason,
    });
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      await onCreateRequest({
        counselorId: activeCounselorId,
        requestedDate,
        requestedTime,
        topic,
        reason,
      });
      setReason('');
      setRequestedTime('');
      setFormSuccess('Permintaan jadwal bimbingan berhasil dikirim ke Guru BK.');
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Gagal mengirim permintaan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddSlotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetCounselor = slotCounselorId || counselors[0]?.id || '';
    if (!targetCounselor) {
      setSlotError('Tambahkan data Guru BK terlebih dahulu di menu Profil & Sekolah.');
      return;
    }
    if (!slotDate || !slotTime.trim()) {
      setSlotError('Isi tanggal dan rentang waktu dengan lengkap.');
      return;
    }
    setSlotError(null);
    await onAddSlot(targetCounselor, slotDate, slotTime);
  };

  const handleSubmitAction = async (req: CounselingRequest) => {
    if (!activeActionType) return;
    if (activeActionType === 'ditolak' && counselorNote.trim().length < 3) {
      setActionError('Tuliskan keterangan penolakan untuk siswa.');
      return;
    }
    if (activeActionType === 'diusulkan' && (!proposedDate || !proposedTime.trim())) {
      setActionError('Isi usulan tanggal dan jam pengganti.');
      return;
    }
    setActionError(null);
    await onRespondRequest(
      req,
      activeActionType,
      counselorNote || 'Usulan penyesuaian jadwal bimbingan.',
      proposedDate,
      proposedTime,
    );
    setActiveActionReqId(null);
    setActiveActionType(null);
    setCounselorNote('');
  };

  if (user.role === 'guru_bk') {
    return (
      <div className="space-y-8">
        {/* Kelola Permintaan Bimbingan Siswa */}
        <section className="space-y-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Kelola Jadwal Bimbingan Siswa
            </h1>
            <p className="text-sm text-slate-600">
              Tinjau permintaan konseling siswa, setujui jadwal, usulkan waktu baru, atau berikan
              keterangan apabila jadwal perlu disesuaikan.
            </p>
          </div>

          {requests.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-sm text-slate-500">
              Belum ada permintaan jadwal bimbingan dari siswa.
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((req) => {
                const st = statusLabel(req.status);
                const isEditingThis = activeActionReqId === req.id;
                return (
                  <div
                    key={req.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className={`font-bold ${st.color}`}>{st.text}</span>
                          <span aria-hidden="true">·</span>
                          <span>Kelas {req.studentClass || '-'}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {req.requestedDate} ({req.requestedTime})
                          </span>
                        </div>
                        <h2 className="font-display text-base font-bold text-slate-900">
                          {req.studentName} — {req.topic}
                        </h2>
                        <p className="text-sm text-slate-600">{req.reason}</p>
                        {req.counselorNote && (
                          <p className="text-xs text-slate-500 pt-1">
                            Catatan Guru BK: {req.counselorNote}
                          </p>
                        )}
                      </div>

                      {req.status === 'menunggu' && (
                        <div className="flex flex-wrap gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              onRespondRequest(req, 'disetujui', 'Jadwal disetujui. Silakan hadir tepat waktu.')
                            }
                            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                          >
                            <Check className="w-4 h-4" />
                            Setujui
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveActionReqId(req.id);
                              setActiveActionType('diusulkan');
                              setProposedDate(req.requestedDate);
                              setProposedTime(req.requestedTime);
                              setCounselorNote('');
                              setActionError(null);
                            }}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-violet-200 bg-violet-50 hover:bg-violet-100 text-violet-900 text-xs font-semibold inline-flex items-center gap-1.5"
                          >
                            <RefreshCw className="w-4 h-4" />
                            Usulkan Jadwal Baru
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveActionReqId(req.id);
                              setActiveActionType('ditolak');
                              setCounselorNote('');
                              setActionError(null);
                            }}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 text-xs font-semibold inline-flex items-center gap-1.5"
                          >
                            <X className="w-4 h-4" />
                            Tolak
                          </button>
                        </div>
                      )}
                    </div>

                    {isEditingThis && activeActionType && (
                      <div className="pt-4 border-t border-slate-100 space-y-3">
                        <p className="text-sm font-semibold text-slate-900">
                          {activeActionType === 'diusulkan'
                            ? 'Usulkan Jadwal Bimbingan Baru'
                            : 'Keterangan Penolakan Jadwal'}
                        </p>
                        {actionError && (
                          <p role="alert" className="text-xs text-red-700 bg-red-50 p-2.5 rounded-lg">
                            {actionError}
                          </p>
                        )}
                        {activeActionType === 'diusulkan' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input
                              type="date"
                              aria-label="Usulan tanggal baru"
                              value={proposedDate}
                              onChange={(e) => setProposedDate(e.target.value)}
                              className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-sm"
                            />
                            <input
                              type="text"
                              aria-label="Usulan jam baru"
                              value={proposedTime}
                              onChange={(e) => setProposedTime(e.target.value)}
                              placeholder="Contoh: 10:30 - 11:15"
                              className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-sm"
                            />
                          </div>
                        )}
                        <textarea
                          rows={2}
                          value={counselorNote}
                          onChange={(e) => setCounselorNote(e.target.value)}
                          placeholder={
                            activeActionType === 'ditolak'
                              ? 'Tuliskan alasan penolakan agar siswa memahami...'
                              : 'Tambahkan catatan singkat untuk siswa...'
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveActionReqId(null);
                              setActiveActionType(null);
                            }}
                            className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSubmitAction(req)}
                            className="min-h-[40px] px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold"
                          >
                            Kirim Respons
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Kelola Ketersediaan Waktu Bimbingan */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Kelola Ketersediaan Waktu Bimbingan
            </h2>
            <p className="text-sm text-slate-600">
              Tambahkan slot jadwal agar siswa dapat memilih jam konsultasi yang sesuai.
            </p>
          </div>

          <form onSubmit={handleAddSlotSubmit} className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="slot-counselor" className="block text-xs font-semibold text-slate-700">
                Guru BK
              </label>
              <select
                id="slot-counselor"
                value={slotCounselorId || counselors[0]?.id || ''}
                onChange={(e) => setSlotCounselorId(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {counselors.length === 0 && <option value="">Belum ada Guru BK</option>}
                {counselors.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="slot-date" className="block text-xs font-semibold text-slate-700">
                Tanggal
              </label>
              <input
                id="slot-date"
                type="date"
                value={slotDate}
                onChange={(e) => setSlotDate(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="slot-time" className="block text-xs font-semibold text-slate-700">
                Jam Bimbingan
              </label>
              <input
                id="slot-time"
                type="text"
                value={slotTime}
                onChange={(e) => setSlotTime(e.target.value)}
                placeholder="09:00 - 09:45"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Tambah Slot
            </button>
          </form>
          {slotError && <p className="text-xs text-red-700">{slotError}</p>}

          <div className="divide-y divide-slate-100 border-t border-slate-100">
            {slots.length === 0 ? (
              <p className="py-4 text-sm text-slate-500">Belum ada jadwal ketersediaan yang dibuat.</p>
            ) : (
              slots.map((slot) => (
                <div
                  key={slot.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                >
                  <div>
                    <span className="font-semibold text-slate-900">{slot.counselorName}</span>
                    <span className="text-slate-400 mx-2">·</span>
                    <span className="tabular-nums text-slate-700">
                      {slot.dateStr} ({slot.timeRange})
                    </span>
                    <span className="text-slate-400 mx-2">·</span>
                    <span className={slot.isAvailable ? 'text-emerald-700 font-medium' : 'text-slate-500'}>
                      {slot.isAvailable ? 'Tersedia' : 'Penuh / Ditutup'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleSlot(slot.id, !slot.isAvailable)}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {slot.isAvailable ? 'Tandai Penuh' : 'Buka Kembali'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSlot(slot.id)}
                      aria-label={`Hapus slot ${slot.dateStr} ${slot.timeRange}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    );
  }

  // Tampilan Siswa: Buat Janji & Lihat Status
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-700 flex items-center justify-center">
            <CalendarClock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">
              Ajukan Jadwal Bimbingan Guru BK
            </h1>
            <p className="text-sm text-slate-500">
              Pilih Guru BK dan waktu yang tersedia sesuai kenyamananmu.
            </p>
          </div>
        </div>

        {counselors.length === 0 ? (
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
            Data Guru BK sekolah belum ditambahkan. Silakan hubungi Guru BK untuk mengisi daftar
            konselor sekolah pada menu Profil & Sekolah.
          </div>
        ) : (
          <form onSubmit={handleSubmitBooking} className="space-y-4">
            {/* Daftar Guru BK */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-800">
                1. Pilih Guru BK
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {counselors.map((c) => {
                  const selected = activeCounselorId === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSelectedCounselorId(c.id);
                        setRequestedTime('');
                      }}
                      className={`text-left p-3.5 rounded-xl border transition-colors ${
                        selected
                          ? 'border-blue-600 bg-blue-50/70'
                          : 'border-slate-200 hover:border-blue-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <UserCheck className={`w-4 h-4 ${selected ? 'text-blue-700' : 'text-slate-400'}`} />
                        <span className="font-semibold text-sm text-slate-900">{c.name}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {c.specialization} · {c.room}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Jadwal Ketersediaan Guru BK */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-800">
                2. Jadwal Ketersediaan Guru BK
              </label>
              {availableSlotsForSelected.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Belum ada slot jadwal khusus. Kamu tetap bisa memilih tanggal dan jam di bawah.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {availableSlotsForSelected.map((slot) => {
                    const isPicked =
                      requestedDate === slot.dateStr && requestedTime === slot.timeRange;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => handleSelectSlot(slot)}
                        className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold tabular-nums transition-colors ${
                          isPicked
                            ? 'bg-blue-700 text-white border-blue-700'
                            : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-blue-400'
                        }`}
                      >
                        {slot.dateStr} · {slot.timeRange}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Tanggal & Jam Bimbingan */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="req-date" className="block text-sm font-medium text-slate-700">
                  Tanggal Bimbingan
                </label>
                <div className="relative">
                  <input
                    id="req-date"
                    type="date"
                    value={requestedDate}
                    onChange={(e) => setRequestedDate(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="req-time" className="block text-sm font-medium text-slate-700">
                  Jam Bimbingan
                </label>
                <input
                  id="req-time"
                  type="text"
                  value={requestedTime}
                  onChange={(e) => setRequestedTime(e.target.value)}
                  placeholder="Contoh: 09:00 - 09:45"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            {/* Topik & Alasan */}
            <div className="space-y-1.5">
              <label htmlFor="req-topic" className="block text-sm font-medium text-slate-700">
                Topik Bimbingan
              </label>
              <select
                id="req-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="req-reason" className="block text-sm font-medium text-slate-700">
                Alasan Ingin Bimbingan
              </label>
              <textarea
                id="req-reason"
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ceritakan secara singkat hal yang ingin kamu diskusikan bersama Guru BK..."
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
              {submitting ? 'Mengirim Permintaan...' : 'Kirim Permintaan Jadwal Bimbingan'}
            </button>
          </form>
        )}
      </section>

      {/* Status Permintaan Bimbingan Siswa */}
      <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Status Permintaan Kamu
        </h2>

        {requests.length === 0 ? (
          <p className="text-sm text-slate-500">
            Belum ada permintaan jadwal bimbingan yang diajukan.
          </p>
        ) : (
          <div className="space-y-3 divide-y divide-slate-100">
            {requests.map((req) => {
              const st = statusLabel(req.status);
              return (
                <div key={req.id} className="pt-3 first:pt-0 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`font-bold ${st.color}`}>{st.text}</span>
                    <span className="text-slate-500 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 inline mr-1" />
                      {req.requestedDate}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{req.topic}</p>
                  <p className="text-xs text-slate-600">
                    {req.counselorName} · <Clock className="w-3 h-3 inline mr-0.5" />
                    {req.requestedTime}
                  </p>
                  {req.counselorNote && (
                    <p className="text-xs text-slate-600 bg-slate-50 rounded-lg p-2.5">
                      Catatan Guru BK: {req.counselorNote}
                    </p>
                  )}
                  {req.status === 'diusulkan' && (
                    <div className="p-3 rounded-xl bg-violet-50 border border-violet-200 space-y-2">
                      <p className="text-xs font-semibold text-violet-900">
                        Usulan Jadwal Baru: {req.proposedDate} ({req.proposedTime})
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onStudentReplyProposal(req, true)}
                          className="min-h-[36px] px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold"
                        >
                          Setuju Jadwal Ini
                        </button>
                        <button
                          type="button"
                          onClick={() => onStudentReplyProposal(req, false)}
                          className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-medium"
                        >
                          Tolak Usulan
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
