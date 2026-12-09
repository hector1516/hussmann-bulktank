import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EmailList({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  const add = () => {
    const email = input.trim();
    if (!email) return;
    if (!EMAIL_RE.test(email)) { setError("Correo inválido"); return; }
    if (value.includes(email)) { setError("Ya existe"); return; }
    onChange([...value, email]);
    setInput("");
    setError("");
  };

  const remove = (e: string) => onChange(value.filter((x) => x !== e));

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          placeholder="correo@empresa.com"
          value={input}
          onChange={(e) => { setInput(e.target.value); setError(""); }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
        />
        <Button type="button" onClick={add}>Agregar</Button>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      <div className="flex flex-wrap gap-2">
        {value.map((e) => (
          <span key={e} className="inline-flex items-center gap-1 rounded-full bg-neutral-200 dark:bg-neutral-800 px-3 py-1 text-sm">
            {e}
            <button type="button" onClick={() => remove(e)} className="text-neutral-500 hover:text-red-500">
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        {value.length === 0 && <span className="text-xs text-neutral-400">Sin destinatarios.</span>}
      </div>
    </div>
  );
}