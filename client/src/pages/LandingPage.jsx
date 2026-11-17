import React, { useState } from 'react';
import { 
  ArrowRight, 
  MapPin, 
  Calendar, 
  Users, 
  Building2, 
  Layers, 
  CheckCircle2, 
  ShieldCheck, 
  ExternalLink, 
  Menu, 
  X,
  Play,
  Bookmark,
  Sparkles
} from 'lucide-react';

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#000000] text-white selection:bg-[#E8602E] selection:text-white font-manrope">
      
      {/* 1. Header / Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-black/70 border-b border-[#302C2A] px-6 lg:px-14 py-4 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Brand Logo */}
          <div className="flex items-center gap-3 cursor-pointer">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E8602E] to-[#340E00] flex items-center justify-center font-bold text-white shadow-lg shadow-[#E8602E]/30 border border-[#E8602E]/50">
              <span className="font-machina text-lg font-bold">E</span>
            </div>
            <div className="flex flex-col">
              <span className="font-machina font-bold text-xl tracking-tight text-white flex items-center gap-1">
                EventSphere <span className="text-[#E8602E]">.</span>
              </span>
              <span className="text-[10px] uppercase font-manrope font-semibold tracking-widest text-[#797979] -mt-1">
                Expo Management OS
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#expos" className="text-[#D3D3D3] hover:text-[#E8602E] transition-colors">Expos & Summits</a>
            <a href="#floorplan" className="text-[#D3D3D3] hover:text-[#E8602E] transition-colors">Interactive Floor Plan</a>
            <a href="#portals" className="text-[#D3D3D3] hover:text-[#E8602E] transition-colors">Three Portals</a>
            <a href="#keynotes" className="text-[#D3D3D3] hover:text-[#E8602E] transition-colors">Keynotes & Agenda</a>
          </nav>

          {/* CTA Controls */}
          <div className="hidden sm:flex items-center gap-4">
            <a 
              href="#login" 
              className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#D3D3D3] hover:text-white transition-colors"
            >
              Sign In
            </a>

            <a 
              href="#exhibitor-register" 
              className="text-white text-center group text-xs font-bold py-2.5 px-6 rounded-xl outline-none sheryians-btn-gradient transition-all"
            >
              <div className="relative overflow-hidden w-max cursor-pointer mx-auto">
                <div className="transition-transform duration-300 ease-out group-hover:-translate-y-full flex items-center gap-1.5">
                  <span>Book a Booth</span>
                  <span>→</span>
                </div>
                <div className="absolute inset-0 translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0 flex items-center gap-1.5">
                  <span>Book a Booth</span>
                  <span>→</span>
                </div>
              </div>
            </a>
          </div>

          {/* Mobile Drawer Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-[#9B9999] hover:text-white hover:bg-[#180905] border border-[#302C2A] cursor-pointer"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pt-4 pb-3 border-t border-[#302C2A] space-y-2 text-sm font-medium">
            <a href="#expos" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-[#D3D3D3] hover:text-white hover:bg-[#180905]">Expos & Summits</a>
            <a href="#floorplan" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-[#D3D3D3] hover:text-white hover:bg-[#180905]">Interactive Floor Plan</a>
            <a href="#portals" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-[#D3D3D3] hover:text-white hover:bg-[#180905]">Three Portals</a>
            <a href="#keynotes" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-[#D3D3D3] hover:text-white hover:bg-[#180905]">Keynotes & Agenda</a>
            <div className="pt-2 flex gap-3">
              <a href="#login" className="flex-1 text-center py-2 rounded-lg border border-[#302C2A] text-xs font-bold uppercase">Sign In</a>
              <a href="#exhibitor-register" className="flex-1 text-center py-2 rounded-lg bg-[#E8602E] text-white text-xs font-bold uppercase">Book Booth</a>
            </div>
          </div>
        )}
      </header>

      {/* 2. Hero Section (Sheryians Design & Layout) */}
      <section className="px-6 md:px-18 max-md:px-8 overflow-hidden pt-36 md:pt-44 pb-20 flex w-full flex-col items-center justify-center gap-4 md:gap-6">
        
        {/* Eyebrow */}
        <h4 className="uppercase text-[#E8602E] font-manrope font-semibold text-xs md:text-sm tracking-widest text-center">
          DISCOVER. &nbsp;EXHIBIT. &nbsp;CONNECT.
        </h4>

        {/* Main Headline with Iconic Sheryians Corner-Box Highlight */}
        <div className="font-machina font-normal w-[95%] lg:w-[78%] text-[2.5rem] sm:text-[3.8rem] md:text-[5rem] lg:text-[4.6rem] tracking-tight capitalize md:leading-20 max-sm:leading-[3.2rem] text-center">
          <h1>
            The Operating System for World-Class{' '}
            <span className="relative w-fit mx-auto text-white/90 bg-[#E8602E21] inline-block border border-[#E8602E] px-3 font-machina pt-[.06rem]">
              Expos & Trade Shows
              <span className="absolute aspect-square h-1 bg-white z-10 top-0 left-0 -translate-x-1/2 -translate-y-1/2"></span>
              <span className="absolute aspect-square h-1 bg-white z-10 top-0 right-0 translate-x-1/2 -translate-y-1/2"></span>
              <span className="corner-dot-bl absolute aspect-square h-1 bg-white z-10 bottom-0 left-0 -translate-x-1/2 translate-y-1/2"></span>
              <span className="corner-dot-br absolute aspect-square h-1 bg-white z-10 bottom-0 right-0 translate-x-1/2 translate-y-1/2"></span>
            </span>{' '}
            Built to Scale!
          </h1>
        </div>

        {/* Subtitle */}
        <p className="text-[1.1rem] md:text-[1.6rem] w-[95%] lg:w-[68%] text-center font-manrope font-light text-[#D7D7D7] leading-relaxed">
          Streamlining event organizers, global exhibitors, and trade attendees with live 2D floor plans, multi-track agendas, real-time booth allocations, and instant QR badge check-ins.
        </p>

        {/* Social Proof with Avatar Circle Stack */}
        <div className="flex flex-wrap justify-center text-center items-center gap-3 font-manrope font-light text-white/70 text-sm md:text-base pt-2">
          <div className="w-28 flex">
            <div className="circle h-9 shrink-0 overflow-hidden aspect-square border border-[#302C2A] rounded-full">
              <img className="h-full w-full object-cover" alt="User 1" src="/assets/images/1764611471979-a5146ade-8ab9-4b7f-9855-83e80edf2e3f-1_all_6810_55Ht7UJe6.jpg" />
            </div>
            <div className="circle h-9 shrink-0 overflow-hidden aspect-square -translate-x-[30%] border border-[#302C2A] rounded-full">
              <img className="h-full w-full object-cover" alt="User 2" src="/assets/images/1763358465375-4932_9bX0q8pkf.jpg" />
            </div>
            <div className="circle h-9 shrink-0 overflow-hidden aspect-square -translate-x-[60%] border border-[#302C2A] rounded-full">
              <img className="h-full w-full object-cover object-top" alt="User 3" src="/assets/images/1763450438835-1763450213822_GyFFcHso3.jpg" />
            </div>
            <div className="circle h-9 shrink-0 overflow-hidden aspect-square -translate-x-[90%] border border-[#302C2A] rounded-full">
              <img className="h-full w-full object-cover" alt="User 4" src="/assets/images/1763383043355-1000245810_Qyc5r9LWS.jpg" />
            </div>
          </div>
          <div>
            <span className="text-[#E8602E] font-manrope font-bold text-base md:text-lg">25,000+</span> Trade Attendees & <span className="text-white font-bold">350+</span> Global Exhibitors Connected
          </div>
        </div>

        {/* Glowing Gradient Primary Button with Dual Text Slide */}
        <div className="flex p-[.5px] bg-gradient-to-b from-white/50 rounded-2xl to-transparent mt-4 mb-8">
          <a 
            href="#expos" 
            className="text-white text-center group text-lg md:text-xl font-bold py-3.5 sm:py-4 px-8 sm:px-10 rounded-2xl outline-none sheryians-btn-gradient transition-all duration-300"
          >
            <div className="relative overflow-hidden w-max cursor-pointer mx-auto">
              <div className="transition-transform duration-300 ease-out group-hover:-translate-y-full flex items-center gap-2">
                <span>Explore Flagship Expos</span>
                <span>→</span>
              </div>
              <div className="absolute inset-0 translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0 flex items-center gap-2">
                <span>Explore Flagship Expos</span>
                <span>→</span>
              </div>
            </div>
          </a>
        </div>

        {/* Bento Stat Matrix Card (Exact Sheryians Inset Shadows & Border) */}
        <div 
          className="border mt-8 border-[#302C2A] w-full lg:w-[84%] p-6 sm:p-8 rounded-2xl flex lg:flex-row flex-col gap-6 sheryians-bento-shadow"
          style={{ backdropFilter: 'blur(20px)' }}
        >
          {/* Left Grid: Key Operational Metrics */}
          <div className="w-full lg:w-1/2 grid grid-cols-1 md:grid-cols-2 gap-5 flex-wrap">
            
            {/* Metric 1 */}
            <div className="rounded-2xl flex flex-col justify-between p-5 border border-[#302C2A] bg-black/40">
              <div>
                <div className="flex gap-2 items-center">
                  <span className="text-4xl">⚡</span>
                  <h2 className="text-5xl lg:text-5xl font-machina tracking-tighter text-gradient-orange font-bold">
                    98.4%
                  </h2>
                </div>
                <p className="font-thin mt-2 text-xl lg:text-lg text-white/90">
                  Booth Allocation Rate
                </p>
              </div>
              <p className="mt-4 text-xs text-[#797979] leading-snug">
                Zero double-booking via real-time Socket.io floor plan state synchronization.
              </p>
            </div>

            {/* Metric 2 */}
            <div className="rounded-2xl flex flex-col justify-between p-5 border border-[#302C2A] bg-black/40">
              <div>
                <div className="flex gap-2 items-center">
                  <span className="text-4xl">🎙️</span>
                  <h2 className="text-5xl lg:text-5xl font-machina tracking-tighter text-gradient-orange font-bold">
                    42+
                  </h2>
                </div>
                <p className="font-thin mt-2 text-xl lg:text-lg text-white/90">
                  Multi-Track Keynotes
                </p>
              </div>
              <p className="mt-4 text-xs text-[#797979] leading-snug">
                Personalized agenda scheduling with automated notification alerts.
              </p>
            </div>

            {/* Wide Callout Banner */}
            <div className="rounded-2xl flex flex-wrap items-center col-span-1 md:col-span-2 font-machina font-light text-2xl sm:text-3xl lg:text-4xl gap-3 py-6 px-5 border border-[#302C2A] bg-black/60">
              RESERVE
              <div className="w-24 inline-flex">
                <div className="h-8 aspect-square rounded-full border border-white/30 overflow-hidden">
                  <img src="/assets/images/1764611471979-a5146ade-8ab9-4b7f-9855-83e80edf2e3f-1_all_6810_55Ht7UJe6.jpg" alt="" className="h-full w-full object-cover" />
                </div>
                <div className="h-8 aspect-square rounded-full border border-white/30 -translate-x-3 overflow-hidden">
                  <img src="/assets/images/1763358465375-4932_9bX0q8pkf.jpg" alt="" className="h-full w-full object-cover" />
                </div>
              </div>
              YOUR
              <div className="px-5 h-8 rounded-full border border-[#E8602E] flex items-center justify-center text-sm font-manrope font-bold text-[#E8602E]">
                BOOTH SPACE →
              </div>
              & SCALE YOUR B2B SALES!
            </div>
          </div>

          {/* Right Video / Live Preview Box */}
          <div className="w-full lg:w-1/2 flex min-h-[300px] lg:min-h-full relative border border-[#302C2A] bg-black overflow-hidden rounded-2xl group">
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent z-10" />
            <img 
              src="/assets/images/home_assets_001.png" 
              alt="Expo Hall Preview" 
              className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="z-20 absolute top-6 left-6 space-y-1">
              <span className="text-xs uppercase tracking-widest font-mono text-[#E8602E] bg-[#E8602E21] border border-[#E8602E]/40 px-2.5 py-1 rounded-md">
                Live Engine Preview
              </span>
              <h3 className="text-3xl sm:text-4xl text-white font-machina font-medium pt-2">
                Interactive <br /> 2D Floor Plan
              </h3>
            </div>
            <a 
              href="#floorplan" 
              className="text-sm py-3 px-6 border border-white/40 backdrop-blur-2xl rounded-xl text-[#E8602E] hover:text-white hover:bg-[#E8602E] z-20 absolute font-manrope font-semibold bottom-6 left-6 transition-all flex items-center gap-2"
            >
              <span>Explore Exhibition Map</span>
              <span>→</span>
            </a>
          </div>
        </div>
      </section>

      {/* 3. Infinite Partner & Sponsor Marquee */}
      <section className="w-full py-12 border-y border-[#302C2A] bg-[#050000] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 mb-4 text-center">
          <p className="text-xs font-mono uppercase tracking-widest text-[#797979]">
            Trusted by Premier Global Trade Bodies & Industry Summits
          </p>
        </div>
        <div className="overflow-hidden w-full overflow-x-hidden">
          <div className="flex gap-16 items-center animate-marquee-left" style={{ width: 'max-content' }}>
            <img className="h-12 md:h-14 object-contain opacity-70 hover:opacity-100 transition-opacity" alt="Partner logos" src="/images/logos/companiesLogo.png" />
            <img className="h-12 md:h-14 object-contain opacity-70 hover:opacity-100 transition-opacity" alt="Partner logos" src="/images/logos/companiesLogo.png" />
            <img className="h-12 md:h-14 object-contain opacity-70 hover:opacity-100 transition-opacity" alt="Partner logos" src="/images/logos/companiesLogo.png" />
            <img className="h-12 md:h-14 object-contain opacity-70 hover:opacity-100 transition-opacity" alt="Partner logos" src="/images/logos/companiesLogo.png" />
          </div>
        </div>
      </section>

      {/* 4. Sticky Stacking Cards Section: Flagship Expos & Summits */}
      <section id="expos" className="px-6 md:px-18 py-24 md:py-36 w-full flex flex-col items-center bg-[#FFF3EF] text-black rounded-3xl mt-12">
        
        {/* Corner-Box Badge */}
        <h2 className="relative w-fit px-4 uppercase mx-auto bg-[#E8602E21] border text-black/90 border-[#E8602E] border-[0.5px] md:text-xl text-lg font-machina font-light leading-[1] pt-1.5 inline-block">
          FLAGSHIP EXPOS
          <span className="absolute w-[4px] h-[4px] bg-black/60 z-10 top-0 left-0 -translate-x-1/2 -translate-y-1/2"></span>
          <span className="absolute w-[4px] h-[4px] bg-black/60 z-10 top-0 right-0 translate-x-1/2 -translate-y-1/2"></span>
          <span className="corner-dot-bl absolute w-[4px] h-[4px] bg-black/60 z-10 bottom-0 left-0 -translate-x-1/2 translate-y-1/2"></span>
          <span className="corner-dot-br absolute w-[4px] h-[4px] bg-black/60 z-10 bottom-0 right-0 translate-x-1/2 translate-y-1/2"></span>
        </h2>

        {/* Section Heading */}
        <div className="text-center mt-6 mb-10 max-w-3xl">
          <h3 className="text-3xl md:text-5xl font-manrope font-medium tracking-tight text-zinc-950 leading-tight">
            Discover premier global trade shows, industrial expos, and technological summits.
          </h3>
        </div>

        {/* CTA Button */}
        <div className="flex p-[.5px] bg-gradient-to-b from-black/20 rounded-2xl to-transparent mb-12">
          <a 
            href="#expos" 
            className="text-white text-center group text-base md:text-lg font-bold py-3.5 px-8 rounded-2xl outline-none sheryians-btn-gradient transition-all"
          >
            <div className="relative overflow-hidden w-max cursor-pointer mx-auto">
              <div className="transition-transform duration-300 ease-out group-hover:-translate-y-full flex items-center gap-2">
                <span>View All Upcoming Expos</span>
                <span>→</span>
              </div>
              <div className="absolute inset-0 translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0 flex items-center gap-2">
                <span>View All Upcoming Expos</span>
                <span>→</span>
              </div>
            </div>
          </a>
        </div>

        {/* Sticky Stacking Cards Container */}
        <div className="w-full max-w-6xl space-y-8 relative">
          
          {/* Card 1: White Card */}
          <div className="bg-white border border-[#CACACA]/70 lg:py-12 p-6 lg:px-12 sticky top-[100px] w-full rounded-3xl overflow-hidden shadow-xl z-10">
            <div className="flex lg:flex-row flex-col-reverse justify-between gap-8 lg:gap-16 items-center">
              <div className="flex-1 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase text-[#E8602E] bg-[#FDEFEA] px-3 py-1 rounded-md">
                  <MapPin className="w-3.5 h-3.5" />
                  Zurich Exhibition Center • Hall 1-4
                </div>
                <h4 className="text-3xl md:text-4xl font-machina font-medium text-zinc-950">
                  RoboTech & Industrial Automation World Expo 2026
                </h4>
                <p className="text-zinc-600 text-sm md:text-base leading-relaxed font-manrope">
                  The premier international showcase for robotics engineering, smart factory automation, industrial AI, and autonomous logistics across 4 specialized exhibition halls.
                </p>

                {/* Feature Pills */}
                <div className="flex flex-wrap gap-4 pt-3 text-zinc-900">
                  <div className="flex items-center gap-2.5 bg-[#FDEFEA] p-2.5 px-4 rounded-xl">
                    <Calendar className="w-4 h-4 text-[#E8602E]" />
                    <div>
                      <div className="font-bold text-sm">3 Days</div>
                      <div className="text-[11px] text-zinc-500">Oct 14-16, 2026</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 bg-[#FDEFEA] p-2.5 px-4 rounded-xl">
                    <Building2 className="w-4 h-4 text-[#E8602E]" />
                    <div>
                      <div className="font-bold text-sm">180+ Booths</div>
                      <div className="text-[11px] text-zinc-500">92% Allocated</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 bg-[#FDEFEA] p-2.5 px-4 rounded-xl">
                    <Users className="w-4 h-4 text-[#E8602E]" />
                    <div>
                      <div className="font-bold text-sm">Free Pass</div>
                      <div className="text-[11px] text-zinc-500">Trade Attendees</div>
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <button className="bg-black text-white hover:bg-[#E8602E] px-8 py-3.5 rounded-xl font-medium text-sm transition-colors cursor-pointer flex items-center gap-2">
                    <span>Explore Expo & Register Pass</span>
                    <span>→</span>
                  </button>
                </div>
              </div>

              {/* Thumbnail Image */}
              <div className="w-full lg:w-[42%] h-56 md:h-72 lg:h-80 rounded-2xl overflow-hidden shrink-0 shadow-md">
                <img 
                  src="/assets/images/dfd10b8ddsda936b429.webp" 
                  alt="RoboTech Expo" 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Vibrant Burnt Orange (#E35927) Card */}
          <div className="bg-[#E35927] text-white lg:py-12 p-6 lg:px-12 sticky top-[160px] w-full rounded-3xl overflow-hidden shadow-2xl z-20">
            <div className="flex lg:flex-row flex-col-reverse justify-between gap-8 lg:gap-16 items-center">
              <div className="flex-1 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase text-white bg-black/20 px-3 py-1 rounded-md">
                  <MapPin className="w-3.5 h-3.5 text-white" />
                  Boston Convention Center • Halls A-C
                </div>
                <h4 className="text-3xl md:text-4xl font-machina font-medium text-white">
                  Global BioMed Innovation Congress & MedTech Summit
                </h4>
                <p className="text-white/80 text-sm md:text-base leading-relaxed font-manrope">
                  Connecting healthcare leaders, medical device pioneers, and clinical researchers for high-impact B2B matchmaking and live surgical demo theaters.
                </p>

                {/* Feature Pills */}
                <div className="flex flex-wrap gap-4 pt-3 text-white">
                  <div className="flex items-center gap-2.5 bg-black/20 p-2.5 px-4 rounded-xl">
                    <Calendar className="w-4 h-4 text-white" />
                    <div>
                      <div className="font-bold text-sm">4 Days</div>
                      <div className="text-[11px] text-white/70">Nov 03-06, 2026</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 bg-black/20 p-2.5 px-4 rounded-xl">
                    <Building2 className="w-4 h-4 text-white" />
                    <div>
                      <div className="font-bold text-sm">220+ Booths</div>
                      <div className="text-[11px] text-white/70">From $1,200</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 bg-black/20 p-2.5 px-4 rounded-xl">
                    <ShieldCheck className="w-4 h-4 text-white" />
                    <div>
                      <div className="font-bold text-sm">CME Certified</div>
                      <div className="text-[11px] text-white/70">Accredited</div>
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <button className="bg-white text-black hover:bg-black hover:text-white px-8 py-3.5 rounded-xl font-medium text-sm transition-colors cursor-pointer flex items-center gap-2">
                    <span>Reserve Exhibitor Booth</span>
                    <span>→</span>
                  </button>
                </div>
              </div>

              {/* Thumbnail Image */}
              <div className="w-full lg:w-[42%] h-56 md:h-72 lg:h-80 rounded-2xl overflow-hidden shrink-0 shadow-md">
                <img 
                  src="/assets/images/f0d09d530eb99c5e5e1b7b19.webp" 
                  alt="BioMed Summit" 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>
          </div>

          {/* Card 3: Deep Black (#000000) Card */}
          <div className="bg-[#000000] text-white border border-[#302C2A] lg:py-12 p-6 lg:px-12 sticky top-[220px] w-full rounded-3xl overflow-hidden shadow-2xl z-30">
            <div className="flex lg:flex-row flex-col-reverse justify-between gap-8 lg:gap-16 items-center">
              <div className="flex-1 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase text-[#E8602E] bg-[#180905] border border-[#3A1A0E] px-3 py-1 rounded-md">
                  <MapPin className="w-3.5 h-3.5 text-[#E8602E]" />
                  Tokyo Big Sight • East Hall
                </div>
                <h4 className="text-3xl md:text-4xl font-machina font-medium text-white">
                  CleanEnergy & Sustainable Grid Infrastructure Expo
                </h4>
                <p className="text-white/70 text-sm md:text-base leading-relaxed font-manrope">
                  Next-generation renewable power generation, solar grid architectures, battery storage, and carbon-neutral industrial systems with live technical workshops.
                </p>

                {/* Feature Pills */}
                <div className="flex flex-wrap gap-4 pt-3 text-white">
                  <div className="flex items-center gap-2.5 bg-[#180905] border border-[#302C2A] p-2.5 px-4 rounded-xl">
                    <Calendar className="w-4 h-4 text-[#E8602E]" />
                    <div>
                      <div className="font-bold text-sm">3 Days</div>
                      <div className="text-[11px] text-white/50">Dec 01-03, 2026</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 bg-[#180905] border border-[#302C2A] p-2.5 px-4 rounded-xl">
                    <Building2 className="w-4 h-4 text-[#E8602E]" />
                    <div>
                      <div className="font-bold text-sm">150+ Booths</div>
                      <div className="text-[11px] text-white/50">Interactive Map</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 bg-[#180905] border border-[#302C2A] p-2.5 px-4 rounded-xl">
                    <Sparkles className="w-4 h-4 text-[#E8602E]" />
                    <div>
                      <div className="font-bold text-sm">Keynotes</div>
                      <div className="text-[11px] text-white/50">40+ Speakers</div>
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <button className="bg-[#E8602E] text-white hover:bg-[#b85433] px-8 py-3.5 rounded-xl font-medium text-sm transition-colors cursor-pointer flex items-center gap-2">
                    <span>Explore Agenda & Keynotes</span>
                    <span>→</span>
                  </button>
                </div>
              </div>

              {/* Thumbnail Image */}
              <div className="w-full lg:w-[42%] h-56 md:h-72 lg:h-80 rounded-2xl overflow-hidden shrink-0 shadow-md">
                <img 
                  src="/assets/images/homepage_placement01.png" 
                  alt="CleanEnergy Expo" 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 5. Keynotes & Stage Sessions Marquee (Sheryians YouTube Marquee Style) */}
      <section id="keynotes" className="py-24 md:py-32 w-full flex flex-col items-center">
        
        {/* Corner-Box Badge */}
        <h2 className="relative w-fit px-4 uppercase mx-auto bg-[#E8602E21] border text-[#9B9999] border-[#3A1A0E] md:text-xl text-lg font-machina font-light leading-[1] pt-1.5 inline-block mb-4">
          KEYNOTES & WORKSHOPS
          <span className="absolute w-[4px] h-[4px] bg-white z-10 top-0 left-0 -translate-x-1/2 -translate-y-1/2"></span>
          <span className="absolute w-[4px] h-[4px] bg-white z-10 top-0 right-0 translate-x-1/2 -translate-y-1/2"></span>
          <span className="corner-dot-bl absolute w-[4px] h-[4px] bg-white z-10 bottom-0 left-0 -translate-x-1/2 translate-y-1/2"></span>
          <span className="corner-dot-br absolute w-[4px] h-[4px] bg-white z-10 bottom-0 right-0 translate-x-1/2 translate-y-1/2"></span>
        </h2>

        <div className="text-center max-w-2xl px-6 mb-12">
          <h3 className="text-3xl md:text-4xl font-manrope font-medium text-white">
            Multi-track sessions, masterclasses, and executive panel discussions
          </h3>
        </div>

        {/* Marquee Row of Glassmorphic Session Cards */}
        <div className="w-full overflow-hidden">
          <div className="flex gap-8 py-4 animate-marquee-left" style={{ width: 'max-content' }}>
            
            {/* Session Card 1 */}
            <div className="w-80 md:w-96 p-6 rounded-2xl border border-[#4E4A48] bg-black/60 sheryians-card-glow shrink-0">
              <div className="aspect-video rounded-xl overflow-hidden mb-4 relative">
                <img src="/assets/images/hq720.jpg" alt="Session" className="w-full h-full object-cover" />
                <span className="absolute bottom-2 right-2 bg-black/80 text-[10px] font-mono px-2 py-0.5 rounded text-white">45 MIN</span>
              </div>
              <span className="text-[10px] uppercase font-mono text-[#E8602E] font-bold">Stage 1 • Robotics AI</span>
              <h4 className="text-lg font-medium text-white line-clamp-2 mt-1">
                Autonomous Vision Systems in Smart Manufacturing
              </h4>
              <p className="text-xs text-white/60 mt-1">Dr. Elena Rostova • Swiss Tech Labs</p>
            </div>

            {/* Session Card 2 */}
            <div className="w-80 md:w-96 p-6 rounded-2xl border border-[#4E4A48] bg-black/60 sheryians-card-glow shrink-0">
              <div className="aspect-video rounded-xl overflow-hidden mb-4 relative">
                <img src="/assets/images/hq720-2.jpg" alt="Session" className="w-full h-full object-cover" />
                <span className="absolute bottom-2 right-2 bg-black/80 text-[10px] font-mono px-2 py-0.5 rounded text-white">60 MIN</span>
              </div>
              <span className="text-[10px] uppercase font-mono text-[#E8602E] font-bold">Stage 2 • BioMed Track</span>
              <h4 className="text-lg font-medium text-white line-clamp-2 mt-1">
                Next-Gen Surgical Robotics & Clinical Trials
              </h4>
              <p className="text-xs text-white/60 mt-1">Marcus Vance, MD • Boston MedTech</p>
            </div>

            {/* Session Card 3 */}
            <div className="w-80 md:w-96 p-6 rounded-2xl border border-[#4E4A48] bg-black/60 sheryians-card-glow shrink-0">
              <div className="aspect-video rounded-xl overflow-hidden mb-4 relative">
                <img src="/assets/images/hq720-3.jpg" alt="Session" className="w-full h-full object-cover" />
                <span className="absolute bottom-2 right-2 bg-black/80 text-[10px] font-mono px-2 py-0.5 rounded text-white">50 MIN</span>
              </div>
              <span className="text-[10px] uppercase font-mono text-[#E8602E] font-bold">Stage 3 • CleanEnergy</span>
              <h4 className="text-lg font-medium text-white line-clamp-2 mt-1">
                Scaling Solid-State Battery Storage for High-Voltage Grids
              </h4>
              <p className="text-xs text-white/60 mt-1">Kenji Takahashi • Tokyo Power Lab</p>
            </div>

            {/* Session Card 4 */}
            <div className="w-80 md:w-96 p-6 rounded-2xl border border-[#4E4A48] bg-black/60 sheryians-card-glow shrink-0">
              <div className="aspect-video rounded-xl overflow-hidden mb-4 relative">
                <img src="/assets/images/c21f84240dbae93ed16ad90a.webp" alt="Session" className="w-full h-full object-cover" />
                <span className="absolute bottom-2 right-2 bg-black/80 text-[10px] font-mono px-2 py-0.5 rounded text-white">40 MIN</span>
              </div>
              <span className="text-[10px] uppercase font-mono text-[#E8602E] font-bold">Main Arena • Keynote</span>
              <h4 className="text-lg font-medium text-white line-clamp-2 mt-1">
                The Future of Global Trade Summits in a Borderless World
              </h4>
              <p className="text-xs text-white/60 mt-1">Sarah Jenkins • Global Expo Alliance</p>
            </div>

          </div>
        </div>
      </section>

      {/* 6. Three Dedicated Portals Architecture */}
      <section id="portals" className="py-24 px-6 md:px-18 max-w-7xl mx-auto border-t border-[#302C2A]">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <h2 className="relative w-fit px-4 uppercase mx-auto bg-[#E8602E21] border text-[#E8602E] border-[#E8602E] text-sm font-machina pt-1 inline-block">
            UNIFIED ECOSYSTEM
          </h2>
          <h3 className="text-3xl md:text-5xl font-machina font-medium text-white">
            Three Portals. One Cohesive Engine.
          </h3>
          <p className="text-sm md:text-base text-[#D3D3D3]">
            Tailored workflows engineered specifically for expo organizers, participating exhibitors, and trade visitors.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Portal 1: Admin */}
          <div className="p-8 rounded-3xl border border-[#302C2A] bg-[#0C0C0C] flex flex-col justify-between hover:border-[#E8602E] transition-all">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#E8602E21] border border-[#E8602E]/40 flex items-center justify-center text-xl">
                🏛️
              </div>
              <h4 className="text-2xl font-machina font-bold text-white">Admin Command Center</h4>
              <p className="text-xs text-[#9B9999] leading-relaxed">
                Full expo lifecycle control, 2D floor plan drag-and-drop allocation, exhibitor proposal approvals, multi-track agenda editor, and real-time revenue analytics.
              </p>
              <ul className="space-y-2 text-xs text-[#D3D3D3] pt-2">
                <li className="flex items-center gap-2">✓ Interactive Booth Designer</li>
                <li className="flex items-center gap-2">✓ Exhibitor Approval Pipeline</li>
                <li className="flex items-center gap-2">✓ Live Attendance & Traffic Heatmaps</li>
              </ul>
            </div>
            <a href="#admin-demo" className="mt-8 block text-center py-2.5 rounded-xl border border-[#302C2A] hover:bg-white hover:text-black font-semibold text-xs transition-colors">
              Access Admin Console →
            </a>
          </div>

          {/* Portal 2: Exhibitor */}
          <div className="p-8 rounded-3xl border border-[#E8602E] bg-[#180905] flex flex-col justify-between shadow-lg shadow-[#E8602E]/10">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#E8602E] text-white flex items-center justify-center text-xl">
                🏢
              </div>
              <h4 className="text-2xl font-machina font-bold text-white">Exhibitor Hub</h4>
              <p className="text-xs text-[#FADFD5] leading-relaxed">
                Reserve available booth spaces on the live interactive floor plan, upload promotional brochures and product catalogs, manage booth staff, and chat with trade leads.
              </p>
              <ul className="space-y-2 text-xs text-[#FADFD5] pt-2">
                <li className="flex items-center gap-2">✓ 1-Click Interactive Booth Reservation</li>
                <li className="flex items-center gap-2">✓ Digital Product & Brochure Showcase</li>
                <li className="flex items-center gap-2">✓ B2B Neighbor Exhibitor Networking</li>
              </ul>
            </div>
            <a href="#exhibitor-register" className="mt-8 block text-center py-2.5 rounded-xl bg-[#E8602E] hover:bg-[#b85433] text-white font-semibold text-xs transition-colors">
              Onboard as Exhibitor →
            </a>
          </div>

          {/* Portal 3: Attendee */}
          <div className="p-8 rounded-3xl border border-[#302C2A] bg-[#0C0C0C] flex flex-col justify-between hover:border-[#E8602E] transition-all">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#E8602E21] border border-[#E8602E]/40 flex items-center justify-center text-xl">
                🎫
              </div>
              <h4 className="text-2xl font-machina font-bold text-white">Attendee Experience</h4>
              <p className="text-xs text-[#9B9999] leading-relaxed">
                Discover summits, generate verifiable digital QR badges, navigate the live floor plan to pinpoint exhibitors, and build a personalized 'My Agenda' with reminders.
              </p>
              <ul className="space-y-2 text-xs text-[#D3D3D3] pt-2">
                <li className="flex items-center gap-2">✓ Instant Digital QR Ticket Pass</li>
                <li className="flex items-center gap-2">✓ Personalized 'My Agenda' Bookmarking</li>
                <li className="flex items-center gap-2">✓ 1-on-1 Exhibitor Appointment Booking</li>
              </ul>
            </div>
            <a href="#attendee-register" className="mt-8 block text-center py-2.5 rounded-xl border border-[#302C2A] hover:bg-white hover:text-black font-semibold text-xs transition-colors">
              Claim Attendee Pass →
            </a>
          </div>

        </div>
      </section>

      {/* 7. Footer (Authentic Sheryians Ambient Glow & Layout) */}
      <footer className="pt-20 pb-12 border-t border-[#302C2A] bg-[#000000] relative overflow-hidden">
        
        {/* Large Ambient Watermark Glow */}
        <div className="px-10 lg:flex hidden w-full relative h-[25vh] mb-12 items-center justify-center">
          <div className="text-[120px] lg:text-[160px] font-machina font-extrabold tracking-widest text-[#180905] select-none uppercase">
            EVENTSPHERE
          </div>
          <div className="w-full h-full absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="h-64 aspect-square rounded-full bg-[#E8602E] opacity-20 blur-[130px]" />
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-14 flex flex-col lg:flex-row justify-between gap-12">
          
          {/* Brand Info */}
          <div className="space-y-4 max-w-sm">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#E8602E] flex items-center justify-center font-machina font-bold text-white text-base">
                E
              </div>
              <span className="font-machina font-bold text-2xl text-white">EventSphere</span>
            </div>
            <p className="text-xs text-[#797979] leading-relaxed font-manrope">
              The next-generation trade show & expo management operating system. Engineered for high-throughput concurrency, real-time interactive floor plans, and frictionless attendee check-ins.
            </p>
            <div className="flex items-center gap-4 text-xs font-mono text-[#E8602E]">
              <span>MongoDB</span> • <span>Express</span> • <span>React</span> • <span>Node.js</span>
            </div>
          </div>

          {/* Footer Links */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-10 text-sm">
            <div>
              <h5 className="font-machina uppercase text-white font-medium text-xs tracking-wider mb-4">Portals</h5>
              <ul className="space-y-2.5 text-xs text-[#797979]">
                <li><a href="#admin" className="hover:text-[#E8602E] transition-colors">Admin Command</a></li>
                <li><a href="#exhibitor" className="hover:text-[#E8602E] transition-colors">Exhibitor Hub</a></li>
                <li><a href="#attendee" className="hover:text-[#E8602E] transition-colors">Attendee Pass</a></li>
                <li><a href="#floorplan" className="hover:text-[#E8602E] transition-colors">Live Floor Plan</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-machina uppercase text-white font-medium text-xs tracking-wider mb-4">Architecture</h5>
              <ul className="space-y-2.5 text-xs text-[#797979]">
                <li><a href="#security" className="hover:text-[#E8602E] transition-colors">18-Point Security</a></li>
                <li><a href="#socket" className="hover:text-[#E8602E] transition-colors">Socket.io Sync</a></li>
                <li><a href="#mfa" className="hover:text-[#E8602E] transition-colors">2FA / TOTP Auth</a></li>
                <li><a href="#api" className="hover:text-[#E8602E] transition-colors">REST API Docs</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-machina uppercase text-white font-medium text-xs tracking-wider mb-4">Legal</h5>
              <ul className="space-y-2.5 text-xs text-[#797979]">
                <li><a href="#privacy" className="hover:text-[#E8602E] transition-colors">Privacy Policy</a></li>
                <li><a href="#terms" className="hover:text-[#E8602E] transition-colors">Terms of Service</a></li>
                <li><a href="#gdpr" className="hover:text-[#E8602E] transition-colors">GDPR Compliance</a></li>
                <li><a href="#support" className="hover:text-[#E8602E] transition-colors">Support Desk</a></li>
              </ul>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="max-w-7xl mx-auto px-6 lg:px-14 pt-12 mt-12 border-t border-[#302C2A]/60 flex flex-col sm:flex-row justify-between items-center text-xs text-[#797979] gap-4">
          <div>
            © 2026 EventSphere Management. Aptech eProject. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <span>Built with Sheryians Design System</span>
            <span className="text-[#E8602E]">● System Operational</span>
          </div>
        </div>

      </footer>

    </div>
  );
}
