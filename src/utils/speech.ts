// Web Speech API text-to-speech and speech-to-text utilities

class VoiceAssistant {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isSpeakingState = false;
  private isPausedState = false;
  private listeners: Set<(speaking: boolean, paused: boolean) => void> = new Set();

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
    }
  }

  public subscribe(callback: (speaking: boolean, paused: boolean) => void): () => void {
    this.listeners.add(callback);
    callback(this.isSpeakingState, this.isPausedState);
    return () => {
      this.listeners.delete(callback);
    };
  }

  private notify() {
    this.listeners.forEach((cb) => cb(this.isSpeakingState, this.isPausedState));
  }

  public speak(
    text: string,
    options?: {
      rate?: number; // 0.8 to 1.0
      pitch?: number;
      onComplete?: () => void;
      onError?: (err: any) => void;
    }
  ) {
    if (!this.synth) {
      console.warn('Speech synthesis is not supported on this browser.');
      options?.onError?.('Speech synthesis not supported');
      return;
    }

    // Cancel any previous speaking
    this.stop();

    if (!text.trim()) return;

    // Filter out complex symbols for cleaner vocalization
    const sanitizedText = text
      .replace(/[*_#`~]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    const utterance = new SpeechSynthesisUtterance(sanitizedText);
    utterance.rate = options?.rate || 0.88; // gentle, comforting pace for elderly ears
    utterance.pitch = options?.pitch || 1.0;
    utterance.lang = 'en-US';

    // Pick a warm natural voice if available
    const voices = this.synth.getVoices();
    const naturalVoice = voices.find(
      (v) =>
        (v.name.includes('Natural') ||
          v.name.includes('Google') ||
          v.name.includes('Samantha') ||
          v.name.includes('Daniel') ||
          v.name.includes('Karen')) &&
        v.lang.startsWith('en')
    );
    if (naturalVoice) {
      utterance.voice = naturalVoice;
    }

    utterance.onstart = () => {
      this.isSpeakingState = true;
      this.isPausedState = false;
      this.notify();
    };

    utterance.onend = () => {
      this.isSpeakingState = false;
      this.isPausedState = false;
      this.notify();
      options?.onComplete?.();
    };

    utterance.onerror = (e) => {
      console.error('Speech synthesis error:', e);
      this.isSpeakingState = false;
      this.isPausedState = false;
      this.notify();
      options?.onError?.(e);
    };

    this.currentUtterance = utterance;
    this.synth.speak(utterance);
  }

  public pause() {
    if (this.synth && this.isSpeakingState && !this.isPausedState) {
      this.synth.pause();
      this.isPausedState = true;
      this.notify();
    }
  }

  public resume() {
    if (this.synth && this.isPausedState) {
      this.synth.resume();
      this.isPausedState = false;
      this.notify();
    }
  }

  public stop() {
    if (this.synth) {
      this.synth.cancel();
      this.isSpeakingState = false;
      this.isPausedState = false;
      this.notify();
    }
  }

  public isSpeaking(): boolean {
    return this.isSpeakingState;
  }

  public isPaused(): boolean {
    return this.isPausedState;
  }
}

export const voiceAssistant = new VoiceAssistant();

// Voice-to-Text Speech Recognition Wrapper
export function createSpeechRecognizer(
  onResult: (transcript: string) => void,
  onError?: (error: string) => void,
  onEnd?: () => void
) {
  if (typeof window === 'undefined') return null;

  const SpeechRecognitionClass =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  if (!SpeechRecognitionClass) {
    return null;
  }

  try {
    const recognition = new SpeechRecognitionClass();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      const transcript = event.results[0]?.[0]?.transcript || '';
      onResult(transcript);
    };

    recognition.onerror = (event: any) => {
      onError?.(event.error || 'Speech recognition error');
    };

    recognition.onend = () => {
      onEnd?.();
    };

    return recognition;
  } catch (err) {
    console.warn('Speech recognition could not be initialized:', err);
    return null;
  }
}
