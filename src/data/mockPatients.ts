import { Patient } from '../types';

export const INITIAL_PATIENTS: Patient[] = [
  {
    id: 'pat-101',
    name: 'Dorothy Miller',
    age: 78,
    gender: 'Female',
    dob: '1948-04-12',
    avatarColor: '#0d9488', // teal-600
    conditions: [
      'Hypertension (High Blood Pressure)',
      'Type 2 Diabetes Mellitus',
      'Chronic Kidney Disease (Stage 2 - Mild)'
    ],
    allergies: ['Penicillin (causes hives)', 'Sulfa drugs'],
    emergencyContact: {
      name: 'Sarah Miller (Daughter / Primary Caregiver)',
      relationship: 'Daughter',
      phone: '(555) 234-8901'
    },
    primaryDoctor: {
      name: 'Dr. Sarah Harrison, MD',
      clinic: 'Oakridge Geriatric & Family Health',
      phone: '(555) 890-4411'
    },
    activePrescriptions: [
      {
        id: 'rx-1',
        name: 'Lisinopril',
        genericName: 'Lisinopril',
        strength: '20 mg',
        form: 'Oral Tablet',
        dosage: '1 tablet',
        frequency: 'Once daily in the morning',
        instructions: 'Take 1 tablet every morning with breakfast and water. Do not skip doses.',
        datePrescribed: '2026-08-15',
        prescribingDoctor: 'Dr. Sarah Harrison, MD',
        refillsRemaining: 3,
        warnings: ['Stand up slowly to avoid dizziness', 'Avoid salt substitutes containing potassium']
      },
      {
        id: 'rx-2',
        name: 'Metformin',
        genericName: 'Metformin Hydrochloride',
        strength: '500 mg',
        form: 'Extended Release Tablet',
        dosage: '1 tablet',
        frequency: 'Twice daily with meals',
        instructions: 'Take 1 tablet with breakfast and 1 tablet with dinner to avoid upset stomach.',
        datePrescribed: '2026-07-10',
        prescribingDoctor: 'Dr. Sarah Harrison, MD',
        refillsRemaining: 2,
        warnings: ['Take with food', 'Avoid heavy alcohol consumption']
      },
      {
        id: 'rx-3',
        name: 'Amlodipine',
        genericName: 'Amlodipine Besylate',
        strength: '5 mg',
        form: 'Tablet',
        dosage: '1 tablet',
        frequency: 'Once daily in the evening',
        instructions: 'Take 1 tablet every evening around 7:00 PM.',
        datePrescribed: '2026-09-01',
        prescribingDoctor: 'Dr. Sarah Harrison, MD',
        refillsRemaining: 4,
        warnings: ['Report ankle swelling to clinic']
      }
    ],
    scanHistory: [
      {
        id: 'scan-init-1',
        brandName: 'Lisinopril (Prinivil)',
        strength: '20 mg',
        form: 'Oral Tablet',
        purpose: 'This medicine gently relaxes your blood vessels to keep your blood pressure safe and protect your heart.',
        dosageAndTiming: 'Take 1 tablet every morning with breakfast and a tall glass of water.',
        criticalWarnings: [
          'Stand up slowly from bed or chairs so you do not feel dizzy or lose your balance.',
          'Call Dr. Harrison if you develop a dry tickling cough or swollen lips.'
        ],
        dietaryRestrictions: [
          'Potassium salt substitutes (can dangerously raise blood potassium levels)',
          'Excessive alcohol'
        ],
        conflictCheck: {
          hasConflict: false,
          severity: 'none',
          conflictTitle: 'Active Prescribed Medicine - Matches Chart',
          conflictExplanation: 'This is Dorothy\'s active prescription for blood pressure. Safe to take according to schedule.',
          doctorActionRequired: 'Continue daily morning schedule as ordered by Dr. Harrison.'
        },
        fullPlainSummary: 'Good morning Dorothy. This is your regular blood pressure medicine, Lisinopril 20 milligrams. Take one tablet with your morning breakfast and water. Remember to stand up slowly from your chair so you do not feel dizzy.',
        confidence: 'high',
        rawExtractedText: 'Lisinopril Tablets USP 20mg Once Daily Rx Only',
        scannedAt: '2026-10-30T08:15:00.000Z',
        patientId: 'pat-101'
      }
    ],
    clinicalNotes: [
      {
        id: 'note-1',
        date: '2026-10-25',
        author: 'Dr. Sarah Harrison, MD',
        content: 'Patient BP today: 132/84 mmHg. Serum creatinine stable at 1.1 mg/dL. Daughter Sarah reports Dorothy occasionally forgets evening Amlodipine. Reinforced need to strictly avoid NSAIDs like Advil/Aleve due to mild kidney disease and Lisinopril combo.',
        caregiverAlert: 'Alert: Ensure Dorothy does NOT take OTC Ibuprofen or Aleve for her knee arthritis. Use topical heat or Acetaminophen.'
      }
    ],
    qaHistory: [
      {
        id: 'qa-1',
        sender: 'patient',
        text: 'Can I take my Lisinopril with orange juice in the morning?',
        timestamp: '2026-10-30T08:20:00.000Z',
        medicationName: 'Lisinopril 20mg'
      },
      {
        id: 'qa-2',
        sender: 'assistant',
        text: 'Yes, regular orange juice is fine with your Lisinopril. Just be sure to avoid salt substitutes that have extra potassium added.',
        timestamp: '2026-10-30T08:20:05.000Z',
        medicationName: 'Lisinopril 20mg'
      }
    ]
  },
  {
    id: 'pat-102',
    name: 'Arthur Jenkins',
    age: 82,
    gender: 'Male',
    dob: '1944-11-20',
    avatarColor: '#2563eb', // blue-600
    conditions: [
      'Atrial Fibrillation (Irregular Heart Rhythm)',
      'History of Deep Vein Thrombosis (Blood Clot)',
      'Osteoarthritis of Hips'
    ],
    allergies: ['Codeine (severe nausea)'],
    emergencyContact: {
      name: 'Robert Jenkins (Son)',
      relationship: 'Son',
      phone: '(555) 773-1940'
    },
    primaryDoctor: {
      name: 'Dr. Marcus Vance, MD',
      clinic: 'St. Jude Heart & Vascular Center',
      phone: '(555) 332-9011'
    },
    activePrescriptions: [
      {
        id: 'rx-4',
        name: 'Warfarin (Coumadin)',
        genericName: 'Warfarin Sodium',
        strength: '5 mg',
        form: 'Oral Tablet',
        dosage: '1 tablet',
        frequency: 'Every evening at 6:00 PM',
        instructions: 'Take 1 tablet every evening. Maintain consistent intake of leafy greens. Routine INR checks required.',
        datePrescribed: '2026-06-12',
        prescribingDoctor: 'Dr. Marcus Vance, MD',
        refillsRemaining: 1,
        warnings: ['High bleeding risk - call immediately if head injury or bloody stool occurs', 'Do not take aspirin or ibuprofen']
      },
      {
        id: 'rx-5',
        name: 'Metoprolol Tartrate',
        genericName: 'Metoprolol Tartrate',
        strength: '25 mg',
        form: 'Tablet',
        dosage: '1 tablet',
        frequency: 'Twice daily with meals',
        instructions: 'Take 1 tablet with breakfast and 1 tablet with dinner. Keeps pulse steady.',
        datePrescribed: '2026-05-20',
        prescribingDoctor: 'Dr. Marcus Vance, MD',
        refillsRemaining: 3,
        warnings: ['Do not stop abruptly without physician approval']
      }
    ],
    scanHistory: [],
    clinicalNotes: [
      {
        id: 'note-2',
        date: '2026-10-18',
        author: 'Dr. Marcus Vance, MD',
        content: 'INR last checked 2.4 (therapeutic target 2.0-3.0). Emphasized consistent dietary Vitamin K intake. Advised son Robert that Arthur must never receive OTC pain pills like Motrin or Aleve.',
        caregiverAlert: 'CRITICAL: No NSAIDs or Aspirin without cardiology sign-off. High hemorrhage risk.'
      }
    ],
    qaHistory: []
  },
  {
    id: 'pat-103',
    name: 'Eleanor Vance',
    age: 74,
    gender: 'Female',
    dob: '1952-09-03',
    avatarColor: '#7c3aed', // violet-600
    conditions: [
      'Hypothyroidism',
      'Osteopenia (Bone Thinning)',
      'Mild Asthma'
    ],
    allergies: ['Sulfa antibiotics', 'Aspirin (causes wheezing)'],
    emergencyContact: {
      name: 'Claire Vance (Daughter)',
      relationship: 'Daughter',
      phone: '(555) 441-8982'
    },
    primaryDoctor: {
      name: 'Dr. Sarah Harrison, MD',
      clinic: 'Oakridge Geriatric & Family Health',
      phone: '(555) 890-4411'
    },
    activePrescriptions: [
      {
        id: 'rx-6',
        name: 'Levothyroxine',
        genericName: 'Levothyroxine Sodium',
        strength: '50 mcg',
        form: 'Tablet',
        dosage: '1 tablet',
        frequency: 'Every morning on an empty stomach',
        instructions: 'Take first thing in the morning with plain water. Wait 60 minutes before eating breakfast or taking calcium/iron.',
        datePrescribed: '2026-04-10',
        prescribingDoctor: 'Dr. Sarah Harrison, MD',
        refillsRemaining: 5,
        warnings: ['Empty stomach only', 'Wait 4 hours before taking calcium pills']
      },
      {
        id: 'rx-7',
        name: 'Alendronate',
        genericName: 'Alendronate Sodium (Fosamax)',
        strength: '70 mg',
        form: 'Tablet',
        dosage: '1 tablet',
        frequency: 'Once weekly on Sunday morning',
        instructions: 'Take on Sunday morning with a full glass of plain water. Remain fully upright (sitting or standing) for 30 minutes.',
        datePrescribed: '2026-03-01',
        prescribingDoctor: 'Dr. Sarah Harrison, MD',
        refillsRemaining: 2,
        warnings: ['Do not lie down for 30 minutes after taking', 'Take with plain water only']
      }
    ],
    scanHistory: [],
    clinicalNotes: [],
    qaHistory: []
  }
];

export interface SampleMedicineCard {
  id: string;
  name: string;
  strength: string;
  category: string;
  description: string;
  isConflictForDorothy: boolean;
  conflictReason?: string;
  svgDataUri: string;
}

// Generate realistic SVG mock medicine boxes for zero-friction testing
function createMedSvg(brand: string, strength: string, color: string, badge: string, subtitle: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260">
    <defs>
      <linearGradient id="boxGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#f8fafc"/>
      </linearGradient>
      <linearGradient id="topBanner" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="${color}"/>
        <stop offset="100%" stop-color="${color}dd"/>
      </linearGradient>
    </defs>
    <rect width="396" height="256" x="2" y="2" rx="16" fill="url(#boxGrad)" stroke="${color}" stroke-width="4"/>
    <rect width="396" height="65" x="2" y="2" rx="16" fill="url(#topBanner)"/>
    <rect width="396" height="20" x="2" y="47" fill="url(#topBanner)"/>
    <text x="24" y="42" fill="#ffffff" font-family="Arial, sans-serif" font-size="22" font-weight="bold">${brand}</text>
    <rect x="290" y="16" width="86" height="32" rx="8" fill="#ffffff" opacity="0.9"/>
    <text x="333" y="38" fill="${color}" font-family="Arial, sans-serif" font-size="14" font-weight="bold" text-anchor="middle">${badge}</text>
    
    <text x="24" y="112" fill="#0f172a" font-family="Arial, sans-serif" font-size="28" font-weight="900">${brand} ${strength}</text>
    <text x="24" y="142" fill="#475569" font-family="Arial, sans-serif" font-size="15" font-weight="600">${subtitle}</text>
    
    <line x1="24" y1="165" x2="376" y2="165" stroke="#e2e8f0" stroke-width="2"/>
    
    <rect x="24" y="180" width="100" height="28" rx="6" fill="#f1f5f9"/>
    <text x="74" y="199" fill="#334155" font-family="Arial, sans-serif" font-size="12" font-weight="bold" text-anchor="middle">100 TABLETS</text>

    <rect x="134" y="180" width="110" height="28" rx="6" fill="#f1f5f9"/>
    <text x="189" y="199" fill="#334155" font-family="Arial, sans-serif" font-size="12" font-weight="bold" text-anchor="middle">NDC 0054-219</text>

    <rect x="254" y="180" width="122" height="28" rx="6" fill="#f1f5f9"/>
    <text x="315" y="199" fill="#334155" font-family="Arial, sans-serif" font-size="12" font-weight="bold" text-anchor="middle">EXP: 11/2028</text>

    <text x="24" y="235" fill="#64748b" font-family="Arial, sans-serif" font-size="11">TAMPER EVIDENT • STORE AT 20°C TO 25°C • KEEP OUT OF REACH OF CHILDREN</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const SAMPLE_MEDICATION_BOXES: SampleMedicineCard[] = [
  {
    id: 'sample-ibuprofen',
    name: 'Advil (Ibuprofen)',
    strength: '200 mg',
    category: 'Over-The-Counter Pain Reliever (NSAID)',
    description: 'Pain Reliever / Fever Reducer coated tablets',
    isConflictForDorothy: true,
    conflictReason: 'Severe conflict with Dorothy\'s Lisinopril & kidney health! Spikes BP & damages kidneys.',
    svgDataUri: createMedSvg('Advil (Ibuprofen)', '200 mg', '#dc2626', 'OTC NSAID', 'Pain Reliever & Fever Reducer Coated Tablets')
  },
  {
    id: 'sample-lisinopril',
    name: 'Lisinopril Tablets',
    strength: '20 mg',
    category: 'Blood Pressure (ACE Inhibitor)',
    description: 'Prescription blood pressure medication (Matches Dorothy\'s chart)',
    isConflictForDorothy: false,
    svgDataUri: createMedSvg('Lisinopril', '20 mg', '#0d9488', 'Rx Only', 'Blood Pressure & Heart Protector Tablets USP')
  },
  {
    id: 'sample-warfarin',
    name: 'Coumadin (Warfarin)',
    strength: '5 mg',
    category: 'Anticoagulant (Blood Thinner)',
    description: 'Prescription blood clot prevention scored tablets',
    isConflictForDorothy: false,
    conflictReason: 'Requires INR monitoring and strict consistency with dietary leafy greens.',
    svgDataUri: createMedSvg('Coumadin (Warfarin)', '5 mg', '#ea580c', 'Rx Only', 'Anticoagulant Blood Thinner Scored Tablets')
  },
  {
    id: 'sample-amoxicillin',
    name: 'Amoxicillin Capsules',
    strength: '500 mg',
    category: 'Antibiotic (Penicillin class)',
    description: 'Bacterial infection antibiotic capsules',
    isConflictForDorothy: true,
    conflictReason: 'CRITICAL ALLERGY ALERT: Dorothy has a documented Penicillin allergy (causes hives)!',
    svgDataUri: createMedSvg('Amoxicillin', '500 mg', '#7c3aed', 'Rx Only', 'Antibiotic Capsules USP • Finish Full Course')
  },
  {
    id: 'sample-metformin',
    name: 'Metformin ER',
    strength: '500 mg',
    category: 'Type 2 Diabetes (Biguanide)',
    description: 'Blood sugar control extended-release tablets',
    isConflictForDorothy: false,
    svgDataUri: createMedSvg('Metformin ER', '500 mg', '#2563eb', 'Rx Only', 'Extended-Release Blood Sugar Support')
  }
];
