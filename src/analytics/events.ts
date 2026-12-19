import { z } from 'zod';
import { TRY_ON_ERROR_CODES } from '../ai/tryOn';

// Only these fields may cross the network. Never spread a session, route or error into an event.
export const metric = z.discriminatedUnion('event', [
  z.object({ event: z.literal('app_opened') }),
  z.object({ event: z.literal('onboarding_completed') }),
  z.object({
    event: z.literal('section_viewed'),
    section: z.enum(['today', 'closet', 'style', 'try_on']),
  }),
  z.object({
    event: z.literal('garments_saved'),
    count: z.number().int().positive(),
  }),
  z.object({ event: z.literal('outfit_saved') }),
  z.object({ event: z.literal('outfit_worn') }),
  z.object({
    event: z.literal('try_on_started'),
    mode: z.enum(['manual', 'auto']),
  }),
  z.object({
    event: z.literal('try_on_slot_selected'),
    slot: z.enum(['top', 'bottom', 'shoes', 'layer']),
  }),
  z.object({
    event: z.literal('try_on_confirmed'),
    photos: z.number().int().min(2).max(13),
    looks: z.number().int().min(1).max(3),
  }),
  z.object({
    event: z.literal('try_on_stage'),
    stage: z.enum(['preparing', 'sending', 'reading']),
  }),
  z.object({ event: z.literal('try_on_result_viewed') }),
  z.object({
    event: z.literal('try_on_finished'),
    outcome: z.enum(['complete', 'partial', 'cancelled', 'failed']),
    duration: z.enum(['under_15s', '15_60s', 'over_60s']),
    error: z.enum(TRY_ON_ERROR_CODES).optional(),
  }),
  z.object({ event: z.literal('integration_check') }),
]);
export type Metric = z.infer<typeof metric>;
export type Capture = (m: Metric) => void;
