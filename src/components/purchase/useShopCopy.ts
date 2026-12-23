import { useI18n } from '../../i18n';
import { shop as es } from '../../i18n/shop.es';
import { shop as en } from '../../i18n/shop.en';
export const useShopCopy = () => (useI18n().language === 'en' ? en : es);
