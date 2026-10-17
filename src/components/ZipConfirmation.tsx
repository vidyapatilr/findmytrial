import { useEffect, useState } from "react";
import { lookupZipConfirmation } from "@/lib/zip-confirmation";

export function ZipConfirmation({ zip, hidden = false }: { zip: string; hidden?: boolean }) {
  const [confirmation, setConfirmation] = useState<{ zip: string; label: string } | null>(null);

  useEffect(() => {
    let current = true;
    void lookupZipConfirmation(zip).then((label) => {
      if (current) setConfirmation(label ? { zip, label } : null);
    });
    return () => { current = false; };
  }, [zip]);

  const label = !hidden && confirmation?.zip === zip ? confirmation.label : null;
  return (
    <div aria-live="polite" aria-atomic="true">
      {label && <p className="mt-2 text-left text-[0.85rem] text-muted-foreground">{label}</p>}
    </div>
  );
}