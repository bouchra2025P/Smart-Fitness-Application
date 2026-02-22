// Simple balance management using localStorage
// This simulates blockchain transactions for demo purposes

const BALANCE_KEY = 'fitx_balance';
const INITIAL_BALANCE = 1000; // Starting balance

export function getLocalBalance(): number {
    if (typeof window === 'undefined') return INITIAL_BALANCE;

    const stored = localStorage.getItem(BALANCE_KEY);
    if (stored === null) {
        localStorage.setItem(BALANCE_KEY, INITIAL_BALANCE.toString());
        return INITIAL_BALANCE;
    }
    return parseFloat(stored);
}

export function setLocalBalance(amount: number): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(BALANCE_KEY, amount.toString());

    // Dispatch custom event to notify other components
    window.dispatchEvent(new CustomEvent('balanceUpdate', { detail: amount }));
}

export function deductBalance(amount: number): boolean {
    const currentBalance = getLocalBalance();
    if (currentBalance < amount) {
        return false; // Insufficient funds
    }
    setLocalBalance(currentBalance - amount);
    return true;
}

export function addBalance(amount: number): void {
    const currentBalance = getLocalBalance();
    setLocalBalance(currentBalance + amount);
}

export function resetBalance(): void {
    setLocalBalance(INITIAL_BALANCE);
}
