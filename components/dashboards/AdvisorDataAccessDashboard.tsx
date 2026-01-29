import React, { useState, useEffect } from 'react';
import { Shield, AlertCircle, Clock, Send, History, CheckCircle, XCircle, HelpCircle, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { Input } from '../ui/input';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { toast } from 'sonner@2.0.3';
import { mockAdvisorPermissions, type AdvisorPermission } from '../../data/mockData';
import {
  getPermissionRequests,
  addPermissionRequest,
  createPermissionRequest,
  type PermissionRequest,
} from '../../data/permissionRequests';
import type { Customer } from '../../App';
import { DATA_AREAS, getDataAreaByKey, normalizeLegacyKey, type DataAreaKey } from '../../data/dataAreas';
import { 
  getAccessHistoryForCustomer, 
  formatActionLabel, 
  getActionColor, 
  getActionIcon, 
  type AccessHistoryEntry 
} from '../../data/accessHistory';

interface AdvisorDataAccessDashboardProps {
  customer: Customer;
  advisorId: string;
  advisorName: string;
}

export function AdvisorDataAccessDashboard({
  customer,
  advisorId,
  advisorName,
}: AdvisorDataAccessDashboardProps) {
  const [permissions, setPermissions] = useState<AdvisorPermission[]>([]);
  const [requests, setRequests] = useState<PermissionRequest[]>([]);
  const [requestDialog, setRequestDialog] = useState<{
    open: boolean;
    permissionKey?: string;
    permissionName?: string;
  }>({ open: false });
  const [requestReason, setRequestReason] = useState('');
  const [accessHistory, setAccessHistory] = useState<AccessHistoryEntry[]>([]);
  const [historySearch, setHistorySearch] = useState('');
  const [historyActionFilter, setHistoryActionFilter] = useState<string>('all');

  // Load permissions from localStorage
  const loadPermissions = (): AdvisorPermission[] => {
    try {
      const stored = localStorage.getItem(`advisorPerms_${customer.id}`);
      
      if (stored) {
        const parsed = JSON.parse(stored);
        // Verify that the data is valid and has the expected structure
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      
      // If no valid localStorage data exists, initialize with mock data
      const mockPerms = mockAdvisorPermissions[customer.id] || [];
      if (mockPerms.length > 0) {
        // Save to localStorage for future use
        localStorage.setItem(`advisorPerms_${customer.id}`, JSON.stringify(mockPerms));
      }
      return mockPerms;
    } catch (error) {
      console.error('Failed to load permissions from localStorage', error);
      // Fallback to mock data on error
      return mockAdvisorPermissions[customer.id] || [];
    }
  };

  useEffect(() => {
    setPermissions(loadPermissions());
    setRequests(getPermissionRequests().filter(r => r.customerId === customer.id));

    // Listen for permission changes
    const handlePermissionChange = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail.customerId === customer.id) {
        setPermissions(customEvent.detail.permissions);
      }
    };

    // Listen for request changes
    const handleRequestChange = () => {
      setRequests(getPermissionRequests().filter(r => r.customerId === customer.id));
    };

    window.addEventListener('advisorPermsChanged', handlePermissionChange);
    window.addEventListener('permissionRequestsChanged', handleRequestChange);

    return () => {
      window.removeEventListener('advisorPermsChanged', handlePermissionChange);
      window.removeEventListener('permissionRequestsChanged', handleRequestChange);
    };
  }, [customer.id]);

  // Load access history
  useEffect(() => {
    const loadHistory = () => {
      const history = getAccessHistoryForCustomer(customer.id);
      setAccessHistory(history);
    };

    loadHistory();

    // Listen for history changes
    const handleHistoryChange = () => {
      loadHistory();
    };

    window.addEventListener('accessHistoryChanged', handleHistoryChange);
    window.addEventListener('permissionRequestsChanged', handleHistoryChange);
    return () => {
      window.removeEventListener('accessHistoryChanged', handleHistoryChange);
      window.removeEventListener('permissionRequestsChanged', handleHistoryChange);
    };
  }, [customer.id]);

  // Helper to get permission metadata from central data areas
  const getPermissionMeta = (key: string) => {
    const normalizedKey = normalizeLegacyKey(key);
    const area = getDataAreaByKey(normalizedKey);
    if (area) {
      return {
        icon: area.icon,
        name: area.labelDe,
        description: area.description || '',
      };
    }
    // Fallback for legacy keys not in data areas
    return {
      icon: '📋',
      name: key,
      description: '',
    };
  };

  // Check if there's a pending request for this permission
  const getPendingRequest = (permissionKey: string): PermissionRequest | undefined => {
    return requests.find(r => r.permissionKey === permissionKey && r.status === 'pending');
  };

  // Handle request permission
  const handleRequestPermission = (permissionKey: string) => {
    const meta = getPermissionMeta(permissionKey);
    if (!meta) return;

    setRequestDialog({
      open: true,
      permissionKey,
      permissionName: meta.name,
    });
    setRequestReason('');
  };

  // Submit request
  const submitRequest = () => {
    if (!requestDialog.permissionKey || !requestDialog.permissionName) return;
    if (!requestReason.trim()) {
      toast.error('Bitte geben Sie einen Grund für die Anfrage an');
      return;
    }

    const request = createPermissionRequest(
      advisorId,
      advisorName,
      customer.id,
      customer.name,
      requestDialog.permissionKey,
      requestDialog.permissionName,
      requestReason,
      'permission'
    );

    addPermissionRequest(request);
    setRequests(prev => [...prev, request]);
    
    toast.success('Berechtigungsanfrage wurde gesendet');
    setRequestDialog({ open: false });
    setRequestReason('');
  };

  // Get status counts
  const enabledCount = permissions.filter(p => p.enabled).length;
  const disabledCount = permissions.filter(p => !p.enabled).length;
  const pendingCount = requests.filter(r => r.status === 'pending').length;

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('de-DE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Filter access history
  const filteredAccessHistory = accessHistory.filter((entry) => {
    // Filter by action type
    if (historyActionFilter !== 'all' && entry.action !== historyActionFilter) {
      return false;
    }
    
    // Filter by search query
    if (historySearch) {
      const searchLower = historySearch.toLowerCase();
      return (
        entry.areaLabel.toLowerCase().includes(searchLower) ||
        (entry.advisorName?.toLowerCase() || '').includes(searchLower) ||
        (entry.note?.toLowerCase() || '').includes(searchLower) ||
        formatActionLabel(entry.action, 'de').toLowerCase().includes(searchLower)
      );
    }
    
    return true;
  });

  // Get React icon component for action
  const getActionIconComponent = (action: string) => {
    switch (action) {
      case 'granted':
        return CheckCircle;
      case 'revoked':
        return XCircle;
      case 'requested':
        return HelpCircle;
      case 'approved':
        return CheckCircle2;
      case 'denied':
        return XCircle;
      default:
        return AlertCircle;
    }
  };

  // Get action color classes
  const getActionColorClasses = (action: string) => {
    switch (action) {
      case 'granted':
      case 'approved':
        return {
          bg: 'bg-green-50',
          text: 'text-green-600',
          border: 'border-green-500/30'
        };
      case 'revoked':
      case 'denied':
        return {
          bg: 'bg-red-50',
          text: 'text-red-600',
          border: 'border-red-500/30'
        };
      case 'requested':
        return {
          bg: 'bg-blue-50',
          text: 'text-blue-600',
          border: 'border-blue-500/30'
        };
      default:
        return {
          bg: 'bg-gray-50',
          text: 'text-gray-600',
          border: 'border-gray-500/30'
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-[#0C2D2D] flex items-center gap-3">
          <Shield className="h-8 w-8 text-[#1A4D4D]" />
          Data Access & Berechtigungen
        </h1>
        <p className="text-gray-600 mt-2">
          Übersicht der Datenzugriffs-Berechtigungen für <strong>{customer.name}</strong>
        </p>
      </div>

      {/* Pending Requests Alert */}
      {pendingCount > 0 && (
        <Alert className="border-orange-500/50 bg-orange-50/50">
          <Clock className="h-4 w-4 text-orange-600" />
          <AlertTitle className="text-orange-900">
            {pendingCount} {pendingCount === 1 ? 'Anfrage' : 'Anfragen'} ausstehend
          </AlertTitle>
          <AlertDescription className="text-orange-800">
            Der Kunde wurde über Ihre Anfragen informiert und kann diese genehmigen oder ablehnen.
          </AlertDescription>
        </Alert>
      )}

      {/* Tabs */}
      <Tabs defaultValue="permissions" className="space-y-6">
        <TabsList className="bg-[#F5F5F5]">
          <TabsTrigger value="permissions">
            <Shield className="h-4 w-4 mr-2" />
            Berechtigungen
          </TabsTrigger>
          <TabsTrigger value="history">
            <History className="h-4 w-4 mr-2" />
            Zugriffshistorie
          </TabsTrigger>
        </TabsList>

        {/* Permissions Tab */}
        <TabsContent value="permissions" className="space-y-6">
          {/* Advisor Access Card */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-[#1A4D4D]" />
                    Berater-Zugriff
                  </CardTitle>
                  <CardDescription className="mt-2">
                    Verwaltung der Zugriffsrechte auf Kundendaten durch den Berater
                  </CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500">
                    {enabledCount} / {permissions.length} erlaubt
                  </div>
                  {disabledCount > 0 && (
                    <Badge
                      variant="outline"
                      className="mt-1 border-red-500/30 text-red-600"
                    >
                      {disabledCount} eingeschränkt
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Warning Alert */}
              {enabledCount < permissions.length && (
                <Alert className="border-orange-500/30 bg-orange-50">
                  <AlertCircle className="h-4 w-4 text-orange-600" />
                  <AlertTitle className="text-orange-900">
                    Eingeschränkter Zugriff
                  </AlertTitle>
                  <AlertDescription className="text-orange-800">
                    Der Kunde hat den Zugriff auf einige Daten eingeschränkt. Sie können Zugriff für
                    gesperrte Bereiche anfragen.
                  </AlertDescription>
                </Alert>
              )}

              {/* Permission List */}
              <div className="space-y-3">
                {permissions.map((permission) => {
                  const meta = getPermissionMeta(permission.key);
                  if (!meta) return null;

                  const pendingRequest = getPendingRequest(permission.key);

                  // Filter: Family & Philanthropy only for ELITE tier
                  if ((permission.key === 'family' || permission.key === 'philanthropy') && customer.tier !== 'ELITE') {
                    return null;
                  }

                  return (
                    <div
                      key={`permission-${customer.id}-${permission.key}`}
                      className="flex items-start justify-between p-4 rounded-lg border border-gray-200 hover:border-[#1A4D4D]/30 transition-all"
                    >
                      <div className="flex items-start gap-3 flex-1">
                        <div className="text-2xl mt-0.5">{meta.icon}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="text-[#0C2D2D]">{meta.name}</h4>
                            {permission.enabled ? (
                              <Badge variant="outline" className="border-green-500/30 text-green-600 text-xs">
                                Erlaubt
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="border-red-500/30 text-red-600 text-xs">
                                Gesperrt
                              </Badge>
                            )}
                            {pendingRequest && (
                              <Badge variant="outline" className="border-orange-500/30 text-orange-600 text-xs">
                                <Clock className="h-3 w-3 mr-1" />
                                Anfrage offen
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{meta.description}</p>
                          {permission.lastModified && (
                            <p className="text-xs text-gray-400 mt-2">
                              Zuletzt geändert: {formatDate(permission.lastModified)}
                            </p>
                          )}
                          {pendingRequest && (
                            <p className="text-xs text-orange-600 mt-2">
                              Anfrage gesendet: {formatDate(pendingRequest.requestedAt)}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {/* Show "Anfragen" button if permission is disabled and no pending request */}
                        {!permission.enabled && !pendingRequest && (
                          <Button
                            size="sm"
                            onClick={() => handleRequestPermission(permission.key)}
                            className="bg-[#1A4D4D] hover:bg-[#0C2D2D]"
                          >
                            <Send className="h-4 w-4 mr-2" />
                            Anfragen
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Request History */}
          {requests.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Anfrageverlauf
                </CardTitle>
                <CardDescription>Alle Berechtigungsanfragen für diesen Kunden</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {requests
                    .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime())
                    .map(request => (
                      <div
                        key={request.id}
                        className="p-4 rounded-lg border border-gray-200 bg-gray-50"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h5 className="font-medium text-[#0C2D2D]">{request.permissionName}</h5>
                              <Badge
                                variant="outline"
                                className={
                                  request.status === 'approved'
                                    ? 'border-green-500/30 text-green-600'
                                    : request.status === 'rejected'
                                      ? 'border-red-500/30 text-red-600'
                                      : 'border-orange-500/30 text-orange-600'
                                }
                              >
                                {request.status === 'approved'
                                  ? 'Genehmigt'
                                  : request.status === 'rejected'
                                    ? 'Abgelehnt'
                                    : 'Ausstehend'}
                              </Badge>
                              {request.approvalType && (
                                <Badge variant="outline" className="text-xs">
                                  {request.approvalType === 'permanent' ? 'Dauerhaft' : 'Zeitlich begrenzt'}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{request.reason}</p>
                            <div className="flex gap-4 text-xs text-gray-500">
                              <span>Angefragt: {formatDate(request.requestedAt)}</span>
                              {request.responseAt && (
                                <span>Beantwortet: {formatDate(request.responseAt)}</span>
                              )}
                              {request.expiresAt && (
                                <span className="text-orange-600">
                                  Läuft ab: {formatDate(request.expiresAt)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <History className="h-5 w-5 text-[#1A4D4D]" />
                    Zugriffshistorie
                  </CardTitle>
                  <CardDescription className="mt-2">
                    Vollständige Aufzeichnung aller Datenzugriffe und Berechtigungsänderungen
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Filters */}
              <div className="flex gap-3">
                <div className="flex-1">
                  <Input
                    placeholder="Suche nach Bereich, Berater oder Notiz..."
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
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
                    className={historyActionFilter === 'granted' ? 'bg-[#1A4D4D] hover:bg-[#0C2D2D]' : ''}
                  >
                    Erteilt
                  </Button>
                  <Button
                    variant={historyActionFilter === 'revoked' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setHistoryActionFilter('revoked')}
                    className={historyActionFilter === 'revoked' ? 'bg-[#1A4D4D] hover:bg-[#0C2D2D]' : ''}
                  >
                    Entzogen
                  </Button>
                </div>
              </div>

              {/* History List */}
              {filteredAccessHistory.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-4xl mb-4">📋</div>
                  <h3 className="text-gray-900 mb-2">
                    Keine Einträge gefunden
                  </h3>
                  <p className="text-sm text-gray-600">
                    {historySearch || historyActionFilter !== 'all' 
                      ? 'Versuchen Sie, Ihre Suchkriterien anzupassen.' 
                      : 'Es wurden noch keine Zugriffe protokolliert.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredAccessHistory
                    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                    .map(entry => {
                      const ActionIcon = getActionIconComponent(entry.action);
                      const actionColor = getActionColorClasses(entry.action);
                      
                      return (
                        <div
                          key={entry.id}
                          className="p-4 rounded-lg border border-gray-200 hover:border-[#1A4D4D]/30 transition-all"
                        >
                          <div className="flex items-start gap-3">
                            <div className={`p-2 rounded-lg ${actionColor.bg}`}>
                              <ActionIcon className={`h-5 w-5 ${actionColor.text}`} />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h5 className="font-medium text-[#0C2D2D]">{entry.areaLabel}</h5>
                                <Badge
                                  variant="outline"
                                  className={`${actionColor.border} ${actionColor.text}`}
                                >
                                  {formatActionLabel(entry.action, 'de')}
                                </Badge>
                                {entry.initiator === 'advisor' && (
                                  <Badge variant="outline" className="text-xs">
                                    Von Berater
                                  </Badge>
                                )}
                                {entry.initiator === 'customer' && (
                                  <Badge variant="outline" className="text-xs">
                                    Von Kunde
                                  </Badge>
                                )}
                              </div>
                              {entry.note && (
                                <p className="text-sm text-gray-600 mb-2">{entry.note}</p>
                              )}
                              <div className="flex gap-4 text-xs text-gray-500">
                                <span>{formatDate(entry.timestamp)}</span>
                                {entry.advisorName && (
                                  <span>Berater: {entry.advisorName}</span>
                                )}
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
        </TabsContent>
      </Tabs>

      {/* Request Dialog */}
      <Dialog open={requestDialog.open} onOpenChange={(open) => setRequestDialog({ ...requestDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Berechtigung anfragen</DialogTitle>
            <DialogDescription>
              Fordern Sie Zugriff auf <strong>{requestDialog.permissionName}</strong> an
            </DialogDescription>
          </DialogHeader>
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
            <Button variant="outline" onClick={() => setRequestDialog({ open: false })}>
              Abbrechen
            </Button>
            <Button
              onClick={submitRequest}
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
  );
}