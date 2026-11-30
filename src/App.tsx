/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Sparkles, 
  Pill, 
  ShieldAlert, 
  HelpCircle, 
  Calendar, 
  PhoneCall, 
  Stethoscope, 
  Volume2, 
  VolumeX, 
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { 
  AccessibilitySettings, 
  ClinicalNote, 
  MedicationScanResult, 
  Patient, 
  PortalMode, 
  Prescription, 
  QAMessage 
} from './types';
import { 
  addClinicalNoteToPatient, 
  addPrescriptionToPatient, 
  addQAMessageToPatient, 
  addScanToPatient, 
  getActivePatientId, 
  loadAccessibilitySettings, 
  loadPatients, 
  loadPortalMode, 
  removePrescriptionFromPatient, 
  resetToDemoData, 
  saveAccessibilitySettings, 
  savePortalMode, 
  setActivePatientId 
} from './utils/storage';
import { voiceAssistant } from './utils/speech';
import { Navbar } from './components/Navbar';
import { MedicationScanner } from './components/SeniorMode/MedicationScanner';
import { MedicationResultCard } from './components/SeniorMode/MedicationResultCard';
import { MedicationQA } from './components/SeniorMode/MedicationQA';
import { PatientCabinet } from './components/SeniorMode/PatientCabinet';
import { DoctorDashboard } from './components/DoctorPortal/DoctorDashboard';

export default function App() {
  const [portalMode, setPortalMode] = useState<PortalMode>(() => loadPortalMode());
  const [patients, setPatients] = useState<Patient[]>(() => loadPatients());
  const [activePatientId, setPatientIdState] = useState<string>(() => getActivePatientId());
  const [a11y, setA11y] = useState<AccessibilitySettings>(() => loadAccessibilitySettings());
  const [currentScanResult, setCurrentScanResult] = useState<MedicationScanResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [showQAPanel, setShowQAPanel] = useState(false);
  const [seniorTab, setSeniorTab] = useState<'scan' | 'cabinet' | 'qa'>('scan');

  // Find active patient or fallback to first
  const activePatient = patients.find((p) => p.id === activePatientId) || patients[0];

  // Set default scan result to patient's first historical scan or Lisinopril
  useEffect(() => {
    if (!currentScanResult && activePatient.scanHistory.length > 0) {
      setCurrentScanResult(activePatient.scanHistory[0]);
    }
  }, [activePatient.id]);

  // Update body classes for font size and high contrast
  useEffect(() => {
    const body = document.body;
    body.classList.remove('font-size-large', 'font-size-xl', 'font-size-jumbo');
    body.classList.add(`font-size-${a11y.fontSize}`);

    if (a11y.highContrast) {
      body.classList.add('bg-slate-950', 'text-amber-200');
      body.classList.remove('bg-slate-50', 'text-slate-900');
    } else {
      body.classList.remove('bg-slate-950', 'text-amber-200');
      body.classList.add('bg-slate-50', 'text-slate-900');
    }
  }, [a11y.fontSize, a11y.highContrast]);

  const handlePortalSwitch = (mode: PortalMode) => {
    setPortalMode(mode);
    savePortalMode(mode);
    voiceAssistant.stop();
  };

  const handlePatientSelect = (pId: string) => {
    setPatientIdState(pId);
    setActivePatientId(pId);
    const newPat = patients.find((p) => p.id === pId);
    if (newPat && newPat.scanHistory.length > 0) {
      setCurrentScanResult(newPat.scanHistory[0]);
    } else {
      setCurrentScanResult(null);
    }
    voiceAssistant.speak(`Switched patient chart to ${newPat?.name || 'Patient'}.`, {
      rate: a11y.speechRate,
    });
  };

  const handleUpdateA11y = (newSettings: Partial<AccessibilitySettings>) => {
    setA11y((prev) => {
      const updated = { ...prev, ...newSettings };
      saveAccessibilitySettings(updated);
      return updated;
    });
  };

  const handleScanComplete = (scan: MedicationScanResult) => {
    setCurrentScanResult(scan);
    setIsScanning(false);
    setSeniorTab('scan');

    // Persist scan to patient's chart
    const updatedPatients = addScanToPatient(activePatient.id, scan);
    setPatients(updatedPatients);
  };

  const handleAddPrescription = (patientId: string, rx: Prescription) => {
    const updated = addPrescriptionToPatient(patientId, rx);
    setPatients(updated);
  };

  const handleRemovePrescription = (patientId: string, rxId: string) => {
    const updated = removePrescriptionFromPatient(patientId, rxId);
    setPatients(updated);
  };

  const handleAddClinicalNote = (patientId: string, note: ClinicalNote) => {
    const updated = addClinicalNoteToPatient(patientId, note);
    setPatients(updated);
  };

  const handleAddQAMessage = (msg: QAMessage) => {
    const updated = addQAMessageToPatient(activePatient.id, msg);
    setPatients(updated);
  };

  const handleResetDemo = () => {
    const defaultData = resetToDemoData();
    setPatients(defaultData);
    setPatientIdState('pat-101');
    setCurrentScanResult(defaultData[0].scanHistory[0] || null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation */}
      <Navbar
        portalMode={portalMode}
        onSelectPortalMode={handlePortalSwitch}
        activePatient={activePatient}
        patients={patients}
        onSelectPatient={handlePatientSelect}
        a11y={a11y}
        onUpdateA11y={handleUpdateA11y}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-16">
        {portalMode === 'patient' ? (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            {/* Senior Warm Welcome Banner */}
            <div
              className={`rounded-3xl border-2 p-6 sm:p-8 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all ${
                a11y.highContrast
                  ? 'bg-slate-900 border-amber-400 text-amber-200'
                  : 'bg-gradient-to-r from-teal-700 to-teal-800 text-white shadow-md'
              }`}
            >
              <div>
                <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-wider opacity-90">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {new Date().toLocaleDateString(undefined, {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <h1
                  className={`font-black mt-2 tracking-tight ${
                    a11y.fontSize === 'jumbo'
                      ? 'text-3xl sm:text-4xl'
                      : a11y.fontSize === 'xl'
                      ? 'text-2xl sm:text-3xl'
                      : 'text-xl sm:text-2xl'
                  }`}
                >
                  Hello, {activePatient.name}
                </h1>
                <p className="mt-2 text-sm sm:text-base font-semibold opacity-90 max-w-xl">
                  You have{' '}
                  <span className="font-extrabold underline underline-offset-4">
                    {activePatient.activePrescriptions.length} active prescriptions
                  </span>{' '}
                  prescribed by {activePatient.primaryDoctor.name}. Hold any medicine up to the camera below to check it safely.
                </p>
              </div>

              {/* Read Welcome Aloud */}
              <button
                onClick={() =>
                  voiceAssistant.speak(
                    `Hello ${activePatient.name}. You have ${activePatient.activePrescriptions.length} active medicines prescribed by ${activePatient.primaryDoctor.name}. How can I help you today?`,
                    { rate: a11y.speechRate }
                  )
                }
                className={`px-5 py-3.5 rounded-2xl font-black text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-md shrink-0 transition-transform active:scale-95 ${
                  a11y.highContrast
                    ? 'bg-amber-400 text-slate-950 font-black'
                    : 'bg-white text-teal-900 hover:bg-teal-50'
                }`}
                title="Hear greeting out loud"
              >
                <Volume2 className="w-5 h-5 text-teal-700 dark:text-slate-950" />
                <span>Hear Greeting</span>
              </button>
            </div>

            {/* Senior Mode Sub-navigation Tabs */}
            <div className="flex items-center gap-2 my-4">
              <button
                onClick={() => setSeniorTab('scan')}
                className={`px-5 py-3 rounded-2xl font-black text-base flex items-center gap-2.5 border-2 transition-all ${
                  seniorTab === 'scan'
                    ? a11y.highContrast
                      ? 'border-amber-400 bg-amber-400 text-slate-950 shadow-md font-black'
                      : 'border-teal-600 bg-teal-600 text-white shadow-sm'
                    : a11y.highContrast
                    ? 'border-slate-700 bg-slate-900 text-amber-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Sparkles className="w-5 h-5" />
                <span>1. Scan Medicine</span>
              </button>

              <button
                onClick={() => setSeniorTab('cabinet')}
                className={`px-5 py-3 rounded-2xl font-black text-base flex items-center gap-2.5 border-2 transition-all ${
                  seniorTab === 'cabinet'
                    ? a11y.highContrast
                      ? 'border-amber-400 bg-amber-400 text-slate-950 shadow-md font-black'
                      : 'border-teal-600 bg-teal-600 text-white shadow-sm'
                    : a11y.highContrast
                    ? 'border-slate-700 bg-slate-900 text-amber-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Pill className="w-5 h-5" />
                <span>2. My Active Pills ({activePatient.activePrescriptions.length})</span>
              </button>

              <button
                onClick={() => setSeniorTab('qa')}
                className={`px-5 py-3 rounded-2xl font-black text-base flex items-center gap-2.5 border-2 transition-all ${
                  seniorTab === 'qa'
                    ? a11y.highContrast
                      ? 'border-amber-400 bg-amber-400 text-slate-950 shadow-md font-black'
                      : 'border-teal-600 bg-teal-600 text-white shadow-sm'
                    : a11y.highContrast
                    ? 'border-slate-700 bg-slate-900 text-amber-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <HelpCircle className="w-5 h-5" />
                <span>3. Ask a Question</span>
              </button>
            </div>

            {/* TAB: SCAN & EXPLAIN */}
            {seniorTab === 'scan' && (
              <div>
                <MedicationScanner
                  activePatient={activePatient}
                  a11y={a11y}
                  onScanComplete={handleScanComplete}
                  isScanning={isScanning}
                  setIsScanning={setIsScanning}
                />

                {currentScanResult && (
                  <MedicationResultCard
                    result={currentScanResult}
                    activePatient={activePatient}
                    a11y={a11y}
                    onOpenQA={() => {
                      setSeniorTab('qa');
                      setShowQAPanel(true);
                    }}
                    onSaveToCabinet={() => {
                      voiceAssistant.speak('Saved this medication explanation to your history.', {
                        rate: a11y.speechRate,
                      });
                    }}
                  />
                )}
              </div>
            )}

            {/* TAB: MY PILL CABINET */}
            {seniorTab === 'cabinet' && (
              <PatientCabinet
                activePatient={activePatient}
                a11y={a11y}
                onSelectScan={(scan) => {
                  setCurrentScanResult(scan);
                  setSeniorTab('scan');
                }}
              />
            )}

            {/* TAB: INTERACTIVE Q&A */}
            {seniorTab === 'qa' && (
              <MedicationQA
                currentMedication={currentScanResult}
                activePatient={activePatient}
                a11y={a11y}
                onAddQAMessage={handleAddQAMessage}
              />
            )}
          </div>
        ) : (
          /* Family Doctor Portal View */
          <DoctorDashboard
            activePatient={activePatient}
            patients={patients}
            onSelectPatient={handlePatientSelect}
            onAddPrescription={handleAddPrescription}
            onRemovePrescription={handleRemovePrescription}
            onAddClinicalNote={handleAddClinicalNote}
            onResetDemoData={handleResetDemo}
          />
        )}
      </main>

      {/* Accessibility Compliant Footer */}
      <footer
        className={`border-t py-6 transition-colors ${
          a11y.highContrast
            ? 'bg-slate-950 border-slate-800 text-amber-400/80'
            : 'bg-white border-slate-200 text-slate-500'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-sm text-slate-900 dark:text-amber-300">MedExplain</span>
            <span>— Clinical Vision &amp; Senior Accessibility Platform</span>
          </div>

          <div className="flex items-center gap-4">
            <span>WCAG 2.1 AAA Compliant</span>
            <span>•</span>
            <span>Web Speech Voice API</span>
            <span>•</span>
            <span>Gemini Vision Powered</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
