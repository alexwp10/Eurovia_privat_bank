import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Calendar, Clock, Video, Phone, Building, Home, CheckCircle, XCircle, AlertCircle, Plus, Edit, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Label } from '../ui/label';
import { toast } from 'sonner@2.0.3';
import {
  loadAppointments,
  createAppointment,
  updateAppointment,
  cancelAppointment,
  confirmAppointment,
  getUpcomingAppointments,
  formatAppointmentType,
  formatAppointmentLocation,
  formatAppointmentStatus,
  getAppointmentStatusColor,
  type Appointment,
  type AppointmentType,
  type AppointmentLocation,
} from '../../data/appointments';

interface AppointmentDashboardProps {
  customerId: string;
  customerName: string;
  advisorId?: string;
  advisorName?: string;
  viewMode?: 'customer' | 'advisor';
}

export function AppointmentDashboard({
  customerId,
  customerName,
  advisorId = 'ADV001',
  advisorName = 'Sarah Müller',
  viewMode = 'customer'
}: AppointmentDashboardProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    type: 'consultation' as AppointmentType,
    location: 'video' as AppointmentLocation,
    date: '',
    time: '',
    duration: 60,
    title: '',
    description: ''
  });

  // Load appointments
  useEffect(() => {
    loadAppointmentsData();
    
    // Listen for changes
    const handleChange = () => loadAppointmentsData();
    window.addEventListener('appointmentsChanged', handleChange);
    
    return () => {
      window.removeEventListener('appointmentsChanged', handleChange);
    };
  }, [customerId]);

  const loadAppointmentsData = () => {
    const allAppointments = loadAppointments();
    const customerAppointments = allAppointments.filter(apt => apt.customerId === customerId);
    // Sort by date, newest first
    customerAppointments.sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return dateB.getTime() - dateA.getTime();
    });
    setAppointments(customerAppointments);
  };

  const handleCreateAppointment = () => {
    if (!formData.date || !formData.time || !formData.title) {
      toast.error('Bitte füllen Sie alle Pflichtfelder aus');
      return;
    }

    createAppointment(
      customerId,
      customerName,
      advisorId,
      advisorName,
      formData.type,
      formData.location,
      formData.date,
      formData.time,
      formData.duration,
      formData.title,
      formData.description,
      viewMode
    );

    toast.success(
      viewMode === 'customer' 
        ? 'Terminanfrage wurde gesendet' 
        : 'Termin wurde erstellt'
    );
    
    setShowNewDialog(false);
    resetForm();
  };

  const handleCancelAppointment = (appointmentId: string) => {
    cancelAppointment(appointmentId);
    toast.success('Termin wurde abgesagt');
    setSelectedAppointment(null);
  };

  const handleConfirmAppointment = (appointmentId: string) => {
    confirmAppointment(appointmentId);
    toast.success('Termin wurde bestätigt');
    setSelectedAppointment(null);
  };

  const resetForm = () => {
    setFormData({
      type: 'consultation',
      location: 'video',
      date: '',
      time: '',
      duration: 60,
      title: '',
      description: ''
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('de-DE', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getLocationIcon = (location: AppointmentLocation) => {
    switch (location) {
      case 'office':
        return <Building className="h-4 w-4" />;
      case 'video':
        return <Video className="h-4 w-4" />;
      case 'phone':
        return <Phone className="h-4 w-4" />;
      case 'client_home':
        return <Home className="h-4 w-4" />;
    }
  };

  // Separate appointments by status
  const upcomingAppointments = appointments.filter(
    apt => apt.status === 'confirmed' && new Date(`${apt.date}T${apt.time}`) > new Date()
  );
  const pendingAppointments = appointments.filter(apt => apt.status === 'pending');
  const pastAppointments = appointments.filter(
    apt => apt.status === 'completed' || 
    (apt.status === 'confirmed' && new Date(`${apt.date}T${apt.time}`) < new Date())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[#0C2D2D] flex items-center gap-3">
            <Calendar className="h-8 w-8 text-[#1A4D4D]" />
            Terminverwaltung
          </h1>
          <p className="text-gray-600 mt-2">
            Planen und verwalten Sie Ihre Termine mit Ihrem Berater
          </p>
        </div>
        <Button
          onClick={() => setShowNewDialog(true)}
          className="bg-[#1A4D4D] hover:bg-[#0C2D2D]"
        >
          <Plus className="h-4 w-4 mr-2" />
          Neuer Termin
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Bestätigte Termine
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[#1A4D4D]">
              {upcomingAppointments.length}
            </div>
            <p className="text-sm text-gray-500 mt-1">Anstehend</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Ausstehende Anfragen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">
              {pendingAppointments.length}
            </div>
            <p className="text-sm text-gray-500 mt-1">Warten auf Bestätigung</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Vergangene Termine
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-600">
              {pastAppointments.length}
            </div>
            <p className="text-sm text-gray-500 mt-1">Abgeschlossen</p>
          </CardContent>
        </Card>
      </div>

      {/* Pending Appointments */}
      {pendingAppointments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              Ausstehende Terminanfragen
            </CardTitle>
            <CardDescription>
              Diese Termine warten auf Bestätigung durch Ihren Berater
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {pendingAppointments.map(apt => (
              <div
                key={apt.id}
                className="border border-yellow-500/30 rounded-lg p-4 bg-yellow-50/50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-semibold text-[#0C2D2D]">{apt.title}</h4>
                      <Badge variant="outline" className={getAppointmentStatusColor(apt.status)}>
                        {formatAppointmentStatus(apt.status, 'de')}
                      </Badge>
                      <Badge variant="outline" className="border-[#1A4D4D]/30 text-[#1A4D4D]">
                        {formatAppointmentType(apt.type, 'de')}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDate(apt.date)}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {apt.time} Uhr ({apt.duration} Min.)
                      </div>
                      <div className="flex items-center gap-1">
                        {getLocationIcon(apt.location)}
                        {formatAppointmentLocation(apt.location, 'de')}
                      </div>
                    </div>
                    {apt.description && (
                      <p className="text-sm text-gray-600 mt-2">{apt.description}</p>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCancelAppointment(apt.id)}
                    className="border-red-500/30 text-red-600 hover:bg-red-50"
                  >
                    Anfrage zurückziehen
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Upcoming Appointments */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            Anstehende Termine
          </CardTitle>
          <CardDescription>
            Ihre bestätigten Termine mit {advisorName}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {upcomingAppointments.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-gray-900 font-medium mb-2">
                Keine anstehenden Termine
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Sie haben aktuell keine bestätigten Termine
              </p>
              <Button
                onClick={() => setShowNewDialog(true)}
                className="bg-[#1A4D4D] hover:bg-[#0C2D2D]"
              >
                Termin vereinbaren
              </Button>
            </div>
          ) : (
            upcomingAppointments.map(apt => (
              <div
                key={apt.id}
                className="border rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-semibold text-[#0C2D2D]">{apt.title}</h4>
                      <Badge variant="outline" className={getAppointmentStatusColor(apt.status)}>
                        {formatAppointmentStatus(apt.status, 'de')}
                      </Badge>
                      <Badge variant="outline" className="border-[#1A4D4D]/30 text-[#1A4D4D]">
                        {formatAppointmentType(apt.type, 'de')}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDate(apt.date)}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {apt.time} Uhr ({apt.duration} Min.)
                      </div>
                      <div className="flex items-center gap-1">
                        {getLocationIcon(apt.location)}
                        {formatAppointmentLocation(apt.location, 'de')}
                      </div>
                    </div>
                    {apt.description && (
                      <p className="text-sm text-gray-600 mt-2">{apt.description}</p>
                    )}
                    {apt.videoLink && apt.location === 'video' && (
                      <div className="mt-3">
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-2 border-[#1A4D4D]/30 text-[#1A4D4D]"
                        >
                          <Video className="h-4 w-4" />
                          Video-Meeting beitreten
                        </Button>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedAppointment(apt)}
                    >
                      Details
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCancelAppointment(apt.id)}
                      className="border-red-500/30 text-red-600 hover:bg-red-50"
                    >
                      Absagen
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Past Appointments */}
      {pastAppointments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-gray-600" />
              Vergangene Termine
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pastAppointments.slice(0, 5).map(apt => (
              <div
                key={apt.id}
                className="border rounded-lg p-3 bg-gray-50"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h5 className="font-medium text-gray-900">{apt.title}</h5>
                      <Badge variant="outline" className={getAppointmentStatusColor(apt.status)}>
                        {formatAppointmentStatus(apt.status, 'de')}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>{formatDate(apt.date)}</span>
                      <span>{apt.time} Uhr</span>
                      <span>{formatAppointmentLocation(apt.location, 'de')}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* New Appointment Dialog */}
      <Dialog open={showNewDialog} onOpenChange={setShowNewDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Neuen Termin vereinbaren</DialogTitle>
            <DialogDescription>
              Stellen Sie eine Terminanfrage an Ihren Berater {advisorName}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Art des Termins</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: AppointmentType) =>
                    setFormData({ ...formData, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="consultation">Beratungsgespräch</SelectItem>
                    <SelectItem value="portfolio_review">Portfolio-Review</SelectItem>
                    <SelectItem value="tax_planning">Steuerplanung</SelectItem>
                    <SelectItem value="estate_planning">Nachlassplanung</SelectItem>
                    <SelectItem value="other">Sonstiges</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Ort</Label>
                <Select
                  value={formData.location}
                  onValueChange={(value: AppointmentLocation) =>
                    setFormData({ ...formData, location: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">Videoanruf</SelectItem>
                    <SelectItem value="office">In der Bank</SelectItem>
                    <SelectItem value="phone">Telefonat</SelectItem>
                    <SelectItem value="client_home">Beim Kunden</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Datum</Label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="space-y-2">
                <Label>Uhrzeit</Label>
                <Input
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Dauer (Minuten)</Label>
                <Select
                  value={formData.duration.toString()}
                  onValueChange={(value) =>
                    setFormData({ ...formData, duration: parseInt(value) })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 Minuten</SelectItem>
                    <SelectItem value="60">60 Minuten</SelectItem>
                    <SelectItem value="90">90 Minuten</SelectItem>
                    <SelectItem value="120">120 Minuten</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Titel</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="z.B. Jahresgespräch Portfolio-Review"
              />
            </div>

            <div className="space-y-2">
              <Label>Beschreibung (optional)</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Zusätzliche Informationen oder Themen für den Termin"
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewDialog(false)}>
              Abbrechen
            </Button>
            <Button
              onClick={handleCreateAppointment}
              className="bg-[#1A4D4D] hover:bg-[#0C2D2D]"
            >
              Termin anfragen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
