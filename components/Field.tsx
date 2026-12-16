'use client';
import { useState } from 'react';
import { RULES, check, count, squish, tidy, type FieldName } from '../lib/limits';

interface Props { id: string; rule: FieldName; label: string; value: string; onValue: (v: string) => void; rows?: number; full?: boolean; show?: boolean; extraError?: string; placeholder?: string; single?: boolean; hideLabel?: boolean }
/** Labelled input with its error and, near the limit, a counter. `show` forces the error before the field is left. */
export default function Field({ id, rule, label, value, onValue, rows = 2, full, show, extraError, placeholder, single, hideLabel }: Props) {
  const [left, setLeft] = useState(false);
  const { max } = RULES[rule], error = extraError || (show || left ? check(rule, value) : null);
  const used = count(rule === 'script' ? tidy(value) : squish(value));
  const common = { id, value, placeholder, maxLength: max + 50, 'aria-invalid': !!error, 'aria-describedby': `${id}-err`, onBlur: () => setLeft(true) };
  return (
    <div className={`field${full ? ' full' : ''}`}>
      <label htmlFor={id} className={hideLabel ? 'sr' : undefined}>{label}</label>
      {single ? <input {...common} onChange={(e) => onValue(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} /> : <textarea {...common} rows={rows} onChange={(e) => onValue(e.target.value)} />}
      <div className="meta"><span className="err" id={`${id}-err`} role="alert">{error}</span>{used > max * .7 && <span className={`count${used > max ? ' over' : ''}`}>{used} / {max}</span>}</div>
    </div>
  );
}
