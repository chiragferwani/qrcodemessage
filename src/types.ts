/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type QRType = 'text' | 'url' | 'wifi' | 'email' | 'phone' | 'sms';

export interface QRItem {
  id: string;
  title: string;
  content: string;
  type: QRType;
  createdAt: string;
  metadata?: {
    // WiFi fields
    ssid?: string;
    password?: string;
    encryption?: 'WEP' | 'WPA' | 'nopass';
    hidden?: boolean;
    // Email fields
    email?: string;
    subject?: string;
    body?: string;
    // Phone/SMS fields
    phone?: string;
    message?: string;
    // URL fields
    url?: string;
  };
}

export interface QRStyleSettings {
  fgColor: string;
  bgColor: string;
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
  width: number;
  margin: number;
  style: 'dots' | 'squares';
  centerIcon: 'none' | 'icon' | 'badge';
}
