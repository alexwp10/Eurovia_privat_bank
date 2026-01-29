import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ArrowUpIcon, ArrowDownIcon, CreditCard, Banknote } from 'lucide-react';
import type { Customer } from '../../App';

interface BankingDashboardProps {
  customer: Customer;
}

export function BankingDashboard({ customer }: BankingDashboardProps) {
  const accounts = [
    {
      name: 'Checking Account',
      number: '****4567',
      balance: 15420.50,
      type: 'checking'
    },
    {
      name: 'Savings Account',
      number: '****8901',
      balance: 42350.75,
      type: 'savings'
    },
    {
      name: 'Credit Card',
      number: '****2345',
      balance: -2150.25,
      type: 'credit'
    }
  ];

  const recentTransactions = [
    {
      id: 1,
      description: 'Grocery Store Purchase',
      amount: -85.50,
      date: '2025-10-05',
      category: 'Food & Dining'
    },
    {
      id: 2,
      description: 'Salary Deposit',
      amount: 3500.00,
      date: '2025-10-01',
      category: 'Income'
    },
    {
      id: 3,
      description: 'Electric Bill',
      amount: -120.00,
      date: '2025-09-30',
      category: 'Utilities'
    },
    {
      id: 4,
      description: 'Online Transfer',
      amount: -500.00,
      date: '2025-09-28',
      category: 'Transfer'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Banking Overview</h2>
          <p className="text-muted-foreground">Manage your accounts and transactions</p>
        </div>
        <Button>
          <CreditCard className="mr-2 h-4 w-4" />
          New Transaction
        </Button>
      </div>

      {/* Account Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {accounts.map((account, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">{account.name}</CardTitle>
              <Banknote className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-2xl">
                  ${Math.abs(account.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{account.number}</span>
                  <Badge variant={account.type === 'credit' ? 'destructive' : 'secondary'}>
                    {account.type}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentTransactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${transaction.amount > 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                    {transaction.amount > 0 ? (
                      <ArrowUpIcon className="h-4 w-4 text-green-600" />
                    ) : (
                      <ArrowDownIcon className="h-4 w-4 text-red-600" />
                    )}
                  </div>
                  <div>
                    <div>{transaction.description}</div>
                    <div className="text-sm text-muted-foreground">{transaction.category}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={transaction.amount > 0 ? 'text-green-600' : 'text-red-600'}>
                    {transaction.amount > 0 ? '+' : ''}${Math.abs(transaction.amount).toFixed(2)}
                  </div>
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