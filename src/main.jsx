import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Uncaught React error:", error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mx-auto mt-10 grid max-w-xl gap-3 rounded-xl border bg-card p-8 shadow-lg">
        <h2 className="text-lg font-bold text-destructive">Error en la aplicación / Application error</h2>
        <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs">{String(this.state.error)}</pre>
        <button
          type="button"
          className="w-fit rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          onClick={() => {
            window.localStorage.clear();
            window.location.reload();
          }}
        >
          Limpiar datos locales y reiniciar / Clear local data and restart
        </button>
      </div>
    );
  }
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
