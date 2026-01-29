import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { ChevronLeft, ChevronRight, Clock, User } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface Appointment {
  id: number;
  title: string;
  date: string;
  time: string;
  type: 'customer' | 'advisor-busy' | 'advisor-free';
  with?: string;
  customerName?: string; // For advisor view: name of customer in busy slot
  location?: string | null; // Location information
}

interface AppointmentCalendarProps {
  advisorName: string;
  customerAppointments: Array<{
    id: number;
    title: string;
    with: string;
    date: string;
    time: string;
    type: string;
    location: string | null;
  }>;
  isAdvisorView?: boolean; // New prop to distinguish between advisor and customer view
  currentCustomerName?: string; // For customer view: to identify own appointments
  onCustomerClick?: (customerName: string) => void; // Callback when customer name is clicked
}

// Generate advisor availability (mock data)
const generateAdvisorAvailability = (
  year: number, 
  month: number, 
  customerAppointments: Array<{ date: string; time: string; with: string; title: string; }> = [],
  currentCustomerName?: string
) => {
  const appointments: Appointment[] = [];
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  // Standard working hours slots
  const timeSlots = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
  
  // Realistic appointment types and customers
  const appointmentTypes = [
    'Quartalsreview',
    'Vermögensanalyse',
    'Investmentberatung',
    'Portfolio-Anpassung',
    'Jahresgespräch',
    'Immobilienberatung',
    'Steueroptimierung',
    'Risikobewertung',
    'Nachfolgeplanung',
    'Fondsbesprechung'
  ];
  
  const otherCustomers = [
    'Anna Becker',
    'Marcus Weber',
    'Lisa Schneider',
    'Thomas Hoffmann',
    'Sarah Klein',
    'Michael Braun',
    'Julia Fischer',
    'Stefan Meyer'
  ];
  
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayOfWeek = new Date(year, month, day).getDay();
    
    // Skip weekends
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;
    
    // For each time slot, decide if busy or free
    timeSlots.forEach((time, index) => {
      // Check if there's a customer appointment at this time
      const customerAppt = customerAppointments.find(
        appt => appt.date === dateStr && appt.time === time
      );
      
      if (customerAppt) {
        // If there's a customer appointment, mark as busy with customer info
        appointments.push({
          id: appointments.length + 1000,
          title: customerAppt.title,
          date: dateStr,
          time: time,
          type: 'advisor-busy',
          customerName: customerAppt.with
        });
      } else {
        // Create a pseudo-random but consistent pattern
        const dayTimeHash = (day * 7 + index * 3) % 10;
        
        if (dayTimeHash < 3) {
          // 30% chance of being busy with other customers
          const customerIndex = (day + index) % otherCustomers.length;
          const appointmentIndex = (day * index) % appointmentTypes.length;
          
          appointments.push({
            id: appointments.length + 1000,
            title: appointmentTypes[appointmentIndex],
            date: dateStr,
            time: time,
            type: 'advisor-busy',
            customerName: otherCustomers[customerIndex]
          });
        } else {
          // 70% chance of being available
          appointments.push({
            id: appointments.length + 1000,
            title: 'Verfügbar',
            date: dateStr,
            time: time,
            type: 'advisor-free'
          });
        }
      }
    });
  }
  
  return appointments;
};

export function AppointmentCalendar({ advisorName, customerAppointments, isAdvisorView, currentCustomerName, onCustomerClick }: AppointmentCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isBookingDialogOpen, setIsBookingDialogOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [isAppointmentDetailOpen, setIsAppointmentDetailOpen] = useState(false);
  const [bookingData, setBookingData] = useState({
    time: '',
    title: '',
    description: '',
    type: 'Video-Call'
  });
  
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  
  // Convert customer appointments to calendar format
  const calendarAppointments: Appointment[] = customerAppointments.map(appt => ({
    id: appt.id,
    title: appt.title,
    date: appt.date,
    time: appt.time,
    type: 'customer',
    with: appt.with,
    location: appt.location
  }));
  
  // Add advisor availability
  const advisorAvailability = generateAdvisorAvailability(year, month, customerAppointments, currentCustomerName);
  
  // If this is customer view, convert busy slots where the customer is involved into "customer" appointments
  let allAppointments: Appointment[];
  if (!isAdvisorView && currentCustomerName) {
    // In customer view, find appointments where this customer is involved
    const customerRelatedAppointments = advisorAvailability
      .filter(appt => appt.type === 'advisor-busy' && appt.customerName === currentCustomerName)
      .map(appt => ({
        ...appt,
        type: 'customer' as const,
        with: advisorName
      }));
    
    // Remove the advisor-busy entries that are now customer appointments
    const remainingAvailability = advisorAvailability.filter(
      appt => !(appt.type === 'advisor-busy' && appt.customerName === currentCustomerName)
    );
    
    allAppointments = [...calendarAppointments, ...customerRelatedAppointments, ...remainingAvailability];
  } else {
    // Advisor view: show all appointments as-is
    allAppointments = [...calendarAppointments, ...advisorAvailability];
  }
  
  const monthNames = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
  ];
  
  const dayNames = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  // Adjust for Monday start (0 = Monday)
  const startDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
  
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };
  
  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };
  
  const getAppointmentsForDate = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return allAppointments.filter(appt => appt.date === dateStr);
  };
  
  const handleDayClick = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate(dateStr);
  };
  
  const handleBookAppointment = (time: string) => {
    setBookingData({ ...bookingData, time });
    setIsBookingDialogOpen(true);
  };
  
  const confirmBooking = () => {
    // Here you would typically save the appointment
    console.log('Booking appointment:', { ...bookingData, date: selectedDate });
    setIsBookingDialogOpen(false);
    setBookingData({ time: '', title: '', description: '', type: 'Video-Call' });
  };
  
  const renderCalendarDays = () => {
    const days = [];
    
    // Empty cells for days before month starts
    for (let i = 0; i < startDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="aspect-square p-2 border border-gray-100" />
      );
    }
    
    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const appointments = getAppointmentsForDate(day);
      const hasCustomerAppt = appointments.some(a => a.type === 'customer');
      const hasAdvisorBusy = appointments.some(a => a.type === 'advisor-busy');
      const hasAdvisorFree = appointments.some(a => a.type === 'advisor-free');
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isSelected = selectedDate === dateStr;
      const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();
      
      days.push(
        <div
          key={day}
          className={`aspect-square p-2 border cursor-pointer transition-colors ${
            isSelected 
              ? 'bg-[#1A4D4D] text-white border-[#1A4D4D]' 
              : 'border-gray-200 hover:bg-gray-50'
          }`}
          onClick={() => handleDayClick(day)}
        >
          <div className={`text-sm font-medium mb-1 ${isToday && !isSelected ? 'text-[#D4AF37] font-bold' : ''}`}>
            {day}
          </div>
          <div className="space-y-1">
            {hasCustomerAppt && (
              <div className="h-1.5 w-full bg-blue-500 rounded" />
            )}
            {hasAdvisorBusy && (
              <div className="h-1.5 w-full bg-red-400 rounded" />
            )}
            {hasAdvisorFree && (
              <div className="h-1.5 w-full bg-green-400 rounded" />
            )}
          </div>
        </div>
      );
    }
    
    return days;
  };
  
  const selectedDateAppointments = selectedDate ? getAppointmentsForDate(parseInt(selectedDate.split('-')[2])) : [];
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Calendar */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              {monthNames[month]} {year}
            </CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={goToPreviousMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={goToNextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          {/* Legend */}
          <div className="flex flex-wrap gap-4 mt-4 text-xs">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 bg-blue-500 rounded" />
              <span>Ihre Termine</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 bg-green-400 rounded" />
              <span>Berater verfügbar</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 bg-red-400 rounded" />
              <span>Berater besetzt</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Day headers */}
          <div className="grid grid-cols-7 mb-2">
            {dayNames.map(day => (
              <div key={day} className="text-center text-sm font-medium text-gray-600 p-2">
                {day}
              </div>
            ))}
          </div>
          
          {/* Calendar grid */}
          <div className="grid grid-cols-7">
            {renderCalendarDays()}
          </div>
        </CardContent>
      </Card>
      
      {/* Day Details */}
      <Card>
        <CardHeader>
          <CardTitle>
            {selectedDate 
              ? new Date(selectedDate).toLocaleDateString('de-DE', { 
                  day: 'numeric', 
                  month: 'long', 
                  year: 'numeric' 
                })
              : 'Tag auswählen'
            }
          </CardTitle>
        </CardHeader>
        <CardContent>
          {selectedDate ? (
            <div className="space-y-4">
              {selectedDateAppointments.length > 0 ? (
                <>
                  {selectedDateAppointments.map(appt => (
                    <div
                      key={`${appt.date}-${appt.time}-${appt.type}`}
                      className={`p-3 rounded-lg border ${
                        appt.type === 'customer' 
                          ? 'bg-blue-50 border-blue-200 cursor-pointer hover:bg-blue-100' 
                          : appt.type === 'advisor-free'
                          ? 'bg-green-50 border-green-200'
                          : 'bg-red-50 border-red-200 cursor-pointer hover:bg-red-100'
                      } transition-colors`}
                      onClick={() => {
                        if (appt.type === 'customer' || (appt.type === 'advisor-busy' && isAdvisorView)) {
                          setSelectedAppointment(appt);
                          setIsAppointmentDetailOpen(true);
                        }
                      }}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span className="font-medium">{appt.time}</span>
                        </div>
                        <Badge variant="outline">
                          {appt.type === 'customer' ? 'Ihr Termin' : appt.type === 'advisor-free' ? 'Verfügbar' : 'Besetzt'}
                        </Badge>
                      </div>
                      
                      {appt.type === 'customer' ? (
                        <>
                          <p className="text-sm font-medium">{appt.title}</p>
                          <p className="text-xs text-gray-600 mt-1">mit {appt.with}</p>
                          {isAdvisorView && <p className="text-xs text-blue-600 mt-2">Klicken für Details</p>}
                        </>
                      ) : appt.type === 'advisor-free' ? (
                        <>
                          <p className="text-sm text-gray-700 mb-2">Verfügbar</p>
                          <Button 
                            size="sm" 
                            className="w-full bg-[#1A4D4D] hover:bg-[#0F2F2F] text-white"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBookAppointment(appt.time);
                            }}
                          >
                            Termin buchen
                          </Button>
                        </>
                      ) : (
                        // advisor-busy case
                        isAdvisorView ? (
                          // Advisor view: show customer name and title
                          <>
                            <p className="text-sm font-medium">{appt.title}</p>
                            <p className="text-xs text-gray-600 mt-1">
                              <User className="h-3 w-3 inline mr-1" />
                              mit {appt.customerName}
                            </p>
                            <p className="text-xs text-red-600 mt-2">Klicken für Details</p>
                          </>
                        ) : (
                          // Customer view: just show "not available"
                          <p className="text-sm text-gray-600">
                            <User className="h-3 w-3 inline mr-1" />
                            {advisorName} ist nicht verfügbar
                          </p>
                        )
                      )}
                    </div>
                  ))}
                </>
              ) : (
                <p className="text-sm text-gray-500 text-center py-8">
                  Keine Termine an diesem Tag
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-500 text-center py-8">
              Wählen Sie einen Tag im Kalender aus
            </p>
          )}
        </CardContent>
      </Card>
      
      {/* Booking Dialog */}
      <Dialog open={isBookingDialogOpen} onOpenChange={setIsBookingDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Termin vereinbaren</DialogTitle>
            <DialogDescription>
              Termin mit {advisorName} am {selectedDate && new Date(selectedDate).toLocaleDateString('de-DE', { 
                day: 'numeric', 
                month: 'long', 
                year: 'numeric' 
              })} um {bookingData.time} Uhr
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Titel des Termins</Label>
              <input
                id="title"
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
                placeholder="z.B. Quartalsreview"
                value={bookingData.title}
                onChange={(e) => setBookingData({ ...bookingData, title: e.target.value })}
              />
            </div>
            
            <div>
              <Label htmlFor="type">Termin-Art</Label>
              <Select value={bookingData.type} onValueChange={(value) => setBookingData({ ...bookingData, type: value })}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Video-Call">Video-Call</SelectItem>
                  <SelectItem value="Telefon">Telefon</SelectItem>
                  <SelectItem value="Präsenz">Präsenz (Büro)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="description">Beschreibung / Themen</Label>
              <Textarea
                id="description"
                className="mt-1"
                placeholder="Worum soll es in dem Termin gehen?"
                value={bookingData.description}
                onChange={(e) => setBookingData({ ...bookingData, description: e.target.value })}
                rows={3}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBookingDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button 
              className="bg-[#1A4D4D] hover:bg-[#0F2F2F] text-white"
              onClick={confirmBooking}
              disabled={!bookingData.title}
            >
              Termin bestätigen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Appointment Detail Dialog */}
      <Dialog open={isAppointmentDetailOpen} onOpenChange={setIsAppointmentDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Termin-Details</DialogTitle>
            <DialogDescription>
              {selectedAppointment && new Date(selectedAppointment.date).toLocaleDateString('de-DE', { 
                weekday: 'long',
                day: 'numeric', 
                month: 'long', 
                year: 'numeric' 
              })}
            </DialogDescription>
          </DialogHeader>
          
          {selectedAppointment && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-gray-500">Uhrzeit</Label>
                  <p className="text-sm font-medium mt-1 flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[#1A4D4D]" />
                    {selectedAppointment.time} Uhr
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-gray-500">Status</Label>
                  <p className="text-sm font-medium mt-1">
                    <Badge variant={selectedAppointment.type === 'customer' ? 'default' : 'destructive'}>
                      {selectedAppointment.type === 'customer' ? 'Bestätigt' : 'Besetzt'}
                    </Badge>
                  </p>
                </div>
              </div>

              <div>
                <Label className="text-xs text-gray-500">Titel</Label>
                <p className="text-base font-semibold mt-1">{selectedAppointment.title}</p>
              </div>

              {selectedAppointment.type === 'customer' && (
                <>
                  <div>
                    <Label className="text-xs text-gray-500">Teilnehmer</Label>
                    <p className="text-sm mt-1 flex items-center gap-2">
                      <User className="h-4 w-4 text-[#1A4D4D]" />
                      {isAdvisorView ? selectedAppointment.with : advisorName}
                    </p>
                  </div>
                  
                  {selectedAppointment.location && (
                    <div>
                      <Label className="text-xs text-gray-500">Ort</Label>
                      <p className="text-sm mt-1">{selectedAppointment.location}</p>
                    </div>
                  )}
                </>
              )}

              {selectedAppointment.type === 'advisor-busy' && isAdvisorView && (
                <div>
                  <Label className="text-xs text-gray-500">Teilnehmer</Label>
                  <p className="text-sm mt-1 flex items-center gap-2">
                    <User className="h-4 w-4 text-[#1A4D4D]" />
                    <span 
                      className="text-[#1A4D4D] hover:text-[#D4AF37] underline cursor-pointer font-medium transition-colors"
                      onClick={() => {
                        if (onCustomerClick && selectedAppointment.customerName) {
                          onCustomerClick(selectedAppointment.customerName);
                        }
                      }}
                    >
                      {selectedAppointment.customerName}
                    </span>
                  </p>
                </div>
              )}

              <div className="pt-4 border-t">
                <p className="text-xs text-gray-500">
                  {selectedAppointment.type === 'customer' 
                    ? 'Dies ist ein bestätigter Termin in Ihrem Kalender.' 
                    : 'Dieser Zeitslot ist bereits belegt.'}
                </p>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsAppointmentDetailOpen(false)}
              className="w-full sm:w-auto"
            >
              Schließen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}