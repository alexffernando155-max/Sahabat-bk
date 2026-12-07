import React from 'react';
import { Compass, GraduationCap, ShieldCheck, Smartphone, Users } from 'lucide-react';
import type { UserRole } from '../types/models';

interface AuthGateProps {
  onGoogleLogin: () => Promise<void>;
  onEnterSandbox: (role: UserRole) => void;
  authBusy: boolean;
  authError: string | null;
}

export const AuthGate: React.FC<AuthGateProps> = ({
  onGoogleLogin,
  onEnterSandbox,
  authBusy,
  authError,
}) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 shrink-0">
            <img
              src="/src/assets/images/sahabat_bk_logo_1796640972734.jpg"
              alt="Logo Sahabat BK"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-xl object-cover border border-slate-200"
            />
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
              Sahabat BK
            </span>
          </div>
          <span className="text-sm text-slate-500 hidden sm:inline whitespace-nowrap">
            Layanan Bimbingan & Konseling SMP & SMA
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-semibold text-violet-700">
              Pendampingan Minat & Konseling Sekolah
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight leading-tight text-balance">
              Kenali potensi dirimu dan terhubung lebih dekat dengan Guru BK
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              Sahabat BK membantu siswa SMP dan SMA mengeksplorasi minat RIASEC, menjadwalkan sesi
              bimbingan secara tertib, serta menyampaikan pemberitahuan sakit dengan aman dan
              terdokumentasi.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-slate-900">Masuk ke Sahabat BK</h2>
              <p className="text-sm text-slate-500">
                Gunakan akun Google untuk sinkronisasi Firebase real-time antar perangkat siswa dan
                Guru BK, atau uji seluruh fitur langsung melalui mode simulasi.
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
              >
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={onGoogleLogin}
              disabled={authBusy}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors"
            >
              <ShieldCheck className="w-5 h-5" />
              {authBusy ? 'Menghubungkan Akun Google...' : 'Masuk dengan Google (Firebase)'}
            </button>

            <div className="pt-2 border-t border-slate-100 space-y-2.5">
              <p className="text-xs font-medium text-slate-500">
                Atau coba langsung seluruh alur layanan (Mode Simulasi Lokal):
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onEnterSandbox('siswa')}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-blue-200 bg-blue-50/70 hover:bg-blue-100 text-blue-900 font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <GraduationCap className="w-4 h-4" />
                  Masuk sebagai Siswa
                </button>
                <button
                  type="button"
                  onClick={() => onEnterSandbox('guru_bk')}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-violet-200 bg-violet-50/70 hover:bg-violet-100 text-violet-900 font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Users className="w-4 h-4" />
                  Masuk sebagai Guru BK
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-sm text-slate-600">
            <div className="flex items-start gap-2.5">
              <Compass className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
              <span>18 Pertanyaan Eksplorasi RIASEC</span>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 text-violet-700 shrink-0 mt-0.5" />
              <span>Privasi & Hak Akses Terpisah</span>
            </div>
            <div className="flex items-start gap-2.5">
              <Smartphone className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
              <span>Tersedia Proyek Android Kotlin</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden">
            <img
              src="/src/assets/images/sahabat_bk_hero_1796640972956.jpg"
              alt="Ilustrasi siswa berdiskusi hangat bersama Guru BK"
              referrerPolicy="no-referrer"
              className="w-full h-auto aspect-video object-cover"
            />
            <div className="p-6 border-t border-slate-100 space-y-1">
              <h3 className="font-display text-base font-bold text-slate-900">
                Ruang Aman, Ramah Siswa, dan Terintegrasi
              </h3>
              <p className="text-sm text-slate-600">
                Data pribadi siswa seperti catatan bimbingan dan ketidakhadiran hanya dapat diakses
                oleh siswa yang bersangkutan dan Guru BK sekolah yang berwenang.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
