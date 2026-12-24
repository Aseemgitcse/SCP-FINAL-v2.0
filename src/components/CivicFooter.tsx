import React, { useState } from 'react';
import { ExternalLink, Mail, MapPin, Phone, ShieldCheck, X } from 'lucide-react';

interface CivicFooterProps {
  onNavigate: (path: string) => void;
  onOpenOnboarding: () => void;
}

interface PolicyDoc {
  title: string;
  body: string[];
}

const POLICY_DOCS: Record<string, PolicyDoc> = {
  charter: {
    title: 'Citizen Charter & Fair-Price Commitment',
    body: [
      'LocalRoots AI ensures every neighborhood vendor displaying the Verified mark undergoes a multi-stage credential and on-site verification process.',
      'Citizens can inspect registration types (FSSAI, GSTIN, Municipal Trade License, Shop & Establishment Act), compare listed prices against ward market averages, and report discrepancies directly to the Verification Desk.',
    ],
  },
  verificationPolicy: {
    title: 'Business Verification & Inspection Policy',
    body: [
      '1. Document Audit: Submitted registration numbers are cross-checked against official municipal and food safety records.',
      '2. Location & On-Site Visit: Field verifiers validate physical store coordinates, sample product quality, and transparent rate cards.',
      '3. Periodic Re-Evaluation: Verified listings carry a scheduled re-evaluation date to maintain continuous neighborhood trust.',
    ],
  },
  faqs: {
    title: 'Frequently Asked Questions (Citizens & Vendors)',
    body: [
      'How do vendors register? Click "Register Business" in the header to complete the 3-step onboarding form with your Indian address hierarchy and registration number.',
      'Is there any commission on WhatsApp or phone orders? No. Customers connect directly with neighborhood shopkeepers via Call or WhatsApp with zero intermediary fees.',
      'How are market analytics calculated? Storefront views, product clicks, offer claims, and enquiry triggers are logged by locality and hour to help local businesses plan stock.',
    ],
  },
};

export const CivicFooter: React.FC<CivicFooterProps> = ({ onNavigate, onOpenOnboarding }) => {
  const [activeDoc, setActiveDoc] = useState<PolicyDoc | null>(null);

  return (
    <footer className="mt-12 bg-gradient-to-b from-[#1E1B4B] to-[#0F172A] text-slate-200 border-t-4 border-[#F59E0B] pb-16 md:pb-0">
      {/* Main 4-Column Civic Footer */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Column 1: About & Policies */}
        <div className="space-y-3">
          <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider border-b border-white/15 pb-2">
            About the Portal
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            <li>
              <button
                type="button"
                onClick={() => setActiveDoc(POLICY_DOCS.charter)}
                className="hover:text-[#FCD34D] transition-colors cursor-pointer text-left"
              >
                Citizen Charter & Fair-Price Pledge
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setActiveDoc(POLICY_DOCS.verificationPolicy)}
                className="hover:text-[#FCD34D] transition-colors cursor-pointer text-left"
              >
                Verification & Inspection Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setActiveDoc(POLICY_DOCS.faqs)}
                className="hover:text-[#FCD34D] transition-colors cursor-pointer text-left"
              >
                Help & Frequently Asked Questions
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('/admin/verification')}
                className="hover:text-[#FCD34D] transition-colors cursor-pointer text-left"
              >
                Public Verification Pipeline
              </button>
            </li>
          </ul>
        </div>

        {/* Column 2: Citizen & Vendor Services */}
        <div className="space-y-3">
          <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider border-b border-white/15 pb-2">
            Citizen & Vendor Services
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('/explore')}
                className="hover:text-[#FCD34D] transition-colors cursor-pointer text-left"
              >
                Neighborhood Shop Directory
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenOnboarding}
                className="hover:text-[#FCD34D] transition-colors cursor-pointer text-left"
              >
                New Vendor Registration (3-Step Form)
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('/vendor/dashboard')}
                className="hover:text-[#FCD34D] transition-colors cursor-pointer text-left"
              >
                Vendor Storefront & Listing Desk
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('/vendor/analytics')}
                className="hover:text-[#FCD34D] transition-colors cursor-pointer text-left"
              >
                Local Market Analytics Dashboard
              </button>
            </li>
          </ul>
        </div>

        {/* Column 3: Public Reference Standards */}
        <div className="space-y-3">
          <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider border-b border-white/15 pb-2">
            Standards & Initiatives
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            <li className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#34D399] shrink-0" />
              <span>FSSAI Food Safety License Verification</span>
            </li>
            <li className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#34D399] shrink-0" />
              <span>GSTIN & State Shops Act Compliance</span>
            </li>
            <li className="flex items-center gap-1.5">
              <ExternalLink className="w-3.5 h-3.5 text-[#FCD34D] shrink-0" />
              <span>Handloom Mark & GI Artisan Promotion</span>
            </li>
            <li className="flex items-center gap-1.5">
              <ExternalLink className="w-3.5 h-3.5 text-[#FCD34D] shrink-0" />
              <span>GIGW Web Accessibility Guidelines (A- / A / A+)</span>
            </li>
          </ul>
        </div>

        {/* Column 4: Grievance & Nodal Helpdesk */}
        <div className="space-y-3">
          <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider border-b border-white/15 pb-2">
            Nodal Office & Helpdesk
          </h3>
          <div className="space-y-2 text-xs text-slate-300">
            <p className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#FF9933] mt-0.5 shrink-0" />
              <span>
                Urban Neighborhood Commerce Cell, 100 Feet Road, Indiranagar, Bengaluru – 560038, Karnataka
              </span>
            </p>
            <p className="flex items-center gap-2 font-mono tabular-nums">
              <Phone className="w-3.5 h-3.5 text-[#34D399] shrink-0" />
              <span>Toll-Free Helpline: 1800-11-4500</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#FCD34D] shrink-0" />
              <span>helpdesk@localroots-portal.in</span>
            </p>
            <p className="text-[11px] text-slate-400">
              Working Hours: Mon – Sat, 9:30 AM to 6:00 PM IST
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Ownership & Tricolor Strip */}
      <div className="bg-[#06182B] border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-300">
          <div className="text-center sm:text-left space-y-0.5">
            <p className="font-medium text-white">
              Portal Content Owned & Maintained by LocalRoots Neighborhood Commerce Mission
            </p>
            <p className="text-slate-400">
              Designed for Indian citizens, local merchants, and artisan collectives · Fair-Price & Verified Marketplace
            </p>
          </div>

          <div className="flex items-center gap-4 font-mono tabular-nums text-slate-300 shrink-0">
            <span>Last Updated: {new Date().toLocaleDateString('en-IN')}</span>
            <span aria-hidden="true">·</span>
            <span>Visitors: 1,48,920</span>
          </div>
        </div>
        <div className="h-1 w-full bg-gradient-to-r from-[#FF9933] via-white to-[#138808]" />
      </div>

      {/* Policy / FAQ Modal */}
      {activeDoc && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="grad-box text-slate-900 rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-display text-base font-bold text-[#0B3B60]">{activeDoc.title}</h4>
              <button
                type="button"
                onClick={() => setActiveDoc(null)}
                aria-label="Close dialog"
                className="p-1 rounded hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
              {activeDoc.body.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveDoc(null)}
                className="px-4 py-2 rounded-lg bg-[#0B3B60] text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
