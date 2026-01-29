import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'de' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const stored = localStorage.getItem('language');
    return (stored === 'en' || stored === 'de') ? stored : 'de';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}

// Translation keys
const translations: Record<Language, Record<string, string>> = {
  de: {
    // Common
    'common.save': 'Speichern',
    'common.cancel': 'Abbrechen',
    'common.close': 'Schließen',
    'common.edit': 'Bearbeiten',
    'common.delete': 'Löschen',
    'common.search': 'Suchen',
    'common.export': 'Export',
    'common.settings': 'Einstellungen',
    'common.logout': 'Abmelden',
    'common.back': 'Zurück',
    'common.next': 'Weiter',
    'common.previous': 'Zurück',
    'common.loading': 'Lädt...',
    'common.error': 'Fehler',
    'common.success': 'Erfolgreich',
    
    // Bank Name
    'bank.name': 'EUROVIA PRIVATE BANK',
    'bank.advisorPortal': 'Beraterportal',
    'bank.customerPortal': 'Kundenportal',
    'bank.customerDashboard': 'Kunden-Dashboard',
    
    // Login
    'login.title': 'Willkommen zurück',
    'login.subtitle': 'Melden Sie sich bei Ihrem Konto an',
    'login.email': 'E-Mail',
    'login.password': 'Passwort',
    'login.rememberMe': 'Angemeldet bleiben',
    'login.forgotPassword': 'Passwort vergessen?',
    'login.signIn': 'Anmelden',
    'login.advisorLogin': 'Berater-Login',
    'login.customerLogin': 'Kunden-Login',
    'login.switchToAdvisor': 'Zum Berater-Login',
    'login.switchToCustomer': 'Zum Kunden-Login',
    
    // Navigation
    'nav.overview': 'Übersicht',
    'nav.banking': 'Banking',
    'nav.investments': 'Investments',
    'nav.trading': 'Handel',
    'nav.savings': 'Sparen',
    'nav.crypto': 'Krypto',
    'nav.houses': 'Immobilien',
    'nav.bonitat': 'Bonität',
    'nav.family': 'Familie',
    'nav.philanthropy': 'Philanthropie',
    'nav.documents': 'Documents',
    'nav.subscription': 'Membership',
    'nav.datasharing': 'Data Access',
    
    // Navigation Descriptions
    'nav.overview.desc': 'Dashboard & Zusammenfassung',
    'nav.banking.desc': 'Konten & Transaktionen',
    'nav.investments.desc': 'Portfolio & Wertpapiere',
    'nav.trading.desc': 'Trading & Orders',
    'nav.savings.desc': 'Sparpläne & Anlagen',
    'nav.crypto.desc': 'Digitale Assets',
    'nav.houses.desc': 'Eigenschaften & Hypotheken',
    'nav.bonitat.desc': 'Kreditwürdigkeit',
    'nav.family.desc': 'Family Office Services',
    'nav.philanthropy.desc': 'Impact & Stiftungen',
    'nav.documents.desc': 'Reports & Documents',
    'nav.subscription.desc': 'Membership',
    'nav.datasharing.desc': 'FIDA Permissions',
    
    // Customer Header
    'header.backToCustomers': 'Zurück zur Kundenliste',
    'header.openProfile': 'Profil öffnen',
    'header.totalAssets': 'Gesamtvermögen',
    'header.creditScore': 'Bonität',
    
    // Customer Profile
    'profile.title': 'Kundenprofil',
    'profile.customerNumber': 'Kundennummer',
    'profile.tabs.overview': 'Übersicht',
    'profile.tabs.assets': 'Vermögen',
    'profile.tabs.performance': 'Performance',
    'profile.tabs.documents': 'Dokumente',
    
    // Profile Contact
    'profile.contact': 'Kontakt',
    'profile.email': 'E-Mail',
    'profile.phone': 'Telefon',
    'profile.address': 'Adresse',
    'profile.memberSince': 'Mitglied seit',
    
    // Profile Assets
    'profile.totalAssets': 'Gesamtvermögen',
    'profile.portfolioValue': 'Portfolio-Wert',
    'profile.monthlyReturn': 'Monatliche Rendite',
    'profile.yearlyReturn': 'Jährliche Rendite',
    'profile.assetDistribution': 'Vermögensverteilung',
    'profile.bankAccounts': 'Bankkonten',
    'profile.investments': 'Investments',
    'profile.realEstate': 'Immobilien',
    'profile.crypto': 'Krypto',
    'profile.other': 'Sonstiges',
    
    // Settings
    'settings.title': 'Einstellungen',
    'settings.language': 'Sprache',
    'settings.languageDesc': 'Wählen Sie Ihre bevorzugte Sprache',
    'settings.german': 'Deutsch',
    'settings.english': 'Englisch',
    'settings.appearance': 'Erscheinungsbild',
    'settings.notifications': 'Benachrichtigungen',
    
    // Dashboard
    'dashboard.welcome': 'Willkommen',
    'dashboard.totalBalance': 'Gesamtsaldo',
    'dashboard.monthlyChange': 'Monatliche Änderung',
    'dashboard.accounts': 'Konten',
    'dashboard.recentTransactions': 'Letzte Transaktionen',
    'dashboard.quickActions': 'Schnellaktionen',
    
    // Advisor
    'advisor.customers': 'Kunden',
    'advisor.searchCustomers': 'Kunden suchen...',
    'advisor.totalCustomers': 'Kunden gesamt',
    'advisor.totalAUM': 'Verwaltetes Vermögen',
    'advisor.avgCreditScore': 'Durchschn. Bonität',
    'advisor.filterByTier': 'Nach Tier filtern',
    'advisor.allTiers': 'Alle Tiers',
    
    // Misc
    'misc.secureEncrypted': '🔒 Sicher & Verschlüsselt',
    'misc.copyright': '© 2024 EUROVIA PRIVATE BANK. Alle Rechte vorbehalten.',
    'misc.privacy': 'Datenschutz',
    'misc.terms': 'AGB',
    'misc.imprint': 'Impressum',
    'misc.contact': 'Kontakt',
    'misc.notifications': 'Benachrichtigungen',
    'misc.messages': 'Nachrichten',
    
    // FIDA Data Sharing
    'fida.title': 'Datenzugriff & Berechtigungen',
    'fida.subtitle': 'Verwalten Sie, wer Zugriff auf Ihre Finanzdaten hat',
    'fida.tabs.permissions': 'Berechtigungen',
    'fida.tabs.auditLog': 'Zugriffshistorie',
    'fida.tabs.settings': 'Einstellungen',
    
    // Advisor Permissions
    'fida.advisor.title': 'Berater-Berechtigungen',
    'fida.advisor.subtitle': 'Steuern Sie, welche Daten Ihr Kundenberater einsehen kann',
    'fida.advisor.allEnabled': 'Alle aktiviert',
    'fida.advisor.someRestricted': 'Einige eingeschränkt',
    'fida.advisor.warningTitle': 'Warnung: Beratungsqualität',
    'fida.advisor.warningMessage': 'Das Deaktivieren wichtiger Berechtigungen kann die Qualität der Beratung beeinträchtigen. Ihr Berater benötigt Zugriff auf relevante Daten für optimale Empfehlungen.',
    
    // Permission Keys
    'fida.perm.accounts': 'Kontostände & Transaktionen',
    'fida.perm.accounts.desc': 'Ihr Berater kann aktuelle Kontostände und Transaktionshistorie einsehen',
    'fida.perm.portfolio': 'Portfolio-Details',
    'fida.perm.portfolio.desc': 'Zugriff auf Wertpapier-Positionen, Performance und Asset-Allocation',
    'fida.perm.realestate': 'Immobilien-Daten',
    'fida.perm.realestate.desc': 'Einsicht in Immobilienbesitz, Bewertungen und Mieteinnahmen',
    'fida.perm.crypto': 'Krypto-Holdings',
    'fida.perm.crypto.desc': 'Übersicht über Kryptowährungen und DeFi-Positionen',
    'fida.perm.creditworthiness': 'Bonität & Kredite',
    'fida.perm.creditworthiness.desc': 'Zugriff auf Kreditlimits, Scores und offene Verbindlichkeiten',
    'fida.perm.family': 'Familien-Strukturen',
    'fida.perm.family.desc': 'Einsicht in Family Office Strukturen und Vermögensübertragungen',
    'fida.perm.philanthropy': 'Philanthropie-Aktivitäten',
    'fida.perm.philanthropy.desc': 'Zugriff auf Spenden und gemeinnützige Engagements',
    'fida.perm.documents': 'Dokumente & Verträge',
    'fida.perm.documents.desc': 'Berechtigung zum Download von PDFs (Mietverträge, Depotauszüge, etc.)',
    'fida.perm.contact': 'Kontaktdaten',
    'fida.perm.contact.desc': 'Zugriff auf erweiterte Kontaktinformationen und Kommunikationshistorie',
    
    // External Providers
    'fida.external.title': 'Externe Drittanbieter',
    'fida.external.subtitle': 'Verwalten Sie Berechtigungen für externe Finanzdienstleister (FISPs)',
    'fida.external.active': 'Aktive Berechtigungen',
    'fida.external.expired': 'Abgelaufen',
    'fida.external.revoked': 'Widerrufen',
    'fida.external.addNew': 'Neuen Anbieter hinzufügen',
    'fida.external.noProviders': 'Keine externen Anbieter verbunden',
    'fida.external.noProvidersDesc': 'Sie haben derzeit keine externen Finanzdienstleister autorisiert',
    
    // Provider Card
    'fida.provider.status': 'Status',
    'fida.provider.grantedDate': 'Freigabe seit',
    'fida.provider.expiryDate': 'Läuft ab',
    'fida.provider.lastAccess': 'Letzter Zugriff',
    'fida.provider.dataScope': 'Datenumfang',
    'fida.provider.purpose': 'Zweck',
    'fida.provider.frequency': 'Zugriffshäufigkeit',
    'fida.provider.revoke': 'Zugriff widerrufen',
    'fida.provider.renew': 'Verlängern',
    'fida.provider.viewDetails': 'Details anzeigen',
    
    // Status Badges
    'fida.status.active': 'Aktiv',
    'fida.status.expired': 'Abgelaufen',
    'fida.status.revoked': 'Widerrufen',
    'fida.status.expiresSoon': 'Läuft bald ab',
    'fida.status.expiresIn': 'Läuft ab in',
    'fida.status.days': 'Tagen',
    
    // Revoke Dialog
    'fida.revoke.title': 'Zugriff widerrufen',
    'fida.revoke.advisor.message': 'Möchten Sie Ihrem Berater wirklich den Zugriff auf "{permission}" entziehen? Dies kann die Qualität der Beratung beeinträchtigen.',
    'fida.revoke.external.message': 'Möchten Sie den Datenzugriff für {provider} wirklich beenden? Diese Aktion wird den Dienst sofort deaktivieren.',
    'fida.revoke.confirm': 'Ja, widerrufen',
    'fida.revoke.cancel': 'Abbrechen',
    'fida.revoke.success': 'Berechtigung erfolgreich widerrufen',
    
    // Audit Log
    'fida.audit.title': 'Zugriffshistorie',
    'fida.audit.subtitle': 'Vollständige Übersicht aller Datenzugriffe und Änderungen',
    'fida.audit.filterAll': 'Alle',
    'fida.audit.filterAdvisor': 'Berater',
    'fida.audit.filterExternal': 'Externe',
    'fida.audit.export': 'Als PDF exportieren',
    'fida.audit.searchPlaceholder': 'Durchsuchen...',
    
    // Audit Table
    'fida.audit.col.timestamp': 'Datum & Zeit',
    'fida.audit.col.provider': 'Anbieter',
    'fida.audit.col.action': 'Aktion',
    'fida.audit.col.dataAccessed': 'Zugegriffene Daten',
    'fida.audit.col.purpose': 'Zweck',
    
    // Audit Actions
    'fida.audit.action.access': 'Zugriff',
    'fida.audit.action.granted': 'Gewährt',
    'fida.audit.action.revoked': 'Widerrufen',
    'fida.audit.action.modified': 'Geändert',
    
    // Settings
    'fida.settings.title': 'FIDA Einstellungen',
    'fida.settings.defaultExpiry': 'Standard-Ablaufzeit',
    'fida.settings.defaultExpiryDesc': 'Standard-Dauer für neue Berechtigungen',
    'fida.settings.notifications': 'Benachrichtigungen',
    'fida.settings.notifyExpiry': 'Bei ablaufenden Berechtigungen benachrichtigen',
    'fida.settings.notifyExpiryDesc': 'Erhalten Sie eine Benachrichtigung 30 Tage vor Ablauf',
    'fida.settings.notifyAccess': 'Bei jedem Datenzugriff benachrichtigen',
    'fida.settings.notifyAccessDesc': 'Erhalten Sie eine Benachrichtigung bei jedem externen Zugriff',
    'fida.settings.autoRenew': 'Automatische Verlängerung',
    'fida.settings.autoRenewDesc': 'Berechtigungen automatisch verlängern, wenn nicht widerrufen',
    
    // Tier Benefits
    'fida.tier.gold': 'GOLD Tier',
    'fida.tier.emerald': 'EMERALD Tier',
    'fida.tier.elite': 'ELITE Tier',
    'fida.tier.maxExpiry': 'Max. Ablaufzeit',
    'fida.tier.goldExpiry': '90 Tage',
    'fida.tier.emeraldExpiry': '1 Jahr',
    'fida.tier.eliteExpiry': '2 Jahre',
    
    // Categories
    'fida.category.tax': 'Steuerberatung',
    'fida.category.analytics': 'Analytics & Optimierung',
    'fida.category.realestate': 'Immobilien',
    'fida.category.crypto': 'Krypto & DeFi',
    'fida.category.esg': 'ESG & Nachhaltigkeit',
    'fida.category.accounting': 'Buchhaltung',
    
    // Empty States
    'fida.empty.noAuditLog': 'Keine Zugriffshistorie verfügbar',
    'fida.empty.noAuditLogDesc': 'Es wurden noch keine Datenzugriffe protokolliert',
    'fida.empty.noHistory': 'Keine Zugriffshistorie',
    'fida.empty.noHistoryDesc': 'Alle Berechtigungsänderungen werden hier protokolliert',

    // Access History
    'fida.history.title': 'Zugriffshistorie',
    'fida.history.subtitle': 'Vollständige Dokumentation aller Berechtigungsänderungen',
    'fida.history.export': 'Als PDF exportieren',
    'fida.history.searchPlaceholder': 'Suche nach Bereich, Berater oder Notiz...',
    'fida.history.col.timestamp': 'Datum & Zeit',
    'fida.history.col.area': 'Bereich',
    'fida.history.col.action': 'Aktion',
    'fida.history.col.initiator': 'Initiator',
    'fida.history.col.note': 'Notiz',
  },
  en: {
    // Common
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.close': 'Close',
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'common.search': 'Search',
    'common.export': 'Export',
    'common.settings': 'Settings',
    'common.logout': 'Logout',
    'common.back': 'Back',
    'common.next': 'Next',
    'common.previous': 'Previous',
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    
    // Bank Name
    'bank.name': 'EUROVIA PRIVATE BANK',
    'bank.advisorPortal': 'Advisor Portal',
    'bank.customerPortal': 'Customer Portal',
    'bank.customerDashboard': 'Customer Dashboard',
    
    // Login
    'login.title': 'Welcome back',
    'login.subtitle': 'Sign in to your account',
    'login.email': 'Email',
    'login.password': 'Password',
    'login.rememberMe': 'Remember me',
    'login.forgotPassword': 'Forgot password?',
    'login.signIn': 'Sign in',
    'login.advisorLogin': 'Advisor Login',
    'login.customerLogin': 'Customer Login',
    'login.switchToAdvisor': 'Switch to Advisor Login',
    'login.switchToCustomer': 'Switch to Customer Login',
    
    // Navigation
    'nav.overview': 'Overview',
    'nav.banking': 'Banking',
    'nav.investments': 'Investments',
    'nav.trading': 'Trading',
    'nav.savings': 'Savings',
    'nav.crypto': 'Crypto',
    'nav.houses': 'Real Estate',
    'nav.bonitat': 'Credit Score',
    'nav.family': 'Family',
    'nav.philanthropy': 'Philanthropy',
    'nav.documents': 'Documents',
    'nav.subscription': 'Membership',
    'nav.datasharing': 'Data Access',
    
    // Navigation Descriptions
    'nav.overview.desc': 'Dashboard & Summary',
    'nav.banking.desc': 'Accounts & Transactions',
    'nav.investments.desc': 'Portfolio & Securities',
    'nav.trading.desc': 'Trading & Orders',
    'nav.savings.desc': 'Savings Plans',
    'nav.crypto.desc': 'Digital Assets',
    'nav.houses.desc': 'Properties & Mortgages',
    'nav.bonitat.desc': 'Credit Worthiness',
    'nav.family.desc': 'Family Office Services',
    'nav.philanthropy.desc': 'Impact & Foundations',
    'nav.documents.desc': 'Reports & Documents',
    'nav.subscription.desc': 'Membership',
    'nav.datasharing.desc': 'FIDA Permissions',
    
    // Customer Header
    'header.backToCustomers': 'Back to Customer List',
    'header.openProfile': 'Open Profile',
    'header.totalAssets': 'Total Assets',
    'header.creditScore': 'Credit Score',
    
    // Customer Profile
    'profile.title': 'Customer Profile',
    'profile.customerNumber': 'Customer Number',
    'profile.tabs.overview': 'Overview',
    'profile.tabs.assets': 'Assets',
    'profile.tabs.performance': 'Performance',
    'profile.tabs.documents': 'Documents',
    
    // Profile Contact
    'profile.contact': 'Contact',
    'profile.email': 'Email',
    'profile.phone': 'Phone',
    'profile.address': 'Address',
    'profile.memberSince': 'Member since',
    
    // Profile Assets
    'profile.totalAssets': 'Total Assets',
    'profile.portfolioValue': 'Portfolio Value',
    'profile.monthlyReturn': 'Monthly Return',
    'profile.yearlyReturn': 'Yearly Return',
    'profile.assetDistribution': 'Asset Distribution',
    'profile.bankAccounts': 'Bank Accounts',
    'profile.investments': 'Investments',
    'profile.realEstate': 'Real Estate',
    'profile.crypto': 'Crypto',
    'profile.other': 'Other',
    
    // Settings
    'settings.title': 'Settings',
    'settings.language': 'Language',
    'settings.languageDesc': 'Select your preferred language',
    'settings.german': 'German',
    'settings.english': 'English',
    'settings.appearance': 'Appearance',
    'settings.notifications': 'Notifications',
    
    // Dashboard
    'dashboard.welcome': 'Welcome',
    'dashboard.totalBalance': 'Total Balance',
    'dashboard.monthlyChange': 'Monthly Change',
    'dashboard.accounts': 'Accounts',
    'dashboard.recentTransactions': 'Recent Transactions',
    'dashboard.quickActions': 'Quick Actions',
    
    // Advisor
    'advisor.customers': 'Customers',
    'advisor.searchCustomers': 'Search customers...',
    'advisor.totalCustomers': 'Total Customers',
    'advisor.totalAUM': 'Assets Under Management',
    'advisor.avgCreditScore': 'Avg. Credit Score',
    'advisor.filterByTier': 'Filter by Tier',
    'advisor.allTiers': 'All Tiers',
    
    // Misc
    'misc.secureEncrypted': '🔒 Secure & Encrypted',
    'misc.copyright': '© 2024 EUROVIA PRIVATE BANK. All rights reserved.',
    'misc.privacy': 'Privacy',
    'misc.terms': 'Terms',
    'misc.imprint': 'Imprint',
    'misc.contact': 'Contact',
    'misc.notifications': 'Notifications',
    'misc.messages': 'Messages',
    
    // FIDA Data Sharing
    'fida.title': 'Data Access & Permissions',
    'fida.subtitle': 'Manage who has access to your financial data',
    'fida.tabs.permissions': 'Permissions',
    'fida.tabs.auditLog': 'Access History',
    'fida.tabs.settings': 'Settings',
    
    // Advisor Permissions
    'fida.advisor.title': 'Advisor Permissions',
    'fida.advisor.subtitle': 'Control which data your financial advisor can view',
    'fida.advisor.allEnabled': 'All enabled',
    'fida.advisor.someRestricted': 'Some restricted',
    'fida.advisor.warningTitle': 'Warning: Advisory Quality',
    'fida.advisor.warningMessage': 'Disabling important permissions can impact the quality of advice. Your advisor needs access to relevant data for optimal recommendations.',
    
    // Permission Keys
    'fida.perm.accounts': 'Account Balances & Transactions',
    'fida.perm.accounts.desc': 'Your advisor can view current account balances and transaction history',
    'fida.perm.portfolio': 'Portfolio Details',
    'fida.perm.portfolio.desc': 'Access to security positions, performance, and asset allocation',
    'fida.perm.realestate': 'Real Estate Data',
    'fida.perm.realestate.desc': 'Insight into property ownership, valuations, and rental income',
    'fida.perm.crypto': 'Crypto Holdings',
    'fida.perm.crypto.desc': 'Overview of cryptocurrencies and DeFi positions',
    'fida.perm.creditworthiness': 'Credit Score & Loans',
    'fida.perm.creditworthiness.desc': 'Access to credit limits, scores, and open obligations',
    'fida.perm.family': 'Family Structures',
    'fida.perm.family.desc': 'Insight into Family Office structures and asset transfers',
    'fida.perm.philanthropy': 'Philanthropic Activities',
    'fida.perm.philanthropy.desc': 'Access to donations and charitable engagements',
    'fida.perm.documents': 'Documents & Contracts',
    'fida.perm.documents.desc': 'Permission to download PDFs (lease agreements, account statements, etc.)',
    'fida.perm.contact': 'Contact Information',
    'fida.perm.contact.desc': 'Access to extended contact information and communication history',
    
    // External Providers
    'fida.external.title': 'External Third-Party Providers',
    'fida.external.subtitle': 'Manage permissions for external financial service providers (FISPs)',
    'fida.external.active': 'Active Permissions',
    'fida.external.expired': 'Expired',
    'fida.external.revoked': 'Revoked',
    'fida.external.addNew': 'Add New Provider',
    'fida.external.noProviders': 'No external providers connected',
    'fida.external.noProvidersDesc': 'You have not authorized any external financial service providers yet',
    
    // Provider Card
    'fida.provider.status': 'Status',
    'fida.provider.grantedDate': 'Granted since',
    'fida.provider.expiryDate': 'Expires on',
    'fida.provider.lastAccess': 'Last Access',
    'fida.provider.dataScope': 'Data Scope',
    'fida.provider.purpose': 'Purpose',
    'fida.provider.frequency': 'Access Frequency',
    'fida.provider.revoke': 'Revoke Access',
    'fida.provider.renew': 'Renew',
    'fida.provider.viewDetails': 'View Details',
    
    // Status Badges
    'fida.status.active': 'Active',
    'fida.status.expired': 'Expired',
    'fida.status.revoked': 'Revoked',
    'fida.status.expiresSoon': 'Expires Soon',
    'fida.status.expiresIn': 'Expires in',
    'fida.status.days': 'days',
    
    // Revoke Dialog
    'fida.revoke.title': 'Revoke Access',
    'fida.revoke.advisor.message': 'Do you really want to revoke your advisor\'s access to "{permission}"? This can impact the quality of advice.',
    'fida.revoke.external.message': 'Do you really want to end data access for {provider}? This action will deactivate the service immediately.',
    'fida.revoke.confirm': 'Yes, revoke',
    'fida.revoke.cancel': 'Cancel',
    'fida.revoke.success': 'Permission successfully revoked',
    
    // Audit Log
    'fida.audit.title': 'Access History',
    'fida.audit.subtitle': 'Complete overview of all data accesses and changes',
    'fida.audit.filterAll': 'All',
    'fida.audit.filterAdvisor': 'Advisor',
    'fida.audit.filterExternal': 'External',
    'fida.audit.export': 'Export as PDF',
    'fida.audit.searchPlaceholder': 'Search...',
    
    // Audit Table
    'fida.audit.col.timestamp': 'Date & Time',
    'fida.audit.col.provider': 'Provider',
    'fida.audit.col.action': 'Action',
    'fida.audit.col.dataAccessed': 'Data Accessed',
    'fida.audit.col.purpose': 'Purpose',
    
    // Audit Actions
    'fida.audit.action.access': 'Access',
    'fida.audit.action.granted': 'Granted',
    'fida.audit.action.revoked': 'Revoked',
    'fida.audit.action.modified': 'Modified',
    
    // Settings
    'fida.settings.title': 'FIDA Settings',
    'fida.settings.defaultExpiry': 'Default Expiry',
    'fida.settings.defaultExpiryDesc': 'Default duration for new permissions',
    'fida.settings.notifications': 'Notifications',
    'fida.settings.notifyExpiry': 'Notify on expiring permissions',
    'fida.settings.notifyExpiryDesc': 'Receive a notification 30 days before expiry',
    'fida.settings.notifyAccess': 'Notify on each data access',
    'fida.settings.notifyAccessDesc': 'Receive a notification on each external access',
    'fida.settings.autoRenew': 'Auto Renew',
    'fida.settings.autoRenewDesc': 'Automatically renew permissions if not revoked',
    
    // Tier Benefits
    'fida.tier.gold': 'GOLD Tier',
    'fida.tier.emerald': 'EMERALD Tier',
    'fida.tier.elite': 'ELITE Tier',
    'fida.tier.maxExpiry': 'Max Expiry',
    'fida.tier.goldExpiry': '90 days',
    'fida.tier.emeraldExpiry': '1 year',
    'fida.tier.eliteExpiry': '2 years',
    
    // Categories
    'fida.category.tax': 'Tax Advisory',
    'fida.category.analytics': 'Analytics & Optimization',
    'fida.category.realestate': 'Real Estate',
    'fida.category.crypto': 'Crypto & DeFi',
    'fida.category.esg': 'ESG & Sustainability',
    'fida.category.accounting': 'Accounting',
    
    // Empty States
    'fida.empty.noAuditLog': 'No access history available',
    'fida.empty.noAuditLogDesc': 'No data accesses have been logged yet',
    'fida.empty.noHistory': 'No access history',
    'fida.empty.noHistoryDesc': 'All permission changes will be logged here',

    // Access History
    'fida.history.title': 'Access History',
    'fida.history.subtitle': 'Complete documentation of all permission changes',
    'fida.history.export': 'Export as PDF',
    'fida.history.searchPlaceholder': 'Search by area, advisor, or note...',
    'fida.history.col.timestamp': 'Date & Time',
    'fida.history.col.area': 'Area',
    'fida.history.col.action': 'Action',
    'fida.history.col.initiator': 'Initiator',
    'fida.history.col.note': 'Note',
  },
};