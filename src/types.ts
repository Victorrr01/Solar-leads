export interface Lead {
  id: string;
  timestamp: string;
  zipCode: string;
  city: string;
  state: string;
  utilityProvider: string;
  monthlyBill: number;
  shadeLevel: 'sunny' | 'partial' | 'shady';
  ownsHome: boolean;
  homeType: 'single-family' | 'townhouse' | 'multi-family';
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  tcpaConsented: boolean;
  tcpaConsentText: string;
}

export type FormStep = 'location' | 'utility-shade' | 'home-owner' | 'contact' | 'success';

export interface UtilityData {
  provider: string;
  avgRateKwh: number;
}

export interface ZipMapping {
  city: string;
  state: string;
  utilities: UtilityData[];
}
