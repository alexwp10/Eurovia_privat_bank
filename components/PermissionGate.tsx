import React, { useState, useEffect } from 'react';
import { Shield, Lock, AlertCircle, Unlock } from 'lucide-react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { mockAdvisorPermissions, type AdvisorPermission } from '../data/mockData';
import { isRestrictedSection, hasNavigationPermission } from '../utils/permissionMapping';
import { requestPermission, getPendingRequestsForCustomer } from '../data/permissionRequests';
import { getAdvisorIdByCustomerId, getAdvisorNameByCustomerId } from '../utils/advisorMapping';
import { toast } from 'sonner';
import { Badge } from './ui/badge';
import { CheckCircle2 } from 'lucide-react';

interface PermissionGateProps {
  customerId: string;
  section: string;
  children: React.ReactNode;
  isAdvisorView?: boolean; // New prop to indicate advisor view
}

/**
 * PermissionGate - Blocks access to dashboard sections when advisor lacks permission
 * Shows a locked state instead of the actual dashboard content
 */
export function PermissionGate({ customerId, section, children, isAdvisorView }: PermissionGateProps) {
  const [permissions, setPermissions] = useState<AdvisorPermission[]>([]);
  const [hasRequestedUnlock, setHasRequestedUnlock] = useState(false);
  const [showUnlockDialog, setShowUnlockDialog] = useState(false);
  const [unlockReason, setUnlockReason] = useState('');

  // Load permissions from localStorage or use mock data as fallback
  const loadPermissions = (): AdvisorPermission[] => {
    try {
      const stored = localStorage.getItem(`advisorPerms_${customerId}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Verify that the data is valid and has the expected structure
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      
      // If no valid localStorage data exists, initialize with mock data
      const mockPerms = mockAdvisorPermissions[customerId] || [];
      if (mockPerms.length > 0) {
        // Save to localStorage for future use
        localStorage.setItem(`advisorPerms_${customerId}`, JSON.stringify(mockPerms));
      }
      return mockPerms;
    } catch (error) {
      console.error('Failed to load permissions from localStorage', error);
      return mockAdvisorPermissions[customerId] || [];
    }
  };

  // Check if unlock request already exists
  const checkExistingUnlockRequest = () => {
    const pendingRequests = getPendingRequestsForCustomer(customerId);
    return pendingRequests.some(req => req.requestType === 'emergency_unlock');
  };

  useEffect(() => {
    setPermissions(loadPermissions());
    setHasRequestedUnlock(checkExistingUnlockRequest());

    // Listen for permission changes
    const handlePermissionChange = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail.customerId === customerId) {
        setPermissions(customEvent.detail.permissions);
      }
    };

    window.addEventListener('advisorPermsChanged', handlePermissionChange);
    return () => {
      window.removeEventListener('advisorPermsChanged', handlePermissionChange);
    };
  }, [customerId]);

  // Handle emergency unlock request
  const handleRequestUnlock = () => {
    if (!unlockReason.trim()) {
      toast.error('Begründung erforderlich', {
        description: 'Bitte geben Sie eine Begründung für die Entsperrungsanfrage ein.'
      });
      return;
    }

    const advisorId = getAdvisorIdByCustomerId(customerId);
    const advisorName = getAdvisorNameByCustomerId(customerId);
    
    if (!advisorId || !advisorName) {
      toast.error('Fehler', {
        description: 'Berater-Informationen konnten nicht geladen werden.'
      });
      return;
    }

    try {
      requestPermission(
        'emergency_unlock',
        customerId,
        advisorId,
        advisorName,
        'all', // All areas
        unlockReason // Use the reason from the dialog
      );

      setHasRequestedUnlock(true);
      setShowUnlockDialog(false);
      setUnlockReason('');

      toast.success('Anfrage gesendet', {
        description: 'Ihre Entsperrungsanfrage wurde an den Kunden gesendet.'
      });
    } catch (error) {
      console.error('Failed to request unlock:', error);
      toast.error('Fehler', {
        description: 'Die Anfrage konnte nicht gesendet werden.'
      });
    }
  };

  // Check if ALL permissions are disabled (emergency lock scenario)
  const allPermissionsDisabled = permissions.length > 0 && permissions.every(p => !p.enabled);
  
  // If emergency lock is active (all permissions disabled), block everything except 'permissions' section
  if (allPermissionsDisabled && section !== 'permissions') {
    return (
      <div className="flex items-center justify-center min-h-[600px] bg-gray-50">
        <div className="max-w-md text-center p-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-100 mb-6">
            <Lock className="h-10 w-10 text-red-600" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-3">
            Notfall-Sperre aktiv
          </h2>
          <p className="text-gray-600 mb-6">
            Der Kunde hat eine Notfall-Sperre aktiviert. Alle Ihre Berechtigungen wurden entzogen.
            Bitte kontaktieren Sie den Kunden direkt.
          </p>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-red-800 text-left">
                <p className="font-medium mb-1">🚨 Notfall-Sperre aktiviert</p>
                <p>Sie haben keinen Zugriff mehr auf Kundendaten. Der Kunde muss die Berechtigungen manuell wiederherstellen.</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 justify-center">
            <Button 
              onClick={() => {
                // Navigate to permissions section
                window.dispatchEvent(new CustomEvent('navigateToSection', { 
                  detail: { section: 'permissions' } 
                }));
              }}
              className="bg-[#1A4D4D] hover:bg-[#0C2D2D] text-white"
            >
              <Shield className="h-4 w-4 mr-2" />
              Berechtigungen ansehen
            </Button>
            {!hasRequestedUnlock && (
              <Button 
                onClick={() => setShowUnlockDialog(true)}
                variant="outline"
                className="border-[#D4AF37] text-[#1A4D4D] hover:bg-[#D4AF37]/10"
              >
                <Unlock className="h-4 w-4 mr-2" />
                Entsperrung anfordern
              </Button>
            )}
            {hasRequestedUnlock && (
              <div className="flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-md">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium text-green-700">Anfrage gesendet</span>
              </div>
            )}
          </div>

          {/* Unlock Request Dialog */}
          <Dialog open={showUnlockDialog} onOpenChange={setShowUnlockDialog}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Unlock className="h-5 w-5 text-[#D4AF37]" />
                  Entsperrung anfordern
                </DialogTitle>
                <DialogDescription>
                  Bitten Sie den Kunden, die Notfall-Sperre aufzuheben und Ihre Berechtigungen wiederherzustellen.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 my-4">
                <div>
                  <label className="text-sm font-medium text-gray-900 mb-2 block">
                    Begründung für die Entsperrungsanfrage *
                  </label>
                  <Textarea
                    placeholder="Bitte erläutern Sie, warum die Sperre aufgehoben werden sollte..."
                    value={unlockReason}
                    onChange={(e) => setUnlockReason(e.target.value)}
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
                  setShowUnlockDialog(false);
                  setUnlockReason('');
                }}>
                  Abbrechen
                </Button>
                <Button
                  onClick={handleRequestUnlock}
                  className="bg-[#1A4D4D] hover:bg-[#0C2D2D]"
                  disabled={!unlockReason.trim()}
                >
                  <Unlock className="h-4 w-4 mr-2" />
                  Anfrage senden
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    );
  }

  // Check if section is restricted
  if (!isRestrictedSection(section)) {
    // Non-restricted sections are always accessible (unless emergency lock is active, checked above)
    return <>{children}</>;
  }

  // Check if advisor has permission
  const hasPermission = hasNavigationPermission(section, permissions);

  if (!hasPermission) {
    // Block access - show locked state
    return (
      <div className="flex items-center justify-center min-h-[600px] bg-gray-50">
        <div className="max-w-md text-center p-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-100 mb-6">
            <Lock className="h-10 w-10 text-red-600" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-3">
            Zugriff gesperrt
          </h2>
          <p className="text-gray-600 mb-6">
            Der Kunde hat den Zugriff auf diesen Bereich eingeschränkt. 
            Sie benötigen eine Berechtigung, um diese Informationen einzusehen.
          </p>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-yellow-800 text-left">
                <p className="font-medium mb-1">So erhalten Sie Zugriff:</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Kontaktieren Sie den Kunden direkt</li>
                  <li>Stellen Sie eine Berechtigungsanfrage im System</li>
                  <li>Warten Sie auf die Genehmigung durch den Kunden</li>
                </ol>
              </div>
            </div>
          </div>
          <Button 
            onClick={() => {
              // Navigate to permissions/data sharing section
              window.dispatchEvent(new CustomEvent('navigateToSection', { 
                detail: { section: 'permissions' } 
              }));
            }}
            className="bg-[#1A4D4D] hover:bg-[#0C2D2D] text-white"
          >
            <Shield className="h-4 w-4 mr-2" />
            Berechtigungen verwalten
          </Button>
        </div>
      </div>
    );
  }

  // Has permission - show content
  return <>{children}</>;
}