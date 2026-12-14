import React from 'react'

type LexicalNode = {
  type?: string
  text?: string
  format?: number | string
  tag?: string
  listType?: string
  children?: LexicalNode[]
  fields?: { url?: string; newTab?: boolean }
  [key: string]: unknown
}

export type RichTextData = { root?: LexicalNode } | null | undefined

function renderInline(node: LexicalNode, key: number): React.ReactNode {
  if (node.type === 'text') {
    let el: React.ReactNode = node.text ?? ''
    const fmt = typeof node.format === 'number' ? node.format : 0
    if (fmt & 1) el = <strong>{el}</strong>
    if (fmt & 2) el = <em>{el}</em>
    if (fmt & 16) el = <code>{el}</code>
    return <React.Fragment key={key}>{el}</React.Fragment>
  }
  if (node.type === 'link' || node.type === 'autolink') {
    const url = node.fields?.url ?? ''
    const children = (node.children ?? []).map((c, i) => renderInline(c, i))
    if (!url) return <React.Fragment key={key}>{children}</React.Fragment>
    return (
      <a
        key={key}
        href={url}
        {...(url.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
      >
        {children}
      </a>
    )
  }
  if (node.type === 'linebreak') return <br key={key} />
  return (
    <React.Fragment key={key}>
      {(node.children ?? []).map((c, i) => renderInline(c, i))}
    </React.Fragment>
  )
}

function renderBlock(node: LexicalNode, key: number): React.ReactNode {
  const children = (node.children ?? []).map((c, i) => renderInline(c, i))
  switch (node.type) {
    case 'paragraph':
      return node.children?.length ? <p key={key}>{children}</p> : null
    case 'heading': {
      const Tag = (
        ['h2', 'h3', 'h4', 'h5', 'h6'].includes(node.tag ?? '') ? node.tag : 'h3'
      ) as 'h2'
      return <Tag key={key}>{children}</Tag>
    }
    case 'list': {
      const items = (node.children ?? []).map((item, i) => (
        <li key={i}>{(item.children ?? []).map((c, j) => renderInline(c, j))}</li>
      ))
      return node.listType === 'number' ? <ol key={key}>{items}</ol> : <ul key={key}>{items}</ul>
    }
    case 'quote':
      return <blockquote key={key}>{children}</blockquote>
    default:
      return node.children?.length ? <React.Fragment key={key}>{children}</React.Fragment> : null
  }
}

export function RichText({ data, className }: { data: RichTextData; className?: string }) {
  const root = data?.root
  if (!root?.children?.length) return null
  return <div className={className}>{root.children.map((n, i) => renderBlock(n, i))}</div>
}
