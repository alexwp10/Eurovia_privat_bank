import React, { useState, useEffect } from 'react';
import { Users, Crown, Shield, Lock, Clock, AlertCircle, CheckCircle2, TrendingUp, Wallet, Bell, XCircle, Check, Send, History, Eye } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { Button } from '../ui/button';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { toast } from 'sonner@2.0.3';
import type { Customer } from '../../App';
import { familyRelations, mockFamilyPermissions, mockCustomers, type FamilyPermission, type FamilyRelation, type FamilyPermissionRequest } from '../../data/mockData';
import { DATA_AREAS } from '../../data/dataAreas';
import { getFamilyPermissionRequests, updateFamilyPermissionRequest } from '../../data/familyPermissionRequests';

interface FamilyDashboardProps {
  customer: Customer;
}

export function FamilyDashboard({ customer }: FamilyDashboardProps) {
  const [isParent, setIsParent] = useState(false);
  const [isChild, setIsChild] = useState(false);
  const [familyMembers, setFamilyMembers] = useState<FamilyRelation[]>([]);
  const [selectedMember, setSelectedMember] = useState<FamilyRelation | null>(null);
  const [permissions, setPermissions] = useState<FamilyPermission[]>([]);
  const [totalFamilyBalance, setTotalFamilyBalance] = useState(0);
  const [familyMemberDetails, setFamilyMemberDetails] = useState<Customer[]>([]);
  const [permissionRequests, setPermissionRequests] = useState<FamilyPermissionRequest[]>([]);
  const [pendingCount, setPendingCount] = useState(0);

  // Determine if customer is parent or child in family hierarchy
  useEffect(() => {
    const isParentRole = familyRelations.some(rel => rel.parentId === customer.id);
    const isChildRole = familyRelations.some(rel => rel.childId === customer.id);
    
    setIsParent(isParentRole);
    setIsChild(isChildRole);

    // Load family members if customer is parent
    if (isParentRole) {
      const members = familyRelations.filter(rel => rel.parentId === customer.id);
      setFamilyMembers(members);

      // Auto-select first member if available
      if (members.length > 0 && !selectedMember) {
        setSelectedMember(members[0]);
      }
    }

    // Calculate total family balance
    calculateFamilyBalance();
  }, [customer.id]);

  // Calculate total balance for family members
  const calculateFamilyBalance = () => {
    // Find all family members (parent + children)
    const allFamilyIds: string[] = [customer.id];
    
    // If parent, add all children
    const childRelations = familyRelations.filter(rel => rel.parentId === customer.id);
    childRelations.forEach(rel => {
      if (!allFamilyIds.includes(rel.childId)) {
        allFamilyIds.push(rel.childId);
      }
    });

    // If child, add parent
    const parentRelation = familyRelations.find(rel => rel.childId === customer.id);
    if (parentRelation) {
      if (!allFamilyIds.includes(parentRelation.parentId)) {
        allFamilyIds.push(parentRelation.parentId);
      }
      
      // Also add siblings (other children of same parent)
      const siblings = familyRelations.filter(rel => 
        rel.parentId === parentRelation.parentId && rel.childId !== customer.id
      );
      siblings.forEach(rel => {
        if (!allFamilyIds.includes(rel.childId)) {
          allFamilyIds.push(rel.childId);
        }
      });
    }

    // Get customer data and calculate total
    const familyCustomers = mockCustomers.filter(c => allFamilyIds.includes(c.id));
    setFamilyMemberDetails(familyCustomers);
    
    const total = familyCustomers.reduce((sum, c) => sum + c.totalBalance, 0);
    setTotalFamilyBalance(total);
  };

  // Load permissions for selected family member
  useEffect(() => {
    if (selectedMember && isParent) {
      const loadPermissions = () => {
        try {
          const storageKey = `familyPerms_${customer.id}_${selectedMember.childId}`;
          const stored = localStorage.getItem(storageKey);

          // Migration map for old keys to new keys
          const keyMigrationMap: Record<string, string> = {
            'accounts': 'banking',
            'portfolio': 'investments',
            'contact': 'appointments'
          };

          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              // Migrate old keys to new keys
              const migratedPermissions = parsed.map((perm: FamilyPermission) => {
                const newKey = keyMigrationMap[perm.key] || perm.key;
                return { ...perm, key: newKey };
              });

              // Check if any migration happened
              const needsMigration = parsed.some((perm: FamilyPermission) => keyMigrationMap[perm.key]);
              
              if (needsMigration) {
                // Save migrated permissions back to localStorage
                localStorage.setItem(storageKey, JSON.stringify(migratedPermissions));
                console.log('Migrated family permissions from old keys to new keys');
              }

              setPermissions(migratedPermissions);
              return;
            }
          }

          // Initialize with mock data
          const mockPerms = mockFamilyPermissions[customer.id]?.[selectedMember.childId] || [];
          if (mockPerms.length > 0) {
            localStorage.setItem(storageKey, JSON.stringify(mockPerms));
            setPermissions(mockPerms);
          } else {
            setPermissions([]);
          }
        } catch (error) {
          console.error('Failed to load family permissions', error);
          const mockPerms = mockFamilyPermissions[customer.id]?.[selectedMember.childId] || [];
          setPermissions(mockPerms);
        }
      };

      loadPermissions();
    }
  }, [selectedMember, customer.id, isParent]);

  // Load family permission requests
  useEffect(() => {
    if (isParent) {
      const loadRequests = () => {
        const allRequests = getFamilyPermissionRequests();
        // Filter requests where this customer is the admin (parent)
        const myRequests = allRequests.filter(req => req.adminId === customer.id);
        setPermissionRequests(myRequests);
        
        // Count pending requests
        const pending = myRequests.filter(req => req.status === 'pending').length;
        setPendingCount(pending);
      };

      loadRequests();

      // Listen for changes to permission requests
      const handleRequestsChanged = () => {
        loadRequests();
      };

      window.addEventListener('familyPermissionRequestsChanged', handleRequestsChanged);
      return () => {
        window.removeEventListener('familyPermissionRequestsChanged', handleRequestsChanged);
      };
    }
  }, [customer.id, isParent]);

  const handleTogglePermission = (permissionKey: string) => {
    if (!selectedMember) return;

    const updatedPermissions = permissions.map(p => {
      if (p.key === permissionKey) {
        return {
          ...p,
          enabled: !p.enabled,
          lastModified: new Date().toISOString()
        };
      }
      return p;
    });

    setPermissions(updatedPermissions);

    // Save to localStorage
    const storageKey = `familyPerms_${customer.id}_${selectedMember.childId}`;
    localStorage.setItem(storageKey, JSON.stringify(updatedPermissions));

    // Dispatch event for other components
    window.dispatchEvent(new CustomEvent('familyPermsChanged', {
      detail: {
        parentId: customer.id,
        childId: selectedMember.childId,
        permissions: updatedPermissions
      }
    }));

    const permission = updatedPermissions.find(p => p.key === permissionKey);
    if (permission) {
      const dataArea = DATA_AREAS.find(area => area.key === permissionKey);
      toast.success(
        permission.enabled
          ? `Zugriff auf "${dataArea?.labelDe || permissionKey}" erlaubt`
          : `Zugriff auf "${dataArea?.labelDe || permissionKey}" gesperrt`,
        {
          description: `Für ${selectedMember.childName}`
        }
      );
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getRelationshipLabel = (rel: string) => {
    switch (rel) {
      case 'mother':
        return 'Mutter';
      case 'father':
        return 'Vater';
      case 'guardian':
        return 'Vormund';
      default:
        return rel;
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getPermissionMeta = (key: string) => {
    return DATA_AREAS.find(area => area.key === key);
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'ELITE':
        return 'bg-purple-600';
      case 'EMERALD':
        return 'bg-emerald-600';
      case 'GOLD':
        return 'bg-amber-600';
      default:
        return 'bg-gray-600';
    }
  };

  const getTierBadgeColor = (tier: string) => {
    switch (tier) {
      case 'ELITE':
        return 'border-purple-500/30 text-purple-600';
      case 'EMERALD':
        return 'border-emerald-500/30 text-emerald-600';
      case 'GOLD':
        return 'border-amber-500/30 text-amber-600';
      default:
        return 'border-gray-500/30 text-gray-600';
    }
  };

  const enabledCount = permissions.filter(p => p.enabled).length;

  // CHILD VIEW: Only show total family balance
  if (isChild && !isParent) {
    return (
      <div className="p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-[#1A4D4D]/10 rounded-lg">
              <Users className="h-8 w-8 text-[#1A4D4D]" />
            </div>
            <div>
              <h1 className="text-[#0C2D2D]">Family Office</h1>
              <p className="text-gray-600">
                Familien-Vermögensübersicht
              </p>
            </div>
          </div>
          <Badge variant="outline" className="border-purple-500/30 text-purple-600">
            <Crown className="h-3.5 w-3.5 mr-1" />
            ELITE Feature
          </Badge>
        </div>

        {/* Total Family Balance Card */}
        <Card className="border-[#1A4D4D]/20 bg-gradient-to-br from-[#1A4D4D]/5 to-transparent">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-[#D4AF37]/10 rounded-lg">
                  <Wallet className="h-6 w-6 text-[#D4AF37]" />
                </div>
                <div>
                  <CardTitle className="text-lg">Gesamt-Familienvermögen</CardTitle>
                  <CardDescription>Konsolidierte Vermögenswerte</CardDescription>
                </div>
              </div>
              <TrendingUp className="h-5 w-5 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-3xl font-bold text-[#0C2D2D]">
                  {formatCurrency(totalFamilyBalance)}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Vermögen aller Familienmitglieder
                </p>
              </div>
              
              <div className="pt-4 border-t border-gray-200">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-semibold text-[#1A4D4D]">
                      {familyMemberDetails.length}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Mitglieder</p>
                  </div>
                  <div>
                    <p className="text-2xl font-semibold text-[#1A4D4D]">
                      {formatCurrency(totalFamilyBalance / familyMemberDetails.length || 0)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Ø pro Person</p>
                  </div>
                  <div>
                    <p className="text-2xl font-semibold text-green-600">+12.4%</p>
                    <p className="text-xs text-gray-500 mt-1">YTD</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Alert className="border-blue-500/30 bg-blue-50">
          <Shield className="h-4 w-4 text-blue-600" />
          <AlertTitle className="text-blue-900">Familien-Mitglied</AlertTitle>
          <AlertDescription className="text-blue-800">
            Sie sind Teil des Family Office. Detaillierte Mitgliedsansichten sind den 
            Hauptkontoinhabern vorbehalten.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // PARENT VIEW: Full admin access
  if (!isParent || familyMembers.length === 0) {
    return (
      <div className="p-8">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-[#1A4D4D]/10 rounded-lg">
                <Users className="h-6 w-6 text-[#1A4D4D]" />
              </div>
              <div>
                <CardTitle>Family Office</CardTitle>
                <CardDescription>Keine Familienmitglieder gefunden</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Keine Familienmitglieder</AlertTitle>
              <AlertDescription>
                Sie haben derzeit keine Familienmitglieder in Ihrem Family Office registriert.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#1A4D4D]/10 rounded-lg">
            <Users className="h-8 w-8 text-[#1A4D4D]" />
          </div>
          <div>
            <h1 className="text-[#0C2D2D]">Family Office</h1>
            <p className="text-gray-600">
              Verwalten Sie Ihr Familienvermögen und Zugriffsrechte
            </p>
          </div>
        </div>
        <Badge variant="outline" className="border-purple-500/30 text-purple-600">
          <Crown className="h-3.5 w-3.5 mr-1" />
          ELITE Feature
        </Badge>
      </div>

      {/* Family Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Family Balance */}
        <Card className="border-[#1A4D4D]/20 bg-gradient-to-br from-[#1A4D4D]/5 to-transparent">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-[#D4AF37]" />
              <CardTitle className="text-base">Gesamt-Vermögen</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-[#0C2D2D]">
              {formatCurrency(totalFamilyBalance)}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {familyMemberDetails.length} Familienmitglieder
            </p>
          </CardContent>
        </Card>

        {/* Family Members Count */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[#1A4D4D]" />
              <CardTitle className="text-base">Mitglieder</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-[#0C2D2D]">
              {familyMemberDetails.length}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Konten im Family Office
            </p>
          </CardContent>
        </Card>

        {/* YTD Performance */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <CardTitle className="text-base">Performance YTD</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">+12.4%</p>
            <p className="text-xs text-gray-500 mt-1">
              Gesamt-Rendite
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Family Members Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Familienmitglieder-Übersicht</CardTitle>
          <CardDescription>Alle registrierten Mitglieder Ihres Family Office</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {familyMemberDetails.map((member) => {
              const isCurrentUser = member.id === customer.id;
              const relation = familyRelations.find(rel => 
                rel.parentId === member.id || rel.childId === member.id
              );
              
              return (
                <div
                  key={member.id}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    isCurrentUser 
                      ? 'border-[#D4AF37] bg-[#D4AF37]/5' 
                      : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className={`${getTierColor(member.tier)} text-white`}>
                          {getInitials(member.name)}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-[#0C2D2D]">
                            {member.name}
                          </h4>
                          {isCurrentUser && (
                            <Badge variant="outline" className="border-[#D4AF37]/30 text-[#D4AF37] text-xs">
                              Sie
                            </Badge>
                          )}
                          <Badge variant="outline" className={`${getTierBadgeColor(member.tier)} text-xs`}>
                            {member.tier}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mt-0.5">
                          {member.accountNumber}
                        </p>
                        {relation && !isCurrentUser && (
                          <p className="text-xs text-gray-500 mt-1">
                            {relation.parentId === customer.id 
                              ? `Kind (${getRelationshipLabel(relation.relationship)})` 
                              : 'Elternteil'}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="font-semibold text-[#0C2D2D]">
                        {formatCurrency(member.totalBalance)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {((member.totalBalance / totalFamilyBalance) * 100).toFixed(1)}% der Familie
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Info Alert */}
      <Alert className="border-blue-500/30 bg-blue-50">
        <Shield className="h-4 w-4 text-blue-600" />
        <AlertTitle className="text-blue-900">Family Office Berechtigungen</AlertTitle>
        <AlertDescription className="text-blue-800">
          Als Hauptkontoinhaber können Sie steuern, welche Bereiche Ihre Familienmitglieder 
          in ihrem eigenen Banking-Portal nutzen dürfen. Diese Einstellungen gelten zusätzlich zu 
          den Berater-Berechtigungen.
        </AlertDescription>
      </Alert>

      {/* Permission Requests Section */}
      {pendingCount > 0 && (
        <Card className="border-orange-500/30 bg-orange-50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Bell className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <CardTitle className="text-lg text-orange-900">
                    Berechtigungsanfragen
                  </CardTitle>
                  <CardDescription className="text-orange-700">
                    {pendingCount} ausstehende {pendingCount === 1 ? 'Anfrage' : 'Anfragen'}
                  </CardDescription>
                </div>
              </div>
              <Badge variant="outline" className="border-orange-500/30 text-orange-600">
                {pendingCount} neu
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {permissionRequests
                .filter(req => req.status === 'pending')
                .map((request) => {
                  const meta = getPermissionMeta(request.permissionKey);
                  return (
                    <div
                      key={request.id}
                      className="p-4 bg-white rounded-lg border border-orange-200"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-2xl">{meta?.icon || '📋'}</span>
                            <div>
                              <h4 className="font-medium text-gray-900">
                                {request.requesterName}
                              </h4>
                              <p className="text-sm text-gray-600">
                                möchte Zugriff auf <strong>{request.permissionName}</strong>
                              </p>
                            </div>
                          </div>
                          
                          {request.reason && (
                            <div className="mt-2 p-2 bg-gray-50 rounded border border-gray-200">
                              <p className="text-xs text-gray-500 uppercase font-semibold mb-1">
                                Begründung:
                              </p>
                              <p className="text-sm text-gray-700">{request.reason}</p>
                            </div>
                          )}
                          
                          <p className="text-xs text-gray-500 mt-2">
                            Angefragt: {formatDate(request.requestedAt)}
                          </p>
                        </div>
                        
                        <div className="flex flex-col gap-2">
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700 text-white"
                            onClick={() => {
                              updateFamilyPermissionRequest(request.id, 'approved');
                              
                              // Also enable the permission
                              const storageKey = `familyPerms_${customer.id}_${request.requesterId}`;
                              const stored = localStorage.getItem(storageKey);
                              if (stored) {
                                const perms = JSON.parse(stored);
                                const updated = perms.map((p: FamilyPermission) => {
                                  if (p.key === request.permissionKey) {
                                    return { ...p, enabled: true, lastModified: new Date().toISOString() };
                                  }
                                  return p;
                                });
                                localStorage.setItem(storageKey, JSON.stringify(updated));
                                
                                // Dispatch event
                                window.dispatchEvent(new CustomEvent('familyPermsChanged', {
                                  detail: {
                                    parentId: customer.id,
                                    childId: request.requesterId,
                                    permissions: updated
                                  }
                                }));
                              }
                              
                              toast.success('Anfrage genehmigt', {
                                description: `${request.requesterName} hat jetzt Zugriff auf ${request.permissionName}`
                              });
                            }}
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Genehmigen
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-red-500/30 text-red-600 hover:bg-red-50"
                            onClick={() => {
                              updateFamilyPermissionRequest(request.id, 'rejected');
                              toast.info('Anfrage abgelehnt', {
                                description: `Die Anfrage von ${request.requesterName} wurde abgelehnt`
                              });
                            }}
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Ablehnen
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Family Members List for Permission Management */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Berechtigungen verwalten</CardTitle>
            <CardDescription>{familyMembers.length} abhängige(s) Mitglied(er)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {familyMembers.map((member) => (
              <button
                key={member.childId}
                onClick={() => setSelectedMember(member)}
                className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                  selectedMember?.childId === member.childId
                    ? 'border-[#1A4D4D] bg-[#1A4D4D]/5'
                    : 'border-gray-200 hover:border-[#1A4D4D]/30'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback className="bg-[#D4AF37] text-[#0C2D2D]">
                      {getInitials(member.childName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-[#0C2D2D] truncate">
                      {member.childName}
                    </div>
                    <div className="text-sm text-gray-500">
                      {getRelationshipLabel(member.relationship)}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Permissions Management */}
        <div className="lg:col-span-2">
          {selectedMember && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Zugriffsrechte für {selectedMember.childName}</CardTitle>
                    <CardDescription>
                      {enabledCount} von {permissions.length} Bereichen erlaubt
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <span className="font-medium text-green-600">{enabledCount}</span>
                    <span className="text-gray-400">/</span>
                    <Lock className="h-5 w-5 text-red-600" />
                    <span className="font-medium text-red-600">{permissions.length - enabledCount}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {permissions.length === 0 ? (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Keine Berechtigungen</AlertTitle>
                    <AlertDescription>
                      Für dieses Familienmitglied sind noch keine Berechtigungen konfiguriert.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <div className="space-y-3">
                    {permissions.map((permission) => {
                      const meta = getPermissionMeta(permission.key);
                      if (!meta) return null;

                      return (
                        <div
                          key={`family-perm-${permission.key}`}
                          className="flex items-start justify-between p-4 rounded-lg border border-gray-200 hover:border-[#1A4D4D]/30 transition-all"
                        >
                          <div className="flex items-start gap-3 flex-1">
                            <div className="text-2xl mt-0.5">{meta.icon}</div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h4 className="text-[#0C2D2D]">{meta.labelDe}</h4>
                                {permission.enabled ? (
                                  <Badge variant="outline" className="border-green-500/30 text-green-600 text-xs">
                                    Erlaubt
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="border-red-500/30 text-red-600 text-xs">
                                    Gesperrt
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-gray-600 mt-1">{meta.description}</p>
                              {permission.lastModified && (
                                <p className="text-xs text-gray-400 mt-2">
                                  Zuletzt geändert: {formatDate(permission.lastModified)}
                                </p>
                              )}
                            </div>
                          </div>
                          <Switch
                            checked={permission.enabled}
                            onCheckedChange={() => handleTogglePermission(permission.key)}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Access History Card */}
          {selectedMember && (
            <Card className="lg:col-span-2 mt-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-lg">
                      <History className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle>Zugriffsverlauf</CardTitle>
                      <CardDescription>
                        Aktivitäten von {selectedMember.childName} in den letzten 7 Tagen
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-blue-500/30 text-blue-600">
                    Live-Tracking
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {/* Generate mock access history based on enabled permissions */}
                  {(() => {
                    const accessHistory: Array<{
                      timestamp: Date;
                      area: string;
                      action: string;
                      icon: string;
                    }> = [];

                    // Generate realistic access history for enabled permissions
                    permissions.filter(p => p.enabled).forEach((permission) => {
                      const meta = getPermissionMeta(permission.key);
                      if (!meta) return;

                      // Generate 2-3 recent accesses per enabled permission
                      const accessCount = Math.floor(Math.random() * 2) + 2;
                      for (let i = 0; i < accessCount; i++) {
                        const hoursAgo = Math.floor(Math.random() * 168); // Last 7 days
                        const timestamp = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);

                        let action = '';
                        switch (permission.key) {
                          case 'banking':
                            action = ['Kontoübersicht aufgerufen', 'Transaktionen angesehen', 'Kontostand geprüft'][Math.floor(Math.random() * 3)];
                            break;
                          case 'investments':
                            action = ['Portfolio-Übersicht geöffnet', 'Wertpapiere angesehen', 'Performance-Charts geprüft'][Math.floor(Math.random() * 3)];
                            break;
                          case 'credit':
                            action = ['Kreditkarten-Details eingesehen', 'Transaktionshistorie geprüft', 'Kartenlimits angesehen'][Math.floor(Math.random() * 3)];
                            break;
                          case 'realestate':
                            action = ['Immobilien-Portfolio geöffnet', 'Objektdetails angesehen', 'Mietertrag geprüft'][Math.floor(Math.random() * 3)];
                            break;
                          case 'crypto':
                            action = ['Krypto-Portfolio geöffnet', 'Wallet-Stand geprüft', 'Kurse angesehen'][Math.floor(Math.random() * 3)];
                            break;
                          case 'creditworthiness':
                            action = ['Bonität-Score angesehen', 'Kredit-Historie geprüft', 'Rating-Details geöffnet'][Math.floor(Math.random() * 3)];
                            break;
                          case 'appointments':
                            action = ['Terminkalender geöffnet', 'Termin angesehen', 'Berater kontaktiert'][Math.floor(Math.random() * 3)];
                            break;
                          case 'datasharing':
                            action = ['Datenweitergabe-Status geprüft', 'Drittanbieter angesehen', 'Berechtigungen geprüft'][Math.floor(Math.random() * 3)];
                            break;
                          case 'reports':
                            action = ['Bericht heruntergeladen', 'Dokumente angesehen', 'Export erstellt'][Math.floor(Math.random() * 3)];
                            break;
                          case 'membership':
                            action = ['Mitgliedschafts-Status geprüft', 'Tier-Vorteile angesehen', 'Abo-Details geöffnet'][Math.floor(Math.random() * 3)];
                            break;
                          case 'family':
                            action = ['Family Office geöffnet', 'Familienvermögen angesehen', 'Mitglieder geprüft'][Math.floor(Math.random() * 3)];
                            break;
                          case 'philanthropy':
                            action = ['Spenden-Portfolio geöffnet', 'Philanthropie angesehen', 'Projekte geprüft'][Math.floor(Math.random() * 3)];
                            break;
                          default:
                            action = 'Bereich aufgerufen';
                        }

                        accessHistory.push({
                          timestamp,
                          area: meta.labelDe,
                          action,
                          icon: meta.icon
                        });
                      }
                    });

                    // Sort by timestamp (newest first)
                    accessHistory.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

                    // Show only last 15 entries
                    const recentHistory = accessHistory.slice(0, 15);

                    if (recentHistory.length === 0) {
                      return (
                        <Alert>
                          <AlertCircle className="h-4 w-4" />
                          <AlertTitle>Keine Aktivitäten</AlertTitle>
                          <AlertDescription>
                            {selectedMember.childName} hat in den letzten 7 Tagen noch keine Bereiche aufgerufen, 
                            oder es sind keine Berechtigungen aktiviert.
                          </AlertDescription>
                        </Alert>
                      );
                    }

                    const getTimeAgo = (date: Date) => {
                      const now = new Date();
                      const diffMs = now.getTime() - date.getTime();
                      const diffMins = Math.floor(diffMs / 60000);
                      const diffHours = Math.floor(diffMs / 3600000);
                      const diffDays = Math.floor(diffMs / 86400000);

                      if (diffMins < 60) {
                        return `Vor ${diffMins} ${diffMins === 1 ? 'Minute' : 'Minuten'}`;
                      } else if (diffHours < 24) {
                        return `Vor ${diffHours} ${diffHours === 1 ? 'Stunde' : 'Stunden'}`;
                      } else if (diffDays === 1) {
                        return 'Gestern';
                      } else {
                        return `Vor ${diffDays} Tagen`;
                      }
                    };

                    return recentHistory.map((entry, index) => (
                      <div
                        key={`access-${index}`}
                        className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 hover:border-blue-500/30 hover:bg-blue-50/30 transition-all"
                      >
                        <div className="text-2xl mt-0.5">{entry.icon}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <h4 className="text-sm font-medium text-[#0C2D2D]">{entry.action}</h4>
                              <p className="text-xs text-gray-600 mt-0.5">
                                <span className="font-medium">{entry.area}</span>
                              </p>
                            </div>
                            <Eye className="h-4 w-4 text-gray-400 flex-shrink-0" />
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <Clock className="h-3 w-3 text-gray-400" />
                            <p className="text-xs text-gray-500">
                              {getTimeAgo(entry.timestamp)}
                            </p>
                            <span className="text-gray-300">•</span>
                            <p className="text-xs text-gray-400">
                              {entry.timestamp.toLocaleTimeString('de-DE', { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </p>
                          </div>
                        </div>
                      </div>
                    ));
                  })()}
                </div>

                {/* Info note */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    💡 <strong>Hinweis:</strong> Der Zugriffsverlauf zeigt nur Aktivitäten für Bereiche, 
                    für die {selectedMember.childName} eine aktive Berechtigung hat.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}