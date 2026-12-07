# COBOL Program Documentation

## File purposes and key responsibilities

- `data.cob` — Defines the program’s data structures and working-storage fields. These fields support the student-account data used by the program.
- `main.cob` — Program entry point. Coordinates the application flow and calls the operational logic.
- `operations.cob` — Contains the operational logic invoked by `main.cob`. Specific paragraph names and behaviors should be confirmed against the source.

## Student-account business rules

The available project notes do not specify student-account rules. Verify the COBOL source before documenting rules such as account eligibility, balance limits, fees, or transaction validation; do not infer them from the file names.
