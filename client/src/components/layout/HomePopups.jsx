import { useState } from "react";
import NewYearPopup from "./NewYearPopup";
import OnlineClassPopup from "./OnlineClassPopup";

export default function HomePopups() {
  const [step, setStep] = useState("newyear"); // "newyear" -> "onlineclass" -> null

  if (step === "newyear") {
    return <NewYearPopup onClose={() => setStep("onlineclass")} />;
  }

  if (step === "onlineclass") {
    return <OnlineClassPopup onClose={() => setStep(null)} />;
  }

  return null;
}
