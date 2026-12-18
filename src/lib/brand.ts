import { store } from './browser';

/** Company details entered once and filled into the other tools. Stored only in this browser. */
export interface Brand {
  name: string; person: string; role: string; offer: string; area: string;
  street: string; number: string; zip: string; city: string; country: string;
  phone: string; email: string; website: string; iban: string;
  color: string; logo: string; logoUrl: string;
}
export const emptyBrand: Brand = { name: '', person: '', role: '', offer: '', area: '', street: '', number: '', zip: '', city: '', country: 'CH', phone: '', email: '', website: '', iban: '', color: '', logo: '', logoUrl: '' };
export const getBrand = (): Brand => ({ ...emptyBrand, ...store.get<Partial<Brand>>('brand', {}) });
export const hasBrand = () => Object.entries(store.get<Partial<Brand>>('brand', {})).some(([k, v]) => k !== 'country' && !!v);
