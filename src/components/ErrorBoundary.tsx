import { Component, type ReactNode } from "react";

/** Shows a message instead of a blank screen if something breaks. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="p-6 text-sm">
        <p className="mb-3">Something went wrong on this screen.</p>
        <button className="link" onClick={() => window.location.reload()}>Reload the app</button>
      </div>
    );
  }
}
