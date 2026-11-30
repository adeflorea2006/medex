import { AccessibilitySettings, ClinicalNote, MedicationScanResult, Patient, PortalMode, Prescription, QAMessage } from '../types';
import { INITIAL_PATIENTS } from '../data/mockPatients';

const STORAGE_KEY_PATIENTS = 'medexplain_patients_v1';
const STORAGE_KEY_ACTIVE_PATIENT = 'medexplain_active_patient_id';
const STORAGE_KEY_A11Y = 'medexplain_a11y_v1';
const STORAGE_KEY_PORTAL_MODE = 'medexplain_portal_mode';

export const DEFAULT_A11Y: AccessibilitySettings = {
  highContrast: false,
  fontSize: 'large', // default large font for senior readability
  speechRate: 0.88, // calm, easily understandable pace
  autoSpeakSummary: false,
};

export function loadPatients(): Patient[] {
  if (typeof window === 'undefined') return INITIAL_PATIENTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PATIENTS);
    if (!raw) {
      savePatients(INITIAL_PATIENTS);
      return INITIAL_PATIENTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PATIENTS;
  } catch (e) {
    console.error('Error loading patients from storage:', e);
    return INITIAL_PATIENTS;
  }
}

export function savePatients(patients: Patient[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_PATIENTS, JSON.stringify(patients));
    window.dispatchEvent(new Event('medexplain_patients_updated'));
  } catch (e) {
    console.error('Error saving patients to storage:', e);
  }
}

export function getActivePatientId(): string {
  if (typeof window === 'undefined') return 'pat-101';
  return localStorage.getItem(STORAGE_KEY_ACTIVE_PATIENT) || 'pat-101';
}

export function setActivePatientId(patientId: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY_ACTIVE_PATIENT, patientId);
  window.dispatchEvent(new Event('medexplain_active_patient_changed'));
}

export function loadAccessibilitySettings(): AccessibilitySettings {
  if (typeof window === 'undefined') return DEFAULT_A11Y;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_A11Y);
    if (!raw) return DEFAULT_A11Y;
    return { ...DEFAULT_A11Y, ...JSON.parse(raw) };
  } catch (e) {
    return DEFAULT_A11Y;
  }
}

export function saveAccessibilitySettings(settings: AccessibilitySettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_A11Y, JSON.stringify(settings));
  } catch (e) {
    console.error('Error saving a11y settings:', e);
  }
}

export function loadPortalMode(): PortalMode {
  if (typeof window === 'undefined') return 'patient';
  const val = localStorage.getItem(STORAGE_KEY_PORTAL_MODE);
  return val === 'doctor' ? 'doctor' : 'patient';
}

export function savePortalMode(mode: PortalMode): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY_PORTAL_MODE, mode);
}

// Data manipulation helpers
export function addScanToPatient(patientId: string, scan: MedicationScanResult): Patient[] {
  const patients = loadPatients();
  const updated = patients.map((p) => {
    if (p.id === patientId) {
      return {
        ...p,
        scanHistory: [scan, ...p.scanHistory],
      };
    }
    return p;
  });
  savePatients(updated);
  return updated;
}

export function addPrescriptionToPatient(patientId: string, prescription: Prescription): Patient[] {
  const patients = loadPatients();
  const updated = patients.map((p) => {
    if (p.id === patientId) {
      return {
        ...p,
        activePrescriptions: [prescription, ...p.activePrescriptions],
      };
    }
    return p;
  });
  savePatients(updated);
  return updated;
}

export function removePrescriptionFromPatient(patientId: string, rxId: string): Patient[] {
  const patients = loadPatients();
  const updated = patients.map((p) => {
    if (p.id === patientId) {
      return {
        ...p,
        activePrescriptions: p.activePrescriptions.filter((r) => r.id !== rxId),
      };
    }
    return p;
  });
  savePatients(updated);
  return updated;
}

export function addClinicalNoteToPatient(patientId: string, note: ClinicalNote): Patient[] {
  const patients = loadPatients();
  const updated = patients.map((p) => {
    if (p.id === patientId) {
      return {
        ...p,
        clinicalNotes: [note, ...p.clinicalNotes],
      };
    }
    return p;
  });
  savePatients(updated);
  return updated;
}

export function addQAMessageToPatient(patientId: string, message: QAMessage): Patient[] {
  const patients = loadPatients();
  const updated = patients.map((p) => {
    if (p.id === patientId) {
      return {
        ...p,
        qaHistory: [...p.qaHistory, message],
      };
    }
    return p;
  });
  savePatients(updated);
  return updated;
}

export function resetToDemoData(): Patient[] {
  savePatients(INITIAL_PATIENTS);
  setActivePatientId('pat-101');
  return INITIAL_PATIENTS;
}
