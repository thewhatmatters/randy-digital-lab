import fs from 'fs'
import path from 'path'
import styles from './how-we-work.module.scss'

// "How we work now" diagram (Product Designer's approved SVGs, kept verbatim
// in public/notes/how-we-work/). Inlined rather than <img>/<picture> so it
// follows the site's manual light/dark toggle: the SVGs read the site tokens
// (var(--color-fg) etc.) when inline, falling back to their own
// prefers-color-scheme palette as standalone files. Landscape on wide screens,
// portrait below 640px (swapped in CSS; the hidden one leaves the a11y tree).
//
// Inlining needs rewrites so the pair can share a page without leaking
// styles: the SVG's classes (.l, .s, …) are renamed per variant rather than
// scoped with a descendant selector, because shapes drawn through <use> live
// in a shadow tree that descendant selectors can't reach. Element selectors
// (svg, text) get a :where() wrapper prefix, keeping their specificity. Ids are suffixed so <use href>
// stays unique across both copies.

const DIR = path.join(process.cwd(), 'public', 'notes', 'how-we-work')

function inlineSvg(file: string, scope: string, alt: string) {
  let svg = fs.readFileSync(path.join(DIR, file), 'utf8')
  const decls: Record<string, string> = {}
  for (const [, cls, body] of Array.from(svg.matchAll(/\n\.(\w+)\{([^}]*)\}/g))) {
    decls[cls] = body
  }
  svg = svg.replace(/<style>([\s\S]*?)<\/style>/, (_, css: string) => {
    const scoped = css.replace(
      /(^|[{}])\s*([^{}@]+)\{/g,
      (_m, brace: string, sel: string) =>
        `${brace}${sel
          .split(',')
          .map((s) => s.trim())
          .map((s) =>
            s.startsWith('.') ? `.${scope}-${s.slice(1)}` : `:where(.${scope}) ${s}`
          )
          .join(',')}{`
    )
    return `<style>${scoped}</style>`
  })
  // Shapes reused via <use> are cloned into a shadow tree that the inline
  // <style> doesn't reach in Chromium, so <defs> elements also carry their
  // class declarations as an inline style (var() still inherits through).
  svg = svg.replace(/<defs>[\s\S]*?<\/defs>/, (defs) =>
    defs.replace(
      /class="([^"]*)"/g,
      (m, c: string) =>
        `${m} style="${c
          .split(/\s+/)
          .map((n) => decls[n] ?? '')
          .join(';')}"`
    )
  )
  svg = svg
    .replace(
      /class="([^"]*)"/g,
      (_, c: string) =>
        `class="${c
          .split(/\s+/)
          .map((n) => `${scope}-${n}`)
          .join(' ')}"`
    )
    .replace(/\bid="hww-/g, `id="${scope}-`)
    .replace(/href="#hww-/g, `href="#${scope}-`)
    .replace(/aria-labelledby="[^"]*"/, `aria-label="${alt}"`)
    .replace(/<svg /, '<svg class="hww-svg" ')
  return svg
}

export function HowWeWork({ alt, caption }: { alt: string; caption?: string }) {
  return (
    <figure className={styles.figure}>
      <div
        className={`${styles.wide} hww-wide`}
        dangerouslySetInnerHTML={{
          __html: inlineSvg('how-we-work.svg', 'hww-wide', alt),
        }}
      />
      <div
        className={`${styles.tall} hww-tall`}
        dangerouslySetInnerHTML={{
          __html: inlineSvg('how-we-work-portrait.svg', 'hww-tall', alt),
        }}
      />
      {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
    </figure>
  )
}
