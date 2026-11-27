"use client";

import React, { useState, useEffect, useRef, useCallback, useReducer } from "react";
import { useEditor, EditorContent, Editor, Node as TiptapNode } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import { Table, TableRow, TableHeader, TableCell } from "@tiptap/extension-table";

import { DOMParser as PMDOMParser } from "@tiptap/pm/model";
import type { Node as PMNode } from "@tiptap/pm/model";
import { Selection } from "@tiptap/pm/state";
import type { EditorView } from "@tiptap/pm/view";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Undo2,
  Redo2,
  Trash2,
  Plus,
  Table as TableIcon,
  ChevronDown,
  Type,
  Indent,
  Outdent,
} from "lucide-react";
import {
  splitEmploymentOfferContent,
  reflowPages,
  PANTHER_PAGE_1_CAPACITY,
  PANTHER_PAGE_N_CAPACITY,
  KAVACH_PAGE_1_CAPACITY,
  KAVACH_PAGE_N_CAPACITY,
} from "@/lib/paginationHelper";
import { clipboardToHtml } from "@/lib/richPaste";
import { PantharHeader } from "./panther/letterhead/PantherHeader";
import { PantharFooter } from "./panther/letterhead/PantherFooter";
import { PantherSecondaryFooter } from "./panther/letterhead/PantherSecondaryFooter";
import { KavachHeader } from "./kavachx/letterhead/KavachHeader";
import { KavachSecondaryHeader } from "./kavachx/letterhead/KavachSecondaryHeader";
import { KavachFooter } from "./kavachx/letterhead/KavachFooter";

interface TiptapEditorProps {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
  fontSize?: number | string;
  onFontSizeChange?: (size: number) => void;
  isPanther?: boolean;
}

// -------------------------------------------------------------------------------------------------
// Manual page break node  (<hr data-manual-break="true">, hidden by CSS). Survives the schema now.
// -------------------------------------------------------------------------------------------------
const PageBreak = TiptapNode.create({
  name: "pageBreak",
  group: "block",
  atom: true,
  selectable: false,
  parseHTML() {
    return [{ tag: "hr[data-manual-break]" }];
  },
  renderHTML() {
    return ["hr", { "data-manual-break": "true" }];
  },
});

const BREAK_AT_END = /<hr\b[^>]*data-manual-break="true"[^>]*>\s*$/i;

function assembleFullDocument(pagesList: string[]): string {
  return pagesList.filter((p) => p && p.trim().length > 0).join("");
}

const normalizeHtml = (s: string) => s.replace(/\s+/g, " ").trim();

// Cursor position expressed as "characters of text before the cursor across the whole document".
// This survives any re-splitting of pages, unlike block indexes.
const textLen = (doc: PMNode, pos: number = doc.content.size) => doc.textBetween(0, pos, "\n").length;

function posForOffset(doc: PMNode, target: number): number {
  let lo = 0;
  let hi = doc.content.size;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (textLen(doc, mid) >= target) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

function htmlToSlice(view: EditorView, html: string) {
  const el = document.createElement("div");
  el.innerHTML = html;
  return PMDOMParser.fromSchema(view.state.schema).parseSlice(el, {
    context: view.state.selection.$from,
  });
}

// -------------------------------------------------------------------------------------------------
// Small toolbar button
// -------------------------------------------------------------------------------------------------
const ToolBtn: React.FC<{
  title: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
}> = ({ title, onClick, active, disabled, children }) => (
  <button
    type="button"
    // keep the text selection / focus inside the page while clicking toolbar buttons
    onMouseDown={(e) => e.preventDefault()}
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={`p-1 sm:p-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 disabled:opacity-30 disabled:cursor-not-allowed ${
      active ? "bg-black text-white shadow-xs" : "text-black/70 hover:bg-black/10 hover:text-black"
    }`}
  >
    {children}
  </button>
);

const Divider = () => <div className="w-[1px] h-4 bg-black/15 mx-0.5 sm:mx-1 shrink-0" />;

// -------------------------------------------------------------------------------------------------
// Single A4 sheet
// -------------------------------------------------------------------------------------------------
interface SingleSheetCardProps {
  pageIndex: number;
  totalPages: number;
  content: string;
  syncVersion: number;
  maxContentHeight: number;
  fontSize: number;
  isPanther: boolean;
  onContentChange: (pageIndex: number, html: string) => void;
  onPageBreak: (pageIndex: number) => void;
  onBackspaceAtStart: (pageIndex: number) => boolean;
  onEditorFocus: (editor: Editor) => void;
  onSelectionChange: () => void;
  registerEditor: (pageIndex: number, editor: Editor | null) => void;
  onRemovePage?: () => void;
  onUndo: () => void;
  onRedo: () => void;
}

const SingleSheetCard: React.FC<SingleSheetCardProps> = (props) => {
  const { pageIndex, totalPages, content, syncVersion, maxContentHeight, fontSize, isPanther, onRemovePage } = props;

  // callbacks are read through a ref so TipTap never holds a stale closure
  const latest = useRef(props);
  latest.current = props;

  const isProgrammaticUpdate = useRef(false);
  const recentEmits = useRef<string[]>([]);
  const lastSyncVersion = useRef(syncVersion);
  const isPage1 = pageIndex === 0;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: { keepMarks: true, keepAttributes: false },
        orderedList: { keepMarks: true, keepAttributes: false },
        horizontalRule: false,
        trailingNode: false, // v3 adds an empty paragraph at the end of every page otherwise
        undoRedo: false, // undo/redo is handled once, for the whole document, in the parent
        link: { openOnClick: false, autolink: false },
        // underline is already part of StarterKit v3 (do not add @tiptap/extension-underline again)
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Table.configure({
        resizable: true,
        handleWidth: 5,
        cellMinWidth: 40,
        lastColumnResizable: true,
        HTMLAttributes: {
          class: "document-table",
        },
      }),
      TableRow,
      TableHeader,
      TableCell,
      PageBreak,
    ],
    content: content || "",
    editorProps: {
      handleKeyDown: (view, event) => {
        const p = latest.current;
        const mod = event.ctrlKey || event.metaKey;
        const key = event.key.toLowerCase();

        if (mod && key === "z" && !event.shiftKey) {
          event.preventDefault();
          p.onUndo();
          return true;
        }
        if (mod && (key === "y" || (key === "z" && event.shiftKey))) {
          event.preventDefault();
          p.onRedo();
          return true;
        }
        if (mod && event.key === "Enter") {
          event.preventDefault();
          p.onPageBreak(p.pageIndex);
          return true;
        }
        if (event.key === "Backspace" && !mod && !event.altKey && p.pageIndex > 0) {
          const { selection, doc } = view.state;
          if (selection.empty && selection.from === Selection.atStart(doc).from) {
            if (p.onBackspaceAtStart(p.pageIndex)) {
              event.preventDefault();
              return true;
            }
          }
        }
        return false;
      },

      handlePaste: (view, event) => {
        const cd = event.clipboardData;
        if (!cd) return false;
        if (cd.files && cd.files.length > 0) return false;
        // Ctrl+Shift+V = paste as plain text -> let ProseMirror do it
        if ((view as unknown as { input?: { shiftKey?: boolean } }).input?.shiftKey) return false;

        const html = cd.getData("text/html");
        const text = cd.getData("text/plain");
        if (!html && !text) return false;

        const clean = clipboardToHtml(text, html);
        if (!clean) return false;

        let slice;
        try {
          slice = htmlToSlice(view, clean);
        } catch {
          return false; // fall back to ProseMirror's default paste
        }
        event.preventDefault();
        view.dispatch(view.state.tr.replaceSelection(slice).scrollIntoView());
        // the parent reflows pages automatically after the update this transaction triggers
        return true;
      },

      attributes: {
        class:
          "min-h-full p-0 focus:outline-none text-[inherit] leading-[1.38] text-black selection:bg-black selection:text-white",
      },
    },
    onUpdate: ({ editor: ed }) => {
      if (isProgrammaticUpdate.current) return;
      const html = ed.getHTML();
      recentEmits.current.push(html);
      if (recentEmits.current.length > 8) recentEmits.current.shift();
      latest.current.onContentChange(latest.current.pageIndex, html);
    },
    onFocus: ({ editor: ed }) => latest.current.onEditorFocus(ed),
    onSelectionUpdate: () => latest.current.onSelectionChange(),
    onTransaction: () => latest.current.onSelectionChange(),
    immediatelyRender: false,
  });

  useEffect(() => {
    latest.current.registerEditor(pageIndex, editor);
    return () => latest.current.registerEditor(pageIndex, null);
  }, [editor, pageIndex]);

  // Sync content that changed OUTSIDE of typing in this page (reflow, undo, add/remove page, font size...)
  useEffect(() => {
    if (!editor || content === undefined) return;

    const forced = lastSyncVersion.current !== syncVersion;
    lastSyncVersion.current = syncVersion;

    // Guard: while typing fast, React can hand us a slightly older echo of our own html. Ignore it.
    if (!forced && editor.isFocused && recentEmits.current.includes(content)) return;

    const curHtml = editor.getHTML();
    if (curHtml === content) return;
    if (normalizeHtml(curHtml) === normalizeHtml(content)) return;

    const isFocused = editor.isFocused;
    const { from, to } = editor.state.selection;

    isProgrammaticUpdate.current = true;
    editor.commands.setContent(content || "", { emitUpdate: false });
    isProgrammaticUpdate.current = false;

    if (isFocused) {
      try {
        const size = editor.state.doc.content.size;
        editor.commands.setTextSelection({
          from: Math.max(0, Math.min(from, size)),
          to: Math.max(0, Math.min(to, size)),
        });
      } catch {
        editor.commands.focus("end");
      }
    }
  }, [editor, content, syncVersion]);

  return (
    <div
      className={`a4-sheet-card relative w-[595px] max-w-[595px] h-[842px] max-h-[842px] min-h-[842px] ${
        isPanther ? "bg-white" : "bg-[#FBFEF3]"
      } text-black rounded-sm shadow-2xl border border-black/15 flex flex-col justify-between overflow-hidden select-text transition-all`}
      style={{ boxSizing: "border-box", width: "595px", height: "842px" }}
    >
      {/* 1. Official Header */}
      <div className="shrink-0 relative z-10 select-none">
        {isPanther ? <PantharHeader /> : isPage1 ? <KavachHeader /> : <KavachSecondaryHeader />}

        <div className="absolute top-2 right-2 z-20 flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/80 text-white text-[10px] font-mono font-bold shadow-md">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>
            Page {pageIndex + 1} of {totalPages}
          </span>
          {pageIndex > 0 && onRemovePage && (
            <button
              type="button"
              onClick={onRemovePage}
              className="ml-1 text-red-300 hover:text-red-100 transition-colors cursor-pointer"
              title="Delete this page"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* 2. Bounded content area: inner height === maxContentHeight (same number the paginator uses) */}
      <div
        className="tiptap-content-wrapper tiptap-rendered-content relative z-10 flex-1 overflow-hidden px-[39px] pt-[16px] pb-[16px] text-left select-text"
        style={{
          boxSizing: "border-box",
          height: `${maxContentHeight + 32}px`,
          maxHeight: `${maxContentHeight + 32}px`,
          minHeight: `${maxContentHeight + 32}px`,
          fontSize: `${fontSize}px`,
          fontFamily: "var(--font-inter), 'Inter', sans-serif",
          lineHeight: 1.38,
          letterSpacing: "0.005em",
        }}
      >
        <EditorContent editor={editor} />
      </div>

      {/* 3. Official Footer */}
      <div className="shrink-0 relative z-10 select-none">
        {isPanther ? (
          isPage1 ? (
            <PantharFooter />
          ) : (
            <PantherSecondaryFooter />
          )
        ) : (
          <KavachFooter pageNumber={pageIndex + 1} totalPages={totalPages} />
        )}
      </div>
    </div>
  );
};

// -------------------------------------------------------------------------------------------------
// Multi-sheet editor
// -------------------------------------------------------------------------------------------------
export const TiptapEditor: React.FC<TiptapEditorProps> = ({
  content,
  onChange,
  fontSize = 11,
  onFontSizeChange,
  isPanther = true,
}) => {
  const activeFontSize = Number(fontSize) || 11;
  const page1Cap = isPanther ? PANTHER_PAGE_1_CAPACITY : KAVACH_PAGE_1_CAPACITY;
  const pageNCap = isPanther ? PANTHER_PAGE_N_CAPACITY : KAVACH_PAGE_N_CAPACITY;

  // Start with ONE page on server and client (no hydration mismatch); real split happens on mount.
  const [pages, setPages] = useState<string[]>(() => [content || ""]);
  const pagesRef = useRef<string[]>(pages);
  const [syncVersion, setSyncVersion] = useState(0);
  const [activeEditor, setActiveEditor] = useState<Editor | null>(null);
  const activeEditorRef = useRef<Editor | null>(null);
  const editorsRef = useRef<Map<number, Editor>>(new Map());
  const [, forceToolbar] = useReducer((n: number) => n + 1, 0);
  const toolbarRaf = useRef(0);

  // Table & Indentation modal states
  const [showTableModal, setShowTableModal] = useState(false);
  const [modalAlignRight, setModalAlignRight] = useState(true);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const tableMenuRef = useRef<HTMLDivElement>(null);

  const [showIndentMenu, setShowIndentMenu] = useState(false);
  const [indentModalAlignRight, setIndentModalAlignRight] = useState(false);
  const indentMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showTableModal && !showIndentMenu) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (showTableModal && tableMenuRef.current && !tableMenuRef.current.contains(e.target as Node)) {
        setShowTableModal(false);
      }
      if (showIndentMenu && indentMenuRef.current && !indentMenuRef.current.contains(e.target as Node)) {
        setShowIndentMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showTableModal, showIndentMenu]);

  const fontRef = useRef(activeFontSize);
  const pantherRef = useRef(isPanther);
  const onChangeRef = useRef(onChange);
  fontRef.current = activeFontSize;
  pantherRef.current = isPanther;
  onChangeRef.current = onChange;

  const lastPropagated = useRef<string>(content ?? "");
  const pendingCursor = useRef<number | null>(null);

  // ---- document-level undo / redo ------------------------------------------------------------
  const historyRef = useRef<string[]>([content || ""]);
  const historyIndexRef = useRef(0);
  const isUndoingRef = useRef(false);
  const lastRecordTimeRef = useRef(0);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  // Responsive scale & fit for small screens
  const workspaceRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(1);
  const [fitMode, setFitMode] = useState<"fit" | "100">("fit");

  useEffect(() => {
    const el = workspaceRef.current;
    if (!el) return;

    const updateFit = () => {
      const clientWidth = el.clientWidth;
      if (clientWidth > 0) {
        if (clientWidth < 640) {
          const calculated = Math.min(1, Math.max(0.45, Number(((clientWidth - 32) / 595).toFixed(2))));
          setScale(fitMode === "fit" ? calculated : 1);
        } else {
          setScale(1);
        }
      }
    };

    updateFit();
    const ro = new ResizeObserver(updateFit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fitMode]);

  const syncUndoFlags = useCallback(() => {
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  }, []);

  const recordHistory = useCallback(
    (snapshot: string, forceNewStep = false) => {
      if (isUndoingRef.current) return;
      if (historyRef.current[historyIndexRef.current] === snapshot) return;

      const now = Date.now();
      const rapid = !forceNewStep && now - lastRecordTimeRef.current < 600 && historyIndexRef.current > 0;
      if (rapid) {
        historyRef.current[historyIndexRef.current] = snapshot;
      } else {
        historyRef.current = historyRef.current.slice(0, historyIndexRef.current + 1);
        historyRef.current.push(snapshot);
        if (historyRef.current.length > 60) historyRef.current.shift();
        historyIndexRef.current = historyRef.current.length - 1;
      }
      lastRecordTimeRef.current = now;
      syncUndoFlags();
    },
    [syncUndoFlags]
  );

  // ---- single place where pages change ---------------------------------------------------------
  const commitPages = useCallback(
    (next: string[], opts: { typing?: boolean; forceNewStep?: boolean } = {}) => {
      const safe = next.length ? next : [""];
      pagesRef.current = safe;
      setPages(safe);
      if (!opts.typing) setSyncVersion((v) => v + 1);
      const combined = assembleFullDocument(safe);
      lastPropagated.current = combined;
      onChangeRef.current(combined);
      recordHistory(combined, opts.forceNewStep);
    },
    [recordHistory]
  );

  const applySnapshot = useCallback(
    (snapshot: string) => {
      isUndoingRef.current = true;
      const split = splitEmploymentOfferContent(snapshot, fontRef.current, false, pantherRef.current);
      const next = split.length ? split : [""];
      pagesRef.current = next;
      setPages(next);
      setSyncVersion((v) => v + 1);
      lastPropagated.current = snapshot;
      onChangeRef.current(snapshot);
      syncUndoFlags();
      setTimeout(() => {
        isUndoingRef.current = false;
      }, 50);
    },
    [syncUndoFlags]
  );

  const handleUndo = useCallback(() => {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    applySnapshot(historyRef.current[historyIndexRef.current]);
  }, [applySnapshot]);

  const handleRedo = useCallback(() => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    applySnapshot(historyRef.current[historyIndexRef.current]);
  }, [applySnapshot]);

  // ---- cursor capture / restore (so the caret follows its text to the next page) -----------------
  const captureCursor = (): number | null => {
    const ed = activeEditorRef.current;
    if (!ed || ed.isDestroyed || !ed.view.hasFocus()) return null;
    let idx = -1;
    editorsRef.current.forEach((e, i) => {
      if (e === ed) idx = i;
    });
    if (idx < 0) return null;

    let offset = 0;
    for (let i = 0; i < idx; i++) {
      const e = editorsRef.current.get(i);
      if (!e || e.isDestroyed) return null;
      offset += textLen(e.state.doc) + 1; // +1 = the block separator between pages
    }
    return offset + textLen(ed.state.doc, ed.state.selection.head);
  };

  const tryRestoreCursor = (tries = 0) => {
    const target = pendingCursor.current;
    if (target === null) return;

    const count = pagesRef.current.length;
    const eds: Editor[] = [];
    for (let i = 0; i < count; i++) {
      const e = editorsRef.current.get(i);
      if (!e || e.isDestroyed) {
        // a new page was just added, its editor is still being created
        if (tries < 25) setTimeout(() => tryRestoreCursor(tries + 1), 30);
        else pendingCursor.current = null;
        return;
      }
      eds.push(e);
    }
    pendingCursor.current = null;

    let remaining = target;
    for (let i = 0; i < count; i++) {
      const doc = eds[i].state.doc;
      const len = textLen(doc);
      if (remaining <= len || i === count - 1) {
        const pos = posForOffset(doc, Math.min(remaining, len));
        const sel = Selection.near(doc.resolve(pos));
        eds[i].view.dispatch(eds[i].state.tr.setSelection(sel).scrollIntoView());
        eds[i].view.focus();
        return;
      }
      remaining -= len + 1;
    }
  };

  const restoreRef = useRef(tryRestoreCursor);
  restoreRef.current = tryRestoreCursor;
  useEffect(() => {
    if (pendingCursor.current !== null) restoreRef.current();
  }, [pages]);

  // ---- reflow: only moves page boundaries, never touches formatting ------------------------------
  const reflowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runReflow = () => {
    if (isUndoingRef.current) return;
    const next = reflowPages(pagesRef.current, fontRef.current, pantherRef.current);
    if (!next) return;
    const cursor = captureCursor();
    commitPages(next);
    if (cursor !== null) pendingCursor.current = cursor;
  };
  const runReflowRef = useRef(runReflow);
  runReflowRef.current = runReflow;

  const scheduleReflow = useCallback((delay = 150) => {
    if (reflowTimer.current) clearTimeout(reflowTimer.current);
    reflowTimer.current = setTimeout(() => runReflowRef.current(), delay);
  }, []);

  // ---- mount: split initial content, re-measure once fonts are loaded ------------------------------
  useEffect(() => {
    const split = splitEmploymentOfferContent(content || "", fontRef.current, false, pantherRef.current);
    pagesRef.current = split.length ? split : [""];
    setPages(pagesRef.current);
    setSyncVersion((v) => v + 1);
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => scheduleReflow(0)).catch(() => {});
    }
    return () => {
      if (reflowTimer.current) clearTimeout(reflowTimer.current);
      if (toolbarRaf.current) cancelAnimationFrame(toolbarRaf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- content replaced from OUTSIDE (loading a draft, template, etc.) -----------------------------
  useEffect(() => {
    if (content === undefined) return;
    if (normalizeHtml(content) === normalizeHtml(lastPropagated.current)) return; // our own echo
    const split = splitEmploymentOfferContent(content, fontRef.current, false, pantherRef.current);
    pagesRef.current = split.length ? split : [""];
    setPages(pagesRef.current);
    setSyncVersion((v) => v + 1);
    lastPropagated.current = content;
    recordHistory(content, true);
  }, [content, recordHistory]);

  // ---- font size / letterhead type changed -> re-split everything ---------------------------------
  const firstFontRun = useRef(true);
  useEffect(() => {
    if (firstFontRun.current) {
      firstFontRun.current = false;
      return;
    }
    const full = assembleFullDocument(pagesRef.current);
    commitPages(splitEmploymentOfferContent(full, activeFontSize, false, isPanther), { forceNewStep: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFontSize, isPanther]);

  // ---- handlers passed to the sheets ---------------------------------------------------------------
  const handlePageContentChange = useCallback(
    (pageIdx: number, html: string) => {
      const next = pagesRef.current.slice();
      next[pageIdx] = html;
      commitPages(next, { typing: true });
      scheduleReflow(150);
    },
    [commitPages, scheduleReflow]
  );

  const registerEditor = useCallback((idx: number, ed: Editor | null) => {
    if (ed) editorsRef.current.set(idx, ed);
    else editorsRef.current.delete(idx);
  }, []);

  const handleEditorFocus = useCallback((ed: Editor) => {
    activeEditorRef.current = ed;
    setActiveEditor(ed);
  }, []);

  const handleSelectionChange = useCallback(() => {
    if (toolbarRaf.current) return;
    toolbarRaf.current = requestAnimationFrame(() => {
      toolbarRaf.current = 0;
      forceToolbar();
    });
  }, []);

  // Ctrl+Enter: break the page at the cursor (content after the cursor starts the next page)
  const handlePageBreak = useCallback((idx: number) => {
    const ed = editorsRef.current.get(idx);
    if (!ed) return;
    const { $from } = ed.state.selection;
    if ($from.depth < 1) return;

    let at: number;
    if ($from.depth === 1 && $from.parent.isTextblock) {
      ed.commands.splitBlock();
      at = ed.state.selection.$from.before(1);
    } else {
      at = $from.after(1); // inside a list / table: break after the current block
    }
    ed.chain().insertContentAt(at, { type: "pageBreak" }).run();

    const doc = ed.state.doc;
    if (doc.lastChild?.type.name === "pageBreak") {
      ed.chain().insertContentAt(doc.content.size, { type: "paragraph" }).run();
    }
    // onUpdate -> handlePageContentChange -> reflow places everything on the right pages
  }, []);

  // Backspace at the very start of page N: remove the manual break (or just jump to the end of N-1)
  const handleBackspaceAtStart = useCallback(
    (idx: number): boolean => {
      if (idx <= 0) return false;
      const prev = pagesRef.current[idx - 1] || "";
      if (BREAK_AT_END.test(prev)) {
        const cursor = captureCursor();
        const next = pagesRef.current.slice();
        next[idx - 1] = prev.replace(BREAK_AT_END, "");
        commitPages(next, { forceNewStep: true });
        if (cursor !== null) pendingCursor.current = cursor;
        scheduleReflow(0);
        return true;
      }
      editorsRef.current.get(idx - 1)?.commands.focus("end");
      return true;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commitPages, scheduleReflow]
  );

  const handleAddPage = (atPageIdx?: number) => {
    const cur = pagesRef.current;
    const targetIdx = typeof atPageIdx === "number" ? atPageIdx : cur.length - 1;
    const updated = cur.slice();
    const base = updated[targetIdx] || "<p></p>";
    if (!BREAK_AT_END.test(base)) updated[targetIdx] = `${base}<hr data-manual-break="true">`;
    updated.splice(targetIdx + 1, 0, "<p></p>");
    commitPages(updated, { forceNewStep: true });
  };

  const handleRemovePage = (removeIdx: number) => {
    const cur = pagesRef.current;
    if (cur.length <= 1) {
      commitPages(["<p></p>"], { forceNewStep: true });
      return;
    }
    const updated = cur.filter((_, i) => i !== removeIdx);
    if (removeIdx === cur.length - 1) {
      const last = updated.length - 1;
      updated[last] = (updated[last] || "").replace(BREAK_AT_END, "");
    }
    commitPages(updated, { forceNewStep: true });
    scheduleReflow(50);
  };

  const handleClear = () => commitPages(["<p></p>"], { forceNewStep: true });

  const handleInsertTable = (rows = tableRows, cols = tableCols) => {
    const target = (activeEditor && !activeEditor.isDestroyed ? activeEditor : null) || editorsRef.current.get(0);
    if (!target) return;
    target
      .chain()
      .focus()
      .insertTable({ rows: Math.max(1, rows), cols: Math.max(1, cols), withHeaderRow: true })
      .run();
    setShowTableModal(false);
  };

  const ed = activeEditor && !activeEditor.isDestroyed ? activeEditor : null;
  const currentAlign = ed?.isActive({ textAlign: "center" })
    ? "center"
    : ed?.isActive({ textAlign: "right" })
    ? "right"
    : ed?.isActive({ textAlign: "justify" })
    ? "justify"
    : "left";

  const handleIndent = (spaces = 4) => {
    if (!ed) return;
    if (ed.isActive("bulletList") || ed.isActive("orderedList")) {
      ed.chain().focus().sinkListItem("listItem").run();
    } else {
      ed.chain().focus().insertContent("\u00A0".repeat(spaces)).run();
    }
  };

  const handleOutdent = (spaces = 4) => {
    if (!ed) return;
    if (ed.isActive("bulletList") || ed.isActive("orderedList")) {
      ed.chain().focus().liftListItem("listItem").run();
    } else {
      // Remove up to 'spaces' leading spaces or non-breaking spaces before the cursor
      const { from } = ed.state.selection;
      const $from = ed.state.selection.$from;
      const textBefore = $from.parent.textBetween(0, $from.parentOffset);
      const match = textBefore.match(new RegExp(`(\\u00A0|\\s){1,${spaces}}$`));
      if (match) {
        ed.chain().focus().deleteRange({ from: from - match[0].length, to: from }).run();
      }
    }
  };

  const handleClearIndent = () => {
    if (!ed) return;
    if (ed.isActive("bulletList") || ed.isActive("orderedList")) {
      while (ed.can().liftListItem("listItem")) {
        ed.chain().focus().liftListItem("listItem").run();
      }
    } else {
      const { $from } = ed.state.selection;
      const text = $from.parent.textBetween(0, $from.parent.content.size);
      const match = text.match(/^(\u00A0|\s)+/);
      if (match) {
        const startPos = $from.start();
        ed.chain().focus().deleteRange({ from: startPos, to: startPos + match[0].length }).run();
      }
    }
  };

  const handleToggleIndentMenu = () => {
    if (!showIndentMenu && indentMenuRef.current) {
      const rect = indentMenuRef.current.getBoundingClientRect();
      const spaceOnRight = window.innerWidth - rect.left;
      setIndentModalAlignRight(spaceOnRight < 260);
    }
    setShowIndentMenu((prev) => !prev);
  };

  const handleToggleTableModal = () => {
    if (!showTableModal && tableMenuRef.current) {
      const rect = tableMenuRef.current.getBoundingClientRect();
      const spaceOnRight = window.innerWidth - rect.left;
      // If less than 280px on the right of viewport, open inwards towards left
      setModalAlignRight(spaceOnRight < 280);
    }
    setShowTableModal((prev) => !prev);
  };

  const styleValue = ed?.isActive("heading", { level: 1 })
    ? "h1"
    : ed?.isActive("heading", { level: 2 })
    ? "h2"
    : ed?.isActive("heading", { level: 3 })
    ? "h3"
    : "p";

  return (
    <div className="w-full h-full min-h-0 flex flex-col bg-[#eef0f3] overflow-hidden focus-within:border-black transition-all">
      {/* Toolbar */}
      <div className="shrink-0 flex items-center gap-1 sm:gap-1.5 p-1.5 bg-[#f8f8fa] border-b border-black/10 select-none z-30 relative overflow-visible flex-wrap">
        {/* Font Size Stepper & Selector - Ultra-compact on small screens */}
        <div className="flex items-center bg-white border border-neutral-200 hover:border-neutral-300 rounded-lg p-0.5 shadow-2xs shrink-0 transition-all mr-0.5">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onFontSizeChange?.(Math.max(8, activeFontSize - 1))}
            className="w-4 h-5 sm:w-5 sm:h-6 rounded flex items-center justify-center text-[10px] sm:text-xs font-bold text-neutral-600 hover:text-black hover:bg-neutral-100 transition-colors cursor-pointer"
            title="Decrease Text Size (-1px)"
          >
            -
          </button>

          <div className="relative flex items-center px-0.5 sm:px-1">
            <Type className="w-3 h-3 text-neutral-400 mr-0.5 shrink-0 hidden sm:block" />
            <select
              value={activeFontSize}
              onChange={(e) => onFontSizeChange?.(Number(e.target.value))}
              className="bg-transparent text-[10px] sm:text-[11px] font-bold text-neutral-800 focus:outline-none cursor-pointer pr-2.5 sm:pr-3 appearance-none"
              title="Select Font Size (11px is Standard)"
            >
              {[8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20].map((sz) => (
                <option key={sz} value={sz}>
                  {sz}px
                </option>
              ))}
            </select>
            <ChevronDown className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-neutral-400 pointer-events-none absolute right-0" />
          </div>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onFontSizeChange?.(Math.min(24, activeFontSize + 1))}
            className="w-4 h-5 sm:w-5 sm:h-6 rounded flex items-center justify-center text-[10px] sm:text-xs font-bold text-neutral-600 hover:text-black hover:bg-neutral-100 transition-colors cursor-pointer"
            title="Increase Text Size (+1px)"
          >
            +
          </button>
        </div>

        <Divider />

        <ToolBtn title="Bold (Ctrl+B)" active={ed?.isActive("bold")} onClick={() => ed?.chain().focus().toggleBold().run()}>
          <Bold className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn title="Italic (Ctrl+I)" active={ed?.isActive("italic")} onClick={() => ed?.chain().focus().toggleItalic().run()}>
          <Italic className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn title="Underline (Ctrl+U)" active={ed?.isActive("underline")} onClick={() => ed?.chain().focus().toggleUnderline().run()}>
          <UnderlineIcon className="w-3.5 h-3.5" />
        </ToolBtn>

        <Divider />

        <ToolBtn title="Bullet List" active={ed?.isActive("bulletList")} onClick={() => ed?.chain().focus().toggleBulletList().run()}>
          <List className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn title="Numbered List" active={ed?.isActive("orderedList")} onClick={() => ed?.chain().focus().toggleOrderedList().run()}>
          <ListOrdered className="w-3.5 h-3.5" />
        </ToolBtn>

        <Divider />

        {/* Alignment Options - Visible on all screens */}
        <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
          <ToolBtn
            title="Align Left"
            active={currentAlign === "left"}
            onClick={() => ed?.chain().focus().setTextAlign("left").run()}
          >
            <AlignLeft className="w-3.5 h-3.5" />
          </ToolBtn>
          <ToolBtn
            title="Align Center"
            active={currentAlign === "center"}
            onClick={() => ed?.chain().focus().setTextAlign("center").run()}
          >
            <AlignCenter className="w-3.5 h-3.5" />
          </ToolBtn>
          <ToolBtn
            title="Align Right"
            active={currentAlign === "right"}
            onClick={() => ed?.chain().focus().setTextAlign("right").run()}
          >
            <AlignRight className="w-3.5 h-3.5" />
          </ToolBtn>
          <ToolBtn
            title="Align Justify"
            active={currentAlign === "justify"}
            onClick={() => ed?.chain().focus().setTextAlign("justify").run()}
          >
            <AlignJustify className="w-3.5 h-3.5" />
          </ToolBtn>
        </div>

        <Divider />

        {/* Line Indentation & Options */}
        <div className="relative shrink-0" ref={indentMenuRef}>
          <div className="flex items-center gap-0.5 sm:gap-1">
            <ToolBtn title="Outdent Line (Shift+Tab)" onClick={() => handleOutdent()}>
              <Outdent className="w-3.5 h-3.5" />
            </ToolBtn>

            <ToolBtn
              title="Line Indentation Options"
              active={showIndentMenu}
              onClick={handleToggleIndentMenu}
            >
              <div className="flex items-center gap-0.5">
                <Indent className="w-3.5 h-3.5" />
                <ChevronDown className="w-2.5 h-2.5 opacity-60" />
              </div>
            </ToolBtn>
          </div>

          {showIndentMenu && (
            <div
              className={`absolute ${indentModalAlignRight ? "right-0" : "left-0"} top-full mt-1.5 z-50 bg-white border border-neutral-300 rounded-xl shadow-2xl p-2.5 w-60 max-w-[calc(100vw-32px)] text-black select-none`}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="text-[11px] font-bold text-slate-800 pb-1.5 border-b border-black/10 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Indent className="w-3.5 h-3.5 text-blue-600" />
                  Line Indentation Options
                </span>
                <button
                  type="button"
                  onClick={() => setShowIndentMenu(false)}
                  className="w-5 h-5 rounded hover:bg-neutral-100 text-black/50 hover:text-black flex items-center justify-center cursor-pointer text-xs"
                >
                  ✕
                </button>
              </div>

              <div className="pt-1.5 space-y-1 text-xs">
                {/* 1. Indent Line (+1 Tab) */}
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    handleIndent(4);
                    setShowIndentMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg font-medium text-neutral-800 hover:bg-neutral-100 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Indent className="w-3.5 h-3.5 text-neutral-600 shrink-0" />
                    <span>Indent Line</span>
                  </div>
                  <span className="text-[10px] text-neutral-400 font-mono">Tab (+4)</span>
                </button>

                {/* 2. Outdent Line (-1 Tab) */}
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    handleOutdent(4);
                    setShowIndentMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg font-medium text-neutral-800 hover:bg-neutral-100 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Outdent className="w-3.5 h-3.5 text-neutral-600 shrink-0" />
                    <span>Outdent Line</span>
                  </div>
                  <span className="text-[10px] text-neutral-400 font-mono">Shift+Tab (-4)</span>
                </button>

                {/* 3. Deep Indent (+2 Tabs) */}
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    handleIndent(8);
                    setShowIndentMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg font-medium text-neutral-800 hover:bg-neutral-100 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Indent className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>Deep Indent (2×)</span>
                  </div>
                  <span className="text-[10px] text-neutral-400 font-mono">+8 spaces</span>
                </button>

                {/* 4. Reset / Remove Indentation */}
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    handleClearIndent();
                    setShowIndentMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg font-medium text-red-600 hover:bg-red-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <AlignLeft className="w-3.5 h-3.5 text-red-500 shrink-0" />
                    <span>Clear Indentation</span>
                  </div>
                  <span className="text-[10px] text-red-400 font-mono">Margin 0</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <Divider />

        {/* Table Menu & Contextual Controls */}
        <div className="relative shrink-0" ref={tableMenuRef}>
          <ToolBtn
            title="Table Tools & Insert"
            active={ed?.isActive("table") || showTableModal}
            onClick={handleToggleTableModal}
          >
            <div className="flex items-center gap-0.5">
              <TableIcon className="w-3.5 h-3.5" />
              <ChevronDown className="w-2.5 h-2.5 opacity-60" />
            </div>
          </ToolBtn>

          {showTableModal && (
            <div
              className={`absolute ${modalAlignRight ? "right-0" : "left-0"} top-full mt-1.5 z-50 bg-white border border-neutral-300 rounded-xl shadow-2xl p-3 w-64 max-w-[calc(100vw-32px)] text-black select-none`}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="text-[11px] font-bold text-slate-800 pb-2 border-b border-black/10 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <TableIcon className="w-3.5 h-3.5 text-blue-600" />
                  {ed?.isActive("table") ? "Table Operations" : "Insert Table"}
                </span>
                <button
                  type="button"
                  onClick={() => setShowTableModal(false)}
                  className="w-5 h-5 rounded hover:bg-neutral-100 text-black/50 hover:text-black flex items-center justify-center cursor-pointer text-xs"
                >
                  ✕
                </button>
              </div>

              {ed?.isActive("table") ? (
                <div className="space-y-2 pt-2 text-[11px]">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-black/50 tracking-wider mb-1">Rows</p>
                    <div className="grid grid-cols-2 gap-1 mb-1">
                      <button
                        type="button"
                        onClick={() => ed.chain().focus().addRowBefore().run()}
                        className="px-2 py-1.5 text-left bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-[11px] font-medium cursor-pointer transition-colors"
                      >
                        + Row Above
                      </button>
                      <button
                        type="button"
                        onClick={() => ed.chain().focus().addRowAfter().run()}
                        className="px-2 py-1.5 text-left bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-[11px] font-medium cursor-pointer transition-colors"
                      >
                        + Row Below
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => ed.chain().focus().deleteRow().run()}
                      className="w-full px-2 py-1.5 text-left text-red-600 hover:bg-red-50 border border-red-200 rounded text-[11px] font-medium cursor-pointer transition-colors"
                    >
                      Delete Current Row
                    </button>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase font-bold text-black/50 tracking-wider mb-1">Columns</p>
                    <div className="grid grid-cols-2 gap-1 mb-1">
                      <button
                        type="button"
                        onClick={() => ed.chain().focus().addColumnBefore().run()}
                        className="px-2 py-1.5 text-left bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-[11px] font-medium cursor-pointer transition-colors"
                      >
                        + Col Left
                      </button>
                      <button
                        type="button"
                        onClick={() => ed.chain().focus().addColumnAfter().run()}
                        className="px-2 py-1.5 text-left bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-[11px] font-medium cursor-pointer transition-colors"
                      >
                        + Col Right
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => ed.chain().focus().deleteColumn().run()}
                      className="w-full px-2 py-1.5 text-left text-red-600 hover:bg-red-50 border border-red-200 rounded text-[11px] font-medium cursor-pointer transition-colors"
                    >
                      Delete Current Column
                    </button>
                  </div>

                  <div className="pt-2 border-t border-black/10">
                    <button
                      type="button"
                      onClick={() => {
                        ed.chain().focus().deleteTable().run();
                        setShowTableModal(false);
                      }}
                      className="w-full flex items-center justify-center gap-1.5 px-2 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-xs transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Table</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-2 space-y-2.5">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="text-[10px] font-bold text-black/60 block mb-0.5">Rows</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={tableRows}
                        onChange={(e) => setTableRows(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                        className="w-full px-2 py-1 border border-black/20 rounded bg-white text-xs font-semibold focus:outline-none focus:border-black"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-black/60 block mb-0.5">Columns</label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={tableCols}
                        onChange={(e) => setTableCols(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
                        className="w-full px-2 py-1 border border-black/20 rounded bg-white text-xs font-semibold focus:outline-none focus:border-black"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-black/50 block mb-1">Quick Presets</label>
                    <div className="flex gap-1.5">
                      {[
                        { label: "2 × 2", r: 2, c: 2 },
                        { label: "3 × 3", r: 3, c: 3 },
                        { label: "4 × 4", r: 4, c: 4 },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => handleInsertTable(preset.r, preset.c)}
                          className="flex-1 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-[10px] font-bold text-slate-700 border border-slate-200/80 cursor-pointer transition-colors"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleInsertTable()}
                    className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-black hover:bg-black/80 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-sm transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Insert {tableRows} × {tableCols} Table</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick contextual pills when active in a table */}
        {ed?.isActive("table") && (
          <div className="flex items-center gap-1 bg-blue-50 border border-blue-200 rounded-lg px-1.5 py-0.5 shadow-2xs shrink-0">
            <span className="text-[10px] font-bold text-blue-700 mr-0.5">Table:</span>
            <ToolBtn title="Add Row Below" onClick={() => ed.chain().focus().addRowAfter().run()}>
              <span className="text-[10px] font-bold text-blue-700">+Row</span>
            </ToolBtn>
            <ToolBtn title="Add Column Right" onClick={() => ed.chain().focus().addColumnAfter().run()}>
              <span className="text-[10px] font-bold text-blue-700">+Col</span>
            </ToolBtn>
            <ToolBtn title="Delete Row" onClick={() => ed.chain().focus().deleteRow().run()}>
              <span className="text-[10px] font-bold text-red-600">-Row</span>
            </ToolBtn>
            <ToolBtn title="Delete Column" onClick={() => ed.chain().focus().deleteColumn().run()}>
              <span className="text-[10px] font-bold text-red-600">-Col</span>
            </ToolBtn>
          </div>
        )}

        <Divider />

        <ToolBtn title="Undo (Ctrl+Z)" disabled={!canUndo} onClick={handleUndo}>
          <Undo2 className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn title="Redo (Ctrl+Y)" disabled={!canRedo} onClick={handleRedo}>
          <Redo2 className="w-3.5 h-3.5" />
        </ToolBtn>

        <button
          type="button"
          onClick={handleClear}
          className="shrink-0 ml-auto flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold text-black/50 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          title="Clear Document Body"
        >
          <Trash2 className="w-3 h-3" />
          <span>Clear</span>
        </button>
      </div>

      {/* Paper workspace */}
      <div
        ref={workspaceRef}
        className="flex-1 min-h-0 overflow-y-auto overflow-x-auto p-2 sm:p-6 md:p-8 flex flex-col items-center bg-[#eef0f3] select-text sleek-scrollbar"
      >
        <div
          className="flex items-center justify-between pb-2.5 px-1 select-none transition-all"
          style={{ width: `${Math.round(595 * scale)}px`, maxWidth: "100%" }}
        >
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-black/60 truncate">
            {isPanther ? "Panther InfoHub" : "KavachX"} ({pages.length} Page{pages.length > 1 ? "s" : ""})
          </span>

          {/* Quick Fit / 100% Zoom Pill on Small Screens */}
          <div className="flex items-center gap-0.5 bg-white border border-black/15 rounded-lg p-0.5 shadow-2xs shrink-0">
            <button
              type="button"
              onClick={() => setFitMode("fit")}
              className={`px-2 py-0.5 text-[10px] font-bold rounded cursor-pointer transition-colors ${
                fitMode === "fit" ? "bg-black text-white shadow-2xs" : "text-black/60 hover:text-black"
              }`}
              title="Fit Document to Screen Width"
            >
              Fit
            </button>
            <button
              type="button"
              onClick={() => setFitMode("100")}
              className={`px-2 py-0.5 text-[10px] font-bold rounded cursor-pointer transition-colors ${
                fitMode === "100" ? "bg-black text-white shadow-2xs" : "text-black/60 hover:text-black"
              }`}
              title="100% Actual Scale"
            >
              100%
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center">
          {pages.map((pageHtml, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && (
                <div
                  className="my-4 sm:my-6 flex items-center justify-center gap-3 select-none transition-all"
                  style={{ width: `${Math.round(595 * scale)}px` }}
                >
                  <div className="h-[1px] flex-1 bg-black/20 border-t border-dashed border-black/30" />
                  <div className="px-3 py-1 rounded-full bg-slate-800 text-slate-200 text-[10px] font-mono font-semibold shadow-xs">
                    Page {idx + 1}
                  </div>
                  <div className="h-[1px] flex-1 bg-black/20 border-t border-dashed border-black/30" />
                </div>
              )}

              <div
                className="sheet-scale-wrapper relative flex justify-center transition-all duration-200"
                style={{
                  width: `${Math.round(595 * scale)}px`,
                  height: `${Math.round(842 * scale)}px`,
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    transform: `scale(${scale})`,
                    transformOrigin: "top center",
                    width: "595px",
                    height: "842px",
                  }}
                >
                  <SingleSheetCard
                    pageIndex={idx}
                    totalPages={pages.length}
                    content={pageHtml}
                    syncVersion={syncVersion}
                    maxContentHeight={idx === 0 ? page1Cap : pageNCap}
                    fontSize={activeFontSize}
                    isPanther={isPanther}
                    onContentChange={handlePageContentChange}
                    onPageBreak={handlePageBreak}
                    onBackspaceAtStart={handleBackspaceAtStart}
                    onEditorFocus={handleEditorFocus}
                    onSelectionChange={handleSelectionChange}
                    registerEditor={registerEditor}
                    onRemovePage={pages.length > 1 ? () => handleRemovePage(idx) : undefined}
                    onUndo={handleUndo}
                    onRedo={handleRedo}
                  />
                </div>
              </div>
            </React.Fragment>
          ))}
        </div>

        <button
          type="button"
          onClick={() => handleAddPage()}
          className="mt-6 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-black/5 border border-black/20 text-xs font-semibold text-black/70 hover:text-black shadow-sm transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Page {pages.length + 1}</span>
        </button>
      </div>
    </div>
  );
};
