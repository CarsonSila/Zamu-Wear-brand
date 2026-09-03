'use client';

import React, { useState } from 'react';
import { X, Ruler, Sparkles, CheckCircle2 } from 'lucide-react';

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
          className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
        />

        {/* Modal Window */}
        <div className="inline-block w-full max-w-2xl p-6 sm:p-8 my-8 text-left align-middle bg-zamu-green-950 border border-zamu-gold-600/40 rounded-3xl shadow-2xl relative z-10 text-white">
          
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-zamu-gold-800/40">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-zamu-green-900 rounded-xl border border-zamu-gold-500/30 text-zamu-gold-400">
                <Ruler className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg sm:text-xl font-bold text-zamu-gold-200">
                  Zamu Wear Atelier Size Guide
                </h3>
                <p className="text-xs text-emerald-300/70">
                  Precision measurement charts & fit recommendations
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-emerald-400 hover:text-white p-2 rounded-full hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Gender & Unit Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-3 mt-5">
            <div className="flex items-center bg-zamu-green-900 p-1 rounded-xl border border-zamu-gold-800/40">
              <button
                onClick={() => setActiveTab('women')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'women'
                    ? 'bg-gold-gradient text-zamu-green-950 shadow-sm'
                    : 'text-emerald-300 hover:text-white'
                }`}
              >
                Women&apos;s Sizing
              </button>
              <button
                onClick={() => setActiveTab('men')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'men'
                    ? 'bg-gold-gradient text-zamu-green-950 shadow-sm'
                    : 'text-emerald-300 hover:text-white'
                }`}
              >
                Men&apos;s Sizing
              </button>
            </div>

            <div className="flex items-center bg-zamu-green-900 px-3 py-1 rounded-xl border border-zamu-gold-800/40 text-xs">
              <span className="text-emerald-300/70 mr-2">Unit:</span>
              <button
                onClick={() => setUnit('inches')}
                className={`px-2 py-0.5 rounded font-bold ${
                  unit === 'inches' ? 'text-zamu-gold-400' : 'text-emerald-400/60'
                }`}
              >
                Inches (&quot;)
              </button>
              <span className="text-emerald-700">|</span>
              <button
                onClick={() => setUnit('cm')}
                className={`px-2 py-0.5 rounded font-bold ${
                  unit === 'cm' ? 'text-zamu-gold-400' : 'text-emerald-400/60'
                }`}
              >
                Centimeters (cm)
              </button>
            </div>
          </div>

          {/* TABLE DATA */}
          <div className="mt-5 overflow-x-auto rounded-xl border border-zamu-gold-800/30">
            {activeTab === 'women' ? (
              <table className="w-full text-xs text-left">
                <thead className="bg-zamu-green-900/80 text-zamu-gold-300 border-b border-zamu-gold-800/40">
                  <tr>
                    <th className="p-3">UK / Kenya Size</th>
                    <th className="p-3">US Size</th>
                    <th className="p-3">Bust ({unit})</th>
                    <th className="p-3">Waist ({unit})</th>
                    <th className="p-3">Hips ({unit})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zamu-green-900/50 text-emerald-100">
                  <tr>
                    <td className="p-3 font-semibold text-zamu-gold-300">UK 6 (XS)</td>
                    <td className="p-3">US 2</td>
                    <td className="p-3">{unit === 'inches' ? '32"' : '81 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '24"' : '61 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '34"' : '86 cm'}</td>
                  </tr>
                  <tr className="bg-zamu-green-900/20">
                    <td className="p-3 font-semibold text-zamu-gold-300">UK 8 (S)</td>
                    <td className="p-3">US 4</td>
                    <td className="p-3">{unit === 'inches' ? '34"' : '86 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '26"' : '66 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '36"' : '91 cm'}</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-zamu-gold-300">UK 10 (M)</td>
                    <td className="p-3">US 6</td>
                    <td className="p-3">{unit === 'inches' ? '36"' : '91 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '28"' : '71 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '38"' : '96 cm'}</td>
                  </tr>
                  <tr className="bg-zamu-green-900/20">
                    <td className="p-3 font-semibold text-zamu-gold-300">UK 12 (L)</td>
                    <td className="p-3">US 8</td>
                    <td className="p-3">{unit === 'inches' ? '38"' : '96 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '30"' : '76 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '40"' : '101 cm'}</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-zamu-gold-300">UK 14 (XL)</td>
                    <td className="p-3">US 10</td>
                    <td className="p-3">{unit === 'inches' ? '40"' : '101 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '32"' : '81 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '42"' : '106 cm'}</td>
                  </tr>
                  <tr className="bg-zamu-green-900/20">
                    <td className="p-3 font-semibold text-zamu-gold-300">UK 16 (2XL)</td>
                    <td className="p-3">US 12</td>
                    <td className="p-3">{unit === 'inches' ? '42"' : '106 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '34"' : '86 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '44"' : '111 cm'}</td>
                  </tr>
                </tbody>
              </table>
            ) : (
              <table className="w-full text-xs text-left">
                <thead className="bg-zamu-green-900/80 text-zamu-gold-300 border-b border-zamu-gold-800/40">
                  <tr>
                    <th className="p-3">Suit Size</th>
                    <th className="p-3">Chest ({unit})</th>
                    <th className="p-3">Waist ({unit})</th>
                    <th className="p-3">Shoulder ({unit})</th>
                    <th className="p-3">Sleeve ({unit})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zamu-green-900/50 text-emerald-100">
                  <tr>
                    <td className="p-3 font-semibold text-zamu-gold-300">38R (S)</td>
                    <td className="p-3">{unit === 'inches' ? '38"' : '96 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '32"' : '81 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '17.5"' : '44 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '24.5"' : '62 cm'}</td>
                  </tr>
                  <tr className="bg-zamu-green-900/20">
                    <td className="p-3 font-semibold text-zamu-gold-300">40R (M)</td>
                    <td className="p-3">{unit === 'inches' ? '40"' : '101 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '34"' : '86 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '18"' : '46 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '25"' : '63.5 cm'}</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-zamu-gold-300">42R (L)</td>
                    <td className="p-3">{unit === 'inches' ? '42"' : '106 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '36"' : '91 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '18.5"' : '47 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '25.5"' : '65 cm'}</td>
                  </tr>
                  <tr className="bg-zamu-green-900/20">
                    <td className="p-3 font-semibold text-zamu-gold-300">44R (XL)</td>
                    <td className="p-3">{unit === 'inches' ? '44"' : '111 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '38"' : '96 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '19"' : '48 cm'}</td>
                    <td className="p-3">{unit === 'inches' ? '26"' : '66 cm'}</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-zamu-gold-300">46R (2XL)</td>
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
          <div className="mt-5 p-4 rounded-2xl bg-zamu-green-900/60 border border-zamu-gold-500/40 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-zamu-gold-400 shrink-0 mt-0.5" />
            <div className="text-xs text-emerald-200">
              <strong className="text-zamu-gold-300 block mb-0.5">Need a Made-to-Measure Custom Fit?</strong>
              Every garment can be tailored to your precise body profile. Select &quot;Custom&quot; on any item or request bespoke tailoring from our master cutters.
            </div>
          </div>

          <div className="mt-6 text-right">
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-gold-gradient text-zamu-green-950 font-bold text-xs uppercase tracking-wider rounded-xl shadow-gold hover:brightness-110"
            >
              Got It, Close
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
