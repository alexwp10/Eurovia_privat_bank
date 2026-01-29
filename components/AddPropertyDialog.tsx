import React, { useState } from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Upload, X, Plus, AlertTriangle, Wrench, FileText, Camera } from 'lucide-react';

interface Defect {
  id: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  status: 'open' | 'in-progress' | 'resolved';
  reportedDate: string;
  estimatedCost?: number;
}

interface Maintenance {
  id: string;
  description: string;
  scheduledDate: string;
  status: 'pending' | 'scheduled' | 'completed';
  cost?: number;
  provider?: string;
}

interface LeaseContract {
  tenant: string;
  tenantEmail: string;
  tenantPhone: string;
  startDate: string;
  endDate?: string;
  duration: number;
  monthlyRent: number;
  deposit: number;
  contractType: 'unlimited' | 'limited';
  noticeMonths: number;
  contractDocument?: {
    name: string;
    url: string;
    uploadDate: string;
  };
}

interface PropertyManagement {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  propertiesManaged: number;
  services: string[];
  monthlyFee: number;
  address: string;
}

interface AddPropertyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (property: any) => void;
  propertyManagements: PropertyManagement[];
}

export function AddPropertyDialog({ open, onOpenChange, onAdd, propertyManagements }: AddPropertyDialogProps) {
  const [newProperty, setNewProperty] = useState({
    address: '',
    city: '',
    postalCode: '',
    value: '',
    type: 'Eigentumswohnung',
    usage: 'private' as 'private' | 'rented',
    financingType: 'mortgage' as 'mortgage' | 'cash',
    mortgage: '',
    interestRate: '2.5',
    loanTerm: '30',
    propertyManagement: '',
    rentalIncome: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    images: [] as string[],
    defects: [] as Defect[],
    maintenances: [] as Maintenance[],
    leaseContract: null as LeaseContract | null
  });

  // Temporary states for adding defects and maintenances
  const [newDefect, setNewDefect] = useState({
    description: '',
    severity: 'low' as 'low' | 'medium' | 'high',
    estimatedCost: ''
  });

  const [newMaintenance, setNewMaintenance] = useState({
    description: '',
    scheduledDate: new Date().toISOString().split('T')[0],
    status: 'pending' as 'pending' | 'scheduled' | 'completed',
    cost: '',
    provider: ''
  });

  const [imageUrlInput, setImageUrlInput] = useState('');

  const handleContractUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setNewProperty({
          ...newProperty,
          leaseContract: {
            ...newProperty.leaseContract!,
            contractDocument: {
              name: file.name,
              url: dataUrl,
              uploadDate: new Date().toISOString()
            }
          }
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const removeContractDocument = () => {
    if (newProperty.leaseContract) {
      const { contractDocument, ...rest } = newProperty.leaseContract;
      setNewProperty({
        ...newProperty,
        leaseContract: rest as LeaseContract
      });
    }
  };

  const calculateMonthlyPayment = (principal: number, annualRate: number, years: number) => {
    if (principal === 0 || annualRate === 0 || years === 0) return 0;
    const monthlyRate = annualRate / 100 / 12;
    const numberOfPayments = years * 12;
    const monthlyPayment = 
      (principal * monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / 
      (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
    return Math.round(monthlyPayment * 100) / 100;
  };

  const addDefect = () => {
    if (!newDefect.description) return;
    const defect: Defect = {
      id: `defect-${Date.now()}`,
      description: newDefect.description,
      severity: newDefect.severity,
      status: 'open',
      reportedDate: new Date().toISOString().split('T')[0],
      estimatedCost: newDefect.estimatedCost ? parseFloat(newDefect.estimatedCost) : undefined
    };
    setNewProperty({...newProperty, defects: [...newProperty.defects, defect]});
    setNewDefect({ description: '', severity: 'low', estimatedCost: '' });
  };

  const addMaintenance = () => {
    if (!newMaintenance.description) return;
    const maintenance: Maintenance = {
      id: `maintenance-${Date.now()}`,
      description: newMaintenance.description,
      scheduledDate: newMaintenance.scheduledDate,
      status: newMaintenance.status,
      cost: newMaintenance.cost ? parseFloat(newMaintenance.cost) : undefined,
      provider: newMaintenance.provider || undefined
    };
    setNewProperty({...newProperty, maintenances: [...newProperty.maintenances, maintenance]});
    setNewMaintenance({ description: '', scheduledDate: new Date().toISOString().split('T')[0], status: 'pending', cost: '', provider: '' });
  };

  const addImage = () => {
    if (!imageUrlInput) return;
    setNewProperty({...newProperty, images: [...newProperty.images, imageUrlInput]});
    setImageUrlInput('');
  };

  const removeImage = (index: number) => {
    setNewProperty({...newProperty, images: newProperty.images.filter((_, i) => i !== index)});
  };

  const removeDefect = (id: string) => {
    setNewProperty({...newProperty, defects: newProperty.defects.filter(d => d.id !== id)});
  };

  const removeMaintenance = (id: string) => {
    setNewProperty({...newProperty, maintenances: newProperty.maintenances.filter(m => m.id !== id)});
  };

  const handleAdd = () => {
    const mortgage = newProperty.financingType === 'mortgage' ? parseFloat(newProperty.mortgage) || 0 : 0;
    const interestRate = parseFloat(newProperty.interestRate) || 0;
    const loanTerm = parseFloat(newProperty.loanTerm) || 30;
    
    const monthlyPayment = mortgage > 0 
      ? calculateMonthlyPayment(mortgage, interestRate, loanTerm)
      : 0;

    const property = {
      id: `prop-${Date.now()}`,
      address: newProperty.address,
      city: newProperty.city,
      postalCode: newProperty.postalCode,
      value: parseFloat(newProperty.value),
      type: newProperty.type,
      usage: newProperty.usage,
      financingType: newProperty.financingType,
      mortgage: mortgage,
      monthlyPayment: monthlyPayment,
      status: newProperty.usage === 'rented' ? 'Rental' : 'Owned',
      propertyManagement: newProperty.propertyManagement || undefined,
      rentalIncome: newProperty.usage === 'rented' ? parseFloat(newProperty.rentalIncome) || 0 : undefined,
      purchaseDate: newProperty.purchaseDate,
      interestRate: interestRate,
      images: newProperty.images.length > 0 ? newProperty.images : ["https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=400&h=225"],
      defects: newProperty.defects,
      maintenances: newProperty.maintenances,
      leaseContract: newProperty.leaseContract
    };

    onAdd(property);
    resetForm();
    onOpenChange(false);
  };

  const resetForm = () => {
    setNewProperty({
      address: '',
      city: '',
      postalCode: '',
      value: '',
      type: 'Eigentumswohnung',
      usage: 'private',
      financingType: 'mortgage',
      mortgage: '',
      interestRate: '2.5',
      loanTerm: '30',
      propertyManagement: '',
      rentalIncome: '',
      purchaseDate: new Date().toISOString().split('T')[0],
      images: [],
      defects: [],
      maintenances: [],
      leaseContract: null
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!max-w-[90vw] w-[90vw] !h-[90vh] overflow-hidden flex flex-col p-8">
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-3xl">Neue Immobilie hinzufügen</DialogTitle>
          <DialogDescription className="text-lg">
            Fügen Sie eine neue Immobilie zu Ihrem Portfolio hinzu
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4 overflow-y-auto flex-1">
          {/* Property Details */}
          <div className="space-y-4">
            <h3 className="font-medium flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Immobiliendetails
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-sm font-medium">Adresse *</label>
                <input
                  type="text"
                  className="w-full mt-1 px-3 py-2 border rounded-md"
                  placeholder="z.B. Hauptstraße 123"
                  value={newProperty.address}
                  onChange={(e) => setNewProperty({...newProperty, address: e.target.value})}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Stadt *</label>
                <input
                  type="text"
                  className="w-full mt-1 px-3 py-2 border rounded-md"
                  placeholder="z.B. München"
                  value={newProperty.city}
                  onChange={(e) => setNewProperty({...newProperty, city: e.target.value})}
                />
              </div>

              <div>
                <label className="text-sm font-medium">PLZ</label>
                <input
                  type="text"
                  className="w-full mt-1 px-3 py-2 border rounded-md"
                  placeholder="z.B. 80331"
                  value={newProperty.postalCode}
                  onChange={(e) => setNewProperty({...newProperty, postalCode: e.target.value})}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Immobilientyp</label>
                <select
                  className="w-full mt-1 px-3 py-2 border rounded-md"
                  value={newProperty.type}
                  onChange={(e) => setNewProperty({...newProperty, type: e.target.value})}
                >
                  <option value="Eigentumswohnung">Eigentumswohnung</option>
                  <option value="Einfamilienhaus">Einfamilienhaus</option>
                  <option value="Mehrfamilienhaus">Mehrfamilienhaus</option>
                  <option value="Gewerbeimmobilie">Gewerbeimmobilie</option>
                  <option value="Grundstück">Grundstück</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium">Kaufpreis / Wert (€) *</label>
                <input
                  type="number"
                  className="w-full mt-1 px-3 py-2 border rounded-md"
                  placeholder="z.B. 450000"
                  value={newProperty.value}
                  onChange={(e) => setNewProperty({...newProperty, value: e.target.value})}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Kaufdatum</label>
                <input
                  type="date"
                  className="w-full mt-1 px-3 py-2 border rounded-md"
                  value={newProperty.purchaseDate}
                  onChange={(e) => setNewProperty({...newProperty, purchaseDate: e.target.value})}
                />
              </div>

              <div className="col-span-2">
                <label className="text-sm font-medium">Nutzung</label>
                <div className="flex gap-4 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="usage"
                      value="private"
                      checked={newProperty.usage === 'private'}
                      onChange={(e) => setNewProperty({...newProperty, usage: e.target.value as 'private' | 'rented'})}
                      className="w-4 h-4"
                    />
                    <span>Eigennutzung</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="usage"
                      value="rented"
                      checked={newProperty.usage === 'rented'}
                      onChange={(e) => setNewProperty({...newProperty, usage: e.target.value as 'private' | 'rented'})}
                      className="w-4 h-4"
                    />
                    <span>Vermietet</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="space-y-4 pt-4 border-t">
            <h3 className="font-medium flex items-center gap-2">
              <Camera className="h-4 w-4" />
              Bilder
            </h3>
            
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  className="flex-1 px-3 py-2 border rounded-md"
                  placeholder="Bild-URL hinzufügen (z.B. https://...)"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addImage()}
                />
                <Button type="button" onClick={addImage} size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Hinzufügen
                </Button>
              </div>

              {newProperty.images.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {newProperty.images.map((img, idx) => (
                    <div key={idx} className="relative group">
                      <img 
                        src={img} 
                        alt={`Property ${idx + 1}`}
                        className="w-full h-24 object-cover rounded border"
                      />
                      <button
                        onClick={() => removeImage(idx)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Financing */}
          <div className="space-y-4 pt-4 border-t">
            <h3 className="font-medium">Finanzierung</h3>
            
            <div className="flex gap-4 mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="financingType"
                  value="mortgage"
                  checked={newProperty.financingType === 'mortgage'}
                  onChange={(e) => setNewProperty({...newProperty, financingType: e.target.value as 'mortgage' | 'cash'})}
                  className="w-4 h-4"
                />
                <span>Finanzierung</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="financingType"
                  value="cash"
                  checked={newProperty.financingType === 'cash'}
                  onChange={(e) => setNewProperty({...newProperty, financingType: e.target.value as 'mortgage' | 'cash'})}
                  className="w-4 h-4"
                />
                <span>Barkauf</span>
              </label>
            </div>

            {newProperty.financingType === 'mortgage' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Darlehenssumme (€)</label>
                  <input
                    type="number"
                    className="w-full mt-1 px-3 py-2 border rounded-md"
                    placeholder="z.B. 285000"
                    value={newProperty.mortgage}
                    onChange={(e) => setNewProperty({...newProperty, mortgage: e.target.value})}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Zinssatz (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="w-full mt-1 px-3 py-2 border rounded-md"
                    placeholder="z.B. 2.5"
                    value={newProperty.interestRate}
                    onChange={(e) => setNewProperty({...newProperty, interestRate: e.target.value})}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Laufzeit (Jahre)</label>
                  <input
                    type="number"
                    className="w-full mt-1 px-3 py-2 border rounded-md"
                    placeholder="z.B. 30"
                    value={newProperty.loanTerm}
                    onChange={(e) => setNewProperty({...newProperty, loanTerm: e.target.value})}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Monatliche Rate (€)</label>
                  <div className="mt-1 px-3 py-2 border rounded-md bg-gray-50 flex items-center">
                    {newProperty.mortgage && newProperty.interestRate && newProperty.loanTerm
                      ? `€${calculateMonthlyPayment(
                          parseFloat(newProperty.mortgage),
                          parseFloat(newProperty.interestRate),
                          parseFloat(newProperty.loanTerm)
                        ).toLocaleString()}`
                      : 'Wird berechnet'}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Lease Contract (if rented) */}
          {newProperty.usage === 'rented' && (
            <div className="space-y-4 pt-4 border-t">
              <h3 className="font-medium flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Mietvertrag
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Mieter Name</label>
                  <input
                    type="text"
                    className="w-full mt-1 px-3 py-2 border rounded-md"
                    placeholder="z.B. Max Mustermann"
                    value={newProperty.leaseContract?.tenant || ''}
                    onChange={(e) => setNewProperty({
                      ...newProperty, 
                      leaseContract: {
                        ...newProperty.leaseContract,
                        tenant: e.target.value,
                        tenantEmail: newProperty.leaseContract?.tenantEmail || '',
                        tenantPhone: newProperty.leaseContract?.tenantPhone || '',
                        startDate: newProperty.leaseContract?.startDate || new Date().toISOString().split('T')[0],
                        duration: newProperty.leaseContract?.duration || 24,
                        monthlyRent: newProperty.leaseContract?.monthlyRent || 0,
                        deposit: newProperty.leaseContract?.deposit || 0,
                        contractType: newProperty.leaseContract?.contractType || 'unlimited',
                        noticeMonths: newProperty.leaseContract?.noticeMonths || 3
                      }
                    })}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">E-Mail</label>
                  <input
                    type="email"
                    className="w-full mt-1 px-3 py-2 border rounded-md"
                    placeholder="mieter@example.com"
                    value={newProperty.leaseContract?.tenantEmail || ''}
                    onChange={(e) => setNewProperty({
                      ...newProperty, 
                      leaseContract: {
                        ...newProperty.leaseContract!,
                        tenantEmail: e.target.value
                      }
                    })}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Telefon</label>
                  <input
                    type="tel"
                    className="w-full mt-1 px-3 py-2 border rounded-md"
                    placeholder="+49 123 456 789"
                    value={newProperty.leaseContract?.tenantPhone || ''}
                    onChange={(e) => setNewProperty({
                      ...newProperty, 
                      leaseContract: {
                        ...newProperty.leaseContract!,
                        tenantPhone: e.target.value
                      }
                    })}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Monatliche Miete (€)</label>
                  <input
                    type="number"
                    className="w-full mt-1 px-3 py-2 border rounded-md"
                    placeholder="z.B. 2400"
                    value={newProperty.rentalIncome}
                    onChange={(e) => {
                      const rent = parseFloat(e.target.value) || 0;
                      setNewProperty({
                        ...newProperty,
                        rentalIncome: e.target.value,
                        leaseContract: newProperty.leaseContract ? {
                          ...newProperty.leaseContract,
                          monthlyRent: rent
                        } : null
                      });
                    }}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Kaution (€)</label>
                  <input
                    type="number"
                    className="w-full mt-1 px-3 py-2 border rounded-md"
                    placeholder="z.B. 5000"
                    value={newProperty.leaseContract?.deposit || ''}
                    onChange={(e) => setNewProperty({
                      ...newProperty, 
                      leaseContract: {
                        ...newProperty.leaseContract!,
                        deposit: parseFloat(e.target.value) || 0
                      }
                    })}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Vertragsbeginn</label>
                  <input
                    type="date"
                    className="w-full mt-1 px-3 py-2 border rounded-md"
                    value={newProperty.leaseContract?.startDate || new Date().toISOString().split('T')[0]}
                    onChange={(e) => setNewProperty({
                      ...newProperty, 
                      leaseContract: {
                        ...newProperty.leaseContract!,
                        startDate: e.target.value
                      }
                    })}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Vertragsart</label>
                  <select
                    className="w-full mt-1 px-3 py-2 border rounded-md"
                    value={newProperty.leaseContract?.contractType || 'unlimited'}
                    onChange={(e) => setNewProperty({
                      ...newProperty, 
                      leaseContract: {
                        ...newProperty.leaseContract!,
                        contractType: e.target.value as 'unlimited' | 'limited'
                      }
                    })}
                  >
                    <option value="unlimited">Unbefristet</option>
                    <option value="limited">Befristet</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium">Kündigungsfrist (Monate)</label>
                  <input
                    type="number"
                    className="w-full mt-1 px-3 py-2 border rounded-md"
                    placeholder="z.B. 3"
                    value={newProperty.leaseContract?.noticeMonths || 3}
                    onChange={(e) => setNewProperty({
                      ...newProperty, 
                      leaseContract: {
                        ...newProperty.leaseContract!,
                        noticeMonths: parseInt(e.target.value) || 3
                      }
                    })}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Hausverwaltung</label>
                  <select
                    className="w-full mt-1 px-3 py-2 border rounded-md"
                    value={newProperty.propertyManagement}
                    onChange={(e) => setNewProperty({...newProperty, propertyManagement: e.target.value})}
                  >
                    <option value="">Keine Hausverwaltung</option>
                    {propertyManagements.map(pm => (
                      <option key={pm.id} value={pm.id}>
                        {pm.name} (€{pm.monthlyFee}/Monat)
                      </option>
                    ))}
                  </select>
                </div>

                {/* PDF Upload */}
                <div className="col-span-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Upload className="h-4 w-4" />
                    Mietvertrag hochladen (PDF)
                  </label>
                  
                  {!newProperty.leaseContract?.contractDocument ? (
                    <div className="mt-2">
                      <label className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-md cursor-pointer hover:border-[#1A4D4D] hover:bg-gray-50 transition-colors">
                        <Upload className="h-5 w-5 text-gray-500" />
                        <span className="text-sm text-gray-600">PDF-Datei auswählen oder hier ablegen</span>
                        <input
                          type="file"
                          accept="application/pdf"
                          onChange={handleContractUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  ) : (
                    <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-md">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FileText className="h-5 w-5 text-green-600" />
                          <div>
                            <p className="text-sm font-medium text-green-900">{newProperty.leaseContract.contractDocument.name}</p>
                            <p className="text-xs text-green-600">
                              Hochgeladen am {new Date(newProperty.leaseContract.contractDocument.uploadDate).toLocaleDateString('de-DE')}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={removeContractDocument}
                          className="text-red-500 hover:text-red-700 p-1"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {newProperty.rentalIncome && newProperty.financingType === 'mortgage' && newProperty.mortgage && newProperty.interestRate && newProperty.loanTerm && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                  <p className="text-sm font-medium mb-1">Netto Cash Flow</p>
                  <p className={
                    parseFloat(newProperty.rentalIncome) - calculateMonthlyPayment(
                      parseFloat(newProperty.mortgage),
                      parseFloat(newProperty.interestRate),
                      parseFloat(newProperty.loanTerm)
                    ) > 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'
                  }>
                    {parseFloat(newProperty.rentalIncome) - calculateMonthlyPayment(
                      parseFloat(newProperty.mortgage),
                      parseFloat(newProperty.interestRate),
                      parseFloat(newProperty.loanTerm)
                    ) > 0 ? '+' : ''}
                    €{(parseFloat(newProperty.rentalIncome) - calculateMonthlyPayment(
                      parseFloat(newProperty.mortgage),
                      parseFloat(newProperty.interestRate),
                      parseFloat(newProperty.loanTerm)
                    )).toLocaleString()} / Monat
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Defects */}
          <div className="space-y-4 pt-4 border-t">
            <h3 className="font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Mängel
            </h3>
            
            <div className="space-y-3">
              <div className="grid grid-cols-12 gap-2">
                <input
                  type="text"
                  className="col-span-6 px-3 py-2 border rounded-md text-sm"
                  placeholder="Mangelbeschreibung"
                  value={newDefect.description}
                  onChange={(e) => setNewDefect({...newDefect, description: e.target.value})}
                />
                <select
                  className="col-span-3 px-3 py-2 border rounded-md text-sm"
                  value={newDefect.severity}
                  onChange={(e) => setNewDefect({...newDefect, severity: e.target.value as 'low' | 'medium' | 'high'})}
                >
                  <option value="low">Gering</option>
                  <option value="medium">Mittel</option>
                  <option value="high">Hoch</option>
                </select>
                <input
                  type="number"
                  className="col-span-2 px-3 py-2 border rounded-md text-sm"
                  placeholder="Kosten €"
                  value={newDefect.estimatedCost}
                  onChange={(e) => setNewDefect({...newDefect, estimatedCost: e.target.value})}
                />
                <Button type="button" onClick={addDefect} size="sm" className="col-span-1">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {newProperty.defects.length > 0 && (
                <div className="space-y-2">
                  {newProperty.defects.map((defect) => (
                    <div key={defect.id} className="flex items-center justify-between p-2 border rounded-md bg-gray-50">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{defect.description}</p>
                        <div className="flex gap-2 mt-1">
                          <Badge variant={defect.severity === 'high' ? 'destructive' : defect.severity === 'medium' ? 'default' : 'secondary'} className="text-xs">
                            {defect.severity === 'high' ? 'Hoch' : defect.severity === 'medium' ? 'Mittel' : 'Gering'}
                          </Badge>
                          {defect.estimatedCost && (
                            <span className="text-xs text-muted-foreground">€{defect.estimatedCost}</span>
                          )}
                        </div>
                      </div>
                      <button onClick={() => removeDefect(defect.id)} className="text-red-500 hover:text-red-700">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Maintenance */}
          <div className="space-y-4 pt-4 border-t">
            <h3 className="font-medium flex items-center gap-2">
              <Wrench className="h-4 w-4" />
              Anstehende Wartungsarbeiten
            </h3>
            
            <div className="space-y-3">
              <div className="grid grid-cols-12 gap-2">
                <input
                  type="text"
                  className="col-span-5 px-3 py-2 border rounded-md text-sm"
                  placeholder="Wartungsbeschreibung"
                  value={newMaintenance.description}
                  onChange={(e) => setNewMaintenance({...newMaintenance, description: e.target.value})}
                />
                <input
                  type="date"
                  className="col-span-3 px-3 py-2 border rounded-md text-sm"
                  value={newMaintenance.scheduledDate}
                  onChange={(e) => setNewMaintenance({...newMaintenance, scheduledDate: e.target.value})}
                />
                <input
                  type="text"
                  className="col-span-2 px-3 py-2 border rounded-md text-sm"
                  placeholder="Anbieter"
                  value={newMaintenance.provider}
                  onChange={(e) => setNewMaintenance({...newMaintenance, provider: e.target.value})}
                />
                <input
                  type="number"
                  className="col-span-1 px-3 py-2 border rounded-md text-sm"
                  placeholder="€"
                  value={newMaintenance.cost}
                  onChange={(e) => setNewMaintenance({...newMaintenance, cost: e.target.value})}
                />
                <Button type="button" onClick={addMaintenance} size="sm" className="col-span-1">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {newProperty.maintenances.length > 0 && (
                <div className="space-y-2">
                  {newProperty.maintenances.map((maintenance) => (
                    <div key={maintenance.id} className="flex items-center justify-between p-2 border rounded-md bg-gray-50">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{maintenance.description}</p>
                        <div className="flex gap-2 mt-1 text-xs text-muted-foreground">
                          <span>{new Date(maintenance.scheduledDate).toLocaleDateString('de-DE')}</span>
                          {maintenance.provider && <span>• {maintenance.provider}</span>}
                          {maintenance.cost && <span>• €{maintenance.cost}</span>}
                        </div>
                      </div>
                      <button onClick={() => removeMaintenance(maintenance.id)} className="text-red-500 hover:text-red-700">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Abbrechen
          </Button>
          <Button 
            onClick={handleAdd}
            disabled={!newProperty.address || !newProperty.city || !newProperty.value}
          >
            Immobilie hinzufügen
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}