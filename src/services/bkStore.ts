import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../firebase/client';
import type { RiasecCalculationResult } from '../domain/riasec';
import type {
  Announcement,
  AppNotification,
  CounselingRequest,
  Counselor,
  CounselorSlot,
  SavedRiasecResult,
  SchoolInfo,
  SickNotice,
  UserProfile,
  UserRole,
} from '../types/models';

export type AppMode = 'unauthenticated' | 'firebase' | 'sandbox';

interface SandboxDatabase {
  school: SchoolInfo | null;
  counselors: Counselor[];
  slots: CounselorSlot[];
  riasecResults: SavedRiasecResult[];
  counselingRequests: CounselingRequest[];
  sickNotices: SickNotice[];
  announcements: Announcement[];
  notifications: AppNotification[];
  sandboxProfileSiswa: UserProfile;
  sandboxProfileGuru: UserProfile;
}

const SANDBOX_STORAGE_KEY = 'sahabat_bk_sandbox_v1';

function createInitialSandboxDb(): SandboxDatabase {
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 86400000).toISOString().slice(0, 10);
  const dayAfter = new Date(today.getTime() + 2 * 86400000).toISOString().slice(0, 10);

  return {
    school: {
      id: 'sekolah_simulasi',
      name: 'Sekolah Simulasi Sahabat BK (Ubah di Pengaturan)',
      level: 'SMP/SMA',
      city: 'Isi Kota Sekolah Anda',
      adminUid: 'guru_simulasi_1',
    },
    counselors: [
      {
        id: 'guru_sim_1',
        name: 'Guru BK Utama (Contoh Simulasi)',
        specialization: 'Minat Bakat & Konseling Akademik',
        room: 'Ruang BK Lantai 1',
        schoolId: 'sekolah_simulasi',
        ownerUid: 'guru_simulasi_1',
      },
    ],
    slots: [
      {
        id: 'slot_sim_1',
        counselorId: 'guru_sim_1',
        counselorName: 'Guru BK Utama (Contoh Simulasi)',
        ownerUid: 'guru_simulasi_1',
        dateStr: tomorrow,
        timeRange: '09:00 - 09:45',
        isAvailable: true,
      },
      {
        id: 'slot_sim_2',
        counselorId: 'guru_sim_1',
        counselorName: 'Guru BK Utama (Contoh Simulasi)',
        ownerUid: 'guru_simulasi_1',
        dateStr: dayAfter,
        timeRange: '13:30 - 14:15',
        isAvailable: true,
      },
    ],
    riasecResults: [],
    counselingRequests: [],
    sickNotices: [],
    announcements: [
      {
        id: 'ann_sim_1',
        title: 'Selamat Datang di Ruang Layanan Sahabat BK',
        content:
          'Gunakan menu Eksplorasi Minat untuk mengenali potensi diri (RIASEC), atau ajukan Jadwal Bimbingan apabila ingin berdiskusi langsung dengan Guru BK sekolah.',
        category: 'Informasi Umum',
        authorUid: 'guru_simulasi_1',
        authorName: 'Tim Layanan BK',
        createdAtIso: today.toISOString(),
      },
    ],
    notifications: [],
    sandboxProfileSiswa: {
      uid: 'siswa_simulasi_1',
      displayName: 'Siswa Simulasi',
      role: 'siswa',
      kelas: 'IX-A',
      schoolId: 'sekolah_simulasi',
    },
    sandboxProfileGuru: {
      uid: 'guru_simulasi_1',
      displayName: 'Guru BK Simulasi',
      role: 'guru_bk',
      kelas: 'Guru BK',
      schoolId: 'sekolah_simulasi',
    },
  };
}

function loadSandboxDb(): SandboxDatabase {
  try {
    const raw = localStorage.getItem(SANDBOX_STORAGE_KEY);
    if (!raw) {
      return createInitialSandboxDb();
    }
    return JSON.parse(raw) as SandboxDatabase;
  } catch {
    return createInitialSandboxDb();
  }
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function useSahabatBkData(autostartRole: UserRole | null) {
  const [mode, setMode] = useState<AppMode>(autostartRole ? 'sandbox' : 'unauthenticated');
  const [sandboxRole, setSandboxRole] = useState<UserRole>(autostartRole ?? 'siswa');
  const [sandboxDb, setSandboxDb] = useState<SandboxDatabase>(() => loadSandboxDb());

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [firebaseProfile, setFirebaseProfile] = useState<UserProfile | null>(null);

  const [fbSchool, setFbSchool] = useState<SchoolInfo | null>(null);
  const [fbCounselors, setFbCounselors] = useState<Counselor[]>([]);
  const [fbSlots, setFbSlots] = useState<CounselorSlot[]>([]);
  const [fbResults, setFbResults] = useState<SavedRiasecResult[]>([]);
  const [fbRequests, setFbRequests] = useState<CounselingRequest[]>([]);
  const [fbSickNotices, setFbSickNotices] = useState<SickNotice[]>([]);
  const [fbAnnouncements, setFbAnnouncements] = useState<Announcement[]>([]);
  const [fbNotifications, setFbNotifications] = useState<AppNotification[]>([]);

  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SANDBOX_STORAGE_KEY, JSON.stringify(sandboxDb));
    } catch {
      // Ignore storage quota errors
    }
  }, [sandboxDb]);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        setMode('firebase');
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Ensure user profile exists in Firestore when signed in via Google
  useEffect(() => {
    if (mode !== 'firebase' || !authReady || !firebaseUser) {
      return;
    }

    const userRef = doc(db, 'users', firebaseUser.uid);
    const unsub = onSnapshot(
      userRef,
      async (snap) => {
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setFirebaseProfile(data);
        } else {
          const isProjectAdmin = firebaseUser.email === 'alexffernando155@gmail.com';
          const newProfile = {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || 'Pengguna Sahabat BK',
            role: (isProjectAdmin ? 'guru_bk' : 'siswa') as UserRole,
            kelas: isProjectAdmin ? 'Guru BK' : 'IX-A',
            schoolId: 'sekolah_utama',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          try {
            await setDoc(userRef, newProfile);
          } catch (err) {
            handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}`);
          }
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`),
    );

    return unsub;
  }, [mode, authReady, firebaseUser]);

  // Real-time Firestore collections gated on authReady + firebaseUser + firebaseProfile
  useEffect(() => {
    if (mode !== 'firebase' || !authReady || !firebaseUser || !firebaseProfile) {
      return;
    }

    const uid = firebaseUser.uid;
    const isGuru = firebaseProfile.role === 'guru_bk';

    const unsubs: Array<() => void> = [];

    unsubs.push(
      onSnapshot(
        query(collection(db, 'schools'), limit(5)),
        (snap) => {
          const first = snap.docs[0];
          setFbSchool(first ? ({ id: first.id, ...first.data() } as SchoolInfo) : null);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'schools'),
      ),
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'counselors'), limit(30)),
        (snap) => {
          setFbCounselors(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Counselor, 'id'>) })),
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'counselors'),
      ),
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'counselor_slots'), limit(50)),
        (snap) => {
          setFbSlots(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CounselorSlot, 'id'>) })),
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'counselor_slots'),
      ),
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'announcements'), orderBy('createdAt', 'desc'), limit(20)),
        (snap) => {
          setFbAnnouncements(
            snap.docs.map((d) => {
              const raw = d.data();
              return {
                id: d.id,
                title: String(raw.title || ''),
                content: String(raw.content || ''),
                category: String(raw.category || 'Umum'),
                authorUid: String(raw.authorUid || ''),
                authorName: String(raw.authorName || ''),
                createdAtIso: timestampToIso(raw.createdAt),
              };
            }),
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'announcements'),
      ),
    );

    const riasecQuery = isGuru
      ? query(collection(db, 'riasec_results'), orderBy('createdAt', 'desc'), limit(50))
      : query(
          collection(db, 'riasec_results'),
          where('studentUid', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(30),
        );

    unsubs.push(
      onSnapshot(
        riasecQuery,
        (snap) => {
          setFbResults(
            snap.docs.map((d) => {
              const raw = d.data();
              return {
                id: d.id,
                studentUid: String(raw.studentUid),
                studentName: String(raw.studentName),
                studentClass: String(raw.studentClass),
                scoreR: Number(raw.scoreR),
                scoreI: Number(raw.scoreI),
                scoreA: Number(raw.scoreA),
                scoreS: Number(raw.scoreS),
                scoreE: Number(raw.scoreE),
                scoreC: Number(raw.scoreC),
                dominantCode: String(raw.dominantCode),
                dominantCategory: String(raw.dominantCategory),
                createdAtIso: timestampToIso(raw.createdAt),
              };
            }),
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'riasec_results'),
      ),
    );

    const reqQuery = isGuru
      ? query(collection(db, 'counseling_requests'), orderBy('createdAt', 'desc'), limit(50))
      : query(
          collection(db, 'counseling_requests'),
          where('studentUid', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(30),
        );

    unsubs.push(
      onSnapshot(
        reqQuery,
        (snap) => {
          setFbRequests(
            snap.docs.map((d) => {
              const raw = d.data();
              return {
                id: d.id,
                studentUid: String(raw.studentUid),
                studentName: String(raw.studentName),
                studentClass: String(raw.studentClass),
                counselorId: String(raw.counselorId),
                counselorName: String(raw.counselorName),
                requestedDate: String(raw.requestedDate),
                requestedTime: String(raw.requestedTime),
                topic: String(raw.topic),
                reason: String(raw.reason),
                status: raw.status,
                counselorNote: String(raw.counselorNote || ''),
                proposedDate: String(raw.proposedDate || ''),
                proposedTime: String(raw.proposedTime || ''),
                createdAtIso: timestampToIso(raw.createdAt),
                updatedAtIso: timestampToIso(raw.updatedAt),
              };
            }),
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'counseling_requests'),
      ),
    );

    const sickQuery = isGuru
      ? query(collection(db, 'sick_notices'), orderBy('createdAt', 'desc'), limit(50))
      : query(
          collection(db, 'sick_notices'),
          where('studentUid', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(30),
        );

    unsubs.push(
      onSnapshot(
        sickQuery,
        (snap) => {
          setFbSickNotices(
            snap.docs.map((d) => {
              const raw = d.data();
              return {
                id: d.id,
                studentUid: String(raw.studentUid),
                studentName: String(raw.studentName),
                studentClass: String(raw.studentClass),
                absenceDate: String(raw.absenceDate),
                reason: String(raw.reason),
                submittedByParent: Boolean(raw.submittedByParent),
                parentName: String(raw.parentName || ''),
                status: raw.status,
                counselorNote: String(raw.counselorNote || ''),
                confirmedByName: String(raw.confirmedByName || ''),
                createdAtIso: timestampToIso(raw.createdAt),
                updatedAtIso: timestampToIso(raw.updatedAt),
              };
            }),
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'sick_notices'),
      ),
    );

    unsubs.push(
      onSnapshot(
        query(
          collection(db, 'notifications'),
          where('recipientUid', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(30),
        ),
        (snap) => {
          setFbNotifications(
            snap.docs.map((d) => {
              const raw = d.data();
              return {
                id: d.id,
                recipientUid: String(raw.recipientUid),
                title: String(raw.title),
                message: String(raw.message),
                type: raw.type,
                relatedId: String(raw.relatedId),
                isRead: Boolean(raw.isRead),
                createdAtIso: timestampToIso(raw.createdAt),
              };
            }),
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'notifications'),
      ),
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [mode, authReady, firebaseUser, firebaseProfile]);

  const currentUser: UserProfile | null =
    mode === 'firebase'
      ? firebaseProfile
        ? { ...firebaseProfile, email: firebaseUser?.email ?? undefined }
        : null
      : mode === 'sandbox'
        ? sandboxRole === 'guru_bk'
          ? sandboxDb.sandboxProfileGuru
          : sandboxDb.sandboxProfileSiswa
        : null;

  const school = mode === 'firebase' ? fbSchool : sandboxDb.school;
  const counselors = mode === 'firebase' ? fbCounselors : sandboxDb.counselors;
  const slots = mode === 'firebase' ? fbSlots : sandboxDb.slots;
  const announcements = mode === 'firebase' ? fbAnnouncements : sandboxDb.announcements;

  const riasecResults =
    mode === 'firebase'
      ? fbResults
      : currentUser?.role === 'guru_bk'
        ? sandboxDb.riasecResults
        : sandboxDb.riasecResults.filter((r) => r.studentUid === currentUser?.uid);

  const counselingRequests =
    mode === 'firebase'
      ? fbRequests
      : currentUser?.role === 'guru_bk'
        ? sandboxDb.counselingRequests
        : sandboxDb.counselingRequests.filter((r) => r.studentUid === currentUser?.uid);

  const sickNotices =
    mode === 'firebase'
      ? fbSickNotices
      : currentUser?.role === 'guru_bk'
        ? sandboxDb.sickNotices
        : sandboxDb.sickNotices.filter((s) => s.studentUid === currentUser?.uid);

  const notifications =
    mode === 'firebase'
      ? fbNotifications
      : sandboxDb.notifications.filter((n) => n.recipientUid === currentUser?.uid);

  const loginWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setMode('firebase');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk dengan Google.';
      setAuthError(msg);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const enterSandbox = useCallback((role: UserRole) => {
    setAuthError(null);
    setSandboxRole(role);
    setMode('sandbox');
  }, []);

  const logout = useCallback(async () => {
    if (mode === 'firebase') {
      await signOut(auth);
      setFirebaseProfile(null);
    }
    setMode('unauthenticated');
  }, [mode]);

  const updateProfile = useCallback(
    async (displayName: string, kelas: string) => {
      if (!currentUser) return;
      if (mode === 'firebase') {
        const path = `users/${currentUser.uid}`;
        try {
          await updateDoc(doc(db, 'users', currentUser.uid), {
            displayName: displayName.trim(),
            kelas: kelas.trim(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      } else {
        setSandboxDb((prev) => ({
          ...prev,
          sandboxProfileSiswa:
            sandboxRole === 'siswa'
              ? { ...prev.sandboxProfileSiswa, displayName: displayName.trim(), kelas: kelas.trim() }
              : prev.sandboxProfileSiswa,
          sandboxProfileGuru:
            sandboxRole === 'guru_bk'
              ? { ...prev.sandboxProfileGuru, displayName: displayName.trim(), kelas: kelas.trim() }
              : prev.sandboxProfileGuru,
        }));
      }
    },
    [currentUser, mode, sandboxRole],
  );

  const saveSchool = useCallback(
    async (name: string, level: 'SMP' | 'SMA' | 'SMP/SMA', city: string) => {
      if (!currentUser || currentUser.role !== 'guru_bk') {
        throw new Error('Hanya akun Guru BK yang dapat mengubah data sekolah.');
      }
      if (mode === 'firebase') {
        const schoolId = school?.id || 'sekolah_utama';
        const ref = doc(db, 'schools', schoolId);
        try {
          if (school) {
            await updateDoc(ref, {
              name: name.trim(),
              level,
              city: city.trim(),
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(ref, {
              name: name.trim(),
              level,
              city: city.trim(),
              adminUid: currentUser.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `schools/${schoolId}`);
        }
      } else {
        setSandboxDb((prev) => ({
          ...prev,
          school: {
            id: prev.school?.id || 'sekolah_simulasi',
            name: name.trim(),
            level,
            city: city.trim(),
            adminUid: currentUser.uid,
          },
        }));
      }
    },
    [currentUser, mode, school],
  );

  const addCounselor = useCallback(
    async (name: string, specialization: string, room: string) => {
      if (!currentUser || currentUser.role !== 'guru_bk') {
        throw new Error('Hanya Guru BK yang berwenang menambahkan Guru BK.');
      }
      const id = makeSafeId('guru');
      if (mode === 'firebase') {
        try {
          await setDoc(doc(db, 'counselors', id), {
            name: name.trim(),
            specialization: specialization.trim(),
            room: room.trim(),
            schoolId: school?.id || 'sekolah_utama',
            ownerUid: currentUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `counselors/${id}`);
        }
      } else {
        setSandboxDb((prev) => ({
          ...prev,
          counselors: [
            ...prev.counselors,
            {
              id,
              name: name.trim(),
              specialization: specialization.trim(),
              room: room.trim(),
              schoolId: prev.school?.id || 'sekolah_simulasi',
              ownerUid: currentUser.uid,
            },
          ],
        }));
      }
    },
    [currentUser, mode, school],
  );

  const deleteCounselor = useCallback(
    async (id: string) => {
      if (!currentUser || currentUser.role !== 'guru_bk') return;
      if (mode === 'firebase') {
        try {
          await deleteDoc(doc(db, 'counselors', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `counselors/${id}`);
        }
      } else {
        setSandboxDb((prev) => ({
          ...prev,
          counselors: prev.counselors.filter((c) => c.id !== id),
          slots: prev.slots.filter((s) => s.counselorId !== id),
        }));
      }
    },
    [currentUser, mode],
  );

  const addSlot = useCallback(
    async (counselorId: string, dateStr: string, timeRange: string) => {
      if (!currentUser || currentUser.role !== 'guru_bk') return;
      const counselor = counselors.find((c) => c.id === counselorId);
      if (!counselor) return;
      const id = makeSafeId('slot');
      if (mode === 'firebase') {
        try {
          await setDoc(doc(db, 'counselor_slots', id), {
            counselorId,
            counselorName: counselor.name,
            ownerUid: currentUser.uid,
            dateStr,
            timeRange: timeRange.trim(),
            isAvailable: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `counselor_slots/${id}`);
        }
      } else {
        setSandboxDb((prev) => ({
          ...prev,
          slots: [
            ...prev.slots,
            {
              id,
              counselorId,
              counselorName: counselor.name,
              ownerUid: currentUser.uid,
              dateStr,
              timeRange: timeRange.trim(),
              isAvailable: true,
            },
          ],
        }));
      }
    },
    [counselors, currentUser, mode],
  );

  const toggleSlotAvailability = useCallback(
    async (slotId: string, nextAvailable: boolean) => {
      if (!currentUser || currentUser.role !== 'guru_bk') return;
      if (mode === 'firebase') {
        try {
          await updateDoc(doc(db, 'counselor_slots', slotId), {
            isAvailable: nextAvailable,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `counselor_slots/${slotId}`);
        }
      } else {
        setSandboxDb((prev) => ({
          ...prev,
          slots: prev.slots.map((s) => (s.id === slotId ? { ...s, isAvailable: nextAvailable } : s)),
        }));
      }
    },
    [currentUser, mode],
  );

  const deleteSlot = useCallback(
    async (slotId: string) => {
      if (!currentUser || currentUser.role !== 'guru_bk') return;
      if (mode === 'firebase') {
        try {
          await deleteDoc(doc(db, 'counselor_slots', slotId));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `counselor_slots/${slotId}`);
        }
      } else {
        setSandboxDb((prev) => ({
          ...prev,
          slots: prev.slots.filter((s) => s.id !== slotId),
        }));
      }
    },
    [currentUser, mode],
  );

  const saveRiasecResult = useCallback(
    async (calc: RiasecCalculationResult): Promise<SavedRiasecResult> => {
      if (!currentUser) {
        throw new Error('Silakan masuk terlebih dahulu.');
      }
      const id = makeSafeId('riasec');
      const nowIso = new Date().toISOString();
      const record: SavedRiasecResult = {
        id,
        studentUid: currentUser.uid,
        studentName: currentUser.displayName,
        studentClass: currentUser.kelas,
        scoreR: calc.scores.R,
        scoreI: calc.scores.I,
        scoreA: calc.scores.A,
        scoreS: calc.scores.S,
        scoreE: calc.scores.E,
        scoreC: calc.scores.C,
        dominantCode: calc.dominantCode,
        dominantCategory: calc.dominantCategory.name,
        createdAtIso: nowIso,
      };

      if (mode === 'firebase') {
        try {
          await setDoc(doc(db, 'riasec_results', id), {
            studentUid: currentUser.uid,
            studentName: currentUser.displayName,
            studentClass: currentUser.kelas,
            scoreR: calc.scores.R,
            scoreI: calc.scores.I,
            scoreA: calc.scores.A,
            scoreS: calc.scores.S,
            scoreE: calc.scores.E,
            scoreC: calc.scores.C,
            dominantCode: calc.dominantCode,
            dominantCategory: calc.dominantCategory.name,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `riasec_results/${id}`);
        }
      } else {
        setSandboxDb((prev) => ({
          ...prev,
          riasecResults: [record, ...prev.riasecResults],
        }));
      }

      return record;
    },
    [currentUser, mode],
  );

  const createCounselingRequest = useCallback(
    async (input: {
      counselorId: string;
      requestedDate: string;
      requestedTime: string;
      topic: string;
      reason: string;
    }) => {
      if (!currentUser) return;
      const counselor = counselors.find((c) => c.id === input.counselorId);
      if (!counselor) throw new Error('Guru BK tidak ditemukan.');
      const id = makeSafeId('bimb');
      const nowIso = new Date().toISOString();

      if (mode === 'firebase') {
        try {
          await setDoc(doc(db, 'counseling_requests', id), {
            studentUid: currentUser.uid,
            studentName: currentUser.displayName,
            studentClass: currentUser.kelas,
            counselorId: counselor.id,
            counselorName: counselor.name,
            requestedDate: input.requestedDate,
            requestedTime: input.requestedTime,
            topic: input.topic,
            reason: input.reason.trim(),
            status: 'menunggu',
            counselorNote: '',
            proposedDate: '',
            proposedTime: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `counseling_requests/${id}`);
        }
      } else {
        const newReq: CounselingRequest = {
          id,
          studentUid: currentUser.uid,
          studentName: currentUser.displayName,
          studentClass: currentUser.kelas,
          counselorId: counselor.id,
          counselorName: counselor.name,
          requestedDate: input.requestedDate,
          requestedTime: input.requestedTime,
          topic: input.topic,
          reason: input.reason.trim(),
          status: 'menunggu',
          counselorNote: '',
          proposedDate: '',
          proposedTime: '',
          createdAtIso: nowIso,
          updatedAtIso: nowIso,
        };
        setSandboxDb((prev) => ({
          ...prev,
          counselingRequests: [newReq, ...prev.counselingRequests],
        }));
      }
    },
    [counselors, currentUser, mode],
  );

  const respondCounselingRequest = useCallback(
    async (
      req: CounselingRequest,
      action: 'disetujui' | 'ditolak' | 'diusulkan',
      note: string,
      proposedDate?: string,
      proposedTime?: string,
    ) => {
      if (!currentUser || currentUser.role !== 'guru_bk') {
        throw new Error('Hanya Guru BK yang berwenang memproses jadwal bimbingan.');
      }

      const notifId = makeSafeId('notif');
      const notifTitle =
        action === 'disetujui'
          ? 'Jadwal Bimbingan Disetujui'
          : action === 'ditolak'
            ? 'Jadwal Bimbingan Ditolak'
            : 'Usulan Jadwal Baru dari Guru BK';
      const notifMsg =
        action === 'disetujui'
          ? `Permintaan bimbingan (${req.topic}) pada ${req.requestedDate} pukul ${req.requestedTime} telah disetujui.`
          : action === 'ditolak'
            ? `Permintaan bimbingan (${req.topic}) ditolak: ${note}`
            : `Guru BK mengusulkan jadwal baru: ${proposedDate} pukul ${proposedTime}. Catatan: ${note}`;

      if (mode === 'firebase') {
        try {
          await updateDoc(doc(db, 'counseling_requests', req.id), {
            status: action,
            counselorNote: note.trim(),
            proposedDate: action === 'diusulkan' ? (proposedDate || '') : '',
            proposedTime: action === 'diusulkan' ? (proposedTime || '') : '',
            updatedAt: serverTimestamp(),
          });
          await setDoc(doc(db, 'notifications', notifId), {
            recipientUid: req.studentUid,
            title: notifTitle,
            message: notifMsg,
            type: 'bimbingan',
            relatedId: req.id,
            isRead: false,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `counseling_requests/${req.id}`);
        }
      } else {
        const nowIso = new Date().toISOString();
        setSandboxDb((prev) => ({
          ...prev,
          counselingRequests: prev.counselingRequests.map((item) =>
            item.id === req.id
              ? {
                  ...item,
                  status: action,
                  counselorNote: note.trim(),
                  proposedDate: action === 'diusulkan' ? (proposedDate || '') : '',
                  proposedTime: action === 'diusulkan' ? (proposedTime || '') : '',
                  updatedAtIso: nowIso,
                }
              : item,
          ),
          notifications: [
            {
              id: notifId,
              recipientUid: req.studentUid,
              title: notifTitle,
              message: notifMsg,
              type: 'bimbingan',
              relatedId: req.id,
              isRead: false,
              createdAtIso: nowIso,
            },
            ...prev.notifications,
          ],
        }));
      }
    },
    [currentUser, mode],
  );

  const studentReplyProposal = useCallback(
    async (req: CounselingRequest, accept: boolean) => {
      if (!currentUser || currentUser.uid !== req.studentUid) return;
      const nextStatus = accept ? 'disetujui' : 'ditolak';
      const nextDate = accept && req.proposedDate ? req.proposedDate : req.requestedDate;
      const nextTime = accept && req.proposedTime ? req.proposedTime : req.requestedTime;

      if (mode === 'firebase') {
        try {
          await updateDoc(doc(db, 'counseling_requests', req.id), {
            status: nextStatus,
            requestedDate: nextDate,
            requestedTime: nextTime,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `counseling_requests/${req.id}`);
        }
      } else {
        const nowIso = new Date().toISOString();
        setSandboxDb((prev) => ({
          ...prev,
          counselingRequests: prev.counselingRequests.map((item) =>
            item.id === req.id
              ? {
                  ...item,
                  status: nextStatus,
                  requestedDate: nextDate,
                  requestedTime: nextTime,
                  updatedAtIso: nowIso,
                }
              : item,
          ),
        }));
      }
    },
    [currentUser, mode],
  );

  const createSickNotice = useCallback(
    async (input: {
      studentName: string;
      studentClass: string;
      absenceDate: string;
      reason: string;
      submittedByParent: boolean;
      parentName: string;
    }) => {
      if (!currentUser) return;
      const id = makeSafeId('sakit');
      const nowIso = new Date().toISOString();

      if (mode === 'firebase') {
        try {
          await setDoc(doc(db, 'sick_notices', id), {
            studentUid: currentUser.uid,
            studentName: input.studentName.trim(),
            studentClass: input.studentClass.trim(),
            absenceDate: input.absenceDate,
            reason: input.reason.trim(),
            submittedByParent: input.submittedByParent,
            parentName: input.submittedByParent ? input.parentName.trim() : '',
            status: 'menunggu',
            counselorNote: '',
            confirmedByName: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `sick_notices/${id}`);
        }
      } else {
        const notice: SickNotice = {
          id,
          studentUid: currentUser.uid,
          studentName: input.studentName.trim(),
          studentClass: input.studentClass.trim(),
          absenceDate: input.absenceDate,
          reason: input.reason.trim(),
          submittedByParent: input.submittedByParent,
          parentName: input.submittedByParent ? input.parentName.trim() : '',
          status: 'menunggu',
          counselorNote: '',
          confirmedByName: '',
          createdAtIso: nowIso,
          updatedAtIso: nowIso,
        };
        setSandboxDb((prev) => ({
          ...prev,
          sickNotices: [notice, ...prev.sickNotices],
        }));
      }
    },
    [currentUser, mode],
  );

  const confirmSickNotice = useCallback(
    async (notice: SickNotice, counselorNote: string) => {
      if (!currentUser || currentUser.role !== 'guru_bk') return;
      const notifId = makeSafeId('notif');
      const noteText =
        counselorNote.trim() || 'Pemberitahuan sakit telah diterima oleh Guru BK. Semoga lekas pulih.';

      if (mode === 'firebase') {
        try {
          await updateDoc(doc(db, 'sick_notices', notice.id), {
            status: 'diterima',
            counselorNote: noteText,
            confirmedByName: currentUser.displayName,
            updatedAt: serverTimestamp(),
          });
          await setDoc(doc(db, 'notifications', notifId), {
            recipientUid: notice.studentUid,
            title: 'Pemberitahuan Sakit Diterima',
            message: `${notice.studentName} (${notice.absenceDate}): ${noteText}`,
            type: 'sakit',
            relatedId: notice.id,
            isRead: false,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `sick_notices/${notice.id}`);
        }
      } else {
        const nowIso = new Date().toISOString();
        setSandboxDb((prev) => ({
          ...prev,
          sickNotices: prev.sickNotices.map((item) =>
            item.id === notice.id
              ? {
                  ...item,
                  status: 'diterima',
                  counselorNote: noteText,
                  confirmedByName: currentUser.displayName,
                  updatedAtIso: nowIso,
                }
              : item,
          ),
          notifications: [
            {
              id: notifId,
              recipientUid: notice.studentUid,
              title: 'Pemberitahuan Sakit Diterima',
              message: `${notice.studentName} (${notice.absenceDate}): ${noteText}`,
              type: 'sakit',
              relatedId: notice.id,
              isRead: false,
              createdAtIso: nowIso,
            },
            ...prev.notifications,
          ],
        }));
      }
    },
    [currentUser, mode],
  );

  const publishAnnouncement = useCallback(
    async (title: string, category: string, content: string) => {
      if (!currentUser || currentUser.role !== 'guru_bk') return;
      const id = makeSafeId('pengumuman');
      const nowIso = new Date().toISOString();
      if (mode === 'firebase') {
        try {
          await setDoc(doc(db, 'announcements', id), {
            title: title.trim(),
            category: category.trim() || 'Informasi BK',
            content: content.trim(),
            authorUid: currentUser.uid,
            authorName: currentUser.displayName,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `announcements/${id}`);
        }
      } else {
        setSandboxDb((prev) => ({
          ...prev,
          announcements: [
            {
              id,
              title: title.trim(),
              category: category.trim() || 'Informasi BK',
              content: content.trim(),
              authorUid: currentUser.uid,
              authorName: currentUser.displayName,
              createdAtIso: nowIso,
            },
            ...prev.announcements,
          ],
        }));
      }
    },
    [currentUser, mode],
  );

  const deleteAnnouncement = useCallback(
    async (id: string) => {
      if (!currentUser || currentUser.role !== 'guru_bk') return;
      if (mode === 'firebase') {
        try {
          await deleteDoc(doc(db, 'announcements', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `announcements/${id}`);
        }
      } else {
        setSandboxDb((prev) => ({
          ...prev,
          announcements: prev.announcements.filter((a) => a.id !== id),
        }));
      }
    },
    [currentUser, mode],
  );

  const markNotificationRead = useCallback(
    async (notifId: string) => {
      if (!currentUser) return;
      if (mode === 'firebase') {
        try {
          await updateDoc(doc(db, 'notifications', notifId), {
            isRead: true,
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `notifications/${notifId}`);
        }
      } else {
        setSandboxDb((prev) => ({
          ...prev,
          notifications: prev.notifications.map((n) =>
            n.id === notifId ? { ...n, isRead: true } : n,
          ),
        }));
      }
    },
    [currentUser, mode],
  );

  return {
    mode,
    authReady,
    isOnline,
    authBusy,
    authError,
    currentUser,
    school,
    counselors,
    slots,
    riasecResults,
    counselingRequests,
    sickNotices,
    announcements,
    notifications,
    loginWithGoogle,
    enterSandbox,
    logout,
    updateProfile,
    saveSchool,
    addCounselor,
    deleteCounselor,
    addSlot,
    toggleSlotAvailability,
    deleteSlot,
    saveRiasecResult,
    createCounselingRequest,
    respondCounselingRequest,
    studentReplyProposal,
    createSickNotice,
    confirmSickNotice,
    publishAnnouncement,
    deleteAnnouncement,
    markNotificationRead,
  };
}
