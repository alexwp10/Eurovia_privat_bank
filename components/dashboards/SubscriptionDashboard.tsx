import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Star, Shield, Crown, Check, TrendingUp, Calendar, DollarSign, FileText, Phone, Mail, Clock, BarChart3, Users } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { Customer } from '../../App';
import { getAdvisorNameByCustomerId } from '../../utils/advisorMapping';

interface SubscriptionDashboardProps {
  customer: Customer;
}

// Determine customer tier based on total balance
const getCustomerTier = (totalBalance: number) => {
  if (totalBalance >= 25000000) return 'elite';
  if (totalBalance >= 5000000) return 'emerald';
  if (totalBalance >= 1000000) return 'gold';
  return null;
};

const getTierDetails = (tier: string) => {
  const tiers = {
    elite: {
      name: 'ELITE',
      icon: Crown,
      color: '#1F2937',
      borderColor: '#D4AF37',
      gradientClass: 'from-[#1F2937] via-[#374151] to-[#1F2937]',
      badgeClass: 'bg-[#1F2937] border border-[#D4AF37]',
      minAssets: 25000000,
      monthlyFee: 2500,
      features: [
        'Dediziertes Family-Office-Team (24/7)',
        'Zugang zu Co-Investments & Club-Deals',
        'Philanthropie-Advisory & Stiftungsstrukturen',
        'Internationale Steuer- & Rechtsberatung',
        'Private Jet & Concierge Services',
        'Exklusive Networking-Events weltweit'
      ],
      serviceLevel: 'Highest Priority',
      responseTime: '1 Stunde',
      meetingFrequency: 'Wöchentlich'
    },
    emerald: {
      name: 'EMERALD',
      icon: Shield,
      color: '#047857',
      borderColor: '#047857',
      gradientClass: 'from-[#047857] to-[#059669]',
      badgeClass: 'bg-[#047857]',
      minAssets: 5000000,
      monthlyFee: 1200,
      features: [
        'Senior-Advisory-Team & Investment-Komitee',
        'Zugang zu Private Markets & Alternative Assets',
        'Spezialisierte Kredit- & Strukturierungslösungen',
        'Erweiterte Steueroptimierung',
        'Quartalweise Portfolio-Reviews',
        'Premium Banking Services'
      ],
      serviceLevel: 'High Priority',
      responseTime: '4 Stunden',
      meetingFrequency: 'Alle 2 Wochen'
    },
    gold: {
      name: 'GOLD',
      icon: Star,
      color: '#D4AF37',
      borderColor: '#D4AF37',
      gradientClass: 'from-[#D4AF37] to-[#F4D03F]',
      badgeClass: 'bg-[#D4AF37]',
      minAssets: 1000000,
      monthlyFee: 500,
      features: [
        'Persönlicher Relationship Manager',
        'Maßgeschneiderte Portfolio-Lösungen',
        'Bevorzugter Research-Zugang',
        'Exklusives Kartenprogramm',
        'Monatliche Performance-Reports',
        'Zugang zu Private Banking Events'
      ],
      serviceLevel: 'Priority',
      responseTime: '24 Stunden',
      meetingFrequency: 'Monatlich'
    }
  };
  return tiers[tier as keyof typeof tiers];
};

// Mock service usage data
const generateServiceUsage = () => {
  return [
    { month: 'Jul', meetings: 4, emails: 12, calls: 8 },
    { month: 'Aug', meetings: 3, emails: 15, calls: 6 },
    { month: 'Sep', meetings: 5, emails: 18, calls: 10 },
    { month: 'Okt', meetings: 4, emails: 14, calls: 7 },
    { month: 'Nov', meetings: 6, emails: 20, calls: 12 }
  ];
};

const generateBillingHistory = () => {
  return [
    { date: '2024-11-01', amount: 500, status: 'Bezahlt', invoice: 'INV-2024-11' },
    { date: '2024-10-01', amount: 500, status: 'Bezahlt', invoice: 'INV-2024-10' },
    { date: '2024-09-01', amount: 500, status: 'Bezahlt', invoice: 'INV-2024-09' },
    { date: '2024-08-01', amount: 500, status: 'Bezahlt', invoice: 'INV-2024-08' }
  ];
};

export function SubscriptionDashboard({ customer }: SubscriptionDashboardProps) {
  const customerTier = getCustomerTier(customer.totalBalance);
  const advisorName = getAdvisorNameByCustomerId(customer.id);
  const advisorInitials = advisorName.split(' ').map(n => n[0]).join('');
  const tierDetails = getTierDetails(customerTier);
  const serviceUsage = generateServiceUsage();
  const billingHistory = generateBillingHistory();

  const Icon = tierDetails.icon;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl">Kundenmodell Übersicht</h2>
        <p className="text-gray-600">Abo-Details und Service-Level für {customer.name}</p>
      </div>

      {/* Current Tier Status */}
      <Card className="border-2" style={{ borderColor: tierDetails.borderColor }}>
        <CardContent className="p-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-6">
              <div 
                className="w-20 h-20 rounded-full flex items-center justify-center text-white"
                style={{ backgroundColor: tierDetails.color }}
              >
                <Icon className="h-10 w-10" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Aktuelles Kundenmodell</p>
                <h3 className="text-3xl mt-1">{tierDetails.name}</h3>
                <div className="flex items-center gap-2 mt-2">
                  <Badge className={`${tierDetails.badgeClass} text-white`}>
                    {tierDetails.serviceLevel}
                  </Badge>
                  <Badge variant="outline">Aktiv seit {formatDate(customer.joinDate)}</Badge>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Portfoliowert</p>
              <p className="text-2xl mt-1">{formatCurrency(customer.totalBalance)}</p>
              <p className="text-sm text-gray-600 mt-2">Monatliche Gebühr</p>
              <p className="text-xl mt-1">{formatCurrency(tierDetails.monthlyFee)}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t">
            <div>
              <p className="text-sm text-gray-600 mb-1">Response Time (SLA)</p>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" style={{ color: tierDetails.color }} />
                <p className="font-medium">{tierDetails.responseTime}</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Meeting-Frequenz</p>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" style={{ color: tierDetails.color }} />
                <p className="font-medium">{tierDetails.meetingFrequency}</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Mindest-Assets</p>
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" style={{ color: tierDetails.color }} />
                <p className="font-medium">{formatCurrency(tierDetails.minAssets)}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Service Features & Usage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Inkludierte Services</CardTitle>
            <CardDescription>Verfügbare Leistungen für dieses Kundenmodell</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {tierDetails.features.map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <Check className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: tierDetails.color }} />
                  <p className="text-sm">{feature}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Service-Nutzung (Letzte 5 Monate)</CardTitle>
            <CardDescription>Interaktionen und Kontaktpunkte</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={serviceUsage}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="meetings" fill="#D4AF37" name="Meetings" />
                <Bar dataKey="emails" fill="#2F855A" name="E-Mails" />
                <Bar dataKey="calls" fill="#3B82F6" name="Anrufe" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Gesamt-Meetings</p>
                <p className="text-2xl mt-1">22</p>
                <p className="text-xs text-gray-500 mt-1">Dieses Jahr</p>
              </div>
              <Users className="h-8 w-8" style={{ color: tierDetails.color }} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">E-Mail Kontakte</p>
                <p className="text-2xl mt-1">79</p>
                <p className="text-xs text-gray-500 mt-1">Dieses Jahr</p>
              </div>
              <Mail className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Telefonate</p>
                <p className="text-2xl mt-1">43</p>
                <p className="text-xs text-gray-500 mt-1">Dieses Jahr</p>
              </div>
              <Phone className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Kundenzufriedenheit</p>
                <p className="text-2xl mt-1">9.4/10</p>
                <p className="text-xs text-gray-500 mt-1">Letztes Review</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Billing History */}
      <Card>
        <CardHeader>
          <CardTitle>Abrechnungshistorie</CardTitle>
          <CardDescription>Monatliche Gebühren und Zahlungsstatus</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Datum</th>
                  <th className="text-left py-3 px-4">Rechnungsnummer</th>
                  <th className="text-right py-3 px-4">Betrag</th>
                  <th className="text-center py-3 px-4">Status</th>
                  <th className="text-right py-3 px-4">Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {billingHistory.map((bill, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">{formatDate(bill.date)}</td>
                    <td className="py-3 px-4 font-mono text-sm">{bill.invoice}</td>
                    <td className="text-right py-3 px-4">{formatCurrency(bill.amount)}</td>
                    <td className="text-center py-3 px-4">
                      <Badge className="bg-[#1A4D4D] text-white">{bill.status}</Badge>
                    </td>
                    <td className="text-right py-3 px-4">
                      <Button variant="ghost" size="sm">
                        <FileText className="h-4 w-4 mr-2" />
                        Rechnung
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Contract Information */}
      <Card>
        <CardHeader>
          <CardTitle>Vertragsdetails</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-600 mb-1">Vertragsbeginn</p>
              <p className="font-medium">{formatDate(customer.joinDate)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Nächste Verlängerung</p>
              <p className="font-medium">{formatDate('2025-12-31')}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Vertragslaufzeit</p>
              <p className="font-medium">Unbefristet (Kündigungsfrist: 3 Monate)</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Automatische Verlängerung</p>
              <Badge>Ja</Badge>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t">
            <h4 className="font-medium mb-3">Verantwortlicher Berater</h4>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#B8941F] flex items-center justify-center text-white">
                {advisorInitials}
              </div>
              <div>
                <p className="font-medium">{advisorName}</p>
                <p className="text-sm text-gray-600">Senior Wealth Advisor</p>
              </div>
              <div className="ml-auto flex gap-2">
                <Button variant="outline" size="sm">
                  <Mail className="h-4 w-4 mr-2" />
                  E-Mail
                </Button>
                <Button variant="outline" size="sm">
                  <Phone className="h-4 w-4 mr-2" />
                  Anrufen
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upgrade Potential */}
      {customerTier !== 'elite' && (
        <Card className="bg-gradient-to-r from-[#D4AF37]/10 to-[#2F855A]/10">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <TrendingUp className="h-10 w-10 text-[#D4AF37]" />
                <div>
                  <h4 className="font-medium mb-1">Upgrade-Potenzial</h4>
                  <p className="text-sm text-gray-600">
                    {customerTier === 'gold' && `Bei einem Portfoliowert von ${formatCurrency(5000000)} qualifiziert sich der Kunde für EMERALD`}
                    {customerTier === 'emerald' && `Bei einem Portfoliowert von ${formatCurrency(25000000)} qualifiziert sich der Kunde für ELITE`}
                  </p>
                </div>
              </div>
              <Button variant="outline">
                Upgrade besprechen
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}