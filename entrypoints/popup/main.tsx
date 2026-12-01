import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

function App() {
  const [count, setCount] = useState(0);

  return (
    <main>
      <h1>Zeta Mini</h1>
      <p>WXT + React + TypeScript</p>
      <button type="button" onClick={() => setCount((value) => value + 1)}>
        count is {count}
      </button>
    </main>
  );
}

createRoot(document.getElementById('app')!).render(<App />);
