import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { contact } from '../lib/data'

export default function CopyAddress() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle')
  async function copy() {
    try {
      await navigator.clipboard.writeText(contact.email)
      setStatus('copied')
      window.dispatchEvent(new Event('legacy:address-copied'))
    } catch {
      setStatus('manual')
    }
  }
  return (
    <div className="copy-address">
      <button type="button" onClick={copy}>
        {status === 'copied' ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
        Copy email address
      </button>
      <span role="status">{status === 'copied' ? 'Copied' : status === 'manual' ? contact.email : ''}</span>
    </div>
  )
}
