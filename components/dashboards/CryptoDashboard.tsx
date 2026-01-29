import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { TrendingUp, TrendingDown, Bitcoin, DollarSign } from 'lucide-react';
import type { Customer } from '../../App';

interface CryptoDashboardProps {
  customer: Customer;
}

export function CryptoDashboard({ customer }: CryptoDashboardProps) {
  const portfolio = [
    {
      symbol: 'BTC',
      name: 'Bitcoin',
      amount: 0.5432,
      value: 23450.80,
      change24h: 2.34,
      icon: '₿'
    },
    {
      symbol: 'ETH',
      name: 'Ethereum',
      amount: 12.8901,
      value: 18760.25,
      change24h: -1.87,
      icon: 'Ξ'
    },
    {
      symbol: 'ADA',
      name: 'Cardano',
      amount: 5000,
      value: 2450.00,
      change24h: 5.67,
      icon: '₳'
    },
    {
      symbol: 'DOT',
      name: 'Polkadot',
      amount: 890.5,
      value: 3890.45,
      change24h: -0.92,
      icon: '●'
    }
  ];

  const recentTransactions = [
    {
      type: 'Buy',
      asset: 'BTC',
      amount: 0.1234,
      value: 5432.10,
      date: '2025-10-05',
      status: 'Completed'
    },
    {
      type: 'Sell',
      asset: 'ETH',
      amount: 2.5,
      value: 3650.75,
      date: '2025-10-03',
      status: 'Completed'
    },
    {
      type: 'Buy',
      asset: 'ADA',
      amount: 1000,
      value: 490.00,
      date: '2025-10-01',
      status: 'Completed'
    }
  ];

  const totalValue = portfolio.reduce((sum, asset) => sum + asset.value, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Crypto Portfolio</h2>
          <p className="text-muted-foreground">Manage your digital assets</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <TrendingUp className="mr-2 h-4 w-4" />
            Buy Crypto
          </Button>
          <Button>
            <Bitcoin className="mr-2 h-4 w-4" />
            Trade
          </Button>
        </div>
      </div>

      {/* Portfolio Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${totalValue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Portfolio value
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">24h Change</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-green-600">+$432.18</div>
            <p className="text-xs text-muted-foreground">
              +0.89% today
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Best Performer</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">ADA</div>
            <p className="text-xs text-green-600">
              +5.67%
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Holdings</CardTitle>
            <Bitcoin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{portfolio.length}</div>
            <p className="text-xs text-muted-foreground">
              Different assets
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Holdings */}
      <Card>
        <CardHeader>
          <CardTitle>Your Holdings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {portfolio.map((asset, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground">
                    {asset.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span>{asset.name}</span>
                      <Badge variant="outline">{asset.symbol}</Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {asset.amount} {asset.symbol}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div>${asset.value.toLocaleString()}</div>
                  <div className={`text-sm flex items-center gap-1 ${asset.change24h > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {asset.change24h > 0 ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {asset.change24h > 0 ? '+' : ''}{asset.change24h.toFixed(2)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentTransactions.map((transaction, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${transaction.type === 'Buy' ? 'bg-green-100' : 'bg-red-100'}`}>
                    {transaction.type === 'Buy' ? (
                      <TrendingUp className="h-4 w-4 text-green-600" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-600" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span>{transaction.type} {transaction.asset}</span>
                      <Badge variant="secondary">{transaction.status}</Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {transaction.amount} {transaction.asset}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div>${transaction.value.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">{transaction.date}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}