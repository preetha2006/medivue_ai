import { useState, useCallback } from "react";

const STORAGE_KEY = "medivue_report_history";

function loadReports() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveReports(reports) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
}

export function useReportHistory() {
  const [reports, setReports] = useState(loadReports);

  const addReport = useCallback((report) => {
    setReports(prev => {
      const updated = [...prev, report];
      saveReports(updated);
      return updated;
    });
  }, []);

  const deleteReport = useCallback((id) => {
    setReports(prev => {
      const updated = prev.filter(r => r.id !== id);
      saveReports(updated);
      return updated;
    });
  }, []);

  const clearAll = useCallback(() => {
    setReports([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const getReport = useCallback((id) => {
    return reports.find(r => r.id === id);
  }, [reports]);

  return { reports, addReport, deleteReport, clearAll, getReport };
}