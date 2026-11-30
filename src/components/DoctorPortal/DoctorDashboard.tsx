import React, { useState } from 'react';
import { 
  Stethoscope, 
  Plus, 
  Pill, 
  Trash2, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  Printer, 
  Search, 
  ShieldAlert, 
  User, 
  RotateCcw,
  Sparkles,
  Calendar,
  Clock,
  Send,
  Phone,
  BookmarkCheck
} from 'lucide-react';
import { ClinicalNote, MedicationScanResult, Patient, Prescription } from '../../types';

interface DoctorDashboardProps {
  activePatient: Patient;
  patients: Patient[];
  onSelectPatient: (patientId: string) => void;
  onAddPrescription: (patientId: string, rx: Prescription) => void;
  onRemovePrescription: (patientId: string, rxId: string) => void;
  onAddClinicalNote: (patientId: string, note: ClinicalNote) => void;
  onResetDemoData: () => void;
}

export const DoctorDashboard: React.FC<DoctorDashboardProps> = ({
  activePatient,
  patients,
  onSelectPatient,
  onAddPrescription,
  onRemovePrescription,
  onAddClinicalNote,
  onResetDemoData,
}) => {
  const [activeTab, setActiveTab] = useState<'prescriptions' | 'history' | 'notes' | 'refrigerator-sheet' | 'simulator'>('prescriptions');
  const [showAddRxModal, setShowAddRxModal] = useState(false);
  const [newRxName, setNewRxName] = useState('');
  const [newRxStrength, setNewRxStrength] = useState('');
  const [newRxForm, setNewRxForm] = useState('Oral Tablet');
  const [newRxFrequency, setNewRxFrequency] = useState('Once daily in the morning');
  const [newRxInstructions, setNewRxInstructions] = useState('');
  const [newRxRefills, setNewRxRefills] = useState(3);

  // New Note state
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newCaregiverAlert, setNewCaregiverAlert] = useState('');

  // Simulator state
  const [simDrugInput, setSimDrugInput] = useState('');
  const [simResult, setSimResult] = useState<{
    conflict: boolean;
    severity: string;
    message: string;
  } | null>(null);

  const handleCreatePrescription = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRxName.trim() || !newRxStrength.trim()) return;

    const newPrescription: Prescription = {
      id: `rx-${Date.now()}`,
      name: newRxName.trim(),
      strength: newRxStrength.trim(),
      form: newRxForm,
      dosage: '1 unit',
      frequency: newRxFrequency,
      instructions: newRxInstructions.trim() || `Take 1 ${newRxForm} ${newRxFrequency.toLowerCase()}`,
      datePrescribed: new Date().toISOString().split('T')[0],
      prescribingDoctor: 'Dr. Sarah Harrison, MD',
      refillsRemaining: Number(newRxRefills) || 1,
    };

    onAddPrescription(activePatient.id, newPrescription);
    setShowAddRxModal(false);
    setNewRxName('');
    setNewRxStrength('');
    setNewRxInstructions('');
  };

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;

    const note: ClinicalNote = {
      id: `note-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      author: 'Dr. Sarah Harrison, MD',
      content: newNoteContent.trim(),
      caregiverAlert: newCaregiverAlert.trim() || undefined,
    };

    onAddClinicalNote(activePatient.id, note);
    setNewNoteContent('');
    setNewCaregiverAlert('');
  };

  const runSimulation = () => {
    const drug = simDrugInput.toLowerCase().trim();
    if (!drug) return;

    const activeMeds = activePatient.activePrescriptions.map((p) => p.name.toLowerCase());

    if (drug.includes('ibuprofen') || drug.includes('advil') || drug.includes('aleve') || drug.includes('naproxen')) {
      const hasLisinopril = activeMeds.some((m) => m.includes('lisinopril'));
      const hasWarfarin = activeMeds.some((m) => m.includes('warfarin') || m.includes('coumadin'));

      if (hasWarfarin) {
        setSimResult({
          conflict: true,
          severity: 'Severe Hemorrhage Risk',
          message: 'CRITICAL: NSAID co-administration with Warfarin can trigger life-threatening gastrointestinal hemorrhage. Advise Tylenol or topical heat.',
        });
      } else if (hasLisinopril) {
        setSimResult({
          conflict: true,
          severity: 'Severe Renal & Hemodynamic Risk',
          message: 'DANGEROUS: NSAID blunts ACE-inhibitor antihypertensive efficacy and induces acute pre-renal azotemia in this geriatric patient.',
        });
      } else {
        setSimResult({
          conflict: true,
          severity: 'Moderate',
          message: 'Monitor renal function and gastrointestinal tolerance.',
        });
      }
    } else if (drug.includes('potassium')) {
      const hasLisinopril = activeMeds.some((m) => m.includes('lisinopril'));
      if (hasLisinopril) {
        setSimResult({
          conflict: true,
          severity: 'High Hyperkalemia Risk',
          message: 'WARNING: Lisinopril reduces potassium excretion. Exogenous potassium supplements or salt substitutes pose severe cardiac arrhythmia risk.',
        });
      } else {
        setSimResult({ conflict: false, severity: 'Low', message: 'Routine potassium monitoring advised.' });
      }
    } else {
      setSimResult({
        conflict: false,
        severity: 'None Detected',
        message: `No major contraindications identified between ${simDrugInput} and ${activePatient.name}'s active chart.`,
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Clinic & Physician Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-800">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-md">
            <Stethoscope className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-2xl tracking-tight">Oakridge Geriatric Health</span>
              <span className="text-xs bg-blue-500/20 text-blue-300 border border-blue-400 px-2.5 py-0.5 rounded-full font-bold">
                Clinical EHR Portal
              </span>
            </div>
            <p className="text-sm text-slate-300 mt-1 font-medium">
              Attending Physician: <span className="text-white font-bold">Dr. Sarah Harrison, MD</span> • Board Certified Geriatrics
            </p>
          </div>
        </div>

        {/* Patient Quick Selector & Reset */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 px-3.5 py-2 rounded-xl text-sm font-bold">
            <span className="text-slate-400 text-xs uppercase">Chart:</span>
            <select
              value={activePatient.id}
              onChange={(e) => onSelectPatient(e.target.value)}
              className="bg-transparent text-white font-bold cursor-pointer focus:outline-hidden"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id} className="text-slate-900 bg-white">
                  {p.name} ({p.age}y - {p.gender})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => {
              if (confirm('Reset patients to initial clinical demo state?')) {
                onResetDemoData();
              }
            }}
            className="px-3.5 py-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-xs font-bold text-slate-300 flex items-center gap-1.5 transition-colors"
            title="Reset to sample demo data"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo</span>
          </button>
        </div>
      </div>

      {/* Patient Clinical Profile Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 my-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-inner"
              style={{ backgroundColor: activePatient.avatarColor }}
            >
              {activePatient.name.split(' ').map((n) => n[0]).join('')}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-black text-slate-900">{activePatient.name}</h2>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-sm bg-slate-100 text-slate-700">
                  MRN: {activePatient.id.toUpperCase()}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-500 mt-1">
                Age: {activePatient.age} • DOB: {activePatient.dob} • Gender: {activePatient.gender} • Emergency:{' '}
                <span className="font-bold text-slate-800">{activePatient.emergencyContact.name} ({activePatient.emergencyContact.phone})</span>
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('refrigerator-sheet')}
            className="px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 font-bold text-sm flex items-center gap-2 hover:bg-blue-100 self-start lg:self-center transition-colors"
          >
            <Printer className="w-4 h-4 text-blue-700" />
            <span>Print Refrigerator Safety Sheet</span>
          </button>
        </div>

        {/* Clinical Summary Badges */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Documented Diagnoses:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activePatient.conditions.map((cond, idx) => (
                <span key={idx} className="text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-50 text-blue-900 border border-blue-200">
                  {cond}
                </span>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Verified Drug Allergies:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activePatient.allergies.map((all, idx) => (
                <span key={idx} className="text-xs font-bold px-2.5 py-1 rounded-md bg-red-50 text-red-700 border border-red-200 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-red-600" />
                  {all}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 my-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab('prescriptions')}
          className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
            activeTab === 'prescriptions'
              ? 'bg-blue-700 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Pill className="w-4 h-4" />
          <span>Active Prescriptions ({activePatient.activePrescriptions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
            activeTab === 'history'
              ? 'bg-blue-700 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Patient Scan Audit Log ({activePatient.scanHistory.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('notes')}
          className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
            activeTab === 'notes'
              ? 'bg-blue-700 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Clinical &amp; Caregiver Notes ({activePatient.clinicalNotes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('simulator')}
          className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
            activeTab === 'simulator'
              ? 'bg-blue-700 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Drug Conflict Simulator</span>
        </button>

        <button
          onClick={() => setActiveTab('refrigerator-sheet')}
          className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
            activeTab === 'refrigerator-sheet'
              ? 'bg-blue-700 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Printer className="w-4 h-4" />
          <span>Refrigerator Med Sheet</span>
        </button>
      </div>

      {/* TAB 1: ACTIVE PRESCRIPTIONS */}
      {activeTab === 'prescriptions' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div>
              <h3 className="text-xl font-black text-slate-900">Active Prescriptions Chart</h3>
              <p className="text-xs text-slate-500">
                These medications are dynamically cross-checked whenever the patient scans a medicine box.
              </p>
            </div>

            <button
              onClick={() => setShowAddRxModal(true)}
              className="px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-sm flex items-center gap-2 shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Prescribe New Medication</span>
            </button>
          </div>

          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-4">Medication &amp; Form</th>
                  <th className="py-3 px-4">Strength</th>
                  <th className="py-3 px-4">Dosing &amp; Frequency</th>
                  <th className="py-3 px-4">Instructions</th>
                  <th className="py-3 px-4">Prescribed</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {activePatient.activePrescriptions.map((rx) => (
                  <tr key={rx.id} className="hover:bg-slate-50">
                    <td className="py-4 px-4 font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <Pill className="w-4 h-4 text-blue-600 shrink-0" />
                        <span>{rx.name}</span>
                      </div>
                      <div className="text-xs text-slate-400 font-normal pl-6">{rx.form}</div>
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-slate-800">{rx.strength}</td>
                    <td className="py-4 px-4 font-medium text-slate-700">{rx.frequency}</td>
                    <td className="py-4 px-4 text-slate-600 max-w-xs">{rx.instructions}</td>
                    <td className="py-4 px-4 font-mono text-xs text-slate-500">{rx.datePrescribed}</td>
                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => {
                          if (confirm(`Discontinue ${rx.name} from ${activePatient.name}'s chart?`)) {
                            onRemovePrescription(activePatient.id, rx.id);
                          }
                        }}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 font-bold transition-colors"
                        title="Discontinue Prescription"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: AUDIT LOG OF PATIENT SCANS */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="pb-4 border-b border-slate-200">
            <h3 className="text-xl font-black text-slate-900">Patient Scan &amp; AI Safety Audit</h3>
            <p className="text-xs text-slate-500">
              Complete log of every medicine package scanned by {activePatient.name} or their caregiver at home.
            </p>
          </div>

          {activePatient.scanHistory.length === 0 ? (
            <div className="py-12 text-center text-slate-400 font-medium">
              No scans recorded yet for {activePatient.name}. Switch to Patient Mode to scan a medication box!
            </div>
          ) : (
            <div className="space-y-4 mt-6">
              {activePatient.scanHistory.map((scan) => {
                const isConflict = scan.conflictCheck.hasConflict;
                return (
                  <div
                    key={scan.id}
                    className={`p-5 rounded-2xl border-2 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                      isConflict ? 'bg-red-50/60 border-red-300' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                          isConflict ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {isConflict ? <AlertTriangle className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-lg text-slate-900">
                            {scan.brandName} {scan.strength}
                          </span>
                          <span
                            className={`text-xs px-2.5 py-0.5 rounded-full font-extrabold uppercase ${
                              isConflict ? 'bg-red-600 text-white' : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {isConflict ? `${scan.conflictCheck.severity.toUpperCase()} CONFLICT` : 'SAFE'}
                          </span>
                        </div>

                        <p className="text-sm font-semibold text-slate-700 mt-1">{scan.purpose}</p>

                        {isConflict && (
                          <div className="mt-2 text-xs font-bold text-red-700 bg-red-100/80 p-2.5 rounded-lg border border-red-200">
                            <strong>Flagged Conflict:</strong> {scan.conflictCheck.conflictTitle} —{' '}
                            {scan.conflictCheck.conflictExplanation}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0 text-xs font-mono text-slate-400">
                      <div>Scanned: {new Date(scan.scannedAt).toLocaleString()}</div>
                      <div className="mt-1 font-bold text-slate-700">Form: {scan.form}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CLINICAL NOTES */}
      {activeTab === 'notes' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <h3 className="text-xl font-black text-slate-900 mb-4">Add Geriatric Clinical Progress Note</h3>
            <form onSubmit={handleCreateNote} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Clinical Progress &amp; Pharmacology Notes
                </label>
                <textarea
                  value={newNoteContent}
                  onChange={(e) => setNewNoteContent(e.target.value)}
                  placeholder="Record blood pressure trends, renal clearance notes, pill-taking compliance..."
                  rows={3}
                  className="w-full p-3.5 rounded-xl border border-slate-300 font-medium text-sm focus:border-blue-600 focus:outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-600 mb-1">
                  Caregiver High-Priority Alert (Displayed to Family/Caregivers)
                </label>
                <input
                  type="text"
                  value={newCaregiverAlert}
                  onChange={(e) => setNewCaregiverAlert(e.target.value)}
                  placeholder="e.g. Ensure daughter Sarah does NOT give OTC Ibuprofen or Aleve for knee pain."
                  className="w-full p-3 rounded-xl border border-amber-300 bg-amber-50/40 font-medium text-sm focus:border-amber-500 focus:outline-hidden"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-sm flex items-center gap-2 shadow-xs"
              >
                <FileText className="w-4 h-4" />
                <span>Save Clinical Note</span>
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <h3 className="text-xl font-black text-slate-900 mb-4">Historical Clinical Notes</h3>
            <div className="space-y-4">
              {activePatient.clinicalNotes.map((note) => (
                <div key={note.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                    <span className="font-bold text-slate-700">{note.author}</span>
                    <span>{note.date}</span>
                  </div>
                  <p className="text-sm font-medium text-slate-800 leading-relaxed">{note.content}</p>

                  {note.caregiverAlert && (
                    <div className="mt-3 p-2.5 rounded-lg bg-amber-100/70 border border-amber-300 text-amber-900 font-bold text-xs flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>{note.caregiverAlert}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: DRUG CONFLICT SIMULATOR */}
      {activeTab === 'simulator' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="pb-4 border-b border-slate-200">
            <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Geriatric Drug Interaction Simulator</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Physicians can simulate proposed medications against {activePatient.name}&apos;s current active prescriptions (
              {activePatient.activePrescriptions.map((p) => p.name).join(', ')}).
            </p>
          </div>

          <div className="my-6 max-w-xl">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Enter Drug Name to Test:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={simDrugInput}
                onChange={(e) => setSimDrugInput(e.target.value)}
                placeholder="e.g. Ibuprofen, Potassium Citrate, Aspirin, Metoprolol..."
                className="flex-1 p-3.5 rounded-xl border border-slate-300 font-bold text-base focus:border-blue-600 focus:outline-hidden"
              />
              <button
                type="button"
                onClick={runSimulation}
                className="px-6 py-3.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-black text-sm"
              >
                Test Conflict
              </button>
            </div>
          </div>

          {simResult && (
            <div
              className={`p-6 rounded-2xl border-2 my-4 max-w-xl ${
                simResult.conflict ? 'bg-red-50 border-red-400 text-red-950' : 'bg-emerald-50 border-emerald-400 text-emerald-950'
              }`}
            >
              <div className="flex items-center gap-3">
                {simResult.conflict ? (
                  <ShieldAlert className="w-8 h-8 text-red-600 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
                )}
                <div>
                  <h4 className="font-black text-lg">
                    {simResult.conflict ? `Contraindication Detected: ${simResult.severity}` : 'No Major Interaction'}
                  </h4>
                  <p className="text-sm font-semibold mt-1">{simResult.message}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: PRINTABLE REFRIGERATOR MED SAFETY SHEET */}
      {activeTab === 'refrigerator-sheet' && (
        <div className="bg-white rounded-3xl border-2 border-slate-300 p-8 shadow-md print:border-none print:shadow-none">
          <div className="flex items-center justify-between pb-6 border-b-2 border-slate-900">
            <div>
              <div className="text-xs uppercase font-extrabold tracking-widest text-blue-700">
                Oakridge Geriatric &amp; Family Health Center
              </div>
              <h2 className="text-3xl font-black text-slate-900 mt-1">
                PATIENT MEDICATION SCHEDULE FOR REFRIGERATOR
              </h2>
              <p className="text-base font-bold text-slate-600">
                Patient: <span className="text-slate-950 font-black">{activePatient.name}</span> (Age {activePatient.age}) • Date Printed: {new Date().toLocaleDateString()}
              </p>
            </div>

            <button
              onClick={() => window.print()}
              className="px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-black text-sm flex items-center gap-2 print:hidden shadow-sm"
            >
              <Printer className="w-5 h-5" />
              <span>Print This Sheet</span>
            </button>
          </div>

          {/* Emergency & Doctor Contact Strip */}
          <div className="my-6 p-4 rounded-xl bg-slate-100 border border-slate-300 flex flex-wrap justify-between gap-4 text-sm font-bold">
            <div>
              <span className="text-slate-500 font-semibold">Primary Caregiver: </span>
              <span>{activePatient.emergencyContact.name} ({activePatient.emergencyContact.phone})</span>
            </div>
            <div>
              <span className="text-slate-500 font-semibold">Clinic Hotline: </span>
              <span>{activePatient.primaryDoctor.clinic} ({activePatient.primaryDoctor.phone})</span>
            </div>
            <div>
              <span className="text-slate-500 font-semibold">Emergency: </span>
              <span className="text-red-600 font-black">911</span>
            </div>
          </div>

          {/* Prescriptions Table with High-Contrast Typography for Seniors & Aides */}
          <div className="my-6">
            <h3 className="text-xl font-black text-slate-900 mb-3 uppercase tracking-wider">
              Daily Prescriptions Routine:
            </h3>

            <div className="space-y-4">
              {activePatient.activePrescriptions.map((rx, idx) => (
                <div
                  key={rx.id}
                  className="p-5 rounded-2xl border-2 border-slate-800 bg-white flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-slate-900 text-white font-black text-lg flex items-center justify-center shrink-0">
                      {idx + 1}
                    </div>
                    <div>
                      <div className="text-2xl font-black text-slate-900">
                        {rx.name} <span className="font-extrabold text-blue-700">({rx.strength})</span>
                      </div>
                      <div className="text-lg font-bold text-slate-700 mt-1">
                        When: <span className="bg-amber-100 px-2 py-0.5 rounded font-black">{rx.frequency}</span>
                      </div>
                      <div className="text-base font-semibold text-slate-600 mt-1">
                        Directions: {rx.instructions}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs uppercase font-mono font-bold text-slate-400">
                      Refills remaining: {rx.refillsRemaining}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Critical Family Warnings Banner */}
          <div className="mt-8 p-5 rounded-2xl border-2 border-red-600 bg-red-50 text-red-950 font-bold">
            <div className="text-lg font-black flex items-center gap-2 text-red-700">
              <AlertTriangle className="w-6 h-6" />
              <span>DO NOT GIVE THIS PATIENT:</span>
            </div>
            <ul className="list-disc pl-6 mt-2 space-y-1 text-base">
              <li>No Over-The-Counter Ibuprofen, Advil, Motrin, or Aleve (severe conflict with Lisinopril &amp; kidneys).</li>
              <li>Always check with Dr. Harrison&apos;s clinic before starting any new herbal supplements or cold medicine.</li>
            </ul>
          </div>
        </div>
      )}

      {/* MODAL: PRESCRIBE NEW MEDICATION */}
      {showAddRxModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200">
            <h3 className="text-2xl font-black text-slate-900">Prescribe New Medication</h3>
            <p className="text-xs text-slate-500 mt-1">
              Adding to {activePatient.name}&apos;s EHR chart. This immediately updates the safety conflict checker.
            </p>

            <form onSubmit={handleCreatePrescription} className="space-y-4 mt-6">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Drug Name</label>
                  <input
                    type="text"
                    value={newRxName}
                    onChange={(e) => setNewRxName(e.target.value)}
                    placeholder="e.g. Atorvastatin"
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-sm focus:border-blue-600 focus:outline-hidden"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Strength</label>
                  <input
                    type="text"
                    value={newRxStrength}
                    onChange={(e) => setNewRxStrength(e.target.value)}
                    placeholder="e.g. 20 mg"
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-sm focus:border-blue-600 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Form</label>
                  <select
                    value={newRxForm}
                    onChange={(e) => setNewRxForm(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-sm bg-white focus:border-blue-600 focus:outline-hidden"
                  >
                    <option value="Oral Tablet">Oral Tablet</option>
                    <option value="Capsule">Capsule</option>
                    <option value="Extended Release Tablet">Extended Release Tablet</option>
                    <option value="Liquid Suspension">Liquid Suspension</option>
                    <option value="Inhaler">Inhaler</option>
                    <option value="Topical Cream">Topical Cream</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Refills</label>
                  <input
                    type="number"
                    min="0"
                    max="12"
                    value={newRxRefills}
                    onChange={(e) => setNewRxRefills(Number(e.target.value))}
                    className="w-full p-3 rounded-xl border border-slate-300 font-bold text-sm focus:border-blue-600 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Frequency</label>
                <input
                  type="text"
                  value={newRxFrequency}
                  onChange={(e) => setNewRxFrequency(e.target.value)}
                  placeholder="e.g. Once daily at bedtime"
                  className="w-full p-3 rounded-xl border border-slate-300 font-bold text-sm focus:border-blue-600 focus:outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Instructions for Senior</label>
                <textarea
                  value={newRxInstructions}
                  onChange={(e) => setNewRxInstructions(e.target.value)}
                  placeholder="Take 1 tablet every night before sleep with water."
                  rows={2}
                  className="w-full p-3 rounded-xl border border-slate-300 font-medium text-sm focus:border-blue-600 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddRxModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-black text-sm shadow-xs"
                >
                  Sign &amp; Prescribe
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
