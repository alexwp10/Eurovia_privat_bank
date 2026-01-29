import React, { useState } from 'react';
import { Lock, Send } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Alert, AlertDescription } from '../ui/alert';
import { toast } from 'sonner@2.0.3';
import {
  createFamilyPermissionRequest,
  addFamilyPermissionRequest,
  getPendingRequestForPermission,
} from '../../data/familyPermissionRequests';
import { getFamilyStructure } from '../../utils/familyPermissionUtils';

interface FamilyPermissionRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requesterId: string; // Child ID (e.g., Maximilian)
  requesterName: string;
  permissionKey: string;
  permissionName: string;
}

export function FamilyPermissionRequestDialog({
  open,
  onOpenChange,
  requesterId,
  requesterName,
  permissionKey,
  permissionName,
}: FamilyPermissionRequestDialogProps) {
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get admin (parent) info
  const familyStructure = getFamilyStructure(requesterId);
  const adminId = familyStructure?.adminId || '';
  const adminName = familyStructure?.adminName || 'Family Admin';

  // Check if there's already a pending request
  const pendingRequest = getPendingRequestForPermission(requesterId, permissionKey);

  const handleSubmit = () => {
    if (!reason.trim()) {
      toast.error('Bitte geben Sie einen Grund für Ihre Anfrage an');
      return;
    }

    if (!adminId) {
      toast.error('Family Admin nicht gefunden');
      return;
    }

    setIsSubmitting(true);

    try {
      const request = createFamilyPermissionRequest(
        requesterId,
        requesterName,
        adminId,
        adminName,
        permissionKey,
        permissionName,
        reason
      );

      addFamilyPermissionRequest(request);

      toast.success(`Anfrage an ${adminName} gesendet`);
      setReason('');
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to create family permission request:', error);
      toast.error('Anfrage konnte nicht gesendet werden');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-[#1A4D4D]" />
            Zugriff anfragen
          </DialogTitle>
          <DialogDescription>
            Dieser Bereich ist von {adminName} eingeschränkt.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {pendingRequest ? (
            <Alert className="border-yellow-500/30 bg-yellow-50">
              <AlertDescription className="text-yellow-800">
                ⏳ Sie haben bereits eine Anfrage für "{permissionName}" gestellt.
                Bitte warten Sie auf die Genehmigung von {adminName}.
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <div>
                <p className="text-sm text-gray-700 mb-2">
                  <strong>Bereich:</strong> {permissionName}
                </p>
                <p className="text-sm text-gray-600">
                  Sie möchten Zugriff auf "{permissionName}" erhalten.
                  {adminName} wird über Ihre Anfrage benachrichtigt und kann diese genehmigen oder ablehnen.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Grund für die Anfrage <span className="text-red-500">*</span>
                </label>
                <Textarea
                  placeholder="Bitte erklären Sie, warum Sie Zugriff auf diesen Bereich benötigen..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={4}
                  className="resize-none"
                />
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              setReason('');
              onOpenChange(false);
            }}
          >
            Abbrechen
          </Button>
          {!pendingRequest && (
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="bg-[#1A4D4D] hover:bg-[#0C2D2D]"
            >
              <Send className="h-4 w-4 mr-2" />
              {isSubmitting ? 'Wird gesendet...' : 'Anfrage senden'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
