import { requireOptionalNativeModule } from 'expo';

interface GarmentLabelNative {
  isAvailable?(): boolean;
  canCutout?(): boolean;
  purchaseCutout?(uri: string): Promise<{
    uri?: string;
    color?: string;
    classifications?: unknown;
    /** The piece was photographed on a person: one cut-out per category. */
    worn?: unknown;
  }>;
  readLabel?(uri: string): Promise<string[]>;
}

// The linked Swift implementation is also gated at compile time in the pod.
export default __DEV__ || process.env.EXPO_PUBLIC_TENUE_SHOPPING_BETA === '1'
  ? requireOptionalNativeModule<GarmentLabelNative>('GarmentLabel')
  : null;
