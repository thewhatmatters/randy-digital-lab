import Link from 'next/link'
import Image from 'next/image'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { highlight } from 'sugar-high'
import smartypants from 'remark-smartypants'
import React from 'react'
import { Margin, PullQuote, Figure, Caption } from 'app/components/margin'
import { SaganLoop } from 'app/components/sagan-loop'
import { HowWeWork } from 'app/components/how-we-work'
import { WorkFigure } from 'app/components/work-figure'
import { LineChart } from 'app/components/charts/line-chart'
import { StackMatrix } from 'app/components/charts/stack-matrix'

function Table({ data }) {
  let headers = data.headers.map((header, index) => (
    <th key={index}>{header}</th>
  ))
  let rows = data.rows.map((row, index) => (
    <tr key={index}>
      {row.map((cell, cellIndex) => (
        <td key={cellIndex}>{cell}</td>
      ))}
    </tr>
  ))

  return (
    <table>
      <thead>
        <tr>{headers}</tr>
      </thead>
      <tbody>{rows}</tbody>
    </table>
  )
}

function CustomLink(props) {
  let href = props.href

  if (href.startsWith('/')) {
    return (
      <Link href={href} {...props}>
        {props.children}
      </Link>
    )
  }

  if (href.startsWith('#')) {
    return <a {...props} />
  }

  return <a target="_blank" rel="noopener noreferrer" {...props} />
}

function RoundedImage(props) {
  return <Image alt={props.alt} className="rounded-lg" {...props} />
}

function Code({ children, ...props }) {
  let codeHTML = highlight(children)
  return <code dangerouslySetInnerHTML={{ __html: codeHTML }} {...props} />
}

function slugify(str) {
  return str
    .toString()
    .toLowerCase()
    .trim() // Remove whitespace from both ends of a string
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/&/g, '-and-') // Replace & with 'and'
    .replace(/[^\w\-]+/g, '') // Remove all non-word characters except for -
    .replace(/\-\-+/g, '-') // Replace multiple - with single -
}

function createHeading(level) {
  const Heading = ({ children }) => {
    let slug = slugify(children)
    return React.createElement(
      `h${level}`,
      { id: slug },
      [
        React.createElement('a', {
          href: `#${slug}`,
          key: `link-${slug}`,
          className: 'anchor',
        }),
      ],
      children
    )
  }

  Heading.displayName = `Heading${level}`

  return Heading
}

let components = {
  h1: createHeading(1),
  h2: createHeading(2),
  h3: createHeading(3),
  h4: createHeading(4),
  h5: createHeading(5),
  h6: createHeading(6),
  Image: RoundedImage,
  a: CustomLink,
  code: Code,
  Table,
  Margin,
  PullQuote,
  Figure,
  Caption,
  LineChart,
  StackMatrix,
  SaganLoop,
  HowWeWork,
  WorkFigure,
}

export function CustomMDX(props) {
  return (
    <MDXRemote
      {...props}
      components={{ ...components, ...(props.components || {}) }}
      options={{
        // Editorial typography: curly quotes/apostrophes, true em/en dashes,
        // ellipses. Skips code blocks. (next-mdx-remote merges these options.)
        mdxOptions: { remarkPlugins: [smartypants] },
        // Allow JS expression attributes in MDX (e.g. <LineChart points={[…]} />).
        // next-mdx-remote strips ALL expressions by default (blockJS) to stop
        // arbitrary eval from untrusted MDX — but every note here is our own
        // first-party content, so we opt in. blockDangerousJS stays on, so
        // genuinely dangerous calls are still removed; plain array/object
        // literals pass through.
        blockJS: false,
        ...(props.options || {}),
      }}
    />
  )
}
