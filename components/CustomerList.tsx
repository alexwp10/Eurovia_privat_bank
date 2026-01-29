import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { Search, LogOut, Users, Filter, Mail, Phone, TrendingUp, AlertTriangle, Bell, Calendar, UserPlus } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { AppointmentCalendar } from './AppointmentCalendar';
import { RiskOverview } from './RiskOverview';
import type { Advisor, Customer } from '../App';
import { mockCustomers } from '../data/mockData';
import { getAccessHistoryForCustomer } from '../data/accessHistory';
import { NotificationCenter } from './NotificationCenter';

interface CustomerListProps {
  advisor: Advisor;
  onCustomerSelect: (customer: Customer) => void;
  onLogout: () => void;
  onShowPerformance: () => void;
}

export function CustomerList({ advisor, onCustomerSelect, onLogout, onShowPerformance }: CustomerListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [view, setView] = useState<'customers' | 'risks' | 'notifications'>('customers');
  const [showAdvisorCalendar, setShowAdvisorCalendar] = useState(false);
  
  // New Customer Dialog States
  const [showNewCustomerDialog, setShowNewCustomerDialog] = useState(false);
  const [newCustomerFirstName, setNewCustomerFirstName] = useState('');
  const [newCustomerLastName, setNewCustomerLastName] = useState('');
  const [newCustomerEmail, setNewCustomerEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get all notifications for advisor's customers
  const getNotifications = () => {
    const notifications: Array<{
      id: string;
      type: 'permission' | 'risk' | 'contract';
      customerId: string;
      customerName: string;
      message: string;
      timestamp: Date;
      severity: 'info' | 'warning' | 'critical';
    }> = [];

    // Get permission-based notifications from access history
    mockCustomers
      .filter(c => c.advisorId === advisor.id)
      .forEach(customer => {
        const history = getAccessHistoryForCustomer(customer.id);
        
        // Get recent changes (last 7 days)
        const recentChanges = history.filter(entry => {
          const daysSince = Math.floor((Date.now() - new Date(entry.timestamp).getTime()) / (1000 * 60 * 60 * 24));
          return daysSince <= 7;
        });

        recentChanges.forEach(entry => {
          if (entry.action === 'revoked') {
            notifications.push({
              id: `perm-${entry.id}`,
              type: 'permission',
              customerId: customer.id,
              customerName: customer.name,
              message: `${customer.name} hat Ihnen den Zugriff auf "${entry.areaLabel}" entzogen`,
              timestamp: new Date(entry.timestamp),
              severity: 'warning'
            });
          } else if (entry.action === 'denied') {
            notifications.push({
              id: `perm-${entry.id}`,
              type: 'permission',
              customerId: customer.id,
              customerName: customer.name,
              message: `${customer.name} hat Ihre Anfrage für "${entry.areaLabel}" abgelehnt`,
              timestamp: new Date(entry.timestamp),
              severity: 'warning'
            });
          } else if (entry.action === 'granted') {
            notifications.push({
              id: `perm-${entry.id}`,
              type: 'permission',
              customerId: customer.id,
              customerName: customer.name,
              message: `${customer.name} hat Ihnen Zugriff auf "${entry.areaLabel}" gewährt`,
              timestamp: new Date(entry.timestamp),
              severity: 'info'
            });
          } else if (entry.action === 'approved') {
            notifications.push({
              id: `perm-${entry.id}`,
              type: 'permission',
              customerId: customer.id,
              customerName: customer.name,
              message: `${customer.name} hat Ihre Anfrage für "${entry.areaLabel}" angenommen`,
              timestamp: new Date(entry.timestamp),
              severity: 'info'
            });
          }
        });

        // Add risk notifications
        if (customer.riskProfile?.overall === 'high') {
          notifications.push({
            id: `risk-${customer.id}`,
            type: 'risk',
            customerId: customer.id,
            customerName: customer.name,
            message: `${customer.name} hat ein hohes Risikoprofil - Überprüfung empfohlen`,
            timestamp: new Date(),
            severity: 'critical'
          });
        }
      });

    // Sort by timestamp (newest first)
    return notifications.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  };

  const notifications = getNotifications();
  const unreadCount = notifications.length;

  // Filter customers by advisor and search/filter criteria
  const filteredCustomers = mockCustomers
    .filter(customer => customer.advisorId === advisor.id)
    .filter(customer => {
      const matching = customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      customer.accountNumber.includes(searchTerm);
      const statusMatching = statusFilter === 'all' || customer.status === statusFilter;
      return matching && statusMatching;
    });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  // Check if membership is cancelled
  const isMembershipCancelled = (customerId: string) => {
    const cancelStorageKey = `membership_cancelled_${customerId}`;
    const stored = localStorage.getItem(cancelStorageKey);
    if (stored) {
      const data = JSON.parse(stored);
      return data.cancelled === true;
    }
    return false;
  };

  // Get all appointments for the advisor across all customers
  const getAllAdvisorAppointments = () => {
    const appointments: Array<{
      id: number;
      title: string;
      with: string;
      date: string;
      time: string;
      type: string;
      location: string | null;
    }> = [];

    // Mock appointments for different customers
    const mockAppointmentsData = [
      { id: 1, customerId: 'cust-002', title: 'Quartalsreview', date: '2024-11-22', time: '14:00', type: 'Video-Call', location: 'Microsoft Teams' },
      { id: 2, customerId: 'cust-002', title: 'Steueroptimierung 2024', date: '2024-11-28', time: '10:30', type: 'Präsenz', location: 'Büro Frankfurt' },
      { id: 3, customerId: '2', title: 'Portfolio-Review', date: '2024-11-25', time: '09:00', type: 'Video-Call', location: 'Microsoft Teams' },
      { id: 4, customerId: '3', title: 'Anlageberatung', date: '2024-11-26', time: '15:30', type: 'Telefon', location: null },
      { id: 5, customerId: '4', title: 'Risikoprofil-Update', date: '2024-11-29', time: '11:00', type: 'Präsenz', location: 'Büro München' },
      { id: 6, customerId: '2', title: 'Jahresabschlussgespräch', date: '2024-12-05', time: '14:30', type: 'Video-Call', location: 'Zoom' },
    ];

    mockAppointmentsData.forEach(appt => {
      const customer = mockCustomers.find(c => c.id === appt.customerId);
      if (customer && customer.advisorId === advisor.id) {
        appointments.push({
          ...appt,
          with: customer.name,
        });
      }
    });

    return appointments;
  };

  // Handle new customer submission
  const handleNewCustomerSubmit = async () => {
    if (!newCustomerFirstName.trim() || !newCustomerLastName.trim() || !newCustomerEmail.trim()) {
      alert('Bitte füllen Sie alle Felder aus');
      return;
    }

    setIsSubmitting(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      const fullName = `${newCustomerFirstName.trim()} ${newCustomerLastName.trim()}`;

      // Close dialog and reset form
      setShowNewCustomerDialog(false);
      setNewCustomerFirstName('');
      setNewCustomerLastName('');
      setNewCustomerEmail('');
      
      // Show success notification
      alert(`✅ Kontowechselservice wurde erfolgreich an ${fullName} (${newCustomerEmail}) gesendet!`);

    } catch (error) {
      alert('Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show Risk Overview
  if (view === 'risks') {
    return (
      <RiskOverview 
        advisorId={advisor.id}
        onBack={() => setView('customers')}
        onCustomerSelect={onCustomerSelect}
      />
    );
  }

  // Show Notifications
  if (view === 'notifications') {
    return (
      <NotificationCenter
        advisorId={advisor.id}
        onBack={() => setView('customers')}
        onCustomerSelect={onCustomerSelect}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Full Width */}
      <div className="bg-[#1A4D4D] border-b border-[#D4AF37]/20">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-semibold text-white">Meine Kunden</h1>
              <p className="text-gray-300">
                Willkommen zurück, {advisor.name} - {advisor.department}
              </p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => setShowNewCustomerDialog(true)}
                className="bg-[#1A4D4D] text-white border-white hover:bg-[#2F855A] hover:border-[#2F855A]"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Neuer Kunde
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowAdvisorCalendar(true)}
                className="bg-[#2F855A] text-white border-[#2F855A] hover:bg-[#246944] hover:border-[#246944]"
              >
                <Calendar className="h-4 w-4 mr-2" />
                Terminkalender
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setView('risks')}
                className="bg-red-600 text-white border-red-600 hover:bg-red-700 hover:border-red-700"
              >
                <AlertTriangle className="h-4 w-4 mr-2" />
                Risikoübersicht
              </Button>
              <Button 
                variant="outline" 
                onClick={onShowPerformance}
                className="bg-[#D4AF37] text-[#0C2D2D] border-[#D4AF37] hover:bg-white hover:text-[#0C2D2D] hover:border-white"
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                Performance-Übersicht
              </Button>
              <Button 
                variant="outline" 
                onClick={onLogout}
                className="bg-[#D4AF37] text-[#0C2D2D] border-[#D4AF37] hover:bg-white hover:text-[#0C2D2D] hover:border-white"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Abmelden
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Gesamt Kunden</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {mockCustomers.filter(c => c.advisorId === advisor.id).length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                  <div className="h-3 w-3 bg-green-600 rounded-full"></div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Aktive Kunden</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {mockCustomers.filter(c => c.advisorId === advisor.id && c.status === 'active').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                  €
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Gesamtvermögen</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {formatCurrency(
                      mockCustomers
                        .filter(c => c.advisorId === advisor.id)
                        .reduce((sum, c) => sum + c.totalBalance, 0)
                    )}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer hover:shadow-lg transition-all hover:border-[#1A4D4D]/30"
            onClick={() => setView('notifications')}
          >
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="relative">
                  <Bell className="h-8 w-8 text-[#1A4D4D]" />
                  {unreadCount > 0 && (
                    <div className="absolute -top-1 -right-1 h-5 w-5 bg-red-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    </div>
                  )}
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Benachrichtigungen</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {unreadCount}
                  </p>
                  {unreadCount > 0 && (
                    <p className="text-xs text-[#1A4D4D] mt-1">
                      Klicken zum Anzeigen
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Kunde suchen (Name, E-Mail, Kontonummer)..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-gray-400" />
                <Select value={statusFilter} onValueChange={(value: 'all' | 'active' | 'inactive') => setStatusFilter(value)}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Status</SelectItem>
                    <SelectItem value="active">Aktiv</SelectItem>
                    <SelectItem value="inactive">Inaktiv</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Customer List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredCustomers.map((customer) => (
            <Card key={customer.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onCustomerSelect(customer)}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={customer.avatar} />
                      <AvatarFallback>{getInitials(customer.name)}</AvatarFallback>
                    </Avatar>
                    <div className="ml-3">
                      <h3 className="font-medium text-gray-900">{customer.name}</h3>
                      <p className="text-sm text-gray-500">{customer.accountNumber}</p>
                    </div>
                  </div>
                  <Badge variant={isMembershipCancelled(customer.id) ? 'destructive' : (customer.status === 'active' ? 'default' : 'secondary')}>
                    {isMembershipCancelled(customer.id) ? 'Inaktiv' : (customer.status === 'active' ? 'Aktiv' : 'Inaktiv')}
                  </Badge>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail className="h-4 w-4 mr-2" />
                    {customer.email}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Phone className="h-4 w-4 mr-2" />
                    {customer.phone}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                  <div>
                    <p className="text-xs text-gray-500">Gesamtvermögen</p>
                    <p className="font-medium">{formatCurrency(customer.totalBalance)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Bonität</p>
                    <p className="font-medium">{customer.creditScore}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredCustomers.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Kunden gefunden</h3>
              <p className="text-gray-600">
                Versuchen Sie es mit anderen Suchbegriffen oder Filtern.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Advisor Calendar Dialog */}
      <Dialog open={showAdvisorCalendar} onOpenChange={setShowAdvisorCalendar}>
        <DialogContent className="!max-w-[95vw] w-full !max-h-[95vh] h-full overflow-y-auto" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Terminkalender - {advisor.name}</DialogTitle>
          </DialogHeader>
          <AppointmentCalendar 
            advisorName={advisor.name}
            customerAppointments={getAllAdvisorAppointments()}
            isAdvisorView={true}
            onCustomerClick={(customerName) => {
              // Find customer by name and navigate to their view
              const customer = mockCustomers.find(c => c.name === customerName);
              if (customer) {
                setShowAdvisorCalendar(false);
                onCustomerSelect(customer);
              }
            }}
          />
        </DialogContent>
      </Dialog>

      {/* New Customer Dialog */}
      <Dialog open={showNewCustomerDialog} onOpenChange={setShowNewCustomerDialog}>
        <DialogContent className="max-w-md" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[#1A4D4D]">
              <UserPlus className="h-6 w-6" />
              Neuen Kunden anlegen
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                Der Kontowechselservice wird automatisch an den neuen Kunden gesendet.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-900">
                Vorname *
              </label>
              <Input
                value={newCustomerFirstName}
                onChange={(e) => setNewCustomerFirstName(e.target.value)}
                placeholder="z.B. Max"
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-900">
                Nachname *
              </label>
              <Input
                value={newCustomerLastName}
                onChange={(e) => setNewCustomerLastName(e.target.value)}
                placeholder="z.B. Mustermann"
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-900">
                E-Mail-Adresse *
              </label>
              <Input
                type="email"
                value={newCustomerEmail}
                onChange={(e) => setNewCustomerEmail(e.target.value)}
                placeholder="z.B. max.mustermann@example.com"
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => {
                setShowNewCustomerDialog(false);
                setNewCustomerFirstName('');
                setNewCustomerLastName('');
                setNewCustomerEmail('');
              }}
              disabled={isSubmitting}
            >
              Abbrechen
            </Button>
            <Button
              onClick={handleNewCustomerSubmit}
              disabled={isSubmitting || !newCustomerFirstName.trim() || !newCustomerLastName.trim() || !newCustomerEmail.trim()}
              className="bg-[#1A4D4D] hover:bg-[#2F855A] text-white"
            >
              {isSubmitting ? 'Wird gesendet...' : 'Kontowechselservice senden'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}