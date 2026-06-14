/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import jsQR from 'jsqr';
import { 
  Camera, 
  UploadCloud, 
  AlertCircle, 
  CheckCircle2, 
  Copy, 
  Check, 
  Plus, 
  Wifi, 
  Link2, 
  Mail, 
  Phone, 
  MessageSquare, 
  FileText,
  StopCircle,
  Play,
  RotateCcw
} from 'lucide-react';
import { QRItem, QRType } from '../types';

interface QRScannerProps {
  onAddParsedItem: (item: Omit<QRItem, 'id' | 'createdAt'>) => void;
}

export default function QRScanner({ onAddParsedItem }: QRScannerProps) {
  const [useCamera, setUseCamera] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<{ content: string; parsedType: QRType; title: string } | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [copiedValue, setCopiedValue] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Stop camera when unmounting
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Control camera loop when tool is active
  useEffect(() => {
    if (useCamera) {
      startCamera();
    } else {
      stopCamera();
    }
  }, [useCamera]);

  const startCamera = async () => {
    setErrorMsg(null);
    setScanResult(null);
    try {
      const constraints = {
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 640 } }
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true'); // Required for iOS
        videoRef.current.play();
        
        // Start decoding loop
        animationFrameRef.current = requestAnimationFrame(scanFrame);
      }
    } catch (err: any) {
      console.error('Camera access failed:', err);
      setErrorMsg('Could not access camera. Please check permissions or upload an image file instead.');
      setUseCamera(false);
    }
  };

  const stopCamera = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // Pitch (A5)
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      console.warn('Audio check beep skipped:', e);
    }
  };

  const scanFrame = () => {
    if (!videoRef.current || !canvasRef.current || !useCamera) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (ctx && video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imgData.data, imgData.width, imgData.height, {
        inversionAttempts: 'dontInvert',
      });

      if (code) {
        handleScanSuccess(code.data);
        setUseCamera(false);
        return;
      }
    }
    
    if (useCamera) {
      animationFrameRef.current = requestAnimationFrame(scanFrame);
    }
  };

  const handleScanSuccess = (text: string) => {
    playBeep();
    const type = detectQRType(text);
    const title = generateSmartTitle(text, type);
    setScanResult({
      content: text,
      parsedType: type,
      title: title
    });
    setSavedSuccess(false);
  };

  // Helper to parse content types for high productivity
  const detectQRType = (text: string): QRType => {
    const clean = text.trim();
    if (/^https?:\/\//i.test(clean) || /^www\./i.test(clean)) return 'url';
    if (/^wifi:/i.test(clean)) return 'wifi';
    if (/^mailto:/i.test(clean)) return 'email';
    if (/^tel:/i.test(clean)) return 'phone';
    if (/^smsto:/i.test(clean)) return 'sms';
    return 'text';
  };

  const generateSmartTitle = (text: string, type: QRType): string => {
    const clean = text.trim();
    switch (type) {
      case 'url':
        return 'Scanned Web Link';
      case 'wifi':
        // Try parsing SSID name out of WIFI:S:MySsid;...
        const ssidMatch = clean.match(/s:([^;]+)/i);
        return ssidMatch ? `Scanned Wi-Fi: ${ssidMatch[1]}` : 'Scanned Wi-Fi Login';
      case 'email':
        const emailMatch = clean.match(/mailto:([^?]+)/i);
        return emailMatch ? `Email: ${emailMatch[1]}` : 'Scanned Email';
      case 'phone':
        return 'Scanned Hotline Call';
      case 'sms':
        return 'Scanned SMS Action';
      default:
        return clean.length > 25 ? clean.substring(0, 25).trim() + '...' : 'Scanned Code';
    }
  };

  // File Upload reading
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    setScanResult(null);
    setImageName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imgData.data, imgData.width, imgData.height);

        if (code) {
          handleScanSuccess(code.data);
        } else {
          setErrorMsg('No QR Code detected in this image. Try another clear, high-contrast QR image.');
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleSaveToLibrary = () => {
    if (!scanResult) return;
    
    // Parse metadata
    let metadata: QRItem['metadata'] = {};
    if (scanResult.parsedType === 'wifi') {
      const ssid = scanResult.content.match(/s:([^;]+)/i)?.[1] || '';
      const pass = scanResult.content.match(/p:([^;]+)/i)?.[1] || '';
      const enc = (scanResult.content.match(/t:([^;]+)/i)?.[1] || 'WPA') as any;
      metadata = { ssid, password: pass, encryption: enc };
    }

    onAddParsedItem({
      title: scanResult.title,
      content: scanResult.content,
      type: scanResult.parsedType,
      metadata
    });
    setSavedSuccess(true);
  };

  const handleCopyText = async () => {
    if (!scanResult) return;
    try {
      await navigator.clipboard.writeText(scanResult.content);
      setCopiedValue(true);
      setTimeout(() => setCopiedValue(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="bg-white border-2 border-slate-900 rounded-none p-6 geom-flat-shadow-lg" id="qr-scanner-workspace">
      <div className="flex items-center justify-between mb-4 border-b-2 border-slate-900 pb-3.5">
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5 text-slate-800" />
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-display">QR Scanner & Reader</h2>
        </div>
        
        {/* Toggle between Web Camera and File Upload */}
        <div className="flex bg-slate-100 border-2 border-slate-900 p-1 rounded-none font-display">
          <button
            onClick={() => setUseCamera(false)}
            className={`px-3 py-1.5 rounded-none text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              !useCamera 
                ? 'bg-slate-900 text-white' 
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            File Upload
          </button>
          <button
            onClick={() => setUseCamera(true)}
            className={`px-3 py-1.5 rounded-none text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer ${
              useCamera 
                ? 'bg-slate-900 text-white' 
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            Camera Scan
          </button>
        </div>
      </div>

      {/* Primary Scanner Frame Container */}
      <div className="border-2 border-slate-900 rounded-none overflow-hidden bg-slate-50 flex flex-col items-center justify-center min-h-[280px] p-6 relative">
        <canvas ref={canvasRef} className="hidden" />

        {!useCamera ? (
          // File Upload Interface
          <div className="flex flex-col items-center text-center max-w-[280px]">
            <input 
              ref={fileInputRef}
              type="file" 
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <div 
              onClick={triggerFileSelect}
              className="p-4 bg-white rounded-none border-2 border-slate-900 hover:bg-slate-50 hover:shadow-none cursor-pointer transition-all mb-3.5 geom-flat-shadow group"
            >
              <UploadCloud className="w-8 h-8 text-slate-800 group-hover:scale-105 transition-transform" />
            </div>
            <button
              onClick={triggerFileSelect}
              className="text-xs font-bold uppercase tracking-wider font-display text-slate-900 hover:underline transition-all cursor-pointer"
            >
              Pick QR Code Artwork File
            </button>
            <p className="text-[10px] text-slate-500 font-mono mt-1">
              Supports screenshots, photos, PNG, JPG, or SVG drawings.
            </p>
            {imageName && (
              <span className="text-[9px] font-mono select-all bg-slate-200 text-slate-800 border-2 border-slate-900 px-2.5 py-1 rounded-none mt-3.5 truncate max-w-full">
                {imageName}
              </span>
            )}
          </div>
        ) : (
          // Camera Interface
          <div className="w-full max-w-[320px] aspect-square relative border-2 border-slate-900 rounded-none overflow-hidden bg-black flex items-center justify-center geom-flat-shadow">
            <video 
              ref={videoRef}
              className="w-full h-full object-cover"
            />
            {/* Overlay Scanner Animation */}
            <div className="absolute inset-0 border-2 border-slate-900/40 pointer-events-none">
              {/* Animated Radar Scanning bar */}
              <div className="w-full h-1 bg-gradient-to-r from-transparent via-slate-950 to-transparent absolute left-0 top-0 animate-scanner-bar" />
              {/* Corner crosshairs */}
              <div className="absolute top-4 left-4 w-5 h-5 border-t-4 border-l-4 border-slate-900" />
              <div className="absolute top-4 right-4 w-5 h-5 border-t-4 border-r-4 border-slate-900" />
              <div className="absolute bottom-4 left-4 w-5 h-5 border-b-4 border-l-4 border-slate-900" />
              <div className="absolute bottom-4 right-4 w-5 h-5 border-b-4 border-r-4 border-slate-900" />
            </div>
            
            {/* Quick Stop Button overlay */}
            <button
              onClick={() => setUseCamera(false)}
              className="absolute bottom-4 px-3 py-1.5 bg-slate-900 text-white rounded-none border-2 border-slate-900 text-[10px] font-bold uppercase tracking-wider font-display flex items-center gap-1 cursor-pointer"
            >
              <StopCircle className="w-3.5 h-3.5" />
              Stop Camera
            </button>
          </div>
        )}

        {/* Global Error Banner */}
        {errorMsg && (
          <div className="mt-4 p-3 bg-red-50 border-2 border-slate-900 rounded-none flex items-start gap-2.5 max-w-sm">
            <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
            <span className="text-[10px] leading-relaxed text-red-700 font-bold font-mono">{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Scanned Result dialog display */}
      {scanResult && (
        <div className="mt-5 p-5 bg-slate-50 border-2 border-slate-900 rounded-none flex flex-col gap-3 font-mono" id="qr-scan-result-card text-xs">
          <div className="flex items-start justify-between border-b-2 border-slate-900 pb-2.5">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-slate-800 flex-shrink-0" />
              <span className="text-xs font-bold text-slate-900 tracking-tight uppercase font-display">QR Read Successfully!</span>
            </div>
            {/* Badge for Type */}
            <span className="text-[9px] font-semibold bg-slate-900 text-white px-2.5 py-0.5 border-2 border-slate-900 rounded-none uppercase font-display flex items-center gap-1">
              {scanResult.parsedType === 'wifi' && <Wifi className="w-3 h-3" />}
              {scanResult.parsedType === 'url' && <Link2 className="w-3 h-3" />}
              {scanResult.parsedType === 'email' && <Mail className="w-3 h-3" />}
              {scanResult.parsedType === 'phone' && <Phone className="w-3 h-3" />}
              {scanResult.parsedType === 'sms' && <MessageSquare className="w-3 h-3" />}
              {scanResult.parsedType === 'text' && <FileText className="w-3 h-3" />}
              {scanResult.parsedType}
            </span>
          </div>

          <div className="p-3 bg-white border-2 border-slate-900 rounded-none">
            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1.5 select-none font-display">
              Content Raw Code:
            </div>
            <pre className="text-xs text-slate-800 font-mono break-all whitespace-pre-wrap select-all font-semibold">
              {scanResult.content}
            </pre>
          </div>

          <div className="flex items-center gap-2 mt-1">
            <button
              onClick={handleCopyText}
              className="flex-1 py-3 bg-white border-2 border-slate-900 text-slate-900 font-bold text-[10px] uppercase tracking-wider font-display transition-all cursor-pointer flex items-center justify-center gap-1"
            >
              {copiedValue ? (
                <>
                  <Check className="w-4 h-4 text-slate-900" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-800" />
                  <span>Copy Code</span>
                </>
              )}
            </button>

            <button
              disabled={savedSuccess}
              onClick={handleSaveToLibrary}
              className={`flex-1 py-3 border-2 border-slate-900 text-[10px] font-bold uppercase tracking-wider font-display transition-all cursor-pointer flex items-center justify-center gap-1 ${
                savedSuccess 
                  ? 'bg-slate-200 text-slate-900 cursor-not-allowed' 
                  : 'bg-slate-900 text-white hover:bg-white hover:text-slate-900 geom-flat-shadow'
              }`}
            >
              {savedSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Save to Board</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
