import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: string = 'INR'): string {
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `₹${amount.toLocaleString('en-IN')}`;
  }
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(date);
}

export function calculatePriorityScore(
  user1Rating?: { desire: number; urgency: number; excitement: number },
  user2Rating?: { desire: number; urgency: number; excitement: number }
) {
  const calcScore = (r: { desire: number; urgency: number; excitement: number }) => {
    // S = (0.5 * Desire) + (0.3 * Urgency) + (0.2 * Excitement)
    return 0.5 * r.desire + 0.3 * r.urgency + 0.2 * r.excitement;
  };

  const user1Score = user1Rating ? Number(calcScore(user1Rating).toFixed(2)) : null;
  const user2Score = user2Rating ? Number(calcScore(user2Rating).toFixed(2)) : null;

  let combinedScore: number | null = null;
  if (user1Score !== null && user2Score !== null) {
    combinedScore = Number(((user1Score + user2Score) / 2).toFixed(2));
  }

  let classification: 'low' | 'medium' | 'high' | 'very_high' | null = null;
  const targetScore = combinedScore ?? user1Score ?? user2Score;

  if (targetScore !== null) {
    if (targetScore >= 4.0) classification = 'very_high';
    else if (targetScore >= 3.0) classification = 'high';
    else if (targetScore >= 2.0) classification = 'medium';
    else classification = 'low';
  }

  return {
    user1Score,
    user2Score,
    combinedScore,
    classification,
    isComplete: user1Score !== null && user2Score !== null
  };
}
