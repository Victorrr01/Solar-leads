import React, { useState, useEffect } from 'react';
import { FormStep, Lead, ZipMapping } from '../types';
import { lookupZipCode, calculateSolarSavings, SolarEstimate } from '../utils';
import { 
  ArrowRight, 
  ArrowLeft, 
  MapPin, 
  Zap, 
  Sun, 
  CloudSun, 
  Cloud, 
  Home, 
  Building2, 
  CheckCircle2, 
  Phone, 
  Mail, 
  User, 
  ShieldCheck, 
  Sparkles, 
  TrendingDown, 
  Leaf, 
  Calendar, 
  DollarSign,
  AlertCircle,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function IntakeForm() {
  const [step, setStep] = useState<FormStep>('location');
  const [zipCode, setZipCode] = useState('');
  const [zipData, setZipData] = useState<ZipMapping | null>(null);
  const [selectedUtility, setSelectedUtility] = useState('');
  const [monthlyBill, setMonthlyBill] = useState(150);
  const [shadeLevel, setShadeLevel] = useState<'sunny' | 'partial' | 'shady'>('sunny');
  const [ownsHome, setOwnsHome] = useState<boolean | null>(null);
  const [homeType, setHomeType] = useState<'single-family' | 'townhouse' | 'multi-family'>('single-family');
  
  // Contact details
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  
  // TCPA state (Required)
  const [tcpaConsented, setTcpaConsented] = useState(false);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  
  // Final calculation result
  const [estimate, setEstimate] = useState<SolarEstimate | null>(null);
  const [leadSubmitted, setLeadSubmitted] = useState<Lead | null>(null);

  // Auto-lookup city/state and utilities when 5-digit ZIP is entered
  useEffect(() => {
    if (zipCode.length === 5) {
      const data = lookupZipCode(zipCode);
      if (data) {
        setZipData(data);
        // Default to first utility provider
        if (data.utilities.length > 0) {
          setSelectedUtility(data.utilities[0].provider);
        }
        setFormErrors((prev) => {
          const next = { ...prev };
          delete next.zipCode;
          return next;
        });
      } else {
        setZipData(null);
        setSelectedUtility('');
        setFormErrors((prev) => ({ ...prev, zipCode: 'Please enter a valid US zip code.' }));
      }
    } else {
      setZipData(null);
      setSelectedUtility('');
    }
  }, [zipCode]);

  // Handle phone formatting e.g. (123) 456-7890
  const formatPhoneNumber = (value: string) => {
    if (!value) return value;
    const phoneNumber = value.replace(/[^\d]/g, '');
    const phoneNumberLength = phoneNumber.length;
    if (phoneNumberLength < 4) return phoneNumber;
    if (phoneNumberLength < 7) {
      return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
    }
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setPhone(formatted);
    if (formErrors.phone) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next.phone;
        return next;
      });
    }
  };

  // Form step navigation & validation
  const validateStep = (currentStep: FormStep): boolean => {
    const errors: { [key: string]: string } = {};

    if (currentStep === 'location') {
      if (!/^\d{5}$/.test(zipCode)) {
        errors.zipCode = 'Please enter a valid 5-digit zip code.';
      } else if (!zipData) {
        errors.zipCode = 'ZIP code lookup failed. Try another one.';
      }
      if (!selectedUtility) {
        errors.utility = 'Please select your utility provider.';
      }
    }

    if (currentStep === 'utility-shade') {
      if (monthlyBill < 50) {
        errors.monthlyBill = 'Monthly electric bills must be at least $50 for solar eligibility.';
      }
    }

    if (currentStep === 'home-owner') {
      if (ownsHome === null) {
        errors.ownsHome = 'Please select your home ownership status.';
      }
    }

    if (currentStep === 'contact') {
      if (!firstName.trim()) errors.firstName = 'First name is required.';
      if (!lastName.trim()) errors.lastName = 'Last name is required.';
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email.trim() || !emailRegex.test(email)) {
        errors.email = 'Please enter a valid email address.';
      }
      
      const cleanPhone = phone.replace(/[^\d]/g, '');
      if (cleanPhone.length !== 10) {
        errors.phone = 'Please enter a valid 10-digit phone number.';
      }

      if (!tcpaConsented) {
        errors.tcpa = 'You must check the box to consent and receive your custom quote.';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(step)) {
      if (step === 'location') setStep('utility-shade');
      else if (step === 'utility-shade') setStep('home-owner');
      else if (step === 'home-owner') setStep('contact');
      else if (step === 'contact') {
        handleSubmitLead();
      }
    }
  };

  const prevStep = () => {
    if (step === 'utility-shade') setStep('location');
    else if (step === 'home-owner') setStep('utility-shade');
    else if (step === 'contact') setStep('home-owner');
  };

  // Construct TCPA legal agreement text
  const getTcpaConsentText = () => {
    const providerName = zipData?.city ? `Solar Installers Pre-Approved in ${zipData.city}` : 'Solar Savings Partner Network';
    return `By clicking "Calculate Solar Savings & Get Quotes" below, I provide my express written signature consenting to receive telemarketing calls, text messages, pre-recorded messages, and/or interactive voice response (IVR) calls from "${providerName}" and its solar marketing affiliates at the phone number (${phone || 'provided'}) and email address (${email || 'provided'}) I supplied. I understand these communications may be sent using automated systems (such as autodialers or automated telephone dialing systems) even if my number is currently registered on any state, federal, or corporate Do Not Call registry. I acknowledge that my consent is not a purchase condition and is entirely voluntary. Message and data rates may apply. I also agree to the Terms of Use and Privacy Policy.`;
  };

  // Submit collected lead details
  const handleSubmitLead = () => {
    const selectedRate = zipData?.utilities.find(u => u.provider === selectedUtility)?.avgRateKwh || 0.18;
    const calculatedEstimate = calculateSolarSavings(monthlyBill, selectedRate, shadeLevel);
    setEstimate(calculatedEstimate);

    const consentText = getTcpaConsentText();

    const newLead: Lead = {
      id: 'lead_' + Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      zipCode,
      city: zipData?.city || 'Springfield',
      state: zipData?.state || 'IL',
      utilityProvider: selectedUtility,
      monthlyBill,
      shadeLevel,
      ownsHome: ownsHome ?? true,
      homeType,
      firstName,
      lastName,
      email,
      phone,
      tcpaConsented,
      tcpaConsentText: consentText,
    };

    setLeadSubmitted(newLead);

    // Save lead to local storage
    const existingLeadsRaw = localStorage.getItem('solar_quote_leads');
    let leads: Lead[] = [];
    if (existingLeadsRaw) {
      try {
        leads = JSON.parse(existingLeadsRaw);
      } catch (e) {
        console.error(e);
      }
    }
    leads.unshift(newLead);
    localStorage.setItem('solar_quote_leads', JSON.stringify(leads));

    setStep('success');
  };

  // Simple live annual savings estimation while sliding bill
  const currentRate = zipData?.utilities.find(u => u.provider === selectedUtility)?.avgRateKwh || 0.18;
  const liveEstimate = calculateSolarSavings(monthlyBill, currentRate, shadeLevel);

  return (
    <div id="solar-intake-form-container" className="w-full bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-200/50 overflow-hidden shadow-slate-200/30 relative">
      {/* Form Header with Progress Bar */}
      {step !== 'success' && (
        <div className="bg-slate-50/80 border-b border-slate-200/40 px-6 py-6">
          <div className="flex items-center justify-between mb-3.5">
            <span className="text-xs font-bold text-amber-600 uppercase tracking-widest flex items-center gap-1.5 font-display">
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-500 fill-amber-500/10" />
              Pre-Qualification Funnel
            </span>
            <span className="text-xs font-bold text-slate-500">
              {step === 'location' && 'Step 1 of 4'}
              {step === 'utility-shade' && 'Step 2 of 4'}
              {step === 'home-owner' && 'Step 3 of 4'}
              {step === 'contact' && 'Step 4 of 4'}
            </span>
          </div>

          {/* Progress dots & progress line */}
          <div className="relative h-2 bg-slate-200/80 rounded-full overflow-hidden">
            <div 
              className="absolute left-0 top-0 h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-amber-500 transition-all duration-500"
              style={{
                width: 
                  step === 'location' ? '25%' :
                  step === 'utility-shade' ? '50%' :
                  step === 'home-owner' ? '75%' : '95%'
              }}
            />
          </div>
        </div>
      )}

      {/* Main Form Box */}
      <div className="p-6 md:p-8">
        <AnimatePresence mode="wait">
          {step === 'location' && (
            <motion.div
              key="location"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-xl md:text-2xl font-display font-black text-slate-950 tracking-tight">
                  Where do you need solar service?
                </h3>
                <p className="text-slate-500 text-sm mt-1.5 leading-relaxed">
                  We look up your state laws, local rebates, and rates to estimate solar capacity.
                </p>
              </div>

              {/* ZIP Input */}
              <div className="space-y-2">
                <label className="block text-xs md:text-sm font-bold text-slate-800 font-display">Zip Code</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-4 h-5 w-5 text-slate-400" />
                  <input
                    type="text"
                    maxLength={5}
                    placeholder="Enter 5-digit Zip Code (e.g., 90210)"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value.replace(/[^\d]/g, ''))}
                    className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-amber-500 rounded-2xl py-3.5 pl-12 pr-4 text-slate-900 font-bold text-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/10 transition-all duration-200"
                  />
                </div>
                {formErrors.zipCode && (
                  <p className="text-xs text-red-500 flex items-center gap-1 font-semibold mt-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {formErrors.zipCode}
                  </p>
                )}

                {/* ZIP lookup reactive confirmation */}
                {zipData && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex items-center justify-between text-emerald-900 mt-3 shadow-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <span className="text-xs md:text-sm font-bold tracking-wide">
                        Service area: {zipData.city}, {zipData.state}
                      </span>
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-widest bg-emerald-600 text-white px-2.5 py-1 rounded-full shadow-xs">
                      High Potential
                    </span>
                  </motion.div>
                )}
              </div>

              {/* Utility Provider selector */}
              {zipData && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3"
                >
                  <label className="block text-xs md:text-sm font-bold text-slate-800 font-display">Your Power Utility Provider</label>
                  <div className="space-y-2.5">
                    {zipData.utilities.map((utility) => (
                      <label
                        key={utility.provider}
                        className={`flex items-center justify-between p-4 border rounded-2xl cursor-pointer transition-all duration-200 ${
                          selectedUtility === utility.provider
                            ? 'border-amber-500 bg-amber-500/5 ring-1 ring-amber-500'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="utility"
                            value={utility.provider}
                            checked={selectedUtility === utility.provider}
                            onChange={() => setSelectedUtility(utility.provider)}
                            className="text-amber-600 focus:ring-amber-500 h-4.5 w-4.5 accent-amber-600"
                          />
                          <span className="text-sm font-bold text-slate-800">{utility.provider}</span>
                        </div>
                        <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded">
                          ~${utility.avgRateKwh}/kWh
                        </span>
                      </label>
                    ))}
                  </div>
                  {formErrors.utility && (
                    <p className="text-xs text-red-500 flex items-center gap-1 font-semibold mt-1.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {formErrors.utility}
                    </p>
                  )}
                </motion.div>
              )}

              {/* Action Button */}
              <button
                type="button"
                onClick={nextStep}
                className="w-full bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 hover:brightness-105 active:scale-99 text-slate-950 font-display font-black tracking-wide py-4.5 px-6 rounded-2xl transition-all duration-200 shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2 cursor-pointer mt-4"
              >
                Continue to Savings Calculator
                <ArrowRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}

          {step === 'utility-shade' && (
            <motion.div
              key="utility-shade"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-xl md:text-2xl font-display font-black text-slate-950 tracking-tight">
                  Electric bill & roof exposure
                </h3>
                <p className="text-slate-500 text-sm mt-1.5 leading-relaxed">
                  Adjust parameters to view estimated solar savings dynamically.
                </p>
              </div>

              {/* Monthly Bill Slider */}
              <div className="space-y-4 bg-slate-50/80 p-6 rounded-3xl border border-slate-200/50 shadow-xs">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-slate-800 font-display">Average Electric Bill</label>
                  <span className="text-2xl font-display font-black text-slate-950">${monthlyBill}/mo</span>
                </div>
                
                <input
                  type="range"
                  min={50}
                  max={800}
                  step={10}
                  value={monthlyBill}
                  onChange={(e) => setMonthlyBill(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />

                <div className="flex justify-between text-[11px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                  <span>$50</span>
                  <span>$200</span>
                  <span>$400</span>
                  <span>$600</span>
                  <span>$800+</span>
                </div>

                {/* Instant dynamic estimate preview banner */}
                <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest block font-display">
                      Live Pre-Estimate
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      Proj. Annual Solar Savings
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-black text-emerald-600 flex items-center gap-1 justify-end font-display">
                      <TrendingDown className="w-4 h-4" />
                      ${liveEstimate.annualSavings.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold block">
                      ~${liveEstimate.twentyYearSavings.toLocaleString()} over 20 years
                    </span>
                  </div>
                </div>
              </div>

              {/* Shade Level Selector */}
              <div className="space-y-3">
                <label className="block text-sm font-bold text-slate-800 font-display">Sun exposure on your roof</label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setShadeLevel('sunny')}
                    className={`flex flex-col items-center p-4 border rounded-2xl transition-all duration-200 cursor-pointer ${
                      shadeLevel === 'sunny'
                        ? 'border-amber-500 bg-amber-500/5 ring-1 ring-amber-500 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className={`p-2.5 rounded-full mb-2 ${shadeLevel === 'sunny' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                      <Sun className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 font-display">Sunny</span>
                    <span className="text-[9px] text-slate-400 mt-1 font-semibold uppercase tracking-wider">No shade</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShadeLevel('partial')}
                    className={`flex flex-col items-center p-4 border rounded-2xl transition-all duration-200 cursor-pointer ${
                      shadeLevel === 'partial'
                        ? 'border-amber-500 bg-amber-500/5 ring-1 ring-amber-500 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className={`p-2.5 rounded-full mb-2 ${shadeLevel === 'partial' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                      <CloudSun className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 font-display">Partial</span>
                    <span className="text-[9px] text-slate-400 mt-1 font-semibold uppercase tracking-wider">Some shade</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShadeLevel('shady')}
                    className={`flex flex-col items-center p-4 border rounded-2xl transition-all duration-200 cursor-pointer ${
                      shadeLevel === 'shady'
                        ? 'border-amber-500 bg-amber-500/5 ring-1 ring-amber-500 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className={`p-2.5 rounded-full mb-2 ${shadeLevel === 'shady' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                      <Cloud className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 font-display">Shady</span>
                    <span className="text-[9px] text-slate-400 mt-1 font-semibold uppercase tracking-wider">Mostly shady</span>
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={prevStep}
                  className="flex-1 border border-slate-200 hover:border-slate-300 text-slate-600 font-bold py-4.5 px-4 rounded-2xl transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer hover:bg-slate-50"
                >
                  <ArrowLeft className="w-4.5 h-4.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={nextStep}
                  className="flex-[2] bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 hover:brightness-105 active:scale-99 text-slate-950 font-display font-black tracking-wide py-4.5 px-6 rounded-2xl transition-all duration-200 shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2 cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-4.5 h-4.5" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 'home-owner' && (
            <motion.div
              key="home-owner"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-xl md:text-2xl font-display font-black text-slate-950 tracking-tight">
                  Home ownership & type
                </h3>
                <p className="text-slate-500 text-sm mt-1.5 leading-relaxed">
                  Solar installation requires consent of the deed owner of the property.
                </p>
              </div>

              {/* Homeowner Yes / No */}
              <div className="space-y-3.5">
                <label className="block text-sm font-bold text-slate-800 font-display">Do you own your home?</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setOwnsHome(true);
                      setFormErrors((prev) => {
                        const next = { ...prev };
                        delete next.ownsHome;
                        return next;
                      });
                    }}
                    className={`flex items-center justify-center gap-2.5 p-4.5 border rounded-2xl cursor-pointer transition-all duration-200 text-sm md:text-base font-bold ${
                      ownsHome === true
                        ? 'border-amber-500 bg-amber-500/5 ring-1 ring-amber-500 text-amber-950 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                    }`}
                  >
                    <CheckCircle2 className={`w-5 h-5 shrink-0 ${ownsHome === true ? 'text-amber-600' : 'text-slate-300'}`} />
                    Yes, I own it
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setOwnsHome(false);
                      setFormErrors((prev) => {
                        const next = { ...prev };
                        delete next.ownsHome;
                        return next;
                      });
                    }}
                    className={`flex items-center justify-center gap-2.5 p-4.5 border rounded-2xl cursor-pointer transition-all duration-200 text-sm md:text-base font-bold ${
                      ownsHome === false
                        ? 'border-amber-500 bg-amber-500/5 ring-1 ring-amber-500 text-amber-950 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                    }`}
                  >
                    <X className={`w-5 h-5 shrink-0 ${ownsHome === false ? 'text-amber-600' : 'text-slate-300'}`} />
                    No, I rent
                  </button>
                </div>
                {formErrors.ownsHome && (
                  <p className="text-xs text-red-500 flex items-center gap-1 font-semibold mt-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {formErrors.ownsHome}
                  </p>
                )}

                {ownsHome === false && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="p-4 bg-amber-50 border border-amber-100 rounded-2xl text-amber-900 text-xs font-semibold leading-relaxed"
                  >
                    ⚠️ Note: Solar panel purchase and incentive programs typically require authorization from the legal homeowner. Renters can still continue the quote estimation, and we will attempt to find community solar offset subscriptions in your area.
                  </motion.div>
                )}
              </div>

              {/* Home Type */}
              <div className="space-y-3">
                <label className="block text-sm font-bold text-slate-800 font-display">Property Type</label>
                <div className="space-y-2.5">
                  <label
                    className={`flex items-center justify-between p-4 border rounded-2xl cursor-pointer transition-all duration-200 ${
                      homeType === 'single-family'
                        ? 'border-amber-500 bg-amber-500/5 ring-1 ring-amber-500 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="homeType"
                        value="single-family"
                        checked={homeType === 'single-family'}
                        onChange={() => setHomeType('single-family')}
                        className="text-amber-600 focus:ring-amber-500 h-4.5 w-4.5 accent-amber-600"
                      />
                      <span className="text-sm font-bold text-slate-800 flex items-center gap-2">
                        <Home className="w-4 h-4 text-slate-400" />
                        Single Family Home
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Ideal for solar</span>
                  </label>

                  <label
                    className={`flex items-center justify-between p-4 border rounded-2xl cursor-pointer transition-all duration-200 ${
                      homeType === 'townhouse'
                        ? 'border-amber-500 bg-amber-500/5 ring-1 ring-amber-500 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="homeType"
                        value="townhouse"
                        checked={homeType === 'townhouse'}
                        onChange={() => setHomeType('townhouse')}
                        className="text-amber-600 focus:ring-amber-500 h-4.5 w-4.5 accent-amber-600"
                      />
                      <span className="text-sm font-bold text-slate-800 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-slate-400" />
                        Townhouse / Rowhouse
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Qualified</span>
                  </label>

                  <label
                    className={`flex items-center justify-between p-4 border rounded-2xl cursor-pointer transition-all duration-200 ${
                      homeType === 'multi-family'
                        ? 'border-amber-500 bg-amber-500/5 ring-1 ring-amber-500 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="homeType"
                        value="multi-family"
                        checked={homeType === 'multi-family'}
                        onChange={() => setHomeType('multi-family')}
                        className="text-amber-600 focus:ring-amber-500 h-4.5 w-4.5 accent-amber-600"
                      />
                      <span className="text-sm font-bold text-slate-800 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-slate-400" />
                        Multi-Family Duplex / Condo
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Special Rules</span>
                  </label>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={prevStep}
                  className="flex-1 border border-slate-200 hover:border-slate-300 text-slate-600 font-bold py-4.5 px-4 rounded-2xl transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer hover:bg-slate-50"
                >
                  <ArrowLeft className="w-4.5 h-4.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={nextStep}
                  className="flex-[2] bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 hover:brightness-105 active:scale-99 text-slate-950 font-display font-black tracking-wide py-4.5 px-6 rounded-2xl transition-all duration-200 shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2 cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-4.5 h-4.5" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 'contact' && (
            <motion.div
              key="contact"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-xl md:text-2xl font-display font-black text-slate-950 tracking-tight">
                  Where should we send your savings report?
                </h3>
                <p className="text-slate-500 text-sm mt-1.5 leading-relaxed">
                  Your custom design takes about 15 seconds to run. Please verify your contact details to avoid processing errors.
                </p>
              </div>

              {/* Contact Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-display">First Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Jane"
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value);
                        if (formErrors.firstName) {
                          setFormErrors((prev) => {
                            const next = { ...prev };
                            delete next.firstName;
                            return next;
                          });
                        }
                      }}
                      className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-amber-500 rounded-xl py-3 pl-9 pr-3 text-sm text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/5 transition-all duration-200"
                    />
                  </div>
                  {formErrors.firstName && <p className="text-[10px] text-red-500 font-semibold">{formErrors.firstName}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-display">Last Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Doe"
                      value={lastName}
                      onChange={(e) => {
                        setLastName(e.target.value);
                        if (formErrors.lastName) {
                          setFormErrors((prev) => {
                            const next = { ...prev };
                            delete next.lastName;
                            return next;
                          });
                        }
                      }}
                      className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-amber-500 rounded-xl py-3 pl-9 pr-3 text-sm text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/5 transition-all duration-200"
                    />
                  </div>
                  {formErrors.lastName && <p className="text-[10px] text-red-500 font-semibold">{formErrors.lastName}</p>}
                </div>
              </div>

              {/* Email & Phone */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-display">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      placeholder="jane.doe@example.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (formErrors.email) {
                          setFormErrors((prev) => {
                            const next = { ...prev };
                            delete next.email;
                            return next;
                          });
                        }
                      }}
                      className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-amber-500 rounded-xl py-3 pl-10 pr-4 text-sm text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/5 transition-all duration-200"
                    />
                  </div>
                  {formErrors.email && <p className="text-[10px] text-red-500 font-semibold">{formErrors.email}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wide font-display">Phone Number (Required for quote delivery)</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      placeholder="(555) 000-0000"
                      value={phone}
                      onChange={handlePhoneChange}
                      className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-amber-500 rounded-xl py-3 pl-10 pr-4 text-sm text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/5 transition-all duration-200"
                    />
                  </div>
                  {formErrors.phone && <p className="text-[10px] text-red-500 font-semibold">{formErrors.phone}</p>}
                </div>
              </div>

              {/* CRITICAL: VERY CLEAR, COMPLIANT, EXPLICIT TCPA CONSENT BOX */}
              <div className={`border-2 rounded-2xl p-4 md:p-5 space-y-4 shadow-sm transition-all duration-250 ${
                formErrors.tcpa 
                  ? 'border-red-300 bg-red-500/[0.02] shadow-red-100/50' 
                  : tcpaConsented 
                    ? 'border-emerald-300 bg-emerald-500/[0.01]' 
                    : 'border-amber-300 bg-amber-500/[0.03]'
              }`}>
                {/* Visual TCPA Badge Header */}
                <div className="flex items-center justify-between border-b border-dashed pb-2.5 border-slate-200">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    TCPA REGULATORY DISCLOSURE & CONSENT
                  </span>
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
                    🔒 Secure Compliance
                  </span>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="relative flex items-center">
                    <input
                      type="checkbox"
                      id="tcpaConsentCheck"
                      checked={tcpaConsented}
                      onChange={(e) => {
                        setTcpaConsented(e.target.checked);
                        if (formErrors.tcpa) {
                          setFormErrors((prev) => {
                            const next = { ...prev };
                            delete next.tcpa;
                            return next;
                          });
                        }
                      }}
                      className="h-5.5 w-5.5 rounded border-2 border-slate-300 text-amber-600 focus:ring-amber-500 transition-all duration-150 cursor-pointer accent-amber-600 shrink-0"
                    />
                  </div>
                  <label htmlFor="tcpaConsentCheck" className="text-xs md:text-sm font-bold text-slate-900 select-none cursor-pointer leading-snug">
                    I explicitly consent and agree to receive pre-recorded calls, auto-dialed calls, SMS/text messages, and emails at the phone number and email address provided.
                    <span className="text-red-500 ml-0.5">*</span>
                  </label>
                </div>

                {/* Highly readable, explicit legal disclosure text block */}
                <div className="text-[11px] leading-relaxed text-slate-600 bg-slate-50/80 p-3 rounded-xl border border-slate-200/50">
                  <p className="font-semibold text-slate-800 font-display mb-1 text-[10px] uppercase tracking-wider">
                    Full Legal Disclosure (Required for Instant Quotes):
                  </p>
                  {getTcpaConsentText()}
                </div>

                {formErrors.tcpa && (
                  <p className="text-xs text-red-500 flex items-center gap-1.5 font-bold animate-pulse mt-1">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                    {formErrors.tcpa}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3.5">
                <button
                  type="button"
                  onClick={prevStep}
                  className="flex-1 border border-slate-200 hover:border-slate-300 text-slate-600 font-bold py-4.5 px-4 rounded-2xl transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer hover:bg-slate-50"
                >
                  <ArrowLeft className="w-4.5 h-4.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={nextStep}
                  className="flex-[2] bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 hover:brightness-105 active:scale-99 text-slate-950 font-display font-black tracking-wide py-4.5 px-6 rounded-2xl transition-all duration-200 shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2 cursor-pointer"
                >
                  Calculate Solar Savings
                  <ArrowRight className="w-4.5 h-4.5" />
                </button>
              </div>

              <p className="text-[10px] text-slate-400 text-center flex items-center justify-center gap-1.5 font-bold tracking-wide">
                🔒 256-Bit SSL Encryption • Spam Protection Guaranteed • 100% Free Service
              </p>
            </motion.div>
          )}

          {step === 'success' && estimate && leadSubmitted && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              {/* Success Badge */}
              <div className="text-center space-y-2.5">
                <div className="inline-flex p-3 bg-emerald-100/80 text-emerald-600 rounded-full border border-emerald-200 shadow-sm shadow-emerald-100/50">
                  <CheckCircle2 className="w-10 h-10 animate-pulse" />
                </div>
                <h3 className="text-2xl font-display font-black text-slate-950 tracking-tight">
                  Congratulations, {leadSubmitted.firstName}!
                </h3>
                <p className="text-xs md:text-sm font-bold text-emerald-700 bg-emerald-50 inline-block px-4 py-1.5 rounded-full border border-emerald-100/80 tracking-wide">
                  Solar savings report compiled for {leadSubmitted.city}, {leadSubmitted.state}
                </p>
              </div>

              {/* Report Card: Financial Breakdown */}
              <div className="bg-slate-950 text-slate-200 rounded-3xl p-6 md:p-7 border border-slate-800 shadow-xl space-y-5">
                <h4 className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-2 font-display">
                  <Zap className="w-4 h-4 text-amber-400 fill-amber-400/20" />
                  Custom System Estimate
                </h4>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4.5 border-b border-slate-850 pb-5">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Recommended size</span>
                    <span className="text-xl font-extrabold text-white font-mono mt-0.5 block">{estimate.systemSizeKw} kW</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Estimated Panels</span>
                    <span className="text-xl font-extrabold text-white font-mono mt-0.5 block">{estimate.panelsNeeded} Panels</span>
                  </div>
                  <div className="col-span-2 md:col-span-1">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Estimated Payback</span>
                    <span className="text-xl font-extrabold text-amber-400 font-mono mt-0.5 block">~{estimate.paybackPeriodYears} Years</span>
                  </div>
                </div>

                {/* Savings Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4.5 pt-1">
                  <div className="bg-slate-900 border border-slate-800/80 p-4.5 rounded-2xl shadow-inner">
                    <span className="text-xs text-slate-400 block font-bold font-display">Estimated First Year Savings</span>
                    <span className="text-3xl font-display font-black text-emerald-400 block mt-1.5 font-mono">${estimate.annualSavings.toLocaleString()}</span>
                    <span className="text-[10px] text-slate-500 block mt-1 font-semibold uppercase tracking-wider">Offsetting ~90% of utility bill</span>
                  </div>

                  <div className="bg-slate-900 border border-slate-800/80 p-4.5 rounded-2xl shadow-inner">
                    <span className="text-xs text-slate-400 block font-bold font-display">Projected 20-Year Savings</span>
                    <span className="text-3xl font-display font-black text-amber-400 block mt-1.5 font-mono">${estimate.twentyYearSavings.toLocaleString()}</span>
                    <span className="text-[10px] text-slate-500 block mt-1 font-semibold uppercase tracking-wider">Compounded 3% utility inflation</span>
                  </div>
                </div>

                {/* Net Cost calculation info */}
                <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-900 px-4 py-3 rounded-xl border border-slate-800/80">
                  <span className="font-bold">Federal Solar Tax Credit Deduction (IRA):</span>
                  <span className="font-extrabold text-white font-mono">-${estimate.federalTaxCredit.toLocaleString()} (30% Credit)</span>
                </div>
              </div>

              {/* Environment Bento Grid */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest font-display">Your Environmental Impact Equivalent</h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-emerald-500/5 border border-emerald-500/10 p-4 rounded-2xl text-center shadow-xs">
                    <Leaf className="w-5 h-5 text-emerald-600 mx-auto mb-1.5" />
                    <span className="text-lg font-black text-emerald-800 block font-mono leading-none">{estimate.co2ReductionTons} t</span>
                    <span className="text-[9px] font-bold text-slate-500 block uppercase tracking-wider mt-1">CO2 Offset / yr</span>
                  </div>

                  <div className="bg-emerald-500/5 border border-emerald-500/10 p-4 rounded-2xl text-center shadow-xs">
                    <div className="w-5 h-5 mx-auto mb-1.5 flex items-center justify-center font-bold text-base leading-none">🌳</div>
                    <span className="text-lg font-black text-emerald-800 block font-mono leading-none">{estimate.treesPlantedEquivalent}</span>
                    <span className="text-[9px] font-bold text-slate-500 block uppercase tracking-wider mt-1">Trees Planted</span>
                  </div>

                  <div className="bg-emerald-500/5 border border-emerald-500/10 p-4 rounded-2xl text-center shadow-xs">
                    <div className="w-5 h-5 mx-auto mb-1.5 flex items-center justify-center font-bold text-base leading-none">🚗</div>
                    <span className="text-lg font-black text-emerald-800 block font-mono leading-none">{(estimate.carMilesAvoided / 1000).toFixed(1)}k</span>
                    <span className="text-[9px] font-bold text-slate-500 block uppercase tracking-wider mt-1">Miles Un-driven</span>
                  </div>
                </div>
              </div>

              {/* What Happens Next Checklist */}
              <div className="bg-slate-50 border border-slate-200/50 rounded-3xl p-6 space-y-4 shadow-inner">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wider font-display">
                  <Calendar className="w-4.5 h-4.5 text-amber-600" />
                  Your Pre-Approved Next Steps
                </h4>
                
                <div className="space-y-4 text-xs md:text-sm leading-relaxed text-slate-600">
                  <div className="flex gap-3.5">
                    <div className="h-6.5 w-6.5 rounded-full bg-amber-500/10 text-amber-800 font-extrabold flex items-center justify-center shrink-0 border border-amber-500/20 font-display">1</div>
                    <div>
                      <span className="font-bold text-slate-900 block font-display">Virtual Roof Mapping Analysis (Underway)</span>
                      Our engineering program is scanning satellite feeds of your rooftop pitch and shading boundaries.
                    </div>
                  </div>

                  <div className="flex gap-3.5 border-t border-slate-200/60 pt-4">
                    <div className="h-6.5 w-6.5 rounded-full bg-amber-500/10 text-amber-800 font-extrabold flex items-center justify-center shrink-0 border border-amber-500/20 font-display">2</div>
                    <div>
                      <span className="font-bold text-slate-900 block font-display">Introductory Booking Phone Call</span>
                      We will reach out to <strong className="text-slate-900">{leadSubmitted.phone}</strong> shortly to verify your local net-metering caps and arrange your personalized design review.
                    </div>
                  </div>

                  <div className="flex gap-3.5 border-t border-slate-200/60 pt-4">
                    <div className="h-6.5 w-6.5 rounded-full bg-amber-500/10 text-amber-800 font-extrabold flex items-center justify-center shrink-0 border border-amber-500/20 font-display">3</div>
                    <div>
                      <span className="font-bold text-slate-900 block font-display">Compare Certified Quotes</span>
                      Gain direct bidding power by reviewing compiled solar program contracts with competitive rate structures.
                    </div>
                  </div>
                </div>
              </div>

              {/* Reset form button */}
              <button
                type="button"
                onClick={() => {
                  setStep('location');
                  setZipCode('');
                  setZipData(null);
                  setSelectedUtility('');
                  setFirstName('');
                  setLastName('');
                  setEmail('');
                  setPhone('');
                  setTcpaConsented(false);
                  setOwnsHome(null);
                }}
                className="w-full border border-slate-200 hover:bg-slate-50 text-slate-500 font-bold py-3.5 px-4 rounded-2xl transition-all duration-200 cursor-pointer text-xs md:text-sm font-display tracking-wide uppercase"
              >
                Calculate Another Property
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
