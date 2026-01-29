import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { TrendingUp, TrendingDown, DollarSign, Activity, ShoppingCart, Search } from 'lucide-react';
import type { Customer } from '../../App';

interface TradingDashboardProps {
  customer: Customer;
}

export function TradingDashboard({ customer }: TradingDashboardProps) {
  const [selectedTab, setSelectedTab] = useState('all');
  const [orderType, setOrderType] = useState('market');
  const [tradeAction, setTradeAction] = useState<'buy' | 'sell'>('buy');

  // Aktien für Trading
  const stocksForTrading = [
    { symbol: 'AAPL', name: 'Apple Inc.', price: 189.50, change: 2.34, volume: '52.3M', sector: 'Technology' },
    { symbol: 'MSFT', name: 'Microsoft Corp.', price: 338.20, change: -1.25, volume: '28.1M', sector: 'Technology' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 142.80, change: 1.87, volume: '31.2M', sector: 'Technology' },
    { symbol: 'TSLA', name: 'Tesla Inc.', price: 248.50, change: -3.42, volume: '95.7M', sector: 'Automotive' },
    { symbol: 'AMZN', name: 'Amazon.com', price: 145.30, change: 0.95, volume: '41.5M', sector: 'E-Commerce' },
    { symbol: 'META', name: 'Meta Platforms', price: 312.40, change: 2.15, volume: '19.8M', sector: 'Technology' },
  ];

  // ETFs für Trading
  const etfsForTrading = [
    { symbol: 'SPY', name: 'SPDR S&P 500 ETF', price: 432.10, change: 1.12, volume: '68.2M', aum: '$420B' },
    { symbol: 'QQQ', name: 'Invesco QQQ Trust', price: 372.80, change: 1.45, volume: '45.3M', aum: '$220B' },
    { symbol: 'VTI', name: 'Vanguard Total Stock', price: 234.60, change: 0.89, volume: '12.1M', aum: '$1.3T' },
    { symbol: 'EEM', name: 'iShares MSCI EM', price: 42.30, change: -0.56, volume: '28.7M', aum: '$21B' },
    { symbol: 'AGG', name: 'iShares Core Agg Bond', price: 98.45, change: 0.12, volume: '8.4M', aum: '$95B' },
  ];

  // Fonds für Trading
  const fundsForTrading = [
    { symbol: 'VFIAX', name: 'Vanguard 500 Index', price: 398.20, change: 1.08, minInvest: '$3,000', category: 'Large Cap' },
    { symbol: 'FXAIX', name: 'Fidelity 500 Index', price: 156.80, change: 1.05, minInvest: '$0', category: 'Large Cap' },
    { symbol: 'FAGIX', name: 'Fidelity Capital & Income', price: 10.45, change: 0.34, minInvest: '$2,500', category: 'Bond' },
    { symbol: 'PRGFX', name: 'T. Rowe Price Growth', price: 89.30, change: 1.92, minInvest: '$2,500', category: 'Growth' },
    { symbol: 'DODGX', name: 'Dodge & Cox Stock', price: 234.70, change: 0.78, minInvest: '$2,500', category: 'Value' },
  ];

  // Private Equity (nur Beratung/Anfrage möglich)
  const peForTrading = [
    { name: 'Blackstone Capital Partners IX', commitment: '$5M - $25M', strategy: 'Buyout', vintage: '2024' },
    { name: 'KKR Americas Fund XIII', commitment: '$10M - $50M', strategy: 'Buyout', vintage: '2023' },
    { name: 'Apollo Fund X', commitment: '$5M - $20M', strategy: 'Buyout', vintage: '2024' },
    { name: 'Carlyle Partners VIII', commitment: '$10M - $30M', strategy: 'Buyout', vintage: '2023' },
  ];

  // Hedge Funds (nur Beratung/Anfrage möglich)
  const hedgeFundsForTrading = [
    { name: 'Renaissance Medallion Fund', minInvest: '$5M', strategy: 'Quant', lockup: '3 Jahre' },
    { name: 'Bridgewater Pure Alpha', minInvest: '$10M', strategy: 'Global Macro', lockup: '2 Jahre' },
    { name: 'Citadel Wellington', minInvest: '$10M', strategy: 'Multi-Strategy', lockup: '1 Jahr' },
    { name: 'Two Sigma Compass', minInvest: '$5M', strategy: 'Quant', lockup: '2 Jahre' },
  ];

  // Rohstoffe für Trading
  const commoditiesForTrading = [
    { symbol: 'GC=F', name: 'Gold Futures', price: 1985.20, change: 0.45, unit: 'per oz' },
    { symbol: 'SI=F', name: 'Silver Futures', price: 24.35, change: -0.82, unit: 'per oz' },
    { symbol: 'CL=F', name: 'Crude Oil WTI', price: 89.45, change: 1.23, unit: 'per barrel' },
    { symbol: 'NG=F', name: 'Natural Gas', price: 2.87, change: -2.15, unit: 'per MMBtu' },
    { symbol: 'HG=F', name: 'Copper Futures', price: 3.82, change: 0.67, unit: 'per lb' },
  ];

  const renderTradeForm = (assetType: string) => (
    <Card className="sticky top-0">
      <CardHeader>
        <CardTitle>Handelsauftrag</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex gap-2">
            <Button 
              variant={tradeAction === 'buy' ? 'default' : 'outline'}
              className="flex-1"
              onClick={() => setTradeAction('buy')}
            >
              Kaufen
            </Button>
            <Button 
              variant={tradeAction === 'sell' ? 'default' : 'outline'}
              className="flex-1"
              onClick={() => setTradeAction('sell')}
            >
              Verkaufen
            </Button>
          </div>

          <div className="space-y-2">
            <Label>Symbol / Name</Label>
            <Input placeholder="z.B. AAPL, Apple" />
          </div>

          <div className="space-y-2">
            <Label>Auftragsart</Label>
            <Select value={orderType} onValueChange={setOrderType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="market">Market Order</SelectItem>
                <SelectItem value="limit">Limit Order</SelectItem>
                <SelectItem value="stop">Stop Order</SelectItem>
                <SelectItem value="stop-limit">Stop-Limit Order</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {orderType === 'limit' || orderType === 'stop-limit' && (
            <div className="space-y-2">
              <Label>Limitpreis</Label>
              <Input type="number" placeholder="0.00" />
            </div>
          )}

          {orderType === 'stop' || orderType === 'stop-limit' && (
            <div className="space-y-2">
              <Label>Stop-Preis</Label>
              <Input type="number" placeholder="0.00" />
            </div>
          )}

          <div className="space-y-2">
            <Label>Menge</Label>
            <Input type="number" placeholder="Anzahl" />
          </div>

          <div className="space-y-2">
            <Label>Gültigkeitsdauer</Label>
            <Select defaultValue="day">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Tagesgültig</SelectItem>
                <SelectItem value="gtc">Good-Till-Cancelled</SelectItem>
                <SelectItem value="ioc">Immediate-or-Cancel</SelectItem>
                <SelectItem value="fok">Fill-or-Kill</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="p-4 bg-muted rounded-lg space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Geschätzter Betrag</span>
              <span>€0.00</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Gebühren</span>
              <span>€9.90</span>
            </div>
            <div className="flex justify-between border-t pt-2">
              <span>Gesamt</span>
              <span>€0.00</span>
            </div>
          </div>

          <Button className="w-full" size="lg">
            {tradeAction === 'buy' ? 'Kaufen' : 'Verkaufen'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderStocksList = (stocks: typeof stocksForTrading) => (
    <div className="space-y-3">
      {stocks.map((stock, index) => (
        <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
                  {stock.symbol.slice(0, 2)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span>{stock.name}</span>
                    <Badge variant="outline">{stock.symbol}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Vol: {stock.volume} • {stock.sector}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl">${stock.price.toFixed(2)}</div>
                <div className={`flex items-center gap-1 justify-end ${stock.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {stock.change > 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  <span className="text-sm">
                    {stock.change > 0 ? '+' : ''}{stock.change.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderETFsList = (etfs: typeof etfsForTrading) => (
    <div className="space-y-3">
      {etfs.map((etf, index) => (
        <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center text-secondary-foreground">
                  {etf.symbol.slice(0, 2)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span>{etf.name}</span>
                    <Badge variant="secondary">{etf.symbol}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Vol: {etf.volume} • AUM: {etf.aum}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl">${etf.price.toFixed(2)}</div>
                <div className={`flex items-center gap-1 justify-end ${etf.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {etf.change > 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  <span className="text-sm">
                    {etf.change > 0 ? '+' : ''}{etf.change.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderFundsList = (funds: typeof fundsForTrading) => (
    <div className="space-y-3">
      {funds.map((fund, index) => (
        <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center">
                  {fund.symbol.slice(0, 2)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span>{fund.name}</span>
                    <Badge variant="outline">{fund.symbol}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Min: {fund.minInvest} • {fund.category}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl">${fund.price.toFixed(2)}</div>
                <div className={`flex items-center gap-1 justify-end ${fund.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {fund.change > 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  <span className="text-sm">
                    {fund.change > 0 ? '+' : ''}{fund.change.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderPEList = (peFunds: typeof peForTrading) => (
    <div className="space-y-3">
      {peFunds.map((fund, index) => (
        <Card key={index} className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span>{fund.name}</span>
                    <Badge>{fund.strategy}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Vintage: {fund.vintage}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t">
                <div>
                  <div className="text-sm text-muted-foreground">Min. Commitment</div>
                  <div>{fund.commitment}</div>
                </div>
                <Button variant="outline" size="sm">
                  Beratung anfragen
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderHedgeFundsList = (hedgeFunds: typeof hedgeFundsForTrading) => (
    <div className="space-y-3">
      {hedgeFunds.map((fund, index) => (
        <Card key={index} className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span>{fund.name}</span>
                    <Badge variant="secondary">{fund.strategy}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Lockup: {fund.lockup}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t">
                <div>
                  <div className="text-sm text-muted-foreground">Min. Investment</div>
                  <div>{fund.minInvest}</div>
                </div>
                <Button variant="outline" size="sm">
                  Beratung anfragen
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderCommoditiesList = (commodities: typeof commoditiesForTrading) => (
    <div className="space-y-3">
      {commodities.map((commodity, index) => (
        <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
                  {commodity.symbol.slice(0, 2)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span>{commodity.name}</span>
                    <Badge variant="outline">{commodity.symbol}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {commodity.unit}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl">${commodity.price.toFixed(2)}</div>
                <div className={`flex items-center gap-1 justify-end ${commodity.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {commodity.change > 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  <span className="text-sm">
                    {commodity.change > 0 ? '+' : ''}{commodity.change.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Handel & Trading</h2>
          <p className="text-muted-foreground">Handeln Sie alle Asset-Klassen</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Activity className="mr-2 h-4 w-4" />
            Offene Orders
          </Button>
          <Button variant="outline">
            <Search className="mr-2 h-4 w-4" />
            Marktdaten
          </Button>
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="all">Alle</TabsTrigger>
          <TabsTrigger value="stocks">Aktien</TabsTrigger>
          <TabsTrigger value="etfs">ETFs</TabsTrigger>
          <TabsTrigger value="funds">Fonds</TabsTrigger>
          <TabsTrigger value="pe">Private Equity</TabsTrigger>
          <TabsTrigger value="hedge">Hedge Funds</TabsTrigger>
          <TabsTrigger value="commodities">Rohstoffe</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Aktien</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderStocksList(stocksForTrading.slice(0, 3))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>ETFs</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderETFsList(etfsForTrading.slice(0, 3))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Rohstoffe</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderCommoditiesList(commoditiesForTrading.slice(0, 3))}
                </CardContent>
              </Card>
            </div>

            <div>
              {renderTradeForm('all')}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="stocks" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Aktien handeln</CardTitle>
                    <Badge>{stocksForTrading.length} verfügbar</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {renderStocksList(stocksForTrading)}
                </CardContent>
              </Card>
            </div>
            <div>
              {renderTradeForm('stocks')}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="etfs" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>ETFs handeln</CardTitle>
                    <Badge>{etfsForTrading.length} verfügbar</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {renderETFsList(etfsForTrading)}
                </CardContent>
              </Card>
            </div>
            <div>
              {renderTradeForm('etfs')}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="funds" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Fonds handeln</CardTitle>
                    <Badge>{fundsForTrading.length} verfügbar</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {renderFundsList(fundsForTrading)}
                </CardContent>
              </Card>
            </div>
            <div>
              {renderTradeForm('funds')}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="pe" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Private Equity Investments</CardTitle>
              <p className="text-sm text-muted-foreground">
                Exklusive PE-Funds für qualifizierte Investoren. Individuelle Beratung erforderlich.
              </p>
            </CardHeader>
            <CardContent>
              {renderPEList(peForTrading)}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hedge" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Hedge Fund Investments</CardTitle>
              <p className="text-sm text-muted-foreground">
                Premium Hedge Funds für High-Net-Worth Individuals. Individuelle Beratung erforderlich.
              </p>
            </CardHeader>
            <CardContent>
              {renderHedgeFundsList(hedgeFundsForTrading)}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="commodities" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Rohstoffe handeln</CardTitle>
                    <Badge>{commoditiesForTrading.length} verfügbar</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {renderCommoditiesList(commoditiesForTrading)}
                </CardContent>
              </Card>
            </div>
            <div>
              {renderTradeForm('commodities')}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
