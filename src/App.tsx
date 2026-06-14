/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  QrCode, 
  Plus, 
  Camera, 
  Library, 
  Printer, 
  X, 
  Sparkles, 
  Check,
  Undo2,
  BookmarkCheck
} from 'lucide-react';
import { QRItem } from './types';
import MessageForm from './components/MessageForm';
import QRWorkspace from './components/QRWorkspace';
import QRHistory from './components/QRHistory';
import QRScanner from './components/QRScanner';

const SEED_DATA: QRItem[] = [
  {
    id: 'seed-url-1',
    title: 'Easy QR Message Applet',
    content: window.location.origin,
    type: 'url',
    createdAt: new Date().toISOString(),
    metadata: { url: window.location.origin }
  },
  {
    id: 'seed-wifi-2',
    title: 'Cafe Guest Wi-Fi',
    content: 'WIFI:S:Espresso_Glow_5G;T:WPA;P:FreshlyBrewed2026;H:false;;',
    type: 'wifi',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    metadata: { ssid: 'Espresso_Glow_5G', password: 'FreshlyBrewed2026', encryption: 'WPA' }
  },
  {
    id: 'seed-note-3',
    title: 'Welcome scanning text!',
    content: 'Welcome to QR Message Board! Scan codes easily, load custom templates, and print physical tags instantly.',
    type: 'text',
    createdAt: new Date(Date.now() - 12000000).toISOString()
  }
];

export default function App() {
  const [items, setItems] = useState<QRItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'create' | 'scan'>('create');
  
  // Batch Print Modal State
  const [batchPrintItems, setBatchPrintItems] = useState<QRItem[] | null>(null);

  // Initialize data from localStorage & URL parameters
  useEffect(() => {
    // 1. Get history from localStorage
    const saved = localStorage.getItem('qr_message_board_history');
    let loadedItems: QRItem[] = [];
    if (saved) {
      try {
        loadedItems = JSON.parse(saved);
      } catch (err) {
        console.error('Error parsing localStorage items history', err);
      }
    }

    if (loadedItems.length === 0) {
      loadedItems = SEED_DATA;
      localStorage.setItem('qr_message_board_history', JSON.stringify(SEED_DATA));
    }

    // 2. Check for URL query imports (Sharing capability!)
    const params = new URLSearchParams(window.location.search);
    const sharedText = params.get('text');
    const sharedType = params.get('type') as any;
    const sharedTitle = params.get('title');

    if (sharedText) {
      const type = sharedType || 'text';
      const title = sharedTitle || 'Imported Shared Code';
      
      // Let's check if we already have it in the list to avoid duplicates
      const exists = loadedItems.find(it => it.content === sharedText);
      if (exists) {
        setItems(loadedItems);
        setSelectedId(exists.id);
      } else {
        const newItem: QRItem = {
          id: `share-${Date.now()}`,
          title: title,
          content: sharedText,
          type: type,
          createdAt: new Date().toISOString()
        };
        const updatedList = [newItem, ...loadedItems];
        setItems(updatedList);
        setSelectedId(newItem.id);
        localStorage.setItem('qr_message_board_history', JSON.stringify(updatedList));

        // Let's clear query parameters so refreshing doesnt re-add indefinitely
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
      }
    } else {
      setItems(loadedItems);
      if (loadedItems.length > 0) {
        setSelectedId(loadedItems[0].id);
      }
    }
  }, []);

  // Save changes to localstorage when items state changes
  const updateItemsAndLocalStorage = (updated: QRItem[]) => {
    setItems(updated);
    localStorage.setItem('qr_message_board_history', JSON.stringify(updated));
  };

  const handleAddNewCode = (newItemFields: Omit<QRItem, 'id' | 'createdAt'>) => {
    const freshItem: QRItem = {
      ...newItemFields,
      id: `qr-${Date.now()}`,
      createdAt: new Date().toISOString()
    };

    const updatedList = [freshItem, ...items];
    updateItemsAndLocalStorage(updatedList);
    setSelectedId(freshItem.id);
    
    // Smooth transition message select notification
    const workspaceElement = document.getElementById('qr-active-workspace');
    if (workspaceElement) {
      workspaceElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDeleteItem = (id: string) => {
    const filtered = items.filter(it => it.id !== id);
    updateItemsAndLocalStorage(filtered);
    if (selectedId === id) {
      setSelectedId(filtered.length > 0 ? filtered[0].id : null);
    }
  };

  const handleDeleteMultiple = (ids: string[]) => {
    const filtered = items.filter(it => !ids.includes(it.id));
    updateItemsAndLocalStorage(filtered);
    if (selectedId && ids.includes(selectedId)) {
      setSelectedId(filtered.length > 0 ? filtered[0].id : null);
    }
  };

  const handleTriggerBatchPrint = (selectedItems: QRItem[]) => {
    setBatchPrintItems(selectedItems);
  };

  const handleConfirmBatchPrintExecute = () => {
    if (!batchPrintItems || batchPrintItems.length === 0) return;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    // Build grid columns printout
    let itemsHtml = '';
    
    // Let's promise-based render all of them onto the page
    // For print, we use an in-memory generation pattern
    // That draws HTML elements. The browser renders clean SVG or Canvas
    // Using simple Google Chart or local QRCode library data-urls.
    // Let's generate base64 data URLs for all items first
    // This is incredibly robust in custom frames!
    import('qrcode').then((QRCodeModule) => {
      const renderPromises = batchPrintItems.map((item) => {
        return QRCodeModule.default.toDataURL(item.content, {
          width: 300,
          margin: 1,
          errorCorrectionLevel: 'H'
        }).then((dataUrl) => {
          return `
            <div class="print-grid-item">
              <div class="print-label-header">${item.title}</div>
              <div class="print-label-sub">${item.type.toUpperCase()} CODE</div>
              <img class="print-qr-img" src="${dataUrl}" alt="QR" />
              <div class="print-label-footer">SCAN TO EXPLORE SERVICE</div>
            </div>
          `;
        });
      });

      Promise.all(renderPromises).then((cardsHtmlArray) => {
        const fullGridHtml = cardsHtmlArray.join('');
        const htmlContent = `
          <!DOCTYPE html>
          <html>
          <head>
            <title>Batch Print Sheets</title>
            <style>
              body {
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                margin: 0;
                padding: 1.5in;
                text-align: center;
                background: white;
                color: #0f172a;
              }
              .print-grid {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 24px;
                max-width: 100%;
              }
              .print-grid-item {
                border: 2px dashed #94a3b8;
                padding: 16px;
                border-radius: 12px;
                text-align: center;
                background: white;
                page-break-inside: avoid;
                box-sizing: border-box;
              }
              .print-label-header {
                font-size: 14px;
                font-weight: 700;
                color: #1e293b;
                margin-bottom: 2px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
              }
              .print-label-sub {
                font-size: 8px;
                font-weight: 600;
                color: #64748b;
                letter-spacing: 0.05em;
                margin-bottom: 10px;
              }
              .print-qr-img {
                width: 140px;
                height: 140px;
                margin: 0 auto;
                display: block;
              }
              .print-label-footer {
                font-size: 8px;
                color: #94a3b8;
                font-weight: 500;
                margin-top: 10px;
                letter-spacing: 0.02em;
              }
              @media print {
                body { padding: 0; }
                .print-grid-item { border: 1px dashed #cbd5e1 !important; }
                @page { size: letter; margin: 0.5in; }
              }
            </style>
          </head>
          <body>
            <div class="print-grid">
              ${fullGridHtml}
            </div>
            <script>
              window.onload = function() {
                setTimeout(function() {
                  window.print();
                  setTimeout(function() {
                    window.parent.document.body.removeChild(window.frameElement);
                  }, 100);
                }, 400);
              }
            </script>
          </body>
          </html>
        `;

        iframe.contentDocument?.open();
        iframe.contentDocument?.write(htmlContent);
        iframe.contentDocument?.close();
      });
    });
  };

  const getActiveItem = (): QRItem | null => {
    return items.find(it => it.id === selectedId) || null;
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] text-slate-900 flex flex-col font-sans" id="qr-app-root">
      
      {/* Dynamic Header */}
      <header className="sticky top-0 z-20 bg-white border-b-2 border-slate-900 select-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-900 text-white rounded-none border-2 border-slate-900 flex items-center justify-center">
              <QrCode className="w-5.5 h-5.5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black tracking-tight text-slate-900 uppercase font-display">QR Message Board</span>
                <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider bg-slate-100 border border-slate-900 text-slate-900 rounded-none">
                  <Sparkles className="w-2.5 h-2.5" />
                  HD Studio
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-semibold hidden sm:block">
                Convert notes, links, emails & credentials into scannable QR graphics.
              </p>
            </div>
          </div>

          {/* Quick switcher tabs */}
          <div className="flex bg-white border-2 border-slate-900 p-0.5 rounded-none font-display">
            <button
              onClick={() => setActiveTab('create')}
              className={`px-3.5 py-1.5 rounded-none text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'create'
                  ? 'bg-slate-900 text-white shadow-none'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Plus className="w-4 h-4" />
              Generator
            </button>
            <button
              onClick={() => setActiveTab('scan')}
              className={`px-3.5 py-1.5 rounded-none text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'scan'
                  ? 'bg-slate-900 text-white shadow-none'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Camera className="w-4 h-4" />
              Scanner
            </button>
          </div>
        </div>
      </header>

      {/* Main Container Workspace */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {activeTab === 'create' ? (
            <motion.div
              key="generator-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left Side: Creation Forms & Entry */}
              <div className="lg:col-span-12 xl:col-span-5 space-y-8">
                <MessageForm onAddCode={handleAddNewCode} />
              </div>

              {/* Right Side: Visual workspace & customizers */}
              <div className="lg:col-span-12 xl:col-span-7 space-y-8">
                <QRWorkspace item={getActiveItem()} />
                <QRHistory 
                  items={items}
                  selectedId={selectedId}
                  onSelect={(id) => setSelectedId(id)}
                  onDelete={handleDeleteItem}
                  onDeleteMultiple={handleDeleteMultiple}
                  onBulkPrint={handleTriggerBatchPrint}
                />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="scanner-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="max-w-2xl mx-auto space-y-8"
            >
              <QRScanner onAddParsedItem={handleAddNewCode} />
              
              {/* Short scanner introduction card */}
              <div className="bg-white border-2 border-slate-900 p-6 rounded-none geom-flat-shadow flex items-start gap-4">
                <div className="p-3 bg-slate-100 border-2 border-slate-900 rounded-none text-slate-950 flex-shrink-0">
                  <BookmarkCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider font-display text-slate-900">Scan & Import Physical Tags</h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed mt-1 font-mono">
                    Hold some QR labels in front of your camera, or take a quick snapshot photo with your custom phone camera and upload it file-side. Our system will extract the raw SSID credentials, locations links, or email prompts instantly and allow you to save or customize them code-side.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Batch Print Preview Sheets Overlay */}
      <AnimatePresence>
        {batchPrintItems && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-4"
            id="batch-print-dialog"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-none border-4 border-slate-900 shadow-none geom-flat-shadow-xl overflow-hidden max-w-2xl w-full flex flex-col max-h-[90vh]"
            >
              {/* dialog title info */}
              <div className="p-6 border-b-2 border-slate-900 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider font-display text-slate-900">Print Custom Label Sheets</h3>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                    You have selected {batchPrintItems.length} codes. Ready to format printable templates.
                  </p>
                </div>
                <button
                  onClick={() => setBatchPrintItems(null)}
                  className="p-1 border-2 border-slate-900 rounded-none hover:bg-slate-100 text-slate-900 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable grid preview content */}
              <div className="p-6 bg-slate-50 flex-grow overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-4 border-b-2 border-slate-900">
                {batchPrintItems.map(item => (
                  <div key={item.id} className="p-4 bg-white border-2 border-slate-900 rounded-none text-center font-mono">
                    <h5 className="font-bold text-[11px] uppercase tracking-wider text-slate-900 truncate" title={item.title}>{item.title}</h5>
                    <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider block mt-0.5">{item.type}</span>
                    <div className="w-24 h-24 bg-slate-100 border-2 border-dashed border-slate-400 rounded-none mx-auto my-3 flex items-center justify-center">
                      <QrCode className="w-10 h-10 text-slate-400 animate-pulse" />
                    </div>
                    <span className="text-[9px] text-slate-400 block truncate" title={item.content}>{item.content}</span>
                  </div>
                ))}
              </div>

              {/* Confirm toolbar footer */}
              <div className="p-5 bg-white flex items-center justify-end gap-2.5 font-display">
                <button
                  onClick={() => setBatchPrintItems(null)}
                  className="px-4 py-2 border-2 border-slate-900 hover:bg-slate-50 rounded-none font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmBatchPrintExecute}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-none text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer geom-flat-shadow border-2 border-slate-900"
                >
                  <Printer className="w-4 h-4 text-slate-350" />
                  Launch Print
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="py-8 bg-white border-t-2 border-slate-900 select-none">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest font-mono">
            QR MESSAGE BOARD • DESIGNED WITH ULTIMATE PORTABILITY & DURABILITY
          </p>
        </div>
      </footer>
    </div>
  );
}
