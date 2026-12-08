# Mergington High School - Account Management System Test Plan

## 📋 Overview

This comprehensive test plan outlines all test cases required to validate the COBOL Account Management System before modernization to Node.js. The test cases cover all business logic, edge cases, and user interactions.

**Test Scope:** Account balance management (View, Credit, Debit operations)  
**Test Environment:** COBOL runtime environment  
**Initial Account Balance:** $1,000.00

---

## Test Cases

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-001 | Display main menu successfully | Application started | 1. Run the application | Menu displays with 4 options (View Balance, Credit Account, Debit Account, Exit) | | | |
| TC-002 | View current account balance | Application running, balance = $1,000.00 | 1. Select option 1 (View Balance) | Display "Current balance: 1000.00" | | | |
| TC-003 | Credit account with valid amount | Application running, balance = $1,000.00 | 1. Select option 2 (Credit Account) 2. Enter amount: 500.00 | Display "Amount credited. New balance: 1500.00" | | | |
| TC-004 | Credit account with zero amount | Application running, balance = $1,000.00 | 1. Select option 2 (Credit Account) 2. Enter amount: 0.00 | Display "Amount credited. New balance: 1000.00" | | | |
| TC-005 | Credit account with decimal amount | Application running, balance = $1,000.00 | 1. Select option 2 (Credit Account) 2. Enter amount: 123.45 | Display "Amount credited. New balance: 1123.45" | | | |
| TC-006 | Credit account with large amount | Application running, balance = $1,000.00 | 1. Select option 2 (Credit Account) 2. Enter amount: 50000.00 | Display "Amount credited. New balance: 51000.00" | | | |
| TC-007 | Debit account with valid amount (sufficient funds) | Application running, balance = $1,000.00 | 1. Select option 3 (Debit Account) 2. Enter amount: 300.00 | Display "Amount debited. New balance: 700.00" | | | |
| TC-008 | Debit account with amount equal to balance | Application running, balance = $1,000.00 | 1. Select option 3 (Debit Account) 2. Enter amount: 1000.00 | Display "Amount debited. New balance: 0.00" | | | |
| TC-009 | Debit account with insufficient funds | Application running, balance = $1,000.00 | 1. Select option 3 (Debit Account) 2. Enter amount: 1500.00 | Display "Insufficient funds for this debit." Balance remains: 1000.00 | | | |
| TC-010 | Debit account with zero amount | Application running, balance = $1,000.00 | 1. Select option 3 (Debit Account) 2. Enter amount: 0.00 | Display "Amount debited. New balance: 1000.00" | | | |
| TC-011 | Debit account with decimal amount | Application running, balance = $1,000.00 | 1. Select option 3 (Debit Account) 2. Enter amount: 250.50 | Display "Amount debited. New balance: 749.50" | | | |
| TC-012 | Invalid menu choice - option 0 | Application running, menu displayed | 1. Enter: 0 | Display "Invalid choice, please select 1-4." Menu redisplays | | | |
| TC-013 | Invalid menu choice - option 5 | Application running, menu displayed | 1. Enter: 5 | Display "Invalid choice, please select 1-4." Menu redisplays | | | |
| TC-014 | Invalid menu choice - non-numeric | Application running, menu displayed | 1. Enter: A | Behavior depends on COBOL input handling (may error or reprompt) | | | |
| TC-015 | Sequential operations - Multiple credits | Application running, balance = $1,000.00 | 1. Select option 2, enter 100.00 2. Select option 2, enter 200.00 3. Select option 1 | Display balance progression: 1100.00 → 1300.00 | | | |
| TC-016 | Sequential operations - Credit then Debit | Application running, balance = $1,000.00 | 1. Select option 2, enter 500.00 2. Select option 3, enter 300.00 | Balances: 1500.00 → 1200.00 | | | |
| TC-017 | Sequential operations - Multiple debits | Application running, balance = $1,000.00 | 1. Select option 3, enter 200.00 2. Select option 3, enter 300.00 3. Select option 1 | Display balance progression: 800.00 → 500.00 | | | |
| TC-018 | Debit attempt with insufficient funds, then successful credit | Application running, balance = $1,000.00 | 1. Select option 3, enter 1500.00 (fails) 2. Select option 2, enter 600.00 3. Select option 1 | First debit fails, then credit succeeds to 1600.00 | | | |
| TC-019 | Exit application via menu option 4 | Application running, menu displayed | 1. Select option 4 | Display "Exiting the program. Goodbye!" and application terminates | | | |
| TC-020 | Persistent balance across operations | Application running, initial balance = $1,000.00 | 1. Credit 500.00 (balance now 1500.00) 2. View balance 3. Debit 200.00 (balance now 1300.00) 4. View balance | Each operation uses the updated balance from previous operation | | | |
| TC-021 | Credit with maximum safe amount | Application running, balance = $1,000.00 | 1. Select option 2 2. Enter amount: 999999.00 | Display "Amount credited. New balance: 1000999.00" or handle overflow | | | High risk - tests system limits |
| TC-022 | Boundary test - Balance just above minimum for debit | Application running, balance = $500.00 | 1. Select option 3, enter 500.00 | Display "Amount debited. New balance: 0.00" | | | |
| TC-023 | Boundary test - Balance just below required for debit | Application running, balance = $500.00 | 1. Select option 3, enter 500.01 | Display "Insufficient funds for this debit." | | | |
| TC-024 | Debit with very small amount | Application running, balance = $1,000.00 | 1. Select option 3, enter 0.01 | Display "Amount debited. New balance: 999.99" | | | |
| TC-025 | Credit account to reach $999,999.99 | Application running, balance = $999,900.00 | 1. Select option 2, enter 99.99 | Display "Amount credited. New balance: 999999.99" | | | |

---

## Test Execution Notes

### Pre-Test Requirements
- COBOL compiler and runtime environment configured
- Test data initialized with account balance = $1,000.00
- Test environment isolated from production data

### Test Environment Reset
After each test case that modifies balance:
- Restart application to reset balance to $1,000.00
- OR implement data reset mechanism

### Pass/Fail Criteria
- **PASS:** Actual Result matches Expected Result exactly
- **FAIL:** Actual Result differs from Expected Result
- **BLOCKED:** Cannot execute due to environment issues

### High Priority Test Cases
- TC-007 (Valid debit)
- TC-009 (Insufficient funds - critical business rule)
- TC-003 (Valid credit)
- TC-020 (Balance persistence)

### Edge Cases & Risk Areas
- **Boundary Values:** Zero amounts, exact balance matches, maximum values
- **Data Integrity:** Balance persists correctly across multiple operations
- **Business Rules:** Overdraft prevention is enforced
- **Error Handling:** Invalid inputs handled gracefully

---

## Test Execution Summary

| Category | Total | Passed | Failed | Blocked |
|----------|-------|--------|--------|---------|
| Positive Tests | 11 | | | |
| Negative Tests | 7 | | | |
| Boundary Tests | 4 | | | |
| Integration Tests | 3 | | | |
| **TOTAL** | **25** | | | |

---

## Notes for Node.js Modernization

When converting this application to Node.js:
1. These test cases should be converted to automated unit tests (using Jest, Mocha, etc.)
2. Add database persistence tests (data should survive application restart)
3. Add concurrent user/multi-session tests
4. Add authentication and authorization tests
5. Add API endpoint tests (if using REST API)
6. Add input validation tests for edge cases
7. Consider adding performance/load tests

---

**Test Plan Version:** 1.0  
**Created:** December 2024  
**Status:** Ready for Execution
