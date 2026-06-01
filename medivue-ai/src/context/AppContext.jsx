import { createContext, useContext, useState, useCallback } from "react";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [apiKey, setApiKeyState] = useState(
    () => localStorage.getItem("gemini_api_key") || ""
  );
  const [currentReport, setCurrentReport] = useState(null);
  const [reports, setReports] = useState(() => {
    try { return JSON.parse(localStorage.getItem("medivue_report_history") || "[]"); }
    catch { return []; }
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  const setApiKey = useCallback((key) => {
    localStorage.setItem("gemini_api_key", key);
    setApiKeyState(key);
  }, []);

  const clearApiKey = useCallback(() => {
    localStorage.removeItem("gemini_api_key");
    setApiKeyState("");
  }, []);

  const saveReport = useCallback((report) => {
    setReports(prev => {
      const updated = [...prev, report];
      localStorage.setItem("medivue_report_history", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteReport = useCallback((id) => {
    setReports(prev => {
      const updated = prev.filter(r => r.id !== id);
      localStorage.setItem("medivue_report_history", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearAllReports = useCallback(() => {
    setReports([]);
    localStorage.removeItem("medivue_report_history");
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return (
    <AppContext.Provider value={{
      // API Key
      apiKey,
      setApiKey,
      clearApiKey,
      hasApiKey: !!apiKey,

      // Current analysis
      currentReport,
      setCurrentReport,
      isAnalyzing,
      setIsAnalyzing,
      error,
      setError,
      clearError,

      // Report history
      reports,
      saveReport,
      deleteReport,
      clearAllReports,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}