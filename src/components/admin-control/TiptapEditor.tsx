import React, { useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import { Bold, Italic, Strikethrough, Underline as UnderlineIcon, Heading1, Heading2, Heading3, AlignLeft, AlignCenter, AlignRight, List, ListOrdered, Quote, Link as LinkIcon, Minus, Undo, Redo } from 'lucide-react';
import styles from './TiptapEditor.module.css';

interface TiptapEditorProps {
  content: string;
  onChange: (html: string) => void;
}

const MenuBar = ({ editor }: { editor: any }) => {
  if (!editor) {
    return null;
  }

  const toggleLink = () => {
    const previousUrl = editor.getAttributes('link').href
    const url = window.prompt('URL', previousUrl)

    if (url === null) {
      return
    }

    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }

    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }

  return (
    <div className={styles.menuBar}>
      <div className={styles.buttonGroup}>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleBold().run(); }}
          className={`${styles.toolbarBtn} ${editor.isActive('bold') ? styles.isActive : ''}`}
          title="Bold"
        >
          <Bold size={16} />
        </button>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleItalic().run(); }}
          className={`${styles.toolbarBtn} ${editor.isActive('italic') ? styles.isActive : ''}`}
          title="Italic"
        >
          <Italic size={16} />
        </button>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleStrike().run(); }}
          className={`${styles.toolbarBtn} ${editor.isActive('strike') ? styles.isActive : ''}`}
          title="Strikethrough"
        >
          <Strikethrough size={16} />
        </button>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleUnderline().run(); }}
          className={`${styles.toolbarBtn} ${editor.isActive('underline') ? styles.isActive : ''}`}
          title="Underline"
        >
          <UnderlineIcon size={16} />
        </button>
      </div>

      <div className={styles.divider} />

      <div className={styles.buttonGroup}>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleHeading({ level: 1 }).run(); }}
          className={`${styles.toolbarBtn} ${editor.isActive('heading', { level: 1 }) ? styles.isActive : ''}`}
          title="Heading 1"
        >
          <Heading1 size={16} />
        </button>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleHeading({ level: 2 }).run(); }}
          className={`${styles.toolbarBtn} ${editor.isActive('heading', { level: 2 }) ? styles.isActive : ''}`}
          title="Heading 2"
        >
          <Heading2 size={16} />
        </button>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleHeading({ level: 3 }).run(); }}
          className={`${styles.toolbarBtn} ${editor.isActive('heading', { level: 3 }) ? styles.isActive : ''}`}
          title="Heading 3"
        >
          <Heading3 size={16} />
        </button>
      </div>

      <div className={styles.divider} />

      <div className={styles.buttonGroup}>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); editor.chain().focus().setTextAlign('left').run(); }}
          className={`${styles.toolbarBtn} ${editor.isActive({ textAlign: 'left' }) ? styles.isActive : ''}`}
          title="Align Left"
        >
          <AlignLeft size={16} />
        </button>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); editor.chain().focus().setTextAlign('center').run(); }}
          className={`${styles.toolbarBtn} ${editor.isActive({ textAlign: 'center' }) ? styles.isActive : ''}`}
          title="Align Center"
        >
          <AlignCenter size={16} />
        </button>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); editor.chain().focus().setTextAlign('right').run(); }}
          className={`${styles.toolbarBtn} ${editor.isActive({ textAlign: 'right' }) ? styles.isActive : ''}`}
          title="Align Right"
        >
          <AlignRight size={16} />
        </button>
      </div>

      <div className={styles.divider} />

      <div className={styles.buttonGroup}>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleBulletList().run(); }}
          className={`${styles.toolbarBtn} ${editor.isActive('bulletList') ? styles.isActive : ''}`}
          title="Bullet List"
        >
          <List size={16} />
        </button>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleOrderedList().run(); }}
          className={`${styles.toolbarBtn} ${editor.isActive('orderedList') ? styles.isActive : ''}`}
          title="Ordered List"
        >
          <ListOrdered size={16} />
        </button>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleBlockquote().run(); }}
          className={`${styles.toolbarBtn} ${editor.isActive('blockquote') ? styles.isActive : ''}`}
          title="Blockquote"
        >
          <Quote size={16} />
        </button>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); toggleLink(); }}
          className={`${styles.toolbarBtn} ${editor.isActive('link') ? styles.isActive : ''}`}
          title="Link"
        >
          <LinkIcon size={16} />
        </button>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); editor.chain().focus().setHorizontalRule().run(); }}
          className={styles.toolbarBtn}
          title="Horizontal Rule"
        >
          <Minus size={16} />
        </button>
      </div>

      <div className={styles.divider} />

      <div className={styles.buttonGroup}>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); editor.chain().focus().undo().run(); }}
          disabled={!editor.can().undo()}
          className={styles.toolbarBtn}
          title="Undo"
        >
          <Undo size={16} />
        </button>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); editor.chain().focus().redo().run(); }}
          disabled={!editor.can().redo()}
          className={styles.toolbarBtn}
          title="Redo"
        >
          <Redo size={16} />
        </button>
      </div>
    </div>
  )
}

const TiptapEditor: React.FC<TiptapEditorProps> = ({ content, onChange }) => {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Underline,
      Link.configure({ openOnClick: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content || '', { emitUpdate: false });
    }
  }, [content, editor]);

  return (
    <div className={styles.editorContainer}>
      <MenuBar editor={editor} />
      <div className={styles.editorContentWrapper} onClick={() => editor?.chain().focus().run()}>
        <EditorContent editor={editor} className={`${styles.prose} tiptap-content`} />
      </div>
    </div>
  );
};

export default TiptapEditor;
