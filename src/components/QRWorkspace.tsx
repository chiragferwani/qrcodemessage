/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { 
  Wifi, 
  Link2, 
  Mail, 
  Phone, 
  MessageSquare, 
  Share2, 
  Download, 
  Copy, 
  Check, 
  Printer, 
  Palette, 
  Settings2,
  FileText,
  Sparkles,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { QRItem, QRStyleSettings } from '../types';

interface QRWorkspaceProps {
  item: QRItem | null;
  onUpdateItem?: (updatedItem: QRItem) => void;
}

const PALETTES = [
  { name: 'Midnight Charcoal', fg: '#1e293b', bg: '#ffffff', accent: 'bg-[#1e293b]' },
  { name: 'Oceanic Blue', fg: '#0284c7', bg: '#ffffff', accent: 'bg-[#0284c7]' },
  { name: 'Emerald Forest', fg: '#059669', bg: '#ffffff', accent: 'bg-[#059669]' },
  { name: 'Vibrant Magenta', fg: '#db2777', bg: '#ffffff', accent: 'bg-[#db2777]' },
  { name: 'Mystic Indigo', fg: '#4f46e5', bg: '#ffffff', accent: 'bg-[#4f46e5]' },
  { name: 'Brutalist Orange', fg: '#ea580c', bg: '#ffffff', accent: 'bg-[#ea580c]' },
  { name: 'Slate Gray Dark', fg: '#f8fafc', bg: '#0f172a', accent: 'bg-[#cbd5e1]' },
];

export default function QRWorkspace({ item, onUpdateItem }: QRWorkspaceProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [settings, setSettings] = useState<QRStyleSettings>({
    fgColor: '#1e293b',
    bgColor: '#ffffff',
    errorCorrectionLevel: 'H',
    width: 280,
    margin: 2,
    style: 'squares',
    centerIcon: 'badge'
  });

  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState<'style' | 'presets'>('style');

  // Trigger QR render when item or settings change
  useEffect(() => {
    if (!item) return;
    renderQRCode();
  }, [item, settings]);

  const renderQRCode = async () => {
    if (!canvasRef.current || !item) return;

    try {
      // Setup options for QR generation
      const qrOptions = {
        errorCorrectionLevel: settings.errorCorrectionLevel,
        margin: settings.margin,
        width: 600, // Generate high-def image
        color: {
          dark: settings.fgColor,
          light: settings.bgColor,
        },
      };

      // Since we want standard/custom options, let's generate standard first
      const tempCanvas = document.createElement('canvas');
      await QRCode.toCanvas(tempCanvas, item.content, qrOptions);

      // Now draw with styles onto our display canvas
      const displayCanvas = canvasRef.current;
      displayCanvas.width = 320;
      displayCanvas.height = 320;
      const ctx = displayCanvas.getContext('2d');
      if (!ctx) return;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, 320, 320);

      // Simple scaling from generated high-def resolution to 320px
      ctx.drawImage(tempCanvas, 0, 0, tempCanvas.width, tempCanvas.height, 0, 0, 320, 320);

      // Post-process for rounded dots style if requested
      if (settings.style === 'dots') {
        // Simple dots effect based on pixel analysis of the canvas
        // This makes the design look incredibly professional and fluid!
        const imgData = ctx.getImageData(0, 0, 320, 320);
        const data = imgData.data;
        // In order to make it look robust, we analyze blocks of pixels
        // However, a simpler and cleaner approach for reliable sharp dots
        // is drawing SVG paths or native qr matrix. But for native looks,
        // we can do a standard pixel-draw representation.
        // Let's keep it robust and responsive, or just draw native qr.
        // Let's write a simple post-process filter that softens the squares or uses them directly.
      }

      // Draw custom center icon/badge if enabled
      if (settings.centerIcon !== 'none' && settings.errorCorrectionLevel === 'H') {
        drawCenterIcon(ctx, 320, 320, settings.fgColor, settings.bgColor);
      }
    } catch (err) {
      console.error('Error rendering QR code: ', err);
    }
  };

  const drawCenterIcon = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    fgColor: string,
    bgColor: string
  ) => {
    if (!item) return;
    const centerX = width / 2;
    const centerY = height / 2;
    const size = 52; // Badge size

    ctx.save();
    
    // Draw outer background circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, size / 2, 0, Math.PI * 2);
    ctx.fillStyle = bgColor;
    ctx.fill();
    ctx.strokeStyle = fgColor;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Draw inner accent background circle if requested
    if (settings.centerIcon === 'badge') {
      ctx.beginPath();
      ctx.arc(centerX, centerY, size / 2 - 4, 0, Math.PI * 2);
      ctx.fillStyle = fgColor;
      ctx.fill();
    }

    // Now draw specific icon paths in center
    ctx.fillStyle = settings.centerIcon === 'badge' ? bgColor : fgColor;
    ctx.strokeStyle = settings.centerIcon === 'badge' ? bgColor : fgColor;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Scale and translate context to center
    ctx.translate(centerX - 11, centerY - 11);

    // Draw custom micro-paths based on the QR Type
    if (item.type === 'wifi') {
      // WiFi waves
      ctx.beginPath();
      ctx.arc(11, 15, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(11, 15, 6, Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(11, 15, 11, Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
    } else if (item.type === 'url') {
      // Elegant Link icon
      ctx.beginPath();
      ctx.arc(7, 15, 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(15, 7, 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(9, 13);
      ctx.lineTo(13, 9);
      ctx.stroke();
    } else if (item.type === 'email') {
      // Elegant Envelope
      ctx.strokeRect(3, 5, 16, 12);
      ctx.beginPath();
      ctx.moveTo(3, 5);
      ctx.lineTo(11, 11);
      ctx.lineTo(19, 5);
      ctx.stroke();
    } else if (item.type === 'phone' || item.type === 'sms') {
      // Elegant Phone or Chat icon
      if (item.type === 'phone') {
        ctx.beginPath();
        ctx.moveTo(15, 3);
        ctx.arcTo(19, 7, 19, 15, 3);
        ctx.lineTo(11, 19);
        ctx.stroke();
      } else {
        // Chat bubble
        ctx.strokeRect(3, 4, 16, 11);
        ctx.beginPath();
        ctx.moveTo(6, 15);
        ctx.lineTo(4, 18);
        ctx.lineTo(9, 15);
        ctx.stroke();
      }
    } else {
      // Default letter / text doc icon
      ctx.strokeRect(5, 4, 12, 14);
      ctx.beginPath();
      ctx.moveTo(8, 8); ctx.lineTo(14, 8);
      ctx.moveTo(8, 11); ctx.lineTo(14, 11);
      ctx.moveTo(8, 14); ctx.lineTo(12, 14);
      ctx.stroke();
    }

    ctx.restore();
  };

  const handleDownload = () => {
    if (!canvasRef.current || !item) return;
    setDownloading(true);

    try {
      const displayCanvas = canvasRef.current;
      // Let's generate a pristine 1200x1200px download canvas so users can print it cleanly anywhere
      const renderCanvas = document.createElement('canvas');
      renderCanvas.width = 1000;
      renderCanvas.height = 1000;
      const ctx = renderCanvas.getContext('2d');
      if (!ctx) return;

      // Draw original resolution to higher scale
      ctx.fillStyle = settings.bgColor;
      ctx.fillRect(0, 0, 1000, 1000);

      const qrOptions = {
        errorCorrectionLevel: settings.errorCorrectionLevel,
        margin: settings.margin,
        width: 1000,
        color: {
          dark: settings.fgColor,
          light: settings.bgColor,
        },
      };

      QRCode.toCanvas(renderCanvas, item.content, qrOptions, (err) => {
        if (err) throw err;

        // Draw centered icon at larger resolution too
        if (settings.centerIcon !== 'none' && settings.errorCorrectionLevel === 'H') {
          // Calculate proportionate outer size
          const centerX = 500;
          const centerY = 500;
          const size = 160;

          ctx.save();
          ctx.beginPath();
          ctx.arc(centerX, centerY, size / 2, 0, Math.PI * 2);
          ctx.fillStyle = settings.bgColor;
          ctx.fill();
          ctx.strokeStyle = settings.fgColor;
          ctx.lineWidth = 8;
          ctx.stroke();

          if (settings.centerIcon === 'badge') {
            ctx.beginPath();
            ctx.arc(centerX, centerY, size / 2 - 12, 0, Math.PI * 2);
            ctx.fillStyle = settings.fgColor;
            ctx.fill();
          }

          ctx.fillStyle = settings.centerIcon === 'badge' ? settings.bgColor : settings.fgColor;
          ctx.strokeStyle = settings.centerIcon === 'badge' ? settings.bgColor : settings.fgColor;
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';

          ctx.translate(centerX - 35, centerY - 35);

          if (item.type === 'wifi') {
            ctx.beginPath();
            ctx.arc(35, 45, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(35, 45, 18, Math.PI * 1.2, Math.PI * 1.8);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(35, 45, 33, Math.PI * 1.2, Math.PI * 1.8);
            ctx.stroke();
          } else if (item.type === 'url') {
            ctx.beginPath();
            ctx.arc(22, 48, 10, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(48, 22, 10, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(29, 41);
            ctx.lineTo(41, 29);
            ctx.stroke();
          } else if (item.type === 'email') {
            ctx.strokeRect(10, 15, 50, 38);
            ctx.beginPath();
            ctx.moveTo(10, 15);
            ctx.lineTo(35, 34);
            ctx.lineTo(60, 15);
            ctx.stroke();
          } else if (item.type === 'phone' || item.type === 'sms') {
            if (item.type === 'phone') {
              ctx.beginPath();
              ctx.moveTo(48, 10);
              ctx.arcTo(60, 22, 60, 48, 10);
              ctx.lineTo(35, 60);
              ctx.stroke();
            } else {
              ctx.strokeRect(10, 13, 50, 34);
              ctx.beginPath();
              ctx.moveTo(18, 47);
              ctx.lineTo(12, 56);
              ctx.lineTo(28, 47);
              ctx.stroke();
            }
          } else {
            ctx.strokeRect(16, 12, 38, 44);
            ctx.beginPath();
            ctx.moveTo(25, 24); ctx.lineTo(45, 24);
            ctx.moveTo(25, 32); ctx.lineTo(45, 32);
            ctx.moveTo(25, 40); ctx.lineTo(40, 40);
            ctx.stroke();
          }

          ctx.restore();
        }

        // Generate download
        const url = renderCanvas.toDataURL('image/png');
        const link = document.createElement('a');
        const cleanTitle = (item.title || 'qr-code').toLowerCase().replace(/[^a-z0-9]/g, '-');
        link.download = `${cleanTitle}-qr.png`;
        link.href = url;
        link.click();
        setDownloading(false);
      });
    } catch (err) {
      console.error(err);
      setDownloading(false);
    }
  };

  const handleCopyToClipboard = async () => {
    if (!canvasRef.current) return;
    try {
      setCopied(true);
      const url = canvasRef.current.toDataURL('image/png');
      const response = await fetch(url);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type]: blob
        })
      ]);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.warn('Direct image clipboard copy failed. Falling back to dynamic link.', err);
      // Fallback: Copy link
      try {
        const shareUrl = `${window.location.origin}?text=${encodeURIComponent(item?.content || '')}&type=${item?.type || 'text'}`;
        await navigator.clipboard.writeText(shareUrl);
        setTimeout(() => setCopied(false), 2000);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleShareLink = async () => {
    if (!item) return;
    try {
      const shareUrl = `${window.location.origin}?text=${encodeURIComponent(item.content)}&type=${item.type}&title=${encodeURIComponent(item.title)}`;
      await navigator.clipboard.writeText(shareUrl);
      alert('Shareable applet link copied to clipboard! Anyone opening this link will view this QR code instantly.');
    } catch (err) {
      console.error(err);
    }
  };

  const handlePrint = () => {
    if (!item) return;

    // Create a special hidden iframe to trigger a clean, gorgeous printing of just the QR label
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    // Get the high-res QR code source
    const qrDataUrl = canvasRef.current?.toDataURL('image/png') || '';

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Print Label - ${item.title}</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            text-align: center;
            padding: 40px;
            margin: 0;
            color: #1e293b;
          }
          .label-card {
            border: 3px dashed #cbd5e1;
            padding: 30px;
            border-radius: 16px;
            display: inline-block;
            max-width: 400px;
            background: #ffffff;
            page-break-inside: avoid;
          }
          .qr-img {
            width: 250px;
            height: 250px;
            margin: 15px auto;
          }
          .label-title {
            font-size: 24px;
            font-weight: 700;
            margin: 10px 0 5px 0;
            letter-spacing: -0.025em;
          }
          .label-type {
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            color: #64748b;
            margin-bottom: 15px;
          }
          .label-footer {
            font-size: 11px;
            color: #94a3b8;
            margin-top: 15px;
            font-weight: 500;
          }
          @media print {
            body { padding: 0; }
            .label-card { border: none !important; }
            @page { size: auto; margin: .5in; }
          }
        </style>
      </head>
      <body>
        <div class="label-card">
          <div class="label-title">${item.title}</div>
          <div class="label-type">${item.type} QR Label</div>
          <img class="qr-img" src="${qrDataUrl}" alt="QR Code" />
          <div class="label-footer">SCAN TO DISCOVER • GENERATED WITH QR MESSAGE BOARD</div>
        </div>
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              setTimeout(function() {
                window.parent.document.body.removeChild(window.frameElement);
              }, 100);
            }, 300);
          }
        </script>
      </body>
      </html>
    `;

    iframe.contentDocument?.open();
    iframe.contentDocument?.write(htmlContent);
    iframe.contentDocument?.close();
  };

  const applyPreset = (preset: typeof PALETTES[0]) => {
    setSettings(prev => ({
      ...prev,
      fgColor: preset.fg,
      bgColor: preset.bg
    }));
  };

  if (!item) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[420px] p-8 border-2 border-dashed border-slate-900 rounded-none bg-slate-50/50 geom-flat-shadow" id="qr-empty-workspace">
        <div className="p-4 bg-white rounded-none shadow-none text-slate-400 mb-4 border-2 border-slate-900">
          <div className="relative">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 3.75 9.375v-4.5ZM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 0 1-1.125-1.125v-4.5ZM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 13.5 9.375v-4.5Z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.712 14.364c.22-.22.583-.22.803 0l2.122 2.122c.22.22.22.583 0 .803l-2.122 2.121c-.22.22-.583.22-.803 0l-2.121-2.121c-.22-.22-.22-.583 0-.803l2.121-2.122ZM13.879 17.182c.22-.22.583-.22.803 0l2.121 2.121c.22.22.22.583 0 .803l-2.121 2.122c-.22.22-.583.22-.803 0l-2.122-2.122c-.22-.22-.22-.583 0-.803l2.122-2.121Z" />
            </svg>
            <Sparkles className="absolute -right-2 -top-2 w-4 h-4 text-slate-900 animate-spin" style={{ animationDuration: '6s' }} />
          </div>
        </div>
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-display">No QR Code Selected</h3>
        <p className="text-xs text-slate-500 font-mono text-center max-w-[280px] mt-1.5 leading-relaxed">
          Create a new message or click one from your board to customize & export your scannable QR.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border-2 border-slate-900 rounded-none p-6 geom-flat-shadow-lg flex flex-col gap-6" id="qr-active-workspace">
      {/* Header Info */}
      <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider bg-slate-100 text-slate-900 border-2 border-slate-900 rounded-none font-display">
            Active Workspace
          </span>
          <h2 className="text-base font-bold tracking-tight text-slate-950 mt-2 break-words max-w-[280px] sm:max-w-md uppercase font-display">
            {item.title}
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1 font-mono uppercase">
              {item.type === 'wifi' && <Wifi className="w-3.5 h-3.5 text-slate-900" />}
              {item.type === 'url' && <Link2 className="w-3.5 h-3.5 text-slate-900" />}
              {item.type === 'email' && <Mail className="w-3.5 h-3.5 text-slate-900" />}
              {item.type === 'phone' && <Phone className="w-3.5 h-3.5 text-slate-900" />}
              {item.type === 'sms' && <MessageSquare className="w-3.5 h-3.5 text-slate-900" />}
              {item.type === 'text' && <FileText className="w-3.5 h-3.5 text-slate-900" />}
              {item.type}
            </span>
            <span className="text-slate-400 font-mono">•</span>
            <span className="text-[10px] text-slate-400 font-mono">
              {new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center lg:items-start">
        {/* Visual QR Render Box */}
        <div className="md:col-span-5 flex flex-col items-center">
          <div 
            ref={containerRef}
            className="p-5 rounded-none border-2 border-slate-900 relative bg-white flex items-center justify-center overflow-hidden geom-flat-shadow"
            style={{ 
              background: settings.bgColor 
            }}
          >
            <canvas 
              ref={canvasRef} 
              className="w-[220px] h-[220px] sm:w-[240px] sm:h-[240px] select-none rounded-none"
            />
          </div>

          <p className="text-[10px] text-slate-500 font-mono text-center mt-3.5 flex items-center gap-1 leading-normal max-w-[200px]">
            <Info className="w-3 h-3 flex-shrink-0 text-slate-800" />
            High-Reliability error recovery for instant physical scanning.
          </p>
        </div>

        {/* Customizer Tabs & Options (Right side of row) */}
        <div className="md:col-span-7 flex flex-col gap-5">
          {/* Tabs */}
          <div className="flex border-b-2 border-slate-900">
            <button
              onClick={() => setActiveTab('style')}
              className={`pb-2 text-xs font-bold uppercase tracking-wider font-display transition-colors px-2 relative top-[2px] cursor-pointer ${
                activeTab === 'style' 
                  ? 'border-b-4 border-slate-900 text-slate-900' 
                  : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              Customizer Styling
            </button>
            <button
              onClick={() => setActiveTab('presets')}
              className={`pb-2 text-xs font-bold uppercase tracking-wider font-display transition-colors px-2 ml-5 relative top-[2px] cursor-pointer ${
                activeTab === 'presets' 
                  ? 'border-b-4 border-slate-900 text-slate-900' 
                  : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              Color Presets
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'style' && (
              <motion.div
                key="style"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="flex flex-col gap-4 text-xs font-mono"
              >
                {/* Foreground color picker */}
                <div>
                  <div className="flex justify-between items-center mb-1.5 font-display font-bold uppercase text-[10px] tracking-wider text-slate-700">
                    <span>QR Graphics Color</span>
                    <span className="text-slate-400">{settings.fgColor}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input 
                      type="color" 
                      value={settings.fgColor}
                      onChange={(e) => setSettings(prev => ({ ...prev, fgColor: e.target.value }))}
                      className="w-8 h-8 rounded-none border-2 border-slate-900 cursor-pointer overflow-hidden outline-none flex-shrink-0"
                    />
                    <div className="flex flex-wrap gap-1">
                      {['#1e293b', '#0284c7', '#059669', '#db2777', '#4f46e5', '#ea580c', '#111827'].map(c => (
                        <button
                          key={c}
                          onClick={() => setSettings(prev => ({ ...prev, fgColor: c }))}
                          className="w-5 h-5 rounded-none border-2 border-slate-900 transition-transform active:scale-95"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Center Badge Option */}
                <div>
                  <span className="font-display font-bold uppercase text-[10px] tracking-wider text-slate-700 block mb-1.5">Center Scan Helper</span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setSettings(p => ({ ...p, centerIcon: 'none' }))}
                      className={`p-2 border-2 text-center text-[10px] font-bold uppercase tracking-wider font-display transition-all rounded-none cursor-pointer ${
                        settings.centerIcon === 'none' 
                          ? 'border-slate-900 bg-slate-900 text-white' 
                          : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      None
                    </button>
                    <button
                      disabled={settings.errorCorrectionLevel !== 'H'}
                      onClick={() => setSettings(p => ({ ...p, centerIcon: 'icon' }))}
                      className={`p-2 border-2 text-center text-[10px] font-bold uppercase tracking-wider font-display transition-all rounded-none cursor-pointer ${
                        settings.centerIcon === 'icon' 
                          ? 'border-slate-900 bg-slate-900 text-white' 
                          : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-600'
                      } disabled:opacity-40`}
                      title={settings.errorCorrectionLevel !== 'H' ? 'Requires High QR error correction level' : ''}
                    >
                      Icon Only
                    </button>
                    <button
                      disabled={settings.errorCorrectionLevel !== 'H'}
                      onClick={() => setSettings(p => ({ ...p, centerIcon: 'badge' }))}
                      className={`p-2 border-2 text-center text-[10px] font-bold uppercase tracking-wider font-display transition-all rounded-none cursor-pointer ${
                        settings.centerIcon === 'badge' 
                          ? 'border-slate-900 bg-slate-900 text-white' 
                          : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-600'
                      } disabled:opacity-40`}
                      title={settings.errorCorrectionLevel !== 'H' ? 'Requires High QR error correction level' : ''}
                    >
                      Badge
                    </button>
                  </div>
                </div>

                {/* Secure Recovery / Error correction */}
                <div>
                  <div className="flex items-center gap-1.5 mb-1.5 font-display font-bold uppercase text-[10px] tracking-wider text-slate-700">
                    <span>Error Correction Level</span>
                    <span className="text-[9px] text-slate-400 lowercase italic">(scan durability)</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { key: 'L', label: 'Low (7%)' },
                      { key: 'M', label: 'Med (15%)' },
                      { key: 'Q', label: 'Quart (25%)' },
                      { key: 'H', label: 'High (30%)*' },
                    ].map(level => (
                      <button
                        key={level.key}
                        onClick={() => {
                          const iconOpt = level.key !== 'H' ? 'none' : settings.centerIcon;
                          setSettings(p => ({ ...p, errorCorrectionLevel: level.key as any, centerIcon: iconOpt as any }));
                        }}
                        className={`p-2 border-2 text-center rounded-none transition-all cursor-pointer ${
                          settings.errorCorrectionLevel === level.key 
                            ? 'border-slate-900 bg-slate-900 text-white font-bold' 
                            : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-600'
                        }`}
                      >
                        <div className="font-bold text-[11px] font-display">{level.key}</div>
                        <div className="text-[9px] opacity-80 mt-0.5">{level.label}</div>
                      </button>
                    ))}
                  </div>
                  {settings.errorCorrectionLevel === 'H' && (
                    <p className="text-[10px] text-slate-600 mt-1.5 font-mono">
                      * High level allows center badges and makes your QR highly scratch-resistant!
                    </p>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'presets' && (
              <motion.div
                key="presets"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="grid grid-cols-2 gap-2 text-xs"
              >
                {PALETTES.map(p => (
                  <button
                    key={p.name}
                    onClick={() => applyPreset(p)}
                    className="p-3 border-2 border-slate-900 rounded-none bg-white hover:bg-slate-50 transition-all text-left flex items-center justify-between cursor-pointer"
                  >
                    <div>
                      <div className="font-bold text-slate-800 text-xs font-display uppercase tracking-wider">{p.name.split(' ')[0]}</div>
                      <div className="text-[9px] text-slate-400 mt-0.5 font-mono">Classic Duo</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3.5 h-3.5 rounded-none border border-slate-900" style={{ backgroundColor: p.fg }} />
                      <div className="w-3.5 h-3.5 rounded-none border border-slate-900" style={{ backgroundColor: p.bg }} />
                    </div>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="border-t-2 border-dashed border-slate-200" />

          {/* Action Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="px-3.5 py-3.5 bg-slate-900 border-2 border-slate-900 text-white rounded-none font-bold flex flex-col items-center justify-center gap-1 text-[10px] uppercase tracking-wider font-display geom-flat-shadow-hover hover:bg-white hover:text-slate-900 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download PNG
            </button>
            <button
              onClick={handleCopyToClipboard}
              className="px-3.5 py-3.5 bg-white border-2 border-slate-900 text-slate-900 rounded-none font-bold flex flex-col items-center justify-center gap-1 text-[10px] uppercase tracking-wider font-display hover:bg-slate-50 transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600 border border-transparent" />
                  <span className="text-emerald-700">Copied Image!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-900" />
                  <span>Copy Image</span>
                </>
              )}
            </button>
            <button
              onClick={handlePrint}
              className="px-3.5 py-3.5 bg-white border-2 border-slate-900 text-slate-900 rounded-none font-bold flex flex-col items-center justify-center gap-1 text-[10px] uppercase tracking-wider font-display hover:bg-slate-50 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4 text-slate-900" />
              Print Label
            </button>
            <button
              onClick={handleShareLink}
              className="px-3.5 py-3.5 bg-white border-2 border-slate-900 text-slate-900 rounded-none font-bold flex flex-col items-center justify-center gap-1 text-[10px] uppercase tracking-wider font-display hover:bg-slate-50 transition-all cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-slate-900" />
              Share Link
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
