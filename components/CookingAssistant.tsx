import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GoogleGenAI, LiveSession, Modality, LiveServerMessage, Blob as GenaiBlob } from '@google/genai';
import type { FullRecipe } from '../types';
import { textToSpeech, decode, decodeAudioData, encode } from '../services/geminiService';

// Icons
const MicIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
);
const VolumeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
);
const PrevIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="19 20 9 12 19 4 19 20"></polygon><line x1="5" y1="19" x2="5" y2="5"></line></svg>
);
const NextIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 4 15 12 5 20 5 4"></polygon><line x1="19" y1="5" x2="19" y2="19"></line></svg>
);

interface CookingAssistantProps {
  recipe: FullRecipe;
}

const CookingAssistant: React.FC<CookingAssistantProps> = ({ recipe }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const sessionRef = useRef<Promise<LiveSession> | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);

  const nextStep = useCallback(() => {
    setCurrentStep((prev) => Math.min(prev + 1, recipe.instructions.length - 1));
  }, [recipe.instructions.length]);

  const prevStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  }, []);

  const repeatStep = useCallback(() => {
    speakInstruction(recipe.instructions[currentStep]);
  }, [currentStep, recipe.instructions]);

  const speakInstruction = useCallback(async (text: string) => {
    if (isSpeaking) return;
    setIsSpeaking(true);
    try {
      const audioData = await textToSpeech(text);
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      const audioContext = audioContextRef.current;
      const decodedData = decode(audioData);
      const buffer = await decodeAudioData(decodedData, audioContext, 24000, 1);
      const source = audioContext.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContext.destination);
      source.start();
      source.onended = () => setIsSpeaking(false);
    } catch (error) {
      console.error('Error with text-to-speech:', error);
      setIsSpeaking(false);
    }
  }, [isSpeaking]);

  const handleCommand = useCallback((command: string) => {
    console.log('Voice command received:', command);
    if (command.includes('next')) {
      nextStep();
    } else if (command.includes('previous') || command.includes('back')) {
      prevStep();
    } else if (command.includes('repeat')) {
      repeatStep();
    }
  }, [nextStep, prevStep, repeatStep]);

  const stopListening = useCallback(() => {
    if (sessionRef.current) {
        sessionRef.current.then(session => session.close());
        sessionRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    if(scriptProcessorRef.current) {
        scriptProcessorRef.current.disconnect();
        scriptProcessorRef.current = null;
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(async () => {
    if (isListening) return;
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      setIsListening(true);
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 16000});

      sessionRef.current = ai.live.connect({
          model: 'gemini-2.5-flash-native-audio-preview-09-2025',
          config: {
              inputAudioTranscription: {},
          },
          callbacks: {
              onopen: () => {
                  console.log("Live session opened.");
                  const source = inputAudioContext.createMediaStreamSource(stream);
                  const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
                  scriptProcessorRef.current = scriptProcessor;

                  scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                      const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                      const pcmBlob: GenaiBlob = {
                        data: encode(new Uint8Array(Int16Array.from(inputData, (n) => n * 32768).buffer)),
                        mimeType: 'audio/pcm;rate=16000',
                      };

                      if (sessionRef.current) {
                          sessionRef.current.then((session) => {
                              session.sendRealtimeInput({ media: pcmBlob });
                          });
                      }
                  };
                  source.connect(scriptProcessor);
                  scriptProcessor.connect(inputAudioContext.destination);
              },
              onmessage: (message: LiveServerMessage) => {
                const transcript = message.serverContent?.inputTranscription?.text.toLowerCase();
                if (transcript) {
                    handleCommand(transcript);
                }
              },
              onerror: (e: ErrorEvent) => console.error("Live session error:", e),
              onclose: (e: CloseEvent) => console.log("Live session closed."),
          }
      });
    } catch (error) {
      console.error('Failed to start listening:', error);
      setIsListening(false);
    }
  }, [isListening, handleCommand]);
  
  const toggleListening = () => {
      if (isListening) {
          stopListening();
      } else {
          startListening();
      }
  };

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);
  
  return (
    <div className="flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto bg-white/90 backdrop-blur-sm p-6 md:p-8 rounded-2xl shadow-xl">
      {/* Left Panel - Ingredients */}
      <aside className="w-full lg:w-1/3 xl:w-1/4 lg:border-r lg:pr-8 border-gray-200">
        <h3 className="text-2xl font-bold mb-4 border-b pb-2 text-[#4A6B3F] font-['Poppins']">Ingredients</h3>
        <ul className="space-y-2.5 text-gray-700">
          {recipe.ingredients.map((ing, index) => (
            <li key={index} className="flex items-center">
                <span className="font-semibold mr-2">{`${ing.quantity} ${ing.unit}`}</span>
                <span>{ing.name}</span>
            </li>
          ))}
        </ul>
        <h3 className="text-2xl font-bold mt-8 mb-4 border-b pb-2 text-[#4A6B3F] font-['Poppins']">Substitutions</h3>
        <ul className="space-y-2 text-gray-700 list-disc list-inside">
            {recipe.substitutions.length > 0 ? recipe.substitutions.map((sub, index) => <li key={index}>{sub}</li>) : <li>None suggested.</li>}
        </ul>
      </aside>

      {/* Right Panel - Instructions */}
      <main className="w-full lg:w-2/3 xl:w-3/4">
        <h2 className="text-3xl md:text-4xl font-bold text-[#D95D00] mb-2 font-['Poppins']">{recipe.name}</h2>
        <p className="text-gray-600 mb-6">{recipe.description}</p>
        
        <div className="bg-[#FDF2E2] p-6 rounded-lg mb-6 min-h-[200px] flex flex-col justify-center shadow-inner">
            <p className="text-gray-500 font-semibold mb-2 tracking-wide">STEP {currentStep + 1} OF {recipe.instructions.length}</p>
            <p className="text-xl md:text-2xl text-gray-800 leading-relaxed">{recipe.instructions[currentStep]}</p>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button onClick={prevStep} disabled={currentStep === 0} className="p-4 rounded-full bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"><PrevIcon className="h-6 w-6 text-gray-700" /></button>
            <button
                onClick={toggleListening}
                className={`p-5 rounded-full transition-all duration-300 shadow-lg ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                aria-label={isListening ? 'Stop listening' : 'Start listening for voice commands'}
            >
                <MicIcon className="h-8 w-8" />
            </button>
            <button onClick={() => speakInstruction(recipe.instructions[currentStep])} disabled={isSpeaking} className="p-4 rounded-full bg-gray-200 hover:bg-gray-300 disabled:opacity-50 transition-colors" aria-label="Read step aloud">
                <VolumeIcon className="h-6 w-6 text-gray-700" />
            </button>
            <button onClick={nextStep} disabled={currentStep === recipe.instructions.length - 1} className="p-4 rounded-full bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors" aria-label="Next step"><NextIcon className="h-6 w-6 text-gray-700" /></button>
        </div>
        <p className="text-center text-gray-500 mt-4">
            {isListening ? "Listening for 'Next', 'Previous', or 'Repeat'..." : "Click the mic for hands-free mode"}
        </p>

      </main>
    </div>
  );
};

export default CookingAssistant;