import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Textarea } from '../ui/textarea';
import { 
  Crown, 
  Shield, 
  Star, 
  Calendar, 
  TrendingUp, 
  Users, 
  Check, 
  X,
  AlertTriangle,
  FileText,
  CreditCard,
  Award,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import { useLanguage } from '../../contexts/LanguageContext';

interface MembershipDashboardProps {
  customerId: string;
  customerName: string;
  membershipTier: string;
  joinDate: string;
  viewMode: 'customer' | 'advisor';
}

export function MembershipDashboard({
  customerId,
  customerName,
  membershipTier,
  joinDate,
  viewMode
}: MembershipDashboardProps) {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showReactivateDialog, setShowReactivateDialog] = useState(false);
  const [showTierChangeDialog, setShowTierChangeDialog] = useState(false);
  const [selectedNewTier, setSelectedNewTier] = useState<string>('');
  const [cancelReason, setCancelReason] = useState('');
  const [reactivateReason, setReactivateReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const { t } = useLanguage();

  // Check if already cancelled
  const cancelStorageKey = `membership_cancelled_${customerId}`;
  const [isCancelled, setIsCancelled] = useState(() => {
    const stored = localStorage.getItem(cancelStorageKey);
    return stored ? JSON.parse(stored).cancelled : false;
  });

  // Listen for membership changes (e.g., reactivation approved)
  useEffect(() => {
    const handleMembershipChange = () => {
      const stored = localStorage.getItem(cancelStorageKey);
      const cancelled = stored ? JSON.parse(stored).cancelled : false;
      setIsCancelled(cancelled);
    };

    window.addEventListener('membershipHistoryChanged', handleMembershipChange);
    return () => {
      window.removeEventListener('membershipHistoryChanged', handleMembershipChange);
    };
  }, [cancelStorageKey]);

  const getTierIcon = () => {
    switch (membershipTier.toLowerCase()) {
      case 'elite': return Crown;
      case 'emerald': return Shield;
      case 'gold': return Star;
      default: return Award;
    }
  };

  const getTierColor = () => {
    switch (membershipTier.toLowerCase()) {
      case 'elite': return '#1F2937';
      case 'emerald': return '#047857';
      case 'gold': return '#D4AF37';
      default: return '#6B7280';
    }
  };

  const getTierBenefits = () => {
    switch (membershipTier.toLowerCase()) {
      case 'elite':
        return [
          'Family-Office-Services & Co-Investments',
          'Philanthropie-Advisory & Stiftungsstrukturen',
          'Internationale Vernetzung & Club-Deals',
          'Private Banking & maßgeschneidertes Vermögensmanagement',
          'Alternative Investments & Private Markets (zugangsbeschränkt)',
          'Globales Netzwerk, dedizierter Relationship Manager',
          'Senior-Advisory-Team & Investment-Komitee-Zugang',
          'Spezialisierte Kredit- & Strukturierungslösungen',
          'Erweiterte Servicezeiten'
        ];
      case 'emerald':
        return [
          'Senior-Advisory-Team & Investment-Komitee-Zugang',
          'Private Markets & Alternative Anlagen',
          'Spezialisierte Kredit- & Strukturierungslösungen',
          'Private Banking & maßgeschneidertes Vermögensmanagement',
          'Globales Netzwerk, dedizierter Relationship Manager',
          'Maßgeschneiderte Portfolio-Lösungen',
          'Bevorzugter Zugang zu Research & Events'
        ];
      case 'gold':
        return [
          'Priorisierte Betreuung & exklusives Kartenprogramm',
          'Maßgeschneiderte Portfolio-Lösungen',
          'Bevorzugter Zugang zu Research & Events',
          'Private Banking & Vermögensmanagement',
          'Dedizierter Relationship Manager',
          'Zugang zu ausgewählten Research-Berichten'
        ];
      default:
        return ['Basic Banking Services'];
    }
  };

  const getMinimumInvestment = () => {
    switch (membershipTier.toLowerCase()) {
      case 'elite': return 'ab €25 Mio.';
      case 'emerald': return 'ab €5 Mio.';
      case 'gold': return 'ab €1 Mio.';
      default: return 'N/A';
    }
  };

  const handleCancelMembership = async () => {
    if (!cancelReason.trim()) {
      toast.error(viewMode === 'customer' ? 'Bitte geben Sie einen Kündigungsgrund an' : 'Please provide a cancellation reason');
      return;
    }

    setIsProcessing(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Save cancellation
      const cancellationData = {
        cancelled: true,
        cancelledAt: new Date().toISOString(),
        cancelledBy: viewMode,
        reason: cancelReason,
        customerName,
        customerId,
        membershipTier
      };

      localStorage.setItem(cancelStorageKey, JSON.stringify(cancellationData));

      // Add to customer history (no notifications)
      const customerHistory = JSON.parse(localStorage.getItem(`history_${customerId}`) || '[]');
      customerHistory.unshift({
        id: `cancel_${Date.now()}`,
        type: 'membership_cancellation',
        action: `Kündigung eingereicht (von ${viewMode === 'customer' ? 'Kunde' : 'Berater'})`,
        description: `${viewMode === 'customer' ? customerName : 'Berater'} hat die Kündigung der ${membershipTier.toUpperCase()}-Mitgliedschaft eingereicht.\n\nBegründung: ${cancelReason}`,
        timestamp: new Date().toISOString(),
        performedBy: viewMode
      });
      localStorage.setItem(`history_${customerId}`, JSON.stringify(customerHistory));
      
      // Trigger event for history dashboard to update
      window.dispatchEvent(new Event('membershipHistoryChanged'));

      setIsCancelled(true);
      setShowCancelDialog(false);
      setCancelReason('');
      
      toast.success(
        viewMode === 'customer' 
          ? 'Kündigungsantrag wurde eingereicht. Sie erhalten eine Bestätigung per E-Mail.' 
          : 'Cancellation request has been submitted. The customer will be notified.'
      );

    } catch (error) {
      toast.error('Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReactivateMembership = async () => {
    if (!reactivateReason.trim()) {
      toast.error(viewMode === 'customer' ? 'Bitte geben Sie einen Grund für die Reaktivierung an' : 'Please provide a reason for reactivation');
      return;
    }

    setIsProcessing(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Both customer AND advisor can only request reactivation (not do it directly)
      const oppositeParty = viewMode === 'customer' ? 'advisor' : 'customer';
      const requestorName = viewMode === 'customer' ? customerName : 'Berater';

      // Store reactivation request
      const requestKey = `membership_reactivation_request_${customerId}`;
      const requestData = {
        requestedBy: viewMode,
        requestedAt: new Date().toISOString(),
        reason: reactivateReason,
        customerId,
        customerName,
        membershipTier,
        status: 'pending'
      };
      localStorage.setItem(requestKey, JSON.stringify(requestData));

      // Add to customer history
      const customerHistory = JSON.parse(localStorage.getItem(`history_${customerId}`) || '[]');
      customerHistory.unshift({
        id: `reactivate_request_${Date.now()}`,
        type: 'membership_reactivation_request',
        action: `Reaktivierungsantrag eingereicht (von ${viewMode === 'customer' ? 'Kunde' : 'Berater'})`,
        description: `${requestorName} hat die Reaktivierung der ${membershipTier.toUpperCase()}-Mitgliedschaft beantragt.\n\nBegründung: ${reactivateReason}`,
        timestamp: new Date().toISOString(),
        performedBy: viewMode
      });
      localStorage.setItem(`history_${customerId}`, JSON.stringify(customerHistory));

      setShowReactivateDialog(false);
      setReactivateReason('');
      
      toast.success(
        viewMode === 'customer' 
          ? 'Reaktivierungsantrag wurde an den Berater gesendet. Sie erhalten eine Benachrichtigung, sobald dieser bearbeitet wurde.'
          : 'Reactivation request has been sent to the customer. You will be notified once it has been processed.'
      );

    } catch (error) {
      toast.error('Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTierChange = async () => {
    if (!selectedNewTier) {
      toast.error('Bitte wählen Sie ein Tier aus');
      return;
    }

    if (selectedNewTier.toUpperCase() === membershipTier.toUpperCase()) {
      toast.error('Dies ist bereits Ihr aktuelles Tier');
      return;
    }

    setIsProcessing(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Update customer tier in localStorage
      const customers = JSON.parse(localStorage.getItem('mockCustomers') || '[]');
      const updatedCustomers = customers.map((c: any) => {
        if (c.id === customerId) {
          return { ...c, tier: selectedNewTier.toUpperCase() };
        }
        return c;
      });
      localStorage.setItem('mockCustomers', JSON.stringify(updatedCustomers));

      // Add to customer history
      const customerHistory = JSON.parse(localStorage.getItem(`history_${customerId}`) || '[]');
      customerHistory.unshift({
        id: `tier_change_${Date.now()}`,
        type: 'membership_tier_change',
        action: `Tier geändert: ${membershipTier.toUpperCase()} → ${selectedNewTier.toUpperCase()}`,
        description: `Die Mitgliedschaft wurde von ${membershipTier.toUpperCase()} zu ${selectedNewTier.toUpperCase()} ${getTierChangeDirection(membershipTier, selectedNewTier)}.`,
        timestamp: new Date().toISOString(),
        performedBy: viewMode
      });
      localStorage.setItem(`history_${customerId}`, JSON.stringify(customerHistory));

      // Close dialog and reset state BEFORE dispatching events
      setShowTierChangeDialog(false);
      setSelectedNewTier('');
      setIsProcessing(false);

      // Show success message
      toast.success(
        `Tier erfolgreich ${getTierChangeDirection(membershipTier, selectedNewTier)}: ${membershipTier.toUpperCase()} → ${selectedNewTier.toUpperCase()}`,
        { duration: 3000 }
      );

      // Dispatch event to update UI - wrapped in try/catch
      try {
        window.dispatchEvent(new CustomEvent('customerTierChanged', {
          detail: { customerId, newTier: selectedNewTier.toUpperCase() }
        }));
      } catch (eventError) {
        console.error('Event dispatch error:', eventError);
      }

      // Reload page after delay - wrapped in try/catch
      setTimeout(() => {
        try {
          window.location.reload();
        } catch (reloadError) {
          console.error('Reload error:', reloadError);
          // Fallback: just update the URL to force a re-render
          window.location.href = window.location.href;
        }
      }, 2000);

    } catch (error) {
      console.error('Tier change error:', error);
      toast.error('Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.');
      setIsProcessing(false);
    }
  };

  const getTierChangeDirection = (oldTier: string, newTier: string) => {
    const tierOrder = ['GOLD', 'EMERALD', 'ELITE'];
    const oldIndex = tierOrder.indexOf(oldTier.toUpperCase());
    const newIndex = tierOrder.indexOf(newTier.toUpperCase());
    
    if (newIndex > oldIndex) return 'aufgewertet';
    if (newIndex < oldIndex) return 'herabgestuft';
    return 'geändert';
  };

  const getAvailableTiers = () => {
    return [
      { value: 'GOLD', label: 'GOLD', minInvest: 'ab €1 Mio.' },
      { value: 'EMERALD', label: 'EMERALD', minInvest: 'ab €5 Mio.' },
      { value: 'ELITE', label: 'ELITE', minInvest: 'ab €25 Mio.' }
    ];
  };

  const availableTiers = [
    { value: 'GOLD', label: 'GOLD', minInvest: 'ab €1 Mio.' },
    { value: 'EMERALD', label: 'EMERALD', minInvest: 'ab €5 Mio.' },
    { value: 'ELITE', label: 'ELITE', minInvest: 'ab €25 Mio.' }
  ];

  const TierIcon = getTierIcon();
  const tierColor = getTierColor();
  const benefits = getTierBenefits();

  // Calculate membership duration
  const memberSince = new Date(joinDate);
  const now = new Date();
  const years = now.getFullYear() - memberSince.getFullYear();
  const months = now.getMonth() - memberSince.getMonth() + (years * 12);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          {viewMode === 'customer' ? 'Meine Mitgliedschaft' : 'Membership Details'}
        </h1>
        <p className="text-gray-600 mt-1">
          {viewMode === 'customer' 
            ? 'Verwalten Sie Ihre EUROVIA PRIVATE BANK Mitgliedschaft' 
            : `Membership information for ${customerName}`}
        </p>
      </div>

      {isCancelled && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-red-900">
                  {viewMode === 'customer' ? 'Kündigungsantrag eingereicht' : 'Cancellation Requested'}
                </h3>
                <p className="text-sm text-red-700 mt-1">
                  {viewMode === 'customer'
                    ? 'Ihre Kündigung wurde eingereicht und wird bearbeitet. Sie erhalten in Kürze eine Bestätigung.'
                    : 'A cancellation request has been submitted for this membership and is being processed.'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Membership Status Card */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Current Tier</CardTitle>
            <CardDescription>Your membership status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center py-6">
              <div 
                className="w-24 h-24 rounded-full mx-auto flex items-center justify-center mb-4"
                style={{ backgroundColor: tierColor }}
              >
                <TierIcon className="h-12 w-12 text-white" />
              </div>
              <Badge 
                className="text-base px-4 py-2"
                style={{ backgroundColor: tierColor, color: 'white' }}
              >
                {membershipTier.toUpperCase()}
              </Badge>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="text-gray-600">Member Since</p>
                  <p className="font-medium">{new Date(joinDate).toLocaleDateString('de-DE', { 
                    day: '2-digit', 
                    month: 'long', 
                    year: 'numeric' 
                  })}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <TrendingUp className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="text-gray-600">Membership Duration</p>
                  <p className="font-medium">
                    {years > 0 ? `${years} Jahr${years > 1 ? 'e' : ''}` : ''} 
                    {months % 12 > 0 ? ` ${months % 12} Monat${months % 12 > 1 ? 'e' : ''}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <Award className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="text-gray-600">Status</p>
                  <p className={`font-medium ${isCancelled ? 'text-red-600' : 'text-green-600'}`}>
                    {isCancelled ? 'Inaktiv' : 'Aktiv'}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Benefits Card */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Membership Benefits</CardTitle>
            <CardDescription>
              Your exclusive {membershipTier.toUpperCase()} tier benefits
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700">{benefit}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Contract Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-sm text-gray-600">Mindestanlage</span>
              <span className="text-sm font-medium">{getMinimumInvestment()}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-sm text-gray-600">Contract Type</span>
              <span className="text-sm font-medium">Premium Banking</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-sm text-gray-600">Billing Cycle</span>
              <span className="text-sm font-medium">Annual</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-gray-600">Auto-Renewal</span>
              <span className="text-sm font-medium">
                {isCancelled ? 'Disabled' : 'Enabled'}
              </span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-gray-600">Next Billing Date</span>
              <span className="text-sm font-medium">
                {isCancelled ? 'N/A' : new Date(new Date(joinDate).setFullYear(new Date().getFullYear() + 1)).toLocaleDateString('de-DE')}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Support & Services
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-sm text-gray-600">Support Level</span>
              <span className="text-sm font-medium">
                Business Hours + Emergency Contact
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-sm text-gray-600">Relationship Manager</span>
              <span className="text-sm font-medium">Assigned</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-sm text-gray-600">Branch Access</span>
              <span className="text-sm font-medium">Global</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-gray-600">Consultation</span>
              <span className="text-sm font-medium">Unlimited</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cancellation Section */}
      {!isCancelled && (
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="text-red-600">
              {viewMode === 'customer' ? 'Mitgliedschaft kündigen' : 'Cancel Membership'}
            </CardTitle>
            <CardDescription>
              {viewMode === 'customer'
                ? 'Wenn Sie Ihre Mitgliedschaft bei EUROVIA PRIVATE BANK kündigen möchten, können Sie dies hier tun.'
                : 'Terminate the membership contract for this customer.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-red-800">
                <strong>Wichtige Hinweise:</strong>
              </p>
              <ul className="mt-2 space-y-1 text-sm text-red-800 list-disc list-inside">
                <li>Die Kündigung wird zum Ende der Laufzeit wirksam</li>
                <li>Alle laufenden Services werden beendet</li>
                <li>Zugriff auf Premium-Features wird eingeschränkt</li>
                <li>Eine Bestätigung wird per E-Mail zugesandt</li>
              </ul>
            </div>

            <Button
              variant="destructive"
              onClick={() => setShowCancelDialog(true)}
              className="w-full md:w-auto"
            >
              <X className="h-4 w-4 mr-2" />
              {viewMode === 'customer' ? 'Mitgliedschaft kündigen' : 'Cancel Membership'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Reactivation Section */}
      {isCancelled && (
        <Card className="border-green-200">
          <CardHeader>
            <CardTitle className="text-green-600">
              {viewMode === 'customer' ? 'Mitgliedschaft reaktivieren' : 'Reactivate Membership'}
            </CardTitle>
            <CardDescription>
              {viewMode === 'customer'
                ? 'Wenn Sie Ihre Mitgliedschaft bei EUROVIA PRIVATE BANK reaktivieren möchten, können Sie dies hier tun.'
                : 'Reactivate the membership contract for this customer.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-green-800">
                <strong>Wichtige Hinweise:</strong>
              </p>
              <ul className="mt-2 space-y-1 text-sm text-green-800 list-disc list-inside">
                <li>Die Reaktivierung wird zum Ende der Laufzeit wirksam</li>
                <li>Alle laufenden Services werden wiederhergestellt</li>
                <li>Zugriff auf Premium-Features wird wiederhergestellt</li>
                <li>Eine Bestätigung wird per E-Mail zugesandt</li>
              </ul>
            </div>

            <Button
              variant="default"
              onClick={() => setShowReactivateDialog(true)}
              className="w-full md:w-auto bg-green-600 hover:bg-green-700 text-white"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              {viewMode === 'customer' ? 'Mitgliedschaft reaktivieren' : 'Reactivate Membership'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Tier Change Section */}
      {viewMode === 'advisor' && (
        <Card className="border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-600">
              {viewMode === 'customer' ? 'Tier ändern' : 'Change Membership Tier'}
            </CardTitle>
            <CardDescription>
              {viewMode === 'customer'
                ? 'Wenn Sie das Tier Ihrer Mitgliedschaft bei EUROVIA PRIVATE BANK ändern möchten, können Sie dies hier tun.'
                : 'Change the membership tier for this customer.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-blue-800">
                <strong>Wichtige Hinweise:</strong>
              </p>
              <ul className="mt-2 space-y-1 text-sm text-blue-800 list-disc list-inside">
                <li>Die Änderung wird sofort wirksam</li>
                <li>Die neuen Vorteile werden sofort verfügbar sein</li>
                <li>Eine Bestätigung wird per E-Mail zugesandt</li>
              </ul>
            </div>

            <Button
              variant="default"
              onClick={() => setShowTierChangeDialog(true)}
              className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white"
            >
              <CreditCard className="h-4 w-4 mr-2" />
              {viewMode === 'customer' ? 'Tier ändern' : 'Change Membership Tier'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Cancellation Dialog */}
      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-6 w-6" />
              {viewMode === 'customer' ? 'Mitgliedschaft kündigen?' : 'Cancel Membership?'}
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-3 pt-2">
                <p className="text-base font-medium text-gray-900">
                  {viewMode === 'customer'
                    ? `Sie sind dabei, Ihre ${membershipTier.toUpperCase()}-Mitgliedschaft zu kündigen.`
                    : `You are about to cancel the ${membershipTier.toUpperCase()} membership for ${customerName}.`}
                </p>
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-800">
                    <strong>Dies hat folgende Auswirkungen:</strong>
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-red-800 list-disc list-inside">
                    <li>Verlust aller Premium-Vorteile</li>
                    <li>Beendigung des Beratervertrags</li>
                    <li>Einschränkung auf Standard-Services</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-900">
                    {viewMode === 'customer' ? 'Kündigungsgrund (Pflichtfeld)' : 'Cancellation Reason (Required)'}
                  </label>
                  <Textarea
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder={viewMode === 'customer' 
                      ? 'Bitte teilen Sie uns mit, warum Sie kündigen möchten...'
                      : 'Please provide a reason for the cancellation...'}
                    rows={4}
                    className="resize-none"
                  />
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowCancelDialog(false);
                setCancelReason('');
              }}
              disabled={isProcessing}
            >
              Abbrechen
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancelMembership}
              disabled={isProcessing || !cancelReason.trim()}
            >
              {isProcessing ? 'Wird bearbeitet...' : 'Kündigung bestätigen'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reactivation Dialog */}
      <Dialog open={showReactivateDialog} onOpenChange={setShowReactivateDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-green-600">
              <RefreshCw className="h-6 w-6" />
              {viewMode === 'customer' ? 'Mitgliedschaft reaktivieren?' : 'Reactivate Membership?'}
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-3 pt-2">
                <p className="text-base font-medium text-gray-900">
                  {viewMode === 'customer'
                    ? `Sie sind dabei, Ihre ${membershipTier.toUpperCase()}-Mitgliedschaft zu reaktivieren.`
                    : `You are about to reactivate the ${membershipTier.toUpperCase()} membership for ${customerName}.`}
                </p>
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-sm text-green-800">
                    <strong>Dies hat folgende Auswirkungen:</strong>
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-green-800 list-disc list-inside">
                    <li>Wiederherstellung aller Premium-Vorteile</li>
                    <li>Fortsetzung des Beratervertrags</li>
                    <li>Wiederherstellung auf Premium-Services</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-900">
                    {viewMode === 'customer' ? 'Reaktivierungsgrund (Pflichtfeld)' : 'Reactivation Reason (Required)'}
                  </label>
                  <Textarea
                    value={reactivateReason}
                    onChange={(e) => setReactivateReason(e.target.value)}
                    placeholder={viewMode === 'customer' 
                      ? 'Bitte teilen Sie uns mit, warum Sie reaktivieren möchten...'
                      : 'Please provide a reason for the reactivation...'}
                    rows={4}
                    className="resize-none"
                  />
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowReactivateDialog(false);
                setReactivateReason('');
              }}
              disabled={isProcessing}
            >
              Abbrechen
            </Button>
            <Button
              variant="default"
              onClick={handleReactivateMembership}
              disabled={isProcessing || !reactivateReason.trim()}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {isProcessing ? 'Wird bearbeitet...' : 'Reaktivierung bestätigen'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Tier Change Dialog */}
      <Dialog open={showTierChangeDialog} onOpenChange={setShowTierChangeDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-blue-600">
              <CreditCard className="h-6 w-6" />
              {viewMode === 'customer' ? 'Tier ändern?' : 'Change Membership Tier?'}
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-3 pt-2">
                <p className="text-base font-medium text-gray-900">
                  {viewMode === 'customer'
                    ? `Sie sind dabei, das Tier Ihrer ${membershipTier.toUpperCase()}-Mitgliedschaft zu ändern.`
                    : `You are about to change the ${membershipTier.toUpperCase()} membership tier for ${customerName}.`}
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-800">
                    <strong>Dies hat folgende Auswirkungen:</strong>
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-blue-800 list-disc list-inside">
                    <li>Änderung der Premium-Vorteile</li>
                    <li>Anpassung des Beratervertrags</li>
                    <li>Anpassung auf Premium-Services</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-900">
                    {viewMode === 'customer' ? 'Neues Tier (Pflichtfeld)' : 'New Membership Tier (Required)'}
                  </label>
                  <select
                    value={selectedNewTier}
                    onChange={(e) => setSelectedNewTier(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Bitte wählen Sie ein Tier aus</option>
                    {availableTiers.map(tier => (
                      <option key={tier.value} value={tier.value}>
                        {tier.label} ({tier.minInvest})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowTierChangeDialog(false);
                setSelectedNewTier('');
              }}
              disabled={isProcessing}
            >
              Abbrechen
            </Button>
            <Button
              variant="default"
              onClick={handleTierChange}
              disabled={true}
              className="bg-gray-400 cursor-not-allowed text-white"
            >
              Tier ändern (deaktiviert)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}