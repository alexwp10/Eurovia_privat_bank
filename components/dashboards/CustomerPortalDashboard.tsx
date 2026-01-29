import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Bell, MessageSquare, Calendar, FileText, Settings, User, CreditCard, Shield, Star, TrendingUp, Download, ExternalLink, Clock, CheckCircle, XCircle, Users } from 'lucide-react';
import { getPendingRequestsForCustomer, type PermissionRequest } from '../../data/permissionRequests';
import { getPendingRequestsForAdmin, type FamilyPermissionRequest } from '../../data/familyPermissionRequests';
import type { Customer } from '../../App';
import { getAdvisorNameByCustomerId } from '../../utils/advisorMapping';
import { AppointmentCalendar } from '../AppointmentCalendar';

interface CustomerPortalDashboardProps {
  customer: Customer;
  onRequestSelect?: (request: PermissionRequest) => void;
  defaultTab?: string;
  onNavigate?: (view: string) => void;
}

// Generate notifications based on advisor name
const getNotifications = (advisorName: string) => [
  { id: 1, type: 'info', title: 'Portfolio Review verfügbar', message: 'Ihr monatlicher Performance-Report steht bereit', date: '2024-11-18', read: false },
  { id: 2, type: 'alert', title: 'Termin-Erinnerung', message: `Meeting mit ${advisorName} morgen um 14:00 Uhr`, date: '2024-11-17', read: false },
  { id: 3, type: 'success', title: 'Transaktion abgeschlossen', message: 'Ihre Order über 50 Apple-Aktien wurde ausgeführt', date: '2024-11-15', read: true },
  { id: 4, type: 'info', title: 'Neuer Research-Report', message: 'Marktanalyse Q4 2024 verfügbar', date: '2024-11-14', read: true }
];

// Generate messages based on advisor name
const getMessages = (advisorName: string) => [
  { id: 1, from: advisorName, subject: 'Portfolio-Anpassungen für Q1 2025', preview: 'Guten Tag, ich würde gerne mit Ihnen die strategische Ausrichtung...', date: '2024-11-18', unread: true },
  { id: 2, from: 'Lisa Meier (Support)', subject: 'Re: Frage zu Ihrer Rechnung', preview: 'Vielen Dank für Ihre Anfrage. Die Gebühren setzen sich wie folgt zusammen...', date: '2024-11-16', unread: false },
  { id: 3, from: 'Investment Team', subject: 'Neue Investmentmöglichkeit: Tech Fund', preview: 'Wir möchten Sie auf eine neue Anlagemöglichkeit aufmerksam machen...', date: '2024-11-14', unread: false }
];

// Generate appointments based on advisor name
const getAppointments = (advisorName: string) => [
  { id: 1, title: 'Quartalsreview', with: advisorName, date: '2024-11-22', time: '14:00', type: 'Video-Call', location: 'Microsoft Teams' },
  { id: 2, title: 'Steueroptimierung 2024', with: 'Sarah Weber (Steuerberatung)', date: '2024-11-28', time: '10:30', type: 'Präsenz', location: 'Büro Frankfurt' },
  { id: 3, title: 'Investment-Strategie 2025', with: advisorName, date: '2024-12-05', time: '15:00', type: 'Telefon', location: null }
];

// Mock quick actions
const quickActions = [
  { id: 1, title: 'Überweisung tätigen', icon: CreditCard, color: 'bg-blue-500' },
  { id: 2, title: 'Order aufgeben', icon: TrendingUp, color: 'bg-green-500' },
  { id: 3, title: 'Dokument hochladen', icon: FileText, color: 'bg-purple-500' },
  { id: 4, title: 'Termin vereinbaren', icon: Calendar, color: 'bg-orange-500' }
];

export function CustomerPortalDashboard({ customer, onRequestSelect, defaultTab, onNavigate }: CustomerPortalDashboardProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || 'overview');
  const [pendingRequests, setPendingRequests] = useState<PermissionRequest[]>([]);
  const [pendingFamilyRequests, setPendingFamilyRequests] = useState<FamilyPermissionRequest[]>([]);
  
  const advisorName = getAdvisorNameByCustomerId(customer.id);

  // Update active tab when defaultTab prop changes
  React.useEffect(() => {
    if (defaultTab) {
      setActiveTab(defaultTab);
    }
  }, [defaultTab]);

  // Load pending permission requests
  React.useEffect(() => {
    const loadRequests = () => {
      const requests = getPendingRequestsForCustomer(customer.id);
      setPendingRequests(requests);
      
      // Also load family permission requests if user is a parent
      const familyReqs = getPendingRequestsForAdmin(customer.id);
      setPendingFamilyRequests(familyReqs);
    };

    loadRequests();

    // Listen for changes
    const handleRequestChange = () => {
      loadRequests();
    };
    
    const handleFamilyRequestChange = () => {
      loadRequests();
    };

    window.addEventListener('permissionRequestsChanged', handleRequestChange);
    window.addEventListener('familyPermissionRequestsChanged', handleFamilyRequestChange);
    return () => {
      window.removeEventListener('permissionRequestsChanged', handleRequestChange);
      window.removeEventListener('familyPermissionRequestsChanged', handleFamilyRequestChange);
    };
  }, [customer.id]);

  const unreadNotifications = getNotifications(advisorName).filter(n => !n.read).length + pendingRequests.length + pendingFamilyRequests.length;
  const unreadMessages = getMessages(advisorName).filter(m => m.unread).length;

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatDateTime = (dateStr: string, timeStr: string) => {
    return `${formatDate(dateStr)} um ${timeStr} Uhr`;
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'alert': return '⚠️';
      case 'success': return '✅';
      case 'info': return 'ℹ️';
      default: return '📌';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl">Kundenportal</h2>
          <p className="text-gray-600">Ihr persönlicher Zugang - Übersicht aus Kundensicht</p>
        </div>
        <Badge className="bg-blue-600">Vorschau für Berater</Badge>
      </div>

      {/* Welcome Banner */}
      <Card className="bg-gradient-to-r from-[#D4AF37] to-[#B8941F] text-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl mb-2">Willkommen zurück, {customer.name.split(' ')[0]}!</h3>
              <p className="text-white/90">Ihre Portfolioperformance: <strong>+12.4%</strong> dieses Jahr</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-white/80">Letzter Login</p>
              <p className="text-lg">18.11.2024, 09:45 Uhr</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Benachrichtigungen</p>
                <p className="text-2xl mt-1">{unreadNotifications}</p>
                <p className="text-xs text-gray-500 mt-1">Ungelesen</p>
              </div>
              <div className="relative">
                <Bell className="h-8 w-8 text-[#D4AF37]" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadNotifications}
                  </span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Nachrichten</p>
                <p className="text-2xl mt-1">{unreadMessages}</p>
                <p className="text-xs text-gray-500 mt-1">Ungelesen</p>
              </div>
              <div className="relative">
                <MessageSquare className="h-8 w-8 text-blue-600" />
                {unreadMessages > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadMessages}
                  </span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div 
              className="flex items-center justify-between cursor-pointer"
              onClick={() => setActiveTab('appointments')}
            >
              <div>
                <p className="text-sm text-gray-600">Termine</p>
                <p className="text-2xl mt-1">{getAppointments(advisorName).length}</p>
                <p className="text-xs text-gray-500 mt-1">Anstehend</p>
              </div>
              <Calendar className="h-8 w-8 text-[#2F855A]" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Dokumente</p>
                <p className="text-2xl mt-1">8</p>
                <p className="text-xs text-gray-500 mt-1">Neue</p>
              </div>
              <FileText className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Übersicht</TabsTrigger>
          <TabsTrigger value="notifications">
            Benachrichtigungen
            {unreadNotifications > 0 && (
              <Badge className="ml-2 bg-red-500">{unreadNotifications}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="messages">
            Nachrichten
            {unreadMessages > 0 && (
              <Badge className="ml-2 bg-red-500">{unreadMessages}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="appointments">Termine</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Notifications */}
            <Card>
              <CardHeader>
                <CardTitle>Aktuelle Benachrichtigungen</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {getNotifications(advisorName).slice(0, 3).map(notif => (
                    <div
                      key={notif.id}
                      className={`p-3 rounded-lg border ${notif.read ? 'bg-white' : 'bg-blue-50 border-blue-200'}`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-2xl">{getNotificationIcon(notif.type)}</span>
                        <div className="flex-1">
                          <p className={`text-sm ${notif.read ? 'font-normal' : 'font-medium'}`}>
                            {notif.title}
                          </p>
                          <p className="text-xs text-gray-600 mt-1">{notif.message}</p>
                          <p className="text-xs text-gray-400 mt-1">{formatDate(notif.date)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <Button variant="outline" className="w-full mt-4">
                  Alle Benachrichtigungen anzeigen
                </Button>
              </CardContent>
            </Card>

            {/* Upcoming Appointments */}
            <Card>
              <CardHeader>
                <CardTitle>Nächste Termine</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {getAppointments(advisorName).map(appt => (
                    <div key={appt.id} className="p-3 rounded-lg border hover:bg-gray-50">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium">{appt.title}</p>
                          <p className="text-sm text-gray-600">{appt.with}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline">{appt.type}</Badge>
                            <p className="text-xs text-gray-500">
                              {formatDateTime(appt.date, appt.time)}
                            </p>
                          </div>
                        </div>
                        <Calendar className="h-5 w-5 text-gray-400" />
                      </div>
                    </div>
                  ))}
                </div>
                <Button 
                  variant="outline" 
                  className="w-full mt-4"
                  onClick={() => onNavigate && onNavigate('appointments')}
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  Neuen Termin vereinbaren
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Alle Benachrichtigungen</CardTitle>
              <CardDescription>Chronologische Übersicht Ihrer Mitteilungen</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {/* Permission Requests - Priority */}
                {pendingRequests.length > 0 && (
                  <>
                    {pendingRequests.map(request => (
                      <div
                        key={request.id}
                        className="p-4 rounded-lg border border-[#D4AF37] bg-yellow-50 cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => {
                          window.dispatchEvent(new CustomEvent('selectPermissionRequest', {
                            detail: { request }
                          }));
                        }}
                      >
                        <div className="flex items-start gap-4">
                          <div className="p-2 bg-[#D4AF37]/20 rounded-lg">
                            <Shield className="h-6 w-6 text-[#D4AF37]" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <p className="font-medium text-[#0C2D2D]">Berechtigungsanfrage</p>
                                <p className="text-sm text-gray-600">Von {request.advisorName}</p>
                              </div>
                              <Badge variant="outline" className="bg-yellow-100 text-yellow-700 border-yellow-300">
                                <Clock className="h-3 w-3 mr-1" />
                                Ausstehend
                              </Badge>
                            </div>
                            <p className="text-sm mb-1">
                              <strong>{request.permissionName}</strong> - Zugriff angefragt
                            </p>
                            <p className="text-sm text-gray-700 mb-2">{request.reason}</p>
                            <div className="flex items-center justify-between">
                              <p className="text-xs text-gray-500">
                                {new Date(request.requestedAt).toLocaleDateString('de-DE', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </p>
                              <Button 
                                size="sm" 
                                className="bg-[#1A4D4D] hover:bg-[#0F2F2F] text-white"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRequestSelect?.(request);
                                }}
                              >
                                Bearbeiten
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    <div className="border-t pt-4 mt-4">
                      <p className="text-sm text-gray-600 font-medium mb-3">Allgemeine Benachrichtigungen</p>
                    </div>
                  </>
                )}

                {/* Family Permission Requests */}
                {pendingFamilyRequests.length > 0 && (
                  <>
                    {pendingFamilyRequests.map(request => (
                      <div
                        key={request.id}
                        className="p-4 rounded-lg border border-blue-500 bg-blue-50 cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => {
                          window.dispatchEvent(new CustomEvent('selectFamilyPermissionRequest', {
                            detail: { request }
                          }));
                        }}
                      >
                        <div className="flex items-start gap-4">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <Users className="h-6 w-6 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <p className="font-medium text-[#0C2D2D]">👨‍👩‍👦 Familien-Berechtigungsanfrage</p>
                                <p className="text-sm text-gray-600">Von {request.requesterName}</p>
                              </div>
                              <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-300">
                                <Clock className="h-3 w-3 mr-1" />
                                Ausstehend
                              </Badge>
                            </div>
                            <p className="text-sm mb-1">
                              <strong>{request.permissionName}</strong> - Zugriff angefragt
                            </p>
                            <p className="text-sm text-gray-700 mb-2">{request.reason}</p>
                            <div className="flex items-center justify-between">
                              <p className="text-xs text-gray-500">
                                {new Date(request.requestedAt).toLocaleDateString('de-DE', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </p>
                              <Button 
                                size="sm" 
                                className="bg-blue-600 hover:bg-blue-700 text-white"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (onNavigate) {
                                    onNavigate('family');
                                  }
                                }}
                              >
                                Im Family Office anzeigen
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </>
                )}

                {/* Regular Notifications */}
                {getNotifications(advisorName).map(notif => (
                  <div
                    key={notif.id}
                    className={`p-4 rounded-lg border ${notif.read ? 'bg-white' : 'bg-blue-50 border-blue-200'}`}
                  >
                    <div className="flex items-start gap-4">
                      <span className="text-3xl">{getNotificationIcon(notif.type)}</span>
                      <div className="flex-1">
                        <p className={`${notif.read ? 'font-normal' : 'font-medium'}`}>
                          {notif.title}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">{notif.message}</p>
                        <p className="text-xs text-gray-400 mt-2">{formatDate(notif.date)}</p>
                      </div>
                      <Button variant="ghost" size="sm">
                        Als gelesen markieren
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Messages Tab */}
        <TabsContent value="messages" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Nachrichten</CardTitle>
                  <CardDescription>Kommunikation mit Ihrem Berater-Team</CardDescription>
                </div>
                <Button className="bg-[#D4AF37] hover:bg-[#B8941F]">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Neue Nachricht
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {getMessages(advisorName).map(msg => (
                  <div
                    key={msg.id}
                    className={`p-4 rounded-lg border cursor-pointer hover:shadow-md transition-shadow ${
                      msg.unread ? 'bg-blue-50 border-blue-200' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className={`${msg.unread ? 'font-medium' : 'font-normal'}`}>
                            {msg.from}
                          </p>
                          {msg.unread && (
                            <Badge className="bg-blue-600 text-xs">Neu</Badge>
                          )}
                        </div>
                        <p className="text-sm mb-1">{msg.subject}</p>
                        <p className="text-sm text-gray-600">{msg.preview}</p>
                        <p className="text-xs text-gray-400 mt-2">{formatDate(msg.date)}</p>
                      </div>
                      <ExternalLink className="h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appointments Tab */}
        <TabsContent value="appointments" className="space-y-4 mt-6">
          {/* Calendar View */}
          <AppointmentCalendar 
            advisorName={advisorName}
            customerAppointments={getAppointments(advisorName)}
            isAdvisorView={false}
            currentCustomerName={customer.name}
          />
          
          {/* Appointment List */}
          <Card>
            <CardHeader>
              <CardTitle>Anstehende Termine</CardTitle>
              <CardDescription>Liste Ihrer bestätigten Termine</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {getAppointments(advisorName).map(appt => (
                  <Card key={appt.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-lg bg-[#D4AF37] flex items-center justify-center text-white">
                            <Calendar className="h-6 w-6" />
                          </div>
                          <div>
                            <h4 className="font-medium mb-1">{appt.title}</h4>
                            <p className="text-sm text-gray-600 mb-2">{appt.with}</p>
                            <div className="flex flex-wrap gap-2">
                              <Badge variant="outline">{appt.type}</Badge>
                              <Badge variant="outline">{formatDateTime(appt.date, appt.time)}</Badge>
                              {appt.location && (
                                <Badge variant="outline">{appt.location}</Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">Absagen</Button>
                          <Button size="sm" className="bg-[#1A4D4D] hover:bg-[#0F2F2F] text-white">
                            Teilnehmen
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}