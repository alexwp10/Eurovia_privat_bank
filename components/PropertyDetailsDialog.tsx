import React, { useState } from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Edit, X, Plus, TrendingUp, Euro, Calendar, Wrench, FileText, Camera, AlertTriangle, Building2, History } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Defect {
  id: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  status: 'open' | 'in-progress' | 'resolved';
  reportedDate: string;
  estimatedCost?: number;
}

interface Maintenance {
  id: string;
  description: string;
  scheduledDate: string;
  status: 'pending' | 'scheduled' | 'completed';
  cost?: number;
  provider?: string;
}

interface LeaseContract {
  tenant: string;
  tenantEmail: string;
  tenantPhone: string;
  startDate: string;
  endDate?: string;
  duration: number;
  monthlyRent: number;
  deposit: number;
  contractType: 'unlimited' | 'limited';
  noticeMonths: number;
}

interface ValueHistory {
  date: string;
  value: number;
  source: string; // 'purchase' | 'appraisal' | 'market-estimate'
}

interface RentalHistory {
  month: string;
  income: number;
  expenses?: number;
  netIncome: number;
  expenseBreakdown?: {
    mortgage: number;
    propertyManagement: number;
    maintenance: number;
    insurance: number;
    propertyTax: number;
    utilities: number;
    other: number;
  };
}

interface Renovation {
  id: string;
  date: string;
  description: string;
  category: string; // 'Sanierung' | 'Modernisierung' | 'Instandhaltung' | 'Umbau'
  cost: number;
  contractor?: string;
  notes?: string;
  valueIncrease?: number; // Wertsteigerung durch Renovierung
}

interface Property {
  id: string;
  address: string;
  city: string;
  postalCode: string;
  value: number;
  type: string;
  usage: 'private' | 'rented';
  financingType: 'mortgage' | 'cash';
  mortgage: number;
  monthlyPayment: number;
  status: string;
  propertyManagement?: string;
  rentalIncome?: number;
  purchaseDate: string;
  interestRate: number;
  images: string[];
  defects: Defect[];
  maintenances: Maintenance[];
  leaseContract?: LeaseContract;
  valueHistory: ValueHistory[];
  rentalHistory: RentalHistory[];
  renovations: Renovation[];
}

interface PropertyManagement {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  propertiesManaged: number;
  services: string[];
  monthlyFee: number;
  address: string;
}

interface PropertyDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  property: Property | null;
  onUpdate: (property: Property) => void;
  propertyManagements: PropertyManagement[];
}

export function PropertyDetailsDialog({ 
  open, 
  onOpenChange, 
  property, 
  onUpdate,
  propertyManagements 
}: PropertyDetailsDialogProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'edit' | 'value-history' | 'rental-history' | 'renovations'>('overview');
  const [editMode, setEditMode] = useState(false);
  const [editedProperty, setEditedProperty] = useState<Property | null>(null);

  // New Renovation state
  const [newRenovation, setNewRenovation] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    category: 'Instandhaltung',
    cost: '',
    contractor: '',
    notes: '',
    valueIncrease: '' // Wertsteigerung durch Renovierung
  });

  React.useEffect(() => {
    if (property) {
      setEditedProperty(property);
      setActiveTab('overview');
      setEditMode(false);
    }
  }, [property]);

  if (!property || !editedProperty) return null;

  const handleSave = () => {
    if (editedProperty && property) {
      // Check if value has changed
      const currentHistoryValue = editedProperty.valueHistory[editedProperty.valueHistory.length - 1]?.value || editedProperty.value;
      
      if (editedProperty.value !== currentHistoryValue) {
        // Add new value history entry
        const newValueHistory: ValueHistory = {
          date: new Date().toISOString().split('T')[0],
          value: editedProperty.value,
          source: 'appraisal' // Manual update is considered an appraisal
        };
        
        editedProperty.valueHistory = [...editedProperty.valueHistory, newValueHistory];
      }
      
      onUpdate(editedProperty);
      setEditMode(false);
      onOpenChange(false);
    }
  };

  const addRenovation = () => {
    if (!newRenovation.description || !newRenovation.cost) return;
    
    const valueIncrease = newRenovation.valueIncrease ? parseFloat(newRenovation.valueIncrease) : 0;
    
    const renovation: Renovation = {
      id: `renovation-${Date.now()}`,
      date: newRenovation.date,
      description: newRenovation.description,
      category: newRenovation.category,
      cost: parseFloat(newRenovation.cost),
      contractor: newRenovation.contractor || undefined,
      notes: newRenovation.notes || undefined,
      valueIncrease: valueIncrease > 0 ? valueIncrease : undefined
    };

    // Calculate new property value if there's a value increase
    const currentHistoryValue = editedProperty.valueHistory[editedProperty.valueHistory.length - 1]?.value || editedProperty.value;
    const newPropertyValue = currentHistoryValue + valueIncrease;
    
    let updatedValueHistory = [...editedProperty.valueHistory];
    
    // Add new value history entry if there's a value increase
    if (valueIncrease > 0) {
      updatedValueHistory.push({
        date: newRenovation.date,
        value: newPropertyValue,
        source: `Renovierung: ${newRenovation.category}`
      });
    }

    setEditedProperty({
      ...editedProperty,
      value: newPropertyValue,
      renovations: [...editedProperty.renovations, renovation],
      valueHistory: updatedValueHistory
    });

    setNewRenovation({
      date: new Date().toISOString().split('T')[0],
      description: '',
      category: 'Instandhaltung',
      cost: '',
      contractor: '',
      notes: '',
      valueIncrease: ''
    });
  };

  const removeRenovation = (id: string) => {
    setEditedProperty({
      ...editedProperty,
      renovations: editedProperty.renovations.filter(r => r.id !== id)
    });
  };

  const totalRenovationCost = editedProperty.renovations.reduce((sum, r) => sum + r.cost, 0);
  const currentValue = editedProperty.valueHistory[editedProperty.valueHistory.length - 1]?.value || editedProperty.value;
  const purchaseValue = editedProperty.valueHistory[0]?.value || editedProperty.value;
  const valueAppreciation = currentValue - purchaseValue;
  const valueAppreciationPercent = ((valueAppreciation / purchaseValue) * 100).toFixed(1);

  const managementInfo = editedProperty.propertyManagement 
    ? propertyManagements.find(pm => pm.id === editedProperty.propertyManagement)
    : null;

  const tabs = [
    { id: 'overview', label: 'Übersicht', icon: FileText },
    { id: 'edit', label: 'Bearbeiten', icon: Edit },
    { id: 'value-history', label: 'Wertentwicklung', icon: TrendingUp },
    { id: 'rental-history', label: 'Mieteinnahmen', icon: Euro },
    { id: 'renovations', label: 'Renovierungen', icon: Wrench }
  ] as const;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!max-w-[90vw] w-[90vw] !h-[90vh] overflow-hidden flex flex-col p-8">
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-3xl">{editedProperty.address}</DialogTitle>
          <DialogDescription className="text-lg">
            {editedProperty.city}, {editedProperty.postalCode} • {editedProperty.type}
          </DialogDescription>
        </DialogHeader>

        {/* Tabs */}
        <div className="flex gap-3 border-b overflow-x-auto pb-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 border-b-2 transition-colors whitespace-nowrap text-base ${
                  activeTab === tab.id
                    ? 'border-primary text-primary font-semibold'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto py-8 px-2">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-8 max-w-full">
              {/* Images */}
              <div className="grid grid-cols-4 gap-4">
                {editedProperty.images.map((img, idx) => (
                  <div key={idx} className="aspect-video bg-muted rounded-lg overflow-hidden">
                    <img 
                      src={img} 
                      alt={`Property ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-4 gap-6">
                <Card>
                  <CardContent className="pt-10 pb-8 px-8">
                    <div className="text-sm text-muted-foreground mb-3">Aktueller Wert</div>
                    <div className="text-4xl font-semibold mb-3">€{currentValue.toLocaleString()}</div>
                    <div className={`text-base font-medium ${parseFloat(valueAppreciationPercent) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {parseFloat(valueAppreciationPercent) >= 0 ? '+' : ''}{valueAppreciationPercent}%
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-10 pb-8 px-8">
                    <div className="text-sm text-muted-foreground mb-3">Eigenkapital</div>
                    <div className="text-4xl font-semibold mb-3">€{(editedProperty.value - editedProperty.mortgage).toLocaleString()}</div>
                    <div className="text-base text-muted-foreground font-medium">
                      {((1 - editedProperty.mortgage / editedProperty.value) * 100).toFixed(1)}% Quote
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-10 pb-8 px-8">
                    <div className="text-sm text-muted-foreground mb-3">Monatliche Rate</div>
                    <div className="text-4xl font-semibold mb-3">€{editedProperty.monthlyPayment.toLocaleString()}</div>
                    <div className="text-base text-muted-foreground font-medium">
                      {editedProperty.financingType === 'cash' ? 'Barkauf' : `${editedProperty.interestRate}% Zins`}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-10 pb-8 px-8">
                    <div className="text-sm text-muted-foreground mb-3">
                      {editedProperty.usage === 'rented' ? 'Mieteinnahmen' : 'Nutzung'}
                    </div>
                    <div className="text-4xl font-semibold mb-3">
                      {editedProperty.usage === 'rented' 
                        ? `€${editedProperty.rentalIncome?.toLocaleString() || 0}`
                        : 'Eigennutzung'
                      }
                    </div>
                    {editedProperty.rentalIncome && (
                      <div className={`text-base font-medium ${(editedProperty.rentalIncome - editedProperty.monthlyPayment) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {(editedProperty.rentalIncome - editedProperty.monthlyPayment) > 0 ? '+' : ''}
                        €{(editedProperty.rentalIncome - editedProperty.monthlyPayment).toLocaleString()} Cash Flow
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Immobiliendetails</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Kaufdatum</span>
                        <span className="font-medium">{new Date(editedProperty.purchaseDate).toLocaleDateString('de-DE')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Restschuld</span>
                        <span className="font-medium">€{editedProperty.mortgage.toLocaleString()}</span>
                      </div>
                      {editedProperty.financingType === 'mortgage' && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Zinssatz</span>
                          <span className="font-medium">{editedProperty.interestRate}%</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Finanzierung</span>
                        <span className="font-medium">{editedProperty.financingType === 'cash' ? 'Barkauf' : 'Finanziert'}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {editedProperty.leaseContract ? (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Mietvertrag</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Mieter</span>
                          <span className="font-medium truncate ml-2">{editedProperty.leaseContract.tenant}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Vertragsbeginn</span>
                          <span className="font-medium">{new Date(editedProperty.leaseContract.startDate).toLocaleDateString('de-DE')}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Kaution</span>
                          <span className="font-medium">€{editedProperty.leaseContract.deposit.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Kündigungsfrist</span>
                          <span className="font-medium">{editedProperty.leaseContract.noticeMonths} Monate</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Nutzung</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-sm text-muted-foreground">
                        Diese Immobilie wird eigengenutzt
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Management */}
              {managementInfo && (
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Building2 className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-muted-foreground mb-1">Hausverwaltung</p>
                        <p className="font-semibold text-lg truncate">{managementInfo.name}</p>
                        <p className="text-sm text-muted-foreground truncate">{managementInfo.contact} • {managementInfo.email}</p>
                        <p className="text-sm font-medium mt-1">€{managementInfo.monthlyFee}/Monat</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Defects & Maintenance */}
              <div className="grid grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      Mängel ({editedProperty.defects.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {editedProperty.defects.length > 0 ? (
                      <div className="space-y-3">
                        {editedProperty.defects.map((defect) => (
                          <div key={defect.id} className="p-3 border rounded-lg">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-medium flex-1">{defect.description}</p>
                              <Badge variant={defect.severity === 'high' ? 'destructive' : defect.severity === 'medium' ? 'default' : 'secondary'} className="text-xs flex-shrink-0">
                                {defect.severity === 'high' ? 'Hoch' : defect.severity === 'medium' ? 'Mittel' : 'Gering'}
                              </Badge>
                            </div>
                            {defect.estimatedCost && (
                              <p className="text-xs text-muted-foreground mt-1">Geschätzte Kosten: €{defect.estimatedCost}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Keine Mängel vorhanden</p>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Wrench className="h-4 w-4" />
                      Wartungen ({editedProperty.maintenances.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {editedProperty.maintenances.length > 0 ? (
                      <div className="space-y-3">
                        {editedProperty.maintenances.map((maintenance) => (
                          <div key={maintenance.id} className="p-3 border rounded-lg">
                            <p className="text-sm font-medium">{maintenance.description}</p>
                            <div className="flex flex-wrap gap-2 mt-1 text-xs text-muted-foreground">
                              <span>{new Date(maintenance.scheduledDate).toLocaleDateString('de-DE')}</span>
                              {maintenance.provider && <span>• {maintenance.provider}</span>}
                              {maintenance.cost && <span>• €{maintenance.cost}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Keine Wartungen geplant</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Edit Tab */}
          {activeTab === 'edit' && (
            <div className="space-y-6">
              {/* Basic Property Data */}
              <Card>
                <CardHeader>
                  <CardTitle>Grunddaten</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Adresse</label>
                      <input
                        type="text"
                        className="w-full mt-1 px-3 py-2 border rounded-md"
                        value={editedProperty.address}
                        onChange={(e) => setEditedProperty({...editedProperty, address: e.target.value})}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium">Stadt</label>
                      <input
                        type="text"
                        className="w-full mt-1 px-3 py-2 border rounded-md"
                        value={editedProperty.city}
                        onChange={(e) => setEditedProperty({...editedProperty, city: e.target.value})}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium">Immobilienwert (€)</label>
                      <input
                        type="number"
                        className="w-full mt-1 px-3 py-2 border rounded-md"
                        value={editedProperty.value}
                        onChange={(e) => setEditedProperty({...editedProperty, value: parseFloat(e.target.value)})}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium">Restschuld (€)</label>
                      <input
                        type="number"
                        className="w-full mt-1 px-3 py-2 border rounded-md"
                        value={editedProperty.mortgage}
                        onChange={(e) => setEditedProperty({...editedProperty, mortgage: parseFloat(e.target.value)})}
                      />
                    </div>

                    {editedProperty.usage === 'rented' && (
                      <div>
                        <label className="text-sm font-medium">Monatliche Miete (€)</label>
                        <input
                          type="number"
                          className="w-full mt-1 px-3 py-2 border rounded-md"
                          value={editedProperty.rentalIncome || 0}
                          onChange={(e) => {
                            const newRentalIncome = parseFloat(e.target.value);
                            
                            // Update rental income
                            const updatedProperty = {...editedProperty, rentalIncome: newRentalIncome};
                            
                            // Update the current month in rental history
                            if (updatedProperty.rentalHistory.length > 0) {
                              const updatedHistory = [...updatedProperty.rentalHistory];
                              const currentMonth = updatedHistory[updatedHistory.length - 1];
                              const expenses = currentMonth.expenses || 0;
                              
                              updatedHistory[updatedHistory.length - 1] = {
                                ...currentMonth,
                                income: newRentalIncome,
                                netIncome: newRentalIncome - expenses
                              };
                              
                              updatedProperty.rentalHistory = updatedHistory;
                            }
                            
                            setEditedProperty(updatedProperty);
                          }}
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Property Images */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Camera className="h-5 w-5" />
                    Immobilienbilder
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Current Images */}
                  <div className="grid grid-cols-4 gap-4 mb-4">
                    {editedProperty.images.map((img, idx) => (
                      <div key={idx} className="relative group aspect-video bg-muted rounded-lg overflow-hidden">
                        <img 
                          src={img} 
                          alt={`Property ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          onClick={() => {
                            const updatedImages = editedProperty.images.filter((_, i) => i !== idx);
                            setEditedProperty({...editedProperty, images: updatedImages});
                          }}
                          className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                          title="Bild löschen"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Add New Image */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="flex-1 px-3 py-2 border rounded-md text-sm"
                      placeholder="Bild-URL hinzufügen (z.B. https://...)"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                          const newImageUrl = e.currentTarget.value.trim();
                          setEditedProperty({
                            ...editedProperty,
                            images: [...editedProperty.images, newImageUrl]
                          });
                          e.currentTarget.value = '';
                        }
                      }}
                    />
                    <Button 
                      type="button"
                      variant="outline"
                      onClick={(e) => {
                        const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                        if (input && input.value.trim()) {
                          const newImageUrl = input.value.trim();
                          setEditedProperty({
                            ...editedProperty,
                            images: [...editedProperty.images, newImageUrl]
                          });
                          input.value = '';
                        }
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Bild hinzufügen
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Bild-URL eingeben und Enter drücken oder "Bild hinzufügen" klicken
                  </p>
                </CardContent>
              </Card>

              {/* Monthly Expenses */}
              {editedProperty.usage === 'rented' && editedProperty.rentalHistory.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Monatliche Ausgaben</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">💰 Kreditrate (€)</label>
                        <input
                          type="number"
                          className="w-full mt-1 px-3 py-2 border rounded-md bg-gray-50"
                          value={editedProperty.monthlyPayment}
                          readOnly
                          title="Wird automatisch aus der Finanzierung übernommen"
                        />
                        <p className="text-xs text-muted-foreground mt-1">Automatisch aus Finanzierung</p>
                      </div>

                      <div>
                        <label className="text-sm font-medium">🏢 Hausverwaltung (€)</label>
                        <input
                          type="number"
                          className="w-full mt-1 px-3 py-2 border rounded-md"
                          value={editedProperty.rentalHistory[editedProperty.rentalHistory.length - 1]?.expenseBreakdown?.propertyManagement || 0}
                          onChange={(e) => {
                            const newValue = parseFloat(e.target.value) || 0;
                            const updatedHistory = [...editedProperty.rentalHistory];
                            const currentMonth = updatedHistory[updatedHistory.length - 1];
                            const breakdown = currentMonth.expenseBreakdown || {
                              mortgage: editedProperty.monthlyPayment,
                              propertyManagement: 0,
                              maintenance: 0,
                              insurance: 0,
                              propertyTax: 0,
                              utilities: 0,
                              other: 0
                            };
                            
                            const newBreakdown = {...breakdown, propertyManagement: newValue};
                            const totalExpenses = Object.values(newBreakdown).reduce((a, b) => a + b, 0);
                            
                            updatedHistory[updatedHistory.length - 1] = {
                              ...currentMonth,
                              expenseBreakdown: newBreakdown,
                              expenses: totalExpenses,
                              netIncome: currentMonth.income - totalExpenses
                            };
                            
                            setEditedProperty({...editedProperty, rentalHistory: updatedHistory});
                          }}
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium">🔧 Instandhaltung/Reparaturen (€)</label>
                        <input
                          type="number"
                          className="w-full mt-1 px-3 py-2 border rounded-md"
                          value={editedProperty.rentalHistory[editedProperty.rentalHistory.length - 1]?.expenseBreakdown?.maintenance || 0}
                          onChange={(e) => {
                            const newValue = parseFloat(e.target.value) || 0;
                            const updatedHistory = [...editedProperty.rentalHistory];
                            const currentMonth = updatedHistory[updatedHistory.length - 1];
                            const breakdown = currentMonth.expenseBreakdown || {
                              mortgage: editedProperty.monthlyPayment,
                              propertyManagement: 0,
                              maintenance: 0,
                              insurance: 0,
                              propertyTax: 0,
                              utilities: 0,
                              other: 0
                            };
                            
                            const newBreakdown = {...breakdown, maintenance: newValue};
                            const totalExpenses = Object.values(newBreakdown).reduce((a, b) => a + b, 0);
                            
                            updatedHistory[updatedHistory.length - 1] = {
                              ...currentMonth,
                              expenseBreakdown: newBreakdown,
                              expenses: totalExpenses,
                              netIncome: currentMonth.income - totalExpenses
                            };
                            
                            setEditedProperty({...editedProperty, rentalHistory: updatedHistory});
                          }}
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium">🛡️ Versicherung (€)</label>
                        <input
                          type="number"
                          className="w-full mt-1 px-3 py-2 border rounded-md"
                          value={editedProperty.rentalHistory[editedProperty.rentalHistory.length - 1]?.expenseBreakdown?.insurance || 0}
                          onChange={(e) => {
                            const newValue = parseFloat(e.target.value) || 0;
                            const updatedHistory = [...editedProperty.rentalHistory];
                            const currentMonth = updatedHistory[updatedHistory.length - 1];
                            const breakdown = currentMonth.expenseBreakdown || {
                              mortgage: editedProperty.monthlyPayment,
                              propertyManagement: 0,
                              maintenance: 0,
                              insurance: 0,
                              propertyTax: 0,
                              utilities: 0,
                              other: 0
                            };
                            
                            const newBreakdown = {...breakdown, insurance: newValue};
                            const totalExpenses = Object.values(newBreakdown).reduce((a, b) => a + b, 0);
                            
                            updatedHistory[updatedHistory.length - 1] = {
                              ...currentMonth,
                              expenseBreakdown: newBreakdown,
                              expenses: totalExpenses,
                              netIncome: currentMonth.income - totalExpenses
                            };
                            
                            setEditedProperty({...editedProperty, rentalHistory: updatedHistory});
                          }}
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium">🏛️ Grundsteuer (€)</label>
                        <input
                          type="number"
                          className="w-full mt-1 px-3 py-2 border rounded-md"
                          value={editedProperty.rentalHistory[editedProperty.rentalHistory.length - 1]?.expenseBreakdown?.propertyTax || 0}
                          onChange={(e) => {
                            const newValue = parseFloat(e.target.value) || 0;
                            const updatedHistory = [...editedProperty.rentalHistory];
                            const currentMonth = updatedHistory[updatedHistory.length - 1];
                            const breakdown = currentMonth.expenseBreakdown || {
                              mortgage: editedProperty.monthlyPayment,
                              propertyManagement: 0,
                              maintenance: 0,
                              insurance: 0,
                              propertyTax: 0,
                              utilities: 0,
                              other: 0
                            };
                            
                            const newBreakdown = {...breakdown, propertyTax: newValue};
                            const totalExpenses = Object.values(newBreakdown).reduce((a, b) => a + b, 0);
                            
                            updatedHistory[updatedHistory.length - 1] = {
                              ...currentMonth,
                              expenseBreakdown: newBreakdown,
                              expenses: totalExpenses,
                              netIncome: currentMonth.income - totalExpenses
                            };
                            
                            setEditedProperty({...editedProperty, rentalHistory: updatedHistory});
                          }}
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium">💡 Nebenkosten (nicht umlagefähig) (€)</label>
                        <input
                          type="number"
                          className="w-full mt-1 px-3 py-2 border rounded-md"
                          value={editedProperty.rentalHistory[editedProperty.rentalHistory.length - 1]?.expenseBreakdown?.utilities || 0}
                          onChange={(e) => {
                            const newValue = parseFloat(e.target.value) || 0;
                            const updatedHistory = [...editedProperty.rentalHistory];
                            const currentMonth = updatedHistory[updatedHistory.length - 1];
                            const breakdown = currentMonth.expenseBreakdown || {
                              mortgage: editedProperty.monthlyPayment,
                              propertyManagement: 0,
                              maintenance: 0,
                              insurance: 0,
                              propertyTax: 0,
                              utilities: 0,
                              other: 0
                            };
                            
                            const newBreakdown = {...breakdown, utilities: newValue};
                            const totalExpenses = Object.values(newBreakdown).reduce((a, b) => a + b, 0);
                            
                            updatedHistory[updatedHistory.length - 1] = {
                              ...currentMonth,
                              expenseBreakdown: newBreakdown,
                              expenses: totalExpenses,
                              netIncome: currentMonth.income - totalExpenses
                            };
                            
                            setEditedProperty({...editedProperty, rentalHistory: updatedHistory});
                          }}
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium">📋 Sonstiges (€)</label>
                        <input
                          type="number"
                          className="w-full mt-1 px-3 py-2 border rounded-md"
                          value={editedProperty.rentalHistory[editedProperty.rentalHistory.length - 1]?.expenseBreakdown?.other || 0}
                          onChange={(e) => {
                            const newValue = parseFloat(e.target.value) || 0;
                            const updatedHistory = [...editedProperty.rentalHistory];
                            const currentMonth = updatedHistory[updatedHistory.length - 1];
                            const breakdown = currentMonth.expenseBreakdown || {
                              mortgage: editedProperty.monthlyPayment,
                              propertyManagement: 0,
                              maintenance: 0,
                              insurance: 0,
                              propertyTax: 0,
                              utilities: 0,
                              other: 0
                            };
                            
                            const newBreakdown = {...breakdown, other: newValue};
                            const totalExpenses = Object.values(newBreakdown).reduce((a, b) => a + b, 0);
                            
                            updatedHistory[updatedHistory.length - 1] = {
                              ...currentMonth,
                              expenseBreakdown: newBreakdown,
                              expenses: totalExpenses,
                              netIncome: currentMonth.income - totalExpenses
                            };
                            
                            setEditedProperty({...editedProperty, rentalHistory: updatedHistory});
                          }}
                        />
                      </div>
                    </div>

                    {/* Total Expenses Summary */}
                    <div className="mt-6 p-4 bg-gray-50 rounded-lg border-2 border-gray-200">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">Gesamt Ausgaben (monatlich)</span>
                        <span className="text-xl font-bold text-red-600">
                          €{(editedProperty.rentalHistory[editedProperty.rentalHistory.length - 1]?.expenses || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="outline" onClick={() => setActiveTab('overview')}>
                  Abbrechen
                </Button>
                <Button onClick={handleSave}>
                  Änderungen speichern
                </Button>
              </div>
            </div>
          )}

          {/* Value History Tab */}
          {activeTab === 'value-history' && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-sm text-muted-foreground">Kaufpreis</div>
                    <div className="text-xl font-semibold">€{purchaseValue.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(editedProperty.purchaseDate).toLocaleDateString('de-DE')}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="text-sm text-muted-foreground">Aktueller Wert</div>
                    <div className="text-xl font-semibold">€{currentValue.toLocaleString()}</div>
                    <div className={`text-xs ${parseFloat(valueAppreciationPercent) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {parseFloat(valueAppreciationPercent) >= 0 ? '+' : ''}{valueAppreciationPercent}%
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="text-sm text-muted-foreground">Wertsteigerung</div>
                    <div className={`text-xl font-semibold ${valueAppreciation >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {valueAppreciation >= 0 ? '+' : ''}€{valueAppreciation.toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Seit Kauf
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Wertentwicklung</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={editedProperty.valueHistory}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip 
                        formatter={(value: any) => `€${value.toLocaleString()}`}
                        labelFormatter={(label) => new Date(label).toLocaleDateString('de-DE')}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="value" name="Wert" stroke="#1A4D4D" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <div className="space-y-2">
                <h3 className="font-semibold">Historie</h3>
                {editedProperty.valueHistory.map((entry, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">€{entry.value.toLocaleString()}</p>
                      <p className="text-sm text-muted-foreground">
                        {entry.source === 'purchase' ? 'Kaufpreis' : 
                         entry.source === 'appraisal' ? 'Gutachten' : 
                         'Marktwert-Schätzung'}
                      </p>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {new Date(entry.date).toLocaleDateString('de-DE')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Rental History Tab */}
          {activeTab === 'rental-history' && editedProperty.usage === 'rented' && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-sm text-muted-foreground">Durchschnittliche Einnahmen</div>
                    <div className="text-xl font-semibold text-green-600">
                      €{(editedProperty.rentalHistory.reduce((sum, r) => sum + r.income, 0) / editedProperty.rentalHistory.length).toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground">Pro Monat</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="text-sm text-muted-foreground">Gesamt Einnahmen (12 Monate)</div>
                    <div className="text-xl font-semibold text-green-600">
                      €{editedProperty.rentalHistory.reduce((sum, r) => sum + r.income, 0).toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground">Letzte 12 Monate</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="text-sm text-muted-foreground">Netto Einnahmen</div>
                    <div className="text-xl font-semibold text-green-600">
                      €{editedProperty.rentalHistory.reduce((sum, r) => sum + r.netIncome, 0).toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground">Nach Kosten</div>
                  </CardContent>
                </Card>
              </div>

              {/* Current Month Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle>Aktueller Monat - {editedProperty.rentalHistory[editedProperty.rentalHistory.length - 1]?.month}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {(() => {
                      const currentMonth = editedProperty.rentalHistory[editedProperty.rentalHistory.length - 1];
                      const maxValue = Math.max(currentMonth.income, currentMonth.expenses || 0, currentMonth.netIncome);
                      const incomeWidth = (currentMonth.income / maxValue) * 100;
                      const expensesWidth = currentMonth.expenses ? (currentMonth.expenses / maxValue) * 100 : 0;
                      const netIncomeWidth = (currentMonth.netIncome / maxValue) * 100;
                      
                      return (
                        <>
                          {/* Einnahmen */}
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span className="font-medium">Mieteinnahmen</span>
                              <span className="font-semibold text-green-600">€{currentMonth.income.toLocaleString()}</span>
                            </div>
                            <div className="bg-gray-100 rounded-full h-8 overflow-hidden">
                              <div 
                                className="bg-green-500 h-full rounded-full flex items-center justify-center transition-all duration-300"
                                style={{ width: `${incomeWidth}%` }}
                              >
                                {incomeWidth > 15 && (
                                  <span className="text-sm text-white font-medium">
                                    €{currentMonth.income.toLocaleString()}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          {/* Ausgaben */}
                          {currentMonth.expenses && currentMonth.expenses > 0 && (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-sm">
                                <span className="font-medium">Ausgaben</span>
                                <span className="font-semibold text-red-600">€{currentMonth.expenses.toLocaleString()}</span>
                              </div>
                              <div className="bg-gray-100 rounded-full h-8 overflow-hidden">
                                <div 
                                  className="bg-red-500 h-full rounded-full flex items-center justify-center transition-all duration-300"
                                  style={{ width: `${expensesWidth}%` }}
                                >
                                  {expensesWidth > 15 && (
                                    <span className="text-sm text-white font-medium">
                                      €{currentMonth.expenses.toLocaleString()}
                                    </span>
                                  )}
                                </div>
                              </div>
                              
                              {/* Expense Breakdown */}
                              {currentMonth.expenseBreakdown && (
                                <div className="mt-3 p-3 bg-gray-50 rounded-lg space-y-2 text-xs">
                                  <div className="font-medium text-gray-700 mb-2">Ausgaben-Details:</div>
                                  {currentMonth.expenseBreakdown.mortgage > 0 && (
                                    <div className="flex items-center justify-between">
                                      <span className="text-gray-600">💰 Kreditrate</span>
                                      <span className="font-medium">€{currentMonth.expenseBreakdown.mortgage.toLocaleString()}</span>
                                    </div>
                                  )}
                                  {currentMonth.expenseBreakdown.propertyManagement > 0 && (
                                    <div className="flex items-center justify-between">
                                      <span className="text-gray-600">🏢 Hausverwaltung</span>
                                      <span className="font-medium">€{currentMonth.expenseBreakdown.propertyManagement.toLocaleString()}</span>
                                    </div>
                                  )}
                                  {currentMonth.expenseBreakdown.maintenance > 0 && (
                                    <div className="flex items-center justify-between">
                                      <span className="text-gray-600">🔧 Instandhaltung</span>
                                      <span className="font-medium">€{currentMonth.expenseBreakdown.maintenance.toLocaleString()}</span>
                                    </div>
                                  )}
                                  {currentMonth.expenseBreakdown.insurance > 0 && (
                                    <div className="flex items-center justify-between">
                                      <span className="text-gray-600">🛡️ Versicherung</span>
                                      <span className="font-medium">€{currentMonth.expenseBreakdown.insurance.toLocaleString()}</span>
                                    </div>
                                  )}
                                  {currentMonth.expenseBreakdown.propertyTax > 0 && (
                                    <div className="flex items-center justify-between">
                                      <span className="text-gray-600">🏛️ Grundsteuer</span>
                                      <span className="font-medium">€{currentMonth.expenseBreakdown.propertyTax.toLocaleString()}</span>
                                    </div>
                                  )}
                                  {currentMonth.expenseBreakdown.utilities > 0 && (
                                    <div className="flex items-center justify-between">
                                      <span className="text-gray-600">💡 Nebenkosten</span>
                                      <span className="font-medium">€{currentMonth.expenseBreakdown.utilities.toLocaleString()}</span>
                                    </div>
                                  )}
                                  {currentMonth.expenseBreakdown.other > 0 && (
                                    <div className="flex items-center justify-between">
                                      <span className="text-gray-600">📋 Sonstiges</span>
                                      <span className="font-medium">€{currentMonth.expenseBreakdown.other.toLocaleString()}</span>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                          
                          {/* Netto */}
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span className="font-medium">Netto-Einnahmen</span>
                              <span className="font-semibold text-[#1A4D4D]">€{currentMonth.netIncome.toLocaleString()}</span>
                            </div>
                            <div className="bg-gray-100 rounded-full h-8 overflow-hidden">
                              <div 
                                className="bg-[#1A4D4D] h-full rounded-full flex items-center justify-center transition-all duration-300"
                                style={{ width: `${netIncomeWidth}%` }}
                              >
                                {netIncomeWidth > 15 && (
                                  <span className="text-sm text-white font-medium">
                                    €{currentMonth.netIncome.toLocaleString()}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </CardContent>
              </Card>

              {/* Historical Trend */}
              <Card>
                <CardHeader>
                  <CardTitle>Mieteinnahmen Verlauf (12 Monate)</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <LineChart data={editedProperty.rentalHistory}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value: any) => `€${value.toLocaleString()}`} />
                      <Legend />
                      <Line type="monotone" dataKey="income" name="Einnahmen" stroke="#10b981" strokeWidth={2} />
                      <Line type="monotone" dataKey="expenses" name="Ausgaben" stroke="#ef4444" strokeWidth={2} />
                      <Line type="monotone" dataKey="netIncome" name="Netto" stroke="#1A4D4D" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Renovations Tab */}
          {activeTab === 'renovations' && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-sm text-muted-foreground">Gesamt Investiert</div>
                    <div className="text-xl font-semibold">€{totalRenovationCost.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">
                      {editedProperty.renovations.length} Renovierungen
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="text-sm text-muted-foreground">Wertsteigerung</div>
                    <div className={`text-xl font-semibold ${valueAppreciation >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {valueAppreciation >= 0 ? '+' : ''}€{valueAppreciation.toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground">Seit Kauf</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="text-sm text-muted-foreground">ROI Renovierungen</div>
                    <div className={`text-xl font-semibold ${valueAppreciation >= totalRenovationCost ? 'text-green-600' : 'text-yellow-600'}`}>
                      {totalRenovationCost > 0 ? ((valueAppreciation / totalRenovationCost) * 100).toFixed(1) : '0'}%
                    </div>
                    <div className="text-xs text-muted-foreground">Return on Investment</div>
                  </CardContent>
                </Card>
              </div>

              {/* Add Renovation */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Neue Renovierung hinzufügen
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-12 gap-3">
                    <input
                      type="date"
                      className="col-span-2 px-3 py-2 border rounded-md text-sm"
                      value={newRenovation.date}
                      onChange={(e) => setNewRenovation({...newRenovation, date: e.target.value})}
                    />
                    <input
                      type="text"
                      className="col-span-4 px-3 py-2 border rounded-md text-sm"
                      placeholder="Beschreibung"
                      value={newRenovation.description}
                      onChange={(e) => setNewRenovation({...newRenovation, description: e.target.value})}
                    />
                    <select
                      className="col-span-2 px-3 py-2 border rounded-md text-sm"
                      value={newRenovation.category}
                      onChange={(e) => setNewRenovation({...newRenovation, category: e.target.value})}
                    >
                      <option value="Instandhaltung">Instandhaltung</option>
                      <option value="Sanierung">Sanierung</option>
                      <option value="Modernisierung">Modernisierung</option>
                      <option value="Umbau">Umbau</option>
                    </select>
                    <input
                      type="text"
                      className="col-span-2 px-3 py-2 border rounded-md text-sm"
                      placeholder="Anbieter"
                      value={newRenovation.contractor}
                      onChange={(e) => setNewRenovation({...newRenovation, contractor: e.target.value})}
                    />
                    <input
                      type="number"
                      className="col-span-1 px-3 py-2 border rounded-md text-sm"
                      placeholder="€"
                      value={newRenovation.cost}
                      onChange={(e) => setNewRenovation({...newRenovation, cost: e.target.value})}
                    />
                    <input
                      type="number"
                      className="col-span-1 px-3 py-2 border rounded-md text-sm"
                      placeholder="Wertsteigerung (€)"
                      value={newRenovation.valueIncrease}
                      onChange={(e) => setNewRenovation({...newRenovation, valueIncrease: e.target.value})}
                    />
                    <Button type="button" onClick={addRenovation} size="sm" className="col-span-1">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Renovations List */}
              <div className="space-y-2">
                <h3 className="font-semibold">Renovierungs-Historie</h3>
                {editedProperty.renovations.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((renovation) => (
                  <Card key={renovation.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{renovation.description}</h4>
                            <Badge variant="outline">{renovation.category}</Badge>
                          </div>
                          <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
                            <span>{new Date(renovation.date).toLocaleDateString('de-DE')}</span>
                            {renovation.contractor && <span>• {renovation.contractor}</span>}
                          </div>
                          {renovation.notes && (
                            <p className="text-sm text-muted-foreground mt-2">{renovation.notes}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <div className="font-semibold text-lg">€{renovation.cost.toLocaleString()}</div>
                          </div>
                          <button onClick={() => removeRenovation(renovation.id)} className="text-red-500 hover:text-red-700">
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Schließen
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}