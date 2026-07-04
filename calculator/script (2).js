
    // Elements
    const exprEl = document.getElementById('expr');
    const resultEl = document.getElementById('result');
    const keys = document.getElementById('keys');

    // State
    let expression = '';

    // Helpers
    function updateDisplay() {
      exprEl.textContent = expression || '0';
      try {
        const evalResult = evaluateExpression(expression);
        resultEl.textContent = (expression ? evalResult : '0');
      } catch (e) {
        resultEl.textContent = 'Error';
      }
    }

    // Safe evaluator:
    // Allow only digits, operators, parentheses and dots.
    // Then use Function(...) to compute. This avoids direct eval on arbitrary input.
    function evaluateExpression(expr) {
      if (!expr) return '0';
      // disallow invalid characters
      if (!/^[0-9+\-*/().\s]+$/.test(expr)) throw new Error('Invalid characters');

      // Prevent expressions like "*/" at start — try to evaluate with Function.
      // Using Function is still powerful; this guard reduces risk.
      // Replace unicode operators with JS operators if the UI used them (we used standard ones)
      const sanitized = expr.replace(/×/g,'*').replace(/÷/g,'/');

      // Final safety: no consecutive operators like "++" (except unary minus) and avoid leading operator except '-'
      if (/^[+\/*]/.test(sanitized)) throw new Error('Bad start');
      if (/[+\-*/]{2,}/.test(sanitized.replace(/\s+/g,''))) {
        // allow sequences like 4*-2 (so only raise on obvious bad sequences)
        // keep it simple: only allow up to one operator in a row unless it's a "-" after an operator
        if (!/[+\-*/]\-/.test(sanitized)) throw new Error('Bad sequence');
      }

      // Evaluate safely
      // eslint-disable-next-line no-new-func
      const result = Function('"use strict";return (' + sanitized + ')')();
      if (typeof result !== 'number' || !isFinite(result)) throw new Error('Math error');
      // reduce long decimal tails
      return Math.round(result * 1e12) / 1e12;
    }

    // Button clicks
    keys.addEventListener('click', (ev) => {
      const btn = ev.target.closest('button');
      if (!btn) return;
      const val = btn.dataset.value;
      const action = btn.dataset.action;

      if (action === 'clear') {
        expression = '';
      } else if (action === 'back') {
        expression = expression.slice(0, -1);
      } else if (action === 'equals') {
        try {
          expression = String(evaluateExpression(expression));
        } catch {
          expression = '';
          resultEl.textContent = 'Error';
        }
      } else if (val !== undefined) {
        // append value
        expression += val;
      }
      updateDisplay();
    });

    // Keyboard support
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        try {
          expression = String(evaluateExpression(expression));
        } catch {
          expression = '';
          resultEl.textContent = 'Error';
        }
        updateDisplay();
        return;
      }
      if (e.key === 'Backspace') {
        expression = expression.slice(0, -1);
        updateDisplay();
        return;
      }
      // allow digits and operators
      if (/^[0-9+\-*/().]$/.test(e.key)) {
        expression += e.key;
        updateDisplay();
        return;
      }
      // ignore other keys
    });

    // init
    updateDisplay();
  

