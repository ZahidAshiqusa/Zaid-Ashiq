import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  GraduationCap,
  HelpCircle,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Star,
  UserCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ScrollReveal } from '../components/ScrollReveal';

const EDUCATION_LEVELS = [
  'Illiterate (No Formal Education)',
  'Primary (Up to Grade 5)',
  'Middle (Grade 8)',
  'Matric / O-Levels',
  'Intermediate (FA / FSc / ICS / ICom / A-Levels)',
  'DAE / Technical Diploma',
  'Bachelors (BA / BSc / BCom / BS / BBA)',
  'Masters (MA / MSc / MBA / MS / MPhil)',
  'PhD / Doctorate (Maximum Education)',
];

const EXPERIENCE_PRESETS = [
  'Fresh / No Experience',
  '1–2 Years Experience',
  '3–5 Years Experience',
  '5+ Years Experience',
];

export const PolicyOrInfoPage: React.FC<{
  mode: 'about' | 'careers' | 'faq' | 'contact' | 'policy';
}> = ({ mode }) => {
  const { slug } = useParams();
  const { data } = useStore();
  const settings = data?.settings;
  const policies = settings?.policies;

  // Contact Us form state (Name + Pakistani Number + City + Subject + Message -> Admin Message Center)
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [city, setCity] = useState('Lahore');
  const [subject, setSubject] = useState('Product Price & Availability');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sentRef, setSentRef] = useState<string | null>(null);
  const [contactErr, setContactErr] = useState<string | null>(null);

  // Career Application form state (-> Admin Career Forms)
  const [careerName, setCareerName] = useState('');
  const [careerPhone, setCareerPhone] = useState('');
  const [careerGmail, setCareerGmail] = useState('');
  const [careerEducation, setCareerEducation] = useState(EDUCATION_LEVELS[3]);
  const [careerAge, setCareerAge] = useState('');
  const [careerAddress, setCareerAddress] = useState('');
  const [careerCity, setCareerCity] = useState('');
  const [careerExperience, setCareerExperience] = useState('');
  const [careerSubmitting, setCareerSubmitting] = useState(false);
  const [careerRef, setCareerRef] = useState<string | null>(null);
  const [careerErr, setCareerErr] = useState<string | null>(null);

  if (!settings || !policies) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-500">Loading page content...</div>;
  }

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactErr(null);
    setSentRef(null);
    try {
      setSending(true);
      const res = await fetch('/api/almumtaz/contact-messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName, customerPhone, city, subject, message }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not send message.');
      setSentRef(json.messageRecord?.id || 'MSG-SENT');
      setCustomerName('');
      setCustomerPhone('');
      setMessage('');
    } catch (err) {
      setContactErr(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const handleCareerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCareerErr(null);
    setCareerRef(null);
    try {
      setCareerSubmitting(true);
      const res = await fetch('/api/almumtaz/career-applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: careerName,
          phone: careerPhone,
          gmail: careerGmail,
          education: careerEducation,
          age: Number(careerAge),
          address: careerAddress,
          city: careerCity,
          experience: careerExperience,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not submit application.');
      setCareerRef(json.application?.id || 'JOB-SENT');
      setCareerName('');
      setCareerPhone('');
      setCareerGmail('');
      setCareerAge('');
      setCareerAddress('');
      setCareerCity('');
      setCareerExperience('');
    } catch (err) {
      setCareerErr(err instanceof Error ? err.message : 'Failed to submit career application.');
    } finally {
      setCareerSubmitting(false);
    }
  };

  if (mode === 'faq') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
        <ScrollReveal variant="fade-up">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-[#2F55FF]">Help Center</div>
            <h1 className="font-display font-extrabold text-3xl text-slate-900">Frequently Asked Questions</h1>
          </div>
        </ScrollReveal>
        <div className="space-y-4">
          {policies.faqs.map((item, idx) => (
            <ScrollReveal key={idx} variant="fade-up" delayMs={idx * 40}>
              <div className="bg-white/58 backdrop-blur-sm rounded-2xl border border-white/80 p-5 space-y-2 shadow-xs hover:bg-white/78 transition-colors">
                <h2 className="font-display font-bold text-base text-slate-900 flex items-start gap-2.5">
                  <HelpCircle className="w-5 h-5 text-[#2F55FF] shrink-0 mt-0.5" />
                  <span>{item.question}</span>
                </h2>
                <p className="text-sm text-slate-700 pl-7 leading-relaxed">{item.answer}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'careers') {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#2F55FF]">
            Join Our 50+ Branch Retail Network
          </div>
          <h1 className="font-display font-extrabold text-3xl text-slate-900 mt-1">
            Careers at Al Mumtaz Group of Electronics
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Apply online for showroom sales, delivery &amp; logistics, recovery, technician, accounts, and branch management roles across Pakistan.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Career Application Form */}
          <form
            onSubmit={handleCareerSubmit}
            className="lg:col-span-8 bg-white/58 backdrop-blur-sm rounded-2xl border border-white/80 p-6 sm:p-7 shadow-sm space-y-4"
          >
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-[#EEF2FF] text-[#2F55FF] flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-slate-900">Online Job Application Form</h2>
                <p className="text-xs text-slate-500">All fields are reviewed directly by our HR &amp; Recruitment team.</p>
              </div>
            </div>

            {careerRef && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-semibold text-emerald-700 flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>
                  Application submitted successfully! Reference ID: <strong className="font-mono">{careerRef}</strong>. Our HR desk will contact you on Mobile/WhatsApp if shortlisted.
                </span>
              </div>
            )}

            {careerErr && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {careerErr}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name *</label>
                <input
                  type="text"
                  required
                  value={careerName}
                  onChange={(e) => setCareerName(e.target.value)}
                  placeholder="e.g., Muhammad Bilal"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2F55FF] text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile Number or WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={careerPhone}
                  onChange={(e) => setCareerPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2F55FF] text-sm font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Gmail / Email Address</label>
                <input
                  type="email"
                  value={careerGmail}
                  onChange={(e) => setCareerGmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2F55FF] text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Age (Years) *</label>
                <input
                  type="number"
                  required
                  min={15}
                  max={80}
                  value={careerAge}
                  onChange={(e) => setCareerAge(e.target.value)}
                  placeholder="e.g., 24"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2F55FF] text-sm font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Education (Illiterate to Maximum) *
                </label>
                <select
                  required
                  value={careerEducation}
                  onChange={(e) => setCareerEducation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2F55FF] text-sm focus:outline-none"
                >
                  {EDUCATION_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">City *</label>
                <input
                  type="text"
                  required
                  value={careerCity}
                  onChange={(e) => setCareerCity(e.target.value)}
                  placeholder="e.g., Lahore, Hasilpur, Okara, Sahiwal..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2F55FF] text-sm focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Complete Residential Address *</label>
              <input
                type="text"
                required
                value={careerAddress}
                onChange={(e) => setCareerAddress(e.target.value)}
                placeholder="House / Street / Mohalla / Sector / Tehsil"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2F55FF] text-sm focus:outline-none"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label className="block text-xs font-semibold text-slate-700">Work Experience *</label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {EXPERIENCE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCareerExperience(preset)}
                      className="px-2 py-0.5 rounded-md bg-[#EEF2FF] hover:bg-[#2F55FF] text-[#2F55FF] hover:text-white text-[11px] font-semibold transition-colors"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                required
                rows={3}
                value={careerExperience}
                onChange={(e) => setCareerExperience(e.target.value)}
                placeholder="Write your previous job experience, skills, or preferred role (or click Fresh / No Experience above)..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2F55FF] text-sm focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={careerSubmitting}
              className="w-full py-3 rounded-xl bg-[#2F55FF] hover:bg-[#1E40AF] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm shadow-blue-600/20"
            >
              <Send className="w-4 h-4" />
              <span>{careerSubmitting ? 'Submitting Application...' : 'Submit Career Application'}</span>
            </button>
          </form>

          {/* Right Info Sidebar */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white/58 backdrop-blur-sm rounded-2xl border border-white/80 p-6 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#EEF2FF]/90 text-[#2F55FF] flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <h2 className="font-display font-bold text-base text-slate-900">Why Work With Al Mumtaz?</h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{policies.careers}</p>
            </div>

            <div className="bg-white/58 backdrop-blur-sm rounded-2xl border border-white/80 p-6 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-base text-slate-900">Open Departments</h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#2F55FF] shrink-0" />
                  <span>Showroom Sales &amp; Customer Advisors</span>
                </li>
                <li className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#2F55FF] shrink-0" />
                  <span>Installment Verification &amp; Recovery Officers</span>
                </li>
                <li className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#2F55FF] shrink-0" />
                  <span>AC &amp; Appliance Installation Technicians</span>
                </li>
                <li className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#2F55FF] shrink-0" />
                  <span>Delivery Drivers, Loaders &amp; Warehouse Staff</span>
                </li>
                <li className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#2F55FF] shrink-0" />
                  <span>Branch Managers &amp; Accounts Executives</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'contact') {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#2F55FF]">
            Head Office &amp; Direct Customer Desk
          </div>
          <h1 className="font-display font-extrabold text-3xl text-slate-900 mt-1">
            Contact Al Mumtaz Group of Electronics
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Send a direct message with your Name &amp; Mobile/WhatsApp Number—our advisor responds promptly from head office.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Contact Us Form */}
          <form
            onSubmit={handleContactSubmit}
            className="lg:col-span-7 bg-white/58 backdrop-blur-sm rounded-2xl border border-white/80 p-6 sm:p-7 shadow-sm space-y-4"
          >
            <h2 className="font-display font-bold text-lg text-slate-900">Send Us a Direct Message</h2>

            {sentRef && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-semibold text-emerald-700 flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>
                  Thank you! Your message has been logged (<strong className="font-mono">{sentRef}</strong>). Our team will call or WhatsApp you shortly.
                </span>
              </div>
            )}

            {contactErr && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {contactErr}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Customer Full Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g., Muhammad Usman"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2F55FF] text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2F55FF] text-sm font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Lahore, Okara, Sahiwal..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2F55FF] text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Inquiry Topic</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2F55FF] text-sm focus:outline-none"
                >
                  <option>Product Price &amp; Availability</option>
                  <option>Easy Monthly Installment Plan</option>
                  <option>Existing Order / Delivery Update</option>
                  <option>Warranty &amp; After-Sales Support</option>
                  <option>Bulk / Corporate Order</option>
                  <option>General Inquiry</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Your Message *</label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your product model, installment question, or order details..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2F55FF] text-sm focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full py-3 rounded-xl bg-[#2F55FF] hover:bg-[#1E40AF] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm shadow-blue-600/20"
            >
              <Send className="w-4 h-4" />
              <span>{sending ? 'Sending Message...' : 'Send Message to Al Mumtaz Support'}</span>
            </button>
          </form>

          {/* Direct Office Contact Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white/58 backdrop-blur-sm rounded-2xl border border-white/80 p-6 space-y-2 shadow-xs">
              <MapPin className="w-6 h-6 text-[#2F55FF]" />
              <h2 className="font-display font-bold text-base text-slate-900">Head Office (Lahore)</h2>
              <p className="text-sm text-slate-700 leading-relaxed">{settings.headOfficeAddress}</p>
            </div>
            <div className="bg-white/58 backdrop-blur-sm rounded-2xl border border-white/80 p-6 space-y-2 shadow-xs">
              <Phone className="w-6 h-6 text-emerald-600" />
              <h2 className="font-display font-bold text-base text-slate-900">Phone &amp; WhatsApp Helpline</h2>
              <p className="text-sm font-mono font-bold text-slate-900">{settings.helplineDisplay}</p>
              <a
                href={`https://wa.me/${settings.whatsappSupport}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:underline"
              >
                <MessageCircle className="w-4 h-4" />
                Start Instant WhatsApp Chat
              </a>
            </div>
            <div className="bg-white/58 backdrop-blur-sm rounded-2xl border border-white/80 p-6 space-y-2 shadow-xs">
              <Mail className="w-6 h-6 text-[#2F55FF]" />
              <h2 className="font-display font-bold text-base text-slate-900">Support &amp; Corporate Email</h2>
              <p className="text-sm text-slate-700">{settings.supportEmail}</p>
              <p className="text-xs text-slate-600">Mon – Sun: 10:00 AM – 10:00 PM PKT</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  let title = 'About Al Mumtaz Group of Electronics';
  let body = policies.aboutUs;

  if (mode === 'policy') {
    if (slug === 'delivery') {
      title = 'Delivery Information';
      body = policies.deliveryInfo;
    } else if (slug === 'returns') {
      title = 'Return & Refund Policy';
      body = policies.returnRefundPolicy;
    } else if (slug === 'terms') {
      title = 'Terms & Conditions';
      body = policies.termsConditions;
    } else {
      title = 'Privacy Policy';
      body = policies.privacyPolicy;
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <ScrollReveal variant="fade-up">
        <article className="bg-white/58 backdrop-blur-sm rounded-2xl border border-white/80 p-6 sm:p-10 space-y-4 shadow-xs">
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">{title}</h1>
          <div className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">{body}</div>
        </article>
      </ScrollReveal>
    </div>
  );
};

export const FeedbackPage: React.FC = () => {
  const { data, refreshStore } = useStore();
  const feedbackList = data?.feedback || [];
  const branches = data?.branches || [];

  const [customerName, setCustomerName] = useState('');
  const [city, setCity] = useState('Lahore');
  const [branchName, setBranchName] = useState(branches[0]?.branchName || 'Head Office DHA Phase 6');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await fetch('/api/almumtaz/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName, city, branchName, rating, comment }),
      });
      if (res.ok) {
        setSubmitted(true);
        setCustomerName('');
        setComment('');
        await refreshStore();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7 space-y-4">
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
          Verified Customer Feedback
        </h1>
        <p className="text-sm text-slate-500">
          Real reviews from cash &amp; monthly installment customers across our Punjab showrooms.
        </p>

        <div className="space-y-4 pt-2">
          {feedbackList.map((fb) => (
            <div key={fb.id} className="bg-white/58 backdrop-blur-sm rounded-2xl border border-white/80 p-5 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-display font-bold text-sm text-slate-900">{fb.customerName}</div>
                  <div className="text-xs text-slate-600">
                    {fb.branchName} · {fb.city}
                  </div>
                </div>
                <div className="flex items-center gap-0.5 text-[#2F55FF]">
                  {Array.from({ length: fb.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{fb.comment}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5">
        <form onSubmit={handleSubmit} className="bg-white/58 backdrop-blur-sm rounded-2xl border border-white/80 p-6 space-y-4 shadow-sm">
          <h2 className="font-display font-bold text-lg text-slate-900">Share Your Experience</h2>
          {submitted && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Thank you! Your review has been published.
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Your Name *</label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Rating</label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} Stars</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Branch Visited</label>
            <select
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.branchName}>{b.branchName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Your Feedback *</label>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-[#2F55FF] hover:bg-[#1E40AF] text-white font-semibold text-sm transition-colors"
          >
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>
      </div>
    </div>
  );
};
