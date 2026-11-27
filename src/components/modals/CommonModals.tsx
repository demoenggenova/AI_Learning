import React, { useEffect, useState } from 'react';
import {
  X,
  Fingerprint,
  ScanFace,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Loader2,
  Mail,
  HelpCircle,
  Bot,
  AlertTriangle,
} from 'lucide-react';
import { AIAgent, UserRole } from '../../types';

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, size = 'md', children }) => {
  if (!open) return null;
  const maxWidth = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }[size];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div
        className={`w-full ${maxWidth} rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-elevated overflow-hidden my-auto`}
      >
        <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[78vh] overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
};

export const ConfirmModal: React.FC<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ open, title, message, confirmLabel = 'Confirm Delete', onConfirm, onCancel }) => (
  <Modal open={open} onClose={onCancel} title={title} size="sm">
    <div className="flex items-start gap-3">
      <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 p-2.5 text-rose-600">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{message}</p>
    </div>
    <div className="mt-6 flex justify-end gap-2.5">
      <button
        type="button"
        onClick={onCancel}
        className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={onConfirm}
        className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
      >
        {confirmLabel}
      </button>
    </div>
  </Modal>
);

export const BiometricDemoModal: React.FC<{
  open: boolean;
  mode: 'fingerprint' | 'face';
  onClose: () => void;
  onSuccessLogin: (role: UserRole) => void;
}> = ({ open, mode, onClose, onSuccessLogin }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('professor');
  const [phase, setPhase] = useState<'ready' | 'scanning' | 'success' | 'failed'>('ready');

  useEffect(() => {
    if (open) setPhase('ready');
  }, [open, mode]);

  const startScan = (simulateSuccess: boolean) => {
    setPhase('scanning');
    window.setTimeout(() => {
      setPhase(simulateSuccess ? 'success' : 'failed');
    }, 1100);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'fingerprint' ? 'Fingerprint Verification (Demo)' : 'Face Recognition Verification (Demo)'}
      subtitle="Illustrative Frontend Biometric Simulation"
      size="sm"
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800 p-3 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            <strong>Demonstration Notice:</strong> No real biometric sensor is accessed. Actual biometric authentication requires device-supported WebAuthn / passkeys and backend cryptographic verification.
          </span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Select Demo Account Profile
          </label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as UserRole)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
          >
            <option value="admin">Administrator (admin@demo.edu)</option>
            <option value="professor">Professor — Dr. Priya Sharma (professor@demo.edu)</option>
            <option value="student">Student — Arun Kumar (student@demo.edu)</option>
          </select>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 py-7 px-4 text-center">
          {phase === 'ready' && (
            <>
              <div className="rounded-full bg-blue-100 dark:bg-blue-950 p-4 text-blue-600">
                {mode === 'fingerprint' ? <Fingerprint className="h-10 w-10" /> : <ScanFace className="h-10 w-10" />}
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                Choose a simulated verification outcome below
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Demonstrates both successful WebAuthn assertion and fallback failure handling.
              </p>
            </>
          )}
          {phase === 'scanning' && (
            <>
              <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
              <p className="mt-3 text-sm font-semibold text-blue-700 dark:text-blue-400">
                Simulating {mode === 'fingerprint' ? 'fingerprint ridge match' : 'facial landmark check'}...
              </p>
            </>
          )}
          {phase === 'success' && (
            <>
              <CheckCircle2 className="h-10 w-10 text-emerald-600" />
              <p className="mt-3 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                Simulated Verification Passed
              </p>
              <p className="mt-1 text-xs text-slate-500">Ready to enter the {selectedRole.toUpperCase()} portal.</p>
              <button
                type="button"
                onClick={() => onSuccessLogin(selectedRole)}
                className="mt-4 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Continue to {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} Dashboard
              </button>
            </>
          )}
          {phase === 'failed' && (
            <>
              <XCircle className="h-10 w-10 text-rose-600" />
              <p className="mt-3 text-sm font-bold text-rose-700 dark:text-rose-400">
                Simulated Verification Failed
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Demo failure state: sensor mismatch or passkey timeout. Please retry or use password login.
              </p>
            </>
          )}
        </div>

        <div className="flex flex-wrap gap-2 justify-end">
          <button
            type="button"
            onClick={() => startScan(false)}
            className="rounded-xl border border-rose-200 dark:border-rose-800 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40"
          >
            Simulate Failure
          </button>
          <button
            type="button"
            onClick={() => startScan(true)}
            className="rounded-xl bg-navy-800 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900"
          >
            Simulate Success
          </button>
        </div>
      </div>
    </Modal>
  );
};

export const ForgotPasswordModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('professor@demo.edu');
  const [otp, setOtp] = useState('');
  const [newPass, setNewPass] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setStep(1);
      setOtp('');
      setNewPass('');
      setError('');
    }
  }, [open]);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setError('Enter a valid institutional email address.');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim() !== '482910' || newPass.length < 6) {
      setError('Enter demo OTP 482910 and a password with at least 6 characters.');
      return;
    }
    setError('');
    setStep(3);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Reset Institutional Password (Demo)"
      subtitle="Frontend-only password recovery simulation"
      size="sm"
    >
      {step === 1 && (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Enter your ABC University email or Staff/Student ID. In demo mode, a simulated verification code (<code>482910</code>) will be displayed on the next screen.
          </p>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              University Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-3 py-2 text-sm"
                required
              />
            </div>
          </div>
          {error && <p className="text-xs text-rose-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-xl border px-4 py-2 text-xs font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
              Send Demo Code
            </button>
          </div>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleVerify} className="space-y-4">
          <div className="rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 p-3 text-xs text-blue-800 dark:text-blue-200">
            Simulated OTP dispatched to <strong>{email}</strong>. Demo verification code: <strong>482910</strong>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">6-Digit Demo Code</label>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="482910"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">New Password</label>
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            />
          </div>
          {error && <p className="text-xs text-rose-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setStep(1)} className="rounded-xl border px-4 py-2 text-xs font-semibold">
              Back
            </button>
            <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
              Verify & Reset
            </button>
          </div>
        </form>
      )}

      {step === 3 && (
        <div className="text-center py-4 space-y-3">
          <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
          <h4 className="text-base font-bold text-slate-900 dark:text-white">Password Reset Simulated</h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            In this frontend-only demo, predefined credentials remain active (e.g., <code>Admin@123</code>, <code>Professor@123</code>, <code>Student@123</code>).
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-navy-800 px-5 py-2 text-xs font-semibold text-white hover:bg-navy-900"
          >
            Return to Login
          </button>
        </div>
      )}
    </Modal>
  );
};

export const HelpModal: React.FC<{ open: boolean; onClose: () => void; role: UserRole }> = ({
  open,
  onClose,
  role,
}) => (
  <Modal open={open} onClose={onClose} title="EduNova AI — Help & Demo Guide" subtitle={`Active Role: ${role.toUpperCase()}`}>
    <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
      <div className="flex items-start gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
        <HelpCircle className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">Frontend-Only Enterprise Simulation</p>
          <p className="mt-1 text-xs leading-relaxed">
            All state changes (creating departments, allocating professors, generating AI courses, approving governance items, completing lessons, and taking assessments) persist in browser <code>localStorage</code> across roles.
          </p>
        </div>
      </div>
      <div className="space-y-2 text-xs">
        <p className="font-semibold text-slate-900 dark:text-white">End-to-End Lifecycle Walkthrough:</p>
        <ol className="list-decimal pl-5 space-y-1">
          <li><strong>Admin:</strong> Create subjects, allocate professors, review AI content in Content Governance, or simulate NOVAPORTAL ERP sync.</li>
          <li><strong>Professor:</strong> Set Teaching Preferences, run the 13-step AI Course Builder, author materials in AI Content Studio, and submit for approval.</li>
          <li><strong>Student:</strong> Search enrolled subjects, study multi-format lessons, chat with the Demo AI Tutor, and take timed assessments.</li>
        </ol>
      </div>
    </div>
  </Modal>
);

export const AgentDetailModal: React.FC<{
  agent: AIAgent | null;
  onClose: () => void;
  onSimulateRun: (agent: AIAgent) => void;
}> = ({ agent, onClose, onSimulateRun }) => {
  if (!agent) return null;
  return (
    <Modal open={!!agent} onClose={onClose} title={agent.name} subtitle={`Category: ${agent.category} Agent`}>
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-xl bg-navy-50 dark:bg-navy-900/40 p-4">
          <div className="rounded-xl bg-navy-800 p-2.5 text-white">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{agent.purpose}</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Last executed: {agent.lastExecuted} · Avg Latency: {agent.avgLatencyMs}ms (Mock)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
            <p className="text-xs text-slate-500">Status</p>
            <p className="mt-1 text-sm font-bold text-emerald-600">{agent.status}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
            <p className="text-xs text-slate-500">Executions</p>
            <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{agent.executionCount.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
            <p className="text-xs text-slate-500">Success Rate</p>
            <p className="mt-1 text-sm font-bold text-blue-600">{agent.mockSuccessRate}%</p>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Core Agent Capabilities</p>
          <div className="flex flex-wrap gap-2">
            {agent.capabilities.map((cap) => (
              <span
                key={cap}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                {cap}
              </span>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onSimulateRun(agent);
              onClose();
            }}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Simulate Agent Diagnostic Run
          </button>
        </div>
      </div>
    </Modal>
  );
};
