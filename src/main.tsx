import React from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App";
import { load } from "./storage";
const root = createRoot(document.getElementById("root")!);
load()
  .then(saved=>root.render(<App initial={saved}/>))
  .catch(() =>
    root.render(
      <p>
        Não foi possível abrir a carreira. Verifique a permissão de
        armazenamento. Seus dados não foram substituídos.
      </p>,
    ),
  );
