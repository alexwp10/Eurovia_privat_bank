import React, { useState } from 'react';
import { Button } from './ui/button';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { ArrowLeft, LogOut, User } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { Advisor, Customer } from '../App';
import { CustomerProfile } from './CustomerProfile';

interface CustomerHeaderProps {
  customer: Customer;
  advisor: Advisor;
  onBackToCustomers: () => void;
  onLogout: () => void;
}

export function CustomerHeader({ customer, advisor, onBackToCustomers, onLogout }: CustomerHeaderProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  // Map customer data to CustomerProfile format
  const customerProfileData = {
    id: customer.accountNumber,
    customerId: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    tier: customer.tier,
    avatar: customer.avatar,
    joinDate: customer.joinDate,
    address: customer.address,
    totalAssets: customer.totalBalance,
    portfolioValue: customer.totalBalance * 0.85,
    monthlyReturn: 2.4,
    yearlyReturn: 15.8,
  };

  const { t } = useLanguage();

  return (
    <>
      <div className="bg-[#1A4D4D] border-b border-[#D4AF37]/20 flex">
        {/* Left section - Bank Name (fixed width matching sidebar) */}
        <div className="w-80 px-8 py-4 border-r border-[#D4AF37]/30">
          <h1 className="text-[#D4AF37] text-lg font-semibold">{t('bank.name')}</h1>
          <p className="text-xs text-gray-400">{t('bank.customerDashboard')}</p>
        </div>

        {/* Right section - Customer info and controls */}
        <div className="flex-1 px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onBackToCustomers}
                className="text-gray-300 hover:text-white hover:bg-[#0C2D2D]/60"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t('header.backToCustomers')}
              </Button>
              
              <div className="h-6 w-px bg-[#D4AF37]/30" />
              
              <div 
                className="flex items-center space-x-3 cursor-pointer hover:bg-[#0C2D2D]/60 p-2 rounded-lg transition-colors"
                onClick={() => setIsProfileOpen(true)}
              >
                <Avatar className="h-10 w-10">
                  <AvatarImage src={customer.avatar} />
                  <AvatarFallback>{getInitials(customer.name)}</AvatarFallback>
                </Avatar>
                
                <div>
                  <div className="flex items-center space-x-2">
                    <h2 className="font-semibold text-white">{customer.name}</h2>
                    <Badge 
                      className={
                        customer.tier === 'ELITE' 
                          ? 'bg-purple-600' 
                          : customer.tier === 'EMERALD'
                          ? 'bg-emerald-600'
                          : 'bg-amber-600'
                      }
                    >
                      {customer.tier}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-400">{customer.accountNumber}</p>
                </div>
              </div>

              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setIsProfileOpen(true)}
                className="ml-2 bg-[#D4AF37] text-[#0C2D2D] border-[#D4AF37] hover:bg-white hover:text-[#0C2D2D] hover:border-white"
              >
                <User className="h-4 w-4 mr-2" />
                {t('header.openProfile')}
              </Button>
            </div>

            <div className="flex items-center space-x-6">
              {/* Quick Stats */}
              <div className="hidden lg:flex items-center space-x-4 text-sm">
                <div className="text-center">
                  <p className="font-semibold text-white">{formatCurrency(customer.totalBalance)}</p>
                  <p className="text-xs text-gray-400">{t('header.totalAssets')}</p>
                </div>
                <div className="text-center">
                  <p className="font-semibold text-white">{customer.creditScore}</p>
                  <p className="text-xs text-gray-400">{t('header.creditScore')}</p>
                </div>
              </div>

              <div className="h-6 w-px bg-[#D4AF37]/30" />

              {/* Advisor Info and Logout */}
              <div className="flex items-center space-x-3">
                <div className="text-right text-sm">
                  <p className="font-medium text-white">{advisor.name}</p>
                  <p className="text-xs text-gray-400">{advisor.department}</p>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={onLogout}
                  className="bg-[#D4AF37] text-[#0C2D2D] border-[#D4AF37] hover:bg-white hover:text-[#0C2D2D] hover:border-white"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  {t('common.logout')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CustomerProfile 
        customer={customerProfileData}
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />
    </>
  );
}
