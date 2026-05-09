/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const TREATMENT_TYPE = {
  MEDICATION: 'MEDICATION',
  WELLNESS: 'WELLNESS',
} as const;

export const TREATMENT_STATUS = {
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED',
  DISCONTINUED: 'DISCONTINUED',
  ARCHIVED: 'ARCHIVED',
} as const;

export const MEDICATION_STATUS = {
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED',
  DISCONTINUED: 'DISCONTINUED',
} as const;

export const WELLNESS_STATUS = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export const REMINDER_STATUS = {
  PENDING: 'PENDING',
  TAKEN: 'TAKEN',
  SNOOZED: 'SNOOZED',
  SKIPPED: 'SKIPPED',
  IGNORED: 'IGNORED',
  EXPIRED: 'EXPIRED',
} as const;

export const MEAL_RELATION = {
  BEFORE: 'BEFORE',
  AFTER: 'AFTER',
  ANYTIME: 'ANYTIME',
} as const;

export const MOOD = {
  WORSE: 'WORSE',
  SAME: 'SAME',
  BETTER: 'BETTER',
} as const;

export const REF_TYPE = {
  MEDICATION_ITEM: 'MEDICATION_ITEM',
  WELLNESS_SESSION: 'WELLNESS_SESSION',
} as const;

export const RELATION = {
  MYSELF: 'Myself',
  SPOUSE: 'Spouse',
  CHILD: 'Child',
  PARENT: 'Parent',
  SIBLING: 'Sibling',
  OTHER: 'Other',
} as const;
