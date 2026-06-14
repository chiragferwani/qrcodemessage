/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Wifi, 
  Link2, 
  Mail, 
  Phone, 
  MessageSquare, 
  FileText, 
  PlusCircle, 
  Sparkles,
  Eye,
  EyeOff
} from 'lucide-react';
import { QRType, QRItem } from '../types';

interface MessageFormProps {
  onAddCode: (item: Omit<QRItem, 'id' | 'createdAt'>) => void;
}

export default function MessageForm({ onAddCode }: MessageFormProps) {
  const [activeTab, setActiveTab] = useState<QRType>('text');
  const [title, setTitle] = useState('');
  
  // Specific Type States
  // 1. Text
  const [textContent, setTextContent] = useState('');

  // 2. URL
  const [urlContent, setUrlContent] = useState('');

  // 3. WiFi
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [wifiEncryption, setWifiEncryption] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [wifiHidden, setWifiHidden] = useState(false);
  const [showWifiPassword, setShowWifiPassword] = useState(false);

  // 4. Email
  const [emailAddress, setEmailAddress] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');

  // 5. Phone
  const [phoneNumber, setPhoneNumber] = useState('');

  // 6. SMS
  const [smsPhone, setSmsPhone] = useState('');
  const [smsMessage, setSmsMessage] = useState('');

  // Clear fields or set smart defaults on tab change
  useEffect(() => {
    // Keep title blank or let user edit it freely
  }, [activeTab]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let rawContent = '';
    let finalTitle = title.trim();
    let metadata: QRItem['metadata'] = {};

    switch (activeTab) {
      case 'text':
        if (!textContent.trim()) return;
        rawContent = textContent.trim();
        if (!finalTitle) {
          finalTitle = textContent.length > 25 
            ? textContent.substring(0, 25).trim() + '...' 
            : textContent.trim();
        }
        break;

      case 'url':
        if (!urlContent.trim()) return;
        let formattedUrl = urlContent.trim();
        if (!/^https?:\/\//i.test(formattedUrl)) {
          formattedUrl = `https://${formattedUrl}`;
        }
        rawContent = formattedUrl;
        metadata = { url: formattedUrl };
        if (!finalTitle) {
          try {
            const urlObj = new URL(formattedUrl);
            finalTitle = `Link to ${urlObj.hostname}`;
          } catch {
            finalTitle = `Web Link`;
          }
        }
        break;

      case 'wifi':
        if (!wifiSsid.trim()) return;
        // Format: WIFI:S:SSID;T:WPA;P:PASSWORD;H:true;;
        const enc = wifiEncryption === 'nopass' ? '' : wifiEncryption;
        const pass = wifiEncryption === 'nopass' ? '' : wifiPassword;
        rawContent = `WIFI:S:${wifiSsid.trim()};T:${enc};P:${pass};H:${wifiHidden ? 'true' : 'false'};;`;
        metadata = {
          ssid: wifiSsid.trim(),
          password: pass,
          encryption: wifiEncryption,
          hidden: wifiHidden
        };
        if (!finalTitle) {
          finalTitle = `WiFi: ${wifiSsid.trim()}`;
        }
        break;

      case 'email':
        if (!emailAddress.trim()) return;
        // Format: mailto:email@domain.com?subject=Hello&body=World
        const subjectEncoded = encodeURIComponent(emailSubject.trim());
        const bodyEncoded = encodeURIComponent(emailBody.trim());
        rawContent = `mailto:${emailAddress.trim()}`;
        if (emailSubject || emailBody) {
          rawContent += '?';
          const params: string[] = [];
          if (emailSubject) params.push(`subject=${subjectEncoded}`);
          if (emailBody) params.push(`body=${bodyEncoded}`);
          rawContent += params.join('&');
        }
        metadata = {
          email: emailAddress.trim(),
          subject: emailSubject.trim(),
          body: emailBody.trim()
        };
        if (!finalTitle) {
          finalTitle = `Email to ${emailAddress.trim()}`;
        }
        break;

      case 'phone':
        if (!phoneNumber.trim()) return;
        // Format: tel:+123456789
        rawContent = `tel:${phoneNumber.trim().replace(/\s+/g, '')}`;
        metadata = { phone: phoneNumber.trim() };
        if (!finalTitle) {
          finalTitle = `Call ${phoneNumber.trim()}`;
        }
        break;

      case 'sms':
        if (!smsPhone.trim()) return;
        // Format: SMSTO:phone_number:message
        rawContent = `SMSTO:${smsPhone.trim().replace(/\s+/g, '')}:${smsMessage.trim()}`;
        metadata = {
          phone: smsPhone.trim(),
          message: smsMessage.trim()
        };
        if (!finalTitle) {
          finalTitle = `SMS to ${smsPhone.trim()}`;
        }
        break;
    }

    onAddCode({
      title: finalTitle || 'My QR Code',
      content: rawContent,
      type: activeTab,
      metadata
    });

    // Reset fields
    setTitle('');
    setTextContent('');
    setUrlContent('');
    setWifiSsid('');
    setWifiPassword('');
    setWifiHidden(false);
    setEmailAddress('');
    setEmailSubject('');
    setEmailBody('');
    setPhoneNumber('');
    setSmsPhone('');
    setSmsMessage('');
  };

  const TABS = [
    { id: 'text', label: 'Simple Note', icon: FileText, color: 'text-slate-500 border-slate-500 bg-slate-50' },
    { id: 'url', label: 'Web Link', icon: Link2, color: 'text-blue-500 border-blue-500 bg-blue-50' },
    { id: 'wifi', label: 'WiFi Login', icon: Wifi, color: 'text-emerald-500 border-emerald-500 bg-emerald-50' },
    { id: 'email', label: 'Email Card', icon: Mail, color: 'text-amber-500 border-amber-500 bg-amber-50' },
    { id: 'phone', label: 'Phone Call', icon: Phone, color: 'text-purple-500 border-purple-500 bg-purple-50' },
    { id: 'sms', label: 'SMS Draft', icon: MessageSquare, color: 'text-indigo-500 border-indigo-500 bg-indigo-50' },
  ] as const;

  return (
    <div className="bg-white border-2 border-slate-900 rounded-none p-6 geom-flat-shadow-lg" id="qr-creation-form-container">
      <div className="flex items-center gap-2 mb-5 border-b-2 border-slate-900 pb-3">
        <Sparkles className="w-5 h-5 text-slate-800" />
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-display">Create QR Message</h2>
      </div>

      {/* Tabs list */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-6">
        {TABS.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`p-2.5 rounded-none flex flex-col items-center justify-center gap-1.5 border-2 text-center transition-all duration-150 active:translate-y-0.5 ${
                isActive 
                  ? 'border-slate-900 bg-slate-900 text-white font-bold shadow-none' 
                  : 'border-slate-300 hover:border-slate-900 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] leading-tight font-semibold uppercase tracking-tight break-words max-w-[50px] font-display">{tab.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>

      {/* Actual Form Inputs */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Helper layout title block */}
        <div>
          <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-display" htmlFor="qr-title-input">
            Friendly Label / Title <span className="text-slate-400 font-normal lowercase">(optional)</span>
          </label>
          <input
            id="qr-title-input"
            type="text"
            placeholder="e.g. Guest WiFi Login, My Cafe Menu Address, Call Help"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-900 rounded-none text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white transition-all font-mono"
          />
        </div>

        <div className="border-t-2 border-dashed border-slate-200 my-4" />

        {/* Dynamic Inner Tab Component Fields */}
        <div className="min-h-[140px] flex flex-col justify-center">
          {activeTab === 'text' && (
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-display" htmlFor="qr-text-textarea">
                Add Text Message / Note
              </label>
              <textarea
                id="qr-text-textarea"
                required
                rows={4}
                placeholder="Type passwords, geocode hints, notes, recipes, or codes..."
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-900 rounded-none text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white transition-all font-mono resize-none"
              />
            </div>
          )}

          {activeTab === 'url' && (
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-display" htmlFor="qr-url-input">
                Destination Link / URL
              </label>
              <div className="relative">
                <input
                  id="qr-url-input"
                  required
                  type="text"
                  placeholder="e.g. www.google.com, mycafe.menu/pdf"
                  value={urlContent}
                  onChange={(e) => setUrlContent(e.target.value)}
                  className="w-full pl-3.5 pr-12 py-2.5 bg-slate-50 border-2 border-slate-900 rounded-none text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white transition-all font-mono"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-500 font-mono">HTTPS</span>
              </div>
              <p className="text-[10px] text-slate-500 leading-normal mt-1.5 font-mono">
                Scanners will automatically open browser links upon detection.
              </p>
            </div>
          )}

          {activeTab === 'wifi' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-display" htmlFor="qr-wifi-ssid">
                    WiFi Network Name (SSID)
                  </label>
                  <input
                    id="qr-wifi-ssid"
                    required
                    type="text"
                    placeholder="e.g. Airport_Free_Wifi"
                    value={wifiSsid}
                    onChange={(e) => setWifiSsid(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-900 rounded-none text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white transition-all font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-display" htmlFor="qr-wifi-encryption">
                    Security Type
                  </label>
                  <select
                    id="qr-wifi-encryption"
                    value={wifiEncryption}
                    onChange={(e) => setWifiEncryption(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-900 rounded-none text-xs text-slate-900 focus:outline-none focus:bg-white transition-all font-mono appearance-none"
                  >
                    <option value="WPA">WPA / WPA2 (Default)</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">Unsecured (No Password)</option>
                  </select>
                </div>
              </div>

              {wifiEncryption !== 'nopass' && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-display" htmlFor="qr-wifi-pass">
                    WiFi Password
                  </label>
                  <div className="relative">
                    <input
                      id="qr-wifi-pass"
                      required
                      type={showWifiPassword ? 'text' : 'password'}
                      placeholder="Access Token / Password"
                      value={wifiPassword}
                      onChange={(e) => setWifiPassword(e.target.value)}
                      className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border-2 border-slate-900 rounded-none text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white transition-all font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowWifiPassword(!showWifiPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-900 transition-colors"
                    >
                      {showWifiPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2">
                <input
                  id="qr-wifi-hidden"
                  type="checkbox"
                  checked={wifiHidden}
                  onChange={(e) => setWifiHidden(e.target.checked)}
                  className="rounded-none border-2 border-slate-900 text-slate-950 focus:ring-slate-900 w-4 h-4"
                />
                <label htmlFor="qr-wifi-hidden" className="text-xs text-slate-700 font-semibold cursor-pointer select-none font-display">
                  Hidden network (add hidden flag)
                </label>
              </div>
            </div>
          )}

          {activeTab === 'email' && (
            <div className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-display" htmlFor="qr-email-to">
                  Recipient Email Address
                </label>
                <input
                  id="qr-email-to"
                  required
                  type="email"
                  placeholder="e.g. feedback@mybusiness.com"
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-900 rounded-none text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white transition-all font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-display" htmlFor="qr-email-subj">
                    Email Subject <span className="text-slate-400 font-normal lowercase">(optional)</span>
                  </label>
                  <input
                    id="qr-email-subj"
                    type="text"
                    placeholder="e.g. Quick Feedback inquiry"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-900 rounded-none text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white transition-all font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-display" htmlFor="qr-email-body">
                    Body Template <span className="text-slate-400 font-normal lowercase">(optional)</span>
                  </label>
                  <input
                    id="qr-email-body"
                    type="text"
                    placeholder="e.g. Hi there, I wanted to discuss..."
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-900 rounded-none text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white transition-all font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'phone' && (
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-display" htmlFor="qr-phone-number">
                Phone Number
              </label>
              <input
                id="qr-phone-number"
                required
                type="tel"
                placeholder="e.g. +1 (555) 019-2834"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-900 rounded-none text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white transition-all font-mono"
              />
              <p className="text-[10px] text-slate-500 leading-normal mt-1.5 font-mono">
                Ideal for table-side service, panic buttons, or direct helpline labeling.
              </p>
            </div>
          )}

          {activeTab === 'sms' && (
            <div className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-display" htmlFor="qr-sms-phone">
                  Destination Phone Number
                </label>
                <input
                  id="qr-sms-phone"
                  required
                  type="tel"
                  placeholder="e.g. +1 (555) 049-3402"
                  value={smsPhone}
                  onChange={(e) => setSmsPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-900 rounded-none text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white transition-all font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-display" htmlFor="qr-sms-msg">
                  Auto-filled SMS Body Message
                </label>
                <input
                  id="qr-sms-msg"
                  required
                  type="text"
                  placeholder="e.g. YES to subscribe for alerts!"
                  value={smsMessage}
                  onChange={(e) => setSmsMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-900 rounded-none text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white transition-all font-mono"
                />
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          className="w-full mt-4 py-3.5 bg-slate-900 border-2 border-slate-900 text-white rounded-none font-bold flex items-center justify-center gap-2 hover:bg-white hover:text-slate-900 transition-all duration-150 uppercase tracking-wider font-display text-xs geom-flat-shadow cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          Generate & Add To Board
        </button>
      </form>
    </div>
  );
}
