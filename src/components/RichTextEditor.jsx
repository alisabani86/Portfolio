import { useMemo, useRef, forwardRef, useImperativeHandle } from 'react'
import ReactQuill, { Quill } from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import hljs from 'highlight.js'
import 'highlight.js/styles/atom-one-dark.css'

// Register syntax highlighter with Quill
if (typeof window !== 'undefined') {
  window.hljs = hljs
}

const RichTextEditor = forwardRef(({ value, onChange, placeholder = "Start typing...", onImageRequest, onVideoRequest }, ref) => {
  const quillRef = useRef(null)

  // Expose methods to parent component
  useImperativeHandle(ref, () => ({
    insertHTML: (html) => {
      const quill = quillRef.current?.getEditor()
      if (quill) {
        const range = quill.getSelection(true)
        const index = range ? range.index : quill.getLength()
        quill.clipboard.dangerouslyPasteHTML(index, html)
      }
    },
    getEditor: () => quillRef.current?.getEditor()
  }))

  // Custom toolbar configuration
  const modules = useMemo(() => ({
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['link', 'image'],
      ['code-block'],
      ['clean']
    ],
    syntax: {
      highlight: (text) => hljs.highlightAuto(text).value,
    },
  }), [])

  const formats = [
    'header',
    'bold', 'italic', 'underline',
    'list', 'bullet',
    'link', 'image',
    'code-block'
  ]

  return (
    <div className="rich-text-editor">
      <ReactQuill
        ref={quillRef}
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
        style={{
          background: '#0a0a0a',
          borderRadius: '8px',
          border: '1px solid #333',
        }}
      />
      <style>{`
        /* Custom styling for dark theme */
        .rich-text-editor .ql-toolbar {
          background: #111;
          border: 1px solid #333 !important;
          border-radius: 8px 8px 0 0;
          padding: 0.75rem;
        }

        .rich-text-editor .ql-container {
          border: 1px solid #333 !important;
          border-radius: 0 0 8px 8px;
          background: #0a0a0a;
          min-height: 150px;
          font-size: 1rem;
        }

        .rich-text-editor .ql-editor {
          color: #e5e5e5;
          min-height: 150px;
          line-height: 1.6;
        }

        .rich-text-editor .ql-editor.ql-blank::before {
          color: #666;
          font-style: normal;
        }

        /* Toolbar button styles */
        .rich-text-editor .ql-stroke {
          stroke: #888 !important;
        }

        .rich-text-editor .ql-fill {
          fill: #888 !important;
        }

        .rich-text-editor .ql-picker-label {
          color: #888 !important;
        }

        .rich-text-editor button:hover .ql-stroke,
        .rich-text-editor button.ql-active .ql-stroke {
          stroke: #667eea !important;
        }

        .rich-text-editor button:hover .ql-fill,
        .rich-text-editor button.ql-active .ql-fill {
          fill: #667eea !important;
        }

        .rich-text-editor .ql-picker-label:hover,
        .rich-text-editor .ql-picker-label.ql-active {
          color: #667eea !important;
        }

        /* Dropdown styles */
        .rich-text-editor .ql-picker-options {
          background: #111;
          border: 1px solid #333;
          padding: 0.5rem;
        }

        .rich-text-editor .ql-picker-item {
          color: #e5e5e5;
        }

        .rich-text-editor .ql-picker-item:hover {
          color: #667eea;
        }

        /* Editor content styles */
        .rich-text-editor .ql-editor strong {
          font-weight: 700;
          color: #e5e5e5;
        }

        .rich-text-editor .ql-editor em {
          font-style: italic;
          color: #b8b8b8;
        }

        .rich-text-editor .ql-editor u {
          text-decoration: underline;
          color: #e5e5e5;
        }

        .rich-text-editor .ql-editor h1,
        .rich-text-editor .ql-editor h2,
        .rich-text-editor .ql-editor h3 {
          color: #e5e5e5;
          font-weight: 700;
          margin: 1rem 0 0.5rem;
        }

        .rich-text-editor .ql-editor h1 {
          font-size: 2rem;
        }

        .rich-text-editor .ql-editor h2 {
          font-size: 1.5rem;
        }

        .rich-text-editor .ql-editor h3 {
          font-size: 1.25rem;
        }

        .rich-text-editor .ql-editor ol,
        .rich-text-editor .ql-editor ul {
          padding-left: 1.5rem;
          margin: 0.5rem 0;
        }

        .rich-text-editor .ql-editor ol li,
        .rich-text-editor .ql-editor ul li {
          color: #e5e5e5;
          margin: 0.25rem 0;
        }

        .rich-text-editor .ql-editor a {
          color: #667eea;
          text-decoration: underline;
        }

        .rich-text-editor .ql-editor a:hover {
          color: #764ba2;
        }

        /* Image styles */
        .rich-text-editor .ql-editor img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          margin: 1rem 0;
          display: block;
        }

        .rich-text-editor .ql-editor iframe {
          max-width: 100%;
          border-radius: 8px;
          margin: 1rem 0;
        }

        /* Active button state */
        .rich-text-editor .ql-toolbar button.ql-active {
          background: rgba(102, 126, 234, 0.2);
          border-radius: 4px;
        }

        /* Focus state */
        .rich-text-editor .ql-container.ql-snow {
          border-color: #333 !important;
        }

        .rich-text-editor .ql-editor:focus {
          outline: none;
        }

        /* Code block styles */
        .rich-text-editor .ql-editor pre.ql-syntax {
          background: #1e1e1e;
          color: #e5e5e5;
          border: 1px solid #333;
          border-radius: 8px;
          padding: 1rem;
          margin: 1rem 0;
          overflow-x: auto;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Consolas', 'source-code-pro', monospace;
          font-size: 0.9rem;
          line-height: 1.5;
        }

        /* Syntax highlighting overrides for dark theme */
        .rich-text-editor .ql-editor pre.ql-syntax .hljs-comment,
        .rich-text-editor .ql-editor pre.ql-syntax .hljs-quote {
          color: #7f848e;
        }

        .rich-text-editor .ql-editor pre.ql-syntax .hljs-keyword,
        .rich-text-editor .ql-editor pre.ql-syntax .hljs-selector-tag {
          color: #c678dd;
        }

        .rich-text-editor .ql-editor pre.ql-syntax .hljs-string,
        .rich-text-editor .ql-editor pre.ql-syntax .hljs-attr {
          color: #98c379;
        }

        .rich-text-editor .ql-editor pre.ql-syntax .hljs-number,
        .rich-text-editor .ql-editor pre.ql-syntax .hljs-literal {
          color: #d19a66;
        }

        .rich-text-editor .ql-editor pre.ql-syntax .hljs-function,
        .rich-text-editor .ql-editor pre.ql-syntax .hljs-title {
          color: #61afef;
        }

        .rich-text-editor .ql-editor pre.ql-syntax .hljs-variable,
        .rich-text-editor .ql-editor pre.ql-syntax .hljs-name {
          color: #e06c75;
        }

        /* Code block button in toolbar */
        .rich-text-editor .ql-toolbar button.ql-code-block {
          position: relative;
        }

        .rich-text-editor .ql-toolbar button.ql-code-block:after {
          content: '</>';
          font-family: monospace;
          font-size: 14px;
          font-weight: bold;
        }
      `}</style>
    </div>
  )
})

export default RichTextEditor
