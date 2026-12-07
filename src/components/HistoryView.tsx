import React, { useState } from 'react';
import { CalendarClock, Compass, FileHeart } from 'lucide-react';
import type {
  CounselingRequest,
  SavedRiasecResult,
  SickNotice,
  UserProfile,
} from '../types/models';

interface HistoryViewProps {
  user: UserProfile;
  riasecResults: SavedRiasecResult[];
  counselingRequests: CounselingRequest[];
  sickNotices: SickNotice[];
  onOpenRiasecResult: (result: SavedRiasecResult) => void;
}

type HistoryFilter = 'semua' | 'minat' | 'bimbingan' | 'sakit';

export const HistoryView: React.FC<HistoryViewProps> = ({
  user,
  riasecResults,
  counselingRequests,
  sickNotices,
  onOpenRiasecResult,
}) => {
  const [filter, setFilter] = useState<HistoryFilter>('semua');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Riwayat Aktivitas {user.role === 'guru_bk' ? 'Layanan BK' : 'Siswa'}
          </h1>
          <p className="text-sm text-slate-600">
            {user.role === 'guru_bk'
              ? 'Rekap seluruh hasil eksplorasi minat, pengajuan bimbingan, dan pemberitahuan sakit siswa.'
              : 'Lihat kembali hasil eksplorasi minat sebelumnya, jadwal bimbingan, dan pemberitahuan sakit.'}
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl self-start"
          role="tablist"
          aria-label="Filter riwayat aktivitas"
        >
          {(
            [
              { id: 'semua', label: 'Semua' },
              { id: 'minat', label: 'Tes Minat' },
              { id: 'bimbingan', label: 'Bimbingan' },
              { id: 'sakit', label: 'Izin Sakit' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Riwayat Tes Minat RIASEC */}
      {(filter === 'semua' || filter === 'minat') && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-blue-700" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Riwayat Tes Eksplorasi Minat ({riasecResults.length})
            </h2>
          </div>

          {riasecResults.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada hasil tes eksplorasi minat tersimpan.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {riasecResults.map((res) => (
                <div
                  key={res.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-bold text-violet-700">
                        Kode {res.dominantCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {res.studentName} ({res.studentClass})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {new Date(res.createdAtIso).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">
                      Minat Dominan: {res.dominantCategory}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenRiasecResult(res)}
                    className="min-h-[40px] px-4 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-semibold whitespace-nowrap self-start sm:self-auto"
                  >
                    Lihat Detail Hasil
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Riwayat Jadwal Bimbingan */}
      {(filter === 'semua' || filter === 'bimbingan') && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <CalendarClock className="w-5 h-5 text-violet-700" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Riwayat Jadwal Bimbingan ({counselingRequests.length})
            </h2>
          </div>

          {counselingRequests.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada riwayat pengajuan jadwal bimbingan.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {counselingRequests.map((req) => (
                <div key={req.id} className="py-3.5 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-bold text-blue-700 capitalize">{req.status}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {req.studentName} ({req.studentClass})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {req.requestedDate} ({req.requestedTime})
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {req.topic} — {req.counselorName}
                  </p>
                  <p className="text-xs text-slate-600">{req.reason}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Riwayat Pemberitahuan Sakit */}
      {(filter === 'semua' || filter === 'sakit') && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <FileHeart className="w-5 h-5 text-blue-700" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Riwayat Pemberitahuan Sakit ({sickNotices.length})
            </h2>
          </div>

          {sickNotices.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada riwayat pemberitahuan sakit.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {sickNotices.map((notice) => (
                <div key={notice.id} className="py-3.5 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span
                      className={`font-bold ${
                        notice.status === 'diterima' ? 'text-emerald-700' : 'text-blue-700'
                      }`}
                    >
                      {notice.status === 'diterima' ? 'Diterima Guru BK' : 'Menunggu Konfirmasi'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{notice.absenceDate}</span>
                    {notice.submittedByParent && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-violet-700">Wali: {notice.parentName}</span>
                      </>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {notice.studentName} ({notice.studentClass})
                  </p>
                  <p className="text-xs text-slate-600">{notice.reason}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
