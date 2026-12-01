import { useEffect } from 'react'
const DEFAULT_DESC = 'HEXA Medical Center — Interactive Healthcare Experience. Situs demonstrasi dengan data fiktif.'
export function usePageMeta(title?: string, description: string = DEFAULT_DESC) {
  useEffect(() => {
    document.title = title ? `${title} — HEXA Medical Center` : 'HEXA Medical Center — A Better Healthcare Experience'
    let m = document.querySelector('meta[name="description"]')
    if (!m) { m = document.createElement('meta'); m.setAttribute('name', 'description'); document.head.appendChild(m) }
    m.setAttribute('content', description)
  }, [title, description])
}
