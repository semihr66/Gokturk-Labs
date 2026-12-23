import { Component, type ReactNode } from "react";
import { EMAIL } from "@/lib/site";

export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="hero hero--page"><div className="wrap">
        <h1>Sayfa açılırken bir hata oldu.</h1>
        <p className="hero__text">Yenilemek çoğu zaman yeterli olur. Sürerse {EMAIL} adresine yazabilirsin.</p>
        <button type="button" className="btn" onClick={() => window.location.reload()}>Sayfayı yenile</button>
      </div></main>
    );
  }
}
