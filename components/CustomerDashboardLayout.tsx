import React, { useState } from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { 
  Star, 
  Shield, 
  Crown, 
  Users, 
  LogOut, 
  User, 
  Bell, 
  MessageSquare, 
  Settings, 
  Menu, 
  X, 
  Globe, 
  Check,
  AlertOctagon,
  ShieldOff
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { CustomerSidebar } from './CustomerSidebar';
import { CustomerPortalDashboard } from './dashboards/CustomerPortalDashboard';
import { BankingDashboard } from './dashboards/BankingDashboard';
import { InsuranceDashboard } from './dashboards/InsuranceDashboard';
import { RealEstateDashboard } from './dashboards/RealEstateDashboard';
import { CryptoDashboard } from './dashboards/CryptoDashboard';
import { BonitätDashboard } from './dashboards/BonitätDashboard';
import { SavingsDashboard } from './dashboards/SavingsDashboard';
import { InvestmentsDashboard } from './dashboards/InvestmentsDashboard';
import { TradingDashboard } from './dashboards/TradingDashboard';
import { DocumentsDashboard } from './dashboards/DocumentsDashboard';
import { FamilyDashboard } from './dashboards/FamilyDashboard';
import { PhilanthropyDashboard } from './dashboards/PhilanthropyDashboard';
import { DataSharingDashboard } from './dashboards/DataSharingDashboard';
import { AppointmentDashboard } from './dashboards/AppointmentDashboard';
import { AccessHistoryDashboard } from './dashboards/AccessHistoryDashboard';
import { MembershipDashboard } from './dashboards/MembershipDashboard';
import { PermissionRequestNotifications } from './PermissionRequestNotifications';
import { FamilyPermissionRequestNotifications } from './FamilyPermissionRequestNotifications';
import { getPendingRequestsForCustomer, type PermissionRequest } from '../data/permissionRequests';
import type { CustomerUser, Customer } from '../App';
import { getAdvisorNameByCustomerId, getAdvisorIdByCustomerId } from '../utils/advisorMapping';
import { emergencyLockAdvisor } from '../utils/emergencyLock';
import { toast } from 'sonner';
import { isChildInFamily, getParentId } from '../utils/familyPermissionUtils';
import { createFamilyPermissionRequest, addFamilyPermissionRequest } from '../data/familyPermissionRequests';
import { familyRelations } from '../data/mockData';

// Generate notifications based on advisor name
const getNotifications = (advisorName: string) => [
  { id: 1, type: 'info', title: 'Portfolio Review verfügbar', message: 'Ihr monatlicher Performance-Report steht bereit', date: '2024-11-18', read: false },
  { id: 2, type: 'alert', title: 'Termin-Erinnerung', message: `Meeting mit ${advisorName} morgen um 14:00 Uhr`, date: '2024-11-17', read: false },
  { id: 3, type: 'success', title: 'Transaktion abgeschlossen', message: 'Ihre Order über 50 Apple-Aktien wurde ausgeführt', date: '2024-11-15', read: true },
  { id: 4, type: 'info', title: 'Neuer Research-Report', message: 'Marktanalyse Q4 2024 verfügbar', date: '2024-11-14', read: true }
];

// Generate messages based on advisor name
const getMessages = (advisorName: string) => [
  { id: 1, from: advisorName, subject: 'Portfolio-Anpassungen für Q1 2025', preview: 'Guten Tag, ich würde gerne mit Ihnen die strategische Ausrichtung...', date: '2024-11-18', unread: true },
  { id: 2, from: 'Lisa Meier (Support)', subject: 'Re: Frage zu Ihrer Rechnung', preview: 'Vielen Dank für Ihre Anfrage. Die Gebühren setzen sich wie folgt zusammen...', date: '2024-11-16', unread: false },
  { id: 3, from: 'Investment Team', subject: 'Neue Investmentmöglichkeit: Tech Fund', preview: 'Wir möchten Sie auf eine neue Anlagemöglichkeit aufmerksam machen...', date: '2024-11-14', unread: false }
];

interface CustomerDashboardLayoutProps {
  customer: CustomerUser;
  onLogout: () => void;
}

export function CustomerDashboardLayout({ customer, onLogout }: CustomerDashboardLayoutProps) {
  const [activeSection, setActiveSection] = useState('overview');
  const [portalTab, setPortalTab] = useState<string | undefined>(undefined);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [sidebarHovered, setSidebarHovered] = useState(false); // NEW: Track sidebar hover state
  const [pendingRequests, setPendingRequests] = useState<PermissionRequest[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<PermissionRequest | null>(null);
  const [showEmergencyLockDialog, setShowEmergencyLockDialog] = useState(false);
  const [isEmergencyLocked, setIsEmergencyLocked] = useState(false);
  const [emergencyLockReason, setEmergencyLockReason] = useState('');
  const [showFamilyPermDialog, setShowFamilyPermDialog] = useState(false);
  const [familyPermRequest, setFamilyPermRequest] = useState<{ sectionId: string; permissionKey: string; permissionName: string } | null>(null);
  const [familyRequestReason, setFamilyRequestReason] = useState('');
  const { language, t } = useLanguage(); // Fixed: Added 't' from useLanguage

  const advisorName = getAdvisorNameByCustomerId(customer.id);
  const advisorId = getAdvisorIdByCustomerId(customer.id);
  const notifications = getNotifications(advisorName);
  const messages = getMessages(advisorName);

  // Handle section change with membership cancellation check
  const handleSectionChange = (section: string) => {
    console.log('handleSectionChange called with:', section); // DEBUG
    
    // Check if membership is cancelled
    const cancelStorageKey = `membership_cancelled_${customer.id}`;
    const stored = localStorage.getItem(cancelStorageKey);
    if (stored) {
      const data = JSON.parse(stored);
      if (data.cancelled === true && section !== 'history' && section !== 'documents' && section !== 'membership') {
        toast.error('Datenzugriff gesperrt. Die Mitgliedschaft wurde gekündigt. Nur Historie, Dokumente und Membership sind verfügbar.');
        return;
      }
    }

    // Section is accessible
    setActiveSection(section);
    console.log('activeSection set to:', section); // DEBUG
  };

  // Update notification count
  React.useEffect(() => {
    const updateNotificationCount = () => {
      const pending = getPendingRequestsForCustomer(customer.id);
      setPendingRequests(pending);
    };

    updateNotificationCount();

    // Listen for permission request changes
    const handleRequestChange = () => {
      updateNotificationCount();
    };

    window.addEventListener('permissionRequestsChanged', handleRequestChange);
    return () => {
      window.removeEventListener('permissionRequestsChanged', handleRequestChange);
    };
  }, [customer.id]);

  // Check emergency lock status
  React.useEffect(() => {
    const checkEmergencyLockStatus = () => {
      try {
        const stored = localStorage.getItem(`advisorPerms_${customer.id}`);
        if (stored) {
          const perms = JSON.parse(stored);
          // Emergency lock is active if all permissions are disabled
          const allDisabled = perms.length > 0 && perms.every((p: any) => !p.enabled);
          setIsEmergencyLocked(allDisabled);
        } else {
          setIsEmergencyLocked(false);
        }
      } catch (error) {
        console.error('Failed to check emergency lock status', error);
      }
    };

    checkEmergencyLockStatus();

    // Listen for permission changes to update lock status
    const handlePermissionChange = () => {
      checkEmergencyLockStatus();
    };

    window.addEventListener('advisorPermsChanged', handlePermissionChange);
    return () => {
      window.removeEventListener('advisorPermsChanged', handlePermissionChange);
    };
  }, [customer.id]);

  const handleSelectRequest = (request: PermissionRequest) => {
    setSelectedRequest(request);
  };

  // Reset portal tab when section changes away from overview
  React.useEffect(() => {
    if (activeSection !== 'overview') {
      setPortalTab(undefined);
    }
  }, [activeSection]);

  const getTierIcon = () => {
    switch (customer.membershipTier) {
      case 'elite': return Crown;
      case 'emerald': return Shield;
      case 'gold': return Star;
      default: return Users;
    }
  };

  const getTierColor = () => {
    switch (customer.membershipTier) {
      case 'elite': return '#1F2937';
      case 'emerald': return '#047857';
      case 'gold': return '#D4AF37';
      default: return '#6B7280';
    }
  };

  const getTierBadgeClass = () => {
    switch (customer.membershipTier) {
      case 'elite': return 'bg-[#1F2937] border border-[#D4AF37]';
      case 'emerald': return 'bg-[#047857]';
      case 'gold': return 'bg-[#D4AF37]';
      default: return 'bg-gray-600';
    }
  };

  const TierIcon = getTierIcon();

  // Convert CustomerUser to Customer for dashboard compatibility
  const customerData: Customer = {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    accountNumber: customer.accountNumber,
    advisorId: advisorId,
    status: customer.status,
    totalBalance: customer.totalBalance,
    creditScore: customer.creditScore,
    joinDate: customer.joinDate
  };

  const renderDashboard = () => {
    switch (activeSection) {
      case 'overview':
        return <CustomerPortalDashboard customer={customerData} onRequestSelect={handleSelectRequest} defaultTab={portalTab} onNavigate={setActiveSection} />;
      case 'banking':
        return <BankingDashboard customer={customerData} />;
      case 'insurance':
        return <InsuranceDashboard customer={customerData} />;
      case 'houses':
        return <RealEstateDashboard customer={customerData} />;
      case 'crypto':
        return <CryptoDashboard customer={customerData} />;
      case 'bonitat':
        return <BonitätDashboard customer={customerData} />;
      case 'savings':
        return <SavingsDashboard customer={customerData} />;
      case 'investments':
        return <InvestmentsDashboard customer={customerData} onNavigateToTrading={() => setActiveSection('trading')} />;
      case 'trading':
        return <TradingDashboard customer={customerData} />;
      case 'family':
        return <FamilyDashboard customer={customerData} />;
      case 'philanthropy':
        return <PhilanthropyDashboard customer={customerData} />;
      case 'documents':
        return <DocumentsDashboard customer={customerData} />;
      case 'datasharing':
        return <DataSharingDashboard customerId={customer.id} customerTier={customer.membershipTier.toUpperCase()} />;
      case 'appointments':
        return <AppointmentDashboard customerId={customer.id} customerName={customer.name} viewMode="customer" />;
      case 'profile':
        return <CustomerPortalDashboard customer={customerData} onRequestSelect={handleSelectRequest} defaultTab="overview" onNavigate={setActiveSection} />;
      case 'data-sharing':
        return <DataSharingDashboard customerId={customer.id} customerTier={customer.membershipTier.toUpperCase()} />;
      case 'history':
        return <AccessHistoryDashboard customerId={customer.id} customerName={customer.name} isAdvisorView={false} />;
      case 'membership':
        return <MembershipDashboard 
          customerId={customer.id}
          customerName={customer.name}
          membershipTier={customer.membershipTier}
          joinDate={customer.joinDate}
          viewMode="customer"
        />;
      default:
        return <CustomerPortalDashboard customer={customerData} onNavigate={setActiveSection} />;
    }
  };

  // Calculate counts (same logic as CustomerPortalDashboard)
  const unreadNotifications = notifications.filter(n => !n.read).length + pendingRequests.length;
  const unreadMessages = messages.filter(m => m.unread).length;

  // Handle emergency lock
  const handleEmergencyLock = () => {
    try {
      emergencyLockAdvisor(
        customer.id,
        customer.name,
        customerData.advisorId,
        advisorName,
        emergencyLockReason
      );
      
      toast.success('Notfall-Sperre aktiviert', {
        description: `Alle Berechtigungen von ${advisorName} wurden sofort entzogen.`
      });
      
      setShowEmergencyLockDialog(false);
      setIsEmergencyLocked(true);
    } catch (error) {
      console.error('Emergency lock failed:', error);
      toast.error('Fehler', {
        description: 'Die Notfall-Sperre konnte nicht aktiviert werden. Bitte kontaktieren Sie den Support.'
      });
    }
  };

  // Handle family permission request from sidebar
  const handleFamilyPermissionRequest = (sectionId: string, permissionKey: string, permissionName: string) => {
    console.log('handleFamilyPermissionRequest called:', { sectionId, permissionKey, permissionName });
    setFamilyPermRequest({ sectionId, permissionKey, permissionName });
    setShowFamilyPermDialog(true);
  };

  // Submit family permission request
  const submitFamilyPermissionRequest = () => {
    if (!familyPermRequest || !familyRequestReason.trim()) {
      toast.error('Bitte geben Sie einen Grund für die Anfrage an');
      return;
    }

    const parentId = getParentId(customer.id);
    if (!parentId) {
      toast.error('Fehler: Kein Eltern-Konto gefunden');
      return;
    }

    const parentRelation = familyRelations.find(rel => rel.childId === customer.id);
    if (!parentRelation) {
      toast.error('Fehler: Familie nicht gefunden');
      return;
    }

    const request = createFamilyPermissionRequest(
      customer.id,
      customer.name,
      parentId,
      parentRelation.parentName,
      familyPermRequest.permissionKey,
      familyPermRequest.permissionName,
      familyRequestReason
    );

    addFamilyPermissionRequest(request);
    
    toast.success('Anfrage gesendet', {
      description: `Ihre Anfrage wurde an ${parentRelation.parentName} gesendet.`
    });

    setShowFamilyPermDialog(false);
    setFamilyPermRequest(null);
    setFamilyRequestReason('');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header über die gesamte Breite */}
      <header className="bg-[#1A4D4D] border-b border-[#D4AF37]/30 sticky top-0 z-30 flex">
        {/* Left section - Bank Name (fixed width matching sidebar) */}
        <div className="w-80 px-8 py-6 border-r border-[#D4AF37]/30">
          <h1 className="text-[#D4AF37] text-lg font-semibold">EUROVIA PRIVATE BANK</h1>
          <p className="text-xs text-gray-300">Kundenportal</p>
        </div>

        {/* Right section - User info and controls */}
        <div className="flex-1 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-full w-full">
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6 w-full">
              {/* Membership Badge */}
              <div className="flex items-center gap-3 px-4 py-2 bg-[#0C2D2D]/40 rounded-lg">
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white"
                  style={{ backgroundColor: getTierColor() }}
                >
                  <TierIcon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Membership</p>
                  <Badge className={`${getTierBadgeClass()} text-white text-xs`}>
                    {customer.membershipTier.toUpperCase()}
                  </Badge>
                </div>
              </div>

              {/* Notifications */}
              <Button 
                variant="ghost" 
                size="sm" 
                className="relative text-gray-300 hover:text-white hover:bg-[#0C2D2D]/40" 
                onClick={() => {
                  setActiveSection('overview');
                  setPortalTab('notifications');
                  setShowNotifications(false);
                }}
              >
                <Bell className="h-5 w-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadNotifications}
                  </span>
                )}
              </Button>

              {/* Messages */}
              <Button 
                variant="ghost" 
                size="sm" 
                className="relative text-gray-300 hover:text-white hover:bg-[#0C2D2D]/40"
                onClick={() => {
                  setActiveSection('overview');
                  setPortalTab('messages');
                }}
              >
                <MessageSquare className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadMessages}
                </span>
              </Button>

              {/* Emergency Lock Button */}
              <Button 
                variant="ghost" 
                size="sm" 
                className={`relative ${
                  isEmergencyLocked
                    ? 'bg-red-600 text-white hover:bg-red-700 animate-pulse'
                    : 'text-red-400 hover:text-red-300 hover:bg-red-900/30'
                }`}
                onClick={() => setShowEmergencyLockDialog(true)}
                title={isEmergencyLocked 
                  ? "Notfall-Sperre ist AKTIV - Klicken für Details" 
                  : "Notfall-Sperre: Alle Berater-Berechtigungen sofort entziehen"
                }
              >
                <ShieldOff className="h-5 w-5" />
                {isEmergencyLocked && (
                  <span className="absolute -top-1 -right-1 bg-white text-red-600 text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    !
                  </span>
                )}
              </Button>

              {/* User Menu */}
              <div className="flex items-center gap-3 pl-4 border-l border-[#D4AF37]/30 ml-auto">
                <div className="text-right">
                  <p className="text-sm font-medium text-white">{customer.name}</p>
                  <p className="text-xs text-gray-300">
                    {customer.accountType === 'dependent' 
                      ? `${customer.age} Jahre` 
                      : customer.email
                    }
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#B8941F] flex items-center justify-center text-[#0C2D2D] font-medium">
                  {customer.name.split(' ').map(n => n[0]).join('')}
                </div>
              </div>

              <Button variant="ghost" size="sm" onClick={onLogout} className="text-gray-300 hover:text-white hover:bg-[#0C2D2D]/40">
                <LogOut className="h-5 w-5" />
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 text-gray-300 hover:text-white"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            >
              {sidebarCollapsed ? (
                <Menu className="h-6 w-6" />
              ) : (
                <X className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {sidebarCollapsed && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <div className="px-4 py-4 space-y-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#B8941F] flex items-center justify-center text-white">
                  {customer.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <p className="font-medium">{customer.name}</p>
                  <p className="text-xs text-gray-600">{customer.email}</p>
                  <Badge className={`${getTierBadgeClass()} text-white text-xs mt-1`}>
                    {customer.membershipTier.toUpperCase()}
                  </Badge>
                </div>
              </div>

              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <Bell className="h-4 w-4 mr-2" />
                  {t('misc.notifications')} ({unreadNotifications})
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  {t('misc.messages')} ({unreadMessages})
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={onLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  {t('common.logout')}
                </Button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Sidebar und Main Content darunter */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar */}
        <CustomerSidebar 
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
          membershipTier={customer.membershipTier}
          customerId={customer.id}
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          onHoverChange={(isHovered) => setSidebarHovered(isHovered)}
          onRequestFamilyPermission={handleFamilyPermissionRequest}
        />

        {/* Main Content Area - dynamically adjust padding based on sidebar state */}
        <div 
          className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 ${
            sidebarHovered ? 'lg:pl-80' : 'lg:pl-20'
          } pl-20`}
        >
          {/* Main Dashboard Area */}
          <main className="flex-1 overflow-y-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {customer.accountType === 'dependent' && (
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Users className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-blue-900">Jugendkonto</p>
                      <p className="text-sm text-blue-800">
                        Dieses Konto wird von {customer.primaryAccountHolder} verwaltet. 
                        Einige Funktionen sind aufgrund deines Alters ({customer.age} Jahre) eingeschränkt.
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              {renderDashboard()}
            </div>
          </main>

          {/* Footer - now inside the scrollable content area */}
          <footer className="bg-white border-t border-gray-200 flex-shrink-0">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <p className="text-sm text-gray-600">
                  © 2024 EUROVIA PRIVATE BANK. Alle Rechte vorbehalten.
                </p>
                <div className="flex gap-6 text-sm text-gray-600">
                  <a href="#" className="hover:text-gray-900">Datenschutz</a>
                  <a href="#" className="hover:text-gray-900">AGB</a>
                  <a href="#" className="hover:text-gray-900">Impressum</a>
                  <a href="#" className="hover:text-gray-900">Kontakt</a>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Permission Request Notifications */}
      <PermissionRequestNotifications customerId={customer.id} onRequestSelect={handleSelectRequest} />

      {/* Family Permission Request Notifications */}
      <FamilyPermissionRequestNotifications customerId={customer.id} onRequestSelect={handleSelectRequest} />

      {/* Emergency Lock Confirmation Dialog */}
      <Dialog open={showEmergencyLockDialog} onOpenChange={setShowEmergencyLockDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <ShieldOff className="h-6 w-6" />
              Notfall-Sperre aktivieren?
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-3 pt-2">
                <p className="text-base font-medium text-gray-900">
                  Sie sind dabei, eine Notfall-Sperre für Ihren Berater {advisorName} zu aktivieren.
                </p>
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-800">
                    <strong>Folgende Aktionen werden sofort ausgeführt:</strong>
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-red-800 list-disc list-inside">
                    <li>Alle Berechtigungen werden entzogen</li>
                    <li>Ihr Berater erhält eine Benachrichtigung</li>
                    <li>Der Zugriff auf Ihre Daten wird gesperrt</li>
                  </ul>
                </div>
                <p className="text-sm text-gray-600">
                  Nutzen Sie diese Funktion nur in Notfällen. Sie können die Berechtigungen später in den Einstellungen wieder erteilen.
                </p>
                <Textarea
                  placeholder="Grund für die Notfall-Sperre (optional)"
                  value={emergencyLockReason}
                  onChange={(e) => setEmergencyLockReason(e.target.value)}
                  className="mt-4"
                />
              </div>
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-4">
            <Button variant="outline" onClick={() => setShowEmergencyLockDialog(false)}>
              Abbrechen
            </Button>
            <Button 
              onClick={handleEmergencyLock}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <ShieldOff className="h-4 w-4 mr-2" />
              Notfall-Sperre aktivieren
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Family Permission Request Dialog */}
      <Dialog open={showFamilyPermDialog} onOpenChange={setShowFamilyPermDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-blue-600">
              <Users className="h-6 w-6" />
              Berechtigungsanfrage an Eltern
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-3 pt-2">
                <p className="text-base font-medium text-gray-900">
                  Sie sind dabei, eine Berechtigungsanfrage an Ihre Eltern zu senden.
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-800">
                    <strong>Folgende Berechtigung wird angefordert:</strong>
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-blue-800 list-disc list-inside">
                    <li>{familyPermRequest?.permissionName}</li>
                  </ul>
                </div>
                <p className="text-sm text-gray-600">
                  Geben Sie einen Grund für Ihre Anfrage an, um Ihre Eltern besser zu informieren.
                </p>
                <Textarea
                  placeholder="Grund für die Berechtigungsanfrage"
                  value={familyRequestReason}
                  onChange={(e) => setFamilyRequestReason(e.target.value)}
                  className="mt-4"
                />
              </div>
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-4">
            <Button variant="outline" onClick={() => setShowFamilyPermDialog(false)}>
              Abbrechen
            </Button>
            <Button 
              onClick={submitFamilyPermissionRequest}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Users className="h-4 w-4 mr-2" />
              Anfrage senden
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}