import React, { useState } from 'react';
import { Shield, Lock, User, Mail, ArrowRight, KeyRound, CheckCircle2, ChevronDown, ChevronUp, Zap, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Alert, AlertDescription } from './ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog';

interface LoginProps {
  onLogin: (userType: 'advisor' | 'customer', userId: string, userName: string) => void;
}

// Mock user credentials
const MOCK_USERS = {
  // Advisors
  'max.mueller@eurovia.bank': {
    password: 'passwort',
    type: 'advisor' as const,
    id: '1',
    name: 'Max Müller',
    twoFactorCode: '123456',
  },
  'sarah.schmidt@eurovia.bank': {
    password: 'passwort',
    type: 'advisor' as const,
    id: '2',
    name: 'Sarah Schmidt',
    twoFactorCode: '123456',
  },
  // Customers
  'anna.becker@email.com': {
    password: 'passwort',
    type: 'customer' as const,
    id: 'cust-002',
    name: 'Anna Becker',
    twoFactorCode: '123456',
  },
  'michael.fischer@email.com': {
    password: 'passwort',
    type: 'customer' as const,
    id: '2',
    name: 'Michael Fischer',
    twoFactorCode: '123456',
  },
  'thomas.weber@email.com': {
    password: 'passwort',
    type: 'customer' as const,
    id: 'cust-003',
    name: 'Dr. Thomas Weber',
    twoFactorCode: '123456',
  },
  'alexandra.stein@email.com': {
    password: 'passwort',
    type: 'customer' as const,
    id: 'cust-004',
    name: 'Alexandra von Stein',
    twoFactorCode: '123456',
  },
  'max.stein@email.com': {
    password: 'passwort',
    type: 'customer' as const,
    id: 'cust-005',
    name: 'Maximilian von Stein',
    twoFactorCode: '123456',
  },
};

type LoginStep = 'credentials' | 'twoFactor' | 'success';

export function Login({ onLogin }: LoginProps) {
  const [step, setStep] = useState<LoginStep>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [error, setError] = useState('');
  const [currentUser, setCurrentUser] = useState<typeof MOCK_USERS[keyof typeof MOCK_USERS] | null>(null);
  const [showQuickLogin, setShowQuickLogin] = useState(false);
  const [showBlockedDialog, setShowBlockedDialog] = useState(false);

  // Quick login without 2FA for development
  const handleQuickLogin = (userType: 'advisor' | 'customer', userId: string, userName: string) => {
    setStep('success');
    setTimeout(() => {
      onLogin(userType, userId, userName);
    }, 800);
  };

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const user = MOCK_USERS[email as keyof typeof MOCK_USERS];
    
    if (!user) {
      setShowBlockedDialog(true);
      return;
    }

    if (user.password !== password) {
      setError('Falsches Passwort');
      return;
    }

    setCurrentUser(user);
    setStep('twoFactor');
  };

  const handleTwoFactorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!currentUser) return;

    if (twoFactorCode !== currentUser.twoFactorCode) {
      setError('Ungültiger 2FA-Code');
      return;
    }

    setStep('success');
    setTimeout(() => {
      onLogin(currentUser.type, currentUser.id, currentUser.name);
    }, 1500);
  };

  const resetLogin = () => {
    setStep('credentials');
    setEmail('');
    setPassword('');
    setTwoFactorCode('');
    setError('');
    setCurrentUser(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0C2D2D] via-[#1A4D4D] to-[#0C2D2D] flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#D4AF37] to-[#B8941F] rounded-full mb-4 shadow-2xl">
            <Shield className="h-10 w-10 text-[#0C2D2D]" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            EUROVIA PRIVATE BANK
          </h1>
          <p className="text-[#D4AF37]">Secure Banking Portal</p>
        </div>

        {/* Login Card */}
        <Card className="border-[#D4AF37]/20 shadow-2xl">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">
              {step === 'credentials' && 'Anmeldung'}
              {step === 'twoFactor' && '2-Faktor-Authentifizierung'}
              {step === 'success' && 'Erfolgreich!'}
            </CardTitle>
            <CardDescription className="text-center">
              {step === 'credentials' && 'Geben Sie Ihre Zugangsdaten ein'}
              {step === 'twoFactor' && 'Geben Sie Ihren 6-stelligen Code ein'}
              {step === 'success' && 'Sie werden weitergeleitet...'}
            </CardDescription>
          </CardHeader>

          <CardContent>
            {/* Step 1: Credentials */}
            {step === 'credentials' && (
              <form onSubmit={handleCredentialsSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">E-Mail</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      type="email"
                      placeholder="ihre.email@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Passwort</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <Button
                  type="submit"
                  className="w-full bg-[#1A4D4D] hover:bg-[#0C2D2D] text-white"
                >
                  Weiter
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>

                {/* Quick Login Section - Collapsible */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowQuickLogin(!showQuickLogin)}
                    className="flex items-center justify-between w-full text-sm font-semibold text-gray-700 hover:text-gray-900 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-amber-500" />
                      <span>Schnell-Anmeldung (Development)</span>
                    </div>
                    {showQuickLogin ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>

                  {showQuickLogin && (
                    <div className="mt-4 space-y-3 animate-in slide-in-from-top-2 duration-200">
                      {/* Advisor Quick Login */}
                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-blue-900 flex items-center gap-1">
                          👔 Berater
                        </p>
                        <div className="grid gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleQuickLogin('advisor', '1', 'Max Müller')}
                            className="w-full justify-start text-left border-blue-200 hover:bg-blue-50 hover:border-blue-300"
                          >
                            <div className="flex-1">
                              <div className="font-medium text-sm">Max Müller</div>
                              <div className="text-xs text-gray-500">max.mueller@eurovia.bank</div>
                            </div>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleQuickLogin('advisor', '2', 'Sarah Schmidt')}
                            className="w-full justify-start text-left border-blue-200 hover:bg-blue-50 hover:border-blue-300"
                          >
                            <div className="flex-1">
                              <div className="font-medium text-sm">Sarah Schmidt</div>
                              <div className="text-xs text-gray-500">sarah.schmidt@eurovia.bank</div>
                            </div>
                          </Button>
                        </div>
                      </div>

                      {/* Customer Quick Login */}
                      <div className="space-y-2 pt-3 border-t border-gray-200">
                        <p className="text-xs font-semibold text-green-900 flex items-center gap-1">
                          👤 Kunden
                        </p>
                        <div className="grid gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleQuickLogin('customer', 'cust-002', 'Anna Becker')}
                            className="w-full justify-start text-left border-green-200 hover:bg-green-50 hover:border-green-300"
                          >
                            <div className="flex-1">
                              <div className="font-medium text-sm">Anna Becker</div>
                              <div className="text-xs text-gray-500">GOLD Tier</div>
                            </div>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleQuickLogin('customer', '2', 'Michael Fischer')}
                            className="w-full justify-start text-left border-green-200 hover:bg-green-50 hover:border-green-300"
                          >
                            <div className="flex-1">
                              <div className="font-medium text-sm">Michael Fischer</div>
                              <div className="text-xs text-gray-500">GOLD Tier</div>
                            </div>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleQuickLogin('customer', 'cust-003', 'Dr. Thomas Weber')}
                            className="w-full justify-start text-left border-green-200 hover:bg-green-50 hover:border-green-300"
                          >
                            <div className="flex-1">
                              <div className="font-medium text-sm">Dr. Thomas Weber</div>
                              <div className="text-xs text-gray-500">EMERALD Tier</div>
                            </div>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleQuickLogin('customer', 'cust-004', 'Alexandra von Stein')}
                            className="w-full justify-start text-left border-green-200 hover:bg-green-50 hover:border-green-300"
                          >
                            <div className="flex-1">
                              <div className="font-medium text-sm">Alexandra von Stein</div>
                              <div className="text-xs text-gray-500">ELITE Tier</div>
                            </div>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleQuickLogin('customer', 'cust-005', 'Maximilian von Stein')}
                            className="w-full justify-start text-left border-green-200 hover:bg-green-50 hover:border-green-300"
                          >
                            <div className="flex-1">
                              <div className="font-medium text-sm">Maximilian von Stein</div>
                              <div className="text-xs text-gray-500">ELITE Tier</div>
                            </div>
                          </Button>
                        </div>
                      </div>

                      {/* Info text */}
                      <div className="pt-2 border-t border-gray-200">
                        <p className="text-xs text-gray-500 text-center">
                          ⚡ Überspringt 2FA für schnelleres Testing
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </form>
            )}

            {/* Step 2: Two-Factor Authentication */}
            {step === 'twoFactor' && (
              <form onSubmit={handleTwoFactorSubmit} className="space-y-4">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-[#1A4D4D]/10 rounded-full mb-4">
                    <KeyRound className="h-8 w-8 text-[#1A4D4D]" />
                  </div>
                  <p className="text-sm text-gray-600">
                    Ein 6-stelliger Code wurde an Ihr registriertes Gerät gesendet
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">2FA-Code</label>
                  <Input
                    type="text"
                    placeholder="000000"
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="text-center text-2xl tracking-widest font-mono"
                    maxLength={6}
                    required
                    autoFocus
                  />
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <p className="text-xs text-amber-800">
                    <span className="font-semibold">💡 Demo-Hinweis:</span> Code für {currentUser?.name}: <span className="font-mono font-bold">{currentUser?.twoFactorCode}</span>
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetLogin}
                    className="flex-1"
                  >
                    Zurück
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-[#1A4D4D] hover:bg-[#0C2D2D] text-white"
                  >
                    Bestätigen
                  </Button>
                </div>
              </form>
            )}

            {/* Step 3: Success */}
            {step === 'success' && (
              <div className="text-center py-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4 animate-pulse">
                  <CheckCircle2 className="h-10 w-10 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Erfolgreich angemeldet!
                </h3>
                <p className="text-gray-600">
                  Willkommen zurück, {currentUser?.name}
                </p>
                <div className="mt-4 flex items-center justify-center gap-1">
                  <div className="w-2 h-2 bg-[#1A4D4D] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-[#1A4D4D] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-[#1A4D4D] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Security Badge */}
        <div className="mt-6 text-center">
          <div className="inline-flex items-center gap-2 text-white/60 text-sm">
            <Shield className="h-4 w-4" />
            <span>256-bit SSL Verschlüsselung</span>
          </div>
        </div>
      </div>

      {/* Blocked Dialog */}
      <Dialog open={showBlockedDialog} onOpenChange={setShowBlockedDialog}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <div className="flex justify-center mb-4">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full">
                <AlertTriangle className="h-8 w-8 text-red-600" />
              </div>
            </div>
            <DialogTitle className="text-center text-xl">Account blockiert</DialogTitle>
            <DialogDescription className="text-center pt-4 space-y-3">
              <p className="text-gray-700">
                Ihr Account wurde blockiert, da Sie sich mit falschen Anmeldedaten angemeldet haben.
              </p>
              <p className="text-sm text-gray-600">
                Bitte melden Sie sich bei Ihrem persönlichen Ansprechpartner oder kontaktieren Sie unseren Kundendienst unter:
              </p>
              <div className="bg-[#1A4D4D]/5 rounded-lg p-3 mt-2">
                <p className="text-sm font-semibold text-[#1A4D4D]">
                  📞 +49 (0) 800 123 4567
                </p>
                <p className="text-sm font-semibold text-[#1A4D4D]">
                  ✉️ support@eurovia.bank
                </p>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2">
            <Button
              type="button"
              onClick={() => setShowBlockedDialog(false)}
              className="w-full bg-[#1A4D4D] hover:bg-[#0C2D2D] text-white"
            >
              Verstanden
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}