import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { RiskItem } from './RiskItem';
import { 
  AlertTriangle, 
  Shield, 
  TrendingDown, 
  CreditCard, 
  AlertCircle,
  UserX,
  Calendar,
  ArrowLeft,
  Eye
} from 'lucide-react';
import type { Customer } from '../App';
import { mockCustomers } from '../data/mockData';

interface RiskOverviewProps {
  advisorId: string;
  onBack: () => void;
  onCustomerSelect: (customer: Customer) => void;
}

interface RiskItem {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAvatar?: string;
  riskType: 'low-credit' | 'expiring-insurance' | 'negative-performance' | 'high-debt' | 'missing-insurance' | 'inactive-high-value';
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  value?: string;
  actionRequired: string;
  dueDate?: string;
  history?: RiskHistoryEntry[];
}

interface RiskHistoryEntry {
  date: string;
  severity: 'high' | 'medium' | 'low';
  severityValue: number;
  comment?: string;
  changedBy?: string;
}

interface RiskAdjustment {
  riskId: string;
  newSeverity: 'high' | 'medium' | 'low';
  comment: string;
}

// Generate mock history for risk development
const generateRiskHistory = (currentSeverity: 'high' | 'medium' | 'low'): RiskHistoryEntry[] => {
  const severityToValue = { high: 3, medium: 2, low: 1 };
  const currentValue = severityToValue[currentSeverity];
  
  const history: RiskHistoryEntry[] = [];
  const today = new Date();
  
  // Generate 6 months of history
  for (let i = 5; i >= 0; i--) {
    const date = new Date(today);
    date.setMonth(date.getMonth() - i);
    
    let severity: 'high' | 'medium' | 'low';
    let value: number;
    
    if (i === 0) {
      // Current value
      severity = currentSeverity;
      value = currentValue;
    } else {
      // Random progression towards current value
      const progression = (5 - i) / 5;
      if (currentValue === 3) {
        // High risk - started lower
        value = Math.min(3, Math.floor(1 + progression * 2.5));
      } else if (currentValue === 2) {
        // Medium risk - varied
        value = Math.floor(1.5 + Math.random() * 1);
      } else {
        // Low risk - started higher
        value = Math.max(1, Math.floor(3 - progression * 2));
      }
      
      if (value >= 2.5) severity = 'high';
      else if (value >= 1.5) severity = 'medium';
      else severity = 'low';
    }
    
    history.push({
      date: date.toISOString().split('T')[0],
      severity,
      severityValue: value,
      comment: i === 0 ? undefined : i === 3 ? 'Automatische Bewertung nach Kreditprüfung' : undefined,
      changedBy: i === 3 ? 'System' : undefined
    });
  }
  
  return history;
};

const mockRiskData: RiskItem[] = [
  {
    id: 'r2',
    customerId: '1',
    customerName: 'Anna Becker',
    customerEmail: 'anna.becker@email.com',
    customerPhone: '+49 171 1234567',
    riskType: 'expiring-insurance',
    severity: 'high',
    title: 'Ablaufende Kfz-Versicherung',
    description: 'Versicherung läuft in 15 Tagen ab',
    value: 'Ablauf: 05.12.2024',
    actionRequired: 'Dringend Verlängerung oder Neuabschluss klären',
    dueDate: '2024-12-05',
    history: generateRiskHistory('high')
  },
  {
    id: 'r3',
    customerId: '2',
    customerName: 'Michael Fischer',
    customerEmail: 'michael.fischer@email.com',
    customerPhone: '+49 172 2345678',
    riskType: 'negative-performance',
    severity: 'medium',
    title: 'Negative Portfolio-Performance',
    description: 'Investmentportfolio hat in den letzten 6 Monaten 8.5% verloren',
    value: '-€7,565',
    actionRequired: 'Portfolio-Rebalancing und Anlagestrategie überprüfen',
    history: generateRiskHistory('medium')
  },
  {
    id: 'r5',
    customerId: '2',
    customerName: 'Michael Fischer',
    customerEmail: 'michael.fischer@email.com',
    customerPhone: '+49 172 2345678',
    riskType: 'missing-insurance',
    severity: 'medium',
    title: 'Fehlende Berufsunfähigkeitsversicherung',
    description: 'Kunde hat keine BU-Versicherung trotz Empfehlung',
    value: 'Empfohlene Deckung: €2.500/Monat',
    actionRequired: 'Beratungstermin zur BU-Absicherung',
    history: generateRiskHistory('medium')
  },
  {
    id: 'r6',
    customerId: '1',
    customerName: 'Anna Becker',
    customerEmail: 'anna.becker@email.com',
    customerPhone: '+49 171 1234567',
    riskType: 'high-debt',
    severity: 'medium',
    title: 'Hohe Kreditauslastung',
    description: 'Kreditkarten zu 85% ausgelastet',
    value: '€8.500 von €10.000',
    actionRequired: 'Schuldenmanagement-Beratung anbieten',
    history: generateRiskHistory('medium')
  },
  {
    id: 'r7',
    customerId: '3',
    customerName: 'Dr. Thomas Weber',
    customerEmail: 'thomas.weber@email.com',
    customerPhone: '+49 173 3456789',
    riskType: 'expiring-insurance',
    severity: 'low',
    title: 'Ablaufende Hausratversicherung',
    description: 'Versicherung läuft in 60 Tagen ab',
    value: 'Ablauf: 20.01.2025',
    actionRequired: 'Verlängerung vorbereiten',
    dueDate: '2025-01-20',
    history: generateRiskHistory('low')
  },
  {
    id: 'r8',
    customerId: '6',
    customerName: 'Lukas Hoffmann',
    customerEmail: 'lukas.hoffmann@email.com',
    customerPhone: '+49 176 6789012',
    riskType: 'missing-insurance',
    severity: 'high',
    title: 'Keine Haftpflichtversicherung',
    description: 'Kunde besitzt keine private Haftpflichtversicherung',
    value: 'Kritisches Risiko',
    actionRequired: 'Sofortige Beratung und Abschluss empfohlen',
    history: generateRiskHistory('high')
  }
];

export function RiskOverview({ advisorId, onBack, onCustomerSelect }: RiskOverviewProps) {
  const [selectedSeverity, setSelectedSeverity] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [selectedType, setSelectedType] = useState<string>('all');

  // Get customer IDs for this advisor
  const advisorCustomerIds = mockCustomers
    .filter(customer => customer.advisorId === advisorId)
    .map(customer => customer.id);

  // Filter risks by advisor's customers
  const advisorRisks = mockRiskData.filter(risk => 
    advisorCustomerIds.includes(risk.customerId)
  );

  const filteredRisks = advisorRisks.filter(risk => {
    const severityMatch = selectedSeverity === 'all' || risk.severity === selectedSeverity;
    const typeMatch = selectedType === 'all' || risk.riskType === selectedType;
    return severityMatch && typeMatch;
  });

  const riskCounts = {
    high: advisorRisks.filter(r => r.severity === 'high').length,
    medium: advisorRisks.filter(r => r.severity === 'medium').length,
    low: advisorRisks.filter(r => r.severity === 'low').length
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'low': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRiskIcon = (riskType: string) => {
    switch (riskType) {
      case 'low-credit': return CreditCard;
      case 'expiring-insurance': return Calendar;
      case 'negative-performance': return TrendingDown;
      case 'high-debt': return AlertCircle;
      case 'missing-insurance': return Shield;
      case 'inactive-high-value': return UserX;
      default: return AlertTriangle;
    }
  };

  const getRiskTypeLabel = (riskType: string) => {
    switch (riskType) {
      case 'low-credit': return 'Bonität';
      case 'expiring-insurance': return 'Ablaufend';
      case 'negative-performance': return 'Performance';
      case 'high-debt': return 'Verschuldung';
      case 'missing-insurance': return 'Fehlend';
      case 'inactive-high-value': return 'Inaktiv';
      default: return 'Sonstiges';
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Full Width */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center gap-4">
              <Button variant="outline" onClick={onBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Zurück
              </Button>
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">Risikoübersicht</h1>
                <p className="text-gray-600">
                  Identifizierte Risiken und erforderliche Maßnahmen
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Risk Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-red-900">Hohe Priorität</p>
                  <p className="text-3xl font-semibold text-red-900 mt-1">{riskCounts.high}</p>
                  <p className="text-xs text-red-700 mt-1">Sofortige Maßnahmen erforderlich</p>
                </div>
                <AlertTriangle className="h-10 w-10 text-red-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-orange-200 bg-orange-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-900">Mittlere Priorität</p>
                  <p className="text-3xl font-semibold text-orange-900 mt-1">{riskCounts.medium}</p>
                  <p className="text-xs text-orange-700 mt-1">Zeitnahes Handeln empfohlen</p>
                </div>
                <AlertCircle className="h-10 w-10 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-yellow-200 bg-yellow-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-yellow-900">Niedrige Priorität</p>
                  <p className="text-3xl font-semibold text-yellow-900 mt-1">{riskCounts.low}</p>
                  <p className="text-xs text-yellow-700 mt-1">Beobachten und planen</p>
                </div>
                <Eye className="h-10 w-10 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-wrap gap-4">
              <div className="flex gap-2">
                <Button
                  variant={selectedSeverity === 'all' ? 'default' : 'outline'}
                  onClick={() => setSelectedSeverity('all')}
                  size="sm"
                >
                  Alle Risiken
                </Button>
                <Button
                  variant={selectedSeverity === 'high' ? 'default' : 'outline'}
                  onClick={() => setSelectedSeverity('high')}
                  size="sm"
                  className={selectedSeverity === 'high' ? 'bg-red-600 hover:bg-red-700' : ''}
                >
                  Hoch ({riskCounts.high})
                </Button>
                <Button
                  variant={selectedSeverity === 'medium' ? 'default' : 'outline'}
                  onClick={() => setSelectedSeverity('medium')}
                  size="sm"
                  className={selectedSeverity === 'medium' ? 'bg-orange-600 hover:bg-orange-700' : ''}
                >
                  Mittel ({riskCounts.medium})
                </Button>
                <Button
                  variant={selectedSeverity === 'low' ? 'default' : 'outline'}
                  onClick={() => setSelectedSeverity('low')}
                  size="sm"
                  className={selectedSeverity === 'low' ? 'bg-yellow-600 hover:bg-yellow-700' : ''}
                >
                  Niedrig ({riskCounts.low})
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Risk Items */}
        <div className="space-y-4">
          {filteredRisks.map((risk) => {
            const Icon = getRiskIcon(risk.riskType);
            
            return (
              <RiskItem
                key={risk.id}
                risk={risk}
                Icon={Icon}
                getSeverityColor={getSeverityColor}
                getRiskTypeLabel={getRiskTypeLabel}
                getInitials={getInitials}
                onCustomerSelect={(customerId) => {
                  const customer = {
                    id: customerId,
                    name: risk.customerName,
                    email: risk.customerEmail,
                    phone: risk.customerPhone,
                    accountNumber: 'DE89 3704 0044 0532 0130 00',
                    advisorId: advisorId,
                    status: 'active' as const,
                    totalBalance: 0,
                    creditScore: 0,
                    joinDate: '2024-01-01'
                  };
                  onCustomerSelect(customer);
                }}
                advisorId={advisorId}
              />
            );
          })}
        </div>

        {filteredRisks.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <Eye className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Risiken gefunden</h3>
              <p className="text-gray-600">
                Für die ausgewählten Filter wurden keine Risiken identifiziert.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}