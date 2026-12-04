const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { describe, test } = require('node:test');
const { calculate, modulo, power, squareRoot } = require('../calculator');

const calculatorPath = path.join(__dirname, '..', 'calculator.js');

function runCalculator(...args) {
  return spawnSync(process.execPath, [calculatorPath, ...args], { encoding: 'utf8' });
}

describe('calculate', () => {
  test('adds numbers, including the image example', () => {
    assert.equal(calculate(2, '+', 3), 5);
    assert.equal(calculate(-4, '+', 4), 0);
    assert.equal(calculate(1.5, '+', 2.5), 4);
  });

  test('subtracts numbers, including the image example', () => {
    assert.equal(calculate(10, '-', 4), 6);
    assert.equal(calculate(4, '-', 10), -6);
    assert.equal(calculate(7, '-', 7), 0);
  });

  test('multiplies numbers, including the image example', () => {
    assert.equal(calculate(45, '*', 2), 90);
    assert.equal(calculate(-3, '*', 4), -12);
    assert.equal(calculate(0, '*', 8), 0);
  });

  test('divides numbers, including the image example', () => {
    assert.equal(calculate(20, '/', 5), 4);
    assert.equal(calculate(5, '/', 2), 2.5);
    assert.equal(calculate(-12, '/', 3), -4);
    assert.equal(calculate(0, '/', 5), 0);
  });

  test('rejects division by zero', () => {
    assert.throws(() => calculate(1, '/', 0), {
      name: 'RangeError',
      message: 'Cannot divide by zero.',
    });
    assert.throws(() => calculate(1, '/', -0), /Cannot divide by zero/);
  });

  test('calculates modulo and rejects a zero divisor', () => {
    assert.equal(modulo(5, 2), 1);
    assert.equal(modulo(10, 3), 1);
    assert.equal(modulo(-10, 3), -1);
    assert.equal(calculate(5, '%', 2), 1);
    assert.throws(() => modulo(1, 0), {
      name: 'RangeError',
      message: 'Cannot calculate modulo by zero.',
    });
  });

  test('raises numbers to powers', () => {
    assert.equal(power(2, 3), 8);
    assert.equal(power(2, -2), 0.25);
    assert.equal(power(2, 0), 1);
    assert.equal(calculate(2, '^', 3), 8);
  });

  test('calculates square roots and rejects negative numbers', () => {
    assert.equal(squareRoot(16), 4);
    assert.equal(squareRoot(9), 3);
    assert.equal(squareRoot(0), 0);
    assert.throws(() => squareRoot(-1), {
      name: 'RangeError',
      message: 'Cannot calculate the square root of a negative number.',
    });
  });

  test('rejects operands that are not finite numbers', () => {
    for (const operand of [NaN, Infinity, -Infinity]) {
      assert.throws(() => calculate(operand, '+', 1), {
        name: 'TypeError',
        message: 'Operands must be finite numbers.',
      });
      assert.throws(() => calculate(1, '+', operand), {
        name: 'TypeError',
        message: 'Operands must be finite numbers.',
      });
    }
  });

  test('rejects unsupported operations', () => {
    assert.throws(() => calculate(1, '?', 2), /Unsupported operation: \?/);
  });
});

describe('calculator CLI', () => {
  test('prints the result for each image example', () => {
    for (const [left, operator, right, expected] of [
      ['2', '+', '3', '5'],
      ['10', '-', '4', '6'],
      ['45', '*', '2', '90'],
      ['20', '/', '5', '4'],
      ['5', '%', '2', '1'],
      ['2', '^', '3', '8'],
    ]) {
      const result = runCalculator(left, operator, right);
      assert.equal(result.status, 0, result.stderr);
      assert.equal(result.stdout.trim(), expected);
      assert.equal(result.stderr, '');
    }
  });

  test('prints square root results and reports negative input', () => {
    const result = runCalculator('sqrt', '16');
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim(), '4');
    assert.equal(result.stderr, '');

    const negative = runCalculator('sqrt', '-1');
    assert.equal(negative.status, 1);
    assert.match(negative.stderr, /square root of a negative number/);
  });

  test('reports usage when the argument count is incorrect', () => {
    const result = runCalculator('2', '+');

    assert.equal(result.status, 1);
    assert.match(result.stderr, /Usage: node src\/calculator\.js/);
  });

  test('reports invalid operands and division by zero', () => {
    const invalidOperand = runCalculator('not-a-number', '+', '1');
    assert.equal(invalidOperand.status, 1);
    assert.match(invalidOperand.stderr, /Operands must be finite numbers/);

    const divisionByZero = runCalculator('1', '/', '0');
    assert.equal(divisionByZero.status, 1);
    assert.match(divisionByZero.stderr, /Cannot divide by zero/);
  });
});
