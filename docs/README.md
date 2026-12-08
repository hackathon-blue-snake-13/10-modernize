# Mergington High School Account Management System - COBOL Documentation

## 📚 Overview

This documentation describes the legacy COBOL-based accounting system used by Mergington High School to manage student accounts, including student fees, cafeteria credits, and school supply purchases. The system has been in operation since the early 1990s and is a critical component of the school's financial operations.

**Current Status:** Legacy system (being modernized to Node.js)  
**Primary Purpose:** Student account balance management  
**Key Users:** School administrators, cafeteria staff, financial department

---

## 🏗️ System Architecture

The COBOL system follows a modular three-module architecture:

```
┌─────────────────┐
│   MainProgram   │  (main.cob)
│  User Interface │
└────────┬────────┘
         │
         ├──────────────┐
         │              │
    ┌────▼──────┐  ┌───▼──────────┐
    │ Operations│  │  DataProgram │
    │ (Business │  │   (Storage & │
    │  Logic)   │  │  Persistence)│
    └───────────┘  └──────────────┘
```

---

## 📄 COBOL File Documentation

### 1. **main.cob** - User Interface & Menu System

**Purpose:** Entry point for the application; provides interactive menu-driven interface for end users to perform account operations.

**Key Functions:**
- Display main menu with operation options
- Accept user input and validate selection (1-4)
- Route user requests to appropriate operations
- Control program flow and exit conditions

**Data Variables:**
- `USER-CHOICE` (PIC 9) - Numeric menu selection (1-4)
- `CONTINUE-FLAG` (PIC X(3)) - Program control flag ('YES'/'NO')

**Menu Options:**
1. **View Balance** - Calls Operations module with 'TOTAL' command
2. **Credit Account** - Calls Operations module with 'CREDIT' command
3. **Debit Account** - Calls Operations module with 'DEBIT' command
4. **Exit** - Sets CONTINUE-FLAG to 'NO' and terminates program

**Business Rules:**
- Menu loop continues until user selects option 4 (Exit)
- Invalid menu choices (< 1 or > 4) display error message and restart loop
- No authentication or student identification at this level

**Flow Diagram:**
```
START
  │
  ├─→ Display Menu
  │
  ├─→ Accept User Input (1-4)
  │
  ├─→ EVALUATE USER-CHOICE
  │   ├─ 1: View Balance → Call Operations('TOTAL')
  │   ├─ 2: Add Credit  → Call Operations('CREDIT')
  │   ├─ 3: Debit      → Call Operations('DEBIT')
  │   ├─ 4: Exit       → Set CONTINUE-FLAG = 'NO'
  │   └─ Other: Error Message
  │
  └─→ LOOP UNTIL CONTINUE-FLAG = 'NO'
  │
  └─→ END (STOP RUN)
```

---

### 2. **data.cob** - Data Storage & Persistence

**Purpose:** Manages account data storage and retrieval. Acts as the data layer responsible for read/write operations on the account balance.

**Key Functions:**
- Read current account balance
- Write/update account balance
- Maintain persistent storage of account state

**Data Variables:**
- `STORAGE-BALANCE` (PIC 9(6)V99) - Current account balance stored in memory (Initial: 1000.00)
  - 6 digits before decimal (up to 999,999)
  - 2 digits after decimal (cents)
- `OPERATION-TYPE` (PIC X(6)) - Identifies operation ('READ' or 'WRITE')

**Linkage Section (Parameters):**
- `PASSED-OPERATION` - Operation code passed from calling program
- `BALANCE` - Balance value to read or write

**Operations:**
- **READ** - Retrieves current STORAGE-BALANCE and returns it to caller
- **WRITE** - Updates STORAGE-BALANCE with value passed from caller

**Business Rules:**
- Initial account balance is set to 1000.00 (representing student credit)
- Balance is stored as a numeric value with 2 decimal places
- No validation of negative balances (validation occurs in Operations module)
- Balance persists only during program execution (in-memory storage)

**Data Format:**
```
Account Balance: 999,999.99 (Max: $999,999.99)
                 Minimum precision: $0.01
```

---

### 3. **operations.cob** - Business Logic & Transaction Processing

**Purpose:** Core business logic module; handles account transactions including balance inquiries, credits, and debits with business rule validation.

**Key Functions:**
- Display current account balance
- Credit account (add funds)
- Debit account (subtract funds with validation)
- Validate sufficient funds before debit operations

**Data Variables:**
- `OPERATION-TYPE` (PIC X(6)) - Operation code ('TOTAL', 'CREDIT', or 'DEBIT')
- `AMOUNT` (PIC 9(6)V99) - Transaction amount
- `FINAL-BALANCE` (PIC 9(6)V99) - Updated balance after transaction (Initial: 1000.00)

**Operations:**

#### **TOTAL (View Balance)**
- Calls DataProgram with 'READ' operation
- Retrieves current FINAL-BALANCE
- Displays: "Current balance: [amount]"
- No amount input required
- **Example Output:**
  ```
  Current balance: 1000.00
  ```

#### **CREDIT (Add Funds)**
- Prompts user to enter credit amount
- Calls DataProgram with 'READ' to get current balance
- Adds amount to current balance using ADD operation
- Calls DataProgram with 'WRITE' to persist updated balance
- Displays new balance after transaction
- **No validation** on credit amount (allows any positive value)
- **Example Flow:**
  ```
  Enter credit amount: 500.00
  → Current balance: 1000.00
  → New balance: 1500.00
  → Display: "Amount credited. New balance: 1500.00"
  ```

#### **DEBIT (Subtract Funds)**
- Prompts user to enter debit amount
- Calls DataProgram with 'READ' to get current balance
- **Validates** that FINAL-BALANCE >= AMOUNT
  - **If sufficient funds:** Subtracts amount, writes new balance, displays result
  - **If insufficient funds:** Displays error message, does NOT debit account
- **Business Rule:** Prevents overdraft conditions
- **Example Success:**
  ```
  Enter debit amount: 300.00
  → Current balance: 1000.00
  → New balance: 700.00
  → Display: "Amount debited. New balance: 700.00"
  ```
- **Example Failure:**
  ```
  Enter debit amount: 1500.00
  → Current balance: 1000.00
  → Display: "Insufficient funds for this debit."
  → Balance remains: 1000.00
  ```

---

## 💼 Business Rules & Constraints

### Account Management Rules

| Rule | Description | Enforcement |
|------|-------------|--------------|
| **Minimum Balance** | Account balance cannot go below zero | Debit validation checks FINAL-BALANCE >= AMOUNT |
| **Credit Limit** | Maximum account balance is $999,999.99 | None (overflow risk) |
| **Decimal Precision** | All amounts use cents (2 decimal places) | PIC 9(6)V99 format |
| **Initial Balance** | New accounts start at $1,000.00 | Hardcoded in STORAGE-BALANCE |
| **Transaction Logging** | No transaction history maintained | In-memory only, no persistence |
| **Concurrency** | Single user at a time (no locking) | Sequential flow only |
| **Data Persistence** | Data persists only during program execution | Lost on program exit |

### Student Account Use Cases

1. **Cafeteria Credits** - Balance represents prepaid cafeteria meals
2. **School Supply Purchases** - Debit for school-approved purchases
3. **Fee Management** - Credit for tuition/fee payments, debit for charges
4. **Account Balance Inquiry** - View current account status

---

## 🔄 Sample Transaction Sequence

```
START PROGRAM

Menu: Select Option 2 (Credit Account)
├─ Prompt: "Enter credit amount:"
├─ Input: 250.00
├─ Call Operations('CREDIT')
│  ├─ Call DataProgram('READ', FINAL-BALANCE)
│  │  └─ FINAL-BALANCE = 1000.00
│  ├─ ADD 250.00 TO FINAL-BALANCE
│  │  └─ FINAL-BALANCE = 1250.00
│  ├─ Call DataProgram('WRITE', FINAL-BALANCE)
│  └─ Display: "Amount credited. New balance: 1250.00"
│
Menu: Select Option 1 (View Balance)
├─ Call Operations('TOTAL')
│  ├─ Call DataProgram('READ', FINAL-BALANCE)
│  │  └─ FINAL-BALANCE = 1250.00
│  └─ Display: "Current balance: 1250.00"
│
Menu: Select Option 3 (Debit Account)
├─ Prompt: "Enter debit amount:"
├─ Input: 500.00
├─ Call Operations('DEBIT')
│  ├─ Call DataProgram('READ', FINAL-BALANCE)
│  │  └─ FINAL-BALANCE = 1250.00
│  ├─ Check: 1250.00 >= 500.00? YES
│  ├─ SUBTRACT 500.00 FROM FINAL-BALANCE
│  │  └─ FINAL-BALANCE = 750.00
│  ├─ Call DataProgram('WRITE', FINAL-BALANCE)
│  └─ Display: "Amount debited. New balance: 750.00"
│
Menu: Select Option 4 (Exit)
└─ Display: "Exiting the program. Goodbye!"
└─ STOP RUN
```

---

## ⚠️ Known Limitations & Technical Debt

| Issue | Impact | Modernization Priority |
|-------|--------|------------------------|
| **In-Memory Storage Only** | Data lost on program exit; no persistence | HIGH - Add database |
| **No User Authentication** | Anyone can access any account | HIGH - Add login system |
| **No Transaction History** | Cannot audit account changes | MEDIUM - Add logging |
| **Hardcoded Initial Balance** | Cannot create new student accounts | HIGH - Add account creation |
| **No Student Identification** | Single shared account for all users | HIGH - Add student lookup |
| **No Error Handling** | Program crashes on invalid input | MEDIUM - Add validation |
| **Year 2000+ Compatibility** | COBOL date formats may cause issues | LOW - Date fields not used |
| **Overflow Risk** | No validation on max balance | MEDIUM - Add constraints |
| **Single User** | No concurrent access support | MEDIUM - Add multi-user |
| **Manual Menu Navigation** | No batch processing or API | MEDIUM - Add APIs |

---

## 🔄 Modernization Target (Node.js)

When converting to Node.js, the following mappings should be maintained:

| COBOL Component | Node.js Equivalent |
|-----------------|-------------------|
| MainProgram (main.cob) | Express.js routes / CLI menu |
| Operations (operations.cob) | Service layer with business logic |
| DataProgram (data.cob) | Database/ORM (PostgreSQL, MongoDB, etc.) |
| STORAGE-BALANCE | Database table column |
| Menu flow | RESTful API endpoints or CLI commands |

**Example Node.js Structure:**
```
nodejs-app/
├── routes/
│   └── accounts.js         (mainProgram equivalent)
├── services/
│   └── accountService.js   (operations.cob equivalent)
├── models/
│   └── Account.js          (data.cob equivalent)
└── database/
    └── accounts.db         (persistent storage)
```

---

## 📋 Glossary

| Term | Definition |
|------|-----------|
| **Balance** | Current monetary value in a student account |
| **Credit** | Adding funds/money to an account |
| **Debit** | Removing/subtracting funds from an account |
| **COBOL** | Common Business-Oriented Language (legacy programming language) |
| **Linkage Section** | COBOL mechanism for passing parameters between programs |
| **PIC Clause** | COBOL data type definition (Picture is equivalent to format specifier) |
| **V99** | COBOL notation for 2 decimal places (99 cents) |
| **STOP RUN** | COBOL command to terminate program execution |

---

## 📞 Support & Questions

For questions about this legacy system or modernization efforts, refer to:
- Exercise steps in `.github/steps/`
- GitHub workflows in `.github/workflows/`
- Exercise issue: [#1](https://github.com/hackathon-blue-snake-13/10-modernize/issues/1)

---

**Last Updated:** December 2024  
**Documentation Version:** 1.0  
**Status:** Legacy System (Modernization in Progress)

---

## 🔄 Data Flow Diagram

The following diagram illustrates the sequence of data flow through the account management system:

```mermaid
sequenceDiagram
    participant User
    participant MainProgram as MainProgram<br/>(main.cob)
    participant Operations as Operations<br/>(operations.cob)
    participant DataProgram as DataProgram<br/>(data.cob)
    participant Storage as Account Storage<br/>(Memory)

    User->>MainProgram: Select Menu Option (1-4)
    
    alt Option 1: View Balance
        MainProgram->>Operations: CALL 'Operations' USING 'TOTAL'
        Operations->>DataProgram: CALL 'DataProgram' USING 'READ', FINAL-BALANCE
        DataProgram->>Storage: Read STORAGE-BALANCE
        Storage-->>DataProgram: Return Balance
        DataProgram-->>Operations: Return Current Balance
        Operations-->>MainProgram: Display Balance
        MainProgram-->>User: Show: "Current balance: $X.XX"
    
    else Option 2: Credit Account
        MainProgram->>Operations: CALL 'Operations' USING 'CREDIT'
        Operations->>User: Prompt "Enter credit amount:"
        User->>Operations: Input Amount
        Operations->>DataProgram: CALL 'DataProgram' USING 'READ', FINAL-BALANCE
        DataProgram->>Storage: Read STORAGE-BALANCE
        Storage-->>DataProgram: Return Balance
        DataProgram-->>Operations: Return Current Balance
        Operations->>Operations: ADD Amount to Balance
        Operations->>DataProgram: CALL 'DataProgram' USING 'WRITE', NEW-BALANCE
        DataProgram->>Storage: Write Updated Balance
        Storage-->>DataProgram: Confirm Write
        DataProgram-->>Operations: Confirm Update
        Operations-->>MainProgram: Return to Main
        MainProgram-->>User: Show: "Amount credited. New balance: $X.XX"
    
    else Option 3: Debit Account
        MainProgram->>Operations: CALL 'Operations' USING 'DEBIT'
        Operations->>User: Prompt "Enter debit amount:"
        User->>Operations: Input Amount
        Operations->>DataProgram: CALL 'DataProgram' USING 'READ', FINAL-BALANCE
        DataProgram->>Storage: Read STORAGE-BALANCE
        Storage-->>DataProgram: Return Balance
        DataProgram-->>Operations: Return Current Balance
        
        alt Sufficient Funds (Balance >= Amount)
            Operations->>Operations: SUBTRACT Amount from Balance
            Operations->>DataProgram: CALL 'DataProgram' USING 'WRITE', NEW-BALANCE
            DataProgram->>Storage: Write Updated Balance
            Storage-->>DataProgram: Confirm Write
            DataProgram-->>Operations: Confirm Update
            Operations-->>MainProgram: Return Success
            MainProgram-->>User: Show: "Amount debited. New balance: $X.XX"
        
        else Insufficient Funds (Balance < Amount)
            Operations-->>MainProgram: Return Failure
            MainProgram-->>User: Show: "Insufficient funds for this debit."
        end
    
    else Option 4: Exit
        MainProgram->>MainProgram: Set CONTINUE-FLAG = 'NO'
        MainProgram-->>User: Display "Exiting the program. Goodbye!"
        MainProgram->>MainProgram: STOP RUN
    end
```

### Data Flow Summary

**1. User Input → MainProgram**
- User selects menu option (1-4)
- MainProgram validates choice

**2. MainProgram → Operations**
- Routes request with operation code ('TOTAL', 'CREDIT', 'DEBIT')
- Passes control to Operations module

**3. Operations → DataProgram**
- Reads current balance via DataProgram
- Performs business logic (calculations, validations)
- Writes updated balance back via DataProgram

**4. DataProgram ↔ Storage**
- READ operation: Retrieves STORAGE-BALANCE from memory
- WRITE operation: Updates STORAGE-BALANCE in memory

**5. Response Flow (reverse)**
- DataProgram returns to Operations
- Operations returns to MainProgram
- MainProgram displays result to User

### Key Design Patterns

- **Layered Architecture:** UI → Business Logic → Data Access
- **Inter-Module Communication:** Programs communicate via CALL statements and USING parameters
- **Stateless Operations:** Each operation reads latest state before modifying
- **Validation:** Balance sufficiency checks occur in Operations module
- **In-Memory Storage:** No external database (data lost on program exit)
