export function isFinancialSms(body: string): boolean {
  const text = body.toLowerCase();

  const financialKeywords = [
    // Spend Keywords
    'spent',
    'debit',
    'charged',
    'swiped',
    'payment of',
    'transaction of',
    'txn',
    'transaction',
    // Credit Keywords
    'credited',
    'received',
    'deposited',
    'refunded',
    'added to',
    // Statement Keywords
    'statement generated',
    'total amt due',
    'min amt due',
    'due date',
    'outstanding',
    'bill generated',
  ];

  return financialKeywords.some(keyword => text.includes(keyword));
}

// Simple helper to extract amount if present in the SMS body
export function extractAmount(body: string): string | null {
  // Regex to match Indian Rupees and generic amounts like Rs. 500, INR 1,234.50, ₹10,000
  const amountRegex = /(?:Rs\.?|INR|₹)\s*([\d,]+(?:\.\d{2})?)/i;
  const match = body.match(amountRegex);
  if (match && match[1]) {
    // Add Rupee symbol for uniform presentation
    return `₹${match[1]}`;
  }
  return null;
}
