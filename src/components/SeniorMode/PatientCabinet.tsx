import React from 'react';
import { 
  Pill, 
  Clock, 
  Volume2, 
  Calendar, 
  AlertTriangle, 
  ShieldCheck, 
  PhoneCall, 
  Heart,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { AccessibilitySettings, MedicationScanResult, Patient, Prescription } from '../../types';
import { voiceAssistant } from '../../utils/speech';

interface PatientCabinetProps {
  activePatient: Patient;
  a11y: AccessibilitySettings;
  onSelectScan: (scan: MedicationScanResult) => void;
}

export const PatientCabinet: React.FC<PatientCabinetProps> = ({
  activePatient,
  a11y,
  onSelectScan,
}) => {
  const readDailyRoutine = () => {
    if (activePatient.activePrescriptions.length === 0) {
      voiceAssistant.speak('You do not have any active prescriptions recorded.', {
        rate: a11y.speechRate,
      });
      return;
    }

    const script = `Here is your daily medicine routine, ${activePatient.name}. ` +
      activePatient.activePrescriptions
        .map((rx, idx) => `Medicine number ${idx + 1}: ${rx.name} ${rx.strength}. ${rx.frequency}. Instructions: ${rx.instructions}.`)
        .join(' ') +
      ' Remember to take each dose with plenty of plain water.';

    voiceAssistant.speak(script, { rate: a11y.speechRate });
  };

  return (
    <div className="space-y-8 my-8">
      {/* Daily Routine Summary Card */}
      <div
        className={`rounded-3xl border-2 p-6 sm:p-8 ${
          a11y.highContrast
            ? 'bg-slate-900 border-amber-400 text-amber-200'
            : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-teal-700 dark:text-amber-400 font-extrabold text-xs uppercase tracking-wider">
              <Pill className="w-4 h-4" />
              <span>Official Doctor Prescriptions</span>
            </div>
            <h2
              className={`font-black tracking-tight mt-1 ${
                a11y.fontSize === 'jumbo' ? 'text-3xl' : 'text-2xl'
              } ${a11y.highContrast ? 'text-white' : 'text-slate-900'}`}
            >
              {activePatient.name}&apos;s Daily Medicine Cabinet
            </h2>
          </div>

          <button
            onClick={readDailyRoutine}
            className="px-6 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-base flex items-center justify-center gap-2.5 shadow-sm active:scale-95 shrink-0"
          >
            <Volume2 className="w-5 h-5" />
            <span>Read My Daily Routine Out Loud</span>
          </button>
        </div>

        {/* Prescription Cards List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {activePatient.activePrescriptions.map((rx) => (
            <div
              key={rx.id}
              className={`p-5 rounded-2xl border-2 flex flex-col justify-between ${
                a11y.highContrast
                  ? 'bg-slate-800 border-slate-700 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-extrabold text-xl">{rx.name}</h3>
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-teal-100 text-teal-800 dark:bg-amber-400/20 dark:text-amber-300">
                    {rx.strength}
                  </span>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-0.5">
                  {rx.form}
                </div>

                <div className="mt-4 p-3 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-teal-700 dark:text-amber-400 mb-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>When to Take:</span>
                  </div>
                  <p className="text-sm font-bold">{rx.frequency}</p>
                </div>

                <p className="mt-3 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
                  {rx.instructions}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs text-slate-400 font-medium">
                <span>{rx.refillsRemaining} refills remaining</span>
                <button
                  onClick={() =>
                    voiceAssistant.speak(`${rx.name} ${rx.strength}. ${rx.frequency}. ${rx.instructions}`, {
                      rate: a11y.speechRate,
                    })
                  }
                  className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-teal-700 dark:text-amber-400"
                  title="Read aloud"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Emergency & Caregiver Hotline Banner */}
      <div
        className={`rounded-3xl border-2 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 ${
          a11y.highContrast
            ? 'bg-amber-400 text-slate-950 border-white font-bold'
            : 'bg-emerald-50 border-emerald-300 text-emerald-950'
        }`}
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/80 dark:bg-slate-900/40 flex items-center justify-center shrink-0">
            <Heart className="w-7 h-7 text-red-500 fill-red-500" />
          </div>
          <div>
            <div className="font-extrabold text-lg">Family Caregiver &amp; Doctor Contacts</div>
            <p className="text-sm font-medium opacity-90">
              Primary Caregiver: {activePatient.emergencyContact.name} ({activePatient.emergencyContact.phone}) • Clinic: {activePatient.primaryDoctor.clinic} ({activePatient.primaryDoctor.phone})
            </p>
          </div>
        </div>
      </div>

      {/* Recent Scan History */}
      {activePatient.scanHistory.length > 0 && (
        <div
          className={`rounded-3xl border-2 p-6 sm:p-8 ${
            a11y.highContrast
              ? 'bg-slate-900 border-amber-400 text-amber-200'
              : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <h3
            className={`font-black tracking-tight mb-4 ${
              a11y.fontSize === 'jumbo' ? 'text-2xl' : 'text-xl'
            } ${a11y.highContrast ? 'text-white' : 'text-slate-900'}`}
          >
            Past Scanned Medications
          </h3>

          <div className="space-y-3">
            {activePatient.scanHistory.map((scan) => {
              const isConflict = scan.conflictCheck.hasConflict;
              return (
                <div
                  key={scan.id}
                  onClick={() => onSelectScan(scan)}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all hover:scale-[1.01] flex items-center justify-between gap-4 ${
                    isConflict
                      ? a11y.highContrast
                        ? 'border-red-400 bg-red-950/40'
                        : 'border-red-300 bg-red-50/50 hover:bg-red-50'
                      : a11y.highContrast
                      ? 'border-slate-700 bg-slate-800'
                      : 'border-slate-200 bg-slate-50 hover:bg-teal-50/40'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shrink-0 ${
                        isConflict
                          ? 'bg-red-600 text-white'
                          : 'bg-teal-600 text-white'
                      }`}
                    >
                      {isConflict ? <AlertTriangle className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                    </div>

                    <div>
                      <div className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                        <span>{scan.brandName}</span>
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-sm bg-slate-200 dark:bg-slate-700">
                          {scan.strength}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                        {scan.purpose}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-slate-400 font-mono hidden sm:inline">
                      {new Date(scan.scannedAt).toLocaleDateString()}
                    </span>
                    <ChevronRight className="w-5 h-5 text-slate-400" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
