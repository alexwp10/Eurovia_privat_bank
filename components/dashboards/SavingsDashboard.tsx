import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { PiggyBank, Target, TrendingUp, Plus } from 'lucide-react';
import type { Customer } from '../../App';

interface SavingsDashboardProps {
  customer: Customer;
}

export function SavingsDashboard({ customer }: SavingsDashboardProps) {
  const savingsGoals = [
    {
      name: 'Emergency Fund',
      target: 15000,
      current: 12500,
      monthly: 500,
      deadline: '2025-12-31',
      priority: 'High'
    },
    {
      name: 'Vacation to Japan',
      target: 8000,
      current: 3200,
      monthly: 400,
      deadline: '2026-06-01',
      priority: 'Medium'
    },
    {
      name: 'New Car',
      target: 25000,
      current: 8750,
      monthly: 650,
      deadline: '2026-10-01',
      priority: 'Medium'
    },
    {
      name: 'Home Down Payment',
      target: 60000,
      current: 18900,
      monthly: 1200,
      deadline: '2027-03-01',
      priority: 'High'
    }
  ];

  const savingsAccounts = [
    {
      name: 'High-Yield Savings',
      balance: 25420.50,
      apy: 4.5,
      type: 'Online Savings'
    },
    {
      name: 'Emergency Fund',
      balance: 12500.00,
      apy: 4.2,
      type: 'Money Market'
    },
    {
      name: 'Vacation Fund',
      balance: 3200.00,
      apy: 4.0,
      type: 'Savings Account'
    }
  ];

  const totalSavings = savingsAccounts.reduce((sum, account) => sum + account.balance, 0);
  const totalGoals = savingsGoals.reduce((sum, goal) => sum + goal.target, 0);
  const totalProgress = savingsGoals.reduce((sum, goal) => sum + goal.current, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Savings & Goals</h2>
          <p className="text-muted-foreground">Track your savings progress and financial goals</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Target className="mr-2 h-4 w-4" />
            New Goal
          </Button>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Funds
          </Button>
        </div>
      </div>

      {/* Savings Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total Savings</CardTitle>
            <PiggyBank className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${totalSavings.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Across all accounts
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Goals Progress</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{((totalProgress / totalGoals) * 100).toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Of total goals
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Monthly Deposits</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">$2,750</div>
            <p className="text-xs text-muted-foreground">
              Automatic savings
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Active Goals</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{savingsGoals.length}</div>
            <p className="text-xs text-muted-foreground">
              In progress
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Savings Goals */}
      <Card>
        <CardHeader>
          <CardTitle>Savings Goals</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {savingsGoals.map((goal, index) => {
              const progress = (goal.current / goal.target) * 100;
              const remaining = goal.target - goal.current;
              const monthsToGo = Math.ceil(remaining / goal.monthly);
              
              return (
                <div key={index} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span>{goal.name}</span>
                      <Badge variant={goal.priority === 'High' ? 'default' : 'secondary'}>
                        {goal.priority}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <div>${goal.current.toLocaleString()} / ${goal.target.toLocaleString()}</div>
                      <div className="text-sm text-muted-foreground">{monthsToGo} months to go</div>
                    </div>
                  </div>
                  <Progress value={progress} className="h-2" />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>{progress.toFixed(1)}% complete</span>
                    <span>Target: {goal.deadline}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Savings Accounts */}
      <Card>
        <CardHeader>
          <CardTitle>Savings Accounts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {savingsAccounts.map((account, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <div className="flex items-center gap-2">
                    <span>{account.name}</span>
                    <Badge variant="outline">{account.type}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {account.apy}% APY
                  </div>
                </div>
                <div className="text-right">
                  <div>${account.balance.toLocaleString()}</div>
                  <div className="text-sm text-green-600">
                    +${((account.balance * account.apy / 100) / 12).toFixed(2)}/month
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}