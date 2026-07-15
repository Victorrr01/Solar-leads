import React, { useState } from 'react';
import IntakeForm from './components/IntakeForm';
import Dashboard from './components/Dashboard';
import { 
  Sun, 
  TrendingDown, 
  ShieldCheck, 
  Sparkles, 
  FileText, 
  HelpCircle, 
  ChevronDown, 
  Award, 
  MapPin, 
  PhoneCall, 
  Lock, 
  Users, 
  ArrowRight,
  Database
} from 'lucide-react';
import { motion } from 'motion/react';

// Pre-generated high-quality hero image from our image generation tool
const heroImage = "/src/assets/images/residential_solar_house_1784061219848.jpg";

export default function App() {
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const faqs = [
    {
      q: "What is the 30% Federal Solar Tax Credit?",
      a: "The Federal Residential Clean Energy Credit (re-established and locked under the Inflation Reduction Act) allows homeowners who purchase solar systems to deduct up to 30% of the total installation cost directly from their federal taxes. This is a dollar-for-dollar credit, not just a tax deduction. If your tax liability is less than the credit, it can roll over to subsequent tax years."
    },
    {
      q: "Will solar panels cause damage to my roof?",
      a: "No. When installed by pre-screened, certified professionals, solar panels actually shield and protect your shingles from harsh UV rays, rain, and snow, often extending the lifespan of the roof directly underneath. Installers inspect your roof condition before setting up the racking, and provide structural warranties (typically 10-25 years) covering any water-intrusion or hardware issues."
    },
    {
      q: "What is Net Metering and how does it earn me credits?",
      a: "Net Energy Metering (NEM) is a billing mechanism that credits you for the excess electricity your solar panels produce and send back to the local utility grid. During hot sunny days, your panels will often generate more energy than your house consumes. Your electric meter spins backwards, building up grid credits that automatically offset your electricity consumption during the night or on cloudy days."
    },
    {
      q: "Why is the TCPA Consent checkmark required?",
      a: "The Telephone Consumer Protection Act (TCPA) is a federal regulation designed to protect consumers from unsolicited spam calls. Because solar quotes require complex custom engineering scans of your roof pitch and local utility connection rates, a qualified solar engineer must call you directly to verify your electrical panel specifications. The TCPA checkmark legally authorizes our pre-screened network of local partners to reach out to you."
    }
  ];


  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100/60 text-slate-800 font-sans flex flex-col selection:bg-amber-500/20 selection:text-slate-900 antialiased">
      
      {/* Upper Announcement Bar */}
      <div className="bg-slate-950 text-slate-200 text-center py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-2 border-b border-slate-800/80">
        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-extrabold uppercase text-[9px] tracking-wider shrink-0 animate-pulse">
          Alert
        </span>
        <span className="truncate tracking-wide">Lock in your 30% Federal Residential Solar Tax Credit before program guidelines adjust.</span>
      </div>

      {/* Main Navigation Header */}
      <header className="sticky top-0 z-40 glass-effect border-b border-slate-200/50 shadow-xs px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-tr from-blue-600 via-indigo-600 to-amber-500 text-white rounded-xl shadow-md shadow-indigo-500/10">
            <Sun className="w-5.5 h-5.5 animate-spin-slow fill-white/10" />
          </div>
          <div>
            <h1 className="text-base md:text-xl font-display font-black tracking-tight text-slate-950 leading-none">
              SolarQuote<span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-yellow-500 font-black">Direct</span>
            </h1>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">National Installer Network</p>
          </div>
        </div>

        {/* Dynamic trust rating badge & Hotline */}
        <div className="flex items-center gap-5">
          <div className="hidden lg:flex flex-col items-end border-r border-slate-200/80 pr-5">
            <div className="flex items-center gap-1.5 text-amber-500">
              <span className="text-xs font-black tracking-wide">⭐ 4.9 / 5.0</span>
            </div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">12,500+ Verified Reviews</p>
          </div>

          <a 
            href="tel:18005550199" 
            className="inline-flex items-center gap-2.5 bg-gradient-to-r from-slate-900 to-slate-950 hover:from-slate-800 hover:to-slate-900 text-white px-5 py-2.5 rounded-xl transition-all duration-300 font-bold text-xs md:text-sm shadow-md hover:shadow-lg hover:shadow-slate-950/10 active:scale-98"
          >
            <PhoneCall className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="hidden sm:inline tracking-wide">Call Toll-Free:</span> (800) 555-0199
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white py-16 md:py-24 px-4 md:px-8 overflow-hidden border-b border-slate-900">
        {/* Decorative background sun radial & glass glow rings */}
        <div className="absolute right-[-10%] top-[-10%] w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />
        <div className="absolute left-[15%] bottom-[-10%] w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-3xl -z-10 pointer-events-none" />
        <div className="absolute left-[-5%] top-[20%] w-[300px] h-[300px] bg-indigo-600/5 rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Hero text branding */}
          <div className="lg:col-span-7 space-y-8 text-left">
            <div className="inline-flex items-center gap-2 bg-slate-900/80 border border-slate-800/80 text-amber-400 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider shadow-inner">
              <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500/10 animate-pulse" />
              Maximize Your Solar Savings
            </div>

            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-black tracking-tight text-white leading-[1.12]">
                Stop Renting Your Power. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400">
                  Own Your Energy.
                </span>
              </h2>
              
              <p className="text-slate-300 text-sm md:text-base lg:text-lg leading-relaxed max-w-2xl font-medium tracking-wide">
                Homeowners in qualified zip codes are slashing their variable utility bills by up to 70%. Calculate your regional solar incentives, compare rates, and access pre-approved installers instantly.
              </p>
            </div>

            {/* Three key value bullet highlights */}
            <div className="space-y-4.5 pt-2">
              <div className="flex items-start gap-3.5">
                <div className="p-2 bg-slate-900/90 rounded-xl border border-slate-800/80 text-amber-400 mt-0.5 shrink-0 shadow-md">
                  <TrendingDown className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm md:text-base font-display font-bold text-slate-100">Instantly Slash Variable Electric Costs</h4>
                  <p className="text-xs md:text-sm text-slate-400 mt-0.5 leading-relaxed">Swap high utility bills for low, predictable, guaranteed solar power rates.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2 bg-slate-900/90 rounded-xl border border-slate-800/80 text-amber-400 mt-0.5 shrink-0 shadow-md">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm md:text-base font-display font-bold text-slate-100">Top-Tier Hardware Options</h4>
                  <p className="text-xs md:text-sm text-slate-400 mt-0.5 leading-relaxed">Compare high-efficiency panels and battery storage solutions tailored to your roof.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2 bg-slate-900/90 rounded-xl border border-slate-800/80 text-amber-400 mt-0.5 shrink-0 shadow-md">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm md:text-base font-display font-bold text-slate-100">Increase Home Market Value by ~4.1%</h4>
                  <p className="text-xs md:text-sm text-slate-400 mt-0.5 leading-relaxed">Increase home equity instantly. Solar systems are completely exempt from property tax increases.</p>
                </div>
              </div>
            </div>

            {/* Premium architectural home image background decoration */}
            <div className="relative rounded-3xl overflow-hidden border border-slate-800/80 shadow-2xl h-48 md:h-64 lg:h-72 w-full hidden md:block">
              <img 
                src={heroImage} 
                alt="Suburban Residential Home with Premium Solar Panels" 
                className="w-full h-full object-cover brightness-[0.8] hover:scale-102 transition-all duration-1000"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-4 left-4 flex items-center gap-2.5 bg-slate-950/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-800/80 text-xs text-slate-200 shadow-lg">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-medium tracking-wide">124 virtual home scans processed in your state today</span>
              </div>
            </div>

          </div>

          {/* Hero Form wizard on right side */}
          <div className="lg:col-span-5 w-full">
            <IntakeForm />
          </div>

        </div>
      </section>

      {/* How it works - Interactive Process Timeline */}
      <section className="bg-white border-y border-slate-200/60 py-16 md:py-24 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold text-amber-600 uppercase tracking-widest block mb-2 font-display">The Process</span>
            <h3 className="text-2xl md:text-4xl font-display font-black text-slate-950 tracking-tight">
              Get Your Custom System in 3 Easy Steps
            </h3>
            <p className="text-slate-500 text-sm md:text-base mt-2 leading-relaxed">
              We guide you from initial satellite calculation to final grid authorization with zero stress.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="group space-y-4 bg-gradient-to-b from-slate-50/60 to-white/80 p-8 rounded-3xl border border-slate-200/50 hover:border-slate-300/80 transition-all duration-300 text-left shadow-xs hover:shadow-lg hover:shadow-slate-100/30">
              <div className="w-11 h-11 bg-gradient-to-tr from-slate-900 to-slate-950 group-hover:from-amber-500 group-hover:to-yellow-500 text-white group-hover:text-slate-950 rounded-2xl font-black flex items-center justify-center text-lg shadow-md shadow-slate-950/5 group-hover:shadow-amber-500/15 transition-all duration-300">
                1
              </div>
              <h4 className="text-lg md:text-xl font-display font-bold text-slate-950">Enter Location & Bill</h4>
              <p className="text-slate-500 text-xs md:text-sm leading-relaxed tracking-wide">
                Supply your zip code and utility bill. Our software maps local electricity tariffs and solar irradiance records to establish your baseline energy parameters.
              </p>
            </div>

            {/* Step 2 */}
            <div className="group space-y-4 bg-gradient-to-b from-slate-50/60 to-white/80 p-8 rounded-3xl border border-slate-200/50 hover:border-slate-300/80 transition-all duration-300 text-left shadow-xs hover:shadow-lg hover:shadow-slate-100/30">
              <div className="w-11 h-11 bg-gradient-to-tr from-slate-900 to-slate-950 group-hover:from-amber-500 group-hover:to-yellow-500 text-white group-hover:text-slate-950 rounded-2xl font-black flex items-center justify-center text-lg shadow-md shadow-slate-950/5 group-hover:shadow-amber-500/15 transition-all duration-300">
                2
              </div>
              <h4 className="text-lg md:text-xl font-display font-bold text-slate-950">Verify Property Owner Details</h4>
              <p className="text-slate-500 text-xs md:text-sm leading-relaxed tracking-wide">
                Provide contact verification details and your explicit TCPA agreement checkmark. A solar engineer runs a premium 3D LIDAR model of your roof spacing.
              </p>
            </div>

            {/* Step 3 */}
            <div className="group space-y-4 bg-gradient-to-b from-slate-50/60 to-white/80 p-8 rounded-3xl border border-slate-200/50 hover:border-slate-300/80 transition-all duration-300 text-left shadow-xs hover:shadow-lg hover:shadow-slate-100/30">
              <div className="w-11 h-11 bg-gradient-to-tr from-slate-900 to-slate-950 group-hover:from-amber-500 group-hover:to-yellow-500 text-white group-hover:text-slate-950 rounded-2xl font-black flex items-center justify-center text-lg shadow-md shadow-slate-950/5 group-hover:shadow-amber-500/15 transition-all duration-300">
                3
              </div>
              <h4 className="text-lg md:text-xl font-display font-bold text-slate-950">Compare & Choose</h4>
              <p className="text-slate-500 text-xs md:text-sm leading-relaxed tracking-wide">
                Review local program qualifications side-by-side. Confirm which local installers offer the highest warranty protection and lowest per-kWh net prices.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Benefits Highlight bento grid */}
      <section className="py-16 md:py-24 px-4 md:px-8 max-w-7xl mx-auto text-center">
        <span className="text-xs font-bold text-amber-600 uppercase tracking-widest block mb-2 font-display">Unmatched Integrity</span>
        <h3 className="text-2xl md:text-4xl font-display font-black text-slate-950 tracking-tight mb-3">
          Why Homeowners Trust Our Platform
        </h3>
        <p className="text-slate-500 text-sm md:text-base max-w-2xl mx-auto mb-12 leading-relaxed">
          We operate as an independent consumer protection service. Our only goal is matching homeowners with highly rated, vetted local solar utility installers.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          <div className="bg-white border border-slate-200/60 p-7 rounded-2xl hover:border-slate-300/80 hover:shadow-lg hover:shadow-slate-100/20 transition-all duration-300 text-left space-y-3 shadow-xs">
            <div className="p-2.5 bg-amber-500/10 text-amber-700 rounded-xl w-fit border border-amber-500/20">
              <ShieldCheck className="w-5 h-5 text-amber-600" />
            </div>
            <h4 className="font-display font-bold text-slate-950 text-base md:text-lg">Vetted Installers</h4>
            <p className="text-xs md:text-sm text-slate-500 leading-relaxed">
              Every solar installer in our direct network has been verified for licensing, liability insurance, BBB grades, and strong ratings.
            </p>
          </div>

          <div className="bg-white border border-slate-200/60 p-7 rounded-2xl hover:border-slate-300/80 hover:shadow-lg hover:shadow-slate-100/20 transition-all duration-300 text-left space-y-3 shadow-xs">
            <div className="p-2.5 bg-amber-500/10 text-amber-700 rounded-xl w-fit border border-amber-500/20">
              <Users className="w-5 h-5 text-amber-600" />
            </div>
            <h4 className="font-display font-bold text-slate-950 text-base md:text-lg">TCPA Safe Network</h4>
            <p className="text-xs md:text-sm text-slate-500 leading-relaxed">
              No relentless robocalls from random numbers. Your data is distributed only to pre-approved matching providers in our secure loop.
            </p>
          </div>

          <div className="bg-white border border-slate-200/60 p-7 rounded-2xl hover:border-slate-300/80 hover:shadow-lg hover:shadow-slate-100/20 transition-all duration-300 text-left space-y-3 shadow-xs">
            <div className="p-2.5 bg-amber-500/10 text-amber-700 rounded-xl w-fit border border-amber-500/20">
              <FileText className="w-5 h-5 text-amber-600" />
            </div>
            <h4 className="font-display font-bold text-slate-950 text-base md:text-lg">Unbiased Quotes</h4>
            <p className="text-xs md:text-sm text-slate-500 leading-relaxed">
              Compare multiple competing proposals to secure bargaining power. Save thousands over accepting a single solicitor's initial offer.
            </p>
          </div>

          <div className="bg-white border border-slate-200/60 p-7 rounded-2xl hover:border-slate-300/80 hover:shadow-lg hover:shadow-slate-100/20 transition-all duration-300 text-left space-y-3 shadow-xs">
            <div className="p-2.5 bg-amber-500/10 text-amber-700 rounded-xl w-fit border border-amber-500/20">
              <Lock className="w-5 h-5 text-amber-600" />
            </div>
            <h4 className="font-display font-bold text-slate-950 text-base md:text-lg">Data Confidentiality</h4>
            <p className="text-xs md:text-sm text-slate-500 leading-relaxed">
              We utilize military-grade 256-bit encryption pipelines. Your details are secured and we never sell lists to bulk spam databases.
            </p>
          </div>
        </div>
      </section>

      {/* Accordion FAQs Section */}
      <section className="bg-slate-50 border-t border-slate-200/60 py-16 md:py-24 px-4 md:px-8">
        <div className="max-w-3xl mx-auto space-y-10">
          <div className="text-center">
            <span className="text-xs font-bold text-amber-600 uppercase tracking-widest block mb-2 font-display">Got Questions?</span>
            <h3 className="text-2xl md:text-4xl font-display font-black text-slate-950 tracking-tight">
              Frequently Asked Questions
            </h3>
            <p className="text-slate-500 text-sm md:text-base mt-2">
              Read transparent explanations about solar technology, financing programs, and compliance regulations.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div 
                key={idx} 
                className="bg-white border border-slate-200/60 rounded-2xl overflow-hidden transition-all duration-300 shadow-xs hover:border-slate-300"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full flex items-center justify-between px-6 py-5 text-left font-display font-bold text-slate-900 hover:bg-slate-50/50 transition-colors text-sm md:text-base cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <HelpCircle className="w-4.5 h-4.5 text-amber-600 shrink-0" />
                    {faq.q}
                  </span>
                  <ChevronDown 
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-300 ${activeFaq === idx ? 'rotate-180 text-amber-600' : ''}`} 
                  />
                </button>
                
                {activeFaq === idx && (
                  <div className="px-6 pb-5 text-xs md:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-4 bg-slate-50/30">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TCPA Disclaimers and Compliance Footer Redundancy Section */}
      <footer className="bg-slate-950 text-slate-400 py-16 px-4 md:px-8 border-t border-slate-900">
        <div className="max-w-7xl mx-auto space-y-10">
          
          {/* Logo and Helpline Grid */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-slate-900">
            <div>
              <div className="flex items-center gap-2.5 text-white">
                <Sun className="w-6 h-6 text-amber-500 fill-amber-500/20" />
                <span className="font-display font-extrabold tracking-tight text-lg">SolarQuote<span className="text-amber-500">Direct</span></span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Independent Consumer Matching & Energy Savings Portal</p>
            </div>
            
            <div className="text-left md:text-right">
              <span className="text-xs text-slate-500 block">Questions or Complaint Registry?</span>
              <a href="tel:18005550199" className="text-white font-display font-black text-lg md:text-xl hover:text-amber-400 transition-colors duration-300 flex items-center gap-1.5 md:justify-end mt-1">
                📞 (800) 555-0199
              </a>
            </div>
          </div>

          {/* CRITICAL: VERY CLEAR TCPA REGULATORY NOTICE FOOTER */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest flex items-center gap-2 font-display">
              <ShieldCheck className="w-4 h-4 text-amber-500" />
              Required Regulatory Consumer Disclosures (TCPA Compliance)
            </h4>
            <p className="text-[11px] leading-relaxed text-slate-500 text-justify font-medium">
              SolarQuoteDirect is an independent marketing connection portal and does not act as an installer or direct solar financial underwriter. By inputting your personal telephone, mobile cellular number, or email address in the lead capture system on this website, you are submitting an explicit written inquiry to receive solar system specifications and installer cost bids. You verify that the contact number you provided belongs directly to you and is registered in your legal name. You understand that submitting this lead form serves as a legal signature under the Telephone Consumer Protection Act (TCPA), authorizing matching pre-approved contractors, local solar installers, or marketing partners to contact you utilizing telephone calls, short message service (SMS/MMS), interactive automated pre-recorded voice loops, or email notifications. This contact may be initiated via automatic telephone dialing systems (ATDS) or advanced CRM robocall systems even if your submitted line is registered on any state, federal, local, or corporate Do Not Call lists. Your consent is strictly voluntary and you are not required to provide consent as a prerequisite to buy any solar hardware, utility offset plans, or equipment. You can revoke your telemarketing inquiry consent at any point by calling (800) 555-0199 or emailing registry@solarquotedirect.com with "TCPA Opt Out" in the subject line.
            </p>
          </div>

          {/* Compliance & Admin Link Footer bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-slate-900 text-xs text-slate-500">
            <p className="font-medium">© 2026 SolarQuoteDirect. All rights reserved. Built with pride under TCPA/FCRA regulations.</p>
            
            <div className="flex flex-wrap items-center gap-5">
              <span className="hover:text-slate-300 transition-colors cursor-pointer">Privacy Policy</span>
              <span className="hover:text-slate-300 transition-colors cursor-pointer">Terms of Use</span>
              <span className="hover:text-slate-300 transition-colors cursor-pointer">Do Not Call Registry</span>
              
              {/* Discrete Administrative Database Portal Button */}
              <button
                onClick={() => setIsAdminOpen(true)}
                className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-amber-400 px-3.5 py-1.5 rounded-xl border border-slate-800 transition-all duration-200 cursor-pointer font-mono font-bold"
              >
                <Database className="w-3.5 h-3.5 text-amber-500" />
                Leads DB
              </button>
            </div>
          </div>

        </div>
      </footer>

      {/* Admin Panel Modal Overlay */}
      <Dashboard isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} />

    </div>
  );
}
