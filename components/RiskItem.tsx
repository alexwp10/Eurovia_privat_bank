import React, { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { 
  Mail,
  Phone,
  Calendar,
  Edit3,
  Save,
  X,
  BarChart3,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

interface RiskHistoryEntry {
  date: string;
  severity: 'high' | 'medium' | 'low';
  severityValue: number;
  comment?: string;
  changedBy?: string;
}

interface RiskItemData {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAvatar?: string;
  riskType: string;
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  value?: string;
  actionRequired: string;
  dueDate?: string;
  history?: RiskHistoryEntry[];
}

interface RiskItemProps {
  risk: RiskItemData;
  Icon: any;
  getSeverityColor: (severity: string) => string;
  getRiskTypeLabel: (riskType: string) => string;
  getInitials: (name: string) => string;
  onCustomerSelect: (customerId: string) => void;
  advisorId: string;
}

export function RiskItem({ 
  risk, 
  Icon, 
  getSeverityColor, 
  getRiskTypeLabel, 
  getInitials, 
  onCustomerSelect,
  advisorId
}: RiskItemProps) {
  const [isAdjustDialogOpen, setIsAdjustDialogOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [newSeverity, setNewSeverity] = useState<'high' | 'medium' | 'low'>(risk.severity);
  const [adjustmentComment, setAdjustmentComment] = useState('');
  
  // Local state for current severity and history
  const [currentSeverity, setCurrentSeverity] = useState<'high' | 'medium' | 'low'>(risk.severity);
  const [riskHistory, setRiskHistory] = useState<RiskHistoryEntry[]>(risk.history || []);

  const handleSaveAdjustment = () => {
    const severityToValue = { high: 3, medium: 2, low: 1 };
    
    // Create new history entry
    const newHistoryEntry: RiskHistoryEntry = {
      date: new Date().toISOString().split('T')[0],
      severity: newSeverity,
      severityValue: severityToValue[newSeverity],
      comment: adjustmentComment,
      changedBy: 'Sie' // "You" in German
    };
    
    // Update history and current severity
    setRiskHistory([...riskHistory, newHistoryEntry]);
    setCurrentSeverity(newSeverity);
    
    // Log for debugging (in real app, this would call API)
    console.log('Risk adjustment saved:', {
      riskId: risk.id,
      oldSeverity: currentSeverity,
      newSeverity,
      comment: adjustmentComment,
      adjustedBy: advisorId,
      adjustedAt: new Date().toISOString()
    });
    
    // Reset form and close dialog
    setIsAdjustDialogOpen(false);
    setAdjustmentComment('');
    setNewSeverity(newSeverity); // Keep the new severity as default
  };

  // Prepare chart data from history
  const chartData = riskHistory.map(entry => ({
    date: new Date(entry.date).toLocaleDateString('de-DE', { month: 'short', year: '2-digit' }),
    'Risiko': entry.severityValue,
    severity: entry.severity
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const severityLabel = data.severity === 'high' ? 'Hoch' : data.severity === 'medium' ? 'Mittel' : 'Niedrig';
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium">{data.date}</p>
          <p className={`text-sm ${data.severity === 'high' ? 'text-red-600' : data.severity === 'medium' ? 'text-orange-600' : 'text-yellow-600'}`}>
            Risiko: {severityLabel}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <>
      <Card className="hover:shadow-lg transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-start gap-4 flex-1">
              {/* Risk Icon */}
              <div className={`p-3 rounded-lg ${getSeverityColor(risk.severity)}`}>
                <Icon className="h-6 w-6" />
              </div>

              {/* Risk Details */}
              <div className="flex-1">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-lg text-gray-900">{risk.title}</h3>
                      <Badge className={getSeverityColor(currentSeverity)}>
                        {currentSeverity === 'high' ? 'Hoch' : currentSeverity === 'medium' ? 'Mittel' : 'Niedrig'}
                      </Badge>
                      <Badge variant="outline">
                        {getRiskTypeLabel(risk.riskType)}
                      </Badge>
                    </div>
                    <p className="text-gray-600">{risk.description}</p>
                    {risk.value && (
                      <p className="text-sm font-medium text-gray-900 mt-1">{risk.value}</p>
                    )}
                  </div>
                </div>

                {/* Customer Info */}
                <div className="flex items-center gap-3 mt-4 p-3 bg-gray-50 rounded-lg">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={risk.customerAvatar} />
                    <AvatarFallback className="text-xs">{getInitials(risk.customerName)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium text-sm text-gray-900">{risk.customerName}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-600 mt-1">
                      <span className="flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {risk.customerEmail}
                      </span>
                      <span className="flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {risk.customerPhone}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Risk History Chart */}
                {riskHistory && riskHistory.length > 0 && (
                  <div className="mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowHistory(!showHistory)}
                      className="mb-3"
                    >
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Risikoentwicklung anzeigen
                      {showHistory ? <ChevronUp className="h-4 w-4 ml-2" /> : <ChevronDown className="h-4 w-4 ml-2" />}
                    </Button>

                    {showHistory && (
                      <div className="bg-white border border-gray-200 rounded-lg p-4">
                        <h4 className="font-medium text-sm text-gray-900 mb-3">Risiko-Historie (6 Monate)</h4>
                        <ResponsiveContainer width="100%" height={200}>
                          <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis 
                              dataKey="date" 
                              tick={{ fontSize: 12 }}
                              stroke="#6b7280"
                            />
                            <YAxis 
                              domain={[0, 3.5]}
                              ticks={[1, 2, 3]}
                              tick={{ fontSize: 12 }}
                              stroke="#6b7280"
                              tickFormatter={(value) => {
                                if (value === 3) return 'Hoch';
                                if (value === 2) return 'Mittel';
                                if (value === 1) return 'Niedrig';
                                return '';
                              }}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Line 
                              type="monotone" 
                              dataKey="Risiko" 
                              stroke="#DC2626" 
                              strokeWidth={2}
                              dot={{ fill: '#DC2626', r: 4 }}
                              activeDot={{ r: 6 }}
                            />
                          </LineChart>
                        </ResponsiveContainer>

                        {/* History comments */}
                        <div className="mt-4 space-y-2">
                          {riskHistory.filter(h => h.comment).map((entry, idx) => (
                            <div key={idx} className="text-xs bg-gray-50 p-2 rounded">
                              <p className="text-gray-600">
                                <span className="font-medium">{new Date(entry.date).toLocaleDateString('de-DE')}</span>
                                {entry.changedBy && <span className="ml-2">({entry.changedBy})</span>}
                              </p>
                              <p className="text-gray-800 mt-1">{entry.comment}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Required */}
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm font-medium text-blue-900 mb-1">Erforderliche Maßnahme:</p>
                  <p className="text-sm text-blue-800">{risk.actionRequired}</p>
                  {risk.dueDate && (
                    <p className="text-xs text-blue-700 mt-2 flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Fällig bis: {new Date(risk.dueDate).toLocaleDateString('de-DE')}
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2 mt-4">
                  <Button 
                    size="sm" 
                    className="bg-[#1A4D4D] hover:bg-[#0F2F2F]"
                    onClick={() => onCustomerSelect(risk.customerId)}
                  >
                    Kunde öffnen
                  </Button>
                  <Button variant="outline" size="sm">
                    <Mail className="h-4 w-4 mr-2" />
                    E-Mail senden
                  </Button>
                  <Button variant="outline" size="sm">
                    <Phone className="h-4 w-4 mr-2" />
                    Anrufen
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setIsAdjustDialogOpen(true)}
                    className="border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-white"
                  >
                    <Edit3 className="h-4 w-4 mr-2" />
                    Risiko anpassen
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Risk Adjustment Dialog */}
      <Dialog open={isAdjustDialogOpen} onOpenChange={setIsAdjustDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Risiko manuell anpassen</DialogTitle>
            <DialogDescription>
              Passen Sie die Risikobewertung für "{risk.title}" an und geben Sie einen Grund an.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Current Risk Info */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Aktuelles Risiko:</span>
                <Badge className={getSeverityColor(currentSeverity)}>
                  {currentSeverity === 'high' ? 'Hoch' : currentSeverity === 'medium' ? 'Mittel' : 'Niedrig'}
                </Badge>
              </div>
              <p className="text-sm text-gray-700">{risk.customerName}</p>
            </div>

            {/* New Severity Selection */}
            <div className="space-y-2">
              <Label htmlFor="severity">Neues Risikolevel</Label>
              <Select value={newSeverity} onValueChange={(value: 'high' | 'medium' | 'low') => setNewSeverity(value)}>
                <SelectTrigger id="severity">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">
                    <span className="flex items-center gap-2">
                      <span className="h-2 w-2 bg-red-600 rounded-full"></span>
                      Hoch - Sofortige Maßnahmen erforderlich
                    </span>
                  </SelectItem>
                  <SelectItem value="medium">
                    <span className="flex items-center gap-2">
                      <span className="h-2 w-2 bg-orange-600 rounded-full"></span>
                      Mittel - Zeitnahes Handeln empfohlen
                    </span>
                  </SelectItem>
                  <SelectItem value="low">
                    <span className="flex items-center gap-2">
                      <span className="h-2 w-2 bg-yellow-600 rounded-full"></span>
                      Niedrig - Beobachten und planen
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Comment */}
            <div className="space-y-2">
              <Label htmlFor="comment">
                Begründung für die Anpassung <span className="text-red-600">*</span>
              </Label>
              <Textarea
                id="comment"
                placeholder="Geben Sie hier den Grund für die Risikoanpassung ein..."
                value={adjustmentComment}
                onChange={(e) => setAdjustmentComment(e.target.value)}
                rows={4}
                className="resize-none"
              />
              <p className="text-xs text-gray-500">
                Dieser Kommentar wird in der Risiko-Historie gespeichert.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setIsAdjustDialogOpen(false);
                setAdjustmentComment('');
                setNewSeverity(currentSeverity);
              }}
            >
              <X className="h-4 w-4 mr-2" />
              Abbrechen
            </Button>
            <Button 
              onClick={handleSaveAdjustment}
              disabled={!adjustmentComment.trim() || newSeverity === currentSeverity}
              className="bg-[#1A4D4D] hover:bg-[#0F2F2F]"
            >
              <Save className="h-4 w-4 mr-2" />
              Speichern
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}