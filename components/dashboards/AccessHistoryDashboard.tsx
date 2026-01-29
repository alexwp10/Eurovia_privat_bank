import React, { useState, useEffect } from 'react';
import { History, Search, Download, Clock, User, FileText, Shield, Check, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { getAccessHistoryForCustomer, type AccessHistoryEntry, type AccessHistoryActionType } from '../../data/accessHistory';
import { toast } from 'sonner';
import { DATA_AREAS, getDataAreaByKey, type DataAreaKey } from '../../data/dataAreas';

interface AccessHistoryDashboardProps {
  customerId: string;
  customerName: string;
  isAdvisorView?: boolean; // true = advisor viewing (read-only), false = customer managing
}

export function AccessHistoryDashboard({ 
  customerId, 
  customerName,
  isAdvisorView = true 
}: AccessHistoryDashboardProps) {
  const [accessHistory, setAccessHistory] = useState<AccessHistoryEntry[]>([]);
  const [historySearch, setHistorySearch] = useState('');
  const [historyActionFilter, setHistoryActionFilter] = useState<AccessHistoryActionType | 'all'>('all');
  const [historyAreaFilter, setHistoryAreaFilter] = useState<string>('all');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'approve' | 'deny' | null>(null);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Load access history
  useEffect(() => {
    const loadHistory = () => {
      // Load permission access history
      const permissionHistory = getAccessHistoryForCustomer(customerId);
      
      // Load membership history
      const membershipHistoryKey = `history_${customerId}`;
      const storedMembershipHistory = localStorage.getItem(membershipHistoryKey);
      let membershipHistory: any[] = [];
      
      if (storedMembershipHistory) {
        try {
          membershipHistory = JSON.parse(storedMembershipHistory);
        } catch (error) {
          console.error('Failed to parse membership history:', error);
        }
      }
      
      // Convert membership history to AccessHistoryEntry format
      const convertedMembershipHistory: AccessHistoryEntry[] = membershipHistory.map((entry: any) => ({
        id: entry.id,
        customerId: customerId,
        area: 'membership',
        areaLabel: 'Membership',
        action: entry.type === 'membership_cancellation' ? 'revoked' as AccessHistoryActionType : 
                entry.type === 'membership_reactivation' ? 'granted' as AccessHistoryActionType :
                entry.type === 'membership_reactivation_request' ? 'requested' as AccessHistoryActionType :
                'granted' as AccessHistoryActionType,
        timestamp: entry.timestamp,
        initiator: entry.performedBy === 'customer' ? 'customer' as const : 'advisor' as const,
        note: entry.description
      }));
      
      // Merge both histories and sort by timestamp
      const allHistory = [...permissionHistory, ...convertedMembershipHistory].sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      
      setAccessHistory(allHistory);
    };

    loadHistory();

    // Listen for changes
    const handleAccessHistoryChange = () => {
      loadHistory();
    };

    window.addEventListener('accessHistoryChanged', handleAccessHistoryChange);
    window.addEventListener('membershipHistoryChanged', handleAccessHistoryChange);
    return () => {
      window.removeEventListener('accessHistoryChanged', handleAccessHistoryChange);
      window.removeEventListener('membershipHistoryChanged', handleAccessHistoryChange);
    };
  }, [customerId]);

  // Filter access history
  const filteredAccessHistory = accessHistory.filter((entry) => {
    // Filter by action type
    if (historyActionFilter !== 'all' && entry.action !== historyActionFilter) {
      return false;
    }

    // Filter by area
    if (historyAreaFilter !== 'all' && entry.area !== historyAreaFilter) {
      return false;
    }

    // Filter by search term
    if (historySearch) {
      const searchLower = historySearch.toLowerCase();
      return (
        entry.areaLabel.toLowerCase().includes(searchLower) ||
        (entry.advisorName && entry.advisorName.toLowerCase().includes(searchLower)) ||
        (entry.note && entry.note.toLowerCase().includes(searchLower))
      );
    }

    return true;
  });

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('de-DE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const getActionIcon = (action: AccessHistoryActionType): string => {
    switch (action) {
      case 'granted':
        return '✅';
      case 'revoked':
        return '🚫';
      case 'requested':
        return '📨';
      case 'approved':
        return '✓';
      case 'denied':
        return '✗';
      default:
        return '•';
    }
  };

  const getActionColor = (action: AccessHistoryActionType): string => {
    switch (action) {
      case 'granted':
      case 'approved':
        return 'bg-green-50 border-green-200 text-green-700';
      case 'revoked':
      case 'denied':
        return 'bg-red-50 border-red-200 text-red-700';
      case 'requested':
        return 'bg-blue-50 border-blue-200 text-blue-700';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-700';
    }
  };

  const formatActionLabel = (action: AccessHistoryActionType): string => {
    const labels: Record<AccessHistoryActionType, string> = {
      granted: 'Erteilt',
      revoked: 'Entzogen',
      requested: 'Angefragt',
      approved: 'Angenommen',
      denied: 'Abgelehnt',
    };
    return labels[action] || action;
  };

  const handleConfirmAction = (action: 'approve' | 'deny') => {
    setConfirmAction(action);
    setShowConfirmDialog(true);
  };

  const handleConfirmDialogClose = () => {
    setShowConfirmDialog(false);
    setConfirmAction(null);
    setSelectedRequestId(null);
  };

  const handleConfirmDialogConfirm = async () => {
    if (!confirmAction || !selectedRequestId) return;

    setIsProcessing(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      const requestKey = `membership_reactivation_request_${customerId}`;
      const cancelStorageKey = `membership_cancelled_${customerId}`;

      if (confirmAction === 'approve') {
        // Approve: Reactivate the membership
        localStorage.removeItem(cancelStorageKey);
        localStorage.removeItem(requestKey);

        // Add to customer history
        const customerHistory = JSON.parse(localStorage.getItem(`history_${customerId}`) || '[]');
        customerHistory.unshift({
          id: `reactivate_approved_${Date.now()}`,
          type: 'membership_reactivation',
          action: `Reaktivierung angenommen (von ${isAdvisorView ? 'Berater' : 'Kunde'})`,
          description: `Die Reaktivierung der Mitgliedschaft wurde von ${isAdvisorView ? 'Berater' : customerName} genehmigt.`,
          timestamp: new Date().toISOString(),
          performedBy: isAdvisorView ? 'advisor' : 'customer'
        });
        localStorage.setItem(`history_${customerId}`, JSON.stringify(customerHistory));

        // Trigger event for membership dashboard and history to update
        window.dispatchEvent(new Event('membershipHistoryChanged'));

        toast.success(
          isAdvisorView 
            ? 'Reaktivierungsantrag wurde genehmigt. Die Mitgliedschaft ist nun wieder aktiv.' 
            : 'Reaktivierungsantrag wurde genehmigt. Ihre Mitgliedschaft ist nun wieder aktiv.'
        );
      } else {
        // Deny: Keep the membership cancelled
        localStorage.removeItem(requestKey);

        // Add to customer history
        const customerHistory = JSON.parse(localStorage.getItem(`history_${customerId}`) || '[]');
        customerHistory.unshift({
          id: `reactivate_denied_${Date.now()}`,
          type: 'membership_reactivation_denied',
          action: `Reaktivierung abgelehnt (von ${isAdvisorView ? 'Berater' : 'Kunde'})`,
          description: `Die Reaktivierung der Mitgliedschaft wurde von ${isAdvisorView ? 'Berater' : customerName} abgelehnt.`,
          timestamp: new Date().toISOString(),
          performedBy: isAdvisorView ? 'advisor' : 'customer'
        });
        localStorage.setItem(`history_${customerId}`, JSON.stringify(customerHistory));

        // Trigger event for history to update
        window.dispatchEvent(new Event('membershipHistoryChanged'));

        toast.success(
          isAdvisorView 
            ? 'Reaktivierungsantrag wurde abgelehnt.' 
            : 'Reaktivierungsantrag wurde abgelehnt.'
        );
      }

      // Close the dialog
      handleConfirmDialogClose();
    } catch (error) {
      console.error('Failed to process request:', error);
      toast.error('Fehler beim Verarbeiten der Anfrage');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#0C2D2D] mb-2 flex items-center gap-3">
            <History className="h-8 w-8 text-[#1A4D4D]" />
            Zugriffshistorie
          </h1>
          <p className="text-gray-600">
            {isAdvisorView 
              ? `Vollständige Dokumentation aller Berechtigungsänderungen für ${customerName}`
              : 'Vollständige Dokumentation aller Berechtigungsänderungen'}
          </p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Als PDF exportieren
        </Button>
      </div>

      {/* Info Box for Advisor View */}
      {isAdvisorView && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-medium text-blue-900 mb-1">
                  Nur-Ansicht Modus
                </h3>
                <p className="text-sm text-blue-800">
                  Sie können die Zugriffshistorie einsehen, aber keine Änderungen vornehmen. 
                  Alle Berechtigungsänderungen werden vom Kunden gesteuert.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            📋 Berechtigungshistorie
          </CardTitle>
          <CardDescription>
            Chronologische Übersicht aller Berechtigungsänderungen und Anfragen
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Suche nach Bereich, Berater oder Notiz..."
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                className="border border-gray-300 rounded-md px-3 py-2"
                value={historyAreaFilter}
                onChange={(e) => setHistoryAreaFilter(e.target.value)}
              >
                <option value="all">Alle Bereiche</option>
                {DATA_AREAS.map((area) => (
                  <option key={area.key} value={area.key}>
                    {area.icon} {area.labelDe}
                  </option>
                ))}
                <option value="membership">👤 Mitgliedschaft</option>
                <option value="external_provider">🌐 Externe Anbieter</option>
              </select>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={historyActionFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setHistoryActionFilter('all')}
                className={historyActionFilter === 'all' ? 'bg-[#1A4D4D] hover:bg-[#0C2D2D]' : ''}
              >
                Alle
              </Button>
              <Button
                variant={historyActionFilter === 'granted' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setHistoryActionFilter('granted')}
                className={historyActionFilter === 'granted' ? 'bg-green-600 hover:bg-green-700' : 'border-green-500/30 text-green-600'}
              >
                Erteilt
              </Button>
              <Button
                variant={historyActionFilter === 'revoked' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setHistoryActionFilter('revoked')}
                className={historyActionFilter === 'revoked' ? 'bg-red-600 hover:bg-red-700' : 'border-red-500/30 text-red-600'}
              >
                Entzogen
              </Button>
              <Button
                variant={historyActionFilter === 'requested' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setHistoryActionFilter('requested')}
                className={historyActionFilter === 'requested' ? 'bg-blue-600 hover:bg-blue-700' : 'border-blue-500/30 text-blue-600'}
              >
                Angefragt
              </Button>
              <Button
                variant={historyActionFilter === 'approved' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setHistoryActionFilter('approved')}
                className={historyActionFilter === 'approved' ? 'bg-green-600 hover:bg-green-700' : 'border-green-500/30 text-green-600'}
              >
                Angenommen
              </Button>
              <Button
                variant={historyActionFilter === 'denied' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setHistoryActionFilter('denied')}
                className={historyActionFilter === 'denied' ? 'bg-red-600 hover:bg-red-700' : 'border-red-500/30 text-red-600'}
              >
                Abgelehnt
              </Button>
            </div>
          </div>

          {/* History Table */}
          {filteredAccessHistory.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-gray-900 mb-2">
                {historySearch || historyActionFilter !== 'all' 
                  ? 'Keine passenden Einträge' 
                  : 'Keine Berechtigungshistorie'}
              </h3>
              <p className="text-sm text-gray-600">
                {historySearch || historyActionFilter !== 'all'
                  ? 'Ändern Sie die Filter oder Suche, um mehr Einträge zu sehen'
                  : 'Alle Berechtigungsänderungen werden hier protokolliert'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAccessHistory.map((entry) => {
                const ActionIcon = getActionIcon(entry.action);
                // Check if this is a membership reactivation request that can be acted upon
                const isReactivationRequest = entry.area === 'membership' && entry.action === 'requested';
                // Check if the current user is the one who needs to approve (opposite of initiator)
                const canApprove = isReactivationRequest && 
                  ((entry.initiator === 'customer' && isAdvisorView) || 
                   (entry.initiator === 'advisor' && !isAdvisorView));
                
                return (
                  <div
                    key={entry.id}
                    className={`p-4 rounded-lg border ${getActionColor(entry.action)} border-opacity-30 transition-all hover:shadow-md`}
                  >
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className={`w-12 h-12 rounded-full ${getActionColor(entry.action)} flex items-center justify-center text-xl font-bold flex-shrink-0`}>
                        {ActionIcon}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex-1">
                            <h4 className="font-semibold text-[#0C2D2D] mb-1">
                              {getDataAreaByKey(entry.area as DataAreaKey)?.icon || ''} {entry.areaLabel}
                            </h4>
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                              <Badge
                                variant="outline"
                                className={getActionColor(entry.action)}
                              >
                                {formatActionLabel(entry.action)}
                              </Badge>
                              <Badge
                                variant="outline"
                                className={
                                  entry.initiator === 'customer'
                                    ? 'border-purple-500/30 text-purple-600'
                                    : 'border-blue-500/30 text-blue-600'
                                }
                              >
                                {entry.initiator === 'customer' 
                                  ? (isAdvisorView ? customerName : 'Sie')
                                  : entry.advisorName || 'Berater'}
                              </Badge>
                              <Badge variant="outline" className="border-gray-300 text-gray-600">
                                <Clock className="h-3 w-3 mr-1" />
                                {formatDate(entry.timestamp)}
                              </Badge>
                            </div>
                            {entry.note && (
                              <p className="text-sm text-gray-600 mt-2 whitespace-pre-line">
                                💬 {entry.note}
                              </p>
                            )}
                            {entry.advisorName && entry.action === 'requested' && (
                              <p className="text-sm text-gray-600 mt-2">
                                Anfrage von <strong>{entry.advisorName}</strong>
                              </p>
                            )}
                            
                            {/* Action Buttons for Reactivation Requests */}
                            {canApprove && (
                              <div className="flex gap-2 mt-3">
                                <Button
                                  size="sm"
                                  variant="default"
                                  className="bg-green-600 hover:bg-green-700"
                                  onClick={() => {
                                    setSelectedRequestId(entry.id);
                                    handleConfirmAction('approve');
                                  }}
                                >
                                  <Check className="h-4 w-4 mr-1" />
                                  Annehmen
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => {
                                    setSelectedRequestId(entry.id);
                                    handleConfirmAction('deny');
                                  }}
                                >
                                  <X className="h-4 w-4 mr-1" />
                                  Ablehnen
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-1">
                {accessHistory.filter(e => e.action === 'granted' || e.action === 'approved').length}
              </div>
              <div className="text-sm text-gray-600">Erteilte Berechtigungen</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600 mb-1">
                {accessHistory.filter(e => e.action === 'revoked' || e.action === 'denied').length}
              </div>
              <div className="text-sm text-gray-600">Entzogene/Abgelehnte</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-1">
                {accessHistory.filter(e => e.action === 'requested').length}
              </div>
              <div className="text-sm text-gray-600">Anfragen</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-[#1A4D4D] mb-1">
                {accessHistory.length}
              </div>
              <div className="text-sm text-gray-600">Gesamt</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Confirm Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={handleConfirmDialogClose}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {confirmAction === 'approve' ? 'Anfrage bestätigen' : 'Anfrage ablehnen'}
            </DialogTitle>
            <DialogDescription>
              {confirmAction === 'approve' ? 'Möchten Sie diese Anfrage wirklich bestätigen?' : 'Möchten Sie diese Anfrage wirklich ablehnen?'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={handleConfirmDialogClose}
              disabled={isProcessing}
            >
              Abbrechen
            </Button>
            <Button
              onClick={handleConfirmDialogConfirm}
              disabled={isProcessing}
            >
              {isProcessing ? 'Verarbeitung...' : confirmAction === 'approve' ? 'Bestätigen' : 'Ablehnen'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}