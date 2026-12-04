import { useEffect, useState } from "react";

export default function App() {
  const [rezepte, setRezepte] = useState([]);

  useEffect(() => {
    fetch("/api/recipes")            // Vite nimmt "/api" vorm Weiterleiten raus
      .then((r) => r.json())
      .then(setRezepte);
  }, []);

  return (
    <ul>
      {rezepte.map((r) => (
        <li key={r.id}>{r.title} — {r.minutes} Min, {r.portions} Portionen</li>
      ))}
    </ul>
  );
}