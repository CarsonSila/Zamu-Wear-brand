'use client';

import React, { useState } from 'react';
import { X, Ruler, Sparkles } from 'lucide-react';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  category?: string;
  gender?: string;
}

export function SizeGuideModal({ isOpen, onClose, gender = 'women' }: SizeGuideModalProps) {
  const [unit, setUnit] = useState<'inches' | 'cm'>('inches');
  const [activeTab, setActiveTab] = useState<'women' | 'men'>(gender === 'men' ? 'men' : 'women');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="min-h-screen px-4 text-center flex items-center justify-center">
        {/* Backdrop */}
        <div
          onClick={onClose}
          className="fixed inset-0 bg-[#071A0F]/65 backdrop-blur-sm transition-opacity"
        />

        {/* Modal Window */}
        <div className="inline-block w-full max-w-2xl p-6 sm:p-8 my-8 text-left align-middle bg-[#FFFDF9] border border-zamu-gold-500/50 rounded-3xl shadow-2xl relative z-10 text-zamu-green-900">
          
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-zamu-gold-500/25">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-zamu-cream-200 rounded-xl border border-zamu-gold-500/35 text-zamu-green-900">
                <Ruler className="w-5 h-5 text-zamu-gold-600" />
              </div>
              <div>
                <h3 className="font-serif text-lg sm:text-xl font-bold text-zamu-green-900">
                  Zamu Wear Atelier Size Guide
                </h3>
                <p className="text-xs text-zamu-charcoal-700">
                  Precision measurement charts &amp; fit recommendations
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-zamu-charcoal-700 hover:text-zamu-green-900 p-2 rounded-full hover:bg-zamu-cream-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Gender & Unit Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-3 mt-5">
            <div className="flex items-center bg-zamu-cream-200 p-1 rounded-xl border border-zamu-gold-500/30">
              <button
                onClick={() => setActiveTab('women')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'women'
                    ? 'bg-zamu-green-900 text-[#FAF4E8] shadow-sm'
                    : 'text-zamu-charcoal-700 hover:text-zamu-green-900'
                }`}
              >
                Women&apos;s Sizing
              </button>
              <button
                onClick={() => setActiveTab('men')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'men'
                    ? 'bg-zamu-green-900 text-[#FAF4E8] shadow-sm'
                    : 'text-zamu-charcoal-700 hover:text-zamu-green-900'
                }`}
              >
                Men&apos;s Sizing
              </button>
            </div>

            <div className="flex items-center bg-zamu-cream-200 px-3 py-1 rounded-xl border border-zamu-gold-500/30 text-xs">
              <span className="text-zamu-charcoal-700 mr-2">Unit:</span>
              <button
                onClick={() => setUnit('inches')}
                className={`px-2 py-0.5 rounded font-bold ${
                  unit === 'inches' ? 'text-zamu-green-900 underline decoration-zamu-gold-500' : 'text-zamu-charcoal-700/60'
                }`}
              >
                Inches (&quot;)
              </button>
              <span className="text-zamu-gold-500/50">|</span>
              <button
                onClick={() => setUnit('cm')}
                className={`px-2 py-0.5 rounded font-bold ${
                  unit === 'cm' ? 'text-zamu-green-900 underline decoration-zamu-gold-500' : 'text-zamu-charcoal-700/60'
                }`}
              >
                Centimeters (cm)
              </button>
            </div>
          </div>

          {/* TABLE DATA */}
          <div className="mt-5 overflow-x-auto rounded-xl border border-zamu-gold-500/30">
            {activeTab === 'women' ? (
              <table className="w-full text-xs text-left">
                <thead className="bg-zamu-green-900 text-[#FAF4E8]">
                  <tr>
                    <th className="p-3">UK / Kenya Size</th>
                    <th className="p-3">US Size</th>
                    <th className="p-3">Bust ({unit})</th>
                    <th className="p-3">Waist ({unit})</th>
                    <th className="p-3">Hips ({unit})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zamu-gold-500/15 text-zamu-charcoal-800">
                  <tr>
                    <td className="p-3 font-semibold text-zamu-green-900">UK 6 (XS)</td>
                    <td className="p-3">US 2</td>
                    <td className="p-3">{unit === 'inches' ? '32"' : '81 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '24"' : '61 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '34"' : '86 cm'}</td>
                  </tr>
                  <tr className="bg-zamu-cream-100">
                    <td className="p-3 font-semibold text-zamu-green-900">UK 8 (S)</td>
                    <td className="p-3">US 4</td>
                    <td className="p-3">{unit === 'inches' ? '34"' : '86 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '26"' : '66 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '36"' : '91 cm'}</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-zamu-green-900">UK 10 (M)</td>
                    <td className="p-3">US 6</td>
                    <td className="p-3">{unit === 'inches' ? '36"' : '91 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '28"' : '71 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '38"' : '96 cm'}</td>
                  </tr>
                  <tr className="bg-zamu-cream-100">
                    <td className="p-3 font-semibold text-zamu-green-900">UK 12 (L)</td>
                    <td className="p-3">US 8</td>
                    <td className="p-3">{unit === 'inches' ? '38"' : '96 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '30"' : '76 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '40"' : '101 cm'}</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-zamu-green-900">UK 14 (XL)</td>
                    <td className="p-3">US 10</td>
                    <td className="p-3">{unit === 'inches' ? '40"' : '101 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '32"' : '81 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '42"' : '106 cm'}</td>
                  </tr>
                  <tr className="bg-zamu-cream-100">
                    <td className="p-3 font-semibold text-zamu-green-900">UK 16 (2XL)</td>
                    <td className="p-3">US 12</td>
                    <td className="p-3">{unit === 'inches' ? '42"' : '106 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '34"' : '86 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '44"' : '111 cm'}</td>
                  </tr>
                </tbody>
              </table>
            ) : (
              <table className="w-full text-xs text-left">
                <thead className="bg-zamu-green-900 text-[#FAF4E8]">
                  <tr>
                    <th className="p-3">Suit Size</th>
                    <th className="p-3">Chest ({unit})</th>
                    <th className="p-3">Waist ({unit})</th>
                    <th className="p-3">Shoulder ({unit})</th>
                    <th className="p-3">Sleeve ({unit})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zamu-gold-500/15 text-zamu-charcoal-800">
                  <tr>
                    <td className="p-3 font-semibold text-zamu-green-900">38R (S)</td>
                    <td className="p-3">{unit === 'inches' ? '38"' : '96 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '32"' : '81 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '17.5"' : '44 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '24.5"' : '62 cm'}</td>
                  </tr>
                  <tr className="bg-zamu-cream-100">
                    <td className="p-3 font-semibold text-zamu-green-900">40R (M)</td>
                    <td className="p-3">{unit === 'inches' ? '40"' : '101 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '34"' : '86 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '18"' : '46 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '25"' : '63.5 cm'}</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-zamu-green-900">42R (L)</td>
                    <td className="p-3">{unit === 'inches' ? '42"' : '106 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '36"' : '91 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '18.5"' : '47 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '25.5"' : '65 cm'}</td>
                  </tr>
                  <tr className="bg-zamu-cream-100">
                    <td className="p-3 font-semibold text-zamu-green-900">44R (XL)</td>
                    <td className="p-3">{unit === 'inches' ? '44"' : '111 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '38"' : '96 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '19"' : '48 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '26"' : '66 cm'}</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-zamu-green-900">46R (2XL)</td>
                    <td className="p-3">{unit === 'inches' ? '46"' : '116 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '40"' : '101 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '19.5"' : '50 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '26.5"' : '67 cm'}</td>
                  </tr>
                </tbody>
              </table>
            )}
          </div>

          {/* BESPOKE CALLOUT */}
          <div className="mt-5 p-4 rounded-2xl bg-zamu-cream-100 border border-zamu-gold-500/35 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-zamu-gold-600 shrink-0 mt-0.5" />
            <div className="text-xs text-zamu-charcoal-800">
              <strong className="text-zamu-green-900 block mb-0.5">Need a Made-to-Measure Custom Fit?</strong>
              Every garment can be tailored to your precise body profile. Select &quot;Custom&quot; on any item or request bespoke tailoring from our master cutters.
            </div>
          </div>

          <div className="mt-6 text-right">
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-zamu-green-900 text-[#FAF4E8] hover:bg-zamu-green-800 border border-zamu-gold-500/40 font-bold text-xs uppercase tracking-wider rounded-full shadow-sm"
            >
              Got It, Close
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
