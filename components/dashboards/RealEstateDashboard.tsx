import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Home, TrendingUp, Calendar, Euro, Building2, Plus, AlertTriangle, Wrench, Edit } from 'lucide-react';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { useLanguage } from '../../contexts/LanguageContext';
import { AddPropertyDialog } from '../AddPropertyDialog';
import { PropertyDetailsDialog } from '../PropertyDetailsDialog';
import type { Customer } from '../../App';

interface RealEstateDashboardProps {
  customer: Customer;
}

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
  duration: number; // months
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
}

interface Renovation {
  id: string;
  date: string;
  description: string;
  category: string;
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

export function RealEstateDashboard({ customer }: RealEstateDashboardProps) {
  const { t } = useLanguage();
  const [addPropertyOpen, setAddPropertyOpen] = useState(false);
  const [managementListOpen, setManagementListOpen] = useState(false);
  const [addManagementOpen, setAddManagementOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [propertyDetailsOpen, setPropertyDetailsOpen] = useState(false);
  
  const [properties, setProperties] = useState<Property[]>([
    {
      id: 'prop-1',
      address: 'Hauptstraße 123',
      city: 'München',
      postalCode: '80331',
      value: 450000,
      type: 'Eigentumswohnung',
      usage: 'private',
      financingType: 'mortgage',
      mortgage: 285000,
      monthlyPayment: 2150,
      status: 'Owned',
      purchaseDate: '2020-03-15',
      interestRate: 2.5,
      images: [
        "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=400&h=225"
      ],
      defects: [],
      maintenances: [],
      valueHistory: [
        { date: '2020-03-15', value: 450000, source: 'purchase' }
      ],
      rentalHistory: [],
      renovations: []
    },
    {
      id: 'prop-2',
      address: 'Eichenallee 456',
      city: 'Hamburg',
      postalCode: '20095',
      value: 320000,
      type: 'Mehrfamilienhaus',
      usage: 'rented',
      financingType: 'mortgage',
      mortgage: 180000,
      monthlyPayment: 1450,
      status: 'Rental',
      propertyManagement: 'mgmt-1',
      rentalIncome: 2400,
      purchaseDate: '2018-09-20',
      interestRate: 2.8,
      images: [
        "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=400&h=225"
      ],
      defects: [],
      maintenances: [],
      leaseContract: {
        tenant: 'Max Mustermann',
        tenantEmail: 'max.mustermann@example.com',
        tenantPhone: '+49 123 456 7890',
        startDate: '2021-01-01',
        endDate: '2023-12-31',
        duration: 24,
        monthlyRent: 2400,
        deposit: 5000,
        contractType: 'limited',
        noticeMonths: 3
      },
      valueHistory: [
        { date: '2018-09-20', value: 320000, source: 'purchase' }
      ],
      rentalHistory: [
        { 
          month: '2021-01', 
          income: 2400, 
          expenses: 1450, 
          netIncome: 950,
          expenseBreakdown: {
            mortgage: 1100,
            propertyManagement: 120,
            maintenance: 80,
            insurance: 50,
            propertyTax: 70,
            utilities: 30,
            other: 0
          }
        },
        { 
          month: '2021-02', 
          income: 2400, 
          expenses: 1450, 
          netIncome: 950,
          expenseBreakdown: {
            mortgage: 1100,
            propertyManagement: 120,
            maintenance: 80,
            insurance: 50,
            propertyTax: 70,
            utilities: 30,
            other: 0
          }
        },
        { 
          month: '2021-03', 
          income: 2400, 
          expenses: 1450, 
          netIncome: 950,
          expenseBreakdown: {
            mortgage: 1100,
            propertyManagement: 120,
            maintenance: 80,
            insurance: 50,
            propertyTax: 70,
            utilities: 30,
            other: 0
          }
        },
        { 
          month: '2021-04', 
          income: 2400, 
          expenses: 1450, 
          netIncome: 950,
          expenseBreakdown: {
            mortgage: 1100,
            propertyManagement: 120,
            maintenance: 80,
            insurance: 50,
            propertyTax: 70,
            utilities: 30,
            other: 0
          }
        },
        { 
          month: '2021-05', 
          income: 2400, 
          expenses: 1450, 
          netIncome: 950,
          expenseBreakdown: {
            mortgage: 1100,
            propertyManagement: 120,
            maintenance: 80,
            insurance: 50,
            propertyTax: 70,
            utilities: 30,
            other: 0
          }
        },
        { 
          month: '2021-06', 
          income: 2400, 
          expenses: 1450, 
          netIncome: 950,
          expenseBreakdown: {
            mortgage: 1100,
            propertyManagement: 120,
            maintenance: 80,
            insurance: 50,
            propertyTax: 70,
            utilities: 30,
            other: 0
          }
        },
        { 
          month: '2021-07', 
          income: 2400, 
          expenses: 1450, 
          netIncome: 950,
          expenseBreakdown: {
            mortgage: 1100,
            propertyManagement: 120,
            maintenance: 80,
            insurance: 50,
            propertyTax: 70,
            utilities: 30,
            other: 0
          }
        },
        { 
          month: '2021-08', 
          income: 2400, 
          expenses: 1450, 
          netIncome: 950,
          expenseBreakdown: {
            mortgage: 1100,
            propertyManagement: 120,
            maintenance: 80,
            insurance: 50,
            propertyTax: 70,
            utilities: 30,
            other: 0
          }
        },
        { 
          month: '2021-09', 
          income: 2400, 
          expenses: 1450, 
          netIncome: 950,
          expenseBreakdown: {
            mortgage: 1100,
            propertyManagement: 120,
            maintenance: 80,
            insurance: 50,
            propertyTax: 70,
            utilities: 30,
            other: 0
          }
        },
        { 
          month: '2021-10', 
          income: 2400, 
          expenses: 1450, 
          netIncome: 950,
          expenseBreakdown: {
            mortgage: 1100,
            propertyManagement: 120,
            maintenance: 80,
            insurance: 50,
            propertyTax: 70,
            utilities: 30,
            other: 0
          }
        },
        { 
          month: '2021-11', 
          income: 2400, 
          expenses: 1450, 
          netIncome: 950,
          expenseBreakdown: {
            mortgage: 1100,
            propertyManagement: 120,
            maintenance: 80,
            insurance: 50,
            propertyTax: 70,
            utilities: 30,
            other: 0
          }
        },
        { 
          month: '2021-12', 
          income: 2400, 
          expenses: 1450, 
          netIncome: 950,
          expenseBreakdown: {
            mortgage: 1100,
            propertyManagement: 120,
            maintenance: 80,
            insurance: 50,
            propertyTax: 70,
            utilities: 30,
            other: 0
          }
        }
      ],
      renovations: [
        { id: 'ren-1', date: '2021-06-01', description: 'Neue Fenster', category: 'Renovation', cost: 5000, contractor: 'Fensterbau GmbH' }
      ]
    }
  ]);

  const [propertyManagements, setPropertyManagements] = useState<PropertyManagement[]>([
    {
      id: 'mgmt-1',
      name: 'Premium Hausverwaltung GmbH',
      contact: 'Michael Schmidt',
      email: 'schmidt@premium-hausverwaltung.de',
      phone: '+49 40 123 456 78',
      propertiesManaged: 1,
      services: ['Mieterverwaltung', 'Instandhaltung', 'Buchhaltung', 'Rechtsberatung', '24/7 Notdienst'],
      monthlyFee: 120,
      address: 'Verwaltungsstraße 10, 20095 Hamburg'
    },
    {
      id: 'mgmt-2',
      name: 'Immobilien Service München',
      contact: 'Anna Müller',
      email: 'mueller@ism-muenchen.de',
      phone: '+49 89 987 654 32',
      propertiesManaged: 0,
      services: ['Mieterverwaltung', 'Instandhaltung', 'Buchhaltung'],
      monthlyFee: 95,
      address: 'Leopoldstraße 45, 80802 München'
    }
  ]);

  // New Property Management Form State
  const [newManagement, setNewManagement] = useState({
    name: '',
    contact: '',
    email: '',
    phone: '',
    address: '',
    monthlyFee: '',
    services: [] as string[]
  });

  const availableServices = [
    'Mieterverwaltung',
    'Instandhaltung', 
    'Buchhaltung',
    'Rechtsberatung',
    '24/7 Notdienst',
    'Nebenkostenabrechnung',
    'Objektbegehungen',
    'Vermietungsservice'
  ];

  const handleAddManagement = () => {
    const management: PropertyManagement = {
      id: `mgmt-${Date.now()}`,
      name: newManagement.name,
      contact: newManagement.contact,
      email: newManagement.email,
      phone: newManagement.phone,
      address: newManagement.address,
      propertiesManaged: 0,
      services: newManagement.services,
      monthlyFee: parseFloat(newManagement.monthlyFee)
    };

    setPropertyManagements([...propertyManagements, management]);
    setAddManagementOpen(false);
    resetNewManagementForm();
  };

  const resetNewManagementForm = () => {
    setNewManagement({
      name: '',
      contact: '',
      email: '',
      phone: '',
      address: '',
      monthlyFee: '',
      services: []
    });
  };

  const toggleService = (service: string) => {
    setNewManagement(prev => ({
      ...prev,
      services: prev.services.includes(service)
        ? prev.services.filter(s => s !== service)
        : [...prev.services, service]
    }));
  };

  const totalValue = properties.reduce((sum, p) => sum + p.value, 0);
  const totalMortgage = properties.reduce((sum, p) => sum + p.mortgage, 0);
  const totalEquity = totalValue - totalMortgage;
  const totalMonthlyPayments = properties.reduce((sum, p) => sum + p.monthlyPayment, 0);
  const totalRentalIncome = properties.reduce((sum, p) => sum + (p.rentalIncome || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Immobilien Portfolio</h2>
          <p className="text-muted-foreground">Verwalten Sie Ihre Immobilien und Finanzierungen</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setManagementListOpen(true)}>
            <Building2 className="mr-2 h-4 w-4" />
            Hausverwaltungen
          </Button>
          <Button onClick={() => setAddPropertyOpen(true)}>
            <Home className="mr-2 h-4 w-4" />
            Immobilie hinzufügen
          </Button>
        </div>
      </div>

      {/* Portfolio Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Gesamtwert</CardTitle>
            <Euro className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">€{totalValue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              +5.2% zum Vorjahr
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Eigenkapital</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">€{totalEquity.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {((totalEquity / totalValue) * 100).toFixed(1)}% Eigenkapitalquote
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Monatliche Raten</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">€{totalMonthlyPayments.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Gesamte Finanzierungen
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Immobilien</CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{properties.length}</div>
            <p className="text-xs text-muted-foreground">
              Aktive Objekte
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Properties */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {properties.map((property) => {
          const managementInfo = property.propertyManagement 
            ? propertyManagements.find(pm => pm.id === property.propertyManagement)
            : null;

          return (
            <Card key={property.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{property.address}</CardTitle>
                    <p className="text-sm text-muted-foreground">{property.city}, {property.postalCode}</p>
                    <Badge variant="secondary" className="mt-1">{property.type}</Badge>
                  </div>
                  <Badge variant={property.usage === 'rented' ? 'default' : 'outline'}>
                    {property.usage === 'rented' ? 'Vermietet' : 'Eigennutzung'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                    <ImageWithFallback 
                      src={property.images[0] || "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=400&h=225"}
                      alt="Property"
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-muted-foreground">Immobilienwert</div>
                      <div>€{property.value.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Restschuld</div>
                      <div>€{property.mortgage.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Monatliche Rate</div>
                      <div>€{property.monthlyPayment.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Eigenkapital</div>
                      <div>€{(property.value - property.mortgage).toLocaleString()}</div>
                    </div>
                    {property.rentalIncome && (
                      <>
                        <div>
                          <div className="text-sm text-muted-foreground">Mieteinnahmen</div>
                          <div className="text-green-600">+€{property.rentalIncome.toLocaleString()}/Monat</div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">Netto Cash Flow</div>
                          <div className={property.rentalIncome - property.monthlyPayment > 0 ? 'text-green-600' : 'text-red-600'}>
                            {property.rentalIncome - property.monthlyPayment > 0 ? '+' : ''}
                            €{(property.rentalIncome - property.monthlyPayment).toLocaleString()}/Monat
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  {managementInfo && (
                    <div className="p-3 bg-muted/50 rounded-lg border">
                      <div className="flex items-center gap-2 mb-1">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Hausverwaltung</span>
                      </div>
                      <p className="text-sm">{managementInfo.name}</p>
                      <p className="text-xs text-muted-foreground">{managementInfo.contact}</p>
                    </div>
                  )}
                  <Button 
                    className="w-full" 
                    variant="outline"
                    onClick={() => {
                      setSelectedProperty(property);
                      setPropertyDetailsOpen(true);
                    }}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Details & Bearbeiten
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Add Property Dialog */}
      <AddPropertyDialog 
        open={addPropertyOpen} 
        onOpenChange={setAddPropertyOpen}
        onAdd={(property) => {
          setProperties([...properties, property]);
          // Update property management count if property has management
          if (property.propertyManagement) {
            setPropertyManagements(propertyManagements.map(pm => 
              pm.id === property.propertyManagement 
                ? { ...pm, propertiesManaged: pm.propertiesManaged + 1 }
                : pm
            ));
          }
        }}
        propertyManagements={propertyManagements}
      />

      {/* Property Management List Dialog */}
      <Dialog open={managementListOpen} onOpenChange={setManagementListOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Hausverwaltungen</DialogTitle>
            <DialogDescription>
              Verwalten Sie Ihre Hausverwaltungen und deren Leistungen
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <Button onClick={() => setAddManagementOpen(true)} className="w-full">
              <Plus className="mr-2 h-4 w-4" />
              Neue Hausverwaltung hinzufügen
            </Button>

            <div className="grid grid-cols-1 gap-4">
              {propertyManagements.map((management) => (
                <Card key={management.id}>
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold">{management.name}</h3>
                          <p className="text-sm text-muted-foreground">{management.address}</p>
                        </div>
                        <Badge variant="secondary">
                          {management.propertiesManaged} {management.propertiesManaged === 1 ? 'Immobilie' : 'Immobilien'}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Ansprechpartner</p>
                          <p className="font-medium">{management.contact}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Monatliche Gebühr</p>
                          <p className="font-medium">€{management.monthlyFee}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">E-Mail</p>
                          <p className="font-medium">{management.email}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Telefon</p>
                          <p className="font-medium">{management.phone}</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Leistungen</p>
                        <div className="flex flex-wrap gap-2">
                          {management.services.map((service, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {service}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Property Management Dialog */}
      <Dialog open={addManagementOpen} onOpenChange={setAddManagementOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Neue Hausverwaltung hinzufügen</DialogTitle>
            <DialogDescription>
              Fügen Sie eine neue Hausverwaltung hinzu
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-sm font-medium">Firmenname</label>
                <input
                  type="text"
                  className="w-full mt-1 px-3 py-2 border rounded-md"
                  placeholder="z.B. Premium Hausverwaltung GmbH"
                  value={newManagement.name}
                  onChange={(e) => setNewManagement({...newManagement, name: e.target.value})}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Ansprechpartner</label>
                <input
                  type="text"
                  className="w-full mt-1 px-3 py-2 border rounded-md"
                  placeholder="z.B. Michael Schmidt"
                  value={newManagement.contact}
                  onChange={(e) => setNewManagement({...newManagement, contact: e.target.value})}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Monatliche Gebühr (€)</label>
                <input
                  type="number"
                  className="w-full mt-1 px-3 py-2 border rounded-md"
                  placeholder="z.B. 120"
                  value={newManagement.monthlyFee}
                  onChange={(e) => setNewManagement({...newManagement, monthlyFee: e.target.value})}
                />
              </div>

              <div>
                <label className="text-sm font-medium">E-Mail</label>
                <input
                  type="email"
                  className="w-full mt-1 px-3 py-2 border rounded-md"
                  placeholder="z.B. info@hausverwaltung.de"
                  value={newManagement.email}
                  onChange={(e) => setNewManagement({...newManagement, email: e.target.value})}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Telefon</label>
                <input
                  type="tel"
                  className="w-full mt-1 px-3 py-2 border rounded-md"
                  placeholder="z.B. +49 40 123 456 78"
                  value={newManagement.phone}
                  onChange={(e) => setNewManagement({...newManagement, phone: e.target.value})}
                />
              </div>

              <div className="col-span-2">
                <label className="text-sm font-medium">Adresse</label>
                <input
                  type="text"
                  className="w-full mt-1 px-3 py-2 border rounded-md"
                  placeholder="z.B. Verwaltungsstraße 10, 20095 Hamburg"
                  value={newManagement.address}
                  onChange={(e) => setNewManagement({...newManagement, address: e.target.value})}
                />
              </div>

              <div className="col-span-2">
                <label className="text-sm font-medium">Leistungen</label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {availableServices.map((service) => (
                    <label key={service} className="flex items-center gap-2 cursor-pointer p-2 border rounded hover:bg-gray-50">
                      <input
                        type="checkbox"
                        checked={newManagement.services.includes(service)}
                        onChange={() => toggleService(service)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">{service}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={() => setAddManagementOpen(false)}>
              Abbrechen
            </Button>
            <Button 
              onClick={handleAddManagement}
              disabled={!newManagement.name || !newManagement.contact || !newManagement.email}
            >
              Hausverwaltung hinzufügen
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Property Details Dialog */}
      <PropertyDetailsDialog
        open={propertyDetailsOpen}
        onOpenChange={setPropertyDetailsOpen}
        property={selectedProperty}
        onUpdate={(updatedProperty) => {
          setProperties(properties.map(p => 
            p.id === updatedProperty.id ? updatedProperty : p
          ));
        }}
        propertyManagements={propertyManagements}
      />
    </div>
  );
}