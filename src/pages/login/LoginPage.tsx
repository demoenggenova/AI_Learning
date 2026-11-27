import React, { useState } from 'react';
import {
  Building2,
  Eye,
  EyeOff,
  Fingerprint,
  GraduationCap,
  Lock,
  Mail,
  ScanFace,
  ShieldCheck,
  Sparkles,
  User,
  ArrowRight,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../hooks/useToast';
import { UserRole } from '../../types';
import { BiometricDemoModal, ForgotPasswordModal } from '../../components/modals/CommonModals';

const CREDENTIALS: Record<UserRole, { email: string; id: string; pass: string }> = {
  admin: { email: 'admin@demo.edu', id: 'ADM-001', pass: 'Admin@123' },
  professor: { email: 'professor@demo.edu', id: 'FAC-1042', pass: 'Professor@123' },
  student: { email: 'student@demo.edu', id: 'BCA2025001', pass: 'Student@123' },
};

export const LoginPage: React.FC = () => {
  const { loginAsRole } = useApp();
  const { addToast } = useToast();

  const [identifier, setIdentifier] = useState('professor@demo.edu');
  const [password, setPassword] = useState('Professor@123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');

  const [biometricModal, setBiometricModal] = useState<{ open: boolean; mode: 'fingerprint' | 'face' }>({
    open: false,
    mode: 'fingerprint',
  });
  const [forgotOpen, setForgotOpen] = useState(false);

  const handleCredentialLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const idLower = identifier.trim().toLowerCase();
    const matchedRole = (Object.keys(CREDENTIALS) as UserRole[]).find((role) => {
      const c = CREDENTIALS[role];
      return (idLower === c.email.toLowerCase() || idLower === c.id.toLowerCase()) && password === c.pass;
    });

    if (!matchedRole) {
      setError('Invalid demonstration credentials. Use the sample credentials or click a Role Card for instant access.');
      return;
    }

    setError('');
    loginAsRole(matchedRole);
    addToast(
      `Signed in as ${matchedRole.charAt(0).toUpperCase() + matchedRole.slice(1)}`,
      'Frontend demonstration session initialized.',
      'success'
    );
  };

  const handleQuickRoleLogin = (role: UserRole) => {
    loginAsRole(role);
    addToast(
      `${role.charAt(0).toUpperCase() + role.slice(1)} Portal Loaded`,
      'Direct demo access activated with persistent local state.',
      'success'
    );
  };

  const fillDemoCredentials = (role: UserRole) => {
    setIdentifier(CREDENTIALS[role].email);
    setPassword(CREDENTIALS[role].pass);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      {/* Subtle enterprise header */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-white shadow-sm">
              <Sparkles className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <span className="font-display text-lg font-extrabold tracking-tight text-navy-900 dark:text-white">
                EduNova AI
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                AI-Powered Academic Course Content Delivery & Intelligent Learning Platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-1.5 text-xs font-medium text-blue-800 dark:text-blue-200">
            <Building2 className="h-3.5 w-3.5" />
            <span>ABC University · Enterprise SaaS Demo</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 lg:py-10 space-y-8">
        {/* Top split: Welcome & Credential Login */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Hero & Demo Guide */}
          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-2xl bg-navy-900 text-white p-7 sm:p-8 shadow-elevated relative overflow-hidden">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-200">
                <Sparkles className="h-3.5 w-3.5" />
                Welcome to ABC University Academic Cloud
              </div>
              <h1 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
                Intelligent Course Authoring, Governance & Personalized Learning
              </h1>
              <p className="mt-3 text-sm text-navy-100 leading-relaxed">
                Experience the complete university academic lifecycle — from institutional setup and faculty AI course synthesis to governed publication, AI Tutor guidance, and NOVAPORTAL ERP/LMS synchronization.
              </p>

              <div className="mt-6 grid grid-cols-3 gap-3 pt-5 border-t border-navy-800">
                <div>
                  <p className="text-xl font-bold text-white">12</p>
                  <p className="text-[11px] text-navy-200">Programmes</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-white">186</p>
                  <p className="text-[11px] text-navy-200">Academic Subjects</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-white">4,850</p>
                  <p className="text-[11px] text-navy-200">Active Scholars</p>
                </div>
              </div>
            </div>

            {/* Demo Credentials Reference Box */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Info className="h-4 w-4 text-blue-600" />
                Frontend Demonstration Credentials (Click to Autofill)
              </div>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(['admin', 'professor', 'student'] as UserRole[]).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => fillDemoCredentials(role)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3 text-left hover:border-blue-400 transition-colors"
                  >
                    <p className="text-xs font-bold capitalize text-navy-800 dark:text-blue-300">{role}</p>
                    <p className="mt-1 text-[11px] font-mono text-slate-700 dark:text-slate-300 truncate">
                      {CREDENTIALS[role].email}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500">{CREDENTIALS[role].pass}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sign-In Form */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-card">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">Sign in to EduNova AI</h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    ABC University · Single Sign-On & Demonstration Access
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  Demo Mode
                </span>
              </div>

              <form onSubmit={handleCredentialLogin} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Username / Email / Staff or Student ID
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="e.g., professor@demo.edu or FAC-1042"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-4 py-2.5 text-sm focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter demonstration password"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-11 py-2.5 text-sm focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-slate-600 dark:text-slate-400">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    Remember me on this device
                  </label>
                  <button
                    type="button"
                    onClick={() => setForgotOpen(true)}
                    className="font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>

                {error && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-800 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-navy-800 hover:bg-navy-900 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors flex items-center justify-center gap-2"
                >
                  Sign In with Credentials
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              {/* Biometric Demo Section */}
              <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 text-center mb-3">
                  Biometric Verification (Frontend Illustrative Demo)
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setBiometricModal({ open: true, mode: 'fingerprint' })}
                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-3 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 transition-colors"
                  >
                    <Fingerprint className="h-4 w-4 text-blue-600" />
                    Fingerprint Login
                  </button>
                  <button
                    type="button"
                    onClick={() => setBiometricModal({ open: true, mode: 'face' })}
                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-3 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 transition-colors"
                  >
                    <ScanFace className="h-4 w-4 text-blue-600" />
                    Face Recognition
                  </button>
                </div>
                <p className="mt-2 text-[11px] text-center text-slate-400">
                  Actual biometric login requires device WebAuthn/passkeys and backend verification.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Three Prominent Role Selection Cards */}
        <section>
          <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Instant Role-Based Demo Access
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select a role card below to launch its dedicated enterprise portal without typing credentials.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* CARD 1: ADMIN */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card hover:shadow-elevated hover:border-blue-300 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-white">
                    <ShieldCheck className="h-6 w-6 text-blue-300" />
                  </div>
                  <span className="rounded-full bg-navy-50 dark:bg-navy-900/60 px-2.5 py-0.5 text-[11px] font-semibold text-navy-700 dark:text-navy-200">
                    ERP & Governance
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">Administrator</h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Manage institution, academic structure, faculty, students, courses, AI configuration and reports.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleQuickRoleLogin('admin')}
                className="mt-6 w-full rounded-xl bg-navy-800 hover:bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors flex items-center justify-center gap-2"
              >
                Login as Administrator
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* CARD 2: PROFESSOR */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card hover:shadow-elevated hover:border-blue-300 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white">
                    <GraduationCap className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                    Authoring Studio
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">Professor / Faculty</h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Manage allocated subjects, generate AI course content, customize teaching materials and monitor student learning.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleQuickRoleLogin('professor')}
                className="mt-6 w-full rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors flex items-center justify-center gap-2"
              >
                Login as Professor
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* CARD 3: STUDENT */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card hover:shadow-elevated hover:border-blue-300 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                    <User className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    Intelligent LMS
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">Student</h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Access assigned courses, study materials, AI Tutor, assessments and personalized learning.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleQuickRoleLogin('student')}
                className="mt-6 w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors flex items-center justify-center gap-2"
              >
                Login as Student
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <BiometricDemoModal
        open={biometricModal.open}
        mode={biometricModal.mode}
        onClose={() => setBiometricModal((b) => ({ ...b, open: false }))}
        onSuccessLogin={(role) => {
          setBiometricModal((b) => ({ ...b, open: false }));
          handleQuickRoleLogin(role);
        }}
      />
      <ForgotPasswordModal open={forgotOpen} onClose={() => setForgotOpen(false)} />
    </div>
  );
};
