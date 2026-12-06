import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, MessageCircle, RefreshCw, ShieldCheck, X } from 'lucide-react';

interface OtpVerificationModalProps {
  open: boolean;
  referenceId: string;
  customerPhone: string;
  type: 'ORDER' | 'INSTALLMENT';
  whatsappDispatched: boolean;
  previewOtpCode?: string;
  onClose: () => void;
  onVerified?: () => void;
}

export const OtpVerificationModal: React.FC<OtpVerificationModalProps> = ({
  open,
  referenceId,
  customerPhone,
  type,
  whatsappDispatched,
  previewOtpCode,
  onClose,
  onVerified,
}) => {
  const navigate = useNavigate();
  const [digits, setDigits] = useState(['', '', '', '']);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [activePreviewOtp, setActivePreviewOtp] = useState<string | undefined>(previewOtpCode);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      setDigits(['', '', '', '']);
      setError(null);
      setVerified(false);
      setCountdown(60);
      setActivePreviewOtp(previewOtpCode);
      inputRefs.current[0]?.focus();
    }, 0);
    return () => window.clearTimeout(t);
  }, [open, referenceId, previewOtpCode]);

  useEffect(() => {
    if (!open || verified || countdown <= 0) return;
    const timer = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(timer);
  }, [open, verified, countdown]);

  if (!open) return null;

  const handleDigitChange = (idx: number, raw: string) => {
    const clean = raw.replace(/\D/g, '');
    if (clean.length > 1) {
      const split = clean.slice(0, 4).split('');
      const next = ['', '', '', ''];
      split.forEach((d, i) => {
        next[i] = d;
      });
      setDigits(next);
      inputRefs.current[Math.min(3, split.length)]?.focus();
      return;
    }
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 3) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (text.length === 4) {
      e.preventDefault();
      setDigits(text.split(''));
      inputRefs.current[3]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpCode = digits.join('');
    if (otpCode.length !== 4) {
      setError('Please enter all 4 digits from your WhatsApp message.');
      return;
    }
    try {
      setSubmitting(true);
      setError(null);
      const res = await fetch('/api/almumtaz/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ referenceId, otpCode, type }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Verification failed.');
      setVerified(true);
      onVerified?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    try {
      setResending(true);
      setError(null);
      const res = await fetch('/api/almumtaz/otp/resend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ referenceId, type }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not resend code.');
      setCountdown(60);
      setDigits(['', '', '', '']);
      if (json.previewOtpCode) setActivePreviewOtp(json.previewOtpCode);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resend failed.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="w-5 h-5 text-[#4ADE80]" />
            <h2 className="font-display font-bold text-base">Verify Your Order via WhatsApp</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close OTP dialog" className="p-1 rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {verified ? (
            <div className="text-center space-y-4 py-3">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-[#16A34A] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-slate-900">
                  {type === 'INSTALLMENT' ? 'Installment Application Verified' : 'Order Confirmed & Verified'}
                </h3>
                <p className="text-sm text-slate-600 mt-1.5">
                  Reference ID <span className="font-mono font-bold text-slate-900">{referenceId}</span> has been confirmed via WhatsApp OTP.
                  {type === 'INSTALLMENT'
                    ? ' Our branch team will review and activate your monthly schedule shortly.'
                    : ' An official confirmation receipt has been sent to your WhatsApp.'}
                </p>
              </div>
              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate(`/track-order?q=${encodeURIComponent(referenceId)}`);
                  }}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
                >
                  Open Live Tracking Portal
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2 px-4 rounded-lg text-slate-600 hover:bg-slate-100 text-sm font-medium transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleVerify} className="space-y-5">
              <div className="space-y-2 text-center">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#16A34A] flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <p className="text-sm text-slate-600">
                  We sent a <strong className="text-slate-900">4-digit verification code</strong> to WhatsApp number{' '}
                  <span className="font-mono font-semibold text-slate-900">+{customerPhone}</span> for{' '}
                  <span className="font-mono font-semibold text-[#2563EB]">{referenceId}</span>.
                </p>
              </div>

              {!whatsappDispatched && activePreviewOtp && (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 text-center">
                  Preview Mode (connect Railway WhatsApp Relay in Admin for live WhatsApp delivery): Use OTP{' '}
                  <span className="font-mono font-bold text-sm tracking-widest">{activePreviewOtp}</span>
                </div>
              )}

              <div className="flex items-center justify-center gap-3" onPaste={handlePaste}>
                {digits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    aria-label={`OTP digit ${idx + 1}`}
                    className="w-14 h-14 text-center font-mono text-2xl font-bold rounded-xl border-2 border-slate-300 focus:border-[#2563EB] focus:outline-none text-slate-900 bg-slate-50 focus:bg-white"
                  />
                ))}
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-[#D32F2F] text-center">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white font-semibold text-sm transition-colors"
              >
                {submitting ? 'Verifying Code...' : 'Verify & Confirm Order'}
              </button>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                <span>Code expires in 10 minutes</span>
                <button
                  type="button"
                  disabled={countdown > 0 || resending}
                  onClick={handleResend}
                  className="flex items-center gap-1 font-semibold text-[#2563EB] disabled:text-slate-400 hover:underline"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                  {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
