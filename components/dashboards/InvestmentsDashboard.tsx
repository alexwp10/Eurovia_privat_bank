import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { TrendingUp, TrendingDown, DollarSign, Wallet, PieChart, BarChart3, Building2, Gem, LineChart } from 'lucide-react';
import type { Customer } from '../../App';

interface InvestmentsDashboardProps {
  customer: Customer;
  onNavigateToTrading?: () => void;
}

export function InvestmentsDashboard({ customer, onNavigateToTrading }: InvestmentsDashboardProps) {
  // Aktien
  const stocks = [
    {
      symbol: 'AAPL',
      name: 'Apple Inc.',
      shares: 50,
      price: 189.50,
      value: 9475.00,
      change: 2.34,
      allocation: 18.5,
      sector: 'Technology'
    },
    {
      symbol: 'MSFT',
      name: 'Microsoft Corp.',
      shares: 35,
      price: 338.20,
      value: 11837.00,
      change: -1.25,
      allocation: 23.1,
      sector: 'Technology'
    },
    {
      symbol: 'GOOGL',
      name: 'Alphabet Inc.',
      shares: 25,
      price: 142.80,
      value: 3570.00,
      change: 1.87,
      allocation: 7.0,
      sector: 'Technology'
    },
    {
      symbol: 'TSLA',
      name: 'Tesla Inc.',
      shares: 20,
      price: 248.50,
      value: 4970.00,
      change: -3.42,
      allocation: 9.7,
      sector: 'Automotive'
    },
    {
      symbol: 'AMZN',
      name: 'Amazon.com Inc.',
      shares: 30,
      price: 145.30,
      value: 4359.00,
      change: 0.95,
      allocation: 8.5,
      sector: 'E-Commerce'
    },
    {
      symbol: 'JPM',
      name: 'JPMorgan Chase',
      shares: 45,
      price: 158.40,
      value: 7128.00,
      change: 1.52,
      allocation: 13.9,
      sector: 'Financials'
    }
  ];

  // ETFs
  const etfs = [
    {
      symbol: 'SPY',
      name: 'SPDR S&P 500 ETF',
      shares: 40,
      price: 432.10,
      value: 17284.00,
      change: 1.12,
      allocation: 33.7,
      category: 'Large Cap Blend'
    },
    {
      symbol: 'QQQ',
      name: 'Invesco QQQ Trust',
      shares: 25,
      price: 368.50,
      value: 9212.50,
      change: 1.89,
      allocation: 18.0,
      category: 'Technology'
    },
    {
      symbol: 'VTI',
      name: 'Vanguard Total Stock Market',
      shares: 50,
      price: 228.90,
      value: 11445.00,
      change: 0.95,
      allocation: 22.3,
      category: 'Total Market'
    },
    {
      symbol: 'IEMG',
      name: 'iShares Emerging Markets',
      shares: 80,
      price: 49.20,
      value: 3936.00,
      change: -0.45,
      allocation: 7.7,
      category: 'Emerging Markets'
    },
    {
      symbol: 'AGG',
      name: 'iShares Core US Aggregate Bond',
      shares: 100,
      price: 93.50,
      value: 9350.00,
      change: 0.15,
      allocation: 18.3,
      category: 'Bonds'
    }
  ];

  // Fonds
  const fonds = [
    {
      symbol: 'VFINX',
      name: 'Vanguard 500 Index Fund',
      shares: 150,
      price: 398.60,
      value: 59790.00,
      change: 1.08,
      allocation: 35.2,
      type: 'Index Fund'
    },
    {
      symbol: 'FMAGX',
      name: 'Fidelity Magellan Fund',
      shares: 200,
      price: 124.30,
      value: 24860.00,
      change: 0.78,
      allocation: 14.6,
      type: 'Active Equity'
    },
    {
      symbol: 'PIMCO',
      name: 'PIMCO Total Return Fund',
      shares: 500,
      price: 98.40,
      value: 49200.00,
      change: -0.12,
      allocation: 28.9,
      type: 'Bond Fund'
    },
    {
      symbol: 'TEMPGF',
      name: 'Templeton Global Bond Fund',
      shares: 300,
      price: 115.80,
      value: 34740.00,
      change: 0.42,
      allocation: 20.4,
      type: 'Global Bond'
    },
    {
      symbol: 'DODGX',
      name: 'Dodge & Cox Stock Fund',
      shares: 75,
      price: 234.50,
      value: 17587.50,
      change: 1.35,
      allocation: 10.3,
      type: 'Value Fund'
    }
  ];

  // Private Equity
  const privateEquity = [
    {
      symbol: 'KKR-PE-VIII',
      name: 'KKR Americas Fund VIII',
      commitment: 500000,
      invested: 375000,
      value: 485000,
      change: 29.3,
      allocation: 32.1,
      vintage: '2020',
      status: 'Active'
    },
    {
      symbol: 'BX-RE-IX',
      name: 'Blackstone Real Estate IX',
      commitment: 300000,
      invested: 285000,
      value: 342000,
      change: 20.0,
      allocation: 22.6,
      vintage: '2021',
      status: 'Active'
    },
    {
      symbol: 'CVC-VII',
      name: 'CVC Capital Partners VII',
      commitment: 400000,
      invested: 320000,
      value: 384000,
      change: 20.0,
      allocation: 25.4,
      vintage: '2019',
      status: 'Active'
    },
    {
      symbol: 'APOLLO-IX',
      name: 'Apollo Investment Fund IX',
      commitment: 250000,
      invested: 200000,
      value: 234000,
      change: 17.0,
      allocation: 15.5,
      vintage: '2022',
      status: 'Active'
    },
    {
      symbol: 'CARLYLE-VI',
      name: 'Carlyle Partners VI',
      commitment: 150000,
      invested: 145000,
      value: 168000,
      change: 15.9,
      allocation: 11.1,
      vintage: '2018',
      status: 'Harvesting'
    }
  ];

  // Hedge Funds
  const hedgeFunds = [
    {
      symbol: 'BWATER-AA',
      name: 'Bridgewater All Weather',
      investment: 500000,
      value: 547000,
      change: 9.4,
      allocation: 28.5,
      strategy: 'Risk Parity',
      lockup: '12 months'
    },
    {
      symbol: 'REN-TECH',
      name: 'Renaissance Medallion',
      investment: 400000,
      value: 476000,
      change: 19.0,
      allocation: 24.8,
      strategy: 'Quant',
      lockup: '24 months'
    },
    {
      symbol: 'CITADEL-WG',
      name: 'Citadel Wellington',
      investment: 300000,
      value: 333000,
      change: 11.0,
      allocation: 17.4,
      strategy: 'Multi-Strategy',
      lockup: '12 months'
    },
    {
      symbol: 'ELLIOT-EH',
      name: 'Elliott Management',
      investment: 350000,
      value: 378000,
      change: 8.0,
      allocation: 19.7,
      strategy: 'Event-Driven',
      lockup: '6 months'
    },
    {
      symbol: 'TWO-SIGMA',
      name: 'Two Sigma Absolute Return',
      investment: 200000,
      value: 218000,
      change: 9.0,
      allocation: 11.4,
      strategy: 'Quantitative',
      lockup: '12 months'
    }
  ];

  // Rohstoffe (Commodities)
  const commodities = [
    {
      symbol: 'GLD',
      name: 'SPDR Gold Trust',
      units: 200,
      price: 185.40,
      value: 37080.00,
      change: 2.15,
      allocation: 35.2,
      commodity: 'Gold'
    },
    {
      symbol: 'SLV',
      name: 'iShares Silver Trust',
      units: 500,
      price: 22.80,
      value: 11400.00,
      change: 3.45,
      allocation: 10.8,
      commodity: 'Silver'
    },
    {
      symbol: 'USO',
      name: 'United States Oil Fund',
      units: 300,
      price: 78.50,
      value: 23550.00,
      change: -1.25,
      allocation: 22.4,
      commodity: 'Crude Oil'
    },
    {
      symbol: 'DBA',
      name: 'Invesco Agriculture Fund',
      units: 400,
      price: 19.30,
      value: 7720.00,
      change: 0.85,
      allocation: 7.3,
      commodity: 'Agriculture'
    },
    {
      symbol: 'PALL',
      name: 'Aberdeen Palladium ETF',
      units: 50,
      price: 245.60,
      value: 12280.00,
      change: 1.95,
      allocation: 11.7,
      commodity: 'Palladium'
    },
    {
      symbol: 'CPER',
      name: 'United States Copper Index',
      units: 250,
      price: 26.40,
      value: 6600.00,
      change: -0.65,
      allocation: 6.3,
      commodity: 'Copper'
    },
    {
      symbol: 'UNG',
      name: 'United States Natural Gas',
      units: 350,
      price: 18.20,
      value: 6370.00,
      change: -2.10,
      allocation: 6.0,
      commodity: 'Natural Gas'
    }
  ];

  // Alle Portfolios kombiniert für Gesamtübersicht
  const allPortfolio = [...stocks, ...etfs, ...fonds];

  // Berechnungen für verschiedene Asset-Klassen
  const stocksValue = stocks.reduce((sum, s) => sum + s.value, 0);
  const etfsValue = etfs.reduce((sum, e) => sum + e.value, 0);
  const fondsValue = fonds.reduce((sum, f) => sum + f.value, 0);
  const peValue = privateEquity.reduce((sum, pe) => sum + pe.value, 0);
  const hfValue = hedgeFunds.reduce((sum, hf) => sum + hf.value, 0);
  const commoditiesValue = commodities.reduce((sum, c) => sum + c.value, 0);
  
  const totalValue = stocksValue + etfsValue + fondsValue + peValue + hfValue + commoditiesValue;

  const renderPortfolioOverview = (data: any[], valueKey: string = 'value') => {
    const totalVal = data.reduce((sum, item) => sum + item[valueKey], 0);
    const totalChg = data.reduce((sum, item) => sum + (item[valueKey] * item.change / 100), 0);
    const changePercent = (totalChg / totalVal) * 100;
    
    return (
      <>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Gesamtwert</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${totalVal.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Portfolio-Wert</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Heutige Änderung</CardTitle>
            {changePercent > 0 ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl ${changePercent > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {changePercent > 0 ? '+' : ''}${totalChg.toFixed(2)}
            </div>
            <p className={`text-xs ${changePercent > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {changePercent > 0 ? '+' : ''}{changePercent.toFixed(2)}%
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Positionen</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{data.length}</div>
            <p className="text-xs text-muted-foreground">Verschiedene Positionen</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Beste Performance</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{data.sort((a, b) => b.change - a.change)[0]?.symbol || 'N/A'}</div>
            <p className="text-xs text-green-600">
              +{data.sort((a, b) => b.change - a.change)[0]?.change.toFixed(2) || '0'}%
            </p>
          </CardContent>
        </Card>
      </>
    );
  };

  const renderHoldings = (data: any[], showExtra?: boolean) => (
    <div className="space-y-4">
      {data.map((holding, index) => (
        <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-sm">
              {holding.symbol?.slice(0, 2) || holding.name.slice(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span>{holding.name}</span>
                <Badge variant="outline">{holding.symbol}</Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                {holding.shares && `${holding.shares} Anteile @ ${holding.price}`}
                {holding.units && `${holding.units} Einheiten @ ${holding.price}`}
                {holding.commitment && `Commitment: ${holding.commitment.toLocaleString()}`}
                {holding.investment && `Investment: ${holding.investment.toLocaleString()}`}
                {showExtra && holding.sector && ` • ${holding.sector}`}
                {showExtra && holding.category && ` • ${holding.category}`}
                {showExtra && holding.type && ` • ${holding.type}`}
                {showExtra && holding.vintage && ` • Jahrgang ${holding.vintage}`}
                {showExtra && holding.strategy && ` • ${holding.strategy}`}
                {showExtra && holding.commodity && ` • ${holding.commodity}`}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div>${holding.value.toLocaleString()}</div>
            <div className="flex items-center gap-2">
              <div className={`text-sm ${holding.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {holding.change > 0 ? '+' : ''}{holding.change.toFixed(2)}%
              </div>
              <div className="text-xs text-muted-foreground">
                {holding.allocation}%
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Investment Portfolio</h2>
          <p className="text-muted-foreground">Überwachen Sie alle Investitionen und Asset-Klassen</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <PieChart className="mr-2 h-4 w-4" />
            Rebalance
          </Button>
          <Button onClick={onNavigateToTrading}>
            <TrendingUp className="mr-2 h-4 w-4" />
            Handel
          </Button>
        </div>
      </div>

      {/* Gesamt Portfolio-Übersicht */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Gesamt</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${totalValue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Total</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Aktien</CardTitle>
            <LineChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${(stocksValue / 1000).toFixed(0)}k</div>
            <p className="text-xs text-muted-foreground">{stocks.length} Positionen</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">ETFs</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${(etfsValue / 1000).toFixed(0)}k</div>
            <p className="text-xs text-muted-foreground">{etfs.length} Positionen</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Fonds</CardTitle>
            <PieChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${(fondsValue / 1000).toFixed(0)}k</div>
            <p className="text-xs text-muted-foreground">{fonds.length} Positionen</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Private Equity</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${(peValue / 1000).toFixed(0)}k</div>
            <p className="text-xs text-muted-foreground">{privateEquity.length} Funds</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Alternative</CardTitle>
            <Gem className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${((hfValue + commoditiesValue) / 1000).toFixed(0)}k</div>
            <p className="text-xs text-muted-foreground">HF & Rohstoffe</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs für verschiedene Asset-Klassen */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="all">Alle</TabsTrigger>
          <TabsTrigger value="stocks">Aktien</TabsTrigger>
          <TabsTrigger value="etfs">ETFs</TabsTrigger>
          <TabsTrigger value="fonds">Fonds</TabsTrigger>
          <TabsTrigger value="pe">Private Equity</TabsTrigger>
          <TabsTrigger value="hf">Hedge Funds</TabsTrigger>
          <TabsTrigger value="commodities">Rohstoffe</TabsTrigger>
        </TabsList>

        {/* Alle */}
        <TabsContent value="all" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {renderPortfolioOverview(allPortfolio)}
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Alle Positionen</CardTitle>
            </CardHeader>
            <CardContent>
              {renderHoldings(allPortfolio, true)}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Aktien */}
        <TabsContent value="stocks" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {renderPortfolioOverview(stocks)}
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Aktien-Portfolio</CardTitle>
            </CardHeader>
            <CardContent>
              {renderHoldings(stocks, true)}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ETFs */}
        <TabsContent value="etfs" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {renderPortfolioOverview(etfs)}
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>ETF-Portfolio</CardTitle>
            </CardHeader>
            <CardContent>
              {renderHoldings(etfs, true)}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Fonds */}
        <TabsContent value="fonds" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {renderPortfolioOverview(fonds)}
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Investmentfonds</CardTitle>
            </CardHeader>
            <CardContent>
              {renderHoldings(fonds, true)}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Private Equity */}
        <TabsContent value="pe" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {renderPortfolioOverview(privateEquity)}
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Private Equity Beteiligungen</CardTitle>
            </CardHeader>
            <CardContent>
              {renderHoldings(privateEquity, true)}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Hedge Funds */}
        <TabsContent value="hf" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {renderPortfolioOverview(hedgeFunds, 'value')}
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Hedge Fund Investments</CardTitle>
            </CardHeader>
            <CardContent>
              {renderHoldings(hedgeFunds, true)}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Rohstoffe */}
        <TabsContent value="commodities" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {renderPortfolioOverview(commodities)}
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Rohstoff-Investments</CardTitle>
            </CardHeader>
            <CardContent>
              {renderHoldings(commodities, true)}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}