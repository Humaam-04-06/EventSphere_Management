import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLayerGroup,
  faLock,
  faEnvelope,
  faUser,
  faBuilding,
  faCircleCheck,
  faArrowRight,
  faIdBadge,
  faStore,
  faShieldHalved,
} from '@fortawesome/free-solid-svg-icons';
import api from '../lib/api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState('attendee');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [password, setPassword] = useState('');
  const [registered, setRegistered] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await api.auth.register({
        name: fullName,
        email,
        password,
        role,
        company,
      });

      if (response && response.token) {
        localStorage.setItem('eventsphere_token', response.token);
        localStorage.setItem('eventsphere_user', JSON.stringify(response.user));
      }
    } catch {
      // offline simulation
      localStorage.setItem('eventsphere_token', 'mock_token_registered');
    }

    setIsLoading(false);
    setRegistered(true);
    setTimeout(() => {
      navigate('/login');
    }, 1500);
  };

  return (
    <div className="min-h-screen w-full bg-[#141517] text-[#f4f1eb] flex items-center justify-center pt-20 pb-24 px-4 sm:px-6">
      {/* Background ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#c86142]/15 blur-[150px] pointer-events-none rounded-full" />

      <div className="relative w-full max-w-md rounded-3xl bg-[#181a1e]/95 border border-[#30343a] p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        {/* Logo & Headline */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#c86142] to-[#8c3b24] flex items-center justify-center mx-auto mb-3 shadow-lg shadow-[#c86142]/25 border border-white/[0.1]">
            <FontAwesomeIcon icon={faLayerGroup} className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold font-display text-white">Create an Account</h1>
          <p className="text-xs text-[#a19d95] mt-1 font-mono">
            Join 50,000+ trade show professionals on EventSphere OS
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[#141517] border border-[#30343a] mb-6 select-none">
          <button
            type="button"
            onClick={() => setRole('attendee')}
            className={`py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              role === 'attendee'
                ? 'bg-[#222428] text-white border border-[#c86142] font-semibold'
                : 'text-[#a19d95] hover:text-white'
            }`}
          >
            <FontAwesomeIcon icon={faIdBadge} className="w-3 h-3 text-[#c86142]" />
            <span>Attendee</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('exhibitor')}
            className={`py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              role === 'exhibitor'
                ? 'bg-[#222428] text-white border border-[#16a34a] font-semibold'
                : 'text-[#a19d95] hover:text-white'
            }`}
          >
            <FontAwesomeIcon icon={faStore} className="w-3 h-3 text-[#16a34a]" />
            <span>Exhibitor</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('admin')}
            className={`py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              role === 'admin'
                ? 'bg-[#222428] text-white border border-[#0ea5e9] font-semibold'
                : 'text-[#a19d95] hover:text-white'
            }`}
          >
            <FontAwesomeIcon icon={faShieldHalved} className="w-3 h-3 text-[#0ea5e9]" />
            <span>Organizer</span>
          </button>
        </div>

        {/* Register Form */}
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-[#a19d95] mb-1.5">Full Name</label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faUser}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a19d95] w-3.5 h-3.5"
              />
              <input
                type="text"
                required
                placeholder="Dr. Elena Vance"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#141517] border border-[#30343a] text-xs sm:text-sm text-white focus:outline-none focus:border-[#c86142] font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-[#a19d95] mb-1.5">Enterprise / Organization</label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faBuilding}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a19d95] w-3.5 h-3.5"
              />
              <input
                type="text"
                required
                placeholder="DeepTech Robotics Labs"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#141517] border border-[#30343a] text-xs sm:text-sm text-white focus:outline-none focus:border-[#c86142] font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-[#a19d95] mb-1.5">Work Email Address</label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faEnvelope}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a19d95] w-3.5 h-3.5"
              />
              <input
                type="email"
                required
                placeholder="name@enterprise.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#141517] border border-[#30343a] text-xs sm:text-sm text-white focus:outline-none focus:border-[#c86142] font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-[#a19d95] mb-1.5">Security Password</label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faLock}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a19d95] w-3.5 h-3.5"
              />
              <input
                type="password"
                required
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#141517] border border-[#30343a] text-xs sm:text-sm text-white focus:outline-none focus:border-[#c86142] font-mono"
              />
            </div>
          </div>

          {registered && (
            <div className="p-3 rounded-xl bg-[#16a34a]/20 border border-[#16a34a] text-[#16a34a] text-xs font-mono flex items-center gap-2">
              <FontAwesomeIcon icon={faCircleCheck} />
              <span>Account Created! Redirecting to Sign In...</span>
            </div>
          )}

          <button
            type="submit"
            disabled={registered}
            className="w-full py-3 rounded-xl bg-[#c86142] hover:bg-[#d97253] text-white font-semibold text-xs sm:text-sm transition-all shadow-xl shadow-[#c86142]/25 active:scale-95 cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Register as {role.toUpperCase()}</span>
            <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
          </button>
        </form>

        {/* Footer Link */}
        <div className="mt-6 pt-4 border-t border-[#30343a]/50 text-center text-xs font-mono text-[#a19d95]">
          <span>Already have an account? </span>
          <Link to="/login" className="text-[#c86142] font-semibold hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
