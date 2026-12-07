import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Compass } from 'lucide-react';
import {
  calculateRiasecResult,
  RIASEC_QUESTIONS,
  type RiasecCalculationResult,
} from '../domain/riasec';

interface RiasecQuizViewProps {
  onComplete: (result: RiasecCalculationResult) => Promise<void>;
  onCancel: () => void;
}

export const RiasecQuizView: React.FC<RiasecQuizViewProps> = ({ onComplete, onCancel }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const total = RIASEC_QUESTIONS.length;
  const question = RIASEC_QUESTIONS[currentIndex];
  const selectedOptionId = answers[question.id] ?? '';
  const progressPercent = Math.round(((currentIndex + 1) / total) * 100);

  const handleSelectOption = (optionId: string) => {
    setErrorMsg(null);
    setAnswers((prev) => ({
      ...prev,
      [question.id]: optionId,
    }));
  };

  const handleBack = () => {
    setErrorMsg(null);
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    } else {
      onCancel();
    }
  };

  const handleNext = async () => {
    if (!selectedOptionId) {
      setErrorMsg('Pilih salah satu jawaban yang paling sesuai sebelum melanjutkan.');
      return;
    }
    setErrorMsg(null);

    if (currentIndex < total - 1) {
      setCurrentIndex((prev) => prev + 1);
      return;
    }

    setSubmitting(true);
    try {
      const result = calculateRiasecResult(answers);
      await onComplete(result);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menghitung hasil tes minat.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        {/* Header & Indikator Progres */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-slate-900">
                Tes Eksplorasi Minat RIASEC
              </h1>
              <p className="text-xs text-slate-500">
                Topik: {question.context}
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-sm font-bold text-blue-700 tabular-nums">
              Pertanyaan {currentIndex + 1} dari {total}
            </p>
            <p className="text-xs text-slate-500 tabular-nums">{progressPercent}% selesai</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div
          className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={currentIndex + 1}
          aria-valuemin={1}
          aria-valuemax={total}
          aria-label={`Progres tes minat: pertanyaan ${currentIndex + 1} dari ${total}`}
        >
          <div
            className="h-full rounded-full transition-all duration-200"
            style={{
              width: `${progressPercent}%`,
              background: 'linear-gradient(90deg, #1d4ed8 0%, #7c3aed 100%)',
            }}
          />
        </div>

        {/* Satu Pertanyaan Dalam Satu Halaman */}
        <div className="pt-2 space-y-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug text-balance">
            {question.prompt}
          </h2>

          <div className="space-y-3" role="radiogroup" aria-label={question.prompt}>
            {question.options.map((option, idx) => {
              const isSelected = selectedOptionId === option.id;
              const letter = ['A', 'B', 'C', 'D'][idx];
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectOption(option.id)}
                  className={`w-full min-h-[56px] text-left p-4 rounded-xl border transition-colors flex items-start gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/70 text-slate-900'
                      : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                      isSelected
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="text-sm sm:text-base font-medium leading-relaxed flex-1">
                    {option.label}
                  </span>
                  {isSelected && (
                    <CheckCircle2 className="w-5 h-5 text-violet-700 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <p
            role="alert"
            className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3"
          >
            {errorMsg}
          </p>
        )}

        {/* Tombol Kembali dan Selanjutnya */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            {currentIndex === 0 ? 'Batal' : 'Kembali'}
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={submitting}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            {submitting
              ? 'Menghitung Hasil...'
              : currentIndex === total - 1
                ? 'Selesai & Lihat Hasil'
                : 'Selanjutnya'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
