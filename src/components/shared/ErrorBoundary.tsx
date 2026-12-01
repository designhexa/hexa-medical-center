import { Component, type ReactNode } from 'react'
interface Props { children: ReactNode; fallback?: ReactNode; label?: string }
export class ErrorBoundary extends Component<Props, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  componentDidCatch(e: Error) { console.error('[HEXA] ErrorBoundary:', e) }
  render() {
    if (!this.state.error) return this.props.children
    if (this.props.fallback) return this.props.fallback
    return (
      <div role="alert" className="rounded-2xl border border-alert/20 bg-alert-soft p-6 text-sm text-alert">
        {this.props.label ?? 'Bagian ini gagal dimuat.'} <button className="underline" onClick={() => this.setState({ error: null })}>Coba lagi</button>
      </div>
    )
  }
}
