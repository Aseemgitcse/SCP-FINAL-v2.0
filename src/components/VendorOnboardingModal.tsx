import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, FileUp, Store, X } from 'lucide-react';
import { api } from '../lib/api';
import { BUSINESS_CATEGORIES, Business, BusinessWithDetails } from '../types';

interface VendorOnboardingModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (business: BusinessWithDetails) => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

export const VendorOnboardingModal: React.FC<VendorOnboardingModalProps> = ({
  open,
  onClose,
  onCreated,
  onNotify,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<Business['category']>('Grocery & Daily Needs');
  const [description, setDescription] = useState('');
  const [openingHours, setOpeningHours] = useState('8:30 AM – 9:00 PM');

  const [state, setState] = useState('Karnataka');
  const [district, setDistrict] = useState('Bengaluru Urban');
  const [city, setCity] = useState('Bengaluru');
  const [locality, setLocality] = useState('Indiranagar');
  const [pinCode, setPinCode] = useState('560038');
  const [address, setAddress] = useState('');

  const [contactPhone, setContactPhone] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [licenseType, setLicenseType] =
    useState<Business['submitted_documents']['license_type']>('GSTIN');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [docFileName, setDocFileName] = useState('');

  if (!open) return null;

  const canAdvanceStep1 = name.trim().length >= 2 && description.trim().length >= 10;
  const canAdvanceStep2 =
    state.trim() && district.trim() && city.trim() && locality.trim() && /^\d{6}$/.test(pinCode.trim()) && address.trim().length >= 6;
  const canSubmit = contactPhone.trim().length >= 8 && registrationNumber.trim().length >= 4;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      const created = await api.createBusiness({
        name: name.trim(),
        category,
        description: description.trim(),
        opening_hours: openingHours.trim(),
        state: state.trim(),
        district: district.trim(),
        city: city.trim(),
        locality: locality.trim(),
        pin_code: pinCode.trim(),
        address: address.trim(),
        contact_phone: contactPhone.trim(),
        whatsapp_number: (whatsappNumber || contactPhone).trim(),
        license_type: licenseType,
        registration_number: registrationNumber.trim(),
        doc_url: docFileName || `${name.trim().toLowerCase().replace(/\s+/g, '_')}_reg.pdf`,
      });
      onNotify(`${created.name} registered and queued for verification.`, 'success');
      onCreated(created);
      onClose();
      setStep(1);
      setName('');
      setDescription('');
      setAddress('');
      setContactPhone('');
      setWhatsappNumber('');
      setRegistrationNumber('');
      setDocFileName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register shop.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="grad-box rounded-xl w-full max-w-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Store className="w-5 h-5 text-[#E05A2B]" />
            <div>
              <h2 id="onboarding-title" className="font-display text-base font-bold text-slate-900">
                Register Your Neighborhood Business
              </h2>
              <p className="text-xs text-slate-500 tabular-nums">Step {step} of 3</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="px-6 pt-4 grid grid-cols-3 gap-2">
          {[
            { num: 1, label: 'Shop Details' },
            { num: 2, label: 'Indian Address' },
            { num: 3, label: 'Contact & License' },
          ].map((item) => (
            <div key={item.num} className="space-y-1.5">
              <div
                className={`h-1.5 rounded-full transition-colors ${
                  step >= item.num ? 'bg-[#E05A2B]' : 'bg-slate-200'
                }`}
              />
              <p
                className={`text-xs font-medium ${
                  step === item.num ? 'text-slate-900' : 'text-slate-500'
                }`}
              >
                {item.num}. {item.label}
              </p>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 text-xs font-medium">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Business / Shop Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sri Lakshmi Spice & Kirana"
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#E05A2B]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Business['category'])}
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm bg-white focus:outline-none focus:border-[#E05A2B]"
                  >
                    {BUSINESS_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Opening Hours</label>
                  <input
                    type="text"
                    value={openingHours}
                    onChange={(e) => setOpeningHours(e.target.value)}
                    placeholder="8:30 AM – 9:00 PM"
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#E05A2B]"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Short Description (min 10 characters) *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what makes your shop special for neighborhood customers..."
                  className="w-full p-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#E05A2B]"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">State *</label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#E05A2B]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">District *</label>
                  <input
                    type="text"
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#E05A2B]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">City *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#E05A2B]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Locality *</label>
                  <input
                    type="text"
                    required
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="Indiranagar"
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#E05A2B]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">PIN Code *</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="560038"
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono tabular-nums focus:outline-none focus:border-[#E05A2B]"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Street Address & Landmark *</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Shop 12, 100 Feet Road, Near Metro Station"
                  className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:border-[#E05A2B]"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Contact Phone *</label>
                  <input
                    type="tel"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+91 98450 12345"
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono focus:outline-none focus:border-[#E05A2B]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">WhatsApp Number</label>
                  <input
                    type="tel"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="Same as phone if blank"
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono focus:outline-none focus:border-[#E05A2B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Verification Document Type *</label>
                  <select
                    value={licenseType}
                    onChange={(e) =>
                      setLicenseType(e.target.value as Business['submitted_documents']['license_type'])
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm bg-white focus:outline-none focus:border-[#E05A2B]"
                  >
                    <option value="GSTIN">GSTIN Certificate</option>
                    <option value="FSSAI">FSSAI License</option>
                    <option value="Trade License">Municipal Trade License</option>
                    <option value="Shop & Establishment Act">Shop & Establishment Act</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">License / Registration No. *</label>
                  <input
                    type="text"
                    required
                    value={registrationNumber}
                    onChange={(e) => setRegistrationNumber(e.target.value)}
                    placeholder="e.g. 29ABCDE1234F1Z5"
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] text-sm font-mono focus:outline-none focus:border-[#E05A2B]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Upload Document Scan (PDF / JPG)</label>
                <label className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 cursor-pointer">
                  <span className="inline-flex items-center gap-2 text-xs text-slate-600 truncate">
                    <FileUp className="w-4 h-4 text-[#0F766E] shrink-0" />
                    {docFileName || 'Choose certificate file for verification review'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setDocFileName(file.name);
                    }}
                  />
                </label>
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E2E8F0] text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            ) : (
              <span className="text-xs text-slate-500">Free neighborhood listing</span>
            )}

            {step < 3 ? (
              <button
                type="button"
                disabled={step === 1 ? !canAdvanceStep1 : !canAdvanceStep2}
                onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E05A2B] hover:bg-[#C84B20] disabled:opacity-45 text-white text-sm font-semibold cursor-pointer"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!canSubmit || submitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-45 text-white text-sm font-semibold cursor-pointer"
              >
                <Check className="w-4 h-4" />
                {submitting ? 'Submitting...' : 'Submit Shop for Verification'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
