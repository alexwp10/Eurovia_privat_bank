import React, { useState, useEffect, useRef } from "react";
import {
  Shield,
  AlertCircle,
  Clock,
  Download,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  X,
  Mail,
  Ban,
  FileText,
  User,
  TrendingUp,
  ExternalLink,
  Database,
  Activity,
  History,
  CheckCircle2,
  XCircle,
  HelpCircle,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../ui/tabs";
import { Switch } from "../ui/switch";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Textarea } from "../ui/textarea";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "../ui/alert";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useLanguage } from "../../contexts/LanguageContext";
import {
  mockAdvisorPermissions,
  mockExternalProviders,
  mockAuditLog,
  type AdvisorPermission,
  type ExternalProvider,
  type AuditLogEntry,
} from "../../data/mockData";
import { toast } from "sonner@2.0.3";
import { addAccessHistoryEntry, getAccessHistoryForCustomer, formatActionLabel, getActionColor, getActionIcon, type AccessHistoryEntry } from "../../data/accessHistory";
import { DATA_AREAS, getDataAreaByKey, getDataAreaLabel, getDataAreasForTier, type DataAreaKey } from "../../data/dataAreas";

interface DataSharingDashboardProps {
  customerId: string;
  customerTier: string;
}

export function DataSharingDashboard({
  customerId,
  customerTier,
}: DataSharingDashboardProps) {
  const { t } = useLanguage();
  const isInitialMount = useRef(true);

  // Load permissions from localStorage or use mock data as fallback
  const loadPermissions = (): AdvisorPermission[] => {
    try {
      const stored = localStorage.getItem(`advisorPerms_${customerId}`);
      if (stored) {
        const permissions = JSON.parse(stored);
        // Filter out family and philanthropy for non-ELITE customers
        return filterPermissionsByTier(permissions, customerTier);
      }
    } catch (error) {
      console.error("Failed to load permissions from localStorage", error);
    }
    // If not in localStorage, use mock data (but don't save during render)
    const mockPerms = mockAdvisorPermissions[customerId] || [];
    const filteredPerms = filterPermissionsByTier(mockPerms, customerTier);
    return filteredPerms;
  };

  // Filter permissions based on customer tier
  const filterPermissionsByTier = (
    permissions: AdvisorPermission[],
    tier: string
  ): AdvisorPermission[] => {
    // ELITE customers get all permissions
    if (tier === 'elite' || tier === 'ELITE') {
      return permissions;
    }
    // EMERALD and GOLD customers don't get family and philanthropy
    return permissions.filter(
      (p) => p.key !== 'family' && p.key !== 'philanthropy'
    );
  };

  // Save permissions to localStorage
  const savePermissions = (perms: AdvisorPermission[]) => {
    try {
      localStorage.setItem(`advisorPerms_${customerId}`, JSON.stringify(perms));
      // Dispatch custom event for cross-component sync
      window.dispatchEvent(
        new CustomEvent("advisorPermsChanged", {
          detail: { customerId, permissions: perms },
        }),
      );
    } catch (error) {
      console.error("Failed to save permissions to localStorage", error);
    }
  };

  // State for advisor permissions
  const [advisorPerms, setAdvisorPerms] = useState<AdvisorPermission[]>(loadPermissions());

  // State for external providers
  const loadExternalProviders = (): ExternalProvider[] => {
    try {
      const stored = localStorage.getItem(`externalProviders_${customerId}`);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error("Failed to load external providers from localStorage", error);
    }
    // If not in localStorage, use mock data (but don't save during render)
    const mockProviders = mockExternalProviders[customerId] || [];
    return mockProviders;
  };

  const saveExternalProviders = (providers: ExternalProvider[]) => {
    try {
      localStorage.setItem(`externalProviders_${customerId}`, JSON.stringify(providers));
      window.dispatchEvent(new Event('externalProvidersChanged'));
    } catch (error) {
      console.error("Failed to save external providers to localStorage", error);
    }
  };

  const [externalProviders, setExternalProviders] = useState<ExternalProvider[]>(loadExternalProviders());

  // State for audit log
  const [auditLog] = useState<AuditLogEntry[]>(
    mockAuditLog[customerId] || [],
  );

  // Dialog state
  const [revokeDialog, setRevokeDialog] = useState<{
    open: boolean;
    type: "advisor" | "external";
    permission?: AdvisorPermission;
    provider?: ExternalProvider;
  }>({ open: false, type: "advisor" });

  // Add provider dialog state
  const [showAddProviderDialog, setShowAddProviderDialog] = useState(false);
  const [newProvider, setNewProvider] = useState({
    name: '',
    category: 'financial' as 'financial' | 'insurance' | 'realestate' | 'tax' | 'legal' | 'other',
    purpose: '',
    dataScope: [] as string[],
    logoUrl: '🏢',
    expiryMonths: 12,
  });
  const [newDataScope, setNewDataScope] = useState('');

  // Audit log filters
  const [auditFilter, setAuditFilter] = useState<
    "all" | "advisor" | "external"
  >("all");
  const [auditSearch, setAuditSearch] = useState("");

  // Selected audit entry for details dialog
  const [selectedAuditEntry, setSelectedAuditEntry] = useState<AuditLogEntry | null>(null);

  // Expanded provider details
  const [expandedProvider, setExpandedProvider] = useState<
    string | null
  >(null);

  // Access history state
  const [accessHistory, setAccessHistory] = useState<AccessHistoryEntry[]>([]);
  const [historySearch, setHistorySearch] = useState("");
  const [historyActionFilter, setHistoryActionFilter] = useState<AccessHistoryActionType | 'all'>('all');

  // Listen for permission changes from other components (e.g., advisor view)
  useEffect(() => {
    const handlePermissionChange = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail.customerId === customerId) {
        setAdvisorPerms(customEvent.detail.permissions);
      }
    };

    window.addEventListener('advisorPermsChanged', handlePermissionChange);
    return () => {
      window.removeEventListener('advisorPermsChanged', handlePermissionChange);
    };
  }, [customerId]);

  // Load access history
  useEffect(() => {
    const loadHistory = () => {
      const history = getAccessHistoryForCustomer(customerId);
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
  }, [customerId]);

  // Save permissions whenever they change (but not on initial mount)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    
    if (advisorPerms.length > 0) {
      savePermissions(advisorPerms);
    }
  }, [advisorPerms]);

  // Get permission metadata from central data areas
  const getPermissionInfo = (key: string) => {
    const area = getDataAreaByKey(key as DataAreaKey);
    if (area) {
      return {
        icon: area.icon,
        critical: area.critical,
      };
    }
    // Fallback for legacy keys
    return { icon: "📋", critical: false };
  };

  // Handle advisor permission toggle
  const handleAdvisorToggle = (
    permission: AdvisorPermission,
  ) => {
    if (permission.enabled) {
      // Open revoke dialog
      setRevokeDialog({
        open: true,
        type: "advisor",
        permission,
      });
    } else {
      // Enable permission
      const updatedPerms = advisorPerms.map((p) =>
        p.id === permission.id
          ? {
              ...p,
              enabled: true,
              lastModified: new Date().toISOString(),
            }
          : p,
      );
      setAdvisorPerms(updatedPerms);
      savePermissions(updatedPerms);
      
      // Add to access history
      addAccessHistoryEntry({
        customerId,
        area: permission.key,
        areaLabel: t(`fida.perm.${permission.key}`),
        action: 'granted',
        initiator: 'customer',
        note: 'Berechtigung manuell erteilt'
      });
      
      toast.success(t("fida.revoke.success"));
    }
  };

  // Handle revoke confirmation
  const confirmRevoke = () => {
    if (
      revokeDialog.type === "advisor" &&
      revokeDialog.permission
    ) {
      const updatedPerms = advisorPerms.map((p) =>
        p.id === revokeDialog.permission!.id
          ? {
              ...p,
              enabled: false,
              lastModified: new Date().toISOString(),
            }
          : p,
      );
      setAdvisorPerms(updatedPerms);
      savePermissions(updatedPerms);
      
      // Add to access history
      addAccessHistoryEntry({
        customerId,
        area: revokeDialog.permission.key,
        areaLabel: t(`fida.perm.${revokeDialog.permission.key}`),
        action: 'revoked',
        initiator: 'customer',
        note: 'Berechtigung manuell entzogen'
      });
      
      toast.success(t("fida.revoke.success"));
    } else if (
      revokeDialog.type === "external" &&
      revokeDialog.provider
    ) {
      // Revoke external provider access
      const updatedProviders = externalProviders.map((p) =>
        p.id === revokeDialog.provider!.id
          ? {
              ...p,
              status: 'revoked' as const,
            }
          : p,
      );
      setExternalProviders(updatedProviders);
      saveExternalProviders(updatedProviders);
      
      // Add to access history
      addAccessHistoryEntry({
        customerId,
        area: 'external_provider',
        areaLabel: revokeDialog.provider.name,
        action: 'revoked',
        initiator: 'customer',
        note: `Zugriff für externen Anbieter widerrufen`
      });
      
      toast.success(t("fida.revoke.success"));
    }
    setRevokeDialog({ open: false, type: "advisor" });
  };

  // Handle add provider
  const handleAddProvider = () => {
    if (!newProvider.name.trim() || !newProvider.purpose.trim() || newProvider.dataScope.length === 0) {
      toast.error('Bitte füllen Sie alle Pflichtfelder aus');
      return;
    }

    const provider: ExternalProvider = {
      id: `provider_${Date.now()}`,
      name: newProvider.name,
      category: newProvider.category,
      status: 'active',
      grantedDate: new Date().toISOString(),
      expiryDate: new Date(Date.now() + newProvider.expiryMonths * 30 * 24 * 60 * 60 * 1000).toISOString(),
      purpose: newProvider.purpose,
      dataScope: newProvider.dataScope,
      accessFrequency: 'On-demand',
      logoUrl: newProvider.logoUrl,
    };

    const updatedProviders = [...externalProviders, provider];
    setExternalProviders(updatedProviders);
    saveExternalProviders(updatedProviders);

    // Add to contracts in localStorage
    const contractsKey = `contracts_${customerId}`;
    const existingContracts = JSON.parse(localStorage.getItem(contractsKey) || '[]');
    const newContract = {
      id: `contract_${Date.now()}`,
      providerId: provider.id,
      name: `Datenfreigabe-Vertrag: ${provider.name}`,
      type: 'Datenfreigabe',
      partner: provider.name,
      startDate: provider.grantedDate,
      endDate: provider.expiryDate,
      status: 'Aktiv',
      value: 'N/A',
      description: provider.purpose,
      category: provider.category,
      createdAt: new Date().toISOString(),
    };
    existingContracts.push(newContract);
    localStorage.setItem(contractsKey, JSON.stringify(existingContracts));
    window.dispatchEvent(new Event('contractsChanged'));

    // Add to access history
    addAccessHistoryEntry({
      customerId,
      area: 'external_provider',
      areaLabel: provider.name,
      action: 'granted',
      initiator: 'customer',
      note: `Neuer externer Anbieter hinzugefügt: ${provider.name}`
    });

    // Reset form
    setNewProvider({
      name: '',
      category: 'financial',
      purpose: '',
      dataScope: [],
      logoUrl: '🏢',
      expiryMonths: 12,
    });
    setNewDataScope('');
    setShowAddProviderDialog(false);
    toast.success(`${provider.name} wurde erfolgreich hinzugefügt`);
  };

  // Handle cancel provider (terminate contract)
  const handleCancelProvider = (provider: ExternalProvider) => {
    const updatedProviders = externalProviders.map((p) =>
      p.id === provider.id
        ? {
            ...p,
            status: 'revoked' as const,
          }
        : p,
    );
    setExternalProviders(updatedProviders);
    saveExternalProviders(updatedProviders);

    // Update contract status
    const contractsKey = `contracts_${customerId}`;
    const existingContracts = JSON.parse(localStorage.getItem(contractsKey) || '[]');
    const updatedContracts = existingContracts.map((contract: any) =>
      contract.providerId === provider.id
        ? { ...contract, status: 'Gekündigt' }
        : contract
    );
    localStorage.setItem(contractsKey, JSON.stringify(updatedContracts));
    window.dispatchEvent(new Event('contractsChanged'));

    // Add to access history
    addAccessHistoryEntry({
      customerId,
      area: 'external_provider',
      areaLabel: provider.name,
      action: 'revoked',
      initiator: 'customer',
      note: `Vertrag mit ${provider.name} gekündigt`
    });

    toast.success(`Vertrag mit ${provider.name} wurde gekündigt`);
  };

  // Add data scope item
  const handleAddDataScope = () => {
    if (newDataScope && !newProvider.dataScope.includes(newDataScope)) {
      setNewProvider({
        ...newProvider,
        dataScope: [...newProvider.dataScope, newDataScope]
      });
      setNewDataScope('');
    }
  };

  // Remove data scope item
  const handleRemoveDataScope = (scope: string) => {
    setNewProvider({
      ...newProvider,
      dataScope: newProvider.dataScope.filter(s => s !== scope)
    });
  };

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/10 text-green-600 border-green-500/20";
      case "expired":
        return "bg-red-500/10 text-red-600 border-red-500/20";
      case "revoked":
        return "bg-gray-500/10 text-gray-600 border-gray-500/20";
      default:
        return "bg-gray-500/10 text-gray-600 border-gray-500/20";
    }
  };

  // Get category color
  const getCategoryColor = (category: string) => {
    switch (category) {
      case "tax":
        return "bg-blue-500/10 text-blue-600 border-blue-500/20";
      case "analytics":
        return "bg-purple-500/10 text-purple-600 border-purple-500/20";
      case "realestate":
        return "bg-orange-500/10 text-orange-600 border-orange-500/20";
      case "crypto":
        return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20";
      case "esg":
        return "bg-green-500/10 text-green-600 border-green-500/20";
      case "accounting":
        return "bg-indigo-500/10 text-indigo-600 border-indigo-500/20";
      default:
        return "bg-gray-500/10 text-gray-600 border-gray-500/20";
    }
  };

  // Check if expiring soon (within 30 days)
  const isExpiringSoon = (expiryDate: string) => {
    const expiry = new Date(expiryDate);
    const now = new Date();
    const daysUntilExpiry = Math.floor(
      (expiry.getTime() - now.getTime()) /
        (1000 * 60 * 60 * 24),
    );
    return daysUntilExpiry > 0 && daysUntilExpiry <= 30;
  };

  // Get days until expiry
  const getDaysUntilExpiry = (expiryDate: string) => {
    const expiry = new Date(expiryDate);
    const now = new Date();
    return Math.floor(
      (expiry.getTime() - now.getTime()) /
        (1000 * 60 * 60 * 24),
    );
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("de-DE", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Filter audit log
  const filteredAuditLog = auditLog.filter((entry) => {
    if (
      auditFilter !== "all" &&
      entry.providerType !== auditFilter
    )
      return false;
    if (
      auditSearch &&
      !entry.provider
        .toLowerCase()
        .includes(auditSearch.toLowerCase()) &&
      !entry.dataAccessed.some((d) =>
        d.toLowerCase().includes(auditSearch.toLowerCase()),
      )
    ) {
      return false;
    }
    return true;
  });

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

  // Count enabled/disabled permissions
  const enabledCount = advisorPerms.filter(
    (p) => p.enabled,
  ).length;
  const totalCount = advisorPerms.length;

  // Count active external providers
  const activeExternalCount = externalProviders.filter(
    (p) => p.status === "active",
  ).length;
  const expiringSoonCount = externalProviders.filter(
    (p) =>
      p.status === "active" && isExpiringSoon(p.expiryDate),
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-[#0C2D2D] flex items-center gap-3">
          <Shield className="h-8 w-8 text-[#1A4D4D]" />
          {t("fida.title")}
        </h1>
        <p className="text-gray-600 mt-2">
          {t("fida.subtitle")}
        </p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="permissions" className="space-y-6">
        <TabsList className="bg-[#F5F5F5]">
          <TabsTrigger value="permissions">
            {t("fida.tabs.permissions")}
          </TabsTrigger>
          <TabsTrigger value="auditLog">
            {t("fida.tabs.auditLog")}
          </TabsTrigger>
          <TabsTrigger value="history">
            <History className="h-4 w-4 mr-2" />
            Berechtigungshistorie
          </TabsTrigger>
          <TabsTrigger value="settings">
            {t("fida.tabs.settings")}
          </TabsTrigger>
        </TabsList>

        {/* Permissions Tab */}
        <TabsContent value="permissions" className="space-y-6">
          {/* Advisor Permissions Section */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-[#1A4D4D]" />
                    {t("fida.advisor.title")}
                  </CardTitle>
                  <CardDescription className="mt-2">
                    {t("fida.advisor.subtitle")}
                  </CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500">
                    {enabledCount} / {totalCount}{" "}
                    {t("fida.advisor.allEnabled").toLowerCase()}
                  </div>
                  {enabledCount < totalCount && (
                    <Badge
                      variant="outline"
                      className="mt-1 border-orange-500/30 text-orange-600"
                    >
                      {t("fida.advisor.someRestricted")}
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Warning Alert */}
              {enabledCount < totalCount && (
                <Alert className="border-orange-500/30 bg-orange-50">
                  <AlertCircle className="h-4 w-4 text-orange-600" />
                  <AlertTitle className="text-orange-900">
                    {t("fida.advisor.warningTitle")}
                  </AlertTitle>
                  <AlertDescription className="text-orange-800">
                    {t("fida.advisor.warningMessage")}
                  </AlertDescription>
                </Alert>
              )}

              {/* Permission List */}
              <div className="space-y-3">
                {advisorPerms.map((permission) => (
                  <div
                    key={permission.id}
                    className="flex items-start justify-between p-4 rounded-lg border border-gray-200 hover:border-[#1A4D4D]/30 transition-all"
                  >
                    <div className="flex items-start gap-3 flex-1">
                      <div className="text-2xl mt-0.5">
                        {getPermissionInfo(permission.key).icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-[#0C2D2D]">
                            {t(`fida.perm.${permission.key}`)}
                          </h4>
                          {getPermissionInfo(permission.key).critical && (
                            <Badge
                              variant="outline"
                              className="border-blue-500/30 text-blue-600 text-xs"
                            >
                              Critical
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {t(
                            `fida.perm.${permission.key}.desc`,
                          )}
                        </p>
                        {permission.lastModified && (
                          <p className="text-xs text-gray-400 mt-2">
                            Zuletzt geändert:{" "}
                            {formatDate(
                              permission.lastModified,
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                    <Switch
                      checked={permission.enabled}
                      onCheckedChange={() =>
                        handleAdvisorToggle(permission)
                      }
                      className="data-[state=checked]:bg-[#1A4D4D]"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* External Providers Section */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    🌐 {t("fida.external.title")}
                  </CardTitle>
                  <CardDescription className="mt-2">
                    {t("fida.external.subtitle")}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-sm text-gray-500">
                      {activeExternalCount}{" "}
                      {t("fida.external.active").toLowerCase()}
                    </div>
                    {expiringSoonCount > 0 && (
                      <Badge
                        variant="outline"
                        className="mt-1 border-yellow-500/30 text-yellow-600"
                      >
                        {expiringSoonCount}{" "}
                        {t(
                          "fida.status.expiresSoon",
                        ).toLowerCase()}
                      </Badge>
                    )}
                  </div>
                  <Button 
                    onClick={() => setShowAddProviderDialog(true)}
                    className="bg-[#1A4D4D] hover:bg-[#0C2D2D]"
                    size="sm"
                  >
                    {t("fida.external.addNew")}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {externalProviders.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-4xl mb-4">🔌</div>
                  <h3 className="text-gray-900 mb-2">
                    {t("fida.external.noProviders")}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    {t("fida.external.noProvidersDesc")}
                  </p>
                  <Button 
                    onClick={() => setShowAddProviderDialog(true)}
                    className="bg-[#1A4D4D] hover:bg-[#0C2D2D]"
                  >
                    {t("fida.external.addNew")}
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {externalProviders.map((provider) => {
                    const isExpanded =
                      expandedProvider === provider.id;
                    const daysUntilExpiry = getDaysUntilExpiry(
                      provider.expiryDate,
                    );

                    return (
                      <div
                        key={provider.id}
                        className="rounded-lg border border-gray-200 overflow-hidden"
                      >
                        <div className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-3 flex-1">
                              <div className="text-3xl">
                                {provider.logoUrl}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="text-[#0C2D2D]">
                                    {provider.name}
                                  </h4>
                                  <Badge
                                    variant="outline"
                                    className={getStatusColor(
                                      provider.status,
                                    )}
                                  >
                                    {t(
                                      `fida.status.${provider.status}`,
                                    )}
                                  </Badge>
                                  <Badge
                                    variant="outline"
                                    className={getCategoryColor(
                                      provider.category,
                                    )}
                                  >
                                    {t(
                                      `fida.category.${provider.category}`,
                                    )}
                                  </Badge>
                                </div>

                                {provider.status === "active" &&
                                  isExpiringSoon(
                                    provider.expiryDate,
                                  ) && (
                                    <Badge
                                      variant="outline"
                                      className="border-yellow-500/30 text-yellow-600 text-xs mb-2"
                                    >
                                      <Clock className="h-3 w-3 mr-1" />
                                      {t(
                                        "fida.status.expiresIn",
                                      )}{" "}
                                      {daysUntilExpiry}{" "}
                                      {t("fida.status.days")}
                                    </Badge>
                                  )}

                                <p className="text-sm text-gray-600 mb-2">
                                  {provider.purpose}
                                </p>

                                <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-gray-500">
                                  <div>
                                    <span className="font-medium">
                                      {t(
                                        "fida.provider.grantedDate",
                                      )}
                                      :
                                    </span>{" "}
                                    {formatDate(
                                      provider.grantedDate,
                                    )}
                                  </div>
                                  <div>
                                    <span className="font-medium">
                                      {t(
                                        "fida.provider.expiryDate",
                                      )}
                                      :
                                    </span>{" "}
                                    {formatDate(
                                      provider.expiryDate,
                                    )}
                                  </div>
                                  {provider.lastAccess && (
                                    <div>
                                      <span className="font-medium">
                                        {t(
                                          "fida.provider.lastAccess",
                                        )}
                                        :
                                      </span>{" "}
                                      {formatDate(
                                        provider.lastAccess,
                                      )}
                                    </div>
                                  )}
                                  <div>
                                    <span className="font-medium">
                                      {t(
                                        "fida.provider.frequency",
                                      )}
                                      :
                                    </span>{" "}
                                    {provider.accessFrequency}
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 ml-4">
                              {provider.status === "active" && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleCancelProvider(provider)}
                                    className="border-red-500/30 text-red-600 hover:bg-red-50"
                                  >
                                    Kündigen
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      setRevokeDialog({
                                        open: true,
                                        type: "external",
                                        provider,
                                      })
                                    }
                                    className="border-orange-500/30 text-orange-600 hover:bg-orange-50"
                                  >
                                    {t("fida.provider.revoke")}
                                  </Button>
                                  {isExpiringSoon(
                                    provider.expiryDate,
                                  ) && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="border-[#1A4D4D]/30 text-[#1A4D4D] hover:bg-[#1A4D4D]/5"
                                    >
                                      {t("fida.provider.renew")}
                                    </Button>
                                  )}
                                </>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  setExpandedProvider(
                                    isExpanded
                                      ? null
                                      : provider.id,
                                  )
                                }
                              >
                                {isExpanded ? (
                                  <ChevronUp className="h-4 w-4" />
                                ) : (
                                  <ChevronDown className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </div>
                        </div>

                        {/* Expanded Details */}
                        {isExpanded && (
                          <div className="border-t border-gray-200 bg-gray-50 p-4 space-y-3">
                            <div>
                              <h5 className="text-sm font-medium text-gray-900 mb-2">
                                {t("fida.provider.dataScope")}
                              </h5>
                              <div className="flex flex-wrap gap-2">
                                {provider.dataScope.map(
                                  (scope, idx) => {
                                    const area = getDataAreaByKey(scope as DataAreaKey);
                                    return (
                                      <Badge
                                        key={idx}
                                        variant="outline"
                                        className="bg-white text-xs"
                                      >
                                        {area?.icon} {area?.labelDe || scope}
                                      </Badge>
                                    );
                                  },
                                )}
                              </div>
                            </div>
                            <div>
                              <h5 className="text-sm font-medium text-gray-900 mb-1">
                                {t("fida.provider.purpose")}
                              </h5>
                              <p className="text-sm text-gray-600">
                                {provider.purpose}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audit Log Tab */}
        <TabsContent value="auditLog" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    📋 {t("fida.audit.title")}
                  </CardTitle>
                  <CardDescription className="mt-2">
                    {t("fida.audit.subtitle")}
                  </CardDescription>
                </div>
                <Button variant="outline" className="gap-2">
                  <Download className="h-4 w-4" />
                  {t("fida.audit.export")}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Filters */}
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder={t(
                      "fida.audit.searchPlaceholder",
                    )}
                    value={auditSearch}
                    onChange={(e) =>
                      setAuditSearch(e.target.value)
                    }
                    className="pl-10"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant={
                      auditFilter === "all"
                        ? "default"
                        : "outline"
                    }
                    size="sm"
                    onClick={() => setAuditFilter("all")}
                    className={
                      auditFilter === "all"
                        ? "bg-[#1A4D4D] hover:bg-[#0C2D2D]"
                        : ""
                    }
                  >
                    {t("fida.audit.filterAll")}
                  </Button>
                  <Button
                    variant={
                      auditFilter === "advisor"
                        ? "default"
                        : "outline"
                    }
                    size="sm"
                    onClick={() => setAuditFilter("advisor")}
                    className={
                      auditFilter === "advisor"
                        ? "bg-[#1A4D4D] hover:bg-[#0C2D2D]"
                        : ""
                    }
                  >
                    {t("fida.audit.filterAdvisor")}
                  </Button>
                  <Button
                    variant={
                      auditFilter === "external"
                        ? "default"
                        : "outline"
                    }
                    size="sm"
                    onClick={() => setAuditFilter("external")}
                    className={
                      auditFilter === "external"
                        ? "bg-[#1A4D4D] hover:bg-[#0C2D2D]"
                        : ""
                    }
                  >
                    {t("fida.audit.filterExternal")}
                  </Button>
                </div>
              </div>

              {/* Audit Table */}
              {filteredAuditLog.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-4xl mb-4">📊</div>
                  <h3 className="text-gray-900 mb-2">
                    {t("fida.empty.noAuditLog")}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {t("fida.empty.noAuditLogDesc")}
                  </p>
                </div>
              ) : (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead>
                          {t("fida.audit.col.timestamp")}
                        </TableHead>
                        <TableHead>
                          {t("fida.audit.col.provider")}
                        </TableHead>
                        <TableHead>
                          {t("fida.audit.col.action")}
                        </TableHead>
                        <TableHead>
                          {t("fida.audit.col.dataAccessed")}
                        </TableHead>
                        <TableHead>
                          {t("fida.audit.col.purpose")}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredAuditLog.map((entry) => (
                        <TableRow 
                          key={entry.id}
                          className="cursor-pointer hover:bg-gray-50 transition-colors"
                          onClick={() => setSelectedAuditEntry(entry)}
                        >
                          <TableCell className="text-sm">
                            {formatDate(entry.timestamp)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span>{entry.provider}</span>
                              <Badge
                                variant="outline"
                                className={
                                  entry.providerType ===
                                  "advisor"
                                    ? "border-blue-500/30 text-blue-600"
                                    : "border-purple-500/30 text-purple-600"
                                }
                              >
                                {entry.providerType ===
                                "advisor"
                                  ? t(
                                      "fida.audit.filterAdvisor",
                                    )
                                  : t(
                                      "fida.audit.filterExternal",
                                    )}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={
                                entry.action === "access"
                                  ? "border-green-500/30 text-green-600"
                                  : entry.action === "revoked"
                                    ? "border-red-500/30 text-red-600"
                                    : "border-gray-500/30 text-gray-600"
                              }
                            >
                              {t(
                                `fida.audit.action.${entry.action}`,
                              )}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            <div className="max-w-xs">
                              {entry.dataAccessed.join(", ")}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-gray-600">
                            {entry.purpose}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <History className="h-5 w-5 text-[#1A4D4D]" />
                    Berechtigungshistorie
                  </CardTitle>
                  <CardDescription className="mt-2">
                    Vollständige Übersicht aller Berechtigungsänderungen
                  </CardDescription>
                </div>
                <Button variant="outline" className="gap-2">
                  <Download className="h-4 w-4" />
                  {t("fida.history.export")}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Filters */}
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Suche nach Bereich, Berater oder Notiz..."
                    value={historySearch}
                    onChange={(e) =>
                      setHistorySearch(e.target.value)
                    }
                    className="pl-10"
                  />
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
                                  {entry.areaLabel}
                                </h4>
                                <div className="flex items-center gap-2 mb-2">
                                  <Badge
                                    variant="outline"
                                    className={getActionColor(entry.action)}
                                  >
                                    {formatActionLabel(entry.action, 'de')}
                                  </Badge>
                                  <Badge
                                    variant="outline"
                                    className={
                                      entry.initiator === 'customer'
                                        ? 'border-purple-500/30 text-purple-600'
                                        : 'border-blue-500/30 text-blue-600'
                                    }
                                  >
                                    {entry.initiator === 'customer' ? 'Sie' : entry.advisorName || 'Berater'}
                                  </Badge>
                                </div>
                                {entry.note && (
                                  <p className="text-sm text-gray-600 mt-2">
                                    {entry.note}
                                  </p>
                                )}
                                {entry.advisorName && entry.action === 'requested' && (
                                  <p className="text-sm text-gray-600 mt-2">
                                    Anfrage von <strong>{entry.advisorName}</strong>
                                  </p>
                                )}
                              </div>
                              <div className="text-sm text-gray-500 text-right flex-shrink-0">
                                {formatDate(entry.timestamp)}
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
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>
                ⚙️ {t("fida.settings.title")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Tier Info */}
              <div className="rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/5 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-[#0C2D2D]">
                      {t(
                        `fida.tier.${customerTier.toLowerCase()}`,
                      )}
                    </h4>
                  </div>
                  <Badge
                    variant="outline"
                    className="border-[#D4AF37] text-[#D4AF37] text-lg px-4 py-1"
                  >
                    {customerTier}
                  </Badge>
                </div>
              </div>

              {/* Notification Settings */}
              <div className="space-y-4">
                <h4 className="font-medium text-[#0C2D2D]">
                  {t("fida.settings.notifications")}
                </h4>

                <div className="flex items-start justify-between p-4 rounded-lg border border-gray-200">
                  <div className="flex-1">
                    <h5 className="font-medium text-[#0C2D2D]">
                      {t("fida.settings.notifyExpiry")}
                    </h5>
                    <p className="text-sm text-gray-600 mt-1">
                      {t("fida.settings.notifyExpiryDesc")}
                    </p>
                  </div>
                  <Switch
                    className="data-[state=checked]:bg-[#1A4D4D]"
                    defaultChecked
                  />
                </div>

                <div className="flex items-start justify-between p-4 rounded-lg border border-gray-200">
                  <div className="flex-1">
                    <h5 className="font-medium text-[#0C2D2D]">
                      {t("fida.settings.notifyAccess")}
                    </h5>
                    <p className="text-sm text-gray-600 mt-1">
                      {t("fida.settings.notifyAccessDesc")}
                    </p>
                  </div>
                  <Switch className="data-[state=checked]:bg-[#1A4D4D]" />
                </div>

                <div className="flex items-start justify-between p-4 rounded-lg border border-gray-200">
                  <div className="flex-1">
                    <h5 className="font-medium text-[#0C2D2D]">
                      {t("fida.settings.autoRenew")}
                    </h5>
                    <p className="text-sm text-gray-600 mt-1">
                      {t("fida.settings.autoRenewDesc")}
                    </p>
                  </div>
                  <Switch
                    className="data-[state=checked]:bg-[#1A4D4D]"
                    defaultChecked
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Revoke Confirmation Dialog */}
      <AlertDialog
        open={revokeDialog.open}
        onOpenChange={(open) =>
          setRevokeDialog({ ...revokeDialog, open })
        }
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("fida.revoke.title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {revokeDialog.type === "advisor" &&
              revokeDialog.permission
                ? t("fida.revoke.advisor.message").replace(
                    "{permission}",
                    t(
                      `fida.perm.${revokeDialog.permission.key}`,
                    ),
                  )
                : revokeDialog.provider
                  ? t("fida.revoke.external.message").replace(
                      "{provider}",
                      revokeDialog.provider.name,
                    )
                  : ""
            }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t("fida.revoke.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRevoke}
              className="bg-red-600 hover:bg-red-700"
            >
              {t("fida.revoke.confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Audit Entry Details Dialog */}
      <AlertDialog
        open={selectedAuditEntry !== null}
        onOpenChange={(open) => !open && setSelectedAuditEntry(null)}
      >
        <AlertDialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedAuditEntry && (
            <>
              <AlertDialogHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <AlertDialogTitle className="text-xl">
                      Zugriffs-Details
                    </AlertDialogTitle>
                    <AlertDialogDescription className="mt-2">
                      Vollständige Informationen über diesen Datenzugriff
                    </AlertDialogDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedAuditEntry(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </AlertDialogHeader>

              <div className="space-y-4 my-4">
                {/* Provider Info */}
                <div className="p-4 bg-gray-50 rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-[#0C2D2D] flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Anbieter
                    </h4>
                    <Badge
                      variant="outline"
                      className={
                        selectedAuditEntry.providerType === "advisor"
                          ? "border-blue-500/30 text-blue-600"
                          : "border-purple-500/30 text-purple-600"
                      }
                    >
                      {selectedAuditEntry.providerType === "advisor"
                        ? "Berater"
                        : "Extern"}
                    </Badge>
                  </div>
                  <div className="text-lg font-medium">
                    {selectedAuditEntry.provider}
                  </div>
                  
                  {/* Access Stats */}
                  {selectedAuditEntry.accessCount && (
                    <div className="flex items-center gap-6 pt-2 border-t">
                      <div>
                        <p className="text-xs text-gray-500">Zugriffe gesamt</p>
                        <p className="text-xl font-semibold text-[#1A4D4D]">
                          {selectedAuditEntry.accessCount}
                        </p>
                      </div>
                      {selectedAuditEntry.ipAddress && (
                        <div>
                          <p className="text-xs text-gray-500">IP-Adresse</p>
                          <p className="text-sm font-mono">{selectedAuditEntry.ipAddress}</p>
                        </div>
                      )}
                    </div>
                  )}
                  {selectedAuditEntry.deviceInfo && (
                    <div className="text-xs text-gray-600 flex items-center gap-1">
                      <Database className="h-3 w-3" />
                      {selectedAuditEntry.deviceInfo}
                    </div>
                  )}
                </div>

                {/* Timeline info */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-white border rounded-lg">
                    <p className="text-sm text-gray-500 mb-1 flex items-center gap-2">
                      <Clock className="h-3 w-3" />
                      Zeitstempel
                    </p>
                    <p className="font-medium">
                      {formatDate(selectedAuditEntry.timestamp)}
                    </p>
                  </div>
                  <div className="p-3 bg-white border rounded-lg">
                    <p className="text-sm text-gray-500 mb-1 flex items-center gap-2">
                      <Activity className="h-3 w-3" />
                      Aktion
                    </p>
                    <Badge
                      variant="outline"
                      className={
                        selectedAuditEntry.action === "access"
                          ? "border-green-500/30 text-green-600"
                          : selectedAuditEntry.action === "revoked"
                            ? "border-red-500/30 text-red-600"
                            : "border-gray-500/30 text-gray-600"
                      }
                    >
                      {t(`fida.audit.action.${selectedAuditEntry.action}`)}
                    </Badge>
                  </div>
                </div>

                {/* Access Pattern Graph */}
                {selectedAuditEntry.accessCount && selectedAuditEntry.accessCount > 10 && (
                  <div className="p-4 bg-white border rounded-lg">
                    <h4 className="font-medium text-[#0C2D2D] mb-3 flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Zugriffsmuster (letzte 7 Tage)
                    </h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart
                        data={[
                          { date: 'Mo', zugriffe: Math.floor(selectedAuditEntry.accessCount * 0.12) },
                          { date: 'Di', zugriffe: Math.floor(selectedAuditEntry.accessCount * 0.15) },
                          { date: 'Mi', zugriffe: Math.floor(selectedAuditEntry.accessCount * 0.14) },
                          { date: 'Do', zugriffe: Math.floor(selectedAuditEntry.accessCount * 0.16) },
                          { date: 'Fr', zugriffe: Math.floor(selectedAuditEntry.accessCount * 0.18) },
                          { date: 'Sa', zugriffe: Math.floor(selectedAuditEntry.accessCount * 0.13) },
                          { date: 'So', zugriffe: Math.floor(selectedAuditEntry.accessCount * 0.12) },
                        ]}
                        margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
                        <YAxis stroke="#6b7280" fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#fff',
                            border: '1px solid #e5e7eb',
                            borderRadius: '6px',
                            fontSize: '12px'
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="zugriffe"
                          stroke="#1A4D4D"
                          strokeWidth={2}
                          dot={{ fill: '#1A4D4D', r: 4 }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {/* Detailed Access - with categories and links */}
                {selectedAuditEntry.detailedAccess && selectedAuditEntry.detailedAccess.length > 0 ? (
                  <div className="space-y-3">
                    <h4 className="font-medium text-[#0C2D2D] flex items-center gap-2">
                      <Database className="h-4 w-4" />
                      Detaillierte Datenzugriffe
                    </h4>
                    {selectedAuditEntry.detailedAccess.map((access, idx) => (
                      <div key={idx} className="p-4 bg-white border rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <h5 className="font-medium text-gray-900">{access.category}</h5>
                          {access.link && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="gap-2 text-[#1A4D4D]"
                              onClick={() => {
                                toast.info(`Navigiere zu ${access.category}...`);
                                setSelectedAuditEntry(null);
                              }}
                            >
                              <ExternalLink className="h-3 w-3" />
                              Zum Bereich
                            </Button>
                          )}
                        </div>
                        <div className="space-y-2">
                          {access.items.map((item, itemIdx) => (
                            <div
                              key={itemIdx}
                              className="flex items-center gap-2 text-sm text-gray-700 py-1.5 px-3 bg-gray-50 rounded"
                            >
                              <div className="w-1.5 h-1.5 rounded-full bg-[#1A4D4D]" />
                              {item}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  /* Fallback: General Data Accessed */
                  <div>
                    <p className="text-sm text-gray-500 mb-2 flex items-center gap-2">
                      <Shield className="h-3 w-3" />
                      Zugriff auf Daten
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedAuditEntry.dataAccessed.map((data, idx) => (
                        <Badge key={idx} variant="outline" className="bg-white">
                          {data}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Purpose */}
                <div>
                  <p className="text-sm text-gray-500 mb-1">Zweck</p>
                  <p className="text-sm text-gray-700 p-3 bg-white border rounded-lg">
                    {selectedAuditEntry.purpose}
                  </p>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t space-y-3">
                  <h4 className="font-medium text-[#0C2D2D]">Aktionen</h4>
                  
                  {selectedAuditEntry.action === "access" && (
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        variant="outline"
                        className="gap-2 border-red-500/30 text-red-600 hover:bg-red-50"
                        onClick={() => {
                          toast.success("Zugriff wurde erfolgreich widerrufen");
                          setSelectedAuditEntry(null);
                        }}
                      >
                        <Ban className="h-4 w-4" />
                        Zugriff widerrufen
                      </Button>
                      <Button
                        variant="outline"
                        className="gap-2 border-[#1A4D4D]/30 text-[#1A4D4D] hover:bg-[#1A4D4D]/5"
                        onClick={() => {
                          toast.success("Support-Nachricht wurde gesendet");
                        }}
                      >
                        <Mail className="h-4 w-4" />
                        Berater kontaktieren
                      </Button>
                    </div>
                  )}

                  {selectedAuditEntry.action !== "access" && (
                    <Button
                      variant="outline"
                      className="w-full gap-2 border-[#1A4D4D]/30 text-[#1A4D4D] hover:bg-[#1A4D4D]/5"
                      onClick={() => {
                        toast.success("Support-Nachricht wurde gesendet");
                      }}
                    >
                      <Mail className="h-4 w-4" />
                      Berater kontaktieren
                    </Button>
                  )}
                </div>
              </div>

              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setSelectedAuditEntry(null)}>
                  Schließen
                </AlertDialogCancel>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>

      {/* Add Provider Dialog */}
      <Dialog open={showAddProviderDialog} onOpenChange={setShowAddProviderDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              🌐 Neuen Drittanbieter hinzufügen
            </DialogTitle>
            <DialogDescription>
              Fügen Sie einen neuen externen Dienstleister hinzu, dem Sie Zugriff auf bestimmte Finanzdaten gewähren möchten.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Provider Name */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Anbietername <span className="text-red-500">*</span>
              </label>
              <Input
                value={newProvider.name}
                onChange={(e) => setNewProvider({ ...newProvider, name: e.target.value })}
                placeholder="z.B. Steuerberater Schmidt & Partner"
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Kategorie <span className="text-red-500">*</span>
              </label>
              <select
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                value={newProvider.category}
                onChange={(e) => setNewProvider({ ...newProvider, category: e.target.value as any })}
              >
                <option value="financial">Finanzdienstleister</option>
                <option value="insurance">Versicherung</option>
                <option value="realestate">Immobilien</option>
                <option value="tax">Steuern</option>
                <option value="legal">Recht</option>
                <option value="other">Sonstige</option>
              </select>
            </div>

            {/* Logo Icon */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Icon/Logo
              </label>
              <div className="flex gap-2">
                {['🏢', '🏦', '📊', '💼', '🔐', '⚖️', '🏠', '💰', '📈', '🌐'].map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setNewProvider({ ...newProvider, logoUrl: icon })}
                    className={`text-2xl p-2 border rounded-md hover:bg-gray-100 ${
                      newProvider.logoUrl === icon ? 'border-[#1A4D4D] bg-[#1A4D4D]/10' : 'border-gray-300'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            {/* Purpose */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Zweck der Datenfreigabe <span className="text-red-500">*</span>
              </label>
              <Textarea
                value={newProvider.purpose}
                onChange={(e) => setNewProvider({ ...newProvider, purpose: e.target.value })}
                placeholder="Beschreiben Sie den Zweck der Datenfreigabe..."
                rows={3}
              />
            </div>

            {/* Data Scope */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Freigegebene Datenbereiche <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                <select
                  className="flex-1 border border-gray-300 rounded-md px-3 py-2"
                  value={newDataScope}
                  onChange={(e) => setNewDataScope(e.target.value)}
                >
                  <option value="">Datenbereich auswählen...</option>
                  {getDataAreasForTier(customerTier)
                    .filter(area => !newProvider.dataScope.includes(area.key))
                    .map((area) => (
                      <option key={area.key} value={area.key}>
                        {area.icon} {area.labelDe}
                      </option>
                    ))}
                </select>
                <Button
                  type="button"
                  onClick={handleAddDataScope}
                  variant="outline"
                  className="whitespace-nowrap"
                  disabled={!newDataScope}
                >
                  Hinzufügen
                </Button>
              </div>
              {newProvider.dataScope.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {newProvider.dataScope.map((scope, idx) => {
                    const area = getDataAreaByKey(scope as DataAreaKey);
                    return (
                      <Badge
                        key={idx}
                        variant="outline"
                        className="gap-1"
                      >
                        {area?.icon} {area?.labelDe || scope}
                        <button
                          type="button"
                          onClick={() => handleRemoveDataScope(scope)}
                          className="ml-1 hover:text-red-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Expiry Duration */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Gültigkeitsdauer
              </label>
              <select
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                value={newProvider.expiryMonths}
                onChange={(e) => setNewProvider({ ...newProvider, expiryMonths: parseInt(e.target.value) })}
              >
                <option value="3">3 Monate</option>
                <option value="6">6 Monate</option>
                <option value="12">12 Monate</option>
                <option value="24">24 Monate</option>
                <option value="36">36 Monate</option>
              </select>
            </div>

            {/* Info Alert */}
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Wichtiger Hinweis</AlertTitle>
              <AlertDescription>
                Durch das Hinzufügen eines Drittanbieters gewähren Sie diesem Zugriff auf die ausgewählten Datenbereiche. 
                Ein entsprechender Vertrag wird automatisch erstellt und unter "Dokumente → Verträge" angezeigt.
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowAddProviderDialog(false);
                setNewProvider({
                  name: '',
                  category: 'financial',
                  purpose: '',
                  dataScope: [],
                  logoUrl: '🏢',
                  expiryMonths: 12,
                });
                setNewDataScope('');
              }}
            >
              Abbrechen
            </Button>
            <Button
              onClick={handleAddProvider}
              className="bg-[#1A4D4D] hover:bg-[#0C2D2D]"
              disabled={!newProvider.name.trim() || !newProvider.purpose.trim() || newProvider.dataScope.length === 0}
            >
              Drittanbieter hinzufügen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}