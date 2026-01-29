import React, { useState, useEffect } from 'react';
import { LanguageProvider } from './contexts/LanguageContext';
import { Login } from './components/Login';
import { CustomerDashboardLayout } from './components/CustomerDashboardLayout';
import { CustomerList } from './components/CustomerList';
import { AdvisorPerformance } from './components/AdvisorPerformance';
import { BankingSidebar } from './components/BankingSidebar';
import { BankingDashboard } from './components/dashboards/BankingDashboard';
import { InsuranceDashboard } from './components/dashboards/InsuranceDashboard';
import { RealEstateDashboard } from './components/dashboards/RealEstateDashboard';
import { CryptoDashboard } from './components/dashboards/CryptoDashboard';
import { BonitätDashboard } from './components/dashboards/BonitätDashboard';
import { SavingsDashboard } from './components/dashboards/SavingsDashboard';
import { InvestmentsDashboard } from './components/dashboards/InvestmentsDashboard';
import { TradingDashboard } from './components/dashboards/TradingDashboard';
import { FamilyPhilanthropyDashboard } from './components/dashboards/FamilyPhilanthropyDashboard';
import { FamilyDashboard } from './components/dashboards/FamilyDashboard';
import { DocumentsDashboard } from './components/dashboards/DocumentsDashboard';
import { SubscriptionDashboard } from './components/dashboards/SubscriptionDashboard';
import { AdvisorDataAccessDashboard } from './components/dashboards/AdvisorDataAccessDashboard';
import { MembershipDashboard } from './components/dashboards/MembershipDashboard';
import { PermissionWarningBanner } from './components/PermissionWarningBanner';
import { PermissionGate } from './components/PermissionGate';
import { CustomerHeader } from './components/CustomerHeader';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './components/ui/dialog';
import { Alert, AlertDescription, AlertTitle } from './components/ui/alert';
import { Button } from './components/ui/button';
import { Textarea } from './components/ui/textarea';
import { AlertCircle, Lock, Send } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { mockCustomers, type AdvisorPermission } from './data/mockData';
import { isRestrictedSection, hasNavigationPermission, getPermissionKeyFromNav, PERMISSION_NAV_MAPPING } from './utils/permissionMapping';
import { createPermissionRequest, addPermissionRequest } from './data/permissionRequests';
import { initializeCustomerAssets } from './data/customerAssets';
import { isChildInFamily, getParentId, checkFamilyAccess } from './utils/familyPermissionUtils';
import { createFamilyPermissionRequest, addFamilyPermissionRequest } from './data/familyPermissionRequests';

export interface Advisor {
  id: string;
  name: string;
  email: string;
  department: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  accountNumber: string;
  advisorId: string;
  status: 'active' | 'inactive';
  avatar?: string;
  totalBalance: number;
  creditScore: number;
  joinDate: string;
  tier: 'GOLD' | 'EMERALD' | 'ELITE';
  address?: string;
  accountType?: 'primary' | 'dependent';
  age?: number;
  primaryAccountHolder?: string;
  riskProfile?: {
    overall: 'low' | 'medium' | 'high';
    market: number;
    credit: number;
    liquidity: number;
    concentration: number;
  };
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  accountNumber: string;
  tier: 'GOLD' | 'EMERALD' | 'ELITE';
  membershipTier: string;
  joinDate: string;
  phone: string;
  accountType?: 'primary' | 'dependent';
  age?: number;
  primaryAccountHolder?: string;
  status: 'active' | 'inactive';
  totalBalance: number;
  creditScore: number;
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authenticatedUserType, setAuthenticatedUserType] = useState<'advisor' | 'customer' | null>(null);
  const [authenticatedUserId, setAuthenticatedUserId] = useState<string>('');
  const [authenticatedUserName, setAuthenticatedUserName] = useState<string>('');
  
  const [loginMode, setLoginMode] = useState<'advisor' | 'customer'>('advisor');
  const [currentAdvisor, setCurrentAdvisor] = useState<Advisor | null>(null);
  const [currentCustomer, setCurrentCustomer] = useState<CustomerUser | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [activeSection, setActiveSection] = useState('banking');
  const [showPerformance, setShowPerformance] = useState(false);
  const [permissions, setPermissions] = useState<AdvisorPermission[]>([]);
  const [permissionDialog, setPermissionDialog] = useState<{
    open: boolean;
    section?: string;
    permissionKey?: string;
    permissionName?: string;
  }>({ open: false });
  const [requestReason, setRequestReason] = useState('');

  // One-time migration: Clear potentially corrupted localStorage data
  useEffect(() => {
    const migrationKey = 'advisorPerms_migrated_v1';
    const hasMigrated = localStorage.getItem(migrationKey);
    
    if (!hasMigrated) {
      console.log('Running permission migration...');
      // Clear all advisor permission data to force re-initialization from mock data
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('advisorPerms_') && key !== migrationKey) {
          localStorage.removeItem(key);
          console.log('Cleared:', key);
        }
      });
      localStorage.setItem(migrationKey, 'true');
      console.log('Migration complete');
    }
  }, []);

  // Handle 2FA Login
  const handle2FALogin = (userType: 'advisor' | 'customer', userId: string, userName: string) => {
    setIsAuthenticated(true);
    setAuthenticatedUserType(userType);
    setAuthenticatedUserId(userId);
    setAuthenticatedUserName(userName);
    setLoginMode(userType);

    // Create user objects based on type
    if (userType === 'advisor') {
      const advisor: Advisor = {
        id: userId,
        name: userName,
        email: userId === '1' ? 'max.mueller@eurovia.bank' : 'sarah.schmidt@eurovia.bank',
        department: userId === '1' ? 'Vermögensverwaltung' : 'Private Banking'
      };
      setCurrentAdvisor(advisor);
    } else {
      // Map customer data from mockCustomers
      const customerData = mockCustomers.find(c => c.id === userId);
      if (customerData) {
        const customer: CustomerUser = {
          id: customerData.id,
          name: customerData.name,
          email: customerData.email,
          accountNumber: customerData.accountNumber,
          tier: customerData.tier,
          membershipTier: customerData.tier.toLowerCase(),
          joinDate: customerData.joinDate,
          phone: customerData.phone,
          accountType: customerData.accountType,
          age: customerData.age,
          primaryAccountHolder: customerData.primaryAccountHolder,
          status: customerData.status,
          totalBalance: customerData.totalBalance,
          creditScore: customerData.creditScore
        };
        setCurrentCustomer(customer);
      }
    }
  };

  // Initialize customer assets data on app load
  useEffect(() => {
    initializeCustomerAssets();
  }, []);

  // Load permissions when advisor selects a customer
  React.useEffect(() => {
    if (currentAdvisor && selectedCustomer) {
      const loadPermissions = () => {
        try {
          const stored = localStorage.getItem(`advisorPerms_${selectedCustomer.id}`);
          if (stored) {
            setPermissions(JSON.parse(stored));
          }
        } catch (error) {
          console.error('Failed to load permissions', error);
        }
      };

      loadPermissions();

      // Listen for permission changes
      const handlePermissionChange = (event: Event) => {
        const customEvent = event as CustomEvent;
        if (customEvent.detail.customerId === selectedCustomer.id) {
          setPermissions(customEvent.detail.permissions);
        }
      };

      window.addEventListener('advisorPermsChanged', handlePermissionChange);
      return () => {
        window.removeEventListener('advisorPermsChanged', handlePermissionChange);
      };
    }
  }, [currentAdvisor, selectedCustomer]);

  // Handle section change with permission check
  const handleSectionChange = (section: string) => {
    // Check if membership is cancelled
    if (selectedCustomer) {
      const cancelStorageKey = `membership_cancelled_${selectedCustomer.id}`;
      const stored = localStorage.getItem(cancelStorageKey);
      if (stored) {
        const data = JSON.parse(stored);
        if (data.cancelled === true && section !== 'history' && section !== 'documents' && section !== 'membership') {
          toast.error('Datenzugriff gesperrt. Die Mitgliedschaft wurde gekündigt. Nur Historie, Dokumente und Membership sind verfügbar.');
          return;
        }
      }
    }

    // Only check permissions if advisor is logged in
    if (currentAdvisor && selectedCustomer) {
      // Check if section is restricted and if advisor has permission
      if (isRestrictedSection(section) && !hasNavigationPermission(section, permissions)) {
        // Section is locked, show request dialog
        const permissionKey = getPermissionKeyFromNav(section);
        const mapping = PERMISSION_NAV_MAPPING.find(m => m.navigationId === section);
        
        setPermissionDialog({
          open: true,
          section,
          permissionKey: permissionKey || undefined,
          permissionName: mapping?.label,
        });
        return;
      }
    }

    // Section is accessible or no permission required
    setActiveSection(section);
  };

  // Submit permission request
  const submitPermissionRequest = () => {
    if (!permissionDialog.permissionKey || !permissionDialog.permissionName || !currentAdvisor || !selectedCustomer) {
      return;
    }

    if (!requestReason.trim()) {
      toast.error('Bitte geben Sie einen Grund für die Anfrage an');
      return;
    }

    const request = createPermissionRequest(
      currentAdvisor.id,
      currentAdvisor.name,
      selectedCustomer.id,
      selectedCustomer.name,
      permissionDialog.permissionKey,
      permissionDialog.permissionName,
      requestReason,
      'permission'
    );

    addPermissionRequest(request);
    
    toast.success('Berechtigungsanfrage wurde an den Kunden gesendet');
    setPermissionDialog({ open: false });
    setRequestReason('');
  };

  const handleAdvisorLogin = (advisor: Advisor) => {
    setCurrentAdvisor(advisor);
  };

  const handleCustomerLogin = (customer: CustomerUser) => {
    setCurrentCustomer(customer);
  };

  const handleCustomerSelect = (customer: Customer) => {
    console.log('Selecting customer:', customer);
    console.log('Current advisor:', currentAdvisor);
    
    setSelectedCustomer(customer);
    
    // Check if advisor has access to banking section
    if (currentAdvisor) {
      try {
        const stored = localStorage.getItem(`advisorPerms_${customer.id}`);
        if (stored) {
          const customerPermissions = JSON.parse(stored);
          
          // Check if banking is accessible
          const hasBankingAccess = hasNavigationPermission('banking', customerPermissions);
          
          // If no access to banking, find first accessible section
          if (!hasBankingAccess) {
            // Try to find first accessible section
            const accessibleSections = ['houses', 'crypto', 'bonitat', 'savings', 'investments', 'trading', 'family', 'documents', 'data-access', 'membership'];
            
            let foundAccessible = false;
            for (const section of accessibleSections) {
              if (!isRestrictedSection(section) || hasNavigationPermission(section, customerPermissions)) {
                setActiveSection(section);
                foundAccessible = true;
                break;
              }
            }
            
            // If no accessible section found, default to data-access (always accessible)
            if (!foundAccessible) {
              setActiveSection('data-access');
            }
          } else {
            setActiveSection('banking');
          }
        } else {
          // No permissions set, default to banking
          setActiveSection('banking');
        }
      } catch (error) {
        console.error('Failed to check permissions', error);
        setActiveSection('banking');
      }
    } else {
      console.warn('No currentAdvisor set when selecting customer!');
      // Customer login, default to banking
      setActiveSection('banking');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setAuthenticatedUserType(null);
    setAuthenticatedUserId('');
    setAuthenticatedUserName('');
    setCurrentAdvisor(null);
    setCurrentCustomer(null);
    setSelectedCustomer(null);
    setActiveSection('banking');
    setLoginMode('advisor');
  };

  const handleBackToCustomers = () => {
    setSelectedCustomer(null);
    setActiveSection('banking');
  };

  const renderDashboard = () => {
    if (!selectedCustomer) return null;

    return (
      <>
        <PermissionWarningBanner customerId={selectedCustomer.id} section={activeSection} />
        <PermissionGate customerId={selectedCustomer.id} section={activeSection} isAdvisorView={!!currentAdvisor}>
          {(() => {
            switch (activeSection) {
              case 'banking':
                return <BankingDashboard customer={selectedCustomer} />;
              case 'insurance':
                return <InsuranceDashboard customer={selectedCustomer} />;
              case 'houses':
                return <RealEstateDashboard customer={selectedCustomer} />;
              case 'crypto':
                return <CryptoDashboard customer={selectedCustomer} />;
              case 'bonitat':
                return <BonitätDashboard customer={selectedCustomer} />;
              case 'savings':
                return <SavingsDashboard customer={selectedCustomer} />;
              case 'investments':
                return <InvestmentsDashboard customer={selectedCustomer} onNavigateToTrading={() => setActiveSection('trading')} />;
              case 'trading':
                return <TradingDashboard customer={selectedCustomer} />;
              case 'subscription':
                return <SubscriptionDashboard customer={selectedCustomer} />;
              case 'family':
                return <FamilyDashboard customer={selectedCustomer} />;
              case 'documents':
                return <DocumentsDashboard customer={selectedCustomer} />;
              case 'data-access':
                return currentAdvisor ? (
                  <AdvisorDataAccessDashboard
                    customer={selectedCustomer}
                    advisorId={currentAdvisor.id}
                    advisorName={currentAdvisor.name}
                  />
                ) : null;
              case 'membership':
                return <MembershipDashboard 
                  customerId={selectedCustomer.id}
                  customerName={selectedCustomer.name}
                  membershipTier={selectedCustomer.tier.toLowerCase()}
                  joinDate={selectedCustomer.joinDate}
                  viewMode="advisor"
                />;
              default:
                return <BankingDashboard customer={selectedCustomer} />;
            }
          })()}
        </PermissionGate>
      </>
    );
  };

  // STEP 1: Show 2FA Login if not authenticated
  if (!isAuthenticated) {
    return (
      <LanguageProvider>
        <Login onLogin={handle2FALogin} />
      </LanguageProvider>
    );
  }

  // Show customer dashboard if customer is logged in
  if (currentCustomer) {
    return (
      <LanguageProvider>
        <CustomerDashboardLayout
          customer={currentCustomer}
          onLogout={handleLogout}
        />
      </LanguageProvider>
    );
  }

  // Show performance dashboard if requested
  if (showPerformance) {
    return (
      <LanguageProvider>
        <AdvisorPerformance advisor={currentAdvisor} onBack={() => setShowPerformance(false)} />
      </LanguageProvider>
    );
  }

  // Show customer list if no customer is selected
  if (!selectedCustomer && currentAdvisor) {
    return (
      <LanguageProvider>
        <CustomerList 
          advisor={currentAdvisor}
          onCustomerSelect={handleCustomerSelect}
          onLogout={handleLogout}
          onShowPerformance={() => setShowPerformance(true)}
        />
      </LanguageProvider>
    );
  }

  // Show main dashboard with selected customer
  if (!selectedCustomer || !currentAdvisor) {
    return null; // Safety check - should not reach here
  }

  return (
    <LanguageProvider>
      <div className="h-screen flex flex-col bg-background">
        {/* Header über die gesamte Breite */}
        <CustomerHeader 
          customer={selectedCustomer}
          advisor={currentAdvisor}
          onBackToCustomers={handleBackToCustomers}
          onLogout={handleLogout}
        />
        
        {/* Sidebar und Main Content darunter */}
        <div className="flex-1 flex overflow-hidden">
          <BankingSidebar 
            activeSection={activeSection}
            onSectionChange={handleSectionChange}
            customer={selectedCustomer}
            advisorName={currentAdvisor?.name || ''}
            isAdvisorView={!!currentAdvisor}
            onRequestPermission={(sectionId) => {
              // When locked section is clicked, open permission request dialog
              const permissionKey = getPermissionKeyFromNav(sectionId);
              const mapping = PERMISSION_NAV_MAPPING.find(m => m.navigationId === sectionId);
              
              setPermissionDialog({
                open: true,
                section: sectionId,
                permissionKey: permissionKey || undefined,
                permissionName: mapping?.label,
              });
            }}
          />
          <div className="flex-1 flex flex-col overflow-hidden">
            <main className="flex-1 p-8 overflow-auto">
              {renderDashboard()}
            </main>
            
            {/* Footer */}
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

        {/* Permission Request Dialog */}
        <Dialog open={permissionDialog.open} onOpenChange={(open) => setPermissionDialog({ ...permissionDialog, open })}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-red-500" />
                Zugriff gesperrt
              </DialogTitle>
              <DialogDescription>
                Der Kunde hat den Zugriff auf <strong>{permissionDialog.permissionName}</strong> eingeschränkt
              </DialogDescription>
            </DialogHeader>

            <Alert className="border-red-500/30 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertTitle className="text-red-900">
                Keine Berechtigung
              </AlertTitle>
              <AlertDescription className="text-red-800">
                Sie benötigen eine Genehmigung vom Kunden, um auf diesen Bereich zuzugreifen.
              </AlertDescription>
            </Alert>

            <div className="space-y-4 my-4">
              <div>
                <label className="text-sm font-medium text-gray-900 mb-2 block">
                  Begründung für die Anfrage
                </label>
                <Textarea
                  placeholder="Bitte erläutern Sie, warum Sie Zugriff auf diese Daten benötigen..."
                  value={requestReason}
                  onChange={(e) => setRequestReason(e.target.value)}
                  rows={4}
                  className="resize-none"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Der Kunde wird über diese Anfrage informiert und kann sie genehmigen oder ablehnen.
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => {
                setPermissionDialog({ open: false });
                setRequestReason('');
              }}>
                Abbrechen
              </Button>
              <Button
                onClick={submitPermissionRequest}
                className="bg-[#1A4D4D] hover:bg-[#0C2D2D]"
                disabled={!requestReason.trim()}
              >
                <Send className="h-4 w-4 mr-2" />
                Anfrage senden
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </LanguageProvider>
  );
}