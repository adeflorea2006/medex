import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  Upload, 
  Sparkles, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  Box, 
  Volume2, 
  X,
  FileImage,
  Zap,
  RotateCcw
} from 'lucide-react';
import { AccessibilitySettings, MedicationScanResult, Patient } from '../../types';
import { SAMPLE_MEDICATION_BOXES, SampleMedicineCard } from '../../data/mockPatients';
import { voiceAssistant } from '../../utils/speech';

interface MedicationScannerProps {
  activePatient: Patient;
  a11y: AccessibilitySettings;
  onScanComplete: (result: MedicationScanResult) => void;
  isScanning: boolean;
  setIsScanning: (scanning: boolean) => void;
}

export const MedicationScanner: React.FC<MedicationScannerProps> = ({
  activePatient,
  a11y,
  onScanComplete,
  isScanning,
  setIsScanning,
}) => {
  const [scanMethod, setScanMethod] = useState<'camera' | 'upload' | 'samples'>('samples');
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [selectedFilePreview, setSelectedFilePreview] = useState<string | null>(null);
  const [selectedMimeType, setSelectedMimeType] = useState<string>('image/jpeg');
  const [scanStatusText, setScanStatusText] = useState<string>('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Stop camera when unmounting or switching tabs
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError(null);
    try {
      stopCamera();
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
      voiceAssistant.speak('Camera is ready. Hold your medicine box inside the box and tap Capture Photo.', {
        rate: a11y.speechRate,
      });
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError(
        'Could not access camera. Please check camera permissions, or select "Upload Photo" or "Pick a Sample Box" below.'
      );
      setCameraActive(false);
    }
  };

  const captureCameraPhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

    stopCamera();
    setSelectedFilePreview(dataUrl);
    setSelectedMimeType('image/jpeg');
    processScan(dataUrl, 'image/jpeg', 'Live Camera Snapshot');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const mime = file.type || 'image/jpeg';
    setSelectedMimeType(mime);

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setSelectedFilePreview(result);
      processScan(result, mime, file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleSampleBoxSelect = (sample: SampleMedicineCard) => {
    setSelectedFilePreview(sample.svgDataUri);
    setSelectedMimeType('image/svg+xml');
    processScan(sample.svgDataUri, 'image/svg+xml', `${sample.name} ${sample.strength}`);
  };

  const processScan = async (base64Img: string, mime: string, textHint: string) => {
    setIsScanning(true);
    setScanStatusText('Examining medicine label with Gemini Vision & verifying drug safety...');

    try {
      const response = await fetch('/api/scan-medication', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64Img,
          mimeType: mime,
          textHint: textHint,
          activePrescriptions: activePatient.activePrescriptions,
          patientInfo: {
            name: activePatient.name,
            age: activePatient.age,
            conditions: activePatient.conditions,
            allergies: activePatient.allergies,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned error ${response.status}`);
      }

      const resData = await response.json();
      if (!resData.success || !resData.data) {
        throw new Error('Failed to parse medication details');
      }

      const scanResult: MedicationScanResult = {
        id: `scan-${Date.now()}`,
        brandName: resData.data.brandName || 'Medication',
        strength: resData.data.strength || '',
        form: resData.data.form || 'Tablet',
        purpose: resData.data.purpose || 'Helps manage your health condition.',
        dosageAndTiming: resData.data.dosageAndTiming || 'Take as instructed on the label.',
        criticalWarnings: resData.data.criticalWarnings || [],
        dietaryRestrictions: resData.data.dietaryRestrictions || [],
        conflictCheck: resData.data.conflictCheck || {
          hasConflict: false,
          severity: 'none',
          conflictTitle: 'No Conflicts Found',
          conflictExplanation: 'Safe to take with current medications.',
          doctorActionRequired: 'Follow standard directions.',
        },
        fullPlainSummary: resData.data.fullPlainSummary || '',
        confidence: resData.data.confidence || 'high',
        rawExtractedText: resData.data.rawExtractedText || textHint,
        scannedAt: new Date().toISOString(),
        imageThumbnail: base64Img,
        patientId: activePatient.id,
      };

      onScanComplete(scanResult);

      // Audio notification of scan completion
      if (scanResult.conflictCheck.hasConflict) {
        voiceAssistant.speak(
          `Warning! Important safety conflict detected for ${scanResult.brandName}. Please do not take this pill until you check with Dr. Harrison's clinic.`,
          { rate: a11y.speechRate }
        );
      } else {
        voiceAssistant.speak(
          `Scan complete for ${scanResult.brandName}. Purpose: ${scanResult.purpose}`,
          { rate: a11y.speechRate }
        );
      }
    } catch (err: any) {
      console.error('Scan error:', err);
      setScanStatusText('Could not complete scan. Please try again or pick a sample box.');
      setIsScanning(false);
    }
  };

  return (
    <div
      className={`rounded-2xl border transition-all p-6 sm:p-8 ${
        a11y.highContrast
          ? 'bg-slate-900 border-amber-400 text-amber-200'
          : 'bg-white border-slate-200 shadow-sm'
      }`}
    >
      {/* Header instructions for Senior Accessibility */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-amber-400/30">
        <div>
          <h2
            className={`font-black tracking-tight ${
              a11y.fontSize === 'jumbo'
                ? 'text-3xl sm:text-4xl'
                : a11y.fontSize === 'xl'
                ? 'text-2xl sm:text-3xl'
                : 'text-xl sm:text-2xl'
            } ${a11y.highContrast ? 'text-amber-300' : 'text-slate-900'}`}
          >
            Scan Any Medicine Box or Leaflet
          </h2>
          <p
            className={`mt-1 font-medium ${
              a11y.highContrast ? 'text-amber-200/90' : 'text-slate-600'
            } ${a11y.fontSize === 'jumbo' ? 'text-xl' : 'text-base sm:text-lg'}`}
          >
            We translate small medical print into easy 4th-grade words and check if it conflicts with{' '}
            <span className="font-bold underline decoration-teal-500 underline-offset-4">
              {activePatient.name}&apos;s active medicines
            </span>
            .
          </p>
        </div>

        {/* Read directions button */}
        <button
          onClick={() =>
            voiceAssistant.speak(
              `To scan your medicine, choose one of the three options below: Open Camera to snap a picture, Upload Photo, or click a Sample Box to test instantly.`,
              { rate: a11y.speechRate }
            )
          }
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border font-bold text-sm shrink-0 transition-colors ${
            a11y.highContrast
              ? 'bg-amber-400/20 border-amber-400 text-amber-300 hover:bg-amber-400/30'
              : 'bg-teal-50 border-teal-200 text-teal-800 hover:bg-teal-100'
          }`}
          title="Listen to instructions out loud"
        >
          <Volume2 className="w-5 h-5 text-teal-600 dark:text-amber-300" />
          <span>Read Instructions</span>
        </button>
      </div>

      {/* Method Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-6">
        <button
          onClick={() => {
            setScanMethod('samples');
            stopCamera();
          }}
          className={`p-4 rounded-xl border-2 text-left font-bold flex items-center gap-3 transition-all ${
            scanMethod === 'samples'
              ? a11y.highContrast
                ? 'border-amber-400 bg-amber-400/20 text-white shadow-md'
                : 'border-teal-600 bg-teal-50/70 text-teal-900 shadow-sm'
              : a11y.highContrast
              ? 'border-slate-700 bg-slate-800 text-amber-300 hover:border-amber-400/50'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white hover:border-slate-300'
          }`}
        >
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
              scanMethod === 'samples'
                ? a11y.highContrast
                  ? 'bg-amber-400 text-slate-950 font-black'
                  : 'bg-teal-600 text-white'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            <Box className="w-6 h-6" />
          </div>
          <div>
            <div className="text-base font-extrabold">1. Pick a Sample Box</div>
            <div className="text-xs opacity-80">Test right now with real pills</div>
          </div>
        </button>

        <button
          onClick={() => {
            setScanMethod('camera');
            startCamera();
          }}
          className={`p-4 rounded-xl border-2 text-left font-bold flex items-center gap-3 transition-all ${
            scanMethod === 'camera'
              ? a11y.highContrast
                ? 'border-amber-400 bg-amber-400/20 text-white shadow-md'
                : 'border-teal-600 bg-teal-50/70 text-teal-900 shadow-sm'
              : a11y.highContrast
              ? 'border-slate-700 bg-slate-800 text-amber-300 hover:border-amber-400/50'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white hover:border-slate-300'
          }`}
        >
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
              scanMethod === 'camera'
                ? a11y.highContrast
                  ? 'bg-amber-400 text-slate-950 font-black'
                  : 'bg-teal-600 text-white'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            <Camera className="w-6 h-6" />
          </div>
          <div>
            <div className="text-base font-extrabold">2. Open Live Camera</div>
            <div className="text-xs opacity-80">Hold pill box to webcam</div>
          </div>
        </button>

        <button
          onClick={() => {
            setScanMethod('upload');
            stopCamera();
            if (fileInputRef.current) fileInputRef.current.click();
          }}
          className={`p-4 rounded-xl border-2 text-left font-bold flex items-center gap-3 transition-all ${
            scanMethod === 'upload'
              ? a11y.highContrast
                ? 'border-amber-400 bg-amber-400/20 text-white shadow-md'
                : 'border-teal-600 bg-teal-50/70 text-teal-900 shadow-sm'
              : a11y.highContrast
              ? 'border-slate-700 bg-slate-800 text-amber-300 hover:border-amber-400/50'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white hover:border-slate-300'
          }`}
        >
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
              scanMethod === 'upload'
                ? a11y.highContrast
                  ? 'bg-amber-400 text-slate-950 font-black'
                  : 'bg-teal-600 text-white'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            <Upload className="w-6 h-6" />
          </div>
          <div>
            <div className="text-base font-extrabold">3. Upload Photo</div>
            <div className="text-xs opacity-80">Choose photo from phone/PC</div>
          </div>
        </button>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept="image/*"
        className="hidden"
      />

      {/* SCANNING PROGRESS OVERLAY */}
      {isScanning && (
        <div
          className={`my-6 p-8 rounded-2xl border-2 flex flex-col items-center justify-center text-center animate-pulse ${
            a11y.highContrast
              ? 'bg-amber-400/10 border-amber-400 text-amber-300'
              : 'bg-teal-50 border-teal-400 text-teal-950'
          }`}
        >
          <RefreshCw className="w-12 h-12 animate-spin text-teal-600 dark:text-amber-300 mb-4" />
          <h3 className="text-2xl font-black">Reading Your Medicine Carefully...</h3>
          <p className="mt-2 text-base font-semibold max-w-md">{scanStatusText}</p>
          <div className="mt-4 flex items-center gap-2 text-sm font-bold opacity-80">
            <Sparkles className="w-4 h-4" />
            <span>Cross-checking active chart for {activePatient.name}</span>
          </div>
        </div>
      )}

      {/* TAB CONTENT 1: SAMPLE BOXES (Instant Zero Friction) */}
      {!isScanning && scanMethod === 'samples' && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-amber-400">
              Click any medication box below to test Gemini Multimodal Vision &amp; Conflict Checking:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SAMPLE_MEDICATION_BOXES.map((sample) => {
              const isWarningForCurrent =
                activePatient.id === 'pat-101' && sample.isConflictForDorothy;

              return (
                <button
                  key={sample.id}
                  onClick={() => handleSampleBoxSelect(sample)}
                  className={`group relative rounded-xl border-2 p-3 text-left transition-all hover:scale-[1.02] flex flex-col justify-between ${
                    isWarningForCurrent
                      ? a11y.highContrast
                        ? 'border-red-400 bg-red-950/40 hover:border-red-300'
                        : 'border-red-300 bg-red-50/60 hover:border-red-500'
                      : a11y.highContrast
                      ? 'border-slate-700 bg-slate-800/80 hover:border-amber-400'
                      : 'border-slate-200 bg-white hover:border-teal-500 shadow-xs'
                  }`}
                >
                  <div className="overflow-hidden rounded-lg border border-slate-200 mb-2.5 bg-slate-100">
                    <img
                      src={sample.svgDataUri}
                      alt={sample.name}
                      className="w-full h-36 object-contain"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-extrabold text-lg text-slate-900 dark:text-amber-200">
                        {sample.name}
                      </span>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-sm bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-amber-300">
                        {sample.strength}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                      {sample.category}
                    </p>

                    {isWarningForCurrent && (
                      <div className="mt-2 text-xs font-bold text-red-600 dark:text-red-400 flex items-center gap-1.5 bg-red-100 dark:bg-red-950/80 px-2 py-1 rounded-md">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span className="line-clamp-1">Conflict test for Dorothy!</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs font-bold text-teal-700 dark:text-amber-300 group-hover:underline">
                    <span>Scan this box</span>
                    <Zap className="w-3.5 h-3.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: LIVE CAMERA */}
      {!isScanning && scanMethod === 'camera' && (
        <div className="flex flex-col items-center">
          {cameraError ? (
            <div className="w-full p-6 rounded-xl bg-amber-500/10 border-2 border-amber-500 text-center my-4">
              <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-2" />
              <p className="font-bold text-lg">{cameraError}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button
                  onClick={startCamera}
                  className="px-5 py-2.5 rounded-xl bg-teal-600 text-white font-bold hover:bg-teal-700 flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" /> Try Camera Again
                </button>
                <button
                  onClick={() => setScanMethod('samples')}
                  className="px-5 py-2.5 rounded-xl border-2 border-slate-400 font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Use Sample Boxes Instead
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-2xl relative rounded-2xl overflow-hidden border-4 border-slate-800 bg-black aspect-video flex items-center justify-center shadow-xl">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />

              {/* Viewfinder Target Overlay */}
              <div className="absolute inset-8 border-2 border-dashed border-teal-400 rounded-xl pointer-events-none flex flex-col justify-between p-3 bg-teal-500/5">
                <div className="text-center bg-black/60 backdrop-blur-xs text-white text-xs sm:text-sm font-bold py-1 px-3 rounded-full mx-auto">
                  Align Medication Box or Prescription Label Inside
                </div>
                <div className="flex justify-between text-teal-300 text-xs font-mono">
                  <span>[FRONT OR BACK]</span>
                  <span>[KEEP STEADY]</span>
                </div>
              </div>

              {/* Controls Footer */}
              <div className="absolute bottom-4 left-0 right-0 flex justify-center items-center gap-4 px-4">
                <button
                  onClick={captureCameraPhoto}
                  className="px-8 py-3.5 rounded-full bg-teal-500 hover:bg-teal-400 active:scale-95 text-slate-950 font-black text-lg sm:text-xl shadow-2xl flex items-center gap-3 transition-transform border-2 border-white"
                >
                  <Camera className="w-6 h-6" />
                  <span>Take Photo &amp; Explain</span>
                </button>

                <button
                  onClick={stopCamera}
                  className="p-3 rounded-full bg-black/70 hover:bg-black text-white border border-white/40"
                  title="Close Camera"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT 3: UPLOAD */}
      {!isScanning && scanMethod === 'upload' && (
        <div
          onClick={() => fileInputRef.current?.click()}
          className={`border-3 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
            a11y.highContrast
              ? 'border-amber-400 hover:bg-amber-400/10 text-amber-200'
              : 'border-slate-300 hover:border-teal-500 hover:bg-teal-50/40 text-slate-700'
          }`}
        >
          <div className="w-16 h-16 rounded-full bg-teal-100 dark:bg-amber-400/20 flex items-center justify-center mx-auto mb-4 text-teal-700 dark:text-amber-300">
            <Upload className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-black">Choose a Photo of Medicine Box or Leaflet</h3>
          <p className="mt-2 text-base font-medium opacity-80">
            Supports JPG, PNG, WEBP from your phone camera or computer.
          </p>
          <button
            type="button"
            className="mt-6 px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-base shadow-sm inline-flex items-center gap-2"
          >
            <FileImage className="w-5 h-5" />
            <span>Select Image File</span>
          </button>
        </div>
      )}
    </div>
  );
};
