import React, { useEffect, useState } from "react";
import { checkUpdate, dismissUpdate, openLink, type Update } from "./update";
import { VERSION } from "./version";

export function UpdateBanner() {
  const [up, set] = useState<Update | null>(null);
  useEffect(() => {
    let alive = true;
    checkUpdate(VERSION).then((u) => alive && set(u));
    return () => {
      alive = false;
    };
  }, []);
  if (!up) return null;
  return (
    <div className="update" role="status">
      <span>
        Nova versão <b>{up.version}</b> disponível (você usa {VERSION}).
      </span>
      <button onClick={() => openLink(up.url)}>Baixar</button>
      <button
        onClick={() => {
          dismissUpdate(up.version);
          set(null);
        }}
      >
        Dispensar
      </button>
    </div>
  );
}
