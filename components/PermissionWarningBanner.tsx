import React, { useState, useEffect } from 'react';
import { AlertCircle, Shield, X } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Button } from './ui/button';
import { mockAdvisorPermissions, type AdvisorPermission } from '../data/mockData';

interface PermissionWarningBannerProps {
  customerId: string;
  section?: string; // banking, portfolio, crypto, etc.
}

export function PermissionWarningBanner({ customerId, section }: PermissionWarningBannerProps) {
  const [permissions, setPermissions] = useState<AdvisorPermission[]>([]);
  const [isDismissed, setIsDismissed] = useState(false);

  // Load permissions from localStorage or use mock data as fallback
  const loadPermissions = (): AdvisorPermission[] => {
    try {
      const stored = localStorage.getItem(`advisorPerms_${customerId}`);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load permissions from localStorage', error);
    }
    return mockAdvisorPermissions[customerId] || [];
  };

  useEffect(() => {
    setPermissions(loadPermissions());

    // Listen for permission changes
    const handlePermissionChange = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail.customerId === customerId) {
        setPermissions(customEvent.detail.permissions);
        setIsDismissed(false); // Show banner again when permissions change
      }
    };

    window.addEventListener('advisorPermsChanged', handlePermissionChange);
    return () => {
      window.removeEventListener('advisorPermsChanged', handlePermissionChange);
    };
  }, [customerId]);

  // Map sections to permission keys
  const sectionPermissionMap: Record<string, string> = {
    'banking': 'accounts',
    'portfolio': 'portfolio',
    'investments': 'portfolio',
    'houses': 'realestate',
    'crypto': 'crypto',
    'bonitat': 'creditworthiness',
    'family': 'family',
    'philanthropy': 'philanthropy',
    'documents': 'documents'
  };

  // Check if current section has restricted permissions
  const getSectionPermission = () => {
    if (!section) return null;
    const permKey = sectionPermissionMap[section];
    if (!permKey) return null;
    return permissions.find(p => p.key === permKey);
  };

  // Get all disabled permissions
  const getDisabledPermissions = () => {
    return permissions.filter(p => !p.enabled);
  };

  const sectionPerm = getSectionPermission();
  const allDisabled = getDisabledPermissions();

  // Don't show if dismissed or no restrictions
  if (isDismissed || allDisabled.length === 0) {
    return null;
  }

  // Show section-specific warning if this section is restricted
  if (sectionPerm && !sectionPerm.enabled) {
    return (
      <Alert className="border-red-500/50 bg-red-50/50 mb-4">
        <AlertCircle className="h-4 w-4 text-red-600" />
        <div className="flex items-start justify-between flex-1">
          <div className="flex-1">
            <AlertTitle className="text-red-900">
              Zugriff eingeschränkt
            </AlertTitle>
            <AlertDescription className="text-red-800">
              Der Kunde hat den Zugriff auf diese Informationen gesperrt. Kontaktieren Sie den Kunden, um die Berechtigung wiederherzustellen.
            </AlertDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsDismissed(true)}
            className="text-red-600 hover:text-red-700 hover:bg-red-100"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </Alert>
    );
  }

  // Show general warning if other sections are restricted
  if (allDisabled.length > 0) {
    return (
      <Alert className="border-orange-500/50 bg-orange-50/50 mb-4">
        <Shield className="h-4 w-4 text-orange-600" />
        <div className="flex items-start justify-between flex-1">
          <div className="flex-1">
            <AlertTitle className="text-orange-900">
              {allDisabled.length} {allDisabled.length === 1 ? 'Berechtigung' : 'Berechtigungen'} eingeschränkt
            </AlertTitle>
            <AlertDescription className="text-orange-800">
              Der Kunde hat den Zugriff auf einige Bereiche eingeschränkt. 
              {allDisabled.length <= 2 && (
                <> Gesperrt: <strong>{allDisabled.map(p => {
                  const labels: Record<string, string> = {
                    accounts: 'Banking',
                    portfolio: 'Portfolio',
                    realestate: 'Immobilien',
                    crypto: 'Krypto',
                    creditworthiness: 'Bonität',
                    family: 'Familie',
                    philanthropy: 'Philanthropie',
                    documents: 'Dokumente',
                    contact: 'Kontakt'
                  };
                  return labels[p.key] || p.key;
                }).join(', ')}</strong></>
              )}
            </AlertDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsDismissed(true)}
            className="text-orange-600 hover:text-orange-700 hover:bg-orange-100"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </Alert>
    );
  }

  return null;
}
