import React from 'react';
import { Bell, Shield, Clock, CheckCircle, XCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import { getPendingRequestsForCustomer, type PermissionRequest } from '../data/permissionRequests';

interface NotificationDialogProps {
  customerId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectRequest: (request: PermissionRequest) => void;
}

export function NotificationDialog({ customerId, open, onOpenChange, onSelectRequest }: NotificationDialogProps) {
  const [pendingRequests, setPendingRequests] = React.useState<PermissionRequest[]>([]);

  // Load pending requests
  React.useEffect(() => {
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#D4AF37]/10 rounded-lg">
              <Bell className="h-6 w-6 text-[#D4AF37]" />
            </div>
            <div>
              <DialogTitle>Benachrichtigungen</DialogTitle>
              <DialogDescription>
                {pendingRequests.length === 0
                  ? 'Keine offenen Berechtigungsanfragen'
                  : `${pendingRequests.length} ${pendingRequests.length === 1 ? 'offene Anfrage' : 'offene Anfragen'}`}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[500px] pr-4">
          {pendingRequests.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="h-8 w-8 text-gray-400" />
              </div>
              <p className="text-gray-600">Keine offenen Anfragen</p>
              <p className="text-sm text-gray-500 mt-1">Alle Berechtigungsanfragen wurden bearbeitet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingRequests.map((request) => (
                <div
                  key={request.id}
                  className="p-4 border border-gray-200 rounded-lg hover:border-[#D4AF37] hover:shadow-sm transition-all cursor-pointer"
                  onClick={() => {
                    onSelectRequest(request);
                    onOpenChange(false);
                  }}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-[#1A4D4D]/5 rounded-lg flex-shrink-0">
                      <Shield className="h-5 w-5 text-[#1A4D4D]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <h4 className="font-medium text-[#0C2D2D]">{request.permissionName}</h4>
                          <p className="text-sm text-gray-600">Von {request.advisorName}</p>
                        </div>
                        <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 flex-shrink-0">
                          <Clock className="h-3 w-3 mr-1" />
                          Ausstehend
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-700 mb-2 line-clamp-2">{request.reason}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(request.requestedAt).toLocaleDateString('de-DE', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {pendingRequests.length > 0 && (
          <div className="pt-4 border-t">
            <p className="text-xs text-gray-500 text-center">
              Klicken Sie auf eine Anfrage, um sie zu bearbeiten
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
