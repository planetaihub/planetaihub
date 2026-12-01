export type PayoutMethodId = 'ach' | 'wise' | 'paypal' | 'stripe' | 'swift';

export interface PayoutMethodOption {
  id: PayoutMethodId;
  label: string;
  defaultFeePct: string;
  invoiceNoteHint: string;
}

export const DEFAULT_PAYOUT_METHOD_ID: PayoutMethodId = 'ach';

export const GLOBAL_PAYOUT_METHODS: PayoutMethodOption[] = [
  {
    id: 'ach',
    label: 'ACH / Direct Deposit (US / Local Bank)',
    defaultFeePct: '0',
    invoiceNoteHint: 'Payable via ACH / Direct Deposit (US / Local Bank).',
  },
  {
    id: 'wise',
    label: 'Wise (Multi-Currency Transfer)',
    defaultFeePct: '2',
    invoiceNoteHint: 'Payable via Wise (Multi-Currency Transfer).',
  },
  {
    id: 'paypal',
    label: 'PayPal',
    defaultFeePct: '4.4',
    invoiceNoteHint: 'Payable via PayPal.',
  },
  {
    id: 'stripe',
    label: 'Stripe / Stripe Connect',
    defaultFeePct: '2.9',
    invoiceNoteHint: 'Payable via Stripe / Stripe Connect.',
  },
  {
    id: 'swift',
    label: 'SWIFT / International Wire',
    defaultFeePct: '1.5',
    invoiceNoteHint: 'Payable via SWIFT / International Wire.',
  },
];

export function getPayoutMethodById(id?: string): PayoutMethodOption {
  return (
    GLOBAL_PAYOUT_METHODS.find((method) => method.id === id) ||
    GLOBAL_PAYOUT_METHODS[0]
  );
}
