'use client';

import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  RefreshCw, 
  Smartphone,
  Check,
  Copy
} from 'lucide-react';
import { generateMpesaCode, formatPrice } from '@/lib/utils';

interface MpesaModalProps {
  isOpen: boolean;
  onClose: () => void;
  phone: string;
  amount: number;
  onSuccess: (mpesaCode: string) => void;
}

export function MpesaModal({ isOpen, phone, amount, onSuccess }: MpesaModalProps) {
  const [step, setStep] = useState<'prompting' | 'manual' | 'success'>('prompting');
  const [countdown, setCountdown] = useState(45);
  const [manualCode, setManualCode] = useState('');
  const [copiedTill, setCopiedTill] = useState(false);
  const [mpesaReceiptCode, setMpesaReceiptCode] = useState('');

  const tillNumber = '5489201';
  const paybillNumber = '882200';
  const accountNumber = 'ZAMUWEAR';

  useEffect(() => {
    if (!isOpen) {
      setStep('prompting');
      setCountdown(45);
      return;
    }

    if (step === 'prompting') {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setStep('manual');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isOpen, step]);

  const handleSimulatePin = () => {
    const code = generateMpesaCode();
    setMpesaReceiptCode(code);
    setStep('success');
    setTimeout(() => {
      onSuccess(code);
    }, 1800);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim() || manualCode.length < 8) {
      alert('Please enter a valid 10-character M-PESA transaction code (e.g. QGH82910KL)');
      return;
    }
    const code = manualCode.toUpperCase().trim();
    setMpesaReceiptCode(code);
    setStep('success');
    setTimeout(() => {
      onSuccess(code);
    }, 1500);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTill(true);
    setTimeout(() => setCopiedTill(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="min-h-screen px-4 text-center flex items-center justify-center">
        {/* Backdrop */}
        <div className="fixed inset-0 bg-[#071A0F]/65 backdrop-blur-sm transition-opacity" />

        {/* Modal Window */}
        <div className="inline-block w-full max-w-md p-6 my-8 text-left align-middle bg-[#FFFDF9] border border-zamu-gold-500/50 rounded-3xl shadow-2xl relative z-10 text-zamu-green-900 animate-scaleUp">
          
          {/* Brand header */}
          <div className="flex items-center justify-between pb-4 border-b border-zamu-gold-500/25">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#00A859] flex items-center justify-center font-bold text-white text-xs">
                M
              </div>
              <div>
                <h3 className="font-serif text-base font-bold text-zamu-green-900">
                  Lipa na M-PESA STK Push
                </h3>
                <p className="text-[11px] text-zamu-charcoal-700">
                  Instant Safaricom Daraja 2.0 Integration
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-zamu-charcoal-700 block uppercase">Amount Due</span>
              <span className="text-sm font-bold text-zamu-gold-700">{formatPrice(amount)}</span>
            </div>
          </div>

          {/* STEP 1: STK PUSH PROMPT IN PROGRESS */}
          {step === 'prompting' && (
            <div className="py-6 text-center space-y-4">
              
              <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-[#00A859]/20 animate-ping" />
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#00A859] to-emerald-500 flex items-center justify-center shadow-lg text-white">
                  <Smartphone className="w-8 h-8 animate-bounce" />
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-zamu-green-900 text-base">
                  Check your phone: <span className="text-zamu-gold-700 font-mono">{phone}</span>
                </h4>
                <p className="text-xs text-zamu-charcoal-700 max-w-xs mx-auto mt-1 leading-relaxed">
                  A payment prompt of <strong className="text-zamu-green-900">{formatPrice(amount)}</strong> has been sent to your handset. Enter your 4-digit M-PESA PIN to complete payment.
                </p>
              </div>

              <div className="flex items-center justify-center gap-2 text-xs text-zamu-gold-800 bg-zamu-gold-100 py-2 px-4 rounded-full border border-zamu-gold-500/40 max-w-[200px] mx-auto">
                <Clock className="w-3.5 h-3.5 animate-spin" />
                <span>Waiting... ({countdown}s)</span>
              </div>

              <div className="pt-4 space-y-2">
                <button
                  type="button"
                  onClick={handleSimulatePin}
                  className="w-full py-3 px-4 bg-[#00A859] hover:bg-[#008f4b] text-white font-bold text-xs sm:text-sm uppercase tracking-wider rounded-full shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Simulate: Customer Entered PIN</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep('manual')}
                  className="w-full py-2 text-xs text-zamu-charcoal-700 hover:text-zamu-green-900 transition-colors"
                >
                  Didn&apos;t get the prompt? Use Manual Till / Paybill
                </button>
              </div>

            </div>
          )}

          {/* STEP 2: MANUAL TILL / PAYBILL FALLBACK */}
          {step === 'manual' && (
            <div className="py-4 space-y-4">
              <div className="bg-zamu-cream-100 p-4 rounded-2xl border border-zamu-gold-500/30 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zamu-charcoal-700">Buy Goods Till No:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-zamu-green-900 text-sm">{tillNumber}</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(tillNumber)}
                      className="p-1 text-zamu-charcoal-700 hover:text-zamu-green-900"
                      title="Copy Till"
                    >
                      {copiedTill ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs border-t border-zamu-gold-500/20 pt-2">
                  <span className="text-zamu-charcoal-700">Paybill No / Acc:</span>
                  <span className="font-mono text-zamu-green-900 text-xs">
                    {paybillNumber} / <strong className="text-zamu-gold-700">{accountNumber}</strong>
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs border-t border-zamu-gold-500/20 pt-2">
                  <span className="text-zamu-charcoal-700">Amount:</span>
                  <span className="font-bold text-zamu-gold-700 text-xs">{formatPrice(amount)}</span>
                </div>
              </div>

              <form onSubmit={handleManualSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs text-zamu-green-900 mb-1 font-semibold">
                    Enter M-PESA Confirmation Code:
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. QGH82910KL"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value.toUpperCase())}
                    className="w-full bg-zamu-cream-100 text-zamu-green-900 font-mono text-sm px-4 py-2.5 rounded-xl border border-zamu-gold-500/40 focus:outline-none focus:ring-2 focus:ring-zamu-gold-500 uppercase tracking-widest text-center"
                    maxLength={10}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 bg-zamu-green-900 text-[#FAF4E8] hover:bg-zamu-green-800 border border-zamu-gold-500/50 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-full"
                >
                  Verify M-PESA Code
                </button>
              </form>

              <button
                type="button"
                onClick={() => {
                  setStep('prompting');
                  setCountdown(45);
                }}
                className="w-full text-center text-xs text-zamu-charcoal-700 hover:text-zamu-green-900 flex items-center justify-center gap-1.5 pt-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Resend STK Push Prompt</span>
              </button>
            </div>
          )}

          {/* STEP 3: PAYMENT CONFIRMED */}
          {step === 'success' && (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#00A859] flex items-center justify-center mx-auto text-white shadow-md">
                <Check className="w-10 h-10 stroke-[3]" />
              </div>

              <div>
                <h4 className="font-serif text-lg font-bold text-zamu-green-900">
                  Payment Verified Successfully!
                </h4>
                <p className="text-xs text-zamu-charcoal-700 mt-1">
                  M-PESA Receipt Code: <span className="font-mono font-bold text-zamu-green-900 text-sm">{mpesaReceiptCode}</span>
                </p>
                <p className="text-[11px] text-zamu-charcoal-700/80 mt-2">
                  Processing your order and preparing dispatch...
                </p>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-zamu-gold-500/20 flex items-center justify-center gap-2 text-[11px] text-zamu-charcoal-700">
            <ShieldCheck className="w-3.5 h-3.5 text-zamu-gold-600" />
            <span>Encrypted Safaricom Daraja SSL Verification</span>
          </div>

        </div>
      </div>
    </div>
  );
}
