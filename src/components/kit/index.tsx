import { useId, useRef, useState, type ReactNode } from 'react';
import { HexColorPicker } from 'react-colorful';
import { Check, Copy, Upload } from 'lucide-react';
import { normalizeHex } from '../../lib/color';
import { t } from '../../lib/i18n';

/** Controls on the left, the result on the right. Every tool uses this. */
export function Workbench({ controls, children, wide }: { controls: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <div className={`mk-bench${wide ? ' mk-bench-wide' : ''}`}>
      <div className="mk-controls">{controls}</div>
      <div className="mk-result">{children}</div>
    </div>
  );
}

export function Panel({ title, children, action }: { title?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="mk-panel">
      {(title || action) && <header className="mk-panel-head">{title && <h2>{title}</h2>}{action}</header>}
      {children}
    </section>
  );
}

/** The thick black frame. Only ever wraps the thing the tool produces. */
export function Stage({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mk-stage ${className}`}>{children}</div>;
}

export function Field({ label, hint, error, children }: { label: string; hint?: ReactNode; error?: string | null; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="mk-field">
      <label htmlFor={id}>{label}</label>
      {children(id)}
      {error ? <p className="mk-error" role="alert">{error}</p> : hint ? <p className="mk-hint">{hint}</p> : null}
    </div>
  );
}

export function TextField({ label, value, onChange, hint, error, ...rest }: { label: string; value: string; onChange: (v: string) => void; hint?: ReactNode; error?: string | null } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(id) => <input id={id} className="mk-input" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} {...rest} />}
    </Field>
  );
}

export function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="mk-segmented" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

export function CopyButton({ text, label = t('Copy'), className = 'mk-btn mk-btn-quiet' }: { text: string; label?: string; className?: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setState('done'); } catch { setState('failed'); }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 1800);
  };
  return (
    <button type="button" className={`${className}${state === 'done' ? ' is-done' : ''}`} onClick={copy} disabled={!text} aria-live="polite">
      {state === 'done' ? <Check size={16} /> : <Copy size={16} />}
      {state === 'done' ? t('Copied') : state === 'failed' ? t('Copy blocked') : label}
    </button>
  );
}

/** Visual picker plus a HEX box that accepts half-typed values without breaking the preview. */
export function ColorField({ label, value, onChange, open = false }: { label: string; value: string; onChange: (hex: string) => void; open?: boolean }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [shown, setShown] = useState(open);
  const id = useId();
  return (
    <div className="mk-field">
      <label htmlFor={id}>{label}</label>
      <div className="mk-color-row">
        <button type="button" className="mk-swatch-btn" style={{ background: value }} aria-label={shown ? t('Hide color picker: {name}', { name: label }) : t('Show color picker: {name}', { name: label })} aria-expanded={shown} onClick={() => setShown(!shown)} />
        <input
          id={id} className="mk-input mk-code" value={draft ?? value} spellCheck={false} maxLength={7}
          aria-invalid={draft !== null && !normalizeHex(draft)}
          onChange={(e) => { setDraft(e.target.value); const hex = normalizeHex(e.target.value); if (hex && e.target.value.replace('#', '').length === 6) onChange(hex); }}
          onBlur={() => { const hex = draft && normalizeHex(draft); if (hex) onChange(hex); setDraft(null); }}
        />
      </div>
      {shown && <HexColorPicker color={value} onChange={(c) => onChange(c.toUpperCase())} />}
    </div>
  );
}

export function DropZone({ multiple, onFiles, title, note, compact }: { multiple?: boolean; onFiles: (files: File[]) => void; title: string; note: string; compact?: boolean }) {
  const [over, setOver] = useState(false);
  const id = useId();
  return (
    <label
      htmlFor={id} className={`mk-drop${over ? ' is-over' : ''}${compact ? ' is-compact' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); onFiles([...e.dataTransfer.files]); }}
    >
      <Upload size={compact ? 20 : 36} aria-hidden />
      <strong>{title}</strong>
      <span>{note}</span>
      <input id={id} type="file" accept="image/*" multiple={multiple} className="mk-sr" onChange={(e) => { onFiles([...(e.target.files ?? [])]); e.target.value = ''; }} />
    </label>
  );
}
