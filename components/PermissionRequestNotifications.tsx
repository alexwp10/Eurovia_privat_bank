import React, { useState, useEffect } from 'react';
import { Bell, Shield, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Label } from './ui/label';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Input } from './ui/input';
import { toast } from 'sonner@2.0.3';
import {
  getPendingRequestsForCustomer,
  updatePermissionRequest,
  type PermissionRequest,
} from '../data/permissionRequests';

interface PermissionRequestNotificationsProps {
  customerId: string;
  onRequestSelect?: (request: PermissionRequest) => void;
}

export function PermissionRequestNotifications({ customerId, onRequestSelect }: PermissionRequestNotificationsProps) {
  const [pendingRequests, setPendingRequests] = useState<PermissionRequest[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [currentRequest, setCurrentRequest] = useState<PermissionRequest | null>(null);
  const [approvalType, setApprovalType] = useState<'permanent' | 'temporary'>('permanent');
  const [tempDays, setTempDays] = useState('30');

  // Load pending requests
  useEffect(() => {
    const loadRequests = () => {
      const requests = getPendingRequestsForCustomer(customerId);
      setPendingRequests(requests);
    };

    loadRequests();

    // Listen for changes
    const handleRequestChange = () => {
      loadRequests();
    };

    window.addEventListener('permissionRequestsChanged', handleRequestChange);
    return () => {
      window.removeEventListener('permissionRequestsChanged', handleRequestChange);
    };
  }, [customerId]);

  // Listen for external request selection
  useEffect(() => {
    const handleExternalSelect = ((e: CustomEvent) => {
      const request = e.detail.request;
      if (request && request.customerId === customerId) {
        handleOpenRequest(request);
      }
    }) as EventListener;

    window.addEventListener('selectPermissionRequest', handleExternalSelect);
    return () => {
      window.removeEventListener('selectPermissionRequest', handleExternalSelect);
    };
  }, [customerId]);

  const handleOpenRequest = (request: PermissionRequest) => {
    setCurrentRequest(request);
    setApprovalType('permanent');
    setTempDays('30');
    setShowDialog(true);
  };

  const handleApprove = () => {
    if (!currentRequest) return;

    let expiresAt: string | undefined;
    if (approvalType === 'temporary') {
      const days = parseInt(tempDays) || 30;
      const expiry = new Date();
      expiry.setDate(expiry.getDate() + days);
      expiresAt = expiry.toISOString();
    }

    updatePermissionRequest(currentRequest.id, 'approved', approvalType, expiresAt);

    // Also update the actual permission in localStorage
    try {
      const stored = localStorage.getItem(`advisorPerms_${customerId}`);
      if (stored) {
        const perms = JSON.parse(stored);
        
        // Check if this is an emergency unlock request
        if (currentRequest.requestType === 'emergency_unlock') {
          // Restore ALL permissions
          const updated = perms.map((p: any) => ({
            ...p,
            enabled: true,
            lastModified: new Date().toISOString(),
          }));
          localStorage.setItem(`advisorPerms_${customerId}`, JSON.stringify(updated));
          window.dispatchEvent(
            new CustomEvent('advisorPermsChanged', {
              detail: { customerId, permissions: updated },
            })
          );
        } else {
          // Normal permission request - update specific permission
          const updated = perms.map((p: any) => {
            if (p.key === currentRequest.permissionKey) {
              return {
                ...p,
                enabled: true,
                lastModified: new Date().toISOString(),
              };
            }
            return p;
          });
          localStorage.setItem(`advisorPerms_${customerId}`, JSON.stringify(updated));
          window.dispatchEvent(
            new CustomEvent('advisorPermsChanged', {
              detail: { customerId, permissions: updated },
            })
          );
        }
      }
    } catch (error) {
      console.error('Failed to update permissions', error);
    }

    toast.success(
      currentRequest.requestType === 'emergency_unlock'
        ? 'Notfall-Sperre aufgehoben - alle Berechtigungen wiederhergestellt'
        : approvalType === 'permanent'
        ? 'Berechtigung dauerhaft erteilt'
        : `Berechtigung für ${tempDays} Tage erteilt`
    );

    setPendingRequests(prev => prev.filter(r => r.id !== currentRequest.id));
    setShowDialog(false);
    setCurrentRequest(null);
  };

  const handleReject = () => {
    if (!currentRequest) return;

    updatePermissionRequest(currentRequest.id, 'rejected');
    toast.info('Berechtigungsanfrage abgelehnt');

    setPendingRequests(prev => prev.filter(r => r.id !== currentRequest.id));
    setShowDialog(false);
    setCurrentRequest(null);
  };

  if (pendingRequests.length === 0) {
    return null;
  }

  return (
    <>
      {/* Approval Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#D4AF37]/10 rounded-lg">
                <Shield className="h-6 w-6 text-[#D4AF37]" />
              </div>
              <div>
                <DialogTitle>Berechtigungsanfrage</DialogTitle>
                <DialogDescription>
                  Ihr Berater bittet um erweiterten Zugriff
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {currentRequest && (
            <div className="space-y-4 my-4">
              {/* Request Details */}
              <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                <div>
                  <p className="text-sm text-gray-600">Berater</p>
                  <p className="font-medium text-[#0C2D2D]">{currentRequest.advisorName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Angefragte Berechtigung</p>
                  <p className="font-medium text-[#0C2D2D]">{currentRequest.permissionName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Begründung</p>
                  <p className="text-sm text-gray-700">{currentRequest.reason}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">
                    Angefragt am:{' '}
                    {new Date(currentRequest.requestedAt).toLocaleDateString('de-DE', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>

              {/* Approval Type Selection */}
              <div className="space-y-3">
                <Label>Genehmigungsart</Label>
                <RadioGroup value={approvalType} onValueChange={(v) => setApprovalType(v as 'permanent' | 'temporary')}>
                  <div className="flex items-start space-x-3 p-3 rounded-lg border border-gray-200 hover:border-[#1A4D4D]/30 transition-colors">
                    <RadioGroupItem value="permanent" id="permanent" />
                    <div className="flex-1">
                      <label htmlFor="permanent" className="font-medium text-sm cursor-pointer">
                        Dauerhaft erlauben
                      </label>
                      <p className="text-xs text-gray-600 mt-0.5">
                        Der Berater erhält unbefristeten Zugriff auf diese Daten
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 p-3 rounded-lg border border-gray-200 hover:border-[#1A4D4D]/30 transition-colors">
                    <RadioGroupItem value="temporary" id="temporary" />
                    <div className="flex-1 space-y-2">
                      <label htmlFor="temporary" className="font-medium text-sm cursor-pointer">
                        Zeitlich begrenzt erlauben
                      </label>
                      <p className="text-xs text-gray-600">
                        Der Zugriff wird nach Ablauf automatisch widerrufen
                      </p>
                      {approvalType === 'temporary' && (
                        <div className="flex items-center gap-2 mt-2">
                          <Input
                            type="number"
                            min="1"
                            max="365"
                            value={tempDays}
                            onChange={(e) => setTempDays(e.target.value)}
                            className="w-20"
                          />
                          <span className="text-sm text-gray-600">Tage</span>
                        </div>
                      )}
                    </div>
                  </div>
                </RadioGroup>
              </div>

              {/* Info */}
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs text-blue-800">
                  <strong>Hinweis:</strong> Sie können erteilte Berechtigungen jederzeit im Bereich
                  "Data Access" widerrufen.
                </p>
              </div>
            </div>
          )}

          <DialogFooter className="flex-row gap-2">
            <Button
              variant="outline"
              onClick={handleReject}
              className="flex-1 border-red-500/30 text-red-600 hover:bg-red-50"
            >
              <XCircle className="h-4 w-4 mr-2" />
              Ablehnen
            </Button>
            <Button
              onClick={handleApprove}
              className="flex-1 bg-[#1A4D4D] hover:bg-[#0C2D2D]"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Genehmigen
            </Button>
          </DialogFooter>

          {/* Multiple Requests Indicator */}
          {pendingRequests.length > 1 && (
            <div className="text-center pt-2 border-t">
              <p className="text-xs text-gray-500">
                {pendingRequests.length - 1} weitere {pendingRequests.length === 2 ? 'Anfrage' : 'Anfragen'}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}