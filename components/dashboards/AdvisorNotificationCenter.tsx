import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Bell, Search, Filter, CheckCircle, Calendar, Shield, MessageSquare, FileText, ExternalLink, Trash2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  loadNotifications,
  getNotificationsForAdvisor,
  getUnreadNotificationsForAdvisor,
  getActionRequiredNotifications,
  markNotificationAsRead,
  markAllAsRead,
  deleteNotification,
  formatNotificationType,
  getNotificationStyle,
  type Notification,
  type NotificationType
} from '../../data/notifications';
import type { Customer } from '../../App';

interface AdvisorNotificationCenterProps {
  advisorId: string;
  advisorName: string;
  customers: Customer[];
  onNavigateToCustomer?: (customerId: string) => void;
}

export function AdvisorNotificationCenter({
  advisorId,
  advisorName,
  customers,
  onNavigateToCustomer
}: AdvisorNotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'action'>('all');
  const [typeFilter, setTypeFilter] = useState<NotificationType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadNotificationsData();

    const handleChange = () => loadNotificationsData();
    window.addEventListener('notificationsChanged', handleChange);
    window.addEventListener('appointmentsChanged', handleChange);
    window.addEventListener('permissionRequestsChanged', handleChange);
    window.addEventListener('accessHistoryChanged', handleChange);

    return () => {
      window.removeEventListener('notificationsChanged', handleChange);
      window.removeEventListener('appointmentsChanged', handleChange);
      window.removeEventListener('permissionRequestsChanged', handleChange);
      window.removeEventListener('accessHistoryChanged', handleChange);
    };
  }, [advisorId]);

  const loadNotificationsData = () => {
    const allNotifications = getNotificationsForAdvisor(advisorId);
    setNotifications(allNotifications);
  };

  const handleMarkAsRead = (notificationId: string) => {
    markNotificationAsRead(notificationId);
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead(advisorId, 'advisor');
  };

  const handleDelete = (notificationId: string) => {
    deleteNotification(notificationId);
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      handleMarkAsRead(notification.id);
    }
    if (onNavigateToCustomer) {
      onNavigateToCustomer(notification.customerId);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      const diffInMinutes = Math.floor(diffInHours * 60);
      return `vor ${diffInMinutes} Min.`;
    }
    if (diffInHours < 24) {
      return `vor ${Math.floor(diffInHours)} Std.`;
    }
    if (diffInHours < 48) {
      return 'Gestern';
    }
    return date.toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Filter notifications
  let filteredNotifications = notifications;

  if (filter === 'unread') {
    filteredNotifications = filteredNotifications.filter(n => !n.read);
  } else if (filter === 'action') {
    filteredNotifications = filteredNotifications.filter(n => n.actionRequired && !n.read);
  }

  if (typeFilter !== 'all') {
    filteredNotifications = filteredNotifications.filter(n => n.type === typeFilter);
  }

  if (searchQuery) {
    filteredNotifications = filteredNotifications.filter(n =>
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.customerName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  const unreadCount = notifications.filter(n => !n.read).length;
  const actionCount = notifications.filter(n => n.actionRequired && !n.read).length;

  // Group notifications by customer
  const notificationsByCustomer = new Map<string, Notification[]>();
  filteredNotifications.forEach(notif => {
    const existing = notificationsByCustomer.get(notif.customerId) || [];
    existing.push(notif);
    notificationsByCustomer.set(notif.customerId, existing);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[#0C2D2D] flex items-center gap-3">
            <Bell className="h-8 w-8 text-[#1A4D4D]" />
            Benachrichtigungszentrale
          </h1>
          <p className="text-gray-600 mt-2">
            Alle Benachrichtigungen und Aktivitäten Ihrer Kunden
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            onClick={handleMarkAllAsRead}
            className="gap-2"
          >
            <CheckCircle className="h-4 w-4" />
            Alle als gelesen markieren
          </Button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Gesamt
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[#1A4D4D]">
              {notifications.length}
            </div>
            <p className="text-sm text-gray-500 mt-1">Alle Benachrichtigungen</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Ungelesen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">
              {unreadCount}
            </div>
            <p className="text-sm text-gray-500 mt-1">Noch nicht gelesen</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Aktion erforderlich
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">
              {actionCount}
            </div>
            <p className="text-sm text-gray-500 mt-1">Benötigen Ihre Aufmerksamkeit</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Suche nach Kunde, Titel oder Nachricht..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('all')}
                className={filter === 'all' ? 'bg-[#1A4D4D] hover:bg-[#0C2D2D]' : ''}
              >
                Alle ({notifications.length})
              </Button>
              <Button
                variant={filter === 'unread' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('unread')}
                className={filter === 'unread' ? 'bg-[#1A4D4D] hover:bg-[#0C2D2D]' : ''}
              >
                Ungelesen ({unreadCount})
              </Button>
              <Button
                variant={filter === 'action' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('action')}
                className={filter === 'action' ? 'bg-[#1A4D4D] hover:bg-[#0C2D2D]' : ''}
              >
                Aktion ({actionCount})
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notifications List */}
      <Tabs defaultValue="timeline" className="space-y-6">
        <TabsList className="bg-[#F5F5F5]">
          <TabsTrigger value="timeline">Zeitleiste</TabsTrigger>
          <TabsTrigger value="by-customer">Nach Kunde</TabsTrigger>
        </TabsList>

        {/* Timeline View */}
        <TabsContent value="timeline" className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Bell className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-gray-900 font-medium mb-2">
                  Keine Benachrichtigungen
                </h3>
                <p className="text-sm text-gray-600">
                  {filter === 'unread' 
                    ? 'Sie haben alle Benachrichtigungen gelesen' 
                    : filter === 'action'
                    ? 'Keine Aktionen erforderlich'
                    : 'Es gibt noch keine Benachrichtigungen'}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredNotifications.map(notification => {
              const style = getNotificationStyle(notification.type);
              
              return (
                <Card
                  key={notification.id}
                  className={`cursor-pointer transition-all ${
                    !notification.read ? 'border-l-4 border-l-[#1A4D4D] bg-blue-50/30' : ''
                  } ${notification.actionRequired ? 'shadow-md' : 'hover:shadow-md'}`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className={`w-12 h-12 rounded-full ${style.color} flex items-center justify-center text-2xl flex-shrink-0`}>
                        {style.icon}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold text-[#0C2D2D]">
                                {notification.title}
                              </h4>
                              {!notification.read && (
                                <div className="w-2 h-2 rounded-full bg-[#1A4D4D]" />
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mb-2">
                              {notification.message}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-gray-500">
                              <span className="font-medium">{notification.customerName}</span>
                              <span>•</span>
                              <span>{formatDate(notification.timestamp)}</span>
                              {notification.actionRequired && (
                                <>
                                  <span>•</span>
                                  <Badge variant="outline" className="text-xs border-red-500/30 text-red-600">
                                    Aktion erforderlich
                                  </Badge>
                                </>
                              )}
                            </div>
                          </div>
                          <Badge variant="outline" className={`${style.color} text-xs`}>
                            {formatNotificationType(notification.type, 'de')}
                          </Badge>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 flex-shrink-0">
                        {!notification.read && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMarkAsRead(notification.id);
                            }}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(notification.id);
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>

        {/* By Customer View */}
        <TabsContent value="by-customer" className="space-y-6">
          {Array.from(notificationsByCustomer.entries()).map(([customerId, customerNotifications]) => {
            const customer = customers.find(c => c.id === customerId);
            const unreadCustomerCount = customerNotifications.filter(n => !n.read).length;

            return (
              <Card key={customerId}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-[#1A4D4D] flex items-center justify-center text-white font-semibold">
                        {customerNotifications[0].customerName.charAt(0)}
                      </div>
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {customerNotifications[0].customerName}
                          {unreadCustomerCount > 0 && (
                            <Badge className="bg-[#1A4D4D]">
                              {unreadCustomerCount} neu
                            </Badge>
                          )}
                        </CardTitle>
                        <CardDescription>
                          {customerNotifications.length} Benachrichtigung(en)
                        </CardDescription>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={() => onNavigateToCustomer && onNavigateToCustomer(customerId)}
                    >
                      <ExternalLink className="h-4 w-4" />
                      Zum Kunden
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {customerNotifications.map(notification => {
                    const style = getNotificationStyle(notification.type);
                    
                    return (
                      <div
                        key={notification.id}
                        className={`p-3 rounded-lg border ${!notification.read ? 'bg-blue-50/50 border-[#1A4D4D]/30' : 'bg-gray-50'} cursor-pointer hover:shadow-md transition-shadow`}
                        onClick={() => handleNotificationClick(notification)}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`text-xl ${!notification.read ? '' : 'opacity-50'}`}>
                            {style.icon}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`text-sm ${!notification.read ? 'font-semibold' : 'font-medium'}`}>
                                {notification.title}
                              </span>
                              {!notification.read && (
                                <div className="w-1.5 h-1.5 rounded-full bg-[#1A4D4D]" />
                              )}
                            </div>
                            <p className="text-xs text-gray-600 mb-1">
                              {notification.message}
                            </p>
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-500">
                                {formatDate(notification.timestamp)}
                              </span>
                              <Badge variant="outline" className={`${style.color} text-xs`}>
                                {formatNotificationType(notification.type, 'de')}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>
      </Tabs>
    </div>
  );
}
