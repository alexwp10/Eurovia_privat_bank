import React, { useState, useEffect } from 'react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from './ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { useLanguage } from '../contexts/LanguageContext';
import {
  Mail,
  Phone,
  MapPin,
  Calendar,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Shield,
  Wallet,
  Home,
  Bitcoin,
  CreditCard,
  Users,
  FileText,
  Settings,
  Download,
  Globe,
  Check,
  Lock,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { getAccessibleSummary, formatCurrency, getBlockedMessage } from '../data/permissionFilters';

interface CustomerData {
  id: string;
  customerId?: string; // NEW: Add actual customer ID for data lookup
  name: string;
  email: string;
  phone: string;
  tier: 'GOLD' | 'EMERALD' | 'ELITE';
  avatar?: string;
  joinDate: string;
  address?: string;
  totalAssets: number;
  portfolioValue: number;
  monthlyReturn: number;
  yearlyReturn: number;
}

interface CustomerProfileProps {
  customer: CustomerData | null;
  isOpen: boolean;
  onClose: () => void;
}

export function CustomerProfile({ customer, isOpen, onClose }: CustomerProfileProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const [dynamicData, setDynamicData] = useState<ReturnType<typeof getAccessibleSummary> | null>(null);

  // Load dynamic data based on permissions
  useEffect(() => {
    if (customer && customer.customerId) {
      const summary = getAccessibleSummary(customer.customerId);
      setDynamicData(summary);
    }
  }, [customer]);

  // Listen for data updates
  useEffect(() => {
    if (!customer?.customerId) return;

    const handleDataUpdate = () => {
      const summary = getAccessibleSummary(customer.customerId!);
      setDynamicData(summary);
    };

    window.addEventListener('customerAssetsChanged', handleDataUpdate);
    window.addEventListener('permissionsChanged', handleDataUpdate);

    return () => {
      window.removeEventListener('customerAssetsChanged', handleDataUpdate);
      window.removeEventListener('permissionsChanged', handleDataUpdate);
    };
  }, [customer]);

  if (!customer) return null;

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

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  // Mock data for charts
  const portfolioHistory = [
    { month: 'Jun', value: 1850000, benchmark: 1800000 },
    { month: 'Jul', value: 1920000, benchmark: 1850000 },
    { month: 'Aug', value: 1880000, benchmark: 1880000 },
    { month: 'Sep', value: 1950000, benchmark: 1920000 },
    { month: 'Okt', value: 2100000, benchmark: 1980000 },
    { month: 'Nov', value: 2250000, benchmark: 2050000 },
  ];

  // Dynamic asset allocation based on permissions
  const totalAccessibleAssets = dynamicData?.totalAssets || customer.totalAssets;
  
  // Build asset allocation array
  const buildAssetAllocation = () => {
    if (!dynamicData) {
      // Fallback to mock data if no dynamic data
      return [
        { name: 'Aktien', value: 45, amount: 1012500, locked: false },
        { name: 'Anleihen', value: 25, amount: 562500, locked: false },
        { name: 'Immobilien', value: 15, amount: 337500, locked: false },
        { name: 'Krypto', value: 10, amount: 225000, locked: false },
        { name: 'Cash', value: 5, amount: 112500, locked: false },
      ];
    }

    const allocation = [];
    const total = totalAccessibleAssets || 1; // Prevent division by zero

    // Stocks (if has investment or trading access)
    if (dynamicData.hasAccess.investments || dynamicData.hasAccess.trading) {
      const stockValue = dynamicData.portfolioValue * 0.6; // Assume 60% of portfolio is stocks
      if (stockValue > 0) {
        allocation.push({
          name: 'Aktien',
          value: Math.round((stockValue / total) * 100),
          amount: Math.round(stockValue),
          locked: false,
        });
      }
    }

    // Real Estate
    if (dynamicData.hasAccess.realEstate && dynamicData.realEstateValue > 0) {
      allocation.push({
        name: 'Immobilien',
        value: Math.round((dynamicData.realEstateValue / total) * 100),
        amount: dynamicData.realEstateValue,
        locked: false,
      });
    }

    // Crypto
    if (dynamicData.hasAccess.crypto && dynamicData.cryptoValue > 0) {
      allocation.push({
        name: 'Krypto',
        value: Math.round((dynamicData.cryptoValue / total) * 100),
        amount: dynamicData.cryptoValue,
        locked: false,
      });
    }

    // Cash / Banking
    if (dynamicData.hasAccess.banking && dynamicData.cashValue > 0) {
      allocation.push({
        name: 'Cash',
        value: Math.round((dynamicData.cashValue / total) * 100),
        amount: dynamicData.cashValue,
        locked: false,
      });
    }

    // Show locked sections
    if (dynamicData.blockedCount > 0) {
      dynamicData.blockedSections.forEach((section) => {
        const sectionNames: Record<string, string> = {
          investments: 'Aktien',
          trading: 'Aktien',
          houses: 'Immobilien',
          crypto: 'Krypto',
          banking: 'Cash',
        };

        const name = sectionNames[section];
        if (name && !allocation.find((a) => a.name === name)) {
          allocation.push({
            name: `${name} (gesperrt)`,
            value: 0,
            amount: 0,
            locked: true,
          });
        }
      });
    }

    return allocation.length > 0 ? allocation : [
      { name: 'Keine Daten verfügbar', value: 100, amount: 0, locked: true }
    ];
  };

  const assetAllocation = buildAssetAllocation();

  const COLORS = ['#1A4D4D', '#D4AF37', '#3B82F6', '#8B5CF6', '#10B981', '#EF4444', '#F97316'];

  const performanceMetrics = [
    { period: '1M', return: 7.2, benchmark: 4.5 },
    { period: '3M', return: 15.8, benchmark: 12.3 },
    { period: '6M', return: 21.6, benchmark: 18.2 },
    { period: 'YTD', return: 24.3, benchmark: 19.8 },
    { period: '1Y', return: 28.5, benchmark: 22.1 },
  ];

  const riskMetrics = [
    { category: 'Marktrisiko', level: 2, max: 3, color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
    { category: 'Liquiditätsrisiko', level: 1, max: 3, color: 'text-green-600', bgColor: 'bg-green-100' },
    { category: 'Kreditrisiko', level: 3, max: 3, color: 'text-red-600', bgColor: 'bg-red-100' },
    { category: 'Operationelles Risiko', level: 1, max: 3, color: 'text-green-600', bgColor: 'bg-green-100' },
    { category: 'Compliance-Risiko', level: 2, max: 3, color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
    { category: 'Reputationsrisiko', level: 1, max: 3, color: 'text-green-600', bgColor: 'bg-green-100' },
  ];

  const riskHistory = [
    { month: 'Jun', overall: 1.8 },
    { month: 'Jul', overall: 1.9 },
    { month: 'Aug', overall: 2.1 },
    { month: 'Sep', overall: 2.0 },
    { month: 'Okt', overall: 2.2 },
    { month: 'Nov', overall: 1.8 },
  ];

  const recentActivities = [
    { date: '2024-11-18', type: 'Transaktion', description: 'Überweisung €50,000', icon: Wallet },
    { date: '2024-11-15', type: 'Dokument', description: 'Quartalsbericht Q4 erstellt', icon: FileText },
    { date: '2024-11-10', type: 'Meeting', description: 'Portfolio-Review durchgeführt', icon: Users },
    { date: '2024-11-05', type: 'Risiko', description: 'Kreditrisiko auf Mittel angepasst', icon: AlertTriangle },
    { date: '2024-10-28', type: 'Investment', description: 'ETF-Sparplan erhöht', icon: TrendingUp },
  ];

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-4xl overflow-y-auto">
        <SheetHeader>
          <div className="flex items-start gap-4 pb-4 border-b">
            <Avatar className="h-16 w-16">
              <AvatarImage src={customer.avatar} />
              <AvatarFallback className={`${getTierColor(customer.tier)} text-white text-xl`}>
                {getInitials(customer.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <SheetTitle className="text-2xl">{customer.name}</SheetTitle>
                <Badge className={getTierColor(customer.tier)}>{customer.tier}</Badge>
              </div>
              <SheetDescription>Kundennummer: {customer.id}</SheetDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setSettingsOpen(true)}>
                <Settings className="h-4 w-4 mr-2" />
                {t('common.settings')}
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                {t('common.export')}
              </Button>
            </div>
          </div>
        </SheetHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">{t('profile.tabs.overview')}</TabsTrigger>
            <TabsTrigger value="performance">{t('profile.tabs.performance')}</TabsTrigger>
            <TabsTrigger value="risk">Risiko</TabsTrigger>
            <TabsTrigger value="activity">Aktivität</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4 mt-4">
            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Kontaktinformationen</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-gray-500" />
                  <div>
                    <div className="text-sm text-gray-600">E-Mail</div>
                    <div className="font-medium">{customer.email}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-gray-500" />
                  <div>
                    <div className="text-sm text-gray-600">Telefon</div>
                    <div className="font-medium">{customer.phone}</div>
                  </div>
                </div>
                {customer.address && (
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-gray-500" />
                    <div>
                      <div className="text-sm text-gray-600">Adresse</div>
                      <div className="font-medium">{customer.address}</div>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-gray-500" />
                  <div>
                    <div className="text-sm text-gray-600">Kunde seit</div>
                    <div className="font-medium">
                      {new Date(customer.joinDate).toLocaleDateString('de-DE', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-sm text-gray-600 mb-1">Gesamtvermögen</div>
                  <div className="text-2xl font-bold">€{customer.totalAssets.toLocaleString('de-DE')}</div>
                  <div className="flex items-center gap-1 text-sm text-green-600 mt-2">
                    <TrendingUp className="h-4 w-4" />
                    +{customer.yearlyReturn}% YTD
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-sm text-gray-600 mb-1">Portfolio-Wert</div>
                  <div className="text-2xl font-bold">€{customer.portfolioValue.toLocaleString('de-DE')}</div>
                  <div className="flex items-center gap-1 text-sm text-green-600 mt-2">
                    <TrendingUp className="h-4 w-4" />
                    +{customer.monthlyReturn}% MTD
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-sm text-gray-600 mb-1">Risiko-Level</div>
                  <div className="text-2xl font-bold">Mittel</div>
                  <div className="flex items-center gap-1 text-sm text-yellow-600 mt-2">
                    <AlertTriangle className="h-4 w-4" />
                    1.8 / 3.0
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Asset Allocation */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Vermögensaufteilung</CardTitle>
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <Shield className="h-3 w-3" />
                  Es werden nur Vermögenswerte angezeigt, für die eine Berechtigung erteilt wurde
                </p>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="flex-1">
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={assetAllocation}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {assetAllocation.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value: any, name: any, props: any) => [
                            `€${props.payload.amount.toLocaleString('de-DE')}`,
                            name,
                          ]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex-1 space-y-3">
                    {assetAllocation.map((asset, index) => (
                      <div key={asset.name} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <span className="text-sm">{asset.name}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">€{asset.amount.toLocaleString('de-DE')}</div>
                          <div className="text-xs text-gray-600">{asset.value}%</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance" className="space-y-4 mt-4">
            {/* Performance Comparison */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Performance vs. Benchmark</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={portfolioHistory}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1A4D4D" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#1A4D4D" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorBenchmark" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => `€${(value / 1000000).toFixed(1)}M`}
                    />
                    <Tooltip
                      formatter={(value: any) => `€${value.toLocaleString('de-DE')}`}
                      contentStyle={{ borderRadius: '8px' }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="value"
                      name="Portfolio"
                      stroke="#1A4D4D"
                      fillOpacity={1}
                      fill="url(#colorValue)"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="benchmark"
                      name="Benchmark"
                      stroke="#D4AF37"
                      fillOpacity={1}
                      fill="url(#colorBenchmark)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Performance Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Rendite-Vergleich</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {performanceMetrics.map((metric) => (
                    <div key={metric.period} className="flex items-center gap-4">
                      <div className="w-16 font-medium text-gray-700">{metric.period}</div>
                      <div className="flex-1">
                        <div className="flex gap-2 mb-1">
                          <div className="flex-1">
                            <div className="flex justify-between text-sm mb-1">
                              <span>Portfolio</span>
                              <span className="font-medium text-green-600">+{metric.return}%</span>
                            </div>
                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#1A4D4D]"
                                style={{ width: `${Math.min((metric.return / 30) * 100, 100)}%` }}
                              />
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between text-sm mb-1">
                              <span>Benchmark</span>
                              <span className="font-medium text-gray-600">+{metric.benchmark}%</span>
                            </div>
                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#D4AF37]"
                                style={{ width: `${Math.min((metric.benchmark / 30) * 100, 100)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Risk Tab */}
          <TabsContent value="risk" className="space-y-4 mt-4">
            {/* Risk Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Risiko-Kategorien</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {riskMetrics.map((risk) => (
                  <div key={risk.category}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">{risk.category}</span>
                      <Badge className={risk.bgColor + ' ' + risk.color}>
                        {risk.level === 3 ? 'Hoch' : risk.level === 2 ? 'Mittel' : 'Niedrig'}
                      </Badge>
                    </div>
                    <div className="flex gap-1">
                      {[...Array(risk.max)].map((_, i) => (
                        <div
                          key={i}
                          className={`h-2 flex-1 rounded-full ${
                            i < risk.level
                              ? risk.level === 3
                                ? 'bg-red-600'
                                : risk.level === 2
                                ? 'bg-yellow-600'
                                : 'bg-green-600'
                              : 'bg-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Risk History */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Risikoentwicklung (6 Monate)</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={riskHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis
                      domain={[0, 3]}
                      ticks={[0, 1, 2, 3]}
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => {
                        if (value === 3) return 'Hoch';
                        if (value === 2) return 'Mittel';
                        if (value === 1) return 'Niedrig';
                        return '';
                      }}
                    />
                    <Tooltip
                      formatter={(value: any) => {
                        const v = Number(value);
                        if (v >= 2.5) return ['Hoch', 'Gesamt-Risiko'];
                        if (v >= 1.5) return ['Mittel', 'Gesamt-Risiko'];
                        return ['Niedrig', 'Gesamt-Risiko'];
                      }}
                      contentStyle={{ borderRadius: '8px' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="overall"
                      name="Gesamt-Risiko"
                      stroke="#DC2626"
                      strokeWidth={3}
                      dot={{ fill: '#DC2626', r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Activity Tab */}
          <TabsContent value="activity" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Letzte Aktivitäten</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivities.map((activity, index) => {
                    const Icon = activity.icon;
                    return (
                      <div key={index} className="flex items-start gap-3 pb-4 border-b last:border-0 last:pb-0">
                        <div className="p-2 bg-gray-100 rounded-lg">
                          <Icon className="h-5 w-5 text-gray-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="font-medium">{activity.description}</div>
                              <div className="text-sm text-gray-600 mt-1">{activity.type}</div>
                            </div>
                            <div className="text-sm text-gray-500">
                              {new Date(activity.date).toLocaleDateString('de-DE', {
                                day: '2-digit',
                                month: 'short',
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </SheetContent>

      {/* Settings Dialog */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              {t('settings.title')}
            </DialogTitle>
            <DialogDescription>
              {t('settings.languageDesc')}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Language Selection */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Globe className="h-5 w-5 text-gray-500" />
                <h3 className="font-medium">{t('settings.language')}</h3>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setLanguage('de')}
                  className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                    language === 'de'
                      ? 'border-[#1A4D4D] bg-[#1A4D4D]/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">🇩🇪</div>
                    <span className="font-medium">{t('settings.german')}</span>
                  </div>
                  {language === 'de' && <Check className="h-5 w-5 text-[#1A4D4D]" />}
                </button>

                <button
                  onClick={() => setLanguage('en')}
                  className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                    language === 'en'
                      ? 'border-[#1A4D4D] bg-[#1A4D4D]/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">🇬🇧</div>
                    <span className="font-medium">{t('settings.english')}</span>
                  </div>
                  {language === 'en' && <Check className="h-5 w-5 text-[#1A4D4D]" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSettingsOpen(false)}>
              {t('common.close')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Sheet>
  );
}