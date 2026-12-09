import { useEffect, useState } from "react";

// Membaca data dari localStorage
function getStoredValue(key, initialValue) {
  try {
    const saved = localStorage.getItem(key);

    return saved !== null ? JSON.parse(saved) : initialValue;
  } catch {
    return initialValue;
  }
}

// Menyimpan data ke localStorage
function setStoredValue(key, value) {
  try {
    const serializedValue = JSON.stringify(value);

    if (serializedValue !== undefined) {
      localStorage.setItem(key, serializedValue);
    }
  } catch {
    // Abaikan jika storage penuh atau diblokir browser
  }
}

export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => getStoredValue(key, initialValue));

  useEffect(() => {
    setStoredValue(key, value);
  }, [key, value]);

  return [value, setValue];
}
