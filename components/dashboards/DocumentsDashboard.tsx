import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { FileText, Download, Eye, Upload, Search, XCircle } from 'lucide-react';
import { Input } from '../ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import type { Customer } from '../../App';
import { toast } from 'sonner';

interface DocumentsDashboardProps {
  customer: Customer;
}

export function DocumentsDashboard({ customer }: DocumentsDashboardProps) {
  const documents = [
    {
      name: 'Monthly Statement - October 2025',
      type: 'Bank Statement',
      date: '2025-10-01',
      size: '2.3 MB',
      category: 'Banking',
      status: 'Available'
    },
    {
      name: 'Auto Insurance Policy',
      type: 'Insurance Document',
      date: '2025-09-15',
      size: '1.8 MB',
      category: 'Insurance',
      status: 'Available'
    },
    {
      name: 'Mortgage Statement Q3 2025',
      type: 'Loan Statement',
      date: '2025-09-30',
      size: '1.2 MB',
      category: 'Real Estate',
      status: 'Available'
    },
    {
      name: 'Investment Portfolio Report',
      type: 'Investment Report',
      date: '2025-09-30',
      size: '3.1 MB',
      category: 'Investments',
      status: 'Available'
    },
    {
      name: 'Credit Report - Annual',
      type: 'Credit Report',
      date: '2025-09-01',
      size: '856 KB',
      category: 'Credit',
      status: 'Available'
    },
    {
      name: 'Tax Documents 2024',
      type: 'Tax Document',
      date: '2025-04-15',
      size: '2.7 MB',
      category: 'Tax',
      status: 'Available'
    },
    {
      name: 'Crypto Trading Statement',
      type: 'Trading Statement',
      date: '2025-09-30',
      size: '945 KB',
      category: 'Crypto',
      status: 'Available'
    },
    {
      name: 'Savings Goal Progress Report',
      type: 'Savings Report',
      date: '2025-09-30',
      size: '654 KB',
      category: 'Savings',
      status: 'Available'
    }
  ];

  const categories = ['All', 'Banking', 'Insurance', 'Real Estate', 'Investments', 'Credit', 'Tax', 'Crypto', 'Savings'];
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Load contracts from localStorage
  const [contracts, setContracts] = useState<any[]>([]);

  useEffect(() => {
    const loadContracts = () => {
      const contractsKey = `contracts_${customer.id}`;
      const storedContracts = localStorage.getItem(contractsKey);
      if (storedContracts) {
        try {
          setContracts(JSON.parse(storedContracts));
        } catch (error) {
          console.error('Failed to parse contracts:', error);
        }
      }
    };

    loadContracts();

    // Listen for contract changes
    const handleContractsChange = () => {
      loadContracts();
    };

    window.addEventListener('contractsChanged', handleContractsChange);
    window.addEventListener('externalProvidersChanged', handleContractsChange);
    return () => {
      window.removeEventListener('contractsChanged', handleContractsChange);
      window.removeEventListener('externalProvidersChanged', handleContractsChange);
    };
  }, [customer.id]);

  const handleCancelContract = (contractId: string) => {
    const contractsKey = `contracts_${customer.id}`;
    const updatedContracts = contracts.map((contract) =>
      contract.id === contractId
        ? { ...contract, status: 'Gekündigt' }
        : contract
    );
    setContracts(updatedContracts);
    localStorage.setItem(contractsKey, JSON.stringify(updatedContracts));
    window.dispatchEvent(new Event('contractsChanged'));
    toast.success('Vertrag wurde gekündigt');
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesCategory = selectedCategory === 'All' || doc.category === selectedCategory;
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.type.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Dokumente & Verträge</h2>
          <p className="text-muted-foreground">Zugriff auf Ihre Finanzunterlagen und Verträge</p>
        </div>
        <Button>
          <Upload className="mr-2 h-4 w-4" />
          Dokument hochladen
        </Button>
      </div>

      <Tabs defaultValue="documents" className="space-y-6">
        <TabsList>
          <TabsTrigger value="documents">Dokumente</TabsTrigger>
          <TabsTrigger value="contracts">
            Verträge
            {contracts.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {contracts.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="space-y-6">

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search documents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Document Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total Documents</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{documents.length}</div>
            <p className="text-xs text-muted-foreground">
              Available for download
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">This Month</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">3</div>
            <p className="text-xs text-muted-foreground">
              New documents
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Categories</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{categories.length - 1}</div>
            <p className="text-xs text-muted-foreground">
              Document types
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Storage Used</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">15.2 MB</div>
            <p className="text-xs text-muted-foreground">
              Of 1 GB available
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Documents List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Documents ({filteredDocuments.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredDocuments.map((document, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span>{document.name}</span>
                      <Badge variant="outline">{document.category}</Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {document.type} • {document.size} • {document.date}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{document.status}</Badge>
                  <Button size="sm" variant="outline">
                    <Eye className="h-4 w-4 mr-2" />
                    View
                  </Button>
                  <Button size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
        </TabsContent>

        <TabsContent value="contracts" className="space-y-6">
          {/* Contracts Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Gesamt Verträge</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl">{contracts.length}</div>
                <p className="text-xs text-muted-foreground">
                  Alle Verträge
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Aktive Verträge</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl">{contracts.filter(c => c.status === 'Aktiv').length}</div>
                <p className="text-xs text-muted-foreground">
                  Laufende Verträge
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Gekündigte Verträge</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl">{contracts.filter(c => c.status === 'Gekündigt').length}</div>
                <p className="text-xs text-muted-foreground">
                  Beendete Verträge
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Contracts List */}
          <Card>
            <CardHeader>
              <CardTitle>Ihre Verträge ({contracts.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {contracts.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-4xl mb-4">📄</div>
                  <h3 className="text-gray-900 mb-2">
                    Keine Verträge vorhanden
                  </h3>
                  <p className="text-sm text-gray-600">
                    Verträge mit Drittanbietern werden hier automatisch angezeigt
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {contracts.map((contract) => (
                    <div key={contract.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-10 h-10 bg-[#1A4D4D] rounded-lg flex items-center justify-center text-white">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium">{contract.name}</span>
                            <Badge variant={contract.status === 'Aktiv' ? 'default' : 'secondary'}>
                              {contract.status}
                            </Badge>
                            {contract.type && (
                              <Badge variant="outline">{contract.type}</Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Partner: {contract.partner} • 
                            Beginn: {new Date(contract.startDate).toLocaleDateString('de-DE')} • 
                            Ende: {new Date(contract.endDate).toLocaleDateString('de-DE')}
                          </div>
                          {contract.description && (
                            <div className="text-sm text-gray-600 mt-1">
                              {contract.description}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {contract.status === 'Aktiv' && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="border-red-500/30 text-red-600 hover:bg-red-50"
                            onClick={() => handleCancelContract(contract.id)}
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Kündigen
                          </Button>
                        )}
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4 mr-2" />
                          Anzeigen
                        </Button>
                        <Button size="sm">
                          <Download className="h-4 w-4 mr-2" />
                          Herunterladen
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}