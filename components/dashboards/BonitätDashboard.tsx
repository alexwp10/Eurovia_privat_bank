import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { BarChart3, TrendingUp, AlertCircle, CheckCircle, Shield, CreditCard, Phone, ShoppingCart } from 'lucide-react';
import type { Customer } from '../../App';

interface BonitätDashboardProps {
  customer: Customer;
}

export function BonitätDashboard({ customer }: BonitätDashboardProps) {
  // SCHUFA Score (0-100 scale) - customer.creditScore is already 0-100
  const schufaScore = customer.creditScore;
  const scorePercentage = schufaScore;

  // SCHUFA Risikobewertung basierend auf Score
  const getSchufaRating = (score: number) => {
    if (score >= 97.5) return { rating: 'A - Sehr geringes Risiko', color: 'text-green-600', probability: '< 1%' };
    if (score >= 95) return { rating: 'B - Geringes Risiko', color: 'text-green-500', probability: '1-2%' };
    if (score >= 90) return { rating: 'C - Zufriedenstellendes Risiko', color: 'text-blue-600', probability: '2-5%' };
    if (score >= 80) return { rating: 'D - Erhöhtes Risiko', color: 'text-yellow-600', probability: '5-10%' };
    if (score >= 50) return { rating: 'E - Hohes Risiko', color: 'text-orange-600', probability: '10-25%' };
    return { rating: 'F - Sehr hohes Risiko', color: 'text-red-600', probability: '> 25%' };
  };

  const { rating, color, probability } = getSchufaRating(schufaScore);

  // SCHUFA-spezifische Daten
  const schufaData = {
    negativeEintraege: 0,
    kreditanfragen12Monate: 2,
    laufendeKredite: 3,
    kreditkarten: 2,
    mobilfunkvertraege: 1,
    versandhandelskonten: 4,
    letzteAktualisierung: '15.09.2025'
  };

  // Bewertungskategorien
  const bewertungsKategorien = [
    {
      kategorie: 'Zahlungsverhalten',
      bewertung: 'Sehr gut',
      score: 95,
      beschreibung: 'Keine verspäteten Zahlungen in den letzten 24 Monaten'
    },
    {
      kategorie: 'Kreditnutzung',
      bewertung: 'Gut',
      score: 82,
      beschreibung: 'Verantwortungsvolle Nutzung der Kreditrahmen'
    },
    {
      kategorie: 'Anfrageverhalten',
      bewertung: 'Zufriedenstellend',
      score: 75,
      beschreibung: '2 Kreditanfragen in den letzten 12 Monaten'
    },
    {
      kategorie: 'Vertragstreue',
      bewertung: 'Sehr gut',
      score: 98,
      beschreibung: 'Alle Verträge ordnungsgemäß erfüllt'
    }
  ];

  // Aktuelle Verträge
  const aktuelleVertraege = [
    {
      typ: 'Kreditkarte',
      anbieter: 'Deutsche Bank',
      rahmen: 5000,
      saldo: 750,
      status: 'Aktiv',
      seit: '2021'
    },
    {
      typ: 'Kreditkarte',
      anbieter: 'Sparkasse',
      rahmen: 3000,
      saldo: 0,
      status: 'Aktiv',
      seit: '2019'
    },
    {
      typ: 'Ratenkredit',
      anbieter: 'Commerzbank',
      rahmen: 25000,
      saldo: 12500,
      status: 'Laufend',
      seit: '2023'
    },
    {
      typ: 'Baufinanzierung',
      anbieter: 'Postbank',
      rahmen: 350000,
      saldo: 285000,
      status: 'Laufend',
      seit: '2020'
    },
    {
      typ: 'Mobilfunk',
      anbieter: 'Telekom',
      rahmen: 0,
      saldo: 0,
      status: 'Aktiv',
      seit: '2022'
    },
    {
      typ: 'Versandhandel',
      anbieter: 'Amazon',
      rahmen: 1500,
      saldo: 0,
      status: 'Aktiv',
      seit: '2018'
    },
    {
      typ: 'Versandhandel',
      anbieter: 'Otto',
      rahmen: 2000,
      saldo: 280,
      status: 'Aktiv',
      seit: '2020'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>SCHUFA-Bonitätsauskunft</h2>
          <p className="text-muted-foreground">Aktuelle Bonitätsbewertung und Kreditwürdigkeit</p>
        </div>
        <Button>
          <Shield className="mr-2 h-4 w-4" />
          Auskunft Aktualisieren
        </Button>
      </div>

      {/* SCHUFA Score Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>SCHUFA-Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center space-x-8">
              <div className="relative w-32 h-32">
                <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="text-muted stroke-current opacity-20"
                  />
                  <path
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeDasharray={`${scorePercentage}, 100`}
                    className="text-primary stroke-current"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-2xl">{schufaScore}</div>
                    <div className="text-xs text-muted-foreground">von 100</div>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground">Bewertung</div>
                  <div className={`${color}`}>{rating}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Ausfallwahrscheinlichkeit</div>
                  <div>{probability}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Letzte Aktualisierung</div>
                  <div>{schufaData.letzteAktualisierung}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Kennzahlen</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Negative Einträge</span>
                <Badge variant={schufaData.negativeEintraege === 0 ? "default" : "destructive"}>
                  {schufaData.negativeEintraege}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Kreditanfragen (12 Mon.)</span>
                <Badge variant={schufaData.kreditanfragen12Monate <= 2 ? "default" : "secondary"}>
                  {schufaData.kreditanfragen12Monate}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Laufende Kredite</span>
                <Badge variant="secondary">{schufaData.laufendeKredite}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Kreditkarten</span>
                <Badge variant="secondary">{schufaData.kreditkarten}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Mobilfunkverträge</span>
                <Badge variant="secondary">{schufaData.mobilfunkvertraege}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Versandhandelskonten</span>
                <Badge variant="secondary">{schufaData.versandhandelskonten}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bewertungskategorien */}
      <Card>
        <CardHeader>
          <CardTitle>Detaillierte Bewertung</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {bewertungsKategorien.map((kategorie, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>{kategorie.kategorie}</span>
                    <Badge variant={
                      kategorie.score >= 95 ? 'default' : 
                      kategorie.score >= 80 ? 'secondary' : 'outline'
                    }>
                      {kategorie.bewertung}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">{kategorie.score}/100</span>
                    {kategorie.score >= 90 ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : kategorie.score >= 75 ? (
                      <AlertCircle className="h-4 w-4 text-yellow-600" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-red-600" />
                    )}
                  </div>
                </div>
                <Progress value={kategorie.score} className="h-2" />
                <div className="text-sm text-muted-foreground">{kategorie.beschreibung}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Aktuelle Verträge */}
      <Card>
        <CardHeader>
          <CardTitle>Gespeicherte Verträge</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {aktuelleVertraege.map((vertrag, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-muted">
                    {vertrag.typ === 'Kreditkarte' && <CreditCard className="h-4 w-4" />}
                    {vertrag.typ === 'Mobilfunk' && <Phone className="h-4 w-4" />}
                    {vertrag.typ === 'Versandhandel' && <ShoppingCart className="h-4 w-4" />}
                    {(vertrag.typ === 'Ratenkredit' || vertrag.typ === 'Baufinanzierung') && <BarChart3 className="h-4 w-4" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span>{vertrag.anbieter}</span>
                      <Badge variant="outline">{vertrag.typ}</Badge>
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">
                      {vertrag.rahmen > 0 ? (
                        <>€{vertrag.saldo.toLocaleString()} von €{vertrag.rahmen.toLocaleString()}</>
                      ) : (
                        'Kein Kreditrahmen'
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm">Seit {vertrag.seit}</div>
                  <Badge variant={vertrag.status === 'Aktiv' || vertrag.status === 'Laufend' ? 'default' : 'secondary'}>
                    {vertrag.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}