const express = require('express');
const router = express.Router();

// In-memory history storage
let history = [];

/**
 * Validates if a value is a number.
 * @param {*} value
 * @returns {boolean}
 */
function isNumber(value) {
  return typeof value === 'number' && !isNaN(value);
}

/**
 * POST /api/calc
 * Performs a calculation and stores it in history.
 * Request JSON: { "a": number, "b": number, "op": "add"|"sub"|"mul"|"div" }
 * Response JSON on success: { "result": number, "operation": "a op b", "timestamp": "ISO string" }
 * On error (invalid input / div by zero): { "error": "message" }
 */
router.post('/calc', (req, res) => {
  const { a, b, op } = req.body;

  if (!isNumber(a) || !isNumber(b)) {
    return res.status(400).json({ error: 'Inputs must be valid numbers.' });
  }

  let result;
  let operationSymbol;

  switch (op) {
    case 'add':
      result = a + b;
      operationSymbol = '+';
      break;
    case 'sub':
      result = a - b;
      operationSymbol = '-';
      break;
    case 'mul':
      result = a * b;
      operationSymbol = '*';
      break;
    case 'div':
      if (b === 0) {
        return res.status(400).json({ error: 'Cannot divide by zero.' });
      }
      result = a / b;
      operationSymbol = '/';
      break;
    default:
      return res.status(400).json({ error: 'Invalid operation. Supported operations are add, sub, mul, div.' });
  }

  const timestamp = new Date().toISOString();
  const operation = `${a} ${operationSymbol} ${b}`;

  const historyEntry = {
    result,
    operation,
    timestamp,
  };

  // Add to history, most recent first
  history.unshift(historyEntry);

  res.json(historyEntry);
});

/**
 * GET /api/history
 * Returns the calculation history.
 * Returns JSON array of history entries (most recent first).
 */
router.get('/history', (req, res) => {
  res.json(history);
});

/**
 * DELETE /api/history
 * Clears the in-memory history.
 * Returns { "ok": true }.
 */
router.delete('/history', (req, res) => {
  history = [];
  res.json({ ok: true });
});

module.exports = router;
