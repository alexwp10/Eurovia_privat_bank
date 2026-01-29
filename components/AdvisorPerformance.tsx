import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { ArrowLeft, TrendingUp, TrendingDown, Users, Wallet, PieChart, BarChart3, Filter, Calendar, Crown } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart as RePieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import type { Advisor } from '../App';
import { mockCustomers, mockCustomerPerformance } from '../data/mockData';

interface AdvisorPerformanceProps {
  advisor: Advisor;
  onBack: () => void;
}

// Mock performance data
const generateCustomerPerformance = () => {
  return mockCustomerPerformance;
};

const generateMonthlyPerformance = () => {
  const months = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
  return months.map(month => ({
    month,
    portfolio: Math.random() * 5 + 1,
    benchmark: Math.random() * 4 + 0.5
  }));
};

const generateAssetAllocation = () => {
  return [
    { name: 'Aktien', value: 35, performance: 14.2 },
    { name: 'ETFs', value: 28, performance: 11.5 },
    { name: 'Anleihen', value: 15, performance: 3.8 },
    { name: 'Immobilien', value: 12, performance: 9.2 },
    { name: 'Krypto', value: 6, performance: 22.5 },
    { name: 'Rohstoffe', value: 4, performance: 5.1 }
  ];
};

const COLORS = ['#D4AF37', '#2F855A', '#3B82F6', '#8B5CF6', '#EF4444', '#F59E0B'];

export function AdvisorPerformance({ advisor, onBack }: AdvisorPerformanceProps) {
  const [timeRange, setTimeRange] = useState<'1M' | '3M' | '6M' | '1Y' | 'YTD' | 'ALL'>('YTD');
  const [selectedCustomer, setSelectedCustomer] = useState<string>('all');
  const [selectedAssetClass, setSelectedAssetClass] = useState<string>('all');
  const [selectedRiskLevel, setSelectedRiskLevel] = useState<string>('all');
  const [selectedTier, setSelectedTier] = useState<string>('all');

  const monthlyData = generateMonthlyPerformance();
  const assetAllocation = generateAssetAllocation();

  // Get customers for this advisor only and merge with performance data
  const advisorCustomers = mockCustomers
    .filter(customer => customer.advisorId === advisor.id)
    .map(customer => {
      const perfData = mockCustomerPerformance[customer.id as keyof typeof mockCustomerPerformance];
      return {
        ...customer,
        totalValue: customer.totalBalance,
        performance: 0,
        ytdReturn: 0,
        monthlyReturn: 0,
        riskLevel: 'Mittel',
        topAsset: 'ETFs',
        ...perfData
      };
    });

  // Apply filters
  const filteredCustomers = advisorCustomers.filter(customer => {
    if (selectedCustomer !== 'all' && customer.id !== selectedCustomer) return false;
    if (selectedAssetClass !== 'all' && customer.topAsset !== selectedAssetClass) return false;
    if (selectedRiskLevel !== 'all' && customer.riskLevel !== selectedRiskLevel) return false;
    if (selectedTier !== 'all' && customer.tier !== selectedTier) return false;
    return true;
  });

  const totalPortfolioValue = filteredCustomers.reduce((sum, c) => sum + c.totalValue, 0);
  const avgPerformance = filteredCustomers.length > 0 
    ? filteredCustomers.reduce((sum, c) => sum + (c.performance || 0), 0) / filteredCustomers.length 
    : 0;
  const bestPerformer = filteredCustomers.length > 0 
    ? filteredCustomers.reduce((best, c) => (c.performance || 0) > (best.performance || 0) ? c : best, filteredCustomers[0])
    : null;
  const worstPerformer = filteredCustomers.length > 0
    ? filteredCustomers.reduce((worst, c) => (c.performance || 0) < (worst.performance || 0) ? c : worst, filteredCustomers[0])
    : null;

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

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'ELITE':
        return '👑';
      case 'EMERALD':
        return '💎';
      case 'GOLD':
        return '⭐';
      default:
        return '';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Full Width */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Zurück
              </Button>
              <div>
                <h1 className="text-2xl">Performance-Übersicht</h1>
                <p className="text-gray-600">
                  Portfolio-Analyse für {advisor.name}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <div className="flex gap-1">
                {(['1M', '3M', '6M', '1Y', 'YTD', 'ALL'] as const).map(range => (
                  <Button
                    key={range}
                    variant={timeRange === range ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setTimeRange(range)}
                    className={timeRange === range ? 'bg-[#D4AF37] hover:bg-[#B8941F] text-white' : ''}
                  >
                    {range}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filter & Analyse-Optionen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-sm mb-2 block">Kunde</label>
                <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Kunden</SelectItem>
                    {advisorCustomers.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm mb-2 block">Asset-Klasse</label>
                <Select value={selectedAssetClass} onValueChange={setSelectedAssetClass}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Klassen</SelectItem>
                    <SelectItem value="Aktien">Aktien</SelectItem>
                    <SelectItem value="ETFs">ETFs</SelectItem>
                    <SelectItem value="Anleihen">Anleihen</SelectItem>
                    <SelectItem value="Immobilien">Immobilien</SelectItem>
                    <SelectItem value="Krypto">Krypto</SelectItem>
                    <SelectItem value="Rohstoffe">Rohstoffe</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm mb-2 block">Risiko-Level</label>
                <Select value={selectedRiskLevel} onValueChange={setSelectedRiskLevel}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Level</SelectItem>
                    <SelectItem value="Niedrig">Niedrig</SelectItem>
                    <SelectItem value="Mittel">Mittel</SelectItem>
                    <SelectItem value="Hoch">Hoch</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm mb-2 block">Membership</label>
                <Select value={selectedTier} onValueChange={setSelectedTier}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Memberships</SelectItem>
                    <SelectItem value="ELITE">ELITE 👑</SelectItem>
                    <SelectItem value="EMERALD">EMERALD 💎</SelectItem>
                    <SelectItem value="GOLD">GOLD ⭐</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Gesamt-Portfolio</p>
                  <p className="text-2xl mt-1">{formatCurrency(totalPortfolioValue)}</p>
                </div>
                <Wallet className="h-8 w-8 text-[#D4AF37]" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Durchschn. Performance</p>
                  <p className={`text-2xl mt-1 ${avgPerformance >= 0 ? 'text-[#2F855A]' : 'text-red-600'}`}>
                    {avgPerformance >= 0 ? '+' : ''}{avgPerformance.toFixed(2)}%
                  </p>
                </div>
                {avgPerformance >= 0 ? (
                  <TrendingUp className="h-8 w-8 text-[#2F855A]" />
                ) : (
                  <TrendingDown className="h-8 w-8 text-red-600" />
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Beste Performance</p>
                  <p className="mt-1">{bestPerformer?.name || 'N/A'}</p>
                  <p className="text-[#2F855A]">+{(bestPerformer?.performance || 0).toFixed(2)}%</p>
                </div>
                <TrendingUp className="h-8 w-8 text-[#2F855A]" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Niedrigste Performance</p>
                  <p className="mt-1">{worstPerformer?.name || 'N/A'}</p>
                  <p className={(worstPerformer?.performance || 0) >= 0 ? 'text-[#2F855A]' : 'text-red-600'}>
                    {(worstPerformer?.performance || 0) >= 0 ? '+' : ''}{(worstPerformer?.performance || 0).toFixed(2)}%
                  </p>
                </div>
                <TrendingDown className="h-8 w-8 text-gray-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle>Portfolio-Entwicklung vs. Benchmark</CardTitle>
              <CardDescription>Monatliche Performance im Vergleich</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => `${Number(value).toFixed(2)}%`} />
                  <Legend />
                  <Area type="monotone" dataKey="portfolio" stroke="#D4AF37" fill="#D4AF37" fillOpacity={0.6} name="Portfolio" />
                  <Area type="monotone" dataKey="benchmark" stroke="#2F855A" fill="#2F855A" fillOpacity={0.3} name="Benchmark" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Asset-Allokation</CardTitle>
              <CardDescription>Verteilung nach Anlageklassen</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RePieChart>
                  <Pie
                    data={assetAllocation}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.name}: ${entry.value}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {assetAllocation.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RePieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Asset Class Performance */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Performance nach Asset-Klasse</CardTitle>
            <CardDescription>Rendite der verschiedenen Anlageklassen</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={assetAllocation}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => `${Number(value).toFixed(2)}%`} />
                <Legend />
                <Bar dataKey="performance" fill="#D4AF37" name="Performance (%)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Customer Performance Table */}
        <Card>
          <CardHeader>
            <CardTitle>Kunden-Performance Details</CardTitle>
            <CardDescription>Übersicht aller Kunden und deren Portfolio-Entwicklung</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Kunde</th>
                    <th className="text-right py-3 px-4">Portfolio-Wert</th>
                    <th className="text-right py-3 px-4">Gesamt-Performance</th>
                    <th className="text-right py-3 px-4">YTD</th>
                    <th className="text-right py-3 px-4">Monatlich</th>
                    <th className="text-center py-3 px-4">Risiko</th>
                    <th className="text-center py-3 px-4">Top Asset</th>
                    <th className="text-center py-3 px-4">Tier</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map(customer => (
                    <tr key={customer.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">{customer.name}</td>
                      <td className="text-right py-3 px-4">{formatCurrency(customer.totalValue)}</td>
                      <td className={`text-right py-3 px-4 ${customer.performance >= 0 ? 'text-[#2F855A]' : 'text-red-600'}`}>
                        {customer.performance >= 0 ? '+' : ''}{customer.performance.toFixed(2)}%
                      </td>
                      <td className={`text-right py-3 px-4 ${customer.ytdReturn >= 0 ? 'text-[#2F855A]' : 'text-red-600'}`}>
                        {customer.ytdReturn >= 0 ? '+' : ''}{customer.ytdReturn.toFixed(2)}%
                      </td>
                      <td className={`text-right py-3 px-4 ${customer.monthlyReturn >= 0 ? 'text-[#2F855A]' : 'text-red-600'}`}>
                        {customer.monthlyReturn >= 0 ? '+' : ''}{customer.monthlyReturn.toFixed(2)}%
                      </td>
                      <td className="text-center py-3 px-4">
                        <Badge variant={
                          customer.riskLevel === 'Hoch' ? 'destructive' :
                          customer.riskLevel === 'Mittel' ? 'default' : 'secondary'
                        }>
                          {customer.riskLevel}
                        </Badge>
                      </td>
                      <td className="text-center py-3 px-4">
                        <Badge variant="outline">{customer.topAsset}</Badge>
                      </td>
                      <td className="text-center py-3 px-4">
                        <Badge variant="outline" className={getTierColor(customer.tier)}>
                          {getTierIcon(customer.tier)}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}