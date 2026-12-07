# COBOL Program Documentation

## File purposes and key responsibilities

- `data.cob` — Defines the program’s data structures and working-storage fields. These fields support the student-account data used by the program.
- `main.cob` — Program entry point. Coordinates the application flow and calls the operational logic.
- `operations.cob` — Contains the operational logic invoked by `main.cob`. Specific paragraph names and behaviors should be confirmed against the source.

## Student-account business rules

The available project notes do not specify student-account rules. Verify the COBOL source before documenting rules such as account eligibility, balance limits, fees, or transaction validation; do not infer them from the file names.

## Application data flow

```mermaid
sequenceDiagram
    actor User
    participant Main as MainProgram
    participant Ops as Operations
    participant Data as DataProgram

    Note over Data: Balance starts at 1000.00 and is stored in memory.
    loop Until the user exits
        Main->>User: Display menu
        User->>Main: Select an option
        alt View balance
            Main->>Ops: TOTAL
            Ops->>Data: READ balance
            Data-->>Ops: Current balance
            Ops-->>User: Display current balance
        else Credit account
            Main->>Ops: CREDIT
            Ops->>User: Prompt for credit amount
            User-->>Ops: Credit amount
            Ops->>Data: READ balance
            Data-->>Ops: Current balance
            Ops->>Ops: Add credit amount
            Ops->>Data: WRITE updated balance
            Data-->>Ops: Store updated balance
            Ops-->>User: Display new balance
        else Debit account
            Main->>Ops: DEBIT
            Ops->>User: Prompt for debit amount
            User-->>Ops: Debit amount
            Ops->>Data: READ balance
            Data-->>Ops: Current balance
            alt Sufficient funds
                Ops->>Ops: Subtract debit amount
                Ops->>Data: WRITE updated balance
                Data-->>Ops: Store updated balance
                Ops-->>User: Display new balance
            else Insufficient funds
                Ops-->>User: Display insufficient funds
            end
        else Exit
            Main->>Main: Stop menu loop
            Main-->>User: Display goodbye message
        else Invalid choice
            Main-->>User: Display invalid choice message
        end
    end
```
