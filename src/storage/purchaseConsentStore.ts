import AsyncStorage from '@react-native-async-storage/async-storage';
import { createPurchaseConsent } from './purchaseConsent';

export const purchaseConsent = createPurchaseConsent(AsyncStorage);
