// Access History Management System
// Tracks all permission changes, requests, approvals, and denials

export type AccessHistoryActionType = 
  | 'granted'        // Kunde hat Berechtigung erteilt
  | 'revoked'        // Kunde hat Berechtigung entzogen
  | 'requested'      // Berater hat Zugriff angefragt
  | 'approved'       // Kunde hat Anfrage angenommen
  | 'denied';        // Kunde hat Anfrage abgelehnt

export interface AccessHistoryEntry {
  id: string;
  customerId: string;
  area: string;                          // z.B. 'banking', 'crypto', 'family'
  areaLabel: string;                     // z.B. 'Banking', 'Krypto', 'Familie & Nachfolge'
  action: AccessHistoryActionType;
  timestamp: string;                     // ISO date string
  initiator: 'customer' | 'advisor';     // Wer hat die Aktion initiiert
  advisorId?: string;                    // ID des Beraters (bei Anfragen)
  advisorName?: string;                  // Name des Beraters
  note?: string;                         // Optional: zusätzliche Notiz
}

const STORAGE_KEY = 'eurovia_access_history';

// Load history from localStorage
export function loadAccessHistory(): AccessHistoryEntry[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (error) {
    console.error('Failed to load access history:', error);
    return [];
  }
}

// Save history to localStorage
function saveAccessHistory(history: AccessHistoryEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    // Trigger event for components to update
    window.dispatchEvent(new Event('accessHistoryChanged'));
  } catch (error) {
    console.error('Failed to save access history:', error);
  }
}

// Add a new entry to the history
export function addAccessHistoryEntry(entry: Omit<AccessHistoryEntry, 'id' | 'timestamp'>): void {
  const history = loadAccessHistory();
  
  const newEntry: AccessHistoryEntry = {
    ...entry,
    id: `ah-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString()
  };
  
  history.unshift(newEntry); // Add to beginning (newest first)
  saveAccessHistory(history);
}

// Get history for a specific customer
export function getAccessHistoryForCustomer(customerId: string): AccessHistoryEntry[] {
  const history = loadAccessHistory();
  return history.filter(entry => entry.customerId === customerId);
}

// Get history for a specific area
export function getAccessHistoryForArea(customerId: string, area: string): AccessHistoryEntry[] {
  const history = getAccessHistoryForCustomer(customerId);
  return history.filter(entry => entry.area === area);
}

// Get recent history (last N entries)
export function getRecentAccessHistory(customerId: string, limit: number = 10): AccessHistoryEntry[] {
  const history = getAccessHistoryForCustomer(customerId);
  return history.slice(0, limit);
}

// Clear history for a customer (for testing/admin purposes)
export function clearAccessHistoryForCustomer(customerId: string): void {
  const history = loadAccessHistory();
  const filtered = history.filter(entry => entry.customerId !== customerId);
  saveAccessHistory(filtered);
}

// Helper function to format action for display
export function formatActionLabel(action: AccessHistoryActionType, language: 'de' | 'en' = 'de'): string {
  const labels = {
    de: {
      granted: 'Zugriff erteilt',
      revoked: 'Zugriff entzogen',
      requested: 'Zugriff angefragt',
      approved: 'Anfrage angenommen',
      denied: 'Anfrage abgelehnt'
    },
    en: {
      granted: 'Access Granted',
      revoked: 'Access Revoked',
      requested: 'Access Requested',
      approved: 'Request Approved',
      denied: 'Request Denied'
    }
  };
  
  return labels[language][action];
}

// Helper function to get action color
export function getActionColor(action: AccessHistoryActionType): string {
  switch (action) {
    case 'granted':
    case 'approved':
      return 'text-green-600 bg-green-50';
    case 'revoked':
    case 'denied':
      return 'text-red-600 bg-red-50';
    case 'requested':
      return 'text-blue-600 bg-blue-50';
    default:
      return 'text-gray-600 bg-gray-50';
  }
}

// Helper function to get action icon
export function getActionIcon(action: AccessHistoryActionType): string {
  switch (action) {
    case 'granted':
      return '✓';
    case 'revoked':
      return '✗';
    case 'requested':
      return '?';
    case 'approved':
      return '✓✓';
    case 'denied':
      return '✗✗';
    default:
      return '•';
  }
}
