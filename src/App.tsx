/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Camera, 
  Settings, 
  History, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  Maximize2, 
  Upload,
  X,
  Sparkles,
  Loader2,
  Trash2,
  ArrowRight,
  ArrowRightLeft,
  ChevronDown,
  Mic,
  MicOff,
  Delete
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Secure Gemini operations are handled server-side via backend proxy endpoints.

// Constants for Calculator
const KEYS = [
  { value: 'LIMPAR', type: 'extra', color: 'bg-red-600' },
  { value: 'APAGAR', type: 'extra', color: 'bg-zinc-700', isIcon: true },
  { value: '%', type: 'extra', color: 'bg-cyan-600' },
  { value: '÷', type: 'operator', color: 'bg-purple-600' },
  { value: '7', type: 'number', color: 'bg-zinc-800' },
  { value: '8', type: 'number', color: 'bg-zinc-800' },
  { value: '9', type: 'number', color: 'bg-zinc-800' },
  { value: '×', type: 'operator', color: 'bg-rose-500' },
  { value: '4', type: 'number', color: 'bg-zinc-800' },
  { value: '5', type: 'number', color: 'bg-zinc-800' },
  { value: '6', type: 'number', color: 'bg-zinc-800' },
  { value: '-', type: 'operator', color: 'bg-amber-500' },
  { value: '1', type: 'number', color: 'bg-zinc-800' },
  { value: '2', type: 'number', color: 'bg-zinc-800' },
  { value: '3', type: 'number', color: 'bg-zinc-800' },
  { value: '+', type: 'operator', color: 'bg-blue-600' },
  { value: '0', type: 'number', color: 'bg-zinc-800' },
  { value: '.', type: 'number', color: 'bg-zinc-800' },
  { value: '=', type: 'operator', color: 'bg-emerald-500', wide: true },
];

const KEY_NAMES: Record<string, string> = {
  '+': 'mais',
  '-': 'menos',
  '×': 'vezes',
  '÷': 'dividido por',
  '=': 'igual a',
  'LIMPAR': 'limpar',
  'APAGAR': 'apagar',
  '%': 'por cento',
  '.': 'ponto',
  '0': 'zero',
  '1': 'um',
  '2': 'dois',
  '3': 'três',
  '4': 'quatro',
  '5': 'cinco',
  '6': 'seis',
  '7': 'sete',
  '8': 'oito',
  '9': 'nove',
};

export default function App() {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [isVisionMode, setIsVisionMode] = useState(false);
  const [isConverterMode, setIsConverterMode] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [zoomCaps, setZoomCaps] = useState<any>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [selectedSkin, setSelectedSkin] = useState<'classic' | 'android-future' | 'glass' | 'deep-space'>('classic');
  const [isSkinsMenuOpen, setIsSkinsMenuOpen] = useState(false);

  const SKINS = {
    classic: {
      name: 'Clássico Retro',
      bg: 'bg-zinc-950',
      header: 'text-zinc-400',
      screen: 'lcd-bg rounded-[1.5rem] shadow-[inset_0_2px_20px_rgba(0,0,0,0.8),0_0_1px_1px_rgba(255,255,255,0.05)] border-zinc-800',
      screenText: 'font-lcd text-black sharp-lcd-text tracking-[0.1em]',
      screenExp: 'text-black/40 font-lcd tracking-wider',
      keypad: 'bg-zinc-900 border-t border-white/5',
      btnNumber: 'text-white shadow-[0_8px_0_0_rgba(0,0,0,0.6),inset_0_2px_1px_rgba(255,255,255,0.1)] border-t border-white/5',
      btnOperator: 'text-white shadow-[0_8px_0_0_rgba(0,0,0,0.6),inset_0_2px_1px_rgba(255,255,255,0.15)]',
      glow: 'bg-white/5'
    },
    'android-future': {
      name: 'Android Future',
      bg: 'bg-zinc-950',
      header: 'text-blue-400',
      screen: 'bg-[#000814] rounded-2xl border-2 border-zinc-700 shadow-[0_0_50px_rgba(59,130,246,0.1),inset_0_0_30px_rgba(0,0,0,1)]',
      screenText: 'font-future text-blue-400 glow-blue',
      screenExp: 'text-blue-900 font-future',
      keypad: 'metal-panel border-t-4 border-blue-500/20 pt-8',
      btnNumber: 'metal-brushed text-blue-100 rounded-lg border border-white/20 shadow-[0_4px_0_0_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.5)] glow-white active:shadow-none',
      btnOperator: 'text-blue-300 border border-blue-500 shadow-[0_4px_0_0_rgba(29,78,216,0.5)] rounded-lg glow-blue',
      glow: 'bg-blue-600/5'
    },
    glass: {
      name: 'Glassmorphism',
      bg: 'bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900',
      header: 'text-white',
      screen: 'bg-white/10 backdrop-blur-2xl rounded-3xl border border-white/20 shadow-2xl',
      screenText: 'font-sans font-light text-white',
      screenExp: 'text-white/40 font-sans',
      keypad: 'bg-white/5 backdrop-blur-3xl border-t border-white/10 p-6',
      btnNumber: 'text-white border border-white/20 rounded-full shadow-lg backdrop-blur-md',
      btnOperator: 'text-white border border-white/30 rounded-full shadow-xl',
      glow: 'bg-white/20'
    },
    'deep-space': {
      name: 'Deep Space',
      bg: 'bg-[#020205]',
      header: 'text-emerald-500',
      screen: 'bg-black rounded-full border border-emerald-500/20 shadow-[0_0_50px_rgba(16,185,129,0.1)]',
      screenText: 'font-code text-emerald-500 glow-emerald',
      screenExp: 'text-emerald-900 font-code',
      keypad: 'bg-transparent pb-16',
      btnNumber: 'text-emerald-100 rounded-full transition-all border border-emerald-500/10 hover:border-emerald-500/50',
      btnOperator: 'text-black rounded-full font-black shadow-[0_0_20px_rgba(16,185,129,0.4)]',
      glow: 'bg-emerald-500/5'
    }
  };

  const currentSkin = SKINS[selectedSkin];

  // Converter State
  const [convValue, setConvValue] = useState('1');
  const [convFrom, setConvFrom] = useState('cm');
  const [convTo, setConvTo] = useState('in');
  const [convResult, setConvResult] = useState('');

  // Audio Calculations State
  const [audioDelayDist, setAudioDelayDist] = useState('10');
  const [audioDelayTemp, setAudioDelayTemp] = useState('20');

  const [boxWidth, setBoxWidth] = useState('40');
  const [boxHeight, setBoxHeight] = useState('30');
  const [boxDepth, setBoxDepth] = useState('25');
  const [boxThickness, setBoxThickness] = useState('1.5');

  const [audioFreq, setAudioFreq] = useState('1000');

  const [speakerImpedance, setSpeakerImpedance] = useState('4');
  const [speakerVoltage, setSpeakerVoltage] = useState('12');

  const [targetFreq, setTargetFreq] = useState('1000');
  const [crossoverImpedance, setCrossoverImpedance] = useState('8');

  // Computed audio properties
  const speedOfSound = 331.3 + (0.606 * parseFloat(audioDelayTemp || '0'));
  const soundDelayMs = (parseFloat(audioDelayDist || '0') / speedOfSound) * 1000;
  const finalSoundDelay = isNaN(soundDelayMs) ? '0' : soundDelayMs.toFixed(2);
  const finalSpeedOfSound = isNaN(speedOfSound) ? '0' : speedOfSound.toFixed(1);

  const wInt = Math.max(0, parseFloat(boxWidth || '0') - (2 * parseFloat(boxThickness || '0')));
  const hInt = Math.max(0, parseFloat(boxHeight || '0') - (2 * parseFloat(boxThickness || '0')));
  const dInt = Math.max(0, parseFloat(boxDepth || '0') - (2 * parseFloat(boxThickness || '0')));
  const boxLitres = (wInt * hInt * dInt) / 1000;
  const boxCuIn = boxLitres * 61.0237;
  const finalBoxLitres = isNaN(boxLitres) ? '0' : boxLitres.toFixed(2);
  const finalBoxCuIn = isNaN(boxCuIn) ? '0' : boxCuIn.toFixed(1);

  const wlSpeed = 343.4;
  const wlFreqNum = parseFloat(audioFreq || '0');
  const wlMeters = wlFreqNum > 0 ? (wlSpeed / wlFreqNum) : 0;
  const wlCm = wlMeters * 100;
  const wlFt = wlMeters * 3.28084;
  const finalWlMeters = isNaN(wlMeters) ? '0' : wlMeters.toFixed(3);
  const finalWlCm = isNaN(wlCm) ? '0' : wlCm.toFixed(1);
  const finalWlFt = isNaN(wlFt) ? '0' : wlFt.toFixed(2);

  const rPower = parseFloat(speakerImpedance || '4');
  const vPower = parseFloat(speakerVoltage || '0');
  const pWatts = rPower > 0 ? (vPower * vPower) / rPower : 0;
  const finalPowerWatts = isNaN(pWatts) ? '0' : pWatts.toFixed(1);

  const xOverFreq = parseFloat(targetFreq || '1000');
  const xOverImp = parseFloat(crossoverImpedance || '8');
  const capVal = xOverFreq > 0 && xOverImp > 0 ? (1 / (2 * Math.PI * xOverImp * xOverFreq)) * 1000000 : 0;
  const indVal = xOverFreq > 0 && xOverImp > 0 ? (xOverImp / (2 * Math.PI * xOverFreq)) * 1000 : 0;
  const finalCrossoverCap = isNaN(capVal) ? '0' : capVal.toFixed(2);
  const finalCrossoverInd = isNaN(indVal) ? '0' : indVal.toFixed(2);

  // Audio voice speak actions
  const speakDelay = () => {
    speak(`Atraso de som calculado: ${finalSoundDelay} milissegundos para uma distância de ${audioDelayDist} metros, a uma velocidade de som de ${finalSpeedOfSound} metros por segundo.`);
  };

  const speakBox = () => {
    speak(`Volume da caixa de som calculado: ${finalBoxLitres} litros, ou ${finalBoxCuIn} polegadas cúbicas.`);
  };

  const speakWavelength = () => {
    speak(`O comprimento de onda para a frequência de ${audioFreq} Hertz é de ${finalWlMeters} metros.`);
  };

  const speakAudioPower = () => {
    speak(`Potência de áudio calculada: ${finalPowerWatts} watts.`);
  };

  const speakCrossover = () => {
    speak(`Para divisor de frequência Butterworth, utilize um capacitor de ${finalCrossoverCap} microfarads e indutor de ${finalCrossoverInd} milihenries.`);
  };

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Voice Service ---
  const speak = useCallback((text: string) => {
    if (!isSpeaking) return;
    
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.0;
    utterance.volume = 1.0;
    utterance.pitch = 1.0;
    
    window.speechSynthesis.speak(utterance);
  }, [isSpeaking]);

  // --- Voice Input Logic ---
  const handleVoiceInput = useCallback(async () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      speak("O seu navegador não suporta reconhecimento de voz.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'pt-BR';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      speak("Pode falar, estou ouvindo.");
    };

    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      setIsListening(false);
      setIsAnalyzing(true);
      speak(`Você disse: ${transcript}. Calculando.`);

      try {
        const response = await fetch("/api/gemini/speech-to-math", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ transcript }),
        });

        if (!response.ok) {
          throw new Error(`Server status: ${response.status}`);
        }

        const data = await response.json();
        const result = data.text?.trim() || "";
        if (result.toLowerCase().includes('erro')) {
          speak("Não entendi o cálculo. Tente novamente.");
        } else {
          setDisplay(result);
          setExpression(result);
          speak(`O resultado é ${result}`);
        }
      } catch (err) {
        console.error("Gemini error:", err);
        speak("Desculpe, tive um problema ao processar sua voz.");
      } finally {
        setIsAnalyzing(false);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Recognition error: ", event.error);
      setIsListening(false);
      speak("Houve um erro no reconhecimento de voz.");
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  }, [speak]);

  // --- Calculator Logic ---
  const handleKeyPress = (val: string) => {
    // Speak the key name
    const speakValue = KEY_NAMES[val] || val;
    speak(speakValue);

    if (val === 'LIMPAR') {
      setDisplay('0');
      setExpression('');
      return;
    }

    if (val === 'APAGAR') {
      if (expression.length > 0) {
        const newExpr = expression.slice(0, -1);
        setExpression(newExpr);
        setDisplay(newExpr || '0');
      }
      return;
    }

    if (val === '=') {
      try {
        const sanitized = expression.replace(/×/g, '*').replace(/÷/g, '/');
        // eslint-disable-next-line no-eval
        const result = eval(sanitized);
        const resultStr = String(result);
        setDisplay(resultStr);
        setExpression(resultStr);
        setHistory(prev => [expression + ' = ' + resultStr, ...prev.slice(0, 9)]);
        speak(`igual a ${resultStr}`);
      } catch (err) {
        setDisplay('Erro');
        speak('Erro');
      }
      return;
    }

    if (['+', '-', '×', '÷'].includes(val)) {
      setExpression(prev => prev + val);
      return;
    }

    const newExpr = expression === '0' ? val : expression + val;
    setExpression(newExpr);
    setDisplay(newExpr);
  };

  const CONVERSION_DATA = {
    comprimento: {
      name: 'Comprimento',
      units: {
        mm: { name: 'Milímetros', factor: 0.001 },
        cm: { name: 'Centímetros', factor: 0.01 },
        m: { name: 'Metros', factor: 1 },
        km: { name: 'Quilômetros', factor: 1000 },
        in: { name: 'Polegadas', factor: 0.0254 },
        ft: { name: 'Pés', factor: 0.3048 },
        mi: { name: 'Milhas', factor: 1609.34 }
      }
    },
    peso: {
      name: 'Peso / Massa',
      units: {
        mg: { name: 'Miligramas', factor: 0.000001 },
        g: { name: 'Gramas', factor: 0.001 },
        kg: { name: 'Quilos', factor: 1 },
        oz: { name: 'Onças', factor: 0.0283495 },
        lb: { name: 'Libras', factor: 0.453592 },
        t: { name: 'Toneladas', factor: 1000 }
      }
    },
    volume: {
      name: 'Volume',
      units: {
        ml: { name: 'Mililitros', factor: 0.001 },
        l: { name: 'Litros', factor: 1 },
        gal: { name: 'Galões (EUA)', factor: 3.78541 },
        cup: { name: 'Xícaras', factor: 0.24 },
        floz: { name: 'Onças Fluídas', factor: 0.0295735 }
      }
    },
    area: {
      name: 'Área',
      units: {
        m2: { name: 'Metros Quadrados', factor: 1 },
        km2: { name: 'KM Quadrados', factor: 1000000 },
        ft2: { name: 'Pés Quadrados', factor: 0.092903 },
        ac: { name: 'Acres', factor: 4046.86 },
        ha: { name: 'Hectares', factor: 10000 }
      }
    },
    velocidade: {
      name: 'Velocidade',
      units: {
        ms: { name: 'M/s', factor: 1 },
        kmh: { name: 'Km/h', factor: 0.277778 },
        mph: { name: 'Mph', factor: 0.44704 },
        knot: { name: 'Nós', factor: 0.514444 }
      }
    },
    dados: {
      name: 'Dados',
      units: {
        b: { name: 'Bytes', factor: 1 },
        kb: { name: 'KB', factor: 1024 },
        mb: { name: 'MB', factor: 1024 * 1024 },
        gb: { name: 'GB', factor: 1024 * 1024 * 1024 },
        tb: { name: 'TB', factor: Math.pow(1024, 4) }
      }
    },
    tempo: {
      name: 'Tempo',
      units: {
        s: { name: 'Segundos', factor: 1 },
        min: { name: 'Minutos', factor: 60 },
        h: { name: 'Horas', factor: 3600 },
        d: { name: 'Dias', factor: 86400 }
      }
    },
    temperatura: {
      name: 'Temperatura',
      isSpecial: true,
      units: {
        C: { name: 'Celsius' },
        F: { name: 'Fahrenheit' },
        K: { name: 'Kelvin' }
      }
    }
  };

  const performConversion = useCallback(() => {
    const val = parseFloat(convValue);
    if (isNaN(val)) return;

    // Find category
    let categoryKey = '';
    for (const key in CONVERSION_DATA) {
      if ((CONVERSION_DATA as any)[key].units[convFrom]) {
        categoryKey = key;
        break;
      }
    }

    if (!categoryKey) return;
    const category = (CONVERSION_DATA as any)[categoryKey];

    // Check if convTo is in the same category
    if (!category.units[convTo]) {
      setConvResult('Incompatível');
      speak("Unidades incompatíveis para conversão.");
      return;
    }

    let res = 0;
    
    if (category.isSpecial) {
      // Temperature
      if (convFrom === 'C' && convTo === 'F') res = (val * 9/5) + 32;
      else if (convFrom === 'C' && convTo === 'K') res = val + 273.15;
      else if (convFrom === 'F' && convTo === 'C') res = (val - 32) * 5/9;
      else if (convFrom === 'F' && convTo === 'K') res = (val - 32) * 5/9 + 273.15;
      else if (convFrom === 'K' && convTo === 'C') res = val - 273.15;
      else if (convFrom === 'K' && convTo === 'F') res = (val - 273.15) * 9/5 + 32;
      else res = val;
    } else {
      const fromFactor = category.units[convFrom].factor;
      const toFactor = category.units[convTo].factor;
      res = (val * fromFactor) / toFactor;
    }

    const formatted = res.toFixed(6).replace(/\.?0+$/, '');
    setConvResult(formatted);
    speak(`${val} ${category.units[convFrom].name} para ${category.units[convTo].name} é ${formatted}`);
  }, [convValue, convFrom, convTo, speak, CONVERSION_DATA]);

  // --- Vision Logic ---
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        const track = stream.getVideoTracks()[0];
        const capabilities = track.getCapabilities() as any;
        
        if (capabilities.zoom) {
          setZoomCaps({
            min: capabilities.zoom.min,
            max: capabilities.zoom.max,
            step: capabilities.zoom.step
          });
          setZoom(capabilities.zoom.min);
        }
      }
    } catch (err) {
      console.error("Camera error:", err);
    }
  };

  const handleZoom = (direction: 'in' | 'out') => {
    if (!zoomCaps || !videoRef.current?.srcObject) return;
    
    const stream = videoRef.current.srcObject as MediaStream;
    const track = stream.getVideoTracks()[0];
    
    let newZoom = zoom;
    const step = zoomCaps.step || 0.1;
    
    if (direction === 'in') {
      newZoom = Math.min(zoom + step * 5, zoomCaps.max);
    } else {
      newZoom = Math.max(zoom - step * 5, zoomCaps.min);
    }
    
    setZoom(newZoom);
    track.applyConstraints({ advanced: [{ zoom: newZoom }] as any });
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
    }
  };

  const captureSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg');
    setCapturedImage(dataUrl);
    speak("Foto tirada. Clique em calcular para processar.");
  };

  const discardSnapshot = () => {
    setCapturedImage(null);
    speak("Foto descartada.");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setCapturedImage(dataUrl);
      speak("Imagem carregada. Clique em calcular para processar.");
    };
    reader.readAsDataURL(file);
  };

  const captureAndAnalyze = async () => {
    let base64Data = "";
    
    if (capturedImage) {
      base64Data = capturedImage.split(',')[1];
    } else {
      if (!videoRef.current || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(video, 0, 0);
      base64Data = canvas.toDataURL('image/jpeg').split(',')[1];
    }
    
    setIsAnalyzing(true);
    speak("Analisando imagem");

    try {
      const response = await fetch("/api/gemini/analyze-vision", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ base64Data }),
      });

      if (!response.ok) {
        throw new Error(`Server status: ${response.status}`);
      }

      const data = await response.json();
      const result = data.text?.trim() || "";
      if (result.toLowerCase().includes('no math')) {
        speak("Não encontrei matemática nesta imagem");
      } else {
        setDisplay(result);
        setExpression(result);
        speak(`O resultado é ${result}`);
        setIsVisionMode(false);
        setCapturedImage(null);
      }
    } catch (err) {
      console.error("Gemini error:", err);
      speak("Erro ao analisar imagem");
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    if (isVisionMode) startCamera();
    else stopCamera();
    return () => stopCamera();
  }, [isVisionMode]);

  return (
    <div id="calculator-app" className={`h-screen h-[100dvh] flex flex-col ${currentSkin.bg} text-white font-sans overflow-hidden select-none transition-colors duration-500`}>
      
      {/* Header */}
      <header className="flex-none px-4 py-2 flex items-center justify-between z-10 transition-all">
        <h1 className={`text-xl font-bold tracking-tight bg-gradient-to-r ${selectedSkin === 'classic' ? 'from-amber-200 to-amber-500' : selectedSkin === 'android-future' ? 'from-blue-300 to-blue-600' : 'from-white to-white/70'} bg-clip-text text-transparent flex flex-col leading-tight`}>
          <span className="flex items-center gap-2">
            <Sparkles className={`w-5 h-5 ${currentSkin.header}`} />
            İSU - CALCULATOR
          </span>
          <span className={`text-[10px] uppercase tracking-[0.2em] font-medium ${currentSkin.header} opacity-70 ml-7`}>CALCULADORA FALADORA</span>
        </h1>
        <div className="flex items-center gap-2">
          <button 
            id="skins-toggle"
            onClick={() => setIsSkinsMenuOpen(true)}
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
          <button 
            id="converter-toggle"
            onClick={() => setIsConverterMode(!isConverterMode)}
            className={`p-2 rounded-full transition-colors ${isConverterMode ? (selectedSkin === 'classic' ? 'bg-amber-500 text-black' : (selectedSkin === 'android-future' ? 'bg-blue-500 text-black' : 'bg-white/20')) : 'hover:bg-white/10'}`}
          >
            <ArrowRightLeft className="w-5 h-5" />
          </button>
          <button 
            id="speaker-toggle"
            onClick={() => setIsSpeaking(!isSpeaking)}
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
          >
            {isSpeaking ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-zinc-500" />}
          </button>
        </div>
      </header>

      {/* Main Display Area (LCD Screen) */}
      <main className="flex-1 min-h-0 px-6 py-2 flex flex-col justify-center max-h-[40dvh]">
        <div className={`relative p-1.5 ${selectedSkin === 'classic' ? 'bg-[#1a1a1a]' : 'bg-black/40'} rounded-[2rem] shadow-[inset_0_2px_4px_rgba(255,255,255,0.1),0_10px_20px_rgba(0,0,0,0.5)] border-b-4 border-black/40 h-full max-h-[300px]`}>
          <div className={`${currentSkin.screen} px-6 h-full flex flex-col relative group`}>
            {/* Screen Glass Reflection */}
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/10 via-transparent to-black/5 pointer-events-none z-20" />
            <div className="absolute -left-1/4 -top-1/4 w-full h-full bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-[45deg] pointer-events-none z-20 opacity-50" />
            <div className="lcd-glass z-20" />
            
            {/* Sharp Digital Display Area */}
            <div className="flex-1 flex flex-col justify-center items-end py-8 z-30 relative">
              <AnimatePresence mode="wait">
                <motion.div 
                  key={expression}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.8 }}
                  className={`${currentSkin.screenExp} text-sm md:text-base text-right min-h-[1.5rem] z-20 font-bold opacity-60 mb-1`}
                >
                  {expression}
                </motion.div>
              </AnimatePresence>

              <motion.div 
                key="main-display-content"
                animate={{ 
                  fontSize: selectedSkin === 'classic' 
                    ? (display.length > 15 ? '1.2rem' : display.length > 12 ? '1.8rem' : display.length > 8 ? '2.8rem' : '4.2rem')
                    : (display.length > 15 ? '1rem' : display.length > 12 ? '1.4rem' : display.length > 8 ? '2.2rem' : '3.2rem')
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className={`text-right ${currentSkin.screenText} leading-tight break-all font-bold w-full`}
              >
                {display}
              </motion.div>
            </div>
          </div>
        </div>
      </main>

      {/* Keypad or Vision or Converter */}
      <section className={`relative flex-[2.5] min-h-0 ${currentSkin.keypad} rounded-t-[3rem] p-6 pt-2 pb-2 shadow-2xl transition-all duration-500`}>
        <div className="max-w-md mx-auto h-full flex flex-col">
          
          {/* Controls Bar */}
          <div className="flex-none flex justify-between items-center mb-2 px-1 gap-2">
            <button 
              id="vision-toggle"
              onClick={() => setIsVisionMode(true)}
              className="flex-1 flex items-center justify-center gap-2 bg-zinc-800 border-2 border-zinc-700 text-white py-4 rounded-2xl font-black relative transition-all duration-75 active:translate-y-[6px] active:shadow-none shadow-[0_6px_0_0_rgba(0,0,0,1)] text-sm uppercase tracking-wider"
            >
              <Camera className="w-4 h-4 text-amber-500" />
              Modo Visão
            </button>
            <button 
              id="voice-toggle"
              onClick={handleVoiceInput}
              disabled={isListening || isAnalyzing}
              className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-black relative transition-all duration-75 active:translate-y-[6px] active:shadow-none text-sm uppercase tracking-wider border-2 ${isListening ? 'bg-amber-500 text-black border-amber-600 shadow-[0_6px_0_0_rgba(180,83,9,1)]' : 'bg-zinc-800 border-zinc-700 text-white shadow-[0_6px_0_0_rgba(0,0,0,1)]'}`}
            >
              {isListening ? (
                <>
                  <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                  Ouvindo...
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  Comando Voz
                </>
              )}
            </button>
          </div>

          {/* Keypad Grid */}
          <div className="grid grid-cols-4 grid-rows-5 gap-3 flex-1 min-h-0">
            {KEYS.map((key) => (
              <button
                id={`btn-${key.value}`}
                key={key.value}
                onClick={() => handleKeyPress(key.value)}
                className={`
                  ${key.color} 
                  ${key.wide ? 'col-span-2' : ''} 
                  rounded-2xl flex items-center justify-center 
                  active:translate-y-[6px] active:shadow-none
                  transition-all duration-75 
                  relative 
                  ${key.type === 'number' ? `text-5xl font-black ${currentSkin.btnNumber}` : ''}
                  ${key.type === 'operator' ? `text-4xl font-bold ${currentSkin.btnOperator}` : ''}
                  ${key.type === 'extra' ? `${key.value === '%' ? 'text-4xl' : 'text-xl'} font-bold ${currentSkin.btnNumber}` : ''}
                `}
              >
                <span className={key.type === 'number' ? (selectedSkin === 'classic' ? 'drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]' : '') : ''}>
                  {key.value === 'APAGAR' ? <Delete className="w-6 h-6" /> : key.value}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Skins Selection Drawer */}
        <AnimatePresence>
          {isSkinsMenuOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md z-[60] flex items-end"
            >
              <motion.div 
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                className="w-full bg-zinc-900 rounded-t-[2rem] p-8 shadow-2xl border-t border-white/10"
              >
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-black uppercase tracking-tighter italic">Escolha sua Skin</h2>
                  <button onClick={() => setIsSkinsMenuOpen(false)} className="p-2 bg-white/5 rounded-full">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {(Object.keys(SKINS) as Array<keyof typeof SKINS>).map((skinKey) => (
                    <button
                      key={skinKey}
                      onClick={() => {
                        setSelectedSkin(skinKey);
                        setIsSkinsMenuOpen(false);
                      }}
                      className={`p-4 rounded-2xl text-left border-2 transition-all ${selectedSkin === skinKey ? 'border-amber-500 bg-amber-500/10' : 'border-white/5 bg-white/5 hover:bg-white/10'}`}
                    >
                      <div className="font-bold text-lg mb-1">{SKINS[skinKey].name}</div>
                      <div className="flex gap-1">
                        <div className={`w-3 h-3 rounded-full ${SKINS[skinKey].header.split(' ')[0]}`} />
                        <div className={`w-3 h-3 rounded-full ${SKINS[skinKey].bg.split(' ')[0]}`} />
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Vision Overlay */}
        <AnimatePresence>
          {isVisionMode && (
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute inset-0 bg-black z-50 rounded-t-[3rem] overflow-hidden"
            >
              <div className="relative w-full h-full">
                {capturedImage ? (
                  <img src={capturedImage} alt="Captured math" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                )}
                
                {!capturedImage && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-64 h-32 border-2 border-amber-500/50 rounded-2xl flex items-center justify-center bg-black/10 backdrop-blur-[1px]">
                      <div className="w-full text-center text-xs uppercase tracking-widest text-amber-500/70 font-bold">
                        Aponte para o cálculo
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="absolute top-8 left-6 right-6 flex justify-between items-center">
                  <div className="flex gap-4">
                    <button 
                      onClick={() => {
                        setIsVisionMode(false);
                        setCapturedImage(null);
                      }}
                      className="p-3 bg-white/10 rounded-full backdrop-blur-md border border-white/20"
                    >
                      <X className="w-6 h-6" />
                    </button>
                    {!capturedImage && (
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="p-3 bg-white/10 rounded-full backdrop-blur-md border border-white/20"
                      >
                        <Upload className="w-6 h-6" />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 bg-black/40 rounded-full backdrop-blur-md border border-white/10">
                    <div className={`w-2 h-2 rounded-full ${capturedImage ? 'bg-amber-500' : 'bg-red-500 animate-pulse'}`} />
                    <span className="text-xs font-bold uppercase tracking-widest">
                      {capturedImage ? 'Foto Capturada' : 'Câmera Ativa'}
                    </span>
                  </div>
                </div>

                {/* Zoom Controls */}
                {zoomCaps && !capturedImage && (
                  <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col gap-4">
                    <button 
                      onClick={() => handleZoom('in')}
                      className="p-4 bg-black/40 rounded-full backdrop-blur-md border border-white/10 active:scale-90 transition-transform"
                    >
                      <span className="text-2xl font-bold">+</span>
                    </button>
                    <button 
                      onClick={() => handleZoom('out')}
                      className="p-4 bg-black/40 rounded-full backdrop-blur-md border border-white/10 active:scale-90 transition-transform"
                    >
                      <span className="text-2xl font-bold">-</span>
                    </button>
                  </div>
                )}
                {/* Photo Freeze Button - Positioned above the orange rectangle */}
                {!capturedImage && !isAnalyzing && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-[22%] left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 z-50"
                  >
                    <button 
                      onClick={captureSnapshot}
                      className="flex flex-col items-center gap-1 active:scale-95 transition-transform pointer-events-auto"
                    >
                      <div className="p-2.5 bg-black/40 rounded-full backdrop-blur-md border border-white/20 text-white">
                        <Camera className="w-5 h-5" />
                      </div>
                      <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/50">Tirar Foto</span>
                    </button>
                  </motion.div>
                )}

                <div className="absolute bottom-6 left-0 right-0 flex flex-col items-center gap-4">
                  <div className="flex items-center gap-8">
                    {capturedImage && (
                      <button 
                        onClick={discardSnapshot}
                        className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
                      >
                        <div className="p-4 bg-white/10 rounded-full backdrop-blur-md border border-white/20 text-white">
                          <RotateCcw className="w-6 h-6" />
                        </div>
                        <span className="text-[10px] font-bold uppercase text-white/70 tracking-widest">Outra</span>
                      </button>
                    )}

                    <button 
                      id="capture-btn"
                      disabled={isAnalyzing}
                      onClick={captureAndAnalyze}
                      className={`w-16 h-16 rounded-full border-4 border-white flex items-center justify-center relative transition-all active:scale-95 ${isAnalyzing ? 'opacity-50 scale-90' : 'shadow-xl shadow-white/10'}`}
                    >
                      <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                        {isAnalyzing ? (
                          <Loader2 className="w-6 h-6 text-black animate-spin" />
                        ) : (
                          <Maximize2 className="w-6 h-6 text-black" />
                        )}
                      </div>
                    </button>

                    {capturedImage && <div className="w-16" /> /* Layout spacer */}
                  </div>
                  
                  <span className="text-white text-3xl font-bold tracking-[0.2em] drop-shadow-lg">
                    CALCULAR
                  </span>
                </div>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept="image/*" 
                className="hidden" 
              />
              <canvas ref={canvasRef} className="hidden" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Unit Converter Overlay */}
        <AnimatePresence>
          {isConverterMode && (
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="absolute inset-0 bg-zinc-900 z-40 rounded-t-[3rem] p-8 flex flex-col gap-6"
            >
              <div className="flex-none flex justify-between items-center">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <ArrowRightLeft className="text-amber-500" />
                  Conversor
                </h2>
                <button onClick={() => setIsConverterMode(false)} className="p-2 bg-zinc-800 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Container keeping both the normal conversions and technical audio utilities */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-8 scrollbar-thin">
                
                {/* Standard Conversions Part */}
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Valor</label>
                    <input 
                      type="number" 
                      value={convValue}
                      onChange={(e) => setConvValue(e.target.value)}
                      className="w-full bg-zinc-800 p-4 rounded-2xl text-2xl font-bold border border-zinc-700 outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">De</label>
                      <div className="relative">
                        <select 
                          value={convFrom}
                          onChange={(e) => setConvFrom(e.target.value)}
                          className="w-full bg-zinc-800 p-4 rounded-2xl appearance-none outline-none font-medium border border-zinc-700 focus:border-amber-500"
                        >
                          {Object.entries(CONVERSION_DATA).map(([catKey, cat]) => (
                            <optgroup key={catKey} label={cat.name}>
                              {Object.entries(cat.units).map(([unitKey, unit]: [string, any]) => (
                                <option key={unitKey} value={unitKey}>{unit.name}</option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Para</label>
                      <div className="relative">
                        <select 
                          value={convTo}
                          onChange={(e) => setConvTo(e.target.value)}
                          className="w-full bg-zinc-800 p-4 rounded-2xl appearance-none outline-none font-medium border border-zinc-700 focus:border-amber-500"
                        >
                          {Object.entries(CONVERSION_DATA).map(([catKey, cat]) => (
                            <optgroup key={catKey} label={cat.name}>
                              {Object.entries(cat.units).map(([unitKey, unit]: [string, any]) => (
                                <option key={unitKey} value={unitKey}>{unit.name}</option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={performConversion}
                    className="w-full bg-amber-500 text-black py-5 rounded-2xl font-bold text-xl active:scale-95 transition-transform"
                  >
                    Converter
                  </button>

                  {convResult && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-6 bg-amber-500/10 border border-amber-500/20 rounded-3xl"
                    >
                      <div className="text-sm text-amber-500 font-bold uppercase tracking-widest mb-1">Resultado</div>
                      <div className="text-4xl font-light text-amber-500">{convResult} <span className="text-xl font-medium">{convTo}</span></div>
                    </motion.div>
                  )}
                </div>

                {/* --- Dedicate Section Specifically for Audio Calculations --- */}
                <div className="border-t border-zinc-800 pt-6 space-y-6">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase tracking-[0.25em] font-black text-zinc-500">Ferramentas de Engenharia</span>
                    <h3 className={`text-lg font-black tracking-tight ${selectedSkin === 'classic' ? 'text-amber-500' : selectedSkin === 'android-future' ? 'text-blue-400' : selectedSkin === 'glass' ? 'text-white' : 'text-emerald-400'}`}>
                      CÁLCULOS ACÚSTICOS & ÁUDIO
                    </h3>
                  </div>

                  {/* 1. Sound Delay Converter */}
                  <div className={`p-5 rounded-3xl border ${selectedSkin === 'classic' ? 'border-amber-500/20 bg-[#161616]' : selectedSkin === 'android-future' ? 'border-blue-500/20 bg-[#000814]' : selectedSkin === 'glass' ? 'border-white/15 bg-white/5' : 'border-emerald-500/20 bg-black/60'} space-y-4`}>
                    <div className="flex justify-between items-center bg-zinc-800/40 p-2.5 rounded-xl border border-zinc-800">
                      <div className="flex items-center gap-2">
                        <Volume2 className={`w-5 h-5 ${selectedSkin === 'classic' ? 'text-amber-500' : selectedSkin === 'android-future' ? 'text-blue-400' : selectedSkin === 'glass' ? 'text-white' : 'text-emerald-400'}`} />
                        <span className="font-bold text-sm tracking-wide uppercase">1. Delay de Som</span>
                      </div>
                      <button 
                        onClick={speakDelay} 
                        className={`p-1.5 rounded-full hover:bg-zinc-700/50 transition-colors ${selectedSkin === 'classic' ? 'text-amber-500' : selectedSkin === 'android-future' ? 'text-blue-400' : selectedSkin === 'glass' ? 'text-white' : 'text-emerald-400'}`}
                        title="Ouvir Resultado"
                      >
                        <Volume2 className="w-4 h-4 animate-pulse" />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Distância (m)</label>
                        <input 
                          type="number"
                          value={audioDelayDist}
                          onChange={(e) => setAudioDelayDist(e.target.value)}
                          className="w-full bg-zinc-800/60 p-3 rounded-xl font-bold border border-zinc-700 outline-none focus:border-amber-500 text-sm transition-colors"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Temp. Ar (°C)</label>
                        <input 
                          type="number"
                          value={audioDelayTemp}
                          onChange={(e) => setAudioDelayTemp(e.target.value)}
                          className="w-full bg-zinc-800/60 p-3 rounded-xl font-bold border border-zinc-700 outline-none focus:border-amber-500 text-sm transition-colors"
                        />
                      </div>
                    </div>

                    <div className="p-3 bg-zinc-800/30 rounded-xl space-y-1 border border-zinc-800/50">
                      <div className="flex justify-between text-[11px] text-zinc-400">
                        <span>Velocidade do Som:</span>
                        <span className="font-mono font-bold text-zinc-300">{finalSpeedOfSound} m/s</span>
                      </div>
                      <div className="flex justify-between items-baseline pt-1 border-t border-zinc-800/50">
                        <span className="text-xs font-bold text-zinc-400 font-sans">Atraso de Tempo:</span>
                        <span className={`text-xl font-black ${selectedSkin === 'classic' ? 'text-amber-400' : selectedSkin === 'android-future' ? 'text-blue-400' : selectedSkin === 'glass' ? 'text-white' : 'text-emerald-400'}`}>
                          {finalSoundDelay} <span className="text-xs font-bold font-sans">ms</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 2. Acoustic Box Enclosure Volume */}
                  <div className={`p-5 rounded-3xl border ${selectedSkin === 'classic' ? 'border-amber-500/20 bg-[#161616]' : selectedSkin === 'android-future' ? 'border-blue-500/20 bg-[#000814]' : selectedSkin === 'glass' ? 'border-white/15 bg-white/5' : 'border-emerald-500/20 bg-black/60'} space-y-4`}>
                    <div className="flex justify-between items-center bg-zinc-800/40 p-2.5 rounded-xl border border-zinc-800">
                      <div className="flex items-center gap-2">
                        <Sparkles className={`w-5 h-5 ${selectedSkin === 'classic' ? 'text-amber-500' : selectedSkin === 'android-future' ? 'text-blue-400' : selectedSkin === 'glass' ? 'text-white' : 'text-emerald-400'}`} />
                        <span className="font-bold text-sm tracking-wide uppercase">2. Volume Caixa Acústica</span>
                      </div>
                      <button 
                        onClick={speakBox} 
                        className={`p-1.5 rounded-full hover:bg-zinc-700/50 transition-colors ${selectedSkin === 'classic' ? 'text-amber-500' : selectedSkin === 'android-future' ? 'text-blue-400' : selectedSkin === 'glass' ? 'text-white' : 'text-emerald-400'}`}
                        title="Ouvir Resultado"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Largura Exterior (cm)</label>
                        <input 
                          type="number"
                          value={boxWidth}
                          onChange={(e) => setBoxWidth(e.target.value)}
                          className="w-full bg-zinc-800/60 p-2.5 rounded-xl font-bold border border-zinc-700 outline-none focus:border-amber-500 text-sm transition-colors"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Altura Exterior (cm)</label>
                        <input 
                          type="number"
                          value={boxHeight}
                          onChange={(e) => setBoxHeight(e.target.value)}
                          className="w-full bg-zinc-800/60 p-2.5 rounded-xl font-bold border border-zinc-700 outline-none focus:border-amber-500 text-sm transition-colors"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Profund. Exterior (cm)</label>
                        <input 
                          type="number"
                          value={boxDepth}
                          onChange={(e) => setBoxDepth(e.target.value)}
                          className="w-full bg-zinc-800/60 p-2.5 rounded-xl font-bold border border-zinc-700 outline-none focus:border-amber-500 text-sm transition-colors"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Paredes MDF (cm)</label>
                        <input 
                          type="number"
                          step="0.1"
                          value={boxThickness}
                          onChange={(e) => setBoxThickness(e.target.value)}
                          className="w-full bg-zinc-800/60 p-2.5 rounded-xl font-bold border border-zinc-700 outline-none focus:border-amber-500 text-sm transition-colors"
                        />
                      </div>
                    </div>

                    <div className="p-3 bg-zinc-800/30 rounded-xl space-y-2 border border-zinc-800/50">
                      <div className="flex justify-between items-baseline text-xs text-zinc-400">
                        <span>Volume Interno Líquido:</span>
                        <span className={`text-lg font-black ${selectedSkin === 'classic' ? 'text-amber-400' : selectedSkin === 'android-future' ? 'text-blue-400' : selectedSkin === 'glass' ? 'text-white' : 'text-emerald-400'}`}>
                          {finalBoxLitres} <span className="text-xs font-bold">L</span>
                        </span>
                      </div>
                      <div className="flex justify-between items-baseline text-xs text-zinc-400 border-t border-zinc-800/70 pt-1">
                        <span>Litros equivalem a:</span>
                        <span className="font-mono font-bold text-zinc-350">{finalBoxCuIn} in³</span>
                      </div>
                    </div>
                  </div>

                  {/* 3. Frequency & Wavelength */}
                  <div className={`p-5 rounded-3xl border ${selectedSkin === 'classic' ? 'border-amber-500/20 bg-[#161616]' : selectedSkin === 'android-future' ? 'border-blue-500/20 bg-[#000814]' : selectedSkin === 'glass' ? 'border-white/15 bg-white/5' : 'border-emerald-500/20 bg-black/60'} space-y-4`}>
                    <div className="flex justify-between items-center bg-zinc-800/40 p-2.5 rounded-xl border border-zinc-800">
                      <div className="flex items-center gap-2">
                        <RotateCcw className={`w-5 h-5 ${selectedSkin === 'classic' ? 'text-amber-500' : selectedSkin === 'android-future' ? 'text-blue-400' : selectedSkin === 'glass' ? 'text-white' : 'text-emerald-400'}`} />
                        <span className="font-bold text-sm tracking-wide uppercase">3. Freqüência & Wavelength</span>
                      </div>
                      <button 
                        onClick={speakWavelength} 
                        className={`p-1.5 rounded-full hover:bg-zinc-700/50 transition-colors ${selectedSkin === 'classic' ? 'text-amber-500' : selectedSkin === 'android-future' ? 'text-blue-400' : selectedSkin === 'glass' ? 'text-white' : 'text-emerald-400'}`}
                        title="Ouvir Resultado"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Frequência (Hz)</label>
                      <input 
                        type="number"
                        value={audioFreq}
                        onChange={(e) => setAudioFreq(e.target.value)}
                        className="w-full bg-zinc-800/60 p-3 rounded-xl font-bold border border-zinc-700 outline-none focus:border-amber-500 text-sm transition-colors"
                      />
                    </div>

                    <div className="p-3 bg-zinc-800/30 rounded-xl space-y-2 border border-zinc-800/50">
                      <div className="flex justify-between items-baseline text-xs text-zinc-400">
                        <span>Comprimento de Onda (λ):</span>
                        <span className={`text-lg font-black ${selectedSkin === 'classic' ? 'text-amber-400' : selectedSkin === 'android-future' ? 'text-blue-400' : selectedSkin === 'glass' ? 'text-white' : 'text-emerald-400'}`}>
                          {finalWlMeters} <span className="text-xs font-bold">m</span>
                        </span>
                      </div>
                      <div className="flex justify-between items-baseline text-xs text-zinc-400 border-t border-zinc-800/70 pt-1">
                        <span>Em outros formatos:</span>
                        <div className="font-mono text-[11px] text-zinc-300 space-x-2">
                          <span>{finalWlCm} cm</span>
                          <span className="text-zinc-500">|</span>
                          <span>{finalWlFt} pés</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 4. Audio Power & Frequency Response Butterworth Passive Crossover */}
                  <div className={`p-5 rounded-3xl border ${selectedSkin === 'classic' ? 'border-amber-500/20 bg-[#161616]' : selectedSkin === 'android-future' ? 'border-blue-500/20 bg-[#000814]' : selectedSkin === 'glass' ? 'border-white/15 bg-white/5' : 'border-emerald-500/20 bg-black/60'} space-y-5`}>
                    <div className="bg-zinc-800/40 p-2.5 rounded-xl border border-zinc-800 flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Volume2 className={`w-5 h-5 ${selectedSkin === 'classic' ? 'text-amber-500' : selectedSkin === 'android-future' ? 'text-blue-400' : selectedSkin === 'glass' ? 'text-white' : 'text-emerald-400'}`} />
                        <span className="font-bold text-sm tracking-wide uppercase">4. Potência & Crossover Acústico</span>
                      </div>
                    </div>

                    {/* Potency */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-800 pb-1">Potência de Áudio (Lei de Ohm)</h4>
                        <button onClick={speakAudioPower} className="p-1 text-zinc-400 hover:text-white transition-colors">
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Impedância Fala (Ω)</label>
                          <input 
                            type="number"
                            value={speakerImpedance}
                            onChange={(e) => setSpeakerImpedance(e.target.value)}
                            className="w-full bg-zinc-800/60 p-2.5 rounded-xl font-bold border border-zinc-700 outline-none focus:border-amber-500 text-sm transition-colors"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Tensão Ampli. (V RMS)</label>
                          <input 
                            type="number"
                            value={speakerVoltage}
                            onChange={(e) => setSpeakerVoltage(e.target.value)}
                            className="w-full bg-zinc-800/60 p-2.5 rounded-xl font-bold border border-zinc-700 outline-none focus:border-amber-500 text-sm transition-colors"
                          />
                        </div>
                      </div>

                      <div className="p-2.5 bg-zinc-800/30 rounded-xl flex justify-between items-baseline text-xs text-zinc-400">
                        <span>Potência Realizada:</span>
                        <span className={`text-md font-black ${selectedSkin === 'classic' ? 'text-amber-400' : selectedSkin === 'android-future' ? 'text-blue-400' : selectedSkin === 'glass' ? 'text-white' : 'text-emerald-400'}`}>
                          {finalPowerWatts} <span className="text-xs font-bold">W RMS</span>
                        </span>
                      </div>
                    </div>

                    {/* Passive crossover Butterworth 1a ordem */}
                    <div className="space-y-3 border-t border-zinc-800/50 pt-3">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-800 pb-1">Frequência Butterworth 1ª ordem</h4>
                        <button onClick={speakCrossover} className="p-1 text-zinc-400 hover:text-white transition-colors">
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Ponto de Corte (Hz)</label>
                          <input 
                            type="number"
                            value={targetFreq}
                            onChange={(e) => setTargetFreq(e.target.value)}
                            className="w-full bg-zinc-800/60 p-2.5 rounded-xl font-bold border border-zinc-700 outline-none focus:border-amber-500 text-sm transition-colors"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Impedância Crossover (Ω)</label>
                          <input 
                            type="number"
                            value={crossoverImpedance}
                            onChange={(e) => setCrossoverImpedance(e.target.value)}
                            className="w-full bg-zinc-800/60 p-2.5 rounded-xl font-bold border border-zinc-700 outline-none focus:border-amber-500 text-sm transition-colors"
                          />
                        </div>
                      </div>

                      <div className="p-3 bg-zinc-800/30 rounded-xl space-y-1.5 border border-zinc-800/50">
                        <div className="flex justify-between items-baseline text-xs text-zinc-400">
                          <span>Capacitor HPF (Agudos):</span>
                          <span className={`font-mono font-bold ${selectedSkin === 'classic' ? 'text-amber-400' : selectedSkin === 'android-future' ? 'text-blue-400' : selectedSkin === 'glass' ? 'text-white' : 'text-emerald-400'}`}>
                            {finalCrossoverCap} <span className="text-[10px] font-normal">µF</span>
                          </span>
                        </div>
                        <div className="flex justify-between items-baseline text-xs text-zinc-400 border-t border-zinc-800/60 pt-1">
                          <span>Indutor LPF (Graves):</span>
                          <span className={`font-mono font-bold ${selectedSkin === 'classic' ? 'text-amber-400' : selectedSkin === 'android-future' ? 'text-blue-400' : selectedSkin === 'glass' ? 'text-white' : 'text-emerald-400'}`}>
                            {finalCrossoverInd} <span className="text-[10px] font-normal">mH</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Mini Footer */}
      <footer className="flex-none py-1 text-center text-[10px] opacity-20 z-10">
        <p>© 2024 ISU CALCULATOR</p>
      </footer>

      {/* Background Glow */}
      <div className={`fixed top-[-10%] left-[-10%] w-[50%] h-[50%] ${currentSkin.glow} blur-[120px] rounded-full pointer-events-none transition-colors duration-1000`} />
      <div className={`fixed bottom-[-10%] right-[-10%] w-[60%] h-[60%] ${selectedSkin === 'android-future' ? 'bg-indigo-500/10' : 'bg-blue-500/5'} blur-[120px] rounded-full pointer-events-none transition-colors duration-1000`} />
    </div>
  );
}
