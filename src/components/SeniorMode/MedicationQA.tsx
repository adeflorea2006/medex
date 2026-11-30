import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  Sparkles, 
  HelpCircle, 
  AlertCircle, 
  User, 
  Bot, 
  X,
  RotateCcw
} from 'lucide-react';
import { AccessibilitySettings, MedicationScanResult, Patient, QAMessage } from '../../types';
import { createSpeechRecognizer, voiceAssistant } from '../../utils/speech';

interface MedicationQAProps {
  currentMedication: MedicationScanResult | null;
  activePatient: Patient;
  a11y: AccessibilitySettings;
  onClose?: () => void;
  onAddQAMessage: (msg: QAMessage) => void;
}

const QUICK_QUESTIONS = [
  'Can I take this with milk?',
  'What should I do if I miss a pill?',
  'Should I take this with food or empty stomach?',
  'Will this medicine make me sleepy or dizzy?',
  'Can I drink a glass of wine with this?',
  'What if I have an upset stomach?',
];

export const MedicationQA: React.FC<MedicationQAProps> = ({
  currentMedication,
  activePatient,
  a11y,
  onClose,
  onAddQAMessage,
}) => {
  const [inputQuestion, setInputQuestion] = useState('');
  const [messages, setMessages] = useState<QAMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const speechRecognizerRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Initialize with recent QA from patient chart or default greeting
  useEffect(() => {
    if (activePatient.qaHistory && activePatient.qaHistory.length > 0) {
      setMessages(activePatient.qaHistory.slice(-6));
    } else {
      const medName = currentMedication?.brandName || 'your medication';
      setMessages([
        {
          id: 'welcome-qa',
          sender: 'assistant',
          text: `Hello ${activePatient.name}. I am your medicine companion. Feel free to ask me any question about ${medName} in simple words!`,
          timestamp: new Date().toISOString(),
          medicationName: currentMedication?.brandName,
        },
      ]);
    }
  }, [activePatient.id, currentMedication?.brandName]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Setup speech recognition
  useEffect(() => {
    const recognizer = createSpeechRecognizer(
      (transcript) => {
        setInputQuestion(transcript);
        setIsListeningMic(false);
        handleAsk(transcript);
      },
      (err) => {
        console.warn('Mic error:', err);
        setMicError('Could not hear voice. Please type your question.');
        setIsListeningMic(false);
      },
      () => {
        setIsListeningMic(false);
      }
    );
    speechRecognizerRef.current = recognizer;
  }, [currentMedication, activePatient]);

  const toggleMic = () => {
    if (isListeningMic) {
      speechRecognizerRef.current?.stop();
      setIsListeningMic(false);
    } else {
      setMicError(null);
      try {
        speechRecognizerRef.current?.start();
        setIsListeningMic(true);
        voiceAssistant.speak('I am listening. Please ask your question now.', {
          rate: a11y.speechRate,
        });
      } catch (e) {
        setMicError('Microphone not available on this device.');
      }
    }
  };

  const handleAsk = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || isLoading) return;

    setInputQuestion('');
    const userMsg: QAMessage = {
      id: `msg-${Date.now()}-user`,
      sender: 'patient',
      text: q,
      timestamp: new Date().toISOString(),
      medicationName: currentMedication?.brandName,
    };

    setMessages((prev) => [...prev, userMsg]);
    onAddQAMessage(userMsg);
    setIsLoading(true);

    try {
      const response = await fetch('/api/medication-qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          medication: currentMedication,
          activePrescriptions: activePatient.activePrescriptions,
          patientName: activePatient.name,
        }),
      });

      const data = await response.json();
      const answerText =
        data.answer ||
        'Please check with your doctor or pharmacist to be safe with your medicine schedule.';

      const botMsg: QAMessage = {
        id: `msg-${Date.now()}-bot`,
        sender: 'assistant',
        text: answerText,
        timestamp: new Date().toISOString(),
        medicationName: currentMedication?.brandName,
      };

      setMessages((prev) => [...prev, botMsg]);
      onAddQAMessage(botMsg);

      // Speak answer automatically for senior accessibility
      voiceAssistant.speak(answerText, { rate: a11y.speechRate });
    } catch (err) {
      console.error('QA error:', err);
      const fallbackMsg: QAMessage = {
        id: `msg-${Date.now()}-bot`,
        sender: 'assistant',
        text: 'Always take your medicine with plenty of plain water. If you feel unwell, call your doctor right away.',
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
      voiceAssistant.speak(fallbackMsg.text, { rate: a11y.speechRate });
    } finally {
      setIsLoading(false);
    }
  };

  const speakMessage = (text: string) => {
    voiceAssistant.speak(text, { rate: a11y.speechRate });
  };

  return (
    <div
      className={`rounded-3xl border-2 transition-all p-6 sm:p-8 my-6 ${
        a11y.highContrast
          ? 'bg-slate-900 border-amber-400 text-amber-200'
          : 'bg-white border-slate-200 shadow-md'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-teal-600 dark:bg-amber-400 flex items-center justify-center text-white dark:text-slate-950 font-black">
            <Bot className="w-7 h-7" />
          </div>
          <div>
            <h3
              className={`font-black tracking-tight ${
                a11y.fontSize === 'jumbo' ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
              } ${a11y.highContrast ? 'text-amber-300' : 'text-slate-900'}`}
            >
              Ask a Question About Your Medicine
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
              Clear 2-sentence answers in 4th-grade words. Voice supported.
            </p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
          >
            <X className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Suggested Quick Questions */}
      <div className="my-4">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-amber-400/80 mb-2">
          One-Tap Quick Questions:
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleAsk(q)}
              className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold transition-all text-left ${
                a11y.highContrast
                  ? 'border-amber-400/60 bg-slate-800 text-amber-200 hover:bg-amber-400/20'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-teal-50 hover:border-teal-400 hover:text-teal-900'
              }`}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Conversation Thread */}
      <div className="my-4 space-y-4 max-h-96 overflow-y-auto pr-2">
        {messages.map((m) => {
          const isUser = m.sender === 'patient';
          return (
            <div
              key={m.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
                  isUser
                    ? 'bg-slate-700 text-white'
                    : a11y.highContrast
                    ? 'bg-amber-400 text-slate-950 font-black'
                    : 'bg-teal-600 text-white'
                }`}
              >
                {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>

              <div
                className={`max-w-xl p-4 rounded-2xl border ${
                  isUser
                    ? 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-tr-none'
                    : a11y.highContrast
                    ? 'bg-slate-800 border-amber-400 text-amber-100 rounded-tl-none font-bold'
                    : 'bg-teal-50 border-teal-200 text-teal-950 rounded-tl-none font-semibold'
                }`}
              >
                <p
                  className={`leading-relaxed ${
                    a11y.fontSize === 'jumbo' ? 'text-xl' : 'text-base sm:text-lg'
                  }`}
                >
                  {m.text}
                </p>

                {!isUser && (
                  <div className="mt-2.5 pt-2 border-t border-slate-200/40 dark:border-slate-700 flex items-center justify-between">
                    <button
                      onClick={() => speakMessage(m.text)}
                      className="text-xs font-bold flex items-center gap-1.5 text-teal-700 dark:text-amber-300 hover:underline"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>Read Answer Out Loud</span>
                    </button>
                    <span className="text-xs text-slate-400 font-mono">
                      {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {isLoading && (
          <div className="flex items-center gap-3 text-slate-500 font-bold animate-pulse text-sm">
            <Bot className="w-5 h-5 text-teal-600" />
            <span>MedExplain is formulating your 4th-grade answer...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area with text and voice microphone */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk(inputQuestion);
        }}
        className="mt-4 flex items-center gap-2"
      >
        <div className="relative flex-1">
          <input
            type="text"
            value={inputQuestion}
            onChange={(e) => setInputQuestion(e.target.value)}
            placeholder="Type your question (e.g. Can I take this with milk?)..."
            className={`w-full py-4 pl-4 pr-12 rounded-2xl border-2 font-bold text-base sm:text-lg focus:outline-hidden transition-colors ${
              a11y.highContrast
                ? 'bg-slate-800 border-amber-400 text-white placeholder:text-amber-400/50 focus:border-white'
                : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-teal-600'
            }`}
          />

          {/* Speech-to-text mic inside input */}
          <button
            type="button"
            onClick={toggleMic}
            className={`absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-xl transition-all ${
              isListeningMic
                ? 'bg-red-500 text-white animate-bounce shadow-md'
                : 'text-slate-400 hover:text-teal-600 dark:hover:text-amber-300'
            }`}
            title={isListeningMic ? 'Listening... click to stop' : 'Click to talk using microphone'}
          >
            {isListeningMic ? <Mic className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
        </div>

        <button
          type="submit"
          disabled={!inputQuestion.trim() || isLoading}
          className="px-6 py-4 rounded-2xl bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white font-black text-base sm:text-lg flex items-center gap-2 shadow-sm shrink-0 active:scale-95"
        >
          <Send className="w-5 h-5" />
          <span className="hidden sm:inline">Ask</span>
        </button>
      </form>

      {micError && (
        <div className="mt-2 text-xs font-bold text-amber-500 flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4" />
          <span>{micError}</span>
        </div>
      )}
    </div>
  );
};
