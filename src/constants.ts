import { CategoryType } from './types';

export const CATEGORIES: { id: CategoryType; color: string; bgClass: string; label: string; hex: string }[] = [
  { id: 'none', color: 'bg-white/20', bgClass: 'bg-white/[0.03]', label: 'Unplanned', hex: '#64748b' },
  { id: 'focus', color: 'bg-[#cfb991]', bgClass: 'bg-[#cfb991]/10 border-[#cfb991]/30', label: 'Study/Work', hex: '#cfb991' },
  { id: 'prayer', color: 'bg-[#899ca1]', bgClass: 'bg-[#899ca1]/10 border-[#899ca1]/30', label: 'Prayer/Soul', hex: '#899ca1' },
  { id: 'family', color: 'bg-[#a38699]', bgClass: 'bg-[#a38699]/10 border-[#a38699]/30', label: 'Family/Social', hex: '#a38699' },
  { id: 'care', color: 'bg-[#738775]', bgClass: 'bg-[#738775]/10 border-[#738775]/30', label: 'Self Care', hex: '#738775' },
  { id: 'leisure', color: 'bg-[#a89d95]', bgClass: 'bg-[#a89d95]/10 border-[#a89d95]/30', label: 'Leisure', hex: '#a89d95' },
  { id: 'waste', color: 'bg-[#8B0000]', bgClass: 'bg-[#8B0000]/10 border-[#8B0000]/30', label: 'Time Wasted', hex: '#8B0000' },
  { id: 'urgent', color: 'bg-[#B06F5C]', bgClass: 'bg-[#B06F5C]/10 border-[#B06F5C]/30', label: 'Urgent', hex: '#B06F5C' },
];
