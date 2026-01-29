import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Shield, Car, Home, Heart, FileText, Calendar, DollarSign, AlertCircle, CheckCircle, Clock, Download, Mail, Briefcase, Plane, UserCheck } from 'lucide-react';
import type { Customer } from '../../App';

interface InsuranceDashboardProps {
  customer: Customer;
}

interface InsuranceContract {
  id: string;
  type: 'Auto' | 'Home' | 'Health' | 'Life' | 'Liability' | 'Travel' | 'Disability';
  productName: string;
  provider: string;
  contractNumber: string;
  startDate: string;
  endDate?: string;
  status: 'active' | 'expiring' | 'expired' | 'pending';
  monthlyPremium: number;
  yearlyPremium: number;
  coverage: number;
  deductible: number;
  autoRenewal: boolean;
  nextReviewDate: string;
  notes?: string;
  icon: any;
}

// Mock insurance contracts
const generateInsuranceContracts = (customerId: string): InsuranceContract[] => {
  return [
    {
      id: '1',
      type: 'Life',
      productName: 'Lebensversicherung Premium',
      provider: 'Allianz',
      contractNumber: 'ALZ-2019-11-087',
      startDate: '2019-11-20',
      endDate: '2049-11-20',
      status: 'active',
      monthlyPremium: 245.00,
      yearlyPremium: 2940.00,
      coverage: 500000,
      deductible: 0,
      autoRenewal: false,
      nextReviewDate: '2025-11-20',
      notes: 'Versicherungssumme: 500.000 EUR, inkl. Berufsunfähigkeitsschutz',
      icon: Heart
    },
    {
      id: '2',
      type: 'Auto',
      productName: 'KFZ Vollkasko Premium',
      provider: 'HUK-COBURG',
      contractNumber: 'HUK-2021-03-234',
      startDate: '2021-03-15',
      status: 'active',
      monthlyPremium: 89.50,
      yearlyPremium: 1074.00,
      coverage: 100000,
      deductible: 500,
      autoRenewal: true,
      nextReviewDate: '2026-03-15',
      notes: 'Mercedes E-Klasse, Baujahr 2021, Vollkasko mit Werkstattbindung',
      icon: Car
    },
    {
      id: '3',
      type: 'Home',
      productName: 'Wohngebäudeversicherung Plus',
      provider: 'DEVK',
      contractNumber: 'DEVK-2020-06-145',
      startDate: '2020-06-10',
      status: 'active',
      monthlyPremium: 125.00,
      yearlyPremium: 1500.00,
      coverage: 350000,
      deductible: 1000,
      autoRenewal: true,
      nextReviewDate: '2026-06-10',
      notes: 'Einfamilienhaus Berlin-Dahlem, 180 qm Wohnfläche, inkl. Elementarschadenversicherung',
      icon: Home
    },
    {
      id: '4',
      type: 'Health',
      productName: 'Private Krankenversicherung Komfort',
      provider: 'Debeka',
      contractNumber: 'DBK-2018-01-098',
      startDate: '2018-01-15',
      status: 'active',
      monthlyPremium: 545.75,
      yearlyPremium: 6549.00,
      coverage: 0,
      deductible: 1200,
      autoRenewal: true,
      nextReviewDate: '2025-12-31',
      notes: 'Einbettzimmer im Krankenhaus, Chefarztbehandlung, weltweiter Schutz',
      icon: Heart
    },
    {
      id: '5',
      type: 'Liability',
      productName: 'Privathaftpflicht Premium',
      provider: 'ERGO',
      contractNumber: 'ERG-2022-09-056',
      startDate: '2022-09-01',
      status: 'active',
      monthlyPremium: 18.90,
      yearlyPremium: 226.80,
      coverage: 50000000,
      deductible: 0,
      autoRenewal: true,
      nextReviewDate: '2027-09-01',
      notes: 'Deckungssumme 50 Mio. EUR pauschal, inkl. Schlüsselverlust und Mietsachschäden',
      icon: Shield
    },
    {
      id: '6',
      type: 'Travel',
      productName: 'Auslandsreise-Krankenversicherung',
      provider: 'ADAC',
      contractNumber: 'ADAC-2023-05-187',
      startDate: '2023-05-01',
      status: 'expiring',
      monthlyPremium: 8.50,
      yearlyPremium: 102.00,
      coverage: 0,
      deductible: 0,
      autoRenewal: false,
      nextReviewDate: '2025-12-01',
      notes: 'Weltweiter Schutz, Rücktransport, läuft ab in 1 Monat',
      icon: Plane
    },
    {
      id: '7',
      type: 'Disability',
      productName: 'Berufsunfähigkeitsversicherung',
      provider: 'Continentale',
      contractNumber: 'CNT-2020-04-067',
      startDate: '2020-04-01',
      endDate: '2057-04-01',
      status: 'active',
      monthlyPremium: 185.00,
      yearlyPremium: 2220.00,
      coverage: 3000,
      deductible: 0,
      autoRenewal: false,
      nextReviewDate: '2026-04-01',
      notes: 'Monatliche BU-Rente: 3.000 EUR, Verzicht auf abstrakte Verweisung',
      icon: UserCheck
    }
  ];
};

export function InsuranceDashboard({ customer }: InsuranceDashboardProps) {
  const [selectedType, setSelectedType] = useState('all');

  const insuranceContracts = generateInsuranceContracts(customer.id);

  const filteredContracts = selectedType === 'all' 
    ? insuranceContracts 
    : selectedType === 'expiring'
    ? insuranceContracts.filter(contract => contract.status === 'expiring')
    : insuranceContracts.filter(contract => contract.type === selectedType);

  const activeContracts = insuranceContracts.filter(c => c.status === 'active').length;
  const expiringContracts = insuranceContracts.filter(c => c.status === 'expiring').length;
  const totalMonthlyPremiums = insuranceContracts.filter(c => c.status === 'active' || c.status === 'expiring')
    .reduce((sum, c) => sum + c.monthlyPremium, 0);
  const totalYearlyPremiums = insuranceContracts.filter(c => c.status === 'active' || c.status === 'expiring')
    .reduce((sum, c) => sum + c.yearlyPremium, 0);
  const totalCoverage = insuranceContracts.filter(c => c.coverage > 0)
    .reduce((sum, c) => sum + c.coverage, 0);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatCoverageAmount = (amount: number) => {
    if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(1)} Mio. €`;
    }
    return formatCurrency(amount);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-[#1A4D4D] text-white"><CheckCircle className="h-3 w-3 mr-1" />Aktiv</Badge>;
      case 'expiring':
        return <Badge variant="destructive"><AlertCircle className="h-3 w-3 mr-1" />Läuft ab</Badge>;
      case 'expired':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Abgelaufen</Badge>;
      case 'pending':
        return <Badge variant="outline"><Clock className="h-3 w-3 mr-1" />Ausstehend</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl">Versicherungen</h2>
          <p className="text-gray-600">Alle Versicherungsverträge und Policen von {customer.name}</p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Aktive Policen</p>
                <p className="text-2xl mt-1">{activeContracts}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-[#2F855A]" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Ablaufende</p>
                <p className="text-2xl mt-1">{expiringContracts}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Monatl. Beiträge</p>
                <p className="text-xl mt-1">{formatCurrency(totalMonthlyPremiums)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-[#D4AF37]" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Jährl. Beiträge</p>
                <p className="text-xl mt-1">{formatCurrency(totalYearlyPremiums)}</p>
              </div>
              <Calendar className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Ges. Deckung</p>
                <p className="text-xl mt-1">{formatCoverageAmount(totalCoverage)}</p>
              </div>
              <Shield className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <Tabs value={selectedType} onValueChange={setSelectedType}>
        <TabsList className="grid w-full grid-cols-9">
          <TabsTrigger value="all">Alle</TabsTrigger>
          <TabsTrigger value="expiring" className="text-red-600 data-[state=active]:bg-red-100">
            Ablaufende ({expiringContracts})
          </TabsTrigger>
          <TabsTrigger value="Life">Leben</TabsTrigger>
          <TabsTrigger value="Health">Gesundheit</TabsTrigger>
          <TabsTrigger value="Auto">Auto</TabsTrigger>
          <TabsTrigger value="Home">Immobilie</TabsTrigger>
          <TabsTrigger value="Liability">Haftpflicht</TabsTrigger>
          <TabsTrigger value="Travel">Reise</TabsTrigger>
          <TabsTrigger value="Disability">BU</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedType} className="space-y-4 mt-6">
          {filteredContracts.map(contract => {
            const Icon = contract.icon;
            
            return (
              <Card key={contract.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">{contract.productName}</CardTitle>
                        <CardDescription className="mt-1">
                          {contract.provider} • Vertragsnummer: {contract.contractNumber}
                        </CardDescription>
                      </div>
                    </div>
                    {getStatusBadge(contract.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <p className="text-sm text-gray-600">Vertragsbeginn</p>
                      </div>
                      <p>{formatDate(contract.startDate)}</p>
                    </div>
                    
                    {contract.endDate && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <p className="text-sm text-gray-600">Vertragsende</p>
                        </div>
                        <p>{formatDate(contract.endDate)}</p>
                      </div>
                    )}

                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <p className="text-sm text-gray-600">Nächste Überprüfung</p>
                      </div>
                      <p>{formatDate(contract.nextReviewDate)}</p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="h-4 w-4 text-gray-400" />
                        <p className="text-sm text-gray-600">Automatische Verlängerung</p>
                      </div>
                      <Badge variant={contract.autoRenewal ? 'default' : 'secondary'}>
                        {contract.autoRenewal ? 'Ja' : 'Nein'}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6 pt-6 border-t">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <DollarSign className="h-4 w-4 text-gray-400" />
                        <p className="text-sm text-gray-600">Monatlicher Beitrag</p>
                      </div>
                      <p className="text-lg">{formatCurrency(contract.monthlyPremium)}</p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <DollarSign className="h-4 w-4 text-gray-400" />
                        <p className="text-sm text-gray-600">Jährlicher Beitrag</p>
                      </div>
                      <p className="text-lg">{formatCurrency(contract.yearlyPremium)}</p>
                    </div>

                    {contract.coverage > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Shield className="h-4 w-4 text-gray-400" />
                          <p className="text-sm text-gray-600">Versicherungssumme</p>
                        </div>
                        <p className="text-lg">{formatCoverageAmount(contract.coverage)}</p>
                      </div>
                    )}

                    {contract.deductible > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="h-4 w-4 text-gray-400" />
                          <p className="text-sm text-gray-600">Selbstbeteiligung</p>
                        </div>
                        <p className="text-lg">{formatCurrency(contract.deductible)}</p>
                      </div>
                    )}
                  </div>

                  {contract.notes && (
                    <div className="bg-gray-50 p-4 rounded-lg mb-4">
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">Details:</span> {contract.notes}
                      </p>
                    </div>
                  )}

                  {contract.status === 'expiring' && (
                    <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-4">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                        <div>
                          <p className="text-red-900">
                            <strong>Achtung:</strong> Diese Police läuft bald ab. Bitte kontaktieren Sie den Kunden zur Verlängerung.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Police herunterladen
                    </Button>
                    <Button variant="outline" size="sm">
                      <Mail className="h-4 w-4 mr-2" />
                      Kunde kontaktieren
                    </Button>
                    {contract.status === 'expiring' && (
                      <Button size="sm" className="bg-[#D4AF37] hover:bg-[#B8941F]">
                        Verlängerung einleiten
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>
      </Tabs>

      {filteredContracts.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg text-gray-900 mb-2">Keine Versicherungen gefunden</h3>
            <p className="text-gray-600">
              Für diese Kategorie wurden keine Versicherungsverträge gefunden.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}