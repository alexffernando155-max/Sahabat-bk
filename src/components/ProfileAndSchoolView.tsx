import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Copy,
  LogOut,
  Plus,
  Shield,
  Smartphone,
  Trash2,
  UserCircle2,
} from 'lucide-react';
import { validateSchoolForm } from '../domain/validation';
import type { AppMode } from '../services/bkStore';
import type { Counselor, SchoolInfo, UserProfile, UserRole } from '../types/models';

interface ProfileAndSchoolViewProps {
  mode: AppMode;
  user: UserProfile;
  school: SchoolInfo | null;
  counselors: Counselor[];
  onUpdateProfile: (displayName: string, kelas: string) => Promise<void>;
  onSaveSchool: (name: string, level: 'SMP' | 'SMA' | 'SMP/SMA', city: string) => Promise<void>;
  onAddCounselor: (name: string, specialization: string, room: string) => Promise<void>;
  onDeleteCounselor: (id: string) => Promise<void>;
  onSwitchSandboxRole: (role: UserRole) => void;
  onLogout: () => Promise<void>;
}

const ANDROID_BUILD_STEPS = `# Langkah Menghasilkan File APK Android Native (Sahabat BK)

1. Buka folder proyek: android-sahabat-bk/ di Android Studio (Ladybug atau terbaru).
2. Pastikan Anda telah membuat aplikasi Android di Firebase Console (Project: gen-lang-client-0419898871) dengan package name:
   com.sahabatbk.app
3. Unduh file google-services.json asli dari Firebase Console, lalu letakkan ke:
   android-sahabat-bk/app/google-services.json
   (Jangan gunakan kredensial palsu — template tersedia di google-services.json.template).
4. Aktifkan Google Sign-In pada Authentication -> Sign-in method, serta Cloud Messaging (FCM).
5. Sinkronkan Gradle di Android Studio, lalu pilih:
   Build > Build Bundle(s) / APK(s) > Build APK(s)
   Atau jalankan perintah terminal di folder android-sahabat-bk/:
   ./gradlew assembleDebug
6. File APK hasil build tersedia di:
   android-sahabat-bk/app/build/outputs/apk/debug/app-debug.apk`;

export const ProfileAndSchoolView: React.FC<ProfileAndSchoolViewProps> = ({
  mode,
  user,
  school,
  counselors,
  onUpdateProfile,
  onSaveSchool,
  onAddCounselor,
  onDeleteCounselor,
  onSwitchSandboxRole,
  onLogout,
}) => {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [kelas, setKelas] = useState(user.kelas);
  const [profileSaved, setProfileSaved] = useState(false);

  const [schoolName, setSchoolName] = useState(school?.name || '');
  const [schoolLevel, setSchoolLevel] = useState<'SMP' | 'SMA' | 'SMP/SMA'>(
    school?.level || 'SMP/SMA',
  );
  const [schoolCity, setSchoolCity] = useState(school?.city || '');
  const [schoolMsg, setSchoolMsg] = useState<string | null>(null);
  const [schoolErr, setSchoolErr] = useState<string | null>(null);

  const [newGuruName, setNewGuruName] = useState('');
  const [newGuruSpec, setNewGuruSpec] = useState('Bimbingan Pribadi, Sosial & Karier');
  const [newGuruRoom, setNewGuruRoom] = useState('Ruang BK');
  const [guruErr, setGuruErr] = useState<string | null>(null);

  const [copiedGuide, setCopiedGuide] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (displayName.trim().length < 2) return;
    await onUpdateProfile(displayName, kelas);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const handleSaveSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    setSchoolMsg(null);
    const err = validateSchoolForm({
      name: schoolName,
      level: schoolLevel,
      city: schoolCity,
    });
    if (err) {
      setSchoolErr(err);
      return;
    }
    setSchoolErr(null);
    try {
      await onSaveSchool(schoolName, schoolLevel, schoolCity);
      setSchoolMsg('Data sekolah berhasil disimpan.');
    } catch (error) {
      setSchoolErr(error instanceof Error ? error.message : 'Gagal menyimpan data sekolah.');
    }
  };

  const handleAddCounselor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newGuruName.trim().length < 2) {
      setGuruErr('Nama Guru BK minimal 2 karakter.');
      return;
    }
    setGuruErr(null);
    await onAddCounselor(newGuruName, newGuruSpec, newGuruRoom);
    setNewGuruName('');
  };

  const handleCopyAndroidGuide = async () => {
    try {
      await navigator.clipboard.writeText(ANDROID_BUILD_STEPS);
      setCopiedGuide(true);
      setTimeout(() => setCopiedGuide(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="space-y-6">
      {/* Profil Akun & Hak Akses */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <UserCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-slate-900">Profil Pengguna</h1>
              <p className="text-xs text-slate-500">
                Peran: <span className="font-semibold text-violet-700">{user.role === 'guru_bk' ? 'Akun Guru BK' : 'Akun Siswa'}</span>
                <span className="mx-1.5">·</span>
                Mode: {mode === 'firebase' ? 'Firebase Sinkronisasi Langsung' : 'Simulasi Lokal'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
          >
            <LogOut className="w-4 h-4" />
            Keluar Akun
          </button>
        </div>

        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div className="space-y-1.5">
            <label htmlFor="prof-name" className="block text-sm font-medium text-slate-700">
              Nama Lengkap
            </label>
            <input
              id="prof-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="prof-kelas" className="block text-sm font-medium text-slate-700">
              {user.role === 'guru_bk' ? 'Jabatan / Unit' : 'Kelas'}
            </label>
            <input
              id="prof-kelas"
              type="text"
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              placeholder="Contoh: IX-A atau XI IPS 1"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold"
          >
            Simpan Profil
          </button>
        </form>
        {profileSaved && (
          <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            Profil berhasil diperbarui.
          </p>
        )}

        {mode === 'sandbox' && (
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-600">
              Sedang berada di mode simulasi lokal. Anda dapat berpindah peran untuk menguji alur
              Siswa dan Guru BK:
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onSwitchSandboxRole('siswa')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border ${
                  user.role === 'siswa'
                    ? 'bg-blue-700 text-white border-blue-700'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                Peran Siswa
              </button>
              <button
                type="button"
                onClick={() => onSwitchSandboxRole('guru_bk')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border ${
                  user.role === 'guru_bk'
                    ? 'bg-violet-700 text-white border-violet-700'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                Peran Guru BK
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Pengaturan Data Sekolah Sendiri & Hak Akses */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Building2 className="w-5 h-5 text-violet-700" />
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Data Sekolah & Daftar Guru BK Resmi
            </h2>
            <p className="text-sm text-slate-600">
              Masukkan identitas sekolah dan nama Guru BK asli agar tidak menggunakan data palsu.
            </p>
          </div>
        </div>

        {user.role !== 'guru_bk' ? (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
            <Shield className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm text-slate-700">
              <p className="font-semibold text-slate-900">Akses Pengaturan Terbatas untuk Guru BK</p>
              <p>
                Sekolah aktif: <span className="font-medium">{school?.name || 'Belum diatur'}</span>{' '}
                ({school?.level || '-'} · {school?.city || '-'}). Hanya akun Guru BK yang dapat
                mengubah profil sekolah dan daftar konselor.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <form onSubmit={handleSaveSchool} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="sch-name" className="block text-xs font-semibold text-slate-700">
                  Nama Sekolah
                </label>
                <input
                  id="sch-name"
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="Contoh: SMP Negeri 1 Nusantara"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="sch-level" className="block text-xs font-semibold text-slate-700">
                  Jenjang
                </label>
                <select
                  id="sch-level"
                  value={schoolLevel}
                  onChange={(e) => setSchoolLevel(e.target.value as 'SMP' | 'SMA' | 'SMP/SMA')}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="SMP">SMP</option>
                  <option value="SMA">SMA</option>
                  <option value="SMP/SMA">SMP / SMA</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="sch-city" className="block text-xs font-semibold text-slate-700">
                  Kota / Kabupaten
                </label>
                <input
                  id="sch-city"
                  type="text"
                  value={schoolCity}
                  onChange={(e) => setSchoolCity(e.target.value)}
                  placeholder="Kota Bandung"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="sm:col-span-4 flex items-center justify-between gap-3">
                <div>
                  {schoolErr && <p className="text-xs text-red-700">{schoolErr}</p>}
                  {schoolMsg && <p className="text-xs text-emerald-700 font-semibold">{schoolMsg}</p>}
                </div>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold"
                >
                  Simpan Identitas Sekolah
                </button>
              </div>
            </form>

            <div className="pt-4 border-t border-slate-100 space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Kelola Daftar Guru BK</h3>
              <form onSubmit={handleAddCounselor} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                <input
                  type="text"
                  aria-label="Nama Guru BK"
                  value={newGuruName}
                  onChange={(e) => setNewGuruName(e.target.value)}
                  placeholder="Nama Guru BK (mis. Ibu Ratna, S.Pd)"
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  aria-label="Bidang Layanan"
                  value={newGuruSpec}
                  onChange={(e) => setNewGuruSpec(e.target.value)}
                  placeholder="Bidang layanan"
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  aria-label="Ruang Konseling"
                  value={newGuruRoom}
                  onChange={(e) => setNewGuruRoom(e.target.value)}
                  placeholder="Lokasi ruang"
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Guru BK
                </button>
              </form>
              {guruErr && <p className="text-xs text-red-700">{guruErr}</p>}

              <div className="divide-y divide-slate-100">
                {counselors.map((c) => (
                  <div key={c.id} className="py-2.5 flex items-center justify-between text-sm">
                    <div>
                      <span className="font-semibold text-slate-900">{c.name}</span>
                      <span className="text-slate-400 mx-2">·</span>
                      <span className="text-slate-600">
                        {c.specialization} ({c.room})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteCounselor(c.id)}
                      aria-label={`Hapus ${c.name}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Proyek Android Native (Kotlin & Jetpack Compose) & Panduan Build APK */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-blue-700" />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Proyek Android Native (Kotlin & Jetpack Compose)
              </h2>
              <p className="text-sm text-slate-600">
                Seluruh source code native Android tersedia di folder{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                  android-sahabat-bk/
                </code>{' '}
                siap dibangun menjadi APK di Android Studio.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyAndroidGuide}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-2 self-start sm:self-auto"
          >
            <Copy className="w-4 h-4" />
            {copiedGuide ? 'Panduan Disalin' : 'Salin Langkah Build APK'}
          </button>
        </div>

        <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 text-xs font-mono overflow-x-auto leading-relaxed">
          {ANDROID_BUILD_STEPS}
        </pre>
      </section>
    </div>
  );
};
