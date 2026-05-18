import { useState } from 'react';

/**
 * Custom hook to safely interact with localStorage.
 * Handles parsing, writing, and fallback mechanisms on error.
 * 
 * @param {string} key LocalStorage key name
 * @param {any} initialValue Default value if key is not found
 */
export function useLocalStorage(key, initialValue) {
  // State to store our value
  // Pass initial state function to useState so logic is only executed once
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      // Parse stored json or if none return initialValue
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error("SmartStudy LocalStorage Error (Read):", error);
      return initialValue;
    }
  });

  // Return a wrapped version of useState's setter function that persists the new value to localStorage.
  const setValue = (value) => {
    try {
      // Allow value to be a function so we have same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      // Save state
      setStoredValue(valueToStore);
      // Save to local storage
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error("SmartStudy LocalStorage Error (Write):", error);
    }
  };

  return [storedValue, setValue];
}
