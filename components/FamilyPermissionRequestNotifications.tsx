import React, { useState, useEffect } from 'react';
import { Bell, Users, CheckCircle, XCircle } from 'lucide-react';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { toast } from 'sonner@2.0.3';
import {
  getPendingRequestsForAdmin,
  updateFamilyPermissionRequest,
  type FamilyPermissionRequest,
} from '../data/familyPermissionRequests';
import { familyRelations, type FamilyPermission } from '../data/mockData';

interface FamilyPermissionRequestNotificationsProps {
  customerId: string; // Parent/Admin ID
}

export function FamilyPermissionRequestNotifications({ customerId }: FamilyPermissionRequestNotificationsProps) {
  const [pendingRequests, setPendingRequests] = useState<FamilyPermissionRequest[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [currentRequest, setCurrentRequest] = useState<FamilyPermissionRequest | null>(null);

  // Load pending requests for this admin (parent)
  useEffect(() => {
    const loadRequests = () => {
      const requests = getPendingRequestsForAdmin(customerId);
      setPendingRequests(requests);
    };

    loadRequests();

    // Listen for changes
    const handleRequestChange = () => {
      loadRequests();
    };

    window.addEventListener('familyPermissionRequestsChanged', handleRequestChange);
    return () => {
      window.removeEventListener('familyPermissionRequestsChanged', handleRequestChange);
    };
  }, [customerId]);

  // Listen for external request selection
  useEffect(() => {
    const handleExternalSelect = ((e: CustomEvent) => {
      const request = e.detail.request;
      if (request && request.adminId === customerId) {
        handleOpenRequest(request);
      }
    }) as EventListener;

    window.addEventListener('selectFamilyPermissionRequest', handleExternalSelect);
    return () => {
      window.removeEventListener('selectFamilyPermissionRequest', handleExternalSelect);
    };
  }, [customerId]);

  const handleOpenRequest = (request: FamilyPermissionRequest) => {
    setCurrentRequest(request);
    setShowDialog(true);
  };

  const handleApprove = () => {
    if (!currentRequest) return;

    // Update request status
    updateFamilyPermissionRequest(currentRequest.id, 'approved');

    // Also enable the permission in localStorage
    try {
      const storageKey = `familyPerms_${customerId}_${currentRequest.requesterId}`;
      const stored = localStorage.getItem(storageKey);
      
      if (stored) {
        const perms = JSON.parse(stored);
        const updated = perms.map((p: FamilyPermission) => {
          if (p.key === currentRequest.permissionKey) {
            return {
              ...p,
              enabled: true,
              lastModified: new Date().toISOString(),
            };
          }
          return p;
        });
        localStorage.setItem(storageKey, JSON.stringify(updated));
        
        // Dispatch event for sync
        window.dispatchEvent(
          new CustomEvent('familyPermsChanged', {
            detail: {
              parentId: customerId,
              childId: currentRequest.requesterId,
              permissions: updated,
            },
          })
        );
      }
    } catch (error) {
      console.error('Failed to update family permissions', error);
    }

    toast.success('Anfrage genehmigt', {
      description: `${currentRequest.requesterName} hat jetzt Zugriff auf ${currentRequest.permissionName}`,
    });

    setPendingRequests(prev => prev.filter(r => r.id !== currentRequest.id));
    setShowDialog(false);
    setCurrentRequest(null);
  };

  const handleReject = () => {
    if (!currentRequest) return;

    updateFamilyPermissionRequest(currentRequest.id, 'rejected');
    toast.info('Anfrage abgelehnt', {
      description: `Die Anfrage von ${currentRequest.requesterName} wurde abgelehnt`,
    });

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
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <DialogTitle>Familien-Berechtigungsanfrage</DialogTitle>
                <DialogDescription>
                  Ihr Familienmitglied bittet um Zugriff
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {currentRequest && (
            <div className="space-y-4 my-4">
              {/* Request Details */}
              <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                <div>
                  <p className="text-sm text-gray-600">Von</p>
                  <p className="font-medium text-[#0C2D2D]">{currentRequest.requesterName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Angefragter Bereich</p>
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

              {/* Info */}
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs text-blue-800">
                  <strong>Hinweis:</strong> Sie können erteilte Berechtigungen jederzeit im Family Office
                  Dashboard widerrufen.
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
              className="flex-1 bg-blue-600 hover:bg-blue-700"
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
