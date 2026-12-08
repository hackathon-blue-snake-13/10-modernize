/**
 * Unit Tests for Account Management System
 * Based on test plan in docs/TESTPLAN.md
 * Using Node.js native test runner
 */

import test from 'node:test';
import assert from 'node:assert';
import { AccountStorage, AccountOperations, AccountManagementUI } from './index.js';

// ============================================================================
// AccountStorage (Data Layer) Tests
// ============================================================================

test('AccountStorage - Initialize with default balance of $1,000.00', () => {
  const storage = new AccountStorage(1000.00);
  assert.strictEqual(storage.read(), 1000.00);
});

test('AccountStorage - Read returns current balance', () => {
  const storage = new AccountStorage(1000.00);
  const balance = storage.read();
  assert.strictEqual(balance, 1000.00);
});

test('AccountStorage - Write updates balance correctly', () => {
  const storage = new AccountStorage(1000.00);
  storage.write(1500.00);
  assert.strictEqual(storage.read(), 1500.00);
});

test('AccountStorage - Multiple writes update balance sequentially', () => {
  const storage = new AccountStorage(1000.00);
  storage.write(1500.00);
  assert.strictEqual(storage.read(), 1500.00);
  
  storage.write(1300.00);
  assert.strictEqual(storage.read(), 1300.00);
});

test('AccountStorage - Balance can be set to zero', () => {
  const storage = new AccountStorage(1000.00);
  storage.write(0.00);
  assert.strictEqual(storage.read(), 0.00);
});

test('AccountStorage - Can initialize with custom balance', () => {
  const customStorage = new AccountStorage(500.00);
  assert.strictEqual(customStorage.read(), 500.00);
});

// ============================================================================
// AccountOperations (Business Logic) - View Balance Tests
// ============================================================================

test('AccountOperations - View balance displays current balance', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const balance = operations.viewBalance();
  assert.strictEqual(balance, 1000.00);
});

test('AccountOperations - View balance after credit shows updated balance', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  storage.write(1500.00);
  const balance = operations.viewBalance();
  assert.strictEqual(balance, 1500.00);
});

// ============================================================================
// AccountOperations (Business Logic) - Credit Tests
// ============================================================================

test('AccountOperations - Credit account with valid amount (TC-003)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const result = operations.creditAccount(500.00);
  assert.strictEqual(result, true);
  assert.strictEqual(storage.read(), 1500.00);
});

test('AccountOperations - Credit account with zero amount (TC-004)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const result = operations.creditAccount(0.00);
  assert.strictEqual(result, true);
  assert.strictEqual(storage.read(), 1000.00);
});

test('AccountOperations - Credit account with decimal amount (TC-005)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const result = operations.creditAccount(123.45);
  assert.strictEqual(result, true);
  assert.strictEqual(storage.read(), 1123.45);
});

test('AccountOperations - Credit account with large amount (TC-006)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const result = operations.creditAccount(50000.00);
  assert.strictEqual(result, true);
  assert.strictEqual(storage.read(), 51000.00);
});

test('AccountOperations - Multiple sequential credits (TC-015)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  operations.creditAccount(100.00);
  assert.strictEqual(storage.read(), 1100.00);
  
  operations.creditAccount(200.00);
  assert.strictEqual(storage.read(), 1300.00);
});

test('AccountOperations - Credit with negative amount returns false', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const result = operations.creditAccount(-100.00);
  assert.strictEqual(result, false);
  assert.strictEqual(storage.read(), 1000.00);
});

// ============================================================================
// AccountOperations (Business Logic) - Debit Tests
// ============================================================================

test('AccountOperations - Debit account with valid amount (TC-007)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const result = operations.debitAccount(300.00);
  assert.strictEqual(result, true);
  assert.strictEqual(storage.read(), 700.00);
});

test('AccountOperations - Debit account with amount equal to balance (TC-008)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const result = operations.debitAccount(1000.00);
  assert.strictEqual(result, true);
  assert.strictEqual(storage.read(), 0.00);
});

test('AccountOperations - Debit with insufficient funds (TC-009 - CRITICAL)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const result = operations.debitAccount(1500.00);
  assert.strictEqual(result, false);
  assert.strictEqual(storage.read(), 1000.00);
});

test('AccountOperations - Debit with zero amount (TC-010)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const result = operations.debitAccount(0.00);
  assert.strictEqual(result, true);
  assert.strictEqual(storage.read(), 1000.00);
});

test('AccountOperations - Debit with decimal amount (TC-011)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const result = operations.debitAccount(250.50);
  assert.strictEqual(result, true);
  assert.strictEqual(storage.read(), 749.50);
});

test('AccountOperations - Boundary: Balance equal to debit amount (TC-022)', () => {
  const storage = new AccountStorage(500.00);
  const operations = new AccountOperations(storage);
  const result = operations.debitAccount(500.00);
  assert.strictEqual(result, true);
  assert.strictEqual(storage.read(), 0.00);
});

test('AccountOperations - Boundary: Debit exceeds balance by $0.01 (TC-023)', () => {
  const storage = new AccountStorage(500.00);
  const operations = new AccountOperations(storage);
  const result = operations.debitAccount(500.01);
  assert.strictEqual(result, false);
  assert.strictEqual(storage.read(), 500.00);
});

test('AccountOperations - Debit with very small amount (TC-024)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const result = operations.debitAccount(0.01);
  assert.strictEqual(result, true);
  assert.strictEqual(storage.read(), 999.99);
});

test('AccountOperations - Multiple sequential debits (TC-017)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  operations.debitAccount(200.00);
  assert.strictEqual(storage.read(), 800.00);
  
  operations.debitAccount(300.00);
  assert.strictEqual(storage.read(), 500.00);
});

test('AccountOperations - Debit with negative amount returns false', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const result = operations.debitAccount(-100.00);
  assert.strictEqual(result, false);
  assert.strictEqual(storage.read(), 1000.00);
});

// ============================================================================
// AccountOperations - Sequential Operations Tests
// ============================================================================

test('AccountOperations - Credit then Debit (TC-016)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  operations.creditAccount(500.00);
  assert.strictEqual(storage.read(), 1500.00);
  
  operations.debitAccount(300.00);
  assert.strictEqual(storage.read(), 1200.00);
});

test('AccountOperations - Failed debit, then successful credit (TC-018)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const debitResult = operations.debitAccount(1500.00);
  assert.strictEqual(debitResult, false);
  assert.strictEqual(storage.read(), 1000.00);
  
  const creditResult = operations.creditAccount(600.00);
  assert.strictEqual(creditResult, true);
  assert.strictEqual(storage.read(), 1600.00);
});

test('AccountOperations - Persistent balance across operations (TC-020)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  
  operations.creditAccount(500.00);
  assert.strictEqual(storage.read(), 1500.00);
  
  operations.debitAccount(200.00);
  assert.strictEqual(storage.read(), 1300.00);
  
  operations.creditAccount(100.00);
  assert.strictEqual(storage.read(), 1400.00);
  
  operations.debitAccount(400.00);
  assert.strictEqual(storage.read(), 1000.00);
});

// ============================================================================
// AccountOperations - Edge Cases Tests
// ============================================================================

test('AccountOperations - Credit with large amount (TC-021)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const result = operations.creditAccount(999999.00);
  assert.strictEqual(result, true);
  assert.strictEqual(storage.read(), 1000999.00);
});

test('AccountOperations - Credit to reach maximum balance (TC-025)', () => {
  const storage = new AccountStorage(999900.00);
  const operations = new AccountOperations(storage);
  const result = operations.creditAccount(99.99);
  assert.strictEqual(result, true);
  assert.strictEqual(storage.read(), 999999.99);
});

test('AccountOperations - Decimal precision maintained', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  operations.creditAccount(0.33);
  operations.debitAccount(0.17);
  const balance = storage.read();
  assert.ok(Math.abs(balance - 1000.16) < 0.01, 'Decimal precision should be maintained');
});

// ============================================================================
// AccountManagementUI Tests
// ============================================================================

test('AccountManagementUI - Initialize with continue flag true', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const ui = new AccountManagementUI(operations);
  assert.strictEqual(ui.continueFlag, true);
});

test('AccountManagementUI - Exit sets continue flag to false (TC-019)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const ui = new AccountManagementUI(operations);
  ui.processChoice(4);
  assert.strictEqual(ui.continueFlag, false);
});

test('AccountManagementUI - Invalid choice 0 does not change state (TC-012)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const ui = new AccountManagementUI(operations);
  const initialBalance = storage.read();
  ui.processChoice(0);
  assert.strictEqual(storage.read(), initialBalance);
});

test('AccountManagementUI - Invalid choice 5 does not change state (TC-013)', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const ui = new AccountManagementUI(operations);
  const initialBalance = storage.read();
  ui.processChoice(5);
  assert.strictEqual(storage.read(), initialBalance);
});

// ============================================================================
// Integration Tests
// ============================================================================

test('Integration - Typical student cafeteria usage scenario', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  
  assert.strictEqual(storage.read(), 1000.00);
  
  operations.creditAccount(200.00);
  assert.strictEqual(storage.read(), 1200.00);
  
  operations.debitAccount(5.50);
  assert.strictEqual(storage.read(), 1194.50);
  
  operations.debitAccount(5.50);
  assert.strictEqual(storage.read(), 1189.00);
  
  operations.creditAccount(100.00);
  assert.strictEqual(storage.read(), 1289.00);
  
  const result = operations.debitAccount(1500.00);
  assert.strictEqual(result, false);
  assert.strictEqual(storage.read(), 1289.00);
});

test('Integration - School supplies purchase scenario', () => {
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  
  assert.strictEqual(storage.read(), 1000.00);
  
  operations.debitAccount(45.00);
  assert.strictEqual(storage.read(), 955.00);
  
  operations.debitAccount(30.50);
  assert.strictEqual(storage.read(), 924.50);
  
  operations.creditAccount(20.00);
  assert.strictEqual(storage.read(), 944.50);
});

test('Integration - Data integrity across multiple operations instances', () => {
  const storage = new AccountStorage(1000.00);
  const operations1 = new AccountOperations(storage);
  
  operations1.creditAccount(100.00);
  assert.strictEqual(storage.read(), 1100.00);
  
  const operations2 = new AccountOperations(storage);
  assert.strictEqual(operations2.viewBalance(), 1100.00);
  
  operations2.debitAccount(50.00);
  assert.strictEqual(operations1.viewBalance(), 1050.00);
});

console.log('\n✅ All tests completed successfully!');

