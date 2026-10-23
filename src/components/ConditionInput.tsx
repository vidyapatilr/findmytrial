import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { fetchConditionNames } from "@/lib/conditions";

const listBox =
  "absolute left-0 right-0 top-full z-30 mt-1 max-h-80 overflow-auto rounded-[10px] border border-border bg-card py-1 font-sans shadow-[0_8px_24px_rgba(45,45,45,0.08)]";
const listRow = "block w-full cursor-pointer px-4 py-2 text-left text-[0.95rem] leading-snug text-foreground";
const listRowActive = "bg-tag";

type Props = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  /** Called after a suggestion row is picked (field is already filled). */
  onPick?: (name: string) => void;
  className: string;
  invalidClassName?: string;
  invalid?: boolean;
  placeholder: string;
  ariaLabel?: string;
  /** id(s) of visible helper text to announce with the field. */
  ariaDescribedby?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;

};

/**
 * The shared "Condition, treatment or study name" field used on the Search
 * page and the Home page mini search. Free text always works: the first row
 * is the typed text and pressing Enter searches.
 */
export function ConditionInput({ id, value, onChange, onPick, className, invalidClassName = "", invalid, placeholder, ariaLabel = "Condition, treatment or study name", ariaDescribedby, inputRef }: Props) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [status, setStatus] = useState<"loading" | "done" | "failed">("loading");
  const innerRef = useRef<HTMLInputElement>(null);
  const ref = inputRef ?? innerRef;
  // Only suggest once the person is actually typing — a restored search should
  // not pop a list open on arrival.
  const typingRef = useRef(false);
  const pickedRef = useRef(false);

  useEffect(() => {
    if (pickedRef.current) {
      pickedRef.current = false;
      setSuggestions([]);
      setOpen(false);
      setActive(-1);
      return;
    }
    const q = value.trim();
    if (!typingRef.current || q.length < 2) {
      setSuggestions([]);
      setOpen(false);
      setActive(-1);
      return;
    }
    // The typed text is always the first row, so the list opens right away.
    setOpen(true);
    setActive(0);
    setSuggestions([]);
    setStatus("loading");
    const ac = new AbortController();
    const timer = setTimeout(() => {
      fetchConditionNames(q, 8, ac.signal)
        .then((names) => {
          setSuggestions(names.filter((n) => n.toLowerCase() !== q.toLowerCase()).slice(0, 8));
          setStatus("done");
        })
        .catch(() => {
          if (!ac.signal.aborted) setStatus("failed");
        });
    }, 300);
    return () => {
      clearTimeout(timer);
      ac.abort();
    };
  }, [value]);

  function pick(name: string) {
    pickedRef.current = true;
    typingRef.current = true;
    onChange(name);
    setSuggestions([]);
    setOpen(false);
    setActive(-1);
    onPick ? onPick(name) : ref.current?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    typingRef.current = true;
    if (!open) return;
    const total = suggestions.length + 1;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % total);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? total - 1 : i - 1));
    } else if (e.key === "Enter") {
      // Row 0 is the typed text: let Enter submit the form and search.
      if (active > 0) {
        e.preventDefault();
        pick(suggestions[active - 1] as string);
      } else {
        setOpen(false);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      setActive(-1);
    }
  }

  const q = value.trim();
  return (
    <div className="relative min-w-0 sm:flex-[2]">
      <input
        id={id}
        ref={ref}
        role="combobox"
        aria-expanded={open}
        aria-controls="cond-suggestions"
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `cond-suggestion-${active}` : undefined}
        autoComplete="off"
        aria-label={ariaLabel}
        aria-invalid={invalid}
        aria-describedby={ariaDescribedby}

        className={invalid ? `${className} ${invalidClassName}` : className}
        placeholder={placeholder}
        value={value}
        onChange={(e) => { typingRef.current = true; onChange(e.target.value); }}
        onKeyDown={onKeyDown}
        onBlur={() => { setOpen(false); setActive(-1); }}
      />
      {open && q.length >= 2 && (
        <ul
          id="cond-suggestions"
          role="listbox"
          aria-label="Condition names"
          className={listBox}
          onMouseDown={(e) => e.preventDefault()}
        >
          <li
            id="cond-suggestion-0"
            role="option"
            aria-selected={active === 0}
            className={`${listRow} font-bold text-green-text hover:bg-tag ${suggestions.length ? "border-b border-border" : ""} ${active === 0 ? listRowActive : ""}`}
            onMouseEnter={() => setActive(0)}
            onClick={() => pick(q)}
          >
            Search all trials for “{q}”
          </li>
          {status === "loading" && (
            <li role="presentation" className="px-4 py-2 text-[0.85rem] text-muted-foreground">Loading suggestions</li>
          )}
          {status === "done" && suggestions.length === 0 && (
            <li role="presentation" className="px-4 py-2 text-[0.85rem] text-muted-foreground">
              No matching condition names, but we will still search study names, treatments and keywords.
            </li>
          )}
          {suggestions.map((s, i) => (
            <li
              key={s}
              id={`cond-suggestion-${i + 1}`}
              role="option"
              aria-selected={i + 1 === active}
              className={`${listRow} hover:bg-tag ${i + 1 === active ? listRowActive : ""}`}
              onMouseEnter={() => setActive(i + 1)}
              onClick={() => pick(s)}
            >
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
