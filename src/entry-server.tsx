import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server.browser'
import { StaticRouter } from 'react-router-dom'
import App from './App'
import { SeoCaptureContext, webpageSchema, type SeoOptions } from './lib/seo'

/** Build-time HTML from the same React pages visitors use. Never calls booking APIs. */
export async function render(path: string): Promise<{ html: string; seo: SeoOptions; page: unknown }> {
  const capture: { current?: SeoOptions } = {}
  // SSR imports are eager, so each Suspense boundary completes synchronously.
  // No inline streaming scripts are needed under the site's existing CSP.
  const html = renderToString(
    <StrictMode><SeoCaptureContext.Provider value={capture}><StaticRouter location={path}><App /></StaticRouter></SeoCaptureContext.Provider></StrictMode>,
  )
  if (html.includes('<!--$!-->') || html.includes('id="S:0"')) throw new Error(`Unresolved server boundary: ${path}`)
  if (!capture.current) throw new Error(`Missing page metadata: ${path}`)
  return { html, seo: capture.current, page: webpageSchema(capture.current) }
}
