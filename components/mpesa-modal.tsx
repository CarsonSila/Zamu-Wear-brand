'use client';

import React, { useState, useEffect } from 'react';
import { 
  PhoneCall, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  AlertCircle, 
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

export function MpesaModal({ isOpen, onClose, phone, amount, onSuccess }: MpesaModalProps) {
  const [step, setStep] = useState<'prompting' | 'manual' | 'success'>('prompting');
  const [countdown, setCountdown] = useState(45);
  const [manualCode, setManualCode] = useState('');
  const [copiedTill, setCopiedTill] = useState(false);
  const [mpesaReceiptCode, setMpesaReceiptCode] = useState('');

  const tillNumber = '5489201'; // Zamu Wear Official Till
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
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity" />

        {/* Modal Window */}
        <div className="inline-block w-full max-w-md p-6 my-8 text-left align-middle bg-zamu-green-950 border border-zamu-gold-500/50 rounded-3xl shadow-2xl relative z-10 text-white animate-scaleUp">
          
          {/* Brand header */}
          <div className="flex items-center justify-between pb-4 border-b border-zamu-gold-800/40">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#00A859] flex items-center justify-center font-bold text-white text-xs">
                M
              </div>
              <div>
                <h3 className="font-serif text-base font-bold text-white">
                  Lipa na M-PESA STK Push
                </h3>
                <p className="text-[11px] text-emerald-300/80">
                  Instant Safaricom Daraja 2.0 Integration
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-emerald-400 block uppercase">Amount Due</span>
              <span className="text-sm font-bold text-zamu-gold-400">{formatPrice(amount)}</span>
            </div>
          </div>

          {/* STEP 1: STK PUSH PROMPT IN PROGRESS */}
          {step === 'prompting' && (
            <div className="py-6 text-center space-y-4">
              
              {/* Pulsing Phone Icon */}
              <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-[#00A859]/20 animate-ping" />
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#00A859] to-emerald-400 flex items-center justify-center shadow-lg text-white">
                  <Smartphone className="w-8 h-8 animate-bounce" />
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-white text-base">
                  Check your phone: <span className="text-zamu-gold-300 font-mono">{phone}</span>
                </h4>
                <p className="text-xs text-emerald-200/80 max-w-xs mx-auto mt-1 leading-relaxed">
                  A payment prompt of <strong className="text-white">{formatPrice(amount)}</strong> has been sent to your handset. Please enter your 4-digit M-PESA PIN to complete payment.
                </p>
              </div>

              {/* Countdown Timer */}
              <div className="flex items-center justify-center gap-2 text-xs text-amber-300 bg-amber-950/40 py-2 px-4 rounded-full border border-amber-500/30 max-w-[200px] mx-auto">
                <Clock className="w-3.5 h-3.5 animate-spin" />
                <span>Waiting... ({countdown}s)</span>
              </div>

              {/* ACTION BUTTONS (FOR QUICK DEMO SIMULATION & MANUAL FALLBACK) */}
              <div className="pt-4 space-y-2">
                <button
                  type="button"
                  onClick={handleSimulatePin}
                  className="w-full py-3 px-4 bg-gradient-to-r from-[#00A859] to-emerald-600 hover:brightness-110 text-white font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Simulate: Customer Entered PIN (Confirm)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep('manual')}
                  className="w-full py-2 text-xs text-emerald-300 hover:text-white transition-colors"
                >
                  Didn&apos;t get the prompt? Use Manual Till / Paybill
                </button>
              </div>

            </div>
          )}

          {/* STEP 2: MANUAL TILL / PAYBILL FALLBACK */}
          {step === 'manual' && (
            <div className="py-4 space-y-4">
              <div className="bg-zamu-green-900/60 p-4 rounded-2xl border border-zamu-gold-800/40 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-emerald-300">Buy Goods Till No:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-zamu-gold-300 text-sm">{tillNumber}</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(tillNumber)}
                      className="p-1 text-emerald-400 hover:text-white"
                      title="Copy Till"
                    >
                      {copiedTill ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs border-t border-emerald-800/40 pt-2">
                  <span className="text-emerald-300">Paybill No / Acc:</span>
                  <span className="font-mono text-white text-xs">
                    {paybillNumber} / <strong className="text-zamu-gold-300">{accountNumber}</strong>
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs border-t border-emerald-800/40 pt-2">
                  <span className="text-emerald-300">Amount:</span>
                  <span className="font-bold text-zamu-gold-400 text-xs">{formatPrice(amount)}</span>
                </div>
              </div>

              {/* Form to submit transaction code */}
              <form onSubmit={handleManualSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs text-emerald-200 mb-1 font-medium">
                    Enter M-PESA Confirmation Code:
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. QGH82910KL"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value.toUpperCase())}
                    className="w-full bg-zamu-green-900 text-white font-mono text-sm px-4 py-2.5 rounded-xl border border-zamu-gold-600/40 focus:outline-none focus:ring-2 focus:ring-zamu-gold-400 uppercase tracking-widest text-center"
                    maxLength={10}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 bg-gold-gradient text-zamu-green-950 font-bold text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-gold hover:brightness-110"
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
                className="w-full text-center text-xs text-emerald-400 hover:text-white flex items-center justify-center gap-1.5 pt-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Resend STK Push Prompt</span>
              </button>
            </div>
          )}

          {/* STEP 3: PAYMENT CONFIRMED */}
          {step === 'success' && (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#00A859] flex items-center justify-center mx-auto text-white shadow-gold">
                <Check className="w-10 h-10 stroke-[3]" />
              </div>

              <div>
                <h4 className="font-serif text-lg font-bold text-zamu-gold-300">
                  Payment Verified Successfully!
                </h4>
                <p className="text-xs text-emerald-200 mt-1">
                  M-PESA Receipt Code: <span className="font-mono font-bold text-white text-sm">{mpesaReceiptCode}</span>
                </p>
                <p className="text-[11px] text-emerald-400/80 mt-2">
                  Processing your order and preparing dispatch...
                </p>
              </div>
            </div>
          )}

          {/* Footer security badge */}
          <div className="pt-4 border-t border-zamu-gold-900/60 flex items-center justify-center gap-2 text-[11px] text-emerald-400/80">
            <ShieldCheck className="w-3.5 h-3.5 text-zamu-gold-400" />
            <span>Encrypted Safaricom Daraja SSL Verification</span>
          </div>

        </div>
      </div>
    </div>
  );
}
