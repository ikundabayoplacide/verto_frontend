import {
  FiActivity, FiAward, FiBarChart2, FiBriefcase, FiDollarSign,
  FiFileText, FiGlobe, FiLayers, FiPieChart, FiShield,
  FiTarget, FiTrendingUp, FiUsers,
} from 'react-icons/fi';

export type Capability = { label: string; icon?: string; logo?: string };

export const CAPABILITY_ICONS = [
  { value: 'growth', label: 'Growth', Icon: FiTrendingUp },
  { value: 'capital', label: 'Capital', Icon: FiDollarSign },
  { value: 'business', label: 'Business', Icon: FiBriefcase },
  { value: 'people', label: 'Investors & partnerships', Icon: FiUsers },
  { value: 'chart', label: 'Markets & analysis', Icon: FiBarChart2 },
  { value: 'portfolio', label: 'Portfolio', Icon: FiPieChart },
  { value: 'document', label: 'Reports & documents', Icon: FiFileText },
  { value: 'global', label: 'Global markets', Icon: FiGlobe },
  { value: 'shield', label: 'Risk & compliance', Icon: FiShield },
  { value: 'target', label: 'Strategy', Icon: FiTarget },
  { value: 'structure', label: 'Structuring', Icon: FiLayers },
  { value: 'impact', label: 'Impact & performance', Icon: FiActivity },
  { value: 'award', label: 'Readiness & standards', Icon: FiAward },
];

export function normalizeCapabilities(value: unknown): Capability[] {
  const items = Array.isArray(value) ? value : typeof value === 'string' ? value.split(',') : [];
  return items.flatMap((item): Capability[] => {
    if (typeof item === 'string') return item.trim() ? [{ label: item.trim() }] : [];
    if (item && typeof item.label === 'string') {
      return [{ label: item.label, icon: typeof item.icon === 'string' ? item.icon : '', logo: typeof item.logo === 'string' ? item.logo : '' }];
    }
    return [];
  });
}

export function defaultIcon(label: string) {
  if (/investor|engagement|partnership/i.test(label)) return 'people';
  if (/risk|compliance|protection/i.test(label)) return 'shield';
  if (/bond|capital|financ|fund|debt/i.test(label)) return 'capital';
  if (/global|border|export|international|eac/i.test(label)) return 'global';
  if (/report|document|narrative|format/i.test(label)) return 'document';
  if (/portfolio|asset|allocation/i.test(label)) return 'portfolio';
  if (/analysis|market|valuation|intelligence/i.test(label)) return 'chart';
  if (/structur|formation/i.test(label)) return 'structure';
  if (/strateg|sourcing|placement/i.test(label)) return 'target';
  if (/impact|esg|performance/i.test(label)) return 'impact';
  if (/readiness|listing|standard/i.test(label)) return 'award';
  return 'growth';
}

