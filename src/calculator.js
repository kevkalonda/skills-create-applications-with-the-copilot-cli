#!/usr/bin/env node

function assertFiniteNumber(value) {
  if (!Number.isFinite(value)) {
    throw new TypeError('Operands must be finite numbers.');
  }
}

function modulo(a, b) {
  assertFiniteNumber(a);
  assertFiniteNumber(b);
  if (b === 0) {
    throw new RangeError('Cannot calculate modulo by zero.');
  }
  return a % b;
}

function power(base, exponent) {
  assertFiniteNumber(base);
  assertFiniteNumber(exponent);
  return base ** exponent;
}

function squareRoot(n) {
  assertFiniteNumber(n);
  if (n < 0) {
    throw new RangeError('Cannot calculate the square root of a negative number.');
  }
  return Math.sqrt(n);
}

// Supported operations: addition (+), subtraction (-), multiplication (*), division (/), modulo (%), and power (^).
function calculate(left, operator, right) {
  assertFiniteNumber(left);
  assertFiniteNumber(right);

  switch (operator) {
    case '+':
      return left + right;
    case '-':
      return left - right;
    case '*':
      return left * right;
    case '/':
      if (right === 0) {
        throw new RangeError('Cannot divide by zero.');
      }
      return left / right;
    case '%':
      return modulo(left, right);
    case '^':
      return power(left, right);
    default:
      throw new Error(`Unsupported operation: ${operator}`);
  }
}

function main(args) {
  if (args.length === 2 && args[0] === 'sqrt') {
    const [, valueInput] = args;
    if (valueInput.trim() === '') {
      throw new TypeError('Operands must be finite numbers.');
    }

    console.log(squareRoot(Number(valueInput)));
    return;
  }

  if (args.length !== 3) {
    throw new Error('Usage: node src/calculator.js <number> <+|-|*|/|%|^> <number> | sqrt <number>');
  }

  const [leftInput, operator, rightInput] = args;
  if (leftInput.trim() === '' || rightInput.trim() === '') {
    throw new TypeError('Operands must be finite numbers.');
  }

  const result = calculate(Number(leftInput), operator, Number(rightInput));
  console.log(result);
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { calculate, modulo, power, squareRoot };
