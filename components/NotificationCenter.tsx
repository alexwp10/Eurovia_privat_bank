import React, { useState } from 'react';
import { 
  Bell, 
  X, 
  ArrowLeft, 
  Shield, 
  AlertTriangle, 
  FileText, 
  CheckCircle2,
  Clock,
  Filter,
  Search,
  Mail,
  ExternalLink,
  Trash2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { mockCustomers } from '../data/mockData';
import { getAccessHistoryForCustomer } from '../data/accessHistory';
import type { Customer } from '../App';

interface NotificationCenterProps {
  advisorId: string;
  onBack: () => void;
  onCustomerSelect: (customer: Customer) => void;
}

type NotificationType = 'permission' | 'risk' | 'contract' | 'all';
type NotificationSeverity = 'info' | 'warning' | 'critical';

interface Notification {
  id: string;
  type: NotificationType;
  customerId: string;
  customerName: string;
  customerAvatar?: string;
  message: string;
  timestamp: Date;
  severity: NotificationSeverity;
  read: boolean;
  details?: string;
}

export function NotificationCenter({ advisorId, onBack, onCustomerSelect }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const allNotifications: Notification[] = [];

    // Get all customers for this advisor
    const advisorCustomers = mockCustomers.filter(c => c.advisorId === advisorId);

    advisorCustomers.forEach(customer => {
      // Permission-based notifications from access history
      const history = getAccessHistoryForCustomer(customer.id);
      
      // Get recent changes (last 7 days)
      const recentChanges = history.filter(entry => {
        const daysSince = Math.floor((Date.now() - new Date(entry.timestamp).getTime()) / (1000 * 60 * 60 * 24));
        return daysSince <= 7;
      });

      recentChanges.forEach(entry => {
        if (entry.action === 'revoked') {
          allNotifications.push({
            id: `perm-${entry.id}`,
            type: 'permission',
            customerId: customer.id,
            customerName: customer.name,
            customerAvatar: customer.avatar,
            message: `${customer.name} hat Ihnen den Zugriff auf "${entry.areaLabel}" entzogen`,
            timestamp: new Date(entry.timestamp),
            severity: 'warning',
            read: false,
            details: entry.note || 'Der Kunde hat diese Berechtigung widerrufen.'
          });
        } else if (entry.action === 'denied') {
          allNotifications.push({
            id: `perm-${entry.id}`,
            type: 'permission',
            customerId: customer.id,
            customerName: customer.name,
            customerAvatar: customer.avatar,
            message: `${customer.name} hat Ihre Anfrage für "${entry.areaLabel}" abgelehnt`,
            timestamp: new Date(entry.timestamp),
            severity: 'warning',
            read: false,
            details: entry.note || 'Der Kunde hat Ihre Zugriffsanfrage abgelehnt.'
          });
        } else if (entry.action === 'granted') {
          allNotifications.push({
            id: `perm-${entry.id}`,
            type: 'permission',
            customerId: customer.id,
            customerName: customer.name,
            customerAvatar: customer.avatar,
            message: `${customer.name} hat Ihnen Zugriff auf "${entry.areaLabel}" gewährt`,
            timestamp: new Date(entry.timestamp),
            severity: 'info',
            read: false,
            details: entry.note || 'Sie haben jetzt Zugriff auf diesen Bereich.'
          });
        } else if (entry.action === 'approved') {
          allNotifications.push({
            id: `perm-${entry.id}`,
            type: 'permission',
            customerId: customer.id,
            customerName: customer.name,
            customerAvatar: customer.avatar,
            message: `${customer.name} hat Ihre Anfrage für "${entry.areaLabel}" angenommen`,
            timestamp: new Date(entry.timestamp),
            severity: 'info',
            read: false,
            details: entry.note || 'Ihre Zugriffsanfrage wurde genehmigt.'
          });
        }
      });

      // Risk notifications
      if (customer.riskProfile?.overall === 'high') {
        allNotifications.push({
          id: `risk-${customer.id}`,
          type: 'risk',
          customerId: customer.id,
          customerName: customer.name,
          customerAvatar: customer.avatar,
          message: `${customer.name} hat ein hohes Risikoprofil`,
          timestamp: new Date(),
          severity: 'critical',
          read: false,
          details: 'Bitte überprüfen Sie das Risikoprofil und ergreifen Sie entsprechende Maßnahmen.'
        });
      } else if (customer.riskProfile?.overall === 'medium') {
        allNotifications.push({
          id: `risk-medium-${customer.id}`,
          type: 'risk',
          customerId: customer.id,
          customerName: customer.name,
          customerAvatar: customer.avatar,
          message: `${customer.name} hat ein mittleres Risikoprofil`,
          timestamp: new Date(),
          severity: 'warning',
          read: false,
          details: 'Regelmäßige Überwachung empfohlen.'
        });
      }

      // Mock contract expiry notifications
      if (Math.random() > 0.7) {
        const daysToExpiry = Math.floor(Math.random() * 30) + 1;
        allNotifications.push({
          id: `contract-${customer.id}`,
          type: 'contract',
          customerId: customer.id,
          customerName: customer.name,
          customerAvatar: customer.avatar,
          message: `Vertrag von ${customer.name} läuft in ${daysToExpiry} Tagen ab`,
          timestamp: new Date(),
          severity: daysToExpiry <= 7 ? 'critical' : 'warning',
          read: false,
          details: `Der Vermögensverwaltungsvertrag läuft am ${new Date(Date.now() + daysToExpiry * 24 * 60 * 60 * 1000).toLocaleDateString('de-DE')} ab.`
        });
      }
    });

    // Sort by timestamp (newest first)
    return allNotifications.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<NotificationType>('all');
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);

  const filteredNotifications = notifications.filter(notification => {
    const matchesSearch = notification.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         notification.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || notification.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (hours < 1) return 'Gerade eben';
    if (hours < 24) return `vor ${hours} Stunde${hours > 1 ? 'n' : ''}`;
    if (days < 7) return `vor ${days} Tag${days > 1 ? 'en' : ''}`;
    return date.toLocaleDateString('de-DE');
  };

  const getSeverityColor = (severity: NotificationSeverity) => {
    switch (severity) {
      case 'critical': return 'border-red-500/30 bg-red-50';
      case 'warning': return 'border-orange-500/30 bg-orange-50';
      case 'info': return 'border-blue-500/30 bg-blue-50';
    }
  };

  const getSeverityBadge = (severity: NotificationSeverity) => {
    switch (severity) {
      case 'critical': return <Badge variant="outline" className="border-red-500/30 text-red-600">Kritisch</Badge>;
      case 'warning': return <Badge variant="outline" className="border-orange-500/30 text-orange-600">Warnung</Badge>;
      case 'info': return <Badge variant="outline" className="border-blue-500/30 text-blue-600">Info</Badge>;
    }
  };

  const getTypeIcon = (type: NotificationType) => {
    switch (type) {
      case 'permission': return <Shield className="h-5 w-5" />;
      case 'risk': return <AlertTriangle className="h-5 w-5" />;
      case 'contract': return <FileText className="h-5 w-5" />;
      default: return <Bell className="h-5 w-5" />;
    }
  };

  const getTypeLabel = (type: NotificationType) => {
    switch (type) {
      case 'permission': return 'Berechtigung';
      case 'risk': return 'Risiko';
      case 'contract': return 'Vertrag';
      default: return 'Alle';
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id);
    setSelectedNotification(notification);
  };

  const handleGoToCustomer = (notification: Notification) => {
    const customer = mockCustomers.find(c => c.id === notification.customerId);
    if (customer) {
      onCustomerSelect(customer);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#1A4D4D] border-b border-[#D4AF37]/20">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={onBack}
                className="text-white hover:bg-white/10"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Zurück
              </Button>
              <div>
                <h1 className="text-2xl font-semibold text-white flex items-center gap-3">
                  <Bell className="h-7 w-7" />
                  Benachrichtigungs-Center
                </h1>
                <p className="text-gray-300">
                  {unreadCount} ungelesene Benachrichtigung{unreadCount !== 1 ? 'en' : ''}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {unreadCount > 0 && (
                <Button
                  variant="outline"
                  onClick={markAllAsRead}
                  className="bg-[#D4AF37] text-[#0C2D2D] border-[#D4AF37] hover:bg-white hover:text-[#0C2D2D]"
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Alle als gelesen markieren
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Gesamt</p>
                  <p className="text-2xl font-semibold text-gray-900">{notifications.length}</p>
                </div>
                <Bell className="h-8 w-8 text-gray-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Berechtigungen</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {notifications.filter(n => n.type === 'permission').length}
                  </p>
                </div>
                <Shield className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Risiko-Warnungen</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {notifications.filter(n => n.type === 'risk').length}
                  </p>
                </div>
                <AlertTriangle className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Verträge</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {notifications.filter(n => n.type === 'contract').length}
                  </p>
                </div>
                <FileText className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Suche nach Kunde oder Nachricht..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={typeFilter === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTypeFilter('all')}
                  className={typeFilter === 'all' ? 'bg-[#1A4D4D] hover:bg-[#0C2D2D]' : ''}
                >
                  Alle
                </Button>
                <Button
                  variant={typeFilter === 'permission' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTypeFilter('permission')}
                  className={typeFilter === 'permission' ? 'bg-blue-600 hover:bg-blue-700' : 'border-blue-500/30 text-blue-600'}
                >
                  <Shield className="h-4 w-4 mr-2" />
                  Berechtigungen
                </Button>
                <Button
                  variant={typeFilter === 'risk' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTypeFilter('risk')}
                  className={typeFilter === 'risk' ? 'bg-orange-600 hover:bg-orange-700' : 'border-orange-500/30 text-orange-600'}
                >
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Risiko
                </Button>
                <Button
                  variant={typeFilter === 'contract' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTypeFilter('contract')}
                  className={typeFilter === 'contract' ? 'bg-green-600 hover:bg-green-700' : 'border-green-500/30 text-green-600'}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Verträge
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notifications List */}
        <div className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Benachrichtigungen</h3>
                <p className="text-gray-600">
                  {searchTerm || typeFilter !== 'all' 
                    ? 'Keine Benachrichtigungen gefunden. Versuchen Sie andere Filter.'
                    : 'Sie haben aktuell keine Benachrichtigungen.'}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredNotifications.map((notification) => (
              <Card
                key={notification.id}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  !notification.read ? getSeverityColor(notification.severity) : 'bg-white'
                } ${!notification.read ? 'border-l-4' : ''}`}
                onClick={() => handleNotificationClick(notification)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={notification.customerAvatar} />
                      <AvatarFallback>{getInitials(notification.customerName)}</AvatarFallback>
                    </Avatar>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {getTypeIcon(notification.type)}
                            <Badge variant="outline" className="text-xs">
                              {getTypeLabel(notification.type)}
                            </Badge>
                            {getSeverityBadge(notification.severity)}
                            {!notification.read && (
                              <Badge variant="outline" className="border-[#1A4D4D] text-[#1A4D4D] text-xs">
                                Neu
                              </Badge>
                            )}
                          </div>
                          <h4 className="font-medium text-[#0C2D2D] mb-1">
                            {notification.message}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {notification.details}
                          </p>
                        </div>
                        <div className="text-sm text-gray-500 flex-shrink-0 flex items-center gap-2">
                          <Clock className="h-3 w-3" />
                          {formatDate(notification.timestamp)}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 mt-3 pt-3 border-t">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleGoToCustomer(notification);
                          }}
                          className="gap-2 border-[#1A4D4D]/30 text-[#1A4D4D] hover:bg-[#1A4D4D]/5"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Zum Kunden
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            markAsRead(notification.id);
                          }}
                          className="gap-2"
                          disabled={notification.read}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {notification.read ? 'Gelesen' : 'Als gelesen markieren'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(notification.id);
                          }}
                          className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3" />
                          Löschen
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
