/**
 * Mergington High School - Account Management System
 * Modernized Node.js version (converted from COBOL)
 * 
 * This application manages student account balances for:
 * - Student fees
 * - Cafeteria credits
 * - School supply purchases
 */

import prompt from 'prompt-sync';

const input = prompt();

// ============================================================================
// DATA LAYER - Equivalent to data.cob (DataProgram)
// ============================================================================

class AccountStorage {
  constructor(initialBalance = 1000.00) {
    this.storageBalance = initialBalance;
  }

  /**
   * Read current account balance
   * Equivalent to COBOL: CALL 'DataProgram' USING 'READ', FINAL-BALANCE
   */
  read() {
    return this.storageBalance;
  }

  /**
   * Write/update account balance
   * Equivalent to COBOL: CALL 'DataProgram' USING 'WRITE', FINAL-BALANCE
   */
  write(balance) {
    this.storageBalance = balance;
  }

  /**
   * Get current balance value
   */
  getBalance() {
    return this.storageBalance;
  }
}

// ============================================================================
// BUSINESS LOGIC LAYER - Equivalent to operations.cob (Operations)
// ============================================================================

class AccountOperations {
  constructor(storage) {
    this.storage = storage;
  }

  /**
   * View current account balance
   * Equivalent to COBOL: IF OPERATION-TYPE = 'TOTAL'
   */
  viewBalance() {
    const balance = this.storage.read();
    console.log(`\nCurrent balance: ${balance.toFixed(2)}`);
    return balance;
  }

  /**
   * Credit account (add funds)
   * Equivalent to COBOL: IF OPERATION-TYPE = 'CREDIT'
   */
  creditAccount(amount) {
    if (amount < 0) {
      console.log('\n❌ Error: Credit amount cannot be negative.');
      return false;
    }

    const currentBalance = this.storage.read();
    const newBalance = currentBalance + amount;
    this.storage.write(newBalance);
    console.log(`\n✅ Amount credited. New balance: ${newBalance.toFixed(2)}`);
    return true;
  }

  /**
   * Debit account (subtract funds with validation)
   * Equivalent to COBOL: IF OPERATION-TYPE = 'DEBIT'
   */
  debitAccount(amount) {
    if (amount < 0) {
      console.log('\n❌ Error: Debit amount cannot be negative.');
      return false;
    }

    const currentBalance = this.storage.read();

    // Business rule: Prevent overdraft
    if (currentBalance < amount) {
      console.log('\n❌ Insufficient funds for this debit.');
      console.log(`   Required: ${amount.toFixed(2)}, Available: ${currentBalance.toFixed(2)}`);
      return false;
    }

    const newBalance = currentBalance - amount;
    this.storage.write(newBalance);
    console.log(`\n✅ Amount debited. New balance: ${newBalance.toFixed(2)}`);
    return true;
  }
}

// ============================================================================
// USER INTERFACE LAYER - Equivalent to main.cob (MainProgram)
// ============================================================================

class AccountManagementUI {
  constructor(operations) {
    this.operations = operations;
    this.continueFlag = true;
  }

  /**
   * Display main menu
   * Equivalent to COBOL: DISPLAY "Account Management System" ... etc
   */
  displayMenu() {
    console.log('\n' + '='.repeat(40));
    console.log('        Account Management System        ');
    console.log('='.repeat(40));
    console.log('1. View Balance');
    console.log('2. Credit Account');
    console.log('3. Debit Account');
    console.log('4. Exit');
    console.log('='.repeat(40));
  }

  /**
   * Get user menu choice
   * Equivalent to COBOL: ACCEPT USER-CHOICE
   */
  getUserChoice() {
    const choice = input('Enter your choice (1-4): ');
    return parseInt(choice, 10);
  }

  /**
   * Process user choice
   * Equivalent to COBOL: EVALUATE USER-CHOICE
   */
  processChoice(choice) {
    switch (choice) {
      case 1:
        this.operations.viewBalance();
        break;

      case 2: {
        const amountStr = input('Enter credit amount: $');
        const amount = parseFloat(amountStr);
        
        if (isNaN(amount)) {
          console.log('\n❌ Error: Please enter a valid amount.');
          break;
        }
        
        this.operations.creditAccount(amount);
        break;
      }

      case 3: {
        const amountStr = input('Enter debit amount: $');
        const amount = parseFloat(amountStr);
        
        if (isNaN(amount)) {
          console.log('\n❌ Error: Please enter a valid amount.');
          break;
        }
        
        this.operations.debitAccount(amount);
        break;
      }

      case 4:
        this.continueFlag = false;
        console.log('\n' + '='.repeat(40));
        console.log('Exiting the program. Goodbye!');
        console.log('='.repeat(40) + '\n');
        break;

      default:
        console.log('\n❌ Invalid choice, please select 1-4.');
    }
  }

  /**
   * Main program loop
   * Equivalent to COBOL: PERFORM UNTIL CONTINUE-FLAG = 'NO'
   */
  run() {
    console.log('\n' + '='.repeat(40));
    console.log('Welcome to Account Management System');
    console.log('='.repeat(40));

    while (this.continueFlag) {
      this.displayMenu();
      const choice = this.getUserChoice();
      this.processChoice(choice);
    }
  }
}

// ============================================================================
// MAIN ENTRY POINT
// ============================================================================

function main() {
  // Initialize layers (equivalent to program startup in COBOL)
  const storage = new AccountStorage(1000.00);
  const operations = new AccountOperations(storage);
  const ui = new AccountManagementUI(operations);

  // Run the application
  // Equivalent to COBOL: STOP RUN
  ui.run();
}

// Export for testing
export { AccountStorage, AccountOperations, AccountManagementUI };

// Run only if executed directly (not imported as module)
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
