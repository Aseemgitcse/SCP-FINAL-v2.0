export type PortalLanguage = 'en' | 'hi' | 'kn';

export const PORTAL_STRINGS: Record<
  PortalLanguage,
  {
    govtStrip: string;
    skipToContent: string;
    portalTitle: string;
    portalSubtitle: string;
    navExplore: string;
    navVendor: string;
    navAnalytics: string;
    navVerification: string;
    registerCta: string;
    heroTag: string;
    heroTitle: string;
    heroDesc: string;
    whatsNew: string;
    verifiedShopsLabel: string;
    activeOffersLabel: string;
    listingsLabel: string;
    wardsLabel: string;
  }
> = {
  en: {
    govtStrip: 'Local Commerce & Neighborhood Bazaar Portal · Karnataka Urban Initiative',
    skipToContent: 'Skip to Main Content',
    portalTitle: 'LocalRoots AI',
    portalSubtitle: 'National Neighborhood Business & Fair-Price Verification Portal',
    navExplore: 'Explore Directory',
    navVendor: 'Vendor Portal',
    navAnalytics: 'Market Analytics',
    navVerification: 'Verification Desk',
    registerCta: 'Register Business',
    heroTag: 'Ministry of Local Craft, Kirana & Fair-Price Discovery',
    heroTitle: 'Verified Neighborhood Shops, Artisans & Fair-Price Markets',
    heroDesc:
      'Official citizen portal to discover GSTIN/FSSAI-verified local businesses, handloom weavers, folk artisans, and neighborhood eateries with transparent pricing.',
    whatsNew: 'Public Circulars',
    verifiedShopsLabel: 'Verified Businesses',
    activeOffersLabel: 'Active Citizen Offers',
    listingsLabel: 'Fair-Price Listings',
    wardsLabel: 'Wards & Localities',
  },
  hi: {
    govtStrip: 'स्थानीय व्यापार एवं पड़ोस बाजार पोर्टल · नागरिक सेवा पहल',
    skipToContent: 'मुख्य सामग्री पर जाएं',
    portalTitle: 'LocalRoots AI',
    portalSubtitle: 'राष्ट्रीय स्थानीय व्यवसाय एवं उचित मूल्य सत्यापन पोर्टल',
    navExplore: 'दुकान निर्देशिका',
    navVendor: 'विक्रेता पोर्टल',
    navAnalytics: 'बाजार विश्लेषण',
    navVerification: 'सत्यापन डेस्क',
    registerCta: 'व्यवसाय पंजीकरण',
    heroTag: 'स्थानीय शिल्प, किराना एवं उचित मूल्य खोज पोर्टल',
    heroTitle: 'सत्यापित पड़ोसी दुकानें, कारीगर एवं उचित मूल्य बाजार',
    heroDesc:
      'जीएसटी/एफएसएसएआई सत्यापित स्थानीय व्यवसायों, हथकरघा बुनकरों, लोक कलाकारों और पड़ोसी भोजनालयों को पारदर्शी दरों के साथ खोजने का नागरिक पोर्टल।',
    whatsNew: 'सार्वजनिक सूचनाएं',
    verifiedShopsLabel: 'सत्यापित व्यवसाय',
    activeOffersLabel: 'सक्रिय नागरिक ऑफ़र',
    listingsLabel: 'उचित मूल्य सूचियां',
    wardsLabel: 'वार्ड एवं मोहल्ले',
  },
  kn: {
    govtStrip: 'ಸ್ಥಳೀಯ ವಾಣಿಜ್ಯ ಮತ್ತು ನೆರೆಹೊರೆ ಮಾರುಕಟ್ಟೆ ಪೋರ್ಟಲ್ · ಕರ್ನಾಟಕ ನಾಗರಿಕ ಸೇವೆ',
    skipToContent: 'ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ತೆರಳಿ',
    portalTitle: 'LocalRoots AI',
    portalSubtitle: 'ಸ್ಥಳೀಯ ವ್ಯಾಪಾರ ಮತ್ತು ನ್ಯಾಯಸಮ್ಮತ ಬೆಲೆ ಪರಿಶೀಲನಾ ಪೋರ್ಟಲ್',
    navExplore: 'ಅಂಗಡಿಗಳ ಪಟ್ಟಿ',
    navVendor: 'ವ್ಯಾಪಾರಿ ಪೋರ್ಟಲ್',
    navAnalytics: 'ಮಾರುಕಟ್ಟೆ ವಿಶ್ಲೇಷಣೆ',
    navVerification: 'ಪರಿಶೀಲನಾ ಕೇಂದ್ರ',
    registerCta: 'ವ್ಯಾಪಾರ ನೋಂದಣಿ',
    heroTag: 'ಸ್ಥಳೀಯ ಕರಕುಶಲ, ಕಿರಾಣಿ ಮತ್ತು ನ್ಯಾಯಸಮ್ಮತ ಬೆಲೆ ಪೋರ್ಟಲ್',
    heroTitle: 'ಪರಿಶೀಲಿಸಿದ ನೆರೆಹೊರೆ ಅಂಗಡಿಗಳು, ಕುಶಲಕರ್ಮಿಗಳು ಮತ್ತು ಮಾರುಕಟ್ಟೆ',
    heroDesc:
      'ಜಿಎಸ್‌ಟಿ/ಎಫ್‌ಎಸ್‌ಎಸ್‌ಎಐ ಪರಿಶೀಲಿಸಿದ ಸ್ಥಳೀಯ ವ್ಯಾಪಾರಗಳು, ಕೈಮಗ್ಗ ನೇಕಾರರು, ಜನಪದ ಕಲಾವಿದರು ಮತ್ತು ಆಹಾರ ಮಳಿಗೆಗಳನ್ನು ಪಾರದರ್ಶಕ ಬೆಲೆಗಳೊಂದಿಗೆ ಹುಡುಕಿ.',
    whatsNew: 'ಸಾರ್ವಜನಿಕ ಪ್ರಕಟಣೆಗಳು',
    verifiedShopsLabel: 'ಪರಿಶೀಲಿಸಿದ ಅಂಗಡಿಗಳು',
    activeOffersLabel: 'ಸಕ್ರಿಯ ಕೊಡುಗೆಗಳು',
    listingsLabel: 'ನ್ಯಾಯಸಮ್ಮತ ಬೆಲೆ ಪಟ್ಟಿ',
    wardsLabel: 'ವಾರ್ಡ್ ಮತ್ತು ಪ್ರದೇಶಗಳು',
  },
};
