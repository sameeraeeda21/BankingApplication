// ─── Shared validation utilities for NovaBank ────────────────────────────────

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePhone(phone) {
  // 7–15 digits, optional leading +
  return /^\+?[0-9]{7,15}$/.test(phone.trim());
}

export function validateUsername(username) {
  // 3–30 chars, alphanumeric + underscore
  return /^[a-zA-Z0-9_]{3,30}$/.test(username.trim());
}

export function validatePassword(password) {
  // At least 6 chars
  return password.length >= 6;
}

export function validateAccountNo(accountNo) {
  // At least 4 chars, alphanumeric
  return /^[a-zA-Z0-9]{4,20}$/.test(accountNo.trim());
}

export function validateBranchCode(code) {
  // 2–10 uppercase alphanumeric
  return /^[A-Z0-9]{2,10}$/.test(code.trim());
}

export function validatePositiveAmount(amount) {
  const n = Number(amount);
  return !isNaN(n) && n > 0;
}

/**
 * Returns a validation error string or "" if OK.
 * transferAmount: number string
 * availableBalance: number (current balance)
 * minimumBalance: number (minimum that must stay, default 0)
 */
export function validateTransferAmount(transferAmount, availableBalance, minimumBalance = 0) {
  const amt = Number(transferAmount);
  if (isNaN(amt) || amt <= 0) return "Amount must be greater than 0.";
  const afterTransfer = availableBalance - amt;
  if (afterTransfer < minimumBalance) {
    const maxAllowed = availableBalance - minimumBalance;
    if (maxAllowed <= 0) return `Insufficient balance. Your balance (₹${Number(availableBalance).toFixed(2)}) is at or below the minimum required (₹${Number(minimumBalance).toFixed(2)}).`;
    return `Insufficient balance. Maximum you can transfer is ₹${maxAllowed.toFixed(2)} (keeping minimum balance of ₹${Number(minimumBalance).toFixed(2)}).`;
  }
  return "";
}

export function validateWithdrawAmount(withdrawAmount, availableBalance, minimumBalance = 0) {
  const amt = Number(withdrawAmount);
  if (isNaN(amt) || amt <= 0) return "Amount must be greater than 0.";
  const afterWithdraw = availableBalance - amt;
  if (afterWithdraw < minimumBalance) {
    const maxAllowed = availableBalance - minimumBalance;
    if (maxAllowed <= 0) return `Insufficient balance. Your balance (₹${Number(availableBalance).toFixed(2)}) is at or below the minimum required (₹${Number(minimumBalance).toFixed(2)}).`;
    return `Insufficient balance. Maximum you can withdraw is ₹${maxAllowed.toFixed(2)}.`;
  }
  return "";
}
