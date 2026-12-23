import { useI18n } from '../../i18n';
import { fitNotes as es } from '../../i18n/fitNotes.es';
import { fitNotes as en } from '../../i18n/fitNotes.en';

// Imported only inside the private development entry.
export function useFitCopy() {
  return useI18n().language === 'en' ? en : es;
}
