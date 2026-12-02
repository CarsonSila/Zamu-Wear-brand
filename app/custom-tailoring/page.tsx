'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { 
  Scissors, 
  Ruler, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  MapPin, 
  Camera, 
  Crown
} from 'lucide-react';
import { GarmentGender, TailoringMeasurements } from '@/lib/types';
import { dataService } from '@/lib/supabaseClient';
import { generateTailoringNumber } from '@/lib/utils';
import confetti from 'canvas-confetti';

const GARMENT_STYLES = [
  { id: 'suit-tuxedo', name: 'Velvet Tuxedo / 3-Piece Suit', gender: 'men', icon: '👔', desc: 'Italian cut peak lapel or shawl lapel' },
  { id: 'corset-gown', name: 'Corseted Evening Gown', gender: 'women', icon: '👗', desc: 'Sculpted boning with dramatic train' },
  { id: 'exec-blazer', name: 'Executive Power Blazer', gender: 'women', icon: '🧥', desc: 'Double-breasted with gold Zamu buttons' },
  { id: 'agbada-senator', name: 'Imperial Agbada & Senator Set', gender: 'men', icon: '👑', desc: 'High-density cashmere with gold embroidery' },
  { id: 'two-piece-coord', name: 'Silk Jacquard Two-Piece Set', gender: 'women', icon: '✨', desc: 'Kimono wrap jacket & high-waist palazzo' },
  { id: 'safari-linen', name: 'Savile Row Safari Linen Suit', gender: 'men', icon: '🌿', desc: 'Breathable Irish linen with pleated trousers' },
  { id: 'custom-other', name: 'Unique Custom Design (From Sketch)', gender: 'unisex', icon: '🎨', desc: 'Completely unique sketch or photo concept' },
];

const FABRIC_OPTIONS = [
  { id: 'italian-velvet', name: 'Heavy Italian Cotton Velvet', tag: 'Luxury Gala & Black Tie', colorHex: '#0C2919' },
  { id: 'duchess-satin', name: 'Pure Duchess Silk Satin', tag: 'Fluid Drape & High Gloss', colorHex: '#C89D3C' },
  { id: 'merino-wool', name: 'Super 150s Pure Merino Wool', tag: 'Executive Tailoring', colorHex: '#121212' },
  { id: 'irish-linen', name: '100% Breathable Irish Linen', tag: 'Summer & Safari Weddings', colorHex: '#C5A059' },
  { id: 'african-brocade', name: 'Metallic Jacquard & Ankara Brocade', tag: 'Regal Ceremonial Wear', colorHex: '#89641B' },
  { id: 'custom-fabric', name: 'Client Provided Fabric / Special Sourcing', tag: 'Atelier Sourcing on Demand', colorHex: '#1E5235' },
];

function TailoringStudioContent() {
  const searchParams = useSearchParams();
  const prefilledGarment = searchParams.get('garment') || '';

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<GarmentGender>('women');
  const [selectedGarment, setSelectedGarment] = useState(prefilledGarment || GARMENT_STYLES[0].name);
  const [selectedFabric, setSelectedFabric] = useState(FABRIC_OPTIONS[0].name);
  const [colorPreference, setColorPreference] = useState('Forest Emerald & Champagne Gold');
  const [occasionDate, setOccasionDate] = useState('');
  const [budgetEstimate, setBudgetEstimate] = useState('Ksh 35,000 - 50,000');
  const [notes, setNotes] = useState(prefilledGarment ? `Interested in bespoke tailored version of: ${prefilledGarment}` : '');
  
  const [measurements, setMeasurements] = useState<TailoringMeasurements>({
    chest: 38,
    bust: 36,
    waist: 28,
    hips: 38,
    shoulder: 16,
    sleeve_length: 24,
    trouser_length: 40,
    dress_length: 58,
    height_cm: 170,
    fit_preference: 'slim',
    studio_fitting: false,
    fitting_location: 'Zamu Wear Atelier, Nairobi',
  });

  const [referenceImages, setReferenceImages] = useState<string[]>([
    'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=1000&auto=format&fit=crop'
  ]);
  const [imageInputUrl, setImageInputUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const handleAddImageUrl = () => {
    if (imageInputUrl.trim()) {
      setReferenceImages([...referenceImages, imageInputUrl.trim()]);
      setImageInputUrl('');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (uploadEvent.target?.result) {
          setReferenceImages([...referenceImages, uploadEvent.target.result as string]);
        }
      };
      reader.readAsDataURL(files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !email.trim()) {
      alert('Please fill in your contact information.');
      setStep(4);
      return;
    }

    setIsSubmitting(true);
    const requestNumber = generateTailoringNumber();

    try {
      await dataService.createTailoringRequest({
        request_number: requestNumber,
        customer_name: customerName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        gender,
        garment_type: selectedGarment,
        fabric_type: selectedFabric,
        color_preference: colorPreference,
        measurements,
        reference_images: referenceImages,
        notes: notes.trim(),
        occasion_date: occasionDate || undefined,
        budget_estimate: budgetEstimate,
        status: 'reviewing',
      });

      setSubmittedCode(requestNumber);
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#C89D3C', '#0C2919', '#E5C97B', '#FAF4E8'],
      });
    } catch (err) {
      console.error('Failed to submit bespoke request', err);
      alert('An error occurred submitting your request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedCode) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-6 animate-scaleUp">
        <div className="w-20 h-20 rounded-full bg-zamu-green-900 border-2 border-zamu-gold-400 flex items-center justify-center mx-auto text-zamu-gold-300 shadow-gold">
          <Crown className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="text-xs uppercase tracking-[0.25em] text-zamu-gold-700 font-bold">
            Bespoke Request Confirmed
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-zamu-green-900">
            Your Custom Design is in Master Hands
          </h2>
          <p className="text-xs sm:text-sm text-zamu-charcoal-700 max-w-md mx-auto">
            Thank you, <strong className="text-zamu-green-900">{customerName}</strong>. Our head master tailor is reviewing your design specifications and measurements.
          </p>
        </div>

        <div className="bg-[#FFFDF9] p-6 rounded-3xl border border-zamu-gold-500/40 text-left space-y-3 shadow-luxury">
          <div className="flex justify-between items-center text-xs pb-3 border-b border-zamu-gold-500/20">
            <span className="text-zamu-charcoal-700">Bespoke Reference Number:</span>
            <span className="font-mono font-bold text-zamu-green-900 text-sm">{submittedCode}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-zamu-charcoal-700">Garment Style:</span>
            <span className="text-zamu-green-900 font-semibold">{selectedGarment}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-zamu-charcoal-700">Fabric &amp; Color:</span>
            <span className="text-zamu-green-900 font-semibold">{selectedFabric} ({colorPreference})</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-zamu-charcoal-700">Fitting Preference:</span>
            <span className="text-zamu-gold-700 font-semibold">
              {measurements.studio_fitting ? 'Private In-Person Studio Fitting (Nairobi)' : 'Made to Submitted Measurements'}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
          <Link
            href={`/order-tracking?code=${submittedCode}`}
            className="w-full sm:w-auto px-8 py-3.5 bg-zamu-green-900 text-[#FAF4E8] hover:bg-zamu-green-800 border border-zamu-gold-500/50 font-bold text-xs uppercase tracking-wider rounded-full"
          >
            Track Tailoring Progress Live
          </Link>
          <Link
            href="/shop"
            className="w-full sm:w-auto px-6 py-3.5 bg-[#FFFDF9] border border-zamu-gold-500/40 text-xs font-semibold rounded-full text-zamu-green-900 hover:bg-zamu-cream-200"
          >
            Back to Storefront
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* HEADER BANNER */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-zamu-gold-100 border border-zamu-gold-500/40 text-zamu-green-900 text-xs font-semibold">
          <Scissors className="w-3.5 h-3.5 text-zamu-gold-600" />
          <span>Haute Couture Made-to-Measure Studio</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-zamu-green-900 leading-tight">
          Request Your Custom Bespoke Design
        </h1>
        <p className="text-xs sm:text-sm text-zamu-charcoal-700 max-w-xl mx-auto">
          Have an outfit tailored to your unique measurements, fabric preferences, or dream sketches at our Nairobi atelier.
        </p>
      </div>

      {/* STEP PROGRESS BAR */}
      <div className="grid grid-cols-4 gap-2 bg-[#FFFDF9] p-2 rounded-2xl border border-zamu-gold-500/35 text-xs shadow-sm">
        <button
          onClick={() => setStep(1)}
          className={`py-2 px-3 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-all ${
            step === 1 ? 'bg-zamu-green-900 text-[#FAF4E8] shadow-sm' : 'text-zamu-charcoal-700 hover:text-zamu-green-900'
          }`}
        >
          <span>1. Style</span>
        </button>
        <button
          onClick={() => setStep(2)}
          className={`py-2 px-3 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-all ${
            step === 2 ? 'bg-zamu-green-900 text-[#FAF4E8] shadow-sm' : 'text-zamu-charcoal-700 hover:text-zamu-green-900'
          }`}
        >
          <span>2. Fabric</span>
        </button>
        <button
          onClick={() => setStep(3)}
          className={`py-2 px-3 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-all ${
            step === 3 ? 'bg-zamu-green-900 text-[#FAF4E8] shadow-sm' : 'text-zamu-charcoal-700 hover:text-zamu-green-900'
          }`}
        >
          <span>3. Fit</span>
        </button>
        <button
          onClick={() => setStep(4)}
          className={`py-2 px-3 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-all ${
            step === 4 ? 'bg-zamu-green-900 text-[#FAF4E8] shadow-sm' : 'text-zamu-charcoal-700 hover:text-zamu-green-900'
          }`}
        >
          <span>4. Vision</span>
        </button>
      </div>

      {/* STEP 1 */}
      {step === 1 && (
        <div className="bg-[#FFFDF9] p-6 sm:p-8 rounded-3xl border border-zamu-gold-500/35 space-y-6 animate-fadeIn shadow-luxury">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-zamu-gold-700 font-semibold block mb-1">
              Step 1 of 4
            </span>
            <h3 className="font-serif text-2xl font-bold text-zamu-green-900">
              Choose Garment Type &amp; Gender
            </h3>
            <p className="text-xs text-zamu-charcoal-700 mt-1">
              Select the base silhouette you want our master atelier to tailor for you.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-zamu-cream-200 p-1.5 rounded-2xl border border-zamu-gold-500/30 max-w-sm">
            {(['women', 'men', 'unisex'] as GarmentGender[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGender(g)}
                className={`flex-1 py-2 text-xs font-bold uppercase rounded-xl transition-all ${
                  gender === g ? 'bg-zamu-green-900 text-[#FAF4E8] shadow-sm' : 'text-zamu-charcoal-700 hover:text-zamu-green-900'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {GARMENT_STYLES.map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => setSelectedGarment(style.name)}
                className={`p-5 rounded-2xl border text-left transition-all space-y-2 relative group ${
                  selectedGarment === style.name
                    ? 'bg-zamu-green-900 text-[#FAF4E8] border-zamu-gold-500 shadow-luxury'
                    : 'bg-[#FAF4E8] text-zamu-green-900 border-zamu-gold-500/30 hover:border-zamu-gold-500'
                }`}
              >
                <div className="text-2xl">{style.icon}</div>
                <h4 className="font-serif text-base font-bold">
                  {style.name}
                </h4>
                <p className={`text-xs leading-relaxed ${selectedGarment === style.name ? 'text-zamu-green-100/80' : 'text-zamu-charcoal-700'}`}>
                  {style.desc}
                </p>
                {selectedGarment === style.name && (
                  <div className="absolute top-4 right-4 text-zamu-gold-300">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                )}
              </button>
            ))}
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-8 py-3.5 bg-zamu-green-900 text-[#FAF4E8] hover:bg-zamu-green-800 border border-zamu-gold-500/50 font-bold text-xs uppercase tracking-wider rounded-full flex items-center gap-2"
            >
              <span>Next: Select Fabric &amp; Colors</span>
              <ArrowRight className="w-4 h-4 text-zamu-gold-300" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div className="bg-[#FFFDF9] p-6 sm:p-8 rounded-3xl border border-zamu-gold-500/35 space-y-6 animate-fadeIn shadow-luxury">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-zamu-gold-700 font-semibold block mb-1">
              Step 2 of 4
            </span>
            <h3 className="font-serif text-2xl font-bold text-zamu-green-900">
              Select Fabric &amp; Color Tones
            </h3>
            <p className="text-xs text-zamu-charcoal-700 mt-1">
              We source only luxury natural fibers and premium brocades.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FABRIC_OPTIONS.map((fabric) => (
              <button
                key={fabric.id}
                type="button"
                onClick={() => setSelectedFabric(fabric.name)}
                className={`p-5 rounded-2xl border text-left transition-all space-y-2 relative ${
                  selectedFabric === fabric.name
                    ? 'bg-zamu-green-900 text-[#FAF4E8] border-zamu-gold-500 shadow-luxury'
                    : 'bg-[#FAF4E8] text-zamu-green-900 border-zamu-gold-500/30 hover:border-zamu-gold-500'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-4 h-4 rounded-full border border-white/60"
                    style={{ backgroundColor: fabric.colorHex }}
                  />
                  <span className={`text-[10px] uppercase tracking-wider font-bold ${selectedFabric === fabric.name ? 'text-zamu-gold-300' : 'text-zamu-gold-700'}`}>
                    {fabric.tag}
                  </span>
                </div>
                <h4 className="font-serif text-base font-bold">
                  {fabric.name}
                </h4>
                {selectedFabric === fabric.name && (
                  <div className="absolute top-4 right-4 text-zamu-gold-300">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                )}
              </button>
            ))}
          </div>

          <div className="pt-2">
            <label className="block text-xs text-zamu-green-900 font-semibold mb-2">
              Specific Color Palette / Pattern Request:
            </label>
            <input
              type="text"
              value={colorPreference}
              onChange={(e) => setColorPreference(e.target.value)}
              placeholder="e.g. Forest Emerald with Gold Satin Peak Lapel, or Ivory Cream Silk with Gold Trim"
              className="w-full bg-[#FAF4E8] text-zamu-green-900 text-xs px-4 py-3 rounded-xl border border-zamu-gold-500/35 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
            />
          </div>

          <div className="pt-4 flex justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-6 py-3 bg-zamu-cream-200 text-zamu-green-900 text-xs font-semibold rounded-full hover:bg-zamu-cream-300 flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="px-8 py-3.5 bg-zamu-green-900 text-[#FAF4E8] hover:bg-zamu-green-800 border border-zamu-gold-500/50 font-bold text-xs uppercase tracking-wider rounded-full flex items-center gap-2"
            >
              <span>Next: Body Measurements</span>
              <ArrowRight className="w-4 h-4 text-zamu-gold-300" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <div className="bg-[#FFFDF9] p-6 sm:p-8 rounded-3xl border border-zamu-gold-500/35 space-y-6 animate-fadeIn shadow-luxury">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-zamu-gold-700 font-semibold block mb-1">
              Step 3 of 4
            </span>
            <h3 className="font-serif text-2xl font-bold text-zamu-green-900">
              Body Measurements &amp; Fitting Style
            </h3>
            <p className="text-xs text-zamu-charcoal-700 mt-1">
              Provide your measurements in inches or request a master fitting session at our Nairobi studio.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-zamu-cream-100 border border-zamu-gold-500/35 flex items-start gap-4">
            <MapPin className="w-6 h-6 text-zamu-gold-600 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-sm text-zamu-green-900">
                <input
                  type="checkbox"
                  checked={measurements.studio_fitting}
                  onChange={(e) => setMeasurements({ ...measurements, studio_fitting: e.target.checked })}
                  className="rounded bg-[#FFFDF9] border-zamu-gold-600 text-zamu-green-900 w-5 h-5 focus:ring-0"
                />
                <span>I would like an In-Person Fitting at Zamu Wear Studio (Nairobi)</span>
              </label>
              <p className="text-xs text-zamu-charcoal-700">
                Our master tailor will take 28 precise anatomical measurements at our atelier or visit your residence in Nairobi.
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <h4 className="text-xs font-bold text-zamu-green-900 uppercase tracking-wider flex items-center gap-1.5">
              <Ruler className="w-4 h-4 text-zamu-gold-600" />
              <span>Input Your Measurements (Inches):</span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block text-zamu-green-900 font-semibold mb-1">Chest / Bust (&quot;)</label>
                <input
                  type="number"
                  value={measurements.chest || ''}
                  onChange={(e) => setMeasurements({ ...measurements, chest: Number(e.target.value), bust: Number(e.target.value) })}
                  placeholder="e.g. 38"
                  className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 text-center font-bold focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                />
              </div>

              <div>
                <label className="block text-zamu-green-900 font-semibold mb-1">Waist (&quot;)</label>
                <input
                  type="number"
                  value={measurements.waist || ''}
                  onChange={(e) => setMeasurements({ ...measurements, waist: Number(e.target.value) })}
                  placeholder="e.g. 30"
                  className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 text-center font-bold focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                />
              </div>

              <div>
                <label className="block text-zamu-green-900 font-semibold mb-1">Hips (&quot;)</label>
                <input
                  type="number"
                  value={measurements.hips || ''}
                  onChange={(e) => setMeasurements({ ...measurements, hips: Number(e.target.value) })}
                  placeholder="e.g. 40"
                  className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 text-center font-bold focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                />
              </div>

              <div>
                <label className="block text-zamu-green-900 font-semibold mb-1">Shoulder-to-Shoulder (&quot;)</label>
                <input
                  type="number"
                  value={measurements.shoulder || ''}
                  onChange={(e) => setMeasurements({ ...measurements, shoulder: Number(e.target.value) })}
                  placeholder="e.g. 17.5"
                  className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 text-center font-bold focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                />
              </div>

              <div>
                <label className="block text-zamu-green-900 font-semibold mb-1">Sleeve Length (&quot;)</label>
                <input
                  type="number"
                  value={measurements.sleeve_length || ''}
                  onChange={(e) => setMeasurements({ ...measurements, sleeve_length: Number(e.target.value) })}
                  placeholder="e.g. 25"
                  className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 text-center font-bold focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                />
              </div>

              <div>
                <label className="block text-zamu-green-900 font-semibold mb-1">Trouser / Inseam (&quot;)</label>
                <input
                  type="number"
                  value={measurements.trouser_length || ''}
                  onChange={(e) => setMeasurements({ ...measurements, trouser_length: Number(e.target.value) })}
                  placeholder="e.g. 41"
                  className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 text-center font-bold focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                />
              </div>

              <div>
                <label className="block text-zamu-green-900 font-semibold mb-1">Dress / Gown Length (&quot;)</label>
                <input
                  type="number"
                  value={measurements.dress_length || ''}
                  onChange={(e) => setMeasurements({ ...measurements, dress_length: Number(e.target.value) })}
                  placeholder="e.g. 58"
                  className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 text-center font-bold focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                />
              </div>

              <div>
                <label className="block text-zamu-green-900 font-semibold mb-1">Total Height (cm)</label>
                <input
                  type="number"
                  value={measurements.height_cm || ''}
                  onChange={(e) => setMeasurements({ ...measurements, height_cm: Number(e.target.value) })}
                  placeholder="e.g. 175"
                  className="w-full bg-[#FAF4E8] text-zamu-green-900 px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 text-center font-bold focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-between">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-6 py-3 bg-zamu-cream-200 text-zamu-green-900 text-xs font-semibold rounded-full hover:bg-zamu-cream-300 flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="px-8 py-3.5 bg-zamu-green-900 text-[#FAF4E8] hover:bg-zamu-green-800 border border-zamu-gold-500/50 font-bold text-xs uppercase tracking-wider rounded-full flex items-center gap-2"
            >
              <span>Next: Reference Photos &amp; Contact</span>
              <ArrowRight className="w-4 h-4 text-zamu-gold-300" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4 */}
      {step === 4 && (
        <form onSubmit={handleSubmit} className="bg-[#FFFDF9] p-6 sm:p-8 rounded-3xl border border-zamu-gold-500/35 space-y-6 animate-fadeIn shadow-luxury">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-zamu-gold-700 font-semibold block mb-1">
              Step 4 of 4
            </span>
            <h3 className="font-serif text-2xl font-bold text-zamu-green-900">
              Reference Sketches, Occasion &amp; Contact Details
            </h3>
            <p className="text-xs text-zamu-charcoal-700 mt-1">
              Attach design photos or sketches so our designers can craft an exact match.
            </p>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-bold text-zamu-green-900 uppercase tracking-wider">
              Upload Design Sketches / Reference Images:
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {referenceImages.map((img, idx) => (
                <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden border border-zamu-gold-500/40 bg-zamu-cream-200">
                  <Image src={img} alt="Reference" fill className="object-cover" />
                  <button
                    type="button"
                    onClick={() => setReferenceImages(referenceImages.filter((_, i) => i !== idx))}
                    className="absolute top-2 right-2 bg-rose-700 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center font-bold shadow-md"
                  >
                    ×
                  </button>
                </div>
              ))}

              <label className="aspect-square rounded-2xl border-2 border-dashed border-zamu-gold-500/50 bg-[#FAF4E8] flex flex-col items-center justify-center p-3 text-center cursor-pointer hover:bg-zamu-cream-200 transition-colors">
                <Camera className="w-6 h-6 text-zamu-gold-600 mb-1" />
                <span className="text-[11px] text-zamu-green-900 font-semibold">Upload File</span>
                <span className="text-[9px] text-zamu-charcoal-700 mt-0.5">JPG, PNG, WEBP</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                placeholder="Or paste an image web link (https://...)"
                value={imageInputUrl}
                onChange={(e) => setImageInputUrl(e.target.value)}
                className="flex-1 bg-[#FAF4E8] text-zamu-green-900 text-xs px-3 py-2 rounded-xl border border-zamu-gold-500/35 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="px-4 py-2 bg-zamu-cream-200 border border-zamu-gold-500/40 text-zamu-green-900 text-xs font-semibold rounded-xl hover:bg-zamu-cream-300"
              >
                Add Link
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zamu-green-900 font-semibold mb-1">Target Occasion Date</label>
              <input
                type="date"
                value={occasionDate}
                onChange={(e) => setOccasionDate(e.target.value)}
                className="w-full bg-[#FAF4E8] text-zamu-green-900 text-xs px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
              />
            </div>

            <div>
              <label className="block text-xs text-zamu-green-900 font-semibold mb-1">Budget Range Estimate</label>
              <select
                value={budgetEstimate}
                onChange={(e) => setBudgetEstimate(e.target.value)}
                className="w-full bg-[#FAF4E8] text-zamu-green-900 text-xs px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
              >
                <option value="Ksh 20,000 - 35,000">Ksh 20,000 – 35,000</option>
                <option value="Ksh 35,000 - 50,000">Ksh 35,000 – 50,000 (Standard Bespoke)</option>
                <option value="Ksh 50,000 - 80,000">Ksh 50,000 – 80,000 (Luxury Gala / Tuxedo)</option>
                <option value="Ksh 80,000+">Ksh 80,000+ (Haute Couture Bridal / Ceremonial)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-zamu-green-900 font-semibold mb-1">Special Design Notes &amp; Custom Requests</label>
            <textarea
              rows={3}
              placeholder="e.g. Please add inner monogram embroidery 'C.S', extra satin lapel sheen, detachable train..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-[#FAF4E8] text-zamu-green-900 text-xs px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
            />
          </div>

          <div className="pt-4 border-t border-zamu-gold-500/20 space-y-4">
            <h4 className="text-xs font-bold text-zamu-green-900 uppercase tracking-wider">
              Your Contact Details for Design Quote &amp; Fittings:
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-zamu-green-900 font-semibold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Carson Sila"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-[#FAF4E8] text-zamu-green-900 text-xs px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                />
              </div>

              <div>
                <label className="block text-xs text-zamu-green-900 font-semibold mb-1">WhatsApp Phone Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. +254 712 345 678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#FAF4E8] text-zamu-green-900 text-xs px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                />
              </div>

              <div>
                <label className="block text-xs text-zamu-green-900 font-semibold mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. client@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#FAF4E8] text-zamu-green-900 text-xs px-3 py-2.5 rounded-xl border border-zamu-gold-500/35 focus:outline-none focus:ring-1 focus:ring-zamu-gold-500"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-between">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="px-6 py-3 bg-zamu-cream-200 text-zamu-green-900 text-xs font-semibold rounded-full hover:bg-zamu-cream-300 flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-10 py-4 bg-zamu-green-900 text-[#FAF4E8] hover:bg-zamu-green-800 border border-zamu-gold-500/50 font-bold text-xs sm:text-sm uppercase tracking-widest rounded-full flex items-center gap-2 disabled:opacity-50"
            >
              <Scissors className="w-4 h-4 text-zamu-gold-300" />
              <span>{isSubmitting ? 'Submitting Design...' : 'Submit Bespoke Tailoring Request'}</span>
            </button>
          </div>
        </form>
      )}

    </div>
  );
}

export default function CustomTailoringPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-zamu-green-900 font-serif">Loading Bespoke Studio...</div>}>
      <TailoringStudioContent />
    </Suspense>
  );
}
