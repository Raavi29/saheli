class BadInput extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function text(value, label, { required = false, max = 120 } = {}) {
  const clean = typeof value === 'string' ? value.trim() : '';
  if (required && !clean) throw new BadInput(`${label} is missing.`);
  if (clean.length > max) throw new BadInput(`${label} is too long (${max} letters at most).`);
  return clean;
}

function number(value, label, { min, max, whole = false }) {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isFinite(n) || n < min || n > max || (whole && !Number.isInteger(n))) {
    throw new BadInput(`${label} must be ${whole ? 'a whole number' : 'a number'} from ${min} to ${max}.`);
  }
  return n;
}

function oneOf(value, label, choices) {
  if (!choices.includes(value)) throw new BadInput(`${label} must be one of: ${choices.join(', ')}.`);
  return value;
}

/** An id from the browser. Anything that cannot be one becomes null, which matches no row. */
const idOf = (value) => (typeof value === 'number' || typeof value === 'string' ? value : null);

module.exports = { BadInput, text, number, oneOf, idOf };
