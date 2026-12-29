import React, { useState, useEffect, useCallback } from 'react';
import { FaHistory, FaFlask, FaTrash } from 'react-icons/fa';
import { useOSStore } from '../store/osStore';

const HISTORY_KEY = 'privotech_calc_history_v1';

function factorial(n) {
  if (n < 0 || !Number.isInteger(n) || n > 170) return NaN;
  let r = 1;
  for (let i = 2; i <= n; i += 1) r *= i;
  return r;
}

const CalculatorApp = () => {
  const pushNotification = useOSStore((s) => s.pushNotification);

  const [display, setDisplay] = useState('0');
  const [stored, setStored] = useState(null);
  const [operator, setOperator] = useState(null);
  const [waitingForNew, setWaitingForNew] = useState(false);
  const [scientific, setScientific] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState(() => {
    try {
      const raw = window.localStorage.getItem(HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 30)));
    } catch {
      // ignore quota errors
    }
  }, [history]);

  const compute = (a, b, op) => {
    switch (op) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '*':
        return a * b;
      case '/':
        return b === 0 ? NaN : a / b;
      case '^':
        return Math.pow(a, b);
      default:
        return b;
    }
  };

  const formatNum = (val) => {
    if (!Number.isFinite(val)) return 'Error';
    const rounded = Number(val.toPrecision(12));
    const str = String(rounded);
    return str.length > 12 ? rounded.toExponential(5) : str;
  };

  const pushTape = (expr, result) => {
    setHistory((prev) => [{ id: Date.now() + Math.random(), expr, result }, ...prev].slice(0, 30));
  };

  const inputDigit = useCallback(
    (digit) => {
      if (waitingForNew || display === 'Error') {
        setDisplay(digit);
        setWaitingForNew(false);
      } else {
        setDisplay((prev) => (prev === '0' ? digit : prev.length < 12 ? prev + digit : prev));
      }
    },
    [display, waitingForNew],
  );

  const inputDecimal = useCallback(() => {
    if (waitingForNew || display === 'Error') {
      setDisplay('0.');
      setWaitingForNew(false);
      return;
    }
    if (!display.includes('.')) setDisplay((prev) => prev + '.');
  }, [display, waitingForNew]);

  const handleOperator = useCallback(
    (nextOp) => {
      const current = parseFloat(display);
      if (display === 'Error') return;
      if (stored === null) {
        setStored(current);
      } else if (operator && !waitingForNew) {
        const result = compute(stored, current, operator);
        setDisplay(formatNum(result));
        setStored(Number.isFinite(result) ? result : null);
      }
      setOperator(nextOp);
      setWaitingForNew(true);
    },
    [display, stored, operator, waitingForNew],
  );

  const handleEquals = useCallback(() => {
    if (!operator || stored === null || display === 'Error') return;
    const current = parseFloat(display);
    const result = compute(stored, current, operator);
    const out = formatNum(result);
    const sym = operator === '*' ? '×' : operator === '/' ? '÷' : operator;
    pushTape(`${formatNum(stored)} ${sym} ${formatNum(current)}`, out);
    setDisplay(out);
    setStored(null);
    setOperator(null);
    setWaitingForNew(true);
  }, [display, operator, stored]);

  const handleClear = useCallback(() => {
    setDisplay('0');
    setStored(null);
    setOperator(null);
    setWaitingForNew(false);
  }, []);

  const applyUnary = (label, fn) => {
    if (display === 'Error') return;
    const val = parseFloat(display);
    const res = fn(val);
    const out = formatNum(res);
    pushTape(`${label}(${formatNum(val)})`, out);
    setDisplay(out);
    setWaitingForNew(true);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key >= '0' && e.key <= '9') inputDigit(e.key);
      else if (e.key === '.') inputDecimal();
      else if (['+', '-', '*', '/', '^'].includes(e.key)) handleOperator(e.key);
      else if (e.key === 'Enter' || e.key === '=') handleEquals();
      else if (e.key === 'Escape' || e.key === 'c') handleClear();
      else if (e.key === 'Backspace') {
        setDisplay((prev) => (prev.length <= 1 || prev === 'Error' ? '0' : prev.slice(0, -1)));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inputDigit, inputDecimal, handleOperator, handleEquals, handleClear]);

  const btnBase =
    'h-[46px] rounded-full text-[18px] font-medium flex items-center justify-center transition-colors active:brightness-125 select-none cursor-pointer';
  const sciBtn =
    'h-[36px] rounded-full text-[12px] font-medium bg-[#2a2a2e] hover:bg-[#3a3a40] text-white/90 transition-colors cursor-pointer';

  const copyResult = () => {
    try {
      navigator.clipboard?.writeText(display);
      pushNotification('Calculator', `Copied ${display} to clipboard.`);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="w-full h-full bg-[#1c1c1e] text-white flex flex-col p-3 relative overflow-hidden">
      {/* Mode & History Controls */}
      <div className="flex items-center justify-between mb-1 px-1">
        <button
          type="button"
          onClick={() => setScientific((v) => !v)}
          className={`flex items-center gap-1.5 text-[11px] px-2 py-1 rounded-md transition-colors ${
            scientific ? 'bg-[#ff9f0a] text-white' : 'bg-white/10 text-white/75 hover:text-white'
          }`}
        >
          <FaFlask className="text-[10px]" /> {scientific ? 'Scientific' : 'Basic'}
        </button>
        <button
          type="button"
          onClick={() => setShowHistory((v) => !v)}
          title="History Tape"
          className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded-md transition-colors ${
            showHistory ? 'bg-white/25 text-white' : 'bg-white/10 text-white/75 hover:text-white'
          }`}
        >
          <FaHistory className="text-[10px]" /> {history.length > 0 ? history.length : ''}
        </button>
      </div>

      {/* Display */}
      <button
        type="button"
        onClick={copyResult}
        title="Click to copy result"
        className="flex flex-col items-end justify-end px-2 pb-3 min-h-[76px] w-full text-right cursor-pointer mt-auto"
      >
        <div className="text-[12px] text-white/45 h-4 tabular-nums">
          {stored !== null && operator
            ? `${formatNum(stored)} ${operator === '*' ? '×' : operator === '/' ? '÷' : operator}`
            : ''}
        </div>
        <div
          className={`font-light tracking-tight tabular-nums leading-none truncate w-full ${
            display.length > 9 ? 'text-[30px]' : display.length > 6 ? 'text-[38px]' : 'text-[46px]'
          }`}
        >
          {display}
        </div>
      </button>

      {/* Scientific Keys */}
      {scientific && (
        <div className="grid grid-cols-5 gap-1.5 mb-2">
          <button type="button" onClick={() => applyUnary('sin', (x) => Math.sin((x * Math.PI) / 180))} className={sciBtn}>sin</button>
          <button type="button" onClick={() => applyUnary('cos', (x) => Math.cos((x * Math.PI) / 180))} className={sciBtn}>cos</button>
          <button type="button" onClick={() => applyUnary('tan', (x) => Math.tan((x * Math.PI) / 180))} className={sciBtn}>tan</button>
          <button type="button" onClick={() => applyUnary('ln', Math.log)} className={sciBtn}>ln</button>
          <button type="button" onClick={() => applyUnary('log', Math.log10)} className={sciBtn}>log</button>
          <button type="button" onClick={() => applyUnary('√', Math.sqrt)} className={sciBtn}>√x</button>
          <button type="button" onClick={() => applyUnary('sq', (x) => x * x)} className={sciBtn}>x²</button>
          <button type="button" onClick={() => handleOperator('^')} className={sciBtn}>xʸ</button>
          <button type="button" onClick={() => applyUnary('!', factorial)} className={sciBtn}>x!</button>
          <button type="button" onClick={() => { setDisplay(formatNum(Math.PI)); setWaitingForNew(true); }} className={sciBtn}>π</button>
        </div>
      )}

      {/* Main Keypad */}
      <div className="grid grid-cols-4 gap-2">
        <button type="button" onClick={handleClear} className={`${btnBase} bg-[#505054] hover:bg-[#636368]`}>
          {display !== '0' ? 'C' : 'AC'}
        </button>
        <button
          type="button"
          onClick={() => {
            if (display !== '0' && display !== 'Error') {
              setDisplay((prev) => (prev.startsWith('-') ? prev.slice(1) : `-${prev}`));
            }
          }}
          className={`${btnBase} bg-[#505054] hover:bg-[#636368]`}
        >
          ±
        </button>
        <button
          type="button"
          onClick={() => display !== 'Error' && setDisplay(formatNum(parseFloat(display) / 100))}
          className={`${btnBase} bg-[#505054] hover:bg-[#636368]`}
        >
          %
        </button>
        <button
          type="button"
          onClick={() => handleOperator('/')}
          className={`${btnBase} ${operator === '/' && waitingForNew ? 'bg-white text-[#ff9f0a]' : 'bg-[#ff9f0a] hover:bg-[#ffb340]'}`}
        >
          ÷
        </button>

        {['7', '8', '9'].map((d) => (
          <button key={d} type="button" onClick={() => inputDigit(d)} className={`${btnBase} bg-[#333336] hover:bg-[#444448]`}>
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('*')}
          className={`${btnBase} ${operator === '*' && waitingForNew ? 'bg-white text-[#ff9f0a]' : 'bg-[#ff9f0a] hover:bg-[#ffb340]'}`}
        >
          ×
        </button>

        {['4', '5', '6'].map((d) => (
          <button key={d} type="button" onClick={() => inputDigit(d)} className={`${btnBase} bg-[#333336] hover:bg-[#444448]`}>
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('-')}
          className={`${btnBase} ${operator === '-' && waitingForNew ? 'bg-white text-[#ff9f0a]' : 'bg-[#ff9f0a] hover:bg-[#ffb340]'}`}
        >
          −
        </button>

        {['1', '2', '3'].map((d) => (
          <button key={d} type="button" onClick={() => inputDigit(d)} className={`${btnBase} bg-[#333336] hover:bg-[#444448]`}>
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('+')}
          className={`${btnBase} ${operator === '+' && waitingForNew ? 'bg-white text-[#ff9f0a]' : 'bg-[#ff9f0a] hover:bg-[#ffb340]'}`}
        >
          +
        </button>

        <button
          type="button"
          onClick={() => inputDigit('0')}
          className={`${btnBase} col-span-2 bg-[#333336] hover:bg-[#444448] justify-start pl-6`}
        >
          0
        </button>
        <button type="button" onClick={inputDecimal} className={`${btnBase} bg-[#333336] hover:bg-[#444448]`}>
          .
        </button>
        <button type="button" onClick={handleEquals} className={`${btnBase} bg-[#ff9f0a] hover:bg-[#ffb340]`}>
          =
        </button>
      </div>

      {/* History Tape Drawer */}
      {showHistory && (
        <div className="absolute inset-x-3 top-11 bottom-3 bg-[#242426]/95 backdrop-blur-xl rounded-2xl border border-white/15 p-3 flex flex-col z-10 shadow-2xl">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
            <span className="text-xs font-semibold">History</span>
            <div className="flex gap-2">
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-[11px] text-red-400 flex items-center gap-1 hover:opacity-80"
                >
                  <FaTrash className="text-[9px]" /> Clear
                </button>
              )}
              <button type="button" onClick={() => setShowHistory(false)} className="text-[11px] opacity-60 hover:opacity-100">
                Done
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-macos space-y-1.5">
            {history.length === 0 ? (
              <div className="text-xs opacity-45 text-center py-8">No calculations yet</div>
            ) : (
              history.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    setDisplay(h.result);
                    setShowHistory(false);
                  }}
                  className="w-full text-right p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <div className="text-[11px] opacity-50 tabular-nums">{h.expr}</div>
                  <div className="text-base font-medium tabular-nums">{h.result}</div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CalculatorApp;
