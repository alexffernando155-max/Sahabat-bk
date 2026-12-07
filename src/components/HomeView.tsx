import React, { useState } from 'react';
import {
  Bell,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Compass,
  FileHeart,
  Megaphone,
  Plus,
  Trash2,
  UserCircle2,
} from 'lucide-react';
import { validateAnnouncementForm } from '../domain/validation';
import type { Announcement, AppNotification, SchoolInfo, UserProfile } from '../types/models';

export type NavTab = 'home' | 'riasec' | 'counseling' | 'sick' | 'history' | 'profile';

interface HomeViewProps {
  user: UserProfile;
  school: SchoolInfo | null;
  announcements: Announcement[];
  notifications: AppNotification[];
  pendingCounselingCount: number;
  pendingSickCount: number;
  latestRiasecCode: string | null;
  onNavigate: (tab: NavTab) => void;
  onPublishAnnouncement: (title: string, category: string, content: string) => Promise<void>;
  onDeleteAnnouncement: (id: string) => Promise<void>;
  onMarkNotificationRead: (id: string) => Promise<void>;
}

export const HomeView: React.FC<HomeViewProps> = ({
  user,
  school,
  announcements,
  notifications,
  pendingCounselingCount,
  pendingSickCount,
  latestRiasecCode,
  onNavigate,
  onPublishAnnouncement,
  onDeleteAnnouncement,
  onMarkNotificationRead,
}) => {
  const [showAddAnnouncement, setShowAddAnnouncement] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annCategory, setAnnCategory] = useState('Informasi BK');
  const [annContent, setAnnContent] = useState('');
  const [annError, setAnnError] = useState<string | null>(null);
  const [annBusy, setAnnBusy] = useState(false);

  const unreadNotifications = notifications.filter((n) => !n.isRead);

  const handleSubmitAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateAnnouncementForm({
      title: annTitle,
      category: annCategory,
      content: annContent,
    });
    if (err) {
      setAnnError(err);
      return;
    }
    setAnnError(null);
    setAnnBusy(true);
    try {
      await onPublishAnnouncement(annTitle, annCategory, annContent);
      setAnnTitle('');
      setAnnContent('');
      setShowAddAnnouncement(false);
    } catch (error) {
      setAnnError(error instanceof Error ? error.message : 'Gagal mengirim pengumuman.');
    } finally {
      setAnnBusy(false);
    }
  };

  const menuCards: Array<{
    id: NavTab;
    title: string;
    subtitle: string;
    meta: string;
    icon: React.ReactNode;
    accentBg: string;
  }> = [
    {
      id: 'riasec',
      title: 'Eksplorasi Minat',
      subtitle: 'Tes 18 pertanyaan RIASEC untuk mengenali potensi diri dan jurusan.',
      meta: latestRiasecCode ? `Hasil terakhir: ${latestRiasecCode}` : 'Mulai tes baru',
      icon: <Compass className="w-6 h-6 text-blue-700" />,
      accentBg: 'bg-blue-50',
    },
    {
      id: 'counseling',
      title: 'Jadwal Bimbingan',
      subtitle:
        user.role === 'guru_bk'
          ? 'Kelola permintaan konseling siswa dan atur slot ketersediaan.'
          : 'Pilih Guru BK, lihat jadwal tersedia, dan ajukan sesi konseling.',
      meta: `${pendingCounselingCount} permintaan aktif`,
      icon: <CalendarClock className="w-6 h-6 text-violet-700" />,
      accentBg: 'bg-violet-50',
    },
    {
      id: 'sick',
      title: 'Pemberitahuan Sakit',
      subtitle:
        user.role === 'guru_bk'
          ? 'Terima dan konfirmasi laporan ketidakhadiran siswa karena sakit.'
          : 'Kirim izin sakit secara mandiri atau melalui orang tua/wali.',
      meta: `${pendingSickCount} menunggu konfirmasi`,
      icon: <FileHeart className="w-6 h-6 text-blue-700" />,
      accentBg: 'bg-blue-50',
    },
    {
      id: 'history',
      title: 'Riwayat Aktivitas',
      subtitle: 'Lihat kembali hasil tes minat, jadwal bimbingan, dan status izin sakit.',
      meta: 'Semua catatan tersimpan',
      icon: <ClipboardList className="w-6 h-6 text-violet-700" />,
      accentBg: 'bg-violet-50',
    },
    {
      id: 'profile',
      title: 'Profil & Sekolah',
      subtitle: 'Kelola identitas akun, data sekolah sendiri, dan proyek Android Kotlin.',
      meta: user.role === 'guru_bk' ? 'Akun Guru BK' : `Kelas ${user.kelas || '-'}`,
      icon: <UserCircle2 className="w-6 h-6 text-blue-700" />,
      accentBg: 'bg-blue-50',
    },
    {
      id: 'home',
      title: 'Pengumuman Guru BK',
      subtitle: 'Baca informasi terbaru, jadwal kegiatan, dan panduan dari Guru BK sekolah.',
      meta: `${announcements.length} pengumuman tersedia`,
      icon: <Megaphone className="w-6 h-6 text-violet-700" />,
      accentBg: 'bg-violet-50',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Sambutan & Identitas Sekolah */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center gap-3">
            <img
              src="/src/assets/images/sahabat_bk_logo_1796640972734.jpg"
              alt="Logo Sahabat BK"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
            />
            <div>
              <p className="text-xs font-semibold text-violet-700">
                {school?.name || 'Sekolah Belum Dikonfigurasi'}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                Halo, {user.displayName}
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            {user.role === 'guru_bk'
              ? 'Selamat bertugas di dashboard Sahabat BK. Anda dapat meninjau pengajuan bimbingan siswa, mengonfirmasi pemberitahuan sakit, serta menerbitkan pengumuman resmi sekolah.'
              : 'Selamat datang di Sahabat BK! Temukan minat dan potensimu melalui eksplorasi RIASEC, atau jadwalkan obrolan nyaman bersama Guru BK sekolahmu.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate(user.role === 'guru_bk' ? 'counseling' : 'riasec')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {user.role === 'guru_bk' ? 'Kelola Permintaan Bimbingan' : 'Mulai Eksplorasi Minat'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              Atur Data Sekolah
            </button>
          </div>
        </div>

        <div className="lg:col-span-4">
          <img
            src="/src/assets/images/sahabat_bk_hero_1796640972956.jpg"
            alt="Suasana ruang layanan bimbingan konseling Sahabat BK"
            referrerPolicy="no-referrer"
            className="w-full h-44 lg:h-full object-cover rounded-xl border border-slate-200"
          />
        </div>
      </section>

      {/* Menu Layanan Utama */}
      <section aria-labelledby="heading-menu-utama" className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="heading-menu-utama" className="font-display text-lg font-bold text-slate-900">
            Menu Layanan Sahabat BK
          </h2>
          <span className="text-xs text-slate-500">Pilih layanan yang dibutuhkan</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {menuCards.map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={() => {
                if (card.title === 'Pengumuman Guru BK') {
                  document.getElementById('heading-pengumuman')?.scrollIntoView({ behavior: 'smooth' });
                } else {
                  onNavigate(card.id);
                }
              }}
              className="text-left bg-white border border-slate-200 hover:border-blue-400 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <div className="space-y-3">
                <div className={`w-11 h-11 rounded-xl ${card.accentBg} flex items-center justify-center`}>
                  {card.icon}
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-base font-bold text-slate-900">{card.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{card.subtitle}</p>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-700">
                <span className="tabular-nums">{card.meta}</span>
                <span aria-hidden="true">Buka →</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Notifikasi Terbaru (khususnya untuk Siswa saat jadwal disetujui/diubah/ditolak atau izin diterima) */}
      {notifications.length > 0 && (
        <section aria-labelledby="heading-notifikasi" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 id="heading-notifikasi" className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <Bell className="w-5 h-5 text-violet-700" />
              Notifikasi Layanan ({unreadNotifications.length} belum dibaca)
            </h2>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
            {notifications.slice(0, 5).map((notif) => (
              <div
                key={notif.id}
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  notif.isRead ? 'bg-white' : 'bg-blue-50/40'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-violet-700 capitalize">{notif.type}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {new Date(notif.createdAtIso).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    {!notif.isRead && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-blue-700">Baru</span>
                      </>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{notif.title}</p>
                  <p className="text-sm text-slate-600">{notif.message}</p>
                </div>
                {!notif.isRead && (
                  <button
                    type="button"
                    onClick={() => onMarkNotificationRead(notif.id)}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 shrink-0"
                  >
                    <CheckCircle2 className="w-4 h-4 text-blue-700" />
                    Tandai Dibaca
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Informasi & Pengumuman dari Guru BK */}
      <section aria-labelledby="heading-pengumuman" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-blue-700" />
            <h2 id="heading-pengumuman" className="font-display text-lg font-bold text-slate-900">
              Informasi & Pengumuman Guru BK
            </h2>
          </div>

          {user.role === 'guru_bk' && (
            <button
              type="button"
              onClick={() => setShowAddAnnouncement((v) => !v)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              {showAddAnnouncement ? 'Tutup Formulir' : 'Buat Pengumuman'}
            </button>
          )}
        </div>

        {user.role === 'guru_bk' && showAddAnnouncement && (
          <form
            onSubmit={handleSubmitAnnouncement}
            className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
          >
            <h3 className="font-display text-base font-bold text-slate-900">
              Terbitkan Pengumuman Baru
            </h3>
            {annError && (
              <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                {annError}
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="ann-title" className="block text-sm font-medium text-slate-700">
                  Judul Pengumuman
                </label>
                <input
                  id="ann-title"
                  type="text"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="Contoh: Jadwal Konsultasi Peminatan SMA Kelas IX"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="ann-cat" className="block text-sm font-medium text-slate-700">
                  Kategori
                </label>
                <select
                  id="ann-cat"
                  value={annCategory}
                  onChange={(e) => setAnnCategory(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Informasi BK">Informasi BK</option>
                  <option value="Jadwal Bimbingan">Jadwal Bimbingan</option>
                  <option value="Karier & Studi">Karier & Studi</option>
                  <option value="Pengumuman Sekolah">Pengumuman Sekolah</option>
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="ann-content" className="block text-sm font-medium text-slate-700">
                Isi Pengumuman
              </label>
              <textarea
                id="ann-content"
                rows={3}
                value={annContent}
                onChange={(e) => setAnnContent(e.target.value)}
                placeholder="Tuliskan informasi penting untuk siswa..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddAnnouncement(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={annBusy}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold disabled:opacity-60"
              >
                {annBusy ? 'Menyimpan...' : 'Kirim Pengumuman'}
              </button>
            </div>
          </form>
        )}

        {announcements.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-sm text-slate-500">
            Belum ada pengumuman dari Guru BK sekolah saat ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {announcements.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold text-blue-700 truncate">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums shrink-0">
                        {new Date(item.createdAtIso).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    {user.role === 'guru_bk' && (
                      <button
                        type="button"
                        onClick={() => onDeleteAnnouncement(item.id)}
                        aria-label={`Hapus pengumuman ${item.title}`}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.content}</p>
                </div>
                <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                  Oleh {item.authorName}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
