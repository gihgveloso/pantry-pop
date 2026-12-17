import type { Category } from './data/ingredients';

export interface Tone { bg: string; solid: string; label: string }

// Paleta tirada das ilustrações do Higgsfield: creme, terracota, cobalto, oliva, rosa retrô e mostarda.
export const CAT: Record<Category, Tone & { emojiFree: string[] }> = {
  'Hortifruti': { bg: '#F4DCCB', solid: '#C84B31', label: 'Hortifruti', emojiFree: ['tomate', 'cenoura', 'abacate'] },
  'Proteínas': { bg: '#F6D5D2', solid: '#B4505A', label: 'Proteínas', emojiFree: ['ovo', 'bife_bovino', 'camarao'] },
  'Grãos & Massas': { bg: '#F3E4BC', solid: '#A97A1C', label: 'Grãos e massas', emojiFree: ['macarrao_penne', 'pao_frances', 'arroz'] },
  'Laticínios': { bg: '#DCE5EF', solid: '#2B4C7E', label: 'Laticínios', emojiFree: ['leite', 'queijo_mussarela', 'manteiga'] },
  'Temperos & Despensa': { bg: '#E6E4CE', solid: '#4A6B4F', label: 'Temperos', emojiFree: ['azeite', 'paprica', 'molho_tomate'] },
  'Doces & Confeitaria': { bg: '#F3D6DF', solid: '#A6476F', label: 'Doces', emojiFree: ['chocolate_barra', 'doce_de_leite', 'granulado'] },
};

// Cores dos cards de receita, em rodízio (tons fortes da mesma paleta).
export const RECIPE_TONES = ['#2B4C7E', '#C84B31', '#4A7C59', '#B4505A', '#B8861F'];

type P = { size?: number };
const S = ({ size = 24, children }: P & { children: React.ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
export const IconHome = (p: P) => <S {...p}><path d="M4 11.5 12 5l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-4v-5h-5v5h-4A1.5 1.5 0 0 1 4 19z" /></S>;
export const IconGrid = (p: P) => <S {...p}><rect x="4" y="4" width="7" height="7" rx="2.5" /><rect x="13" y="4" width="7" height="7" rx="2.5" /><rect x="4" y="13" width="7" height="7" rx="2.5" /><rect x="13" y="13" width="7" height="7" rx="2.5" /></S>;
export const IconBook = (p: P) => <S {...p}><path d="M5 5.5A1.5 1.5 0 0 1 6.5 4H19v14H6.5A1.5 1.5 0 0 0 5 19.5z" /><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19" /><path d="M9 8.5h6" /></S>;
export const IconHeart = ({ size = 24, filled = false }: P & { filled?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7.3 4.2 4.2 0 0 1 19.5 10C19.5 15.6 12 20 12 20z" />
  </svg>
);
export const IconBack = (p: P) => <S {...p}><path d="M15 5l-7 7 7 7" /></S>;
export const IconSearch = (p: P) => <S {...p}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></S>;
export const IconClock = (p: P) => <S {...p}><circle cx="12" cy="12" r="8" /><path d="M12 8v4.5l3 2" /></S>;
export const IconUsers = (p: P) => <S {...p}><circle cx="9" cy="9" r="3.2" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0" /><path d="M16 6.2a3 3 0 0 1 0 5.6M18 19a5 5 0 0 0-2.6-4.4" /></S>;
export const IconSpark = (p: P) => <S {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" /></S>;
export const IconTrash = (p: P) => <S {...p}><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" /></S>;
