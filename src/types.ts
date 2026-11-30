export interface Prescription {
  id: string;
  name: string;
  genericName?: string;
  strength: string;
  form: string; // e.g. "Tablet", "Capsule", "Inhaler"
  dosage: string; // e.g. "1 tablet"
  frequency: string; // e.g. "Once daily in the morning"
  instructions: string; // e.g. "Take with food and a full glass of water"
  datePrescribed: string;
  prescribingDoctor: string;
  refillsRemaining: number;
  warnings?: string[];
}

export interface ConflictCheckResult {
  hasConflict: boolean;
  severity: 'none' | 'low' | 'moderate' | 'severe';
  conflictTitle: string;
  conflictExplanation: string;
  doctorActionRequired: string;
}

export interface MedicationScanResult {
  id: string;
  brandName: string;
  strength: string;
  form: string;
  purpose: string;
  dosageAndTiming: string;
  criticalWarnings: string[];
  dietaryRestrictions: string[];
  conflictCheck: ConflictCheckResult;
  fullPlainSummary: string;
  confidence: 'high' | 'medium' | 'low';
  rawExtractedText?: string;
  scannedAt: string;
  imageThumbnail?: string;
  patientId: string;
}

export interface QAMessage {
  id: string;
  sender: 'patient' | 'assistant';
  text: string;
  timestamp: string;
  medicationName?: string;
}

export interface ClinicalNote {
  id: string;
  date: string;
  author: string;
  content: string;
  caregiverAlert?: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Female' | 'Male' | 'Other';
  dob: string;
  avatarColor: string;
  conditions: string[];
  allergies: string[];
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  primaryDoctor: {
    name: string;
    clinic: string;
    phone: string;
  };
  activePrescriptions: Prescription[];
  scanHistory: MedicationScanResult[];
  clinicalNotes: ClinicalNote[];
  qaHistory: QAMessage[];
}

export type PortalMode = 'patient' | 'doctor';

export type FontSizeSetting = 'large' | 'xl' | 'jumbo';

export interface AccessibilitySettings {
  highContrast: boolean;
  fontSize: FontSizeSetting;
  speechRate: number; // 0.8 (slow) or 1.0 (normal)
  autoSpeakSummary: boolean;
}
