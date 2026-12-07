import React from 'react';
import {
  BookOpen,
  Briefcase,
  CalendarClock,
  Info,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  RIASEC_DISCLAIMER,
  RIASEC_PROFILES,
  type RiasecCode,
} from '../domain/riasec';
import { scoresFromSavedResult, type SavedRiasecResult } from '../types/models';
import { RiasecRadarChart } from './RiasecRadarChart';

interface RiasecResultViewProps {
  result: SavedRiasecResult;
  onRetake: () => void;
  onBookCounseling: () => void;
}

export const RiasecResultView: React.FC<RiasecResultViewProps> = ({
  result,
  onRetake,
  onBookCounseling,
}) => {
  const scores = scoresFromSavedResult(result);
  const rankedCodes = (Object.keys(scores) as RiasecCode[]).sort(
    (a, b) => scores[b] - scores[a],
  );
  const dominant = RIASEC_PROFILES[rankedCodes[0]];
  const secondary = RIASEC_PROFILES[rankedCodes[1]];

  return (
    <div className="space-y-6">
      {/* Header Ringkasan Kategori Minat Tertinggi */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-violet-700">Hasil Eksplorasi Minat</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {new Date(result.createdAtIso).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-blue-700">Kode {result.dominantCode}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
              Kategori Dominan: {dominant.name} ({dominant.indonesianLabel})
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">{dominant.shortDesc}</p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={onRetake}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Ulangi Tes
            </button>
            <button
              type="button"
              onClick={onBookCounseling}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
            >
              <CalendarClock className="w-4 h-4" />
              Konsultasikan ke Guru BK
            </button>
          </div>
        </div>

        {/* Diagram Hasil Keenam Kategori */}
        <div className="pt-4 border-t border-slate-100">
          <h2 className="font-display text-base font-bold text-slate-900 mb-4">
            Diagram Profil Keenam Kategori RIASEC
          </h2>
          <RiasecRadarChart scores={scores} />
        </div>
      </section>

      {/* Karakteristik Dominan & Sekunder */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-blue-700" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Karakteristik {dominant.name} (Utama)
            </h2>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {dominant.characteristics.map((c, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-bold text-blue-700 mt-0.5">0{idx + 1}.</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Contoh Kegiatan yang Sesuai</h3>
            <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-5">
              {dominant.activities.map((act, idx) => (
                <li key={idx}>{act}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-violet-700" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Potensi Pendukung: {secondary.name} ({secondary.indonesianLabel})
            </h2>
          </div>
          <p className="text-sm text-slate-600">{secondary.shortDesc}</p>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {secondary.characteristics.map((c, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-bold text-violet-700 mt-0.5">0{idx + 1}.</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Kegiatan Pendukung</h3>
            <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-5">
              {secondary.activities.map((act, idx) => (
                <li key={idx}>{act}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Rekomendasi Pendidikan, Karier & Pengembangan Minat */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-blue-700">
            <BookOpen className="w-5 h-5" />
            <h2 className="font-display text-base font-bold text-slate-900">
              Rekomendasi Bidang Pendidikan
            </h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            {dominant.educationRecommendations.map((edu, idx) => (
              <li key={idx}>{edu}</li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-violet-700">
            <Briefcase className="w-5 h-5" />
            <h2 className="font-display text-base font-bold text-slate-900">
              Rekomendasi Bidang Karier
            </h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            {dominant.careerRecommendations.map((career, idx) => (
              <li key={idx}>{career}</li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-blue-700">
            <Lightbulb className="w-5 h-5" />
            <h2 className="font-display text-base font-bold text-slate-900">
              Saran Pengembangan Minat
            </h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            {dominant.developmentTips.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Catatan Penafian Wajib */}
      <section
        aria-label="Catatan hasil tes"
        className="bg-violet-50/70 border border-violet-200 rounded-2xl p-5 flex items-start gap-3"
      >
        <Info className="w-5 h-5 text-violet-700 shrink-0 mt-0.5" />
        <p className="text-sm text-slate-700 leading-relaxed">{RIASEC_DISCLAIMER}</p>
      </section>
    </div>
  );
};
