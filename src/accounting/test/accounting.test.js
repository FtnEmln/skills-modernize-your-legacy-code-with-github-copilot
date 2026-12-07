const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const test = require("node:test");

const {
  AccountStore,
  formatAmount,
  parseAmountToCents,
} = require("../index");

test("parses supported amounts into integer cents", () => {
  assert.equal(parseAmountToCents("25"), 2500);
  assert.equal(parseAmountToCents("25.7"), 2570);
  assert.equal(parseAmountToCents("25.75"), 2575);
  assert.equal(parseAmountToCents("0.00"), 0);
});

test("rejects amounts outside the supported numeric format", () => {
  assert.equal(parseAmountToCents("-1.00"), null);
  assert.equal(parseAmountToCents("1.234"), null);
  assert.equal(parseAmountToCents("1000000.00"), null);
  assert.equal(parseAmountToCents("invalid"), null);
});

test("applies credits and debits without corrupting the balance", () => {
  const account = new AccountStore();

  assert.equal(account.getBalance(), 100000);
  assert.equal(account.credit(2575), true);
  assert.equal(account.debit(2575), true);
  assert.equal(account.getBalance(), 100000);
  assert.equal(account.debit(100001), false);
  assert.equal(account.getBalance(), 100000);
  assert.equal(account.credit(99_900_000), false);
  assert.equal(account.getBalance(), 100000);
  assert.throws(() => account.credit(-1), RangeError);
});

test("formats balances as dollars and cents", () => {
  assert.equal(formatAmount(0), "0.00");
  assert.equal(formatAmount(100000), "1000.00");
  assert.equal(formatAmount(102575), "1025.75");
});

test("runs menu, credit, debit, insufficient-funds, and invalid-input flows", () => {
  const result = spawnSync(
    process.execPath,
    [path.join(__dirname, "..", "index.js")],
    {
      encoding: "utf8",
      input: "1\n2\nnot-money\n25.75\n3\n2000\n3\n25.75\n1\n5\n4\n",
    },
  );

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Current balance: 1000\.00/);
  assert.match(result.stdout, /Invalid amount\./);
  assert.match(result.stdout, /Amount credited\. New balance: 1025\.75/);
  assert.match(result.stdout, /Insufficient funds for this debit\./);
  assert.match(result.stdout, /Amount debited\. New balance: 1000\.00/);
  assert.match(result.stdout, /Invalid choice, please select 1-4\./);
  assert.match(result.stdout, /Exiting the program\. Goodbye!/);
});
