export interface PaymentCard {
  nameOnCard: string;
  cardNumber: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
}

/**
 * Fake payment card for the practice site's payment form. The form does not
 * validate the card and no real charge happens. 4111111111111111 is a
 * well-known public test number. The expiry year is computed at call time
 * (current year + 3) so the card never expires.
 */
export function createPaymentCard(overrides: Partial<PaymentCard> = {}): PaymentCard {
  return {
    nameOnCard: 'PW Test Card',
    cardNumber: '4111111111111111',
    cvc: '123',
    expiryMonth: '12',
    expiryYear: String(new Date().getFullYear() + 3),
    ...overrides,
  };
}
