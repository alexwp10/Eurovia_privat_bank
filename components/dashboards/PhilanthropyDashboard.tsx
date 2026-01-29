import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Heart, Building2, FileText, DollarSign, Target, Gift, Users, GraduationCap, TreePine, Globe } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import type { Customer } from '../../App';

interface PhilanthropyDashboardProps {
  customer: Customer;
}

const foundationData = [
  {
    name: 'Becker Bildungsstiftung',
    type: 'Bildung',
    established: '2020',
    capital: 500000,
    yearlyGrants: 45000,
    beneficiaries: 28
  }
];

const philanthropyProjects = [
  { category: 'Bildung', amount: 120000, percentage: 35, color: '#D4AF37' },
  { category: 'Umweltschutz', amount: 85000, percentage: 25, color: '#2F855A' },
  { category: 'Soziales', amount: 68000, percentage: 20, color: '#3B82F6' },
  { category: 'Gesundheit', amount: 52000, percentage: 15, color: '#8B5CF6' },
  { category: 'Kultur', amount: 17000, percentage: 5, color: '#F59E0B' }
];

const impactMetrics = [
  { year: '2020', investment: 150000, impact: 250 },
  { year: '2021', investment: 180000, impact: 320 },
  { year: '2022', investment: 220000, impact: 410 },
  { year: '2023', investment: 280000, impact: 540 },
  { year: '2024', investment: 342000, impact: 680 }
];

export function PhilanthropyDashboard({ customer }: PhilanthropyDashboardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const totalPhilanthropy = philanthropyProjects.reduce((sum, project) => sum + project.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl">Philanthropie</h2>
          <p className="text-gray-600">Impact Investing und Stiftungsverwaltung</p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Philanthropie 2024</p>
                <p className="text-2xl mt-1">{formatCurrency(totalPhilanthropy)}</p>
              </div>
              <Heart className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Stiftungen</p>
                <p className="text-2xl mt-1">{foundationData.length}</p>
              </div>
              <Building2 className="h-8 w-8 text-[#2F855A]" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Begünstigte 2024</p>
                <p className="text-2xl mt-1">680</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="projects">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="projects">Philanthropische Projekte</TabsTrigger>
          <TabsTrigger value="foundations">Stiftungen</TabsTrigger>
        </TabsList>

        {/* Philanthropy Projects Tab */}
        <TabsContent value="projects" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Philanthropie-Verteilung 2024</CardTitle>
                <CardDescription>Spenden nach Kategorien</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={philanthropyProjects}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.category}: ${entry.percentage}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="amount"
                    >
                      {philanthropyProjects.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Impact-Entwicklung</CardTitle>
                <CardDescription>Investment vs. Begünstigte über die Jahre</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={impactMetrics}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="year" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="investment" stroke="#D4AF37" name="Investment (€)" />
                    <Line yAxisId="right" type="monotone" dataKey="impact" stroke="#2F855A" name="Begünstigte" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Philanthropische Projekte</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {philanthropyProjects.map((project, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${project.color}20` }}>
                        {project.category === 'Bildung' && <GraduationCap className="h-6 w-6" style={{ color: project.color }} />}
                        {project.category === 'Umweltschutz' && <TreePine className="h-6 w-6" style={{ color: project.color }} />}
                        {project.category === 'Soziales' && <Users className="h-6 w-6" style={{ color: project.color }} />}
                        {project.category === 'Gesundheit' && <Heart className="h-6 w-6" style={{ color: project.color }} />}
                        {project.category === 'Kultur' && <Globe className="h-6 w-6" style={{ color: project.color }} />}
                      </div>
                      <div>
                        <p className="font-medium">{project.category}</p>
                        <p className="text-sm text-gray-600">{project.percentage}% des Gesamtvolumens</p>
                      </div>
                    </div>
                    <p className="font-medium">{formatCurrency(project.amount)}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Foundations Tab */}
        <TabsContent value="foundations" className="space-y-6 mt-6">
          {foundationData.map((foundation, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{foundation.name}</CardTitle>
                    <CardDescription>Gegründet {foundation.established}</CardDescription>
                  </div>
                  <Badge className="bg-[#D4AF37]">{foundation.type}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="h-4 w-4 text-gray-400" />
                      <p className="text-sm text-gray-600">Stiftungskapital</p>
                    </div>
                    <p className="text-xl">{formatCurrency(foundation.capital)}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Gift className="h-4 w-4 text-gray-400" />
                      <p className="text-sm text-gray-600">Jährliche Förderung</p>
                    </div>
                    <p className="text-xl">{formatCurrency(foundation.yearlyGrants)}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Users className="h-4 w-4 text-gray-400" />
                      <p className="text-sm text-gray-600">Begünstigte 2024</p>
                    </div>
                    <p className="text-xl">{foundation.beneficiaries}</p>
                  </div>
                </div>

                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="font-medium mb-4">Aktuelle Förderprojekte</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-white rounded">
                      <div>
                        <p className="font-medium text-sm">Stipendienprogramm 2024/25</p>
                        <p className="text-xs text-gray-600">15 Stipendien für bedürftige Studenten</p>
                      </div>
                      <p className="text-sm font-medium">{formatCurrency(22500)}</p>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white rounded">
                      <div>
                        <p className="font-medium text-sm">Digitale Bildungsinitiative</p>
                        <p className="text-xs text-gray-600">Computer-Ausstattung für 3 Schulen</p>
                      </div>
                      <p className="text-sm font-medium">{formatCurrency(15000)}</p>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white rounded">
                      <div>
                        <p className="font-medium text-sm">Mentoring-Programm</p>
                        <p className="text-xs text-gray-600">Betreuung von 8 Nachwuchstalenten</p>
                      </div>
                      <p className="text-sm font-medium">{formatCurrency(7500)}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex gap-2">
                  <Button variant="outline" size="sm">
                    <FileText className="h-4 w-4 mr-2" />
                    Jahresbericht herunterladen
                  </Button>
                  <Button variant="outline" size="sm">
                    <Target className="h-4 w-4 mr-2" />
                    Förderstrategie anpassen
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          <Card className="bg-gradient-to-r from-[#D4AF37]/10 to-[#2F855A]/10">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Heart className="h-12 w-12 text-red-600" />
                  <div>
                    <h3 className="text-xl mb-2">Neue Stiftung gründen?</h3>
                    <p className="text-gray-600">
                      Unsere Experten unterstützen Sie bei der Gründung und Verwaltung Ihrer philanthropischen Projekte.
                    </p>
                  </div>
                </div>
                <Button className="bg-[#D4AF37] hover:bg-[#B8941F] text-white">
                  Beratung vereinbaren
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
