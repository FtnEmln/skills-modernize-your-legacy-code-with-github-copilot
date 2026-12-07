const readline = require("node:readline");

const INITIAL_BALANCE_CENTS = 100_000;
const MAX_AMOUNT_CENTS = 99_999_999;
const MAX_BALANCE_CENTS = MAX_AMOUNT_CENTS;

function parseAmountToCents(value) {
  const match = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) {
    return null;
  }

  const whole = Number(match[1]);
  const fraction = Number((match[2] ?? "").padEnd(2, "0"));
  const amountCents = whole * 100 + fraction;

  return amountCents <= MAX_AMOUNT_CENTS ? amountCents : null;
}

function formatAmount(cents) {
  const whole = Math.floor(cents / 100);
  const fraction = String(cents % 100).padStart(2, "0");
  return `${whole}.${fraction}`;
}

function assertValidAmount(amountCents) {
  if (
    !Number.isInteger(amountCents) ||
    amountCents < 0 ||
    amountCents > MAX_AMOUNT_CENTS
  ) {
    throw new RangeError("Amount must be between 0.00 and 999999.99.");
  }
}

class AccountStore {
  #balanceCents = INITIAL_BALANCE_CENTS;

  getBalance() {
    return this.#balanceCents;
  }

  credit(amountCents) {
    assertValidAmount(amountCents);
    if (this.#balanceCents + amountCents > MAX_BALANCE_CENTS) {
      return false;
    }

    this.#balanceCents += amountCents;
    return true;
  }

  debit(amountCents) {
    assertValidAmount(amountCents);
    if (this.#balanceCents < amountCents) {
      return false;
    }

    this.#balanceCents -= amountCents;
    return true;
  }
}

async function askQuestion(lines, prompt) {
  process.stdout.write(prompt);
  const { value, done } = await lines.next();
  return done ? null : value;
}

async function readAmount(lines, prompt) {
  while (true) {
    const response = await askQuestion(lines, prompt);
    if (response === null) {
      return null;
    }

    const amountCents = parseAmountToCents(response);
    if (amountCents !== null) {
      return amountCents;
    }

    console.log(
      "Invalid amount. Enter a value from 0.00 to 999999.99 with no more than two decimal places.",
    );
  }
}

async function run() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  const lines = rl[Symbol.asyncIterator]();
  const account = new AccountStore();

  try {
    let running = true;
    while (running) {
      console.log("--------------------------------");
      console.log("Account Management System");
      console.log("1. View Balance");
      console.log("2. Credit Account");
      console.log("3. Debit Account");
      console.log("4. Exit");
      console.log("--------------------------------");

      const choice = await askQuestion(lines, "Enter your choice (1-4): ");
      switch (choice?.trim()) {
        case "1":
          console.log(`Current balance: ${formatAmount(account.getBalance())}`);
          break;
        case "2": {
          const amountCents = await readAmount(lines, "Enter credit amount: ");
          if (amountCents === null) {
            running = false;
            break;
          }
          if (account.credit(amountCents)) {
            console.log(
              `Amount credited. New balance: ${formatAmount(account.getBalance())}`,
            );
          } else {
            console.log("Credit exceeds the maximum supported balance.");
          }
          break;
        }
        case "3": {
          const amountCents = await readAmount(lines, "Enter debit amount: ");
          if (amountCents === null) {
            running = false;
            break;
          }
          if (account.debit(amountCents)) {
            console.log(
              `Amount debited. New balance: ${formatAmount(account.getBalance())}`,
            );
          } else {
            console.log("Insufficient funds for this debit.");
          }
          break;
        }
        case "4":
          running = false;
          break;
        case undefined:
          running = false;
          break;
        default:
          console.log("Invalid choice, please select 1-4.");
      }
    }

    console.log("Exiting the program. Goodbye!");
  } finally {
    rl.close();
  }
}

if (require.main === module) {
  run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}

module.exports = { AccountStore, formatAmount, parseAmountToCents, run };
