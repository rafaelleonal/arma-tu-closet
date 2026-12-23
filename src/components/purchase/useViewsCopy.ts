import { useI18n } from '../../i18n';
import { purchaseViews as es } from '../../i18n/purchaseViews.es';
import { purchaseViews as en } from '../../i18n/purchaseViews.en';
/** Imported here and not from the main catalog, so builds without this flow leave it out. */
export const useViewsCopy = () => (useI18n().language === 'en' ? en : es);
