/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Search, 
  Trash2, 
  Wifi, 
  Link2, 
  Mail, 
  Phone, 
  MessageSquare, 
  FileText, 
  Printer, 
  Check, 
  Square, 
  CheckSquare,
  Library,
  ChevronRight,
  Download,
  AlertCircle
} from 'lucide-react';
import { QRItem } from '../types';

interface QRHistoryProps {
  items: QRItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onDeleteMultiple: (ids: string[]) => void;
  onBulkPrint: (items: QRItem[]) => void;
}

const TYPE_FILTERS = [
  { id: 'all', label: 'All Items' },
  { id: 'text', label: 'Notes' },
  { id: 'url', label: 'Links' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'email', label: 'Email' },
  { id: 'phone', label: 'Phone' },
  { id: 'sms', label: 'SMS' },
] as const;

export default function QRHistory({
  items,
  selectedId,
  onSelect,
  onDelete,
  onDeleteMultiple,
  onBulkPrint,
}: QRHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);

  // Filter and search logic
  const filteredItems = items.filter(item => {
    const matchesSearch = 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.content.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeFilter === 'all') return matchesSearch;
    return item.type === activeFilter && matchesSearch;
  });

  const toggleSelectAll = () => {
    if (selectedItemIds.length === filteredItems.length) {
      setSelectedItemIds([]);
    } else {
      setSelectedItemIds(filteredItems.map(item => item.id));
    }
  };

  const toggleSelectItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering details selection
    if (selectedItemIds.includes(id)) {
      setSelectedItemIds(prev => prev.filter(itemId => itemId !== id));
    } else {
      setSelectedItemIds(prev => [...prev, id]);
    }
  };

  const handleBulkPrint = () => {
    const printItems = items.filter(it => selectedItemIds.includes(it.id));
    if (printItems.length === 0) return;
    onBulkPrint(printItems);
  };

  const handleBulkDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedItemIds.length} items from your history?`)) {
      onDeleteMultiple(selectedItemIds);
      setSelectedItemIds([]);
    }
  };

  const handleExportCSV = () => {
    if (items.length === 0) {
      alert("No saved QR codes to export.");
      return;
    }

    // Header row
    const headers = ["Title", "Content", "Type", "Timestamp"];

    // Format rows
    const rows = items.map(item => [
      item.title,
      item.content,
      item.type,
      new Date(item.createdAt).toISOString()
    ]);

    // Construct CSV file data with safety quotes for fields containing quotes, commas, or newlines
    const csvContent = [
      headers.join(","),
      ...rows.map(row => 
        row.map(val => {
          const stringVal = val === null || val === undefined ? "" : String(val);
          const escaped = stringVal.replace(/"/g, '""');
          if (escaped.includes(",") || escaped.includes("\n") || escaped.includes("\r") || escaped.includes('"')) {
            return `"${escaped}"`;
          }
          return escaped;
        }).join(",")
      )
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `qr_codes_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white border-2 border-slate-900 rounded-none p-6 geom-flat-shadow-lg flex flex-col h-full min-h-[500px]" id="qr-history-container">
      {/* Title & Stats */}
      <div className="flex items-center justify-between mb-4 border-b-2 border-slate-900 pb-3">
        <div className="flex items-center gap-2">
          <Library className="w-5 h-5 text-slate-800" />
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-display">QR Messages Library</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            title="Export CSV"
            className="p-1 px-2 border-2 border-slate-900 bg-white text-slate-800 hover:bg-slate-100 rounded-none text-[10px] font-bold font-display uppercase flex items-center gap-1 cursor-pointer transition-all active:translate-y-0.5"
          >
            <Download className="w-3.5 h-3.5 text-slate-900" />
            <span>CSV</span>
          </button>
          <span className="text-[10px] font-bold font-mono px-2 py-0.5 bg-slate-100 text-slate-700 border-2 border-slate-900 rounded-none">
            {items.length} SAVED
          </span>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3 mb-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search saved titles or content codes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border-2 border-slate-900 rounded-none text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white transition-all font-mono"
          />
        </div>

        {/* Scrollable category pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-thin select-none max-w-full">
          {TYPE_FILTERS.map(filter => (
            <button
              key={filter.id}
              onClick={() => {
                setActiveFilter(filter.id);
                setSelectedItemIds([]); // reset selection
              }}
              className={`px-3 py-1.5 rounded-none text-[9px] font-bold uppercase tracking-wider font-display border-2 transition-all cursor-pointer ${
                activeFilter === filter.id
                  ? 'bg-slate-900 border-slate-900 text-white shadow-none'
                  : 'bg-white border-slate-300 hover:border-slate-900 hover:bg-slate-50 text-slate-600'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bulk action toolbar (displays only when items are checked) */}
      {selectedItemIds.length > 0 && (
        <div className="p-3 bg-slate-50 border-2 border-slate-900 rounded-none mb-4 flex items-center justify-between text-xs animate-fadeIn font-mono">
          <span className="font-bold text-slate-800">
            {selectedItemIds.length} SELECTED
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleBulkPrint}
              className="px-2.5 py-1 bg-white border-2 border-slate-900 text-slate-900 font-bold rounded-none hover:bg-slate-100 transition-colors flex items-center gap-1 text-[9px] uppercase font-display cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Batch Print
            </button>
            <button
              onClick={handleBulkDelete}
              className="px-2.5 py-1 bg-slate-100 text-red-700 border-2 border-slate-900 font-bold rounded-none hover:bg-red-50 transition-colors flex items-center gap-1 text-[9px] uppercase font-display cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Checklist Header */}
      {filteredItems.length > 0 && (
        <div className="flex items-center justify-between px-2 py-1 mb-1.5 text-[9px] font-bold text-slate-500 uppercase tracking-wider select-none font-display">
          <button 
            onClick={toggleSelectAll}
            className="flex items-center gap-1.5 hover:text-slate-900 transition-colors cursor-pointer"
          >
            {selectedItemIds.length === filteredItems.length ? (
              <CheckSquare className="w-3.5 h-3.5 text-slate-900" />
            ) : (
              <Square className="w-3.5 h-3.5" />
            )}
            Select All
          </button>
          <span>Title / Content</span>
        </div>
      )}

      {/* History scroll list */}
      <div className="flex-1 overflow-y-auto max-h-[360px] pr-1 space-y-2 select-none scrollbar-thin">
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-900 bg-slate-50/30 rounded-none h-full min-h-[220px]">
            <AlertCircle className="w-5 h-5 text-slate-500 mb-2" />
            <p className="text-xs font-bold uppercase tracking-wider font-display text-slate-900">No results found</p>
            <p className="text-[10px] text-slate-400 font-mono mt-1 max-w-[180px] text-center">
              {items.length === 0 
                ? 'Create a QR above; your history will save automatically.' 
                : 'Modify filters or search tags.'}
            </p>
          </div>
        ) : (
          filteredItems.map(item => {
            const isSelected = selectedId === item.id;
            const isChecked = selectedItemIds.includes(item.id);
            
            return (
              <div
                key={item.id}
                onClick={() => onSelect(item.id)}
                className={`p-3 rounded-none border-2 transition-all cursor-pointer flex items-center justify-between group ${
                  isSelected 
                    ? 'bg-slate-50 border-slate-900 font-bold' 
                    : 'bg-white border-slate-300 hover:border-slate-900'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {/* Select Checkbox */}
                  <div 
                    onClick={(e) => toggleSelectItem(item.id, e)}
                    className="p-1 rounded-none hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors flex-shrink-0"
                  >
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-slate-900" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </div>

                  {/* Icon Indicator for Message Type */}
                  <div className="p-2 border-2 border-slate-950 rounded-none bg-slate-50 flex-shrink-0 flex items-center justify-center">
                    {item.type === 'wifi' && <Wifi className="w-4 h-4 text-slate-900" />}
                    {item.type === 'url' && <Link2 className="w-4 h-4 text-slate-900" />}
                    {item.type === 'email' && <Mail className="w-4 h-4 text-slate-900" />}
                    {item.type === 'phone' && <Phone className="w-4 h-4 text-slate-900" />}
                    {item.type === 'sms' && <MessageSquare className="w-4 h-4 text-slate-900" />}
                    {item.type === 'text' && <FileText className="w-4 h-4 text-slate-900" />}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-bold text-slate-900 truncate uppercase tracking-tight font-display">
                      {item.title}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-mono truncate mt-0.5 max-w-[160px] sm:max-w-xs">
                      {item.content}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 ml-2">
                  <span className="text-[9px] text-slate-400 font-mono group-hover:hidden select-none">
                    {new Date(item.createdAt).toLocaleDateString(undefined, { month: '2-digit', day: '2-digit' })}
                  </span>
                  
                  {/* Hover action delete button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Delete "${item.title}"?`)) onDelete(item.id);
                    }}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 border hover:border-slate-300 rounded-none opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                    title="Delete item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 transition-colors flex-shrink-0" />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
