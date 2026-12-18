import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/app/styles/index.css";
import { Providers } from "@/app/providers";
import { applyTheme, watchSystemTheme } from "@/shared/lib/theme";
import { openDatePickerOnClick } from "@/shared/lib/openDatePicker";

applyTheme();
watchSystemTheme();
openDatePickerOnClick();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Providers />
  </StrictMode>,
);
