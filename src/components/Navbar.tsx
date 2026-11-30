import React from 'react';
import { 
  HeartHandshake, 
  Stethoscope, 
  Eye, 
  Volume2, 
  VolumeX, 
  User, 
  ChevronDown,
  Sparkles,
  Type
} from 'lucide-react';
import { AccessibilitySettings, Patient, PortalMode } from '../types';
import { voiceAssistant } from '../utils/speech';

interface NavbarProps {
  portalMode: PortalMode;
  onSelectPortalMode: (mode: PortalMode) => void;
  activePatient: Patient;
  patients: Patient[];
  onSelectPatient: (patientId: string) => void;
  a11y: AccessibilitySettings;
  onUpdateA11y: (newSettings: Partial<AccessibilitySettings>) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  portalMode,
  onSelectPortalMode,
  activePatient,
  patients,
  onSelectPatient,
  a11y,
  onUpdateA11y,
}) => {
  const isSenior = portalMode === 'patient';

  const cycleFontSize = () => {
    if (a11y.fontSize === 'large') onUpdateA11y({ fontSize: 'xl' });
    else if (a11y.fontSize === 'xl') onUpdateA11y({ fontSize: 'jumbo' });
    else onUpdateA11y({ fontSize: 'large' });
  };

  const toggleHighContrast = () => {
    onUpdateA11y({ highContrast: !a11y.highContrast });
  };

  const toggleSpeechRate = () => {
    const newRate = a11y.speechRate === 0.88 ? 1.0 : 0.88;
    onUpdateA11y({ speechRate: newRate });
    voiceAssistant.speak(`Voice speed set to ${newRate < 1 ? 'gentle and slow' : 'normal speed'}.`, {
      rate: newRate,
    });
  };

  return (
    <header
      className={`border-b transition-colors duration-200 sticky top-0 z-40 ${
        a11y.highContrast
          ? 'bg-slate-950 border-amber-400 text-amber-300'
          : 'bg-white border-slate-200 text-slate-900 shadow-xs'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-2xl shadow-sm ${
                a11y.highContrast
                  ? 'bg-amber-400 text-slate-950 border-2 border-white'
                  : 'bg-teal-600 text-white'
              }`}
            >
              <HeartHandshake className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-2xl tracking-tight">MedExplain</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                    a11y.highContrast
                      ? 'bg-amber-400/20 text-amber-300 border border-amber-400'
                      : 'bg-teal-50 text-teal-700 border border-teal-200'
                  }`}
                >
                  HealthTech Safe
                </span>
              </div>
              <p
                className={`text-xs font-medium ${
                  a11y.highContrast ? 'text-amber-200/80' : 'text-slate-500'
                }`}
              >
                Plain-English Medicine Scanner &amp; Clinical Safety
              </p>
            </div>
          </div>

          {/* Central Portal Switcher */}
          <div
            className={`flex items-center p-1.5 rounded-xl border ${
              a11y.highContrast
                ? 'bg-slate-900 border-amber-400'
                : 'bg-slate-100 border-slate-200'
            }`}
          >
            <button
              onClick={() => onSelectPortalMode('patient')}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg font-bold transition-all text-sm sm:text-base ${
                isSenior
                  ? a11y.highContrast
                    ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                    : 'bg-teal-600 text-white shadow-sm'
                  : a11y.highContrast
                  ? 'text-amber-300 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-5 h-5" />
              <span>Patient &amp; Senior Mode</span>
            </button>

            <button
              onClick={() => onSelectPortalMode('doctor')}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg font-bold transition-all text-sm sm:text-base ${
                !isSenior
                  ? a11y.highContrast
                    ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                    : 'bg-blue-700 text-white shadow-sm'
                  : a11y.highContrast
                  ? 'text-amber-300 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Stethoscope className="w-5 h-5" />
              <span>Family Doctor Portal</span>
            </button>
          </div>

          {/* Right: Active Patient Selector & Accessibility Controls */}
          <div className="flex items-center gap-2.5">
            {/* Patient Selector */}
            <div className="relative">
              <label htmlFor="patient-select" className="sr-only">
                Select Active Patient
              </label>
              <div
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-colors ${
                  a11y.highContrast
                    ? 'bg-slate-900 border-amber-400 text-amber-300'
                    : 'bg-slate-50 border-slate-300 text-slate-800'
                }`}
              >
                <div
                  className="w-3.5 h-3.5 rounded-full"
                  style={{ backgroundColor: activePatient.avatarColor }}
                  title="Patient avatar"
                />
                <select
                  id="patient-select"
                  value={activePatient.id}
                  onChange={(e) => onSelectPatient(e.target.value)}
                  className="bg-transparent font-bold text-sm sm:text-base focus:outline-hidden cursor-pointer pr-1"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id} className="text-slate-900 bg-white">
                      {p.name} ({p.age}y)
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 opacity-70 pointer-events-none" />
              </div>
            </div>

            {/* Accessibility Quick Buttons */}
            <div className="flex items-center gap-1.5 pl-2 border-l border-slate-300/40">
              {/* Text Size */}
              <button
                onClick={cycleFontSize}
                title={`Change text size (Current: ${a11y.fontSize})`}
                className={`px-2.5 py-2 rounded-lg font-bold text-xs sm:text-sm flex items-center gap-1 border transition-colors ${
                  a11y.highContrast
                    ? 'border-amber-400 text-amber-300 hover:bg-amber-400/20'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Type className="w-4 h-4" />
                <span className="uppercase font-mono">
                  {a11y.fontSize === 'large' ? 'A' : a11y.fontSize === 'xl' ? 'A+' : 'A++'}
                </span>
              </button>

              {/* High Contrast Toggle */}
              <button
                onClick={toggleHighContrast}
                title="Toggle WCAG 2.1 AAA High Contrast Mode"
                className={`p-2 rounded-lg border font-bold text-xs flex items-center gap-1.5 transition-colors ${
                  a11y.highContrast
                    ? 'bg-amber-400 text-slate-950 border-amber-400 font-extrabold shadow-sm'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Eye className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {a11y.highContrast ? 'AAA On' : 'Contrast'}
                </span>
              </button>

              {/* Speech Voice Speed */}
              <button
                onClick={toggleSpeechRate}
                title={`Speech Rate: ${a11y.speechRate === 0.88 ? 'Slow/Calm' : 'Normal'}`}
                className={`p-2 rounded-lg border text-xs font-bold flex items-center gap-1 transition-colors ${
                  a11y.highContrast
                    ? 'border-amber-400 text-amber-300 hover:bg-amber-400/20'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Volume2 className="w-4 h-4 text-teal-600 dark:text-amber-300" />
                <span className="hidden sm:inline">
                  {a11y.speechRate === 0.88 ? '0.8x' : '1.0x'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
