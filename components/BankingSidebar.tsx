import React from 'react';
import { 
  CreditCard, 
  Home, 
  TrendingUp, 
  BarChart3,
  Wallet,
  PiggyBank,
  FileText,
  ArrowLeftRight,
  Crown,
  Users,
  ChevronLeft,
  ChevronRight,
  Shield,
  Lock,
  History,
  Award
} from 'lucide-react';
import { cn } from './ui/utils';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { useLanguage } from '../contexts/LanguageContext';
import { isRestrictedSection, hasNavigationPermission } from '../utils/permissionMapping';
import type { Customer } from '../App';
import type { AdvisorPermission } from '../data/mockData';
import { mockAdvisorPermissions } from '../data/mockData';
import { isChildInFamily, checkFamilyAccess, getParentId } from '../utils/familyPermissionUtils';
import { getPermissionKeyFromNav } from '../utils/permissionMapping';

interface BankingSidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  customer?: Customer | null;
  advisorName?: string;
  isAdvisorView?: boolean;
  onRequestPermission?: (sectionId: string) => void; // New prop for permission requests
}

export function BankingSidebar({ activeSection, onSectionChange, customer, advisorName, isAdvisorView = false, onRequestPermission }: BankingSidebarProps) {
  const [isCollapsed, setIsCollapsed] = React.useState(true);
  const [isHovered, setIsHovered] = React.useState(false);
  const [permissions, setPermissions] = React.useState<AdvisorPermission[]>([]);
  const { t } = useLanguage();

  // Load permissions for advisor view
  React.useEffect(() => {
    if (isAdvisorView && customer?.id) {
      const loadPermissions = () => {
        try {
          const stored = localStorage.getItem(`advisorPerms_${customer.id}`);
          
          if (stored) {
            const parsed = JSON.parse(stored);
            // Verify that the data is valid and has the expected structure
            if (Array.isArray(parsed) && parsed.length > 0) {
              setPermissions(parsed);
              return;
            }
          }
          
          // If no valid localStorage data exists, initialize with mock data
          const mockPerms = mockAdvisorPermissions[customer.id] || [];
          if (mockPerms.length > 0) {
            // Save to localStorage for future use
            localStorage.setItem(`advisorPerms_${customer.id}`, JSON.stringify(mockPerms));
            setPermissions(mockPerms);
          } else {
            setPermissions([]);
          }
        } catch (error) {
          console.error('Failed to load permissions', error);
          // Fallback to mock data on error
          const mockPerms = mockAdvisorPermissions[customer.id] || [];
          setPermissions(mockPerms);
        }
      };

      loadPermissions();

      // Listen for permission changes
      const handlePermissionChange = (event: Event) => {
        const customEvent = event as CustomEvent;
        if (customEvent.detail.customerId === customer.id) {
          setPermissions(customEvent.detail.permissions);
        }
      };

      window.addEventListener('advisorPermsChanged', handlePermissionChange);
      return () => {
        window.removeEventListener('advisorPermsChanged', handlePermissionChange);
      };
    }
  }, [isAdvisorView, customer?.id]);

  // Check if section is locked for advisor
  const isSectionLocked = (sectionId: string): boolean => {
    if (!isAdvisorView) return false;
    
    // Check if membership is cancelled
    if (customer?.id) {
      const cancelStorageKey = `membership_cancelled_${customer.id}`;
      const stored = localStorage.getItem(cancelStorageKey);
      if (stored) {
        const data = JSON.parse(stored);
        if (data.cancelled === true && sectionId !== 'history' && sectionId !== 'documents' && sectionId !== 'membership') {
          return true;
        }
      }
    }
    
    // Check if emergency lock is active (all permissions disabled)
    const allPermissionsDisabled = permissions.length > 0 && permissions.every(p => !p.enabled);
    
    // If emergency lock is active, lock everything except 'permissions' section
    if (allPermissionsDisabled && sectionId !== 'permissions') {
      return true;
    }
    
    // Otherwise, check normal permission logic
    if (!isRestrictedSection(sectionId)) return false;
    return !hasNavigationPermission(sectionId, permissions);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'ELITE':
        return 'bg-purple-600';
      case 'EMERALD':
        return 'bg-emerald-600';
      case 'GOLD':
        return 'bg-amber-600';
      default:
        return 'bg-gray-600';
    }
  };

  const allMenuItems = [
    {
      id: 'banking',
      label: t('nav.banking'),
      icon: CreditCard,
      description: t('nav.banking.desc')
    },
    {
      id: 'houses',
      label: t('nav.houses'),
      icon: Home,
      description: t('nav.houses.desc')
    },
    {
      id: 'crypto',
      label: t('nav.crypto'),
      icon: TrendingUp,
      description: t('nav.crypto.desc')
    },
    {
      id: 'bonitat',
      label: t('nav.bonitat'),
      icon: BarChart3,
      description: t('nav.bonitat.desc')
    },
    {
      id: 'savings',
      label: t('nav.savings'),
      icon: PiggyBank,
      description: t('nav.savings.desc')
    },
    {
      id: 'investments',
      label: t('nav.investments'),
      icon: Wallet,
      description: t('nav.investments.desc')
    },
    {
      id: 'trading',
      label: t('nav.trading'),
      icon: ArrowLeftRight,
      description: t('nav.trading.desc')
    },
    {
      id: 'family',
      label: t('nav.family'),
      icon: Users,
      description: 'Family Office Services',
      eliteOnly: true // Only for ELITE customers
    },
    {
      id: 'philanthropy',
      label: t('nav.philanthropy'),
      icon: Crown,
      description: 'Philanthropie & Impact',
      eliteOnly: true // Only for ELITE customers
    },
    {
      id: 'documents',
      label: t('nav.documents'),
      icon: FileText,
      description: t('nav.documents.desc')
    },
    {
      id: 'data-access',
      label: 'Data Access',
      icon: Shield,
      description: 'Berechtigungen & Historie'
    },
    {
      id: 'membership',
      label: 'Membership',
      icon: Award,
      description: 'Mitgliedschaft verwalten'
    }
  ];

  // Filter menu items based on customer tier
  const menuItems = allMenuItems.filter(item => {
    // If item requires ELITE tier and customer is not ELITE, hide it
    if (item.eliteOnly && customer?.tier !== 'ELITE') {
      return false;
    }
    return true;
  });

  return (
    <div 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "bg-[#0C2D2D] border-r border-[#1A4D4D]/30 h-full flex flex-col transition-all duration-300",
        (isCollapsed && !isHovered) ? "w-20" : "w-80"
      )}
    >
      <nav className={cn(
        "flex-1 overflow-y-auto py-4 transition-all duration-300 space-y-1",
        (isCollapsed && !isHovered) ? "px-2" : "px-4"
      )}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          const isLocked = isSectionLocked(item.id);
          
          return (
            <button
              key={item.id}
              onClick={() => {
                if (isLocked && onRequestPermission) {
                  // If locked and callback exists, open request dialog
                  onRequestPermission(item.id);
                } else if (!isLocked) {
                  // If not locked, navigate normally
                  onSectionChange(item.id);
                }
              }}
              className={cn(
                "w-full flex items-center gap-3 rounded-lg transition-all",
                (isCollapsed && !isHovered) ? "px-3 py-3 justify-center" : "px-4 py-3",
                isActive 
                  ? "bg-[#D4AF37] text-[#0C2D2D] shadow-lg" 
                  : "text-gray-300 hover:bg-[#1A4D4D]/40",
                isLocked ? "opacity-70 hover:opacity-100" : ""
              )}
              title={(isCollapsed && !isHovered) ? item.label : undefined}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <Icon className="h-5 w-5 flex-shrink-0" />
                {(!isCollapsed || isHovered) && (
                  <div className="flex-1 min-w-0">
                    <div className={cn(
                      "truncate flex items-center gap-2",
                      isActive ? "text-[#0C2D2D] font-medium" : "text-white"
                    )}>
                      {item.label}
                      {isLocked && (
                        <Lock className="h-3.5 w-3.5 flex-shrink-0" />
                      )}
                    </div>
                    <div className={cn(
                      "truncate text-sm",
                      isActive ? "text-[#0C2D2D]/70" : "text-gray-400"
                    )}>
                      {item.description}
                    </div>
                  </div>
                )}
                {isLocked && (isCollapsed && !isHovered) && (
                  <Lock className="h-4 w-4 absolute -top-1 -right-1 text-red-400" />
                )}
              </div>
            </button>
          );
        })}
      </nav>
    </div>
  );
}