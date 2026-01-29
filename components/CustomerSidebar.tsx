import React, { useState } from 'react';
import { 
  Home,
  CreditCard, 
  Building2, 
  TrendingUp, 
  BarChart3,
  Wallet,
  PiggyBank,
  FileText,
  ArrowLeftRight,
  Users,
  Menu,
  X,
  Heart,
  ChevronLeft,
  ChevronRight,
  Shield,
  Award,
  Lock
} from 'lucide-react';
import { cn } from './ui/utils';
import { useLanguage } from '../contexts/LanguageContext';
import { isChildInFamily, checkFamilyAccess } from '../utils/familyPermissionUtils';
import { getPermissionKeyFromNav } from '../utils/permissionMapping';

interface CustomerSidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  membershipTier: string;
  customerId?: string;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onHoverChange?: (isHovered: boolean) => void; // NEW: Callback for hover state
  onRequestFamilyPermission?: (sectionId: string, permissionKey: string, permissionName: string) => void; // NEW: Family permission request callback
}

export function CustomerSidebar({ activeSection, onSectionChange, membershipTier, customerId, isCollapsed, onToggleCollapse, onHoverChange, onRequestFamilyPermission }: CustomerSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [internalCollapsed] = useState(true); // Sidebar starts collapsed, expands on hover
  const { t } = useLanguage();
  
  // Notify parent when hover state changes
  const handleMouseEnter = () => {
    setIsHovered(true);
    onHoverChange?.(true);
  };
  
  const handleMouseLeave = () => {
    setIsHovered(false);
    onHoverChange?.(false);
  };

  const getTierColor = () => {
    switch (membershipTier) {
      case 'elite': return '#1F2937';
      case 'emerald': return '#047857';
      case 'gold': return '#D4AF37';
      default: return '#6B7280';
    }
  };

  const allMenuItems = [
    {
      id: 'overview',
      label: t('nav.overview'),
      icon: Home,
      description: t('nav.overview.desc')
    },
    {
      id: 'membership',
      label: 'Membership',
      icon: Award,
      description: 'Mitgliedschaft verwalten'
    },
    {
      id: 'banking',
      label: t('nav.banking'),
      icon: CreditCard,
      description: t('nav.banking.desc')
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
      id: 'savings',
      label: t('nav.savings'),
      icon: PiggyBank,
      description: t('nav.savings.desc')
    },
    {
      id: 'crypto',
      label: t('nav.crypto'),
      icon: TrendingUp,
      description: t('nav.crypto.desc')
    },
    {
      id: 'houses',
      label: t('nav.houses'),
      icon: Building2,
      description: t('nav.houses.desc')
    },
    {
      id: 'bonitat',
      label: t('nav.bonitat'),
      icon: BarChart3,
      description: t('nav.bonitat.desc')
    },
    {
      id: 'datasharing',
      label: t('nav.datasharing'),
      icon: Shield,
      description: t('nav.datasharing.desc')
    },
    {
      id: 'family',
      label: t('nav.family'),
      icon: Users,
      description: t('nav.family.desc'),
      eliteOnly: true // Only for ELITE customers
    },
    {
      id: 'philanthropy',
      label: t('nav.philanthropy'),
      icon: Heart,
      description: t('nav.philanthropy.desc'),
      eliteOnly: true // Only for ELITE customers
    },
    {
      id: 'documents',
      label: t('nav.documents'),
      icon: FileText,
      description: t('nav.documents.desc')
    }
  ];

  // Filter menu items based on membership tier
  const menuItems = allMenuItems.filter(item => {
    // If item requires ELITE tier and customer is not ELITE, hide it
    if (item.eliteOnly && membershipTier !== 'elite') {
      return false;
    }
    return true;
  });

  // Check if section is locked due to cancelled membership
  const isSectionLocked = (sectionId: string): boolean => {
    if (!customerId) return false;
    
    const cancelStorageKey = `membership_cancelled_${customerId}`;
    const stored = localStorage.getItem(cancelStorageKey);
    if (stored) {
      const data = JSON.parse(stored);
      if (data.cancelled === true && sectionId !== 'history' && sectionId !== 'documents' && sectionId !== 'membership') {
        return true;
      }
    }
    return false;
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-20 left-4 z-50 p-2 bg-white rounded-lg shadow-lg border"
        style={{ borderColor: getTierColor() }}
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={cn(
          "fixed left-0 z-40 bg-[#0C2D2D] border-r border-[#1A4D4D]/30 flex flex-col transition-all duration-300",
          (internalCollapsed && !isHovered) ? "w-20" : "w-80",
          "lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
        style={{ top: '88px', bottom: 0 }}
      >
        <nav className={cn(
          "flex-1 overflow-y-auto transition-all duration-300 space-y-1 py-4",
          (internalCollapsed && !isHovered) ? "px-2" : "px-4"
        )}>
          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              const isLocked = isSectionLocked(item.id);
              const permissionKey = getPermissionKeyFromNav(item.id);
              const familyAccess = customerId ? checkFamilyAccess(customerId, permissionKey) : { allowed: true };
              const isFamilyLocked = !familyAccess.allowed;
              
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (!isLocked) {
                      if (familyAccess.allowed) {
                        onSectionChange(item.id);
                        setIsOpen(false);
                      } else {
                        // Family permission denied - trigger request dialog
                        if (onRequestFamilyPermission && permissionKey) {
                          onRequestFamilyPermission(item.id, permissionKey, item.label);
                        }
                      }
                    }
                  }}
                  disabled={isLocked}
                  className={cn(
                    "w-full flex items-center gap-3 rounded-lg transition-all",
                    (internalCollapsed && !isHovered) ? "px-3 py-3 justify-center" : "px-4 py-3",
                    isActive 
                      ? "bg-[#D4AF37] text-[#0C2D2D] shadow-lg" 
                      : "text-gray-300 hover:bg-[#1A4D4D]/40",
                    isLocked ? "opacity-50 cursor-not-allowed hover:bg-transparent" : "",
                    isFamilyLocked ? "opacity-70 hover:opacity-100" : ""
                  )}
                  title={(internalCollapsed && !isHovered) ? item.label : undefined}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  {(!internalCollapsed || isHovered) && (
                    <div className="flex-1 text-left">
                      <div className="flex items-center gap-2">
                        <p className={cn(
                          "font-medium text-sm",
                          isActive ? "text-[#0C2D2D]" : "text-white"
                        )}>{item.label}</p>
                        {(isLocked || isFamilyLocked) && (
                          <Lock className="h-3.5 w-3.5 flex-shrink-0 text-red-400" />
                        )}
                      </div>
                      <p className={cn(
                        "text-xs",
                        isActive ? "text-[#0C2D2D]/70" : "text-gray-400"
                      )}>
                        {isFamilyLocked ? familyAccess.reason : item.description}
                      </p>
                    </div>
                  )}
                  {(isLocked || isFamilyLocked) && (internalCollapsed && !isHovered) && (
                    <Lock className="h-4 w-4 absolute -top-1 -right-1 text-red-400" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {(!internalCollapsed || isHovered) && (
          <div className="p-4 border-t border-[#1A4D4D]/30">
            <div className="p-4 bg-[#1A4D4D]/40 rounded-lg">
              <p className="text-xs text-gray-400">EUROVIA PRIVATE BANK</p>
              <p className="text-sm font-medium mt-1 text-white">{t('misc.secureEncrypted')}</p>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}