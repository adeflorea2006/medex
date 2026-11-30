import React, { useState, useEffect } from 'react';
import { 
  Volume2, 
  VolumeX, 
  Pause, 
  Play, 
  AlertOctagon, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  ShieldAlert, 
  UtensilsCrossed, 
  Pill, 
  Printer, 
  BookmarkCheck, 
  HelpCircle,
  Share2,
  FileText
} from 'lucide-react';
import { AccessibilitySettings, MedicationScanResult, Patient } from '../../types';
import { voiceAssistant } from '../../utils/speech';

interface MedicationResultCardProps {
  result: MedicationScanResult;
  activePatient: Patient;
  a11y: AccessibilitySettings;
  onOpenQA: () => void;
  onSaveToCabinet?: () => void;
}

export const MedicationResultCard: React.FC<MedicationResultCardProps> = ({
  result,
  activePatient,
  a11y,
  onOpenQA,
  onSaveToCabinet,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    const unsubscribe = voiceAssistant.subscribe((speaking, paused) => {
      setIsSpeaking(speaking);
      setIsPaused(paused);
    });
    return () => {
      unsubscribe();
      voiceAssistant.stop();
    };
  }, []);

  const handleListenOutLoud = () => {
    if (isSpeaking) {
      if (isPaused) {
        voiceAssistant.resume();
      } else {
        voiceAssistant.pause();
      }
      return;
    }

    // Build plain voice script
    const speechScript = `
      Here is your summary for ${result.brandName}, ${result.strength}.
      What it does: ${result.purpose}.
      How to take it: ${result.dosageAndTiming}.
      ${
        result.conflictCheck.hasConflict
          ? `Attention! Safety Conflict: ${result.conflictCheck.conflictTitle}. ${result.conflictCheck.conflictExplanation}. ${result.conflictCheck.doctorActionRequired}.`
          : 'Safety check: No conflicts found with your active prescriptions.'
      }
      Important precautions: ${result.criticalWarnings.slice(0, 2).join('. ')}.
      Things to avoid: ${result.dietaryRestrictions.join(', ')}.
    `;

    voiceAssistant.speak(speechScript, {
      rate: a11y.speechRate,
    });
  };

  const handleStopSpeech = () => {
    voiceAssistant.stop();
  };

  const handleSave = () => {
    onSaveToCabinet?.();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  const isConflict = result.conflictCheck.hasConflict;
  const isSevere = result.conflictCheck.severity === 'severe';

  return (
    <div
      className={`rounded-3xl border-3 transition-all p-6 sm:p-9 my-6 ${
        isConflict
          ? a11y.highContrast
            ? 'bg-slate-950 border-red-500 text-white'
            : 'bg-white border-red-400 shadow-xl'
          : a11y.highContrast
          ? 'bg-slate-900 border-amber-400 text-amber-200'
          : 'bg-white border-teal-500/40 shadow-xl'
      }`}
    >
      {/* TOP BAR: Brand name & Audio readout hero */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`text-xs uppercase font-extrabold tracking-wider px-3 py-1 rounded-full ${
                a11y.highContrast
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-teal-100 text-teal-800 font-bold'
              }`}
            >
              Medication Explained in Plain English
            </span>
            <span className="text-xs text-slate-400 font-medium">
              Scanned: {new Date(result.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          <h1
            className={`font-black mt-2 tracking-tight ${
              a11y.fontSize === 'jumbo'
                ? 'text-4xl sm:text-5xl'
                : a11y.fontSize === 'xl'
                ? 'text-3xl sm:text-4xl'
                : 'text-2xl sm:text-3xl'
            } ${a11y.highContrast ? 'text-white' : 'text-slate-900'}`}
          >
            {result.brandName}{' '}
            <span className="font-bold opacity-80">{result.strength}</span>
          </h1>

          <p
            className={`mt-1 font-semibold text-slate-500 dark:text-slate-400 ${
              a11y.fontSize === 'jumbo' ? 'text-xl' : 'text-base sm:text-lg'
            }`}
          >
            Form: <span className="font-bold text-slate-800 dark:text-amber-300">{result.form}</span> • Patient:{' '}
            <span className="font-bold text-slate-800 dark:text-amber-300">{activePatient.name}</span>
          </p>
        </div>

        {/* PRIMARY "LISTEN OUT LOUD" ACCESSIBILITY BUTTON */}
        <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
          <button
            onClick={handleListenOutLoud}
            className={`w-full sm:w-auto px-6 py-4 rounded-2xl font-black flex items-center justify-center gap-3 text-lg sm:text-xl shadow-lg transition-all active:scale-95 ${
              isSpeaking && !isPaused
                ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 ring-4 ring-amber-300 animate-pulse'
                : a11y.highContrast
                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                : 'bg-teal-600 hover:bg-teal-700 text-white'
            }`}
            title="Read complete explanation out loud with voice"
          >
            {isSpeaking && !isPaused ? (
              <>
                <Pause className="w-7 h-7 shrink-0" />
                <span>Pause Voice</span>
              </>
            ) : isSpeaking && isPaused ? (
              <>
                <Play className="w-7 h-7 shrink-0" />
                <span>Resume Voice</span>
              </>
            ) : (
              <>
                <Volume2 className="w-7 h-7 shrink-0" />
                <span>Listen Out Loud</span>
              </>
            )}
          </button>

          {isSpeaking && (
            <button
              onClick={handleStopSpeech}
              className="p-3.5 rounded-xl border-2 border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 text-slate-700 dark:text-white"
              title="Stop Voice"
            >
              <VolumeX className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>

      {/* CONFLICT CHECK HERO ALERT BANNER */}
      {isConflict ? (
        <div
          className={`my-6 p-6 rounded-2xl border-3 flex flex-col md:flex-row items-start gap-4 ${
            isSevere
              ? a11y.highContrast
                ? 'bg-red-950/90 border-red-400 text-red-200'
                : 'bg-red-50 border-red-500 text-red-950'
              : a11y.highContrast
              ? 'bg-amber-950/90 border-amber-400 text-amber-200'
              : 'bg-amber-50 border-amber-500 text-amber-950'
          }`}
        >
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
              isSevere
                ? 'bg-red-600 text-white'
                : 'bg-amber-600 text-white'
            }`}
          >
            <ShieldAlert className="w-9 h-9" />
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-black px-2.5 py-0.5 rounded-sm bg-red-600 text-white">
                {result.conflictCheck.severity.toUpperCase()} SAFETY ALERT
              </span>
              <span className="font-extrabold text-xs">Cross-checked against Doctor Chart</span>
            </div>

            <h3
              className={`font-black mt-2 tracking-tight ${
                a11y.fontSize === 'jumbo' ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
              }`}
            >
              {result.conflictCheck.conflictTitle}
            </h3>

            <p
              className={`mt-2 font-bold leading-relaxed ${
                a11y.fontSize === 'jumbo' ? 'text-xl' : 'text-base sm:text-lg'
              }`}
            >
              {result.conflictCheck.conflictExplanation}
            </p>

            <div
              className={`mt-4 p-3.5 rounded-xl border-2 font-black flex items-center gap-3 ${
                a11y.highContrast
                  ? 'bg-black/60 border-red-400 text-red-300'
                  : 'bg-white border-red-400 text-red-900'
              }`}
            >
              <AlertOctagon className="w-6 h-6 shrink-0 text-red-600" />
              <span>{result.conflictCheck.doctorActionRequired}</span>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`my-6 p-4 sm:p-5 rounded-2xl border-2 flex items-center gap-4 ${
            a11y.highContrast
              ? 'bg-emerald-950/50 border-emerald-400 text-emerald-300'
              : 'bg-emerald-50 border-emerald-400 text-emerald-900'
          }`}
        >
          <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div>
            <div className="font-extrabold text-base sm:text-lg">
              Safety Check: No Conflicts with Active Prescriptions
            </div>
            <p className="text-sm font-medium opacity-90">
              Safe to take alongside {activePatient.name}&apos;s current active medications (
              {activePatient.activePrescriptions.map((p) => p.name).join(', ')}).
            </p>
          </div>
        </div>
      )}

      {/* CORE 4TH-GRADE MEDICAL EXPLANATION CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
        {/* Purpose Card */}
        <div
          className={`p-6 rounded-2xl border-2 flex flex-col justify-between ${
            a11y.highContrast
              ? 'bg-slate-800 border-amber-400/80'
              : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div>
            <div className="flex items-center gap-2.5 text-teal-700 dark:text-amber-300 font-extrabold text-sm uppercase tracking-wider mb-2">
              <Pill className="w-5 h-5" />
              <span>What This Medicine Does</span>
            </div>
            <p
              className={`font-black leading-relaxed ${
                a11y.fontSize === 'jumbo'
                  ? 'text-2xl sm:text-3xl'
                  : a11y.fontSize === 'xl'
                  ? 'text-xl sm:text-2xl'
                  : 'text-lg sm:text-xl'
              } ${a11y.highContrast ? 'text-white' : 'text-slate-900'}`}
            >
              &ldquo;{result.purpose}&rdquo;
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Written in 4th-grade simple English for peace of mind.
          </div>
        </div>

        {/* Dosage and Timing Card */}
        <div
          className={`p-6 rounded-2xl border-2 flex flex-col justify-between ${
            a11y.highContrast
              ? 'bg-slate-800 border-amber-400/80'
              : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div>
            <div className="flex items-center gap-2.5 text-teal-700 dark:text-amber-300 font-extrabold text-sm uppercase tracking-wider mb-2">
              <Clock className="w-5 h-5" />
              <span>How &amp; When to Take It</span>
            </div>
            <p
              className={`font-black leading-relaxed ${
                a11y.fontSize === 'jumbo'
                  ? 'text-2xl sm:text-3xl'
                  : a11y.fontSize === 'xl'
                  ? 'text-xl sm:text-2xl'
                  : 'text-lg sm:text-xl'
              } ${a11y.highContrast ? 'text-white' : 'text-slate-900'}`}
            >
              {result.dosageAndTiming}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Always swallow with a tall glass of plain water.
          </div>
        </div>
      </div>

      {/* WARNINGS & DIETARY RESTRICTIONS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
        {/* Critical Warnings */}
        <div
          className={`p-6 rounded-2xl border-2 ${
            a11y.highContrast
              ? 'bg-slate-800/80 border-slate-700'
              : 'bg-amber-50/50 border-amber-200'
          }`}
        >
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-extrabold text-sm uppercase tracking-wider mb-3">
            <AlertTriangle className="w-5 h-5" />
            <span>Important Safety Warnings</span>
          </div>
          <ul className="space-y-3">
            {result.criticalWarnings.map((warning, idx) => (
              <li
                key={idx}
                className={`flex items-start gap-3 font-bold ${
                  a11y.fontSize === 'jumbo' ? 'text-xl' : 'text-base sm:text-lg'
                } ${a11y.highContrast ? 'text-amber-200' : 'text-slate-800'}`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Dietary & Drug Restrictions */}
        <div
          className={`p-6 rounded-2xl border-2 ${
            a11y.highContrast
              ? 'bg-slate-800/80 border-slate-700'
              : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center gap-2 text-slate-700 dark:text-amber-400 font-extrabold text-sm uppercase tracking-wider mb-3">
            <UtensilsCrossed className="w-5 h-5" />
            <span>Foods, Drinks &amp; Habits to Avoid</span>
          </div>
          <ul className="space-y-3">
            {result.dietaryRestrictions.map((item, idx) => (
              <li
                key={idx}
                className={`flex items-start gap-3 font-bold ${
                  a11y.fontSize === 'jumbo' ? 'text-xl' : 'text-base sm:text-lg'
                } ${a11y.highContrast ? 'text-slate-200' : 'text-slate-800'}`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-red-400 mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ACTION FOOTER */}
      <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={onOpenQA}
          className="px-6 py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-base sm:text-lg flex items-center gap-2.5 shadow-sm active:scale-95"
        >
          <HelpCircle className="w-5 h-5" />
          <span>Ask a Question About {result.brandName}</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            className={`px-4 py-3 rounded-xl border-2 font-bold text-sm sm:text-base flex items-center gap-2 transition-colors ${
              savedSuccess
                ? 'bg-emerald-600 text-white border-emerald-600'
                : a11y.highContrast
                ? 'border-amber-400 text-amber-300 hover:bg-amber-400/20'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <BookmarkCheck className="w-5 h-5" />
            <span>{savedSuccess ? 'Saved to History!' : 'Save to History'}</span>
          </button>

          <button
            onClick={handlePrint}
            className={`px-4 py-3 rounded-xl border-2 font-bold text-sm sm:text-base flex items-center gap-2 transition-colors ${
              a11y.highContrast
                ? 'border-amber-400 text-amber-300 hover:bg-amber-400/20'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
            title="Print Summary for Refrigerator or Family Binder"
          >
            <Printer className="w-5 h-5" />
            <span className="hidden sm:inline">Print Card</span>
          </button>
        </div>
      </div>
    </div>
  );
};
