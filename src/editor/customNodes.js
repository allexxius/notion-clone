import katex from 'katex'
import 'katex/dist/katex.min.css'
import { Node } from '@tiptap/core'

export const VideoEmbed = Node.create({
  name: 'videoEmbed', group: 'block', atom: true,
  addAttributes() { return { src: { default: null }, type: { default: 'iframe' } } },
  parseHTML() { return [{ tag: 'div[data-video-embed]' }] },
  renderHTML({ HTMLAttributes }) {
    if (HTMLAttributes.type === 'video') {
      return ['div', { 'data-video-embed': 'true', class: 'video-embed' }, ['video', { src: HTMLAttributes.src, controls: 'true' }]]
    }
    return ['div', { 'data-video-embed': 'true', class: 'video-embed' }, ['iframe', {
      src: HTMLAttributes.src, title: 'Embedded video', frameborder: '0',
      allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture', allowfullscreen: 'true'
    }]]
  },
  addCommands() { return { setVideoEmbed: attributes => ({ commands }) => commands.insertContent({ type: this.name, attrs: attributes }) } }
})

export const AudioEmbed = Node.create({
  name: 'audioEmbed', group: 'block', atom: true,
  addAttributes() { return { src: { default: null } } },
  parseHTML() { return [{ tag: 'div[data-audio-embed]' }] },
  renderHTML({ HTMLAttributes }) {
    return ['div', { 'data-audio-embed': 'true', class: 'audio-embed' }, ['audio', { src: HTMLAttributes.src, controls: 'true' }]]
  },
  addCommands() { return { setAudioEmbed: attributes => ({ commands }) => commands.insertContent({ type: this.name, attrs: attributes }) } }
})

export const FileEmbed = Node.create({
  name: 'fileEmbed', group: 'block', atom: true,
  addAttributes() { return { src: { default: null }, name: { default: 'File' }, size: { default: 0 } } },
  parseHTML() { return [{ tag: 'div[data-file-embed]' }] },
  renderHTML({ HTMLAttributes }) {
    const size = Number(HTMLAttributes.size) || 0
    const sizeLabel = size < 1024 * 1024 ? `${Math.max(1, Math.round(size / 1024))} KB` : `${(size / (1024 * 1024)).toFixed(1)} MB`
    return ['div', { 'data-file-embed': 'true', class: 'file-embed' },
      ['a', { href: HTMLAttributes.src, download: HTMLAttributes.name },
        ['span', { class: 'file-embed-icon' }, '📄'],
        ['span', { class: 'file-embed-copy' }, ['strong', {}, HTMLAttributes.name], ['small', {}, sizeLabel]]
      ]
    ]
  },
  addCommands() { return { setFileEmbed: attributes => ({ commands }) => commands.insertContent({ type: this.name, attrs: attributes }) } }
})

export const WebEmbed = Node.create({
  name: 'webEmbed', group: 'block', atom: true,
  addAttributes() { return { src: { default: null }, title: { default: 'Embedded page' } } },
  parseHTML() { return [{ tag: 'div[data-web-embed]' }] },
  renderHTML({ HTMLAttributes }) {
    return ['div', { 'data-web-embed': 'true', class: 'web-embed' },
      ['iframe', { src: HTMLAttributes.src, title: HTMLAttributes.title, loading: 'lazy', sandbox: 'allow-scripts allow-same-origin allow-forms allow-popups' }]
    ]
  },
  addCommands() { return { setWebEmbed: attributes => ({ commands }) => commands.insertContent({ type: this.name, attrs: attributes }) } }
})

export const BookmarkCard = Node.create({
  name: 'bookmarkCard', group: 'block', atom: true,
  addAttributes() { return { src: { default: null }, title: { default: '' }, domain: { default: '' } } },
  parseHTML() { return [{ tag: 'div[data-bookmark-card]' }] },
  renderHTML({ HTMLAttributes }) {
    return ['div', { 'data-bookmark-card': 'true', class: 'bookmark-card' },
      ['a', { href: HTMLAttributes.src, target: '_blank', rel: 'noopener noreferrer' },
        ['span', { class: 'bookmark-copy' }, ['strong', {}, HTMLAttributes.title || 'Bookmark'], ['small', {}, HTMLAttributes.src]],
        ['span', { class: 'bookmark-domain' }, HTMLAttributes.domain]
      ]
    ]
  },
  addCommands() { return { setBookmarkCard: attributes => ({ commands }) => commands.insertContent({ type: this.name, attrs: attributes }) } }
})

export const EquationBlock = Node.create({
  name: 'equationBlock', group: 'block', atom: true,
  addAttributes() { return { expression: { default: 'E = mc^2' } } },
  parseHTML() { return [{ tag: 'div[data-equation-block]' }] },
  renderHTML({ HTMLAttributes }) {
    return ['div', { 'data-equation-block': 'true', class: 'equation-block', 'data-expression': HTMLAttributes.expression }]
  },
  addNodeView() {
    return ({ node, getPos }) => {
      const dom = document.createElement('div')
      dom.className = 'equation-block'
      dom.setAttribute('data-equation-block', 'true')
      dom.contentEditable = 'false'
      const render = document.createElement('div')
      render.className = 'equation-render'
      dom.appendChild(render)
      const edit = document.createElement('button')
      edit.type = 'button'
      edit.className = 'equation-edit'
      edit.textContent = 'Edit equation'
      dom.appendChild(edit)
      const draw = expression => {
        render.textContent = ''
        try { katex.render(expression || 'E = mc^2', render, { throwOnError: false, displayMode: true }) }
        catch { render.textContent = expression || 'E = mc^2' }
      }
      draw(node.attrs.expression)
      const dispatchEdit = event => {
        event.preventDefault()
        dom.dispatchEvent(new CustomEvent('equation-edit', { bubbles: true, detail: { expression: node.attrs.expression, pos: getPos?.() ?? null } }))
      }
      dom.addEventListener('dblclick', dispatchEdit)
      edit.addEventListener('click', dispatchEdit)
      return { dom, update(updatedNode) {
        if (updatedNode.type.name !== 'equationBlock') return false
        draw(updatedNode.attrs.expression)
        return true
      } }
    }
  },
  addCommands() { return { setEquationBlock: attributes => ({ commands }) => commands.insertContent({ type: this.name, attrs: attributes }) } }
})

export const CalloutBlock = Node.create({
  name: 'calloutBlock', group: 'block', content: 'inline*', defining: true,
  addAttributes() { return { icon: { default: '💡' }, tone: { default: 'gray' } } },
  parseHTML() { return [{ tag: 'div[data-callout-block]' }] },
  renderHTML({ HTMLAttributes }) {
    return ['div', { 'data-callout-block': 'true', class: `callout-block callout-${HTMLAttributes.tone || 'gray'}` },
      ['span', { class: 'callout-icon', contenteditable: 'false' }, HTMLAttributes.icon || '💡'],
      ['div', { class: 'callout-content' }, 0]
    ]
  },
  addCommands() {
    return { setCalloutBlock: attributes => ({ commands }) => commands.insertContent({
      type: this.name, attrs: attributes, content: [{ type: 'text', text: 'Type something...' }]
    }) }
  }
})
