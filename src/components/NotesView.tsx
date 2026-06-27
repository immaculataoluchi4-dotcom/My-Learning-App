/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Folder,
  FolderPlus,
  Plus,
  Search,
  Pin,
  Trash,
  ChevronRight,
  BookOpen,
  Edit,
  Eye,
} from "lucide-react";
import { DbSchema, Note, NoteFolder } from "../types.js";

interface NotesViewProps {
  db: DbSchema;
  updateDb: (newDb: DbSchema) => void;
}

export default function NotesView({ db, updateDb }: NotesViewProps) {
  const [selectedFolderId, setSelectedFolderId] = useState<string>("folder-general");
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(db.notes[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Editor mode: edit vs preview
  const [editorMode, setEditorMode] = useState<"edit" | "preview">("edit");

  // New folder input
  const [newFolderName, setNewFolderName] = useState("");
  const [showAddFolder, setShowAddFolder] = useState(false);

  // Filter notes based on folder and search query
  const filteredNotes = db.notes.filter((n) => {
    const matchesFolder = n.folderId === selectedFolderId;
    const matchesSearch = searchQuery
      ? n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.content.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesFolder && matchesSearch;
  });

  const selectedNote = db.notes.find((n) => n.id === selectedNoteId);

  // Add folder
  const handleAddFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    const newFolder: NoteFolder = {
      id: `folder_${Date.now()}`,
      name: newFolderName,
      iconName: "Folder",
    };

    updateDb({
      ...db,
      noteFolders: [...db.noteFolders, newFolder],
    });

    setNewFolderName("");
    setShowAddFolder(false);
  };

  // Create new note
  const handleCreateNote = () => {
    const newNote: Note = {
      id: `note_${Date.now()}`,
      folderId: selectedFolderId,
      title: "Untitled Note",
      content: "# Untitled Note\n\nWrite down your study notes or markdown details here...",
      tags: ["general"],
      pinned: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    updateDb({
      ...db,
      notes: [newNote, ...db.notes],
    });

    setSelectedNoteId(newNote.id);
    setEditorMode("edit");
  };

  // Update note title and content
  const handleUpdateNote = (updatedFields: Partial<Note>) => {
    if (!selectedNoteId) return;
    
    const updatedNotes = db.notes.map((n) => {
      if (n.id === selectedNoteId) {
        return {
          ...n,
          ...updatedFields,
          updatedAt: new Date().toISOString(),
        };
      }
      return n;
    });

    updateDb({
      ...db,
      notes: updatedNotes,
    });
  };

  // Delete note
  const handleDeleteNote = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = db.notes.filter((n) => n.id !== id);
    updateDb({
      ...db,
      notes: filtered,
    });
    if (selectedNoteId === id) {
      setSelectedNoteId(filtered[0]?.id || null);
    }
  };

  // Toggle Note Pin
  const handleTogglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedNotes = db.notes.map((n) => {
      if (n.id === id) {
        return { ...n, pinned: !n.pinned };
      }
      return n;
    });
    updateDb({ ...db, notes: updatedNotes });
  };

  // Render basic markdown rendering rules
  const renderMarkdownPreview = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      if (line.startsWith("# ")) {
        return <h1 key={idx} className="text-xl md:text-2xl font-black text-gray-900 border-b pb-2 mb-4 mt-6 leading-tight">{line.replace("# ", "")}</h1>;
      }
      if (line.startsWith("## ")) {
        return <h2 key={idx} className="text-base md:text-lg font-bold text-gray-800 mb-3 mt-5 leading-tight">{line.replace("## ", "")}</h2>;
      }
      if (line.startsWith("### ")) {
        return <h3 key={idx} className="text-sm md:text-base font-bold text-gray-700 mb-2 mt-4 leading-tight">{line.replace("### ", "")}</h3>;
      }
      if (line.startsWith("- ") || line.startsWith("* ")) {
        return (
          <ul key={idx} className="list-disc pl-5 text-sm text-gray-600 mb-2 leading-relaxed">
            <li>{line.substring(2)}</li>
          </ul>
        );
      }
      if (line.trim() === "") {
        return <div key={idx} className="h-2" />;
      }
      return <p key={idx} className="text-sm text-gray-600 mb-3 leading-relaxed">{line}</p>;
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fade-in" id="notes-container">
      {/* Page Header */}
      <div>
        <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">Knowledge Base</span>
        <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight mt-1">Personal Notes & Markdown Wiki</h1>
        <p className="text-sm text-gray-500 mt-2 max-w-2xl">
          Track concept notes, speaking outlines, and daily design guides. Organize by folders and write standard Markdown with real-time preview outputs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-xs h-[650px]" id="notes-grid-layout">
        
        {/* Left Side Col 1: Folders Menu (1/4 Width) */}
        <div className="lg:col-span-1 border-r border-gray-100 bg-gray-50/50 flex flex-col p-4 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Folders</span>
            <button
              id="notes-show-addfolder-btn"
              onClick={() => setShowAddFolder(!showAddFolder)}
              className="p-1 rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-900"
            >
              <FolderPlus size={16} />
            </button>
          </div>

          {/* New folder creation box */}
          {showAddFolder && (
            <form onSubmit={handleAddFolder} className="space-y-2 bg-white p-3 rounded-xl border border-gray-100 animate-fade-in">
              <input
                id="notes-folder-name-input"
                type="text"
                placeholder="Folder name..."
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-gray-50 rounded-lg text-xs border border-gray-100 focus:outline-hidden"
                required
              />
              <div className="flex justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowAddFolder(false)}
                  className="text-[10px] text-gray-400 font-semibold px-2 py-1 rounded"
                >
                  Cancel
                </button>
                <button
                  id="notes-save-folder-btn"
                  type="submit"
                  className="bg-indigo-600 text-white text-[10px] font-semibold px-2.5 py-1 rounded-lg"
                >
                  Create
                </button>
              </div>
            </form>
          )}

          {/* Folder List navigator */}
          <div className="space-y-1 overflow-y-auto flex-1">
            {db.noteFolders.map((f) => {
              const isSelected = selectedFolderId === f.id;
              const folderNotesCount = db.notes.filter((n) => n.folderId === f.id).length;

              return (
                <button
                  id={`notes-folder-tab-${f.id}`}
                  key={f.id}
                  onClick={() => {
                    setSelectedFolderId(f.id);
                    const folderNotes = db.notes.filter((n) => n.folderId === f.id);
                    setSelectedNoteId(folderNotes[0]?.id || null);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    isSelected
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-gray-500 hover:bg-gray-100/50 hover:text-gray-900"
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <Folder size={14} className={isSelected ? "text-indigo-600" : "text-gray-400"} />
                    <span>{f.name}</span>
                  </div>
                  <span className="text-[10px] bg-white text-gray-400 px-1.5 py-0.5 rounded font-mono font-bold">
                    {folderNotesCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Col 2: Notes Excerpts list inside Folder (1/4 Width) */}
        <div className="lg:col-span-1 border-r border-gray-100 flex flex-col h-full bg-white">
          
          {/* Notes search & quick Create */}
          <div className="p-3 border-b border-gray-50 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 text-gray-400" size={13} />
              <input
                id="notes-search-input"
                type="text"
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-50 pl-8 pr-3 py-2 text-xs rounded-xl border border-gray-50 placeholder-gray-400 focus:outline-hidden focus:bg-white focus:border-indigo-100"
              />
            </div>
            <button
              id="notes-create-note-btn"
              onClick={handleCreateNote}
              className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs cursor-pointer"
              title="Add new note"
            >
              <Plus size={14} />
            </button>
          </div>

          {/* Notes summary list */}
          <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
            {filteredNotes.length > 0 ? (
              filteredNotes.map((n) => {
                const isSelected = selectedNoteId === n.id;
                return (
                  <div
                    id={`notes-note-item-${n.id}`}
                    key={n.id}
                    onClick={() => setSelectedNoteId(n.id)}
                    className={`p-3.5 text-left cursor-pointer transition-all ${
                      isSelected ? "bg-indigo-50/40 border-l-2 border-indigo-600" : "hover:bg-gray-50/50"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span className={`text-xs font-bold text-gray-900 leading-tight ${isSelected ? "text-indigo-900" : ""}`}>
                        {n.title || "Untitled Note"}
                      </span>
                      <div className="flex gap-1">
                        <button
                          onClick={(e) => handleTogglePin(n.id, e)}
                          className={`p-0.5 rounded ${n.pinned ? "text-indigo-600" : "text-gray-300 hover:text-gray-900"}`}
                        >
                          <Pin size={11} className={n.pinned ? "fill-indigo-100" : ""} />
                        </button>
                        <button
                          onClick={(e) => handleDeleteNote(n.id, e)}
                          className="p-0.5 text-gray-300 hover:text-red-500 rounded"
                        >
                          <Trash size={11} />
                        </button>
                      </div>
                    </div>
                    <p className="text-[10px] text-gray-400 line-clamp-2 mt-1 leading-relaxed">
                      {n.content ? n.content.replace(/[#*_-]/g, "").substring(0, 80) : "No description."}
                    </p>
                    <div className="flex items-center justify-between mt-2 text-[9px] text-gray-400">
                      <span>{new Date(n.updatedAt).toLocaleDateString()}</span>
                      <div className="flex gap-1">
                        {n.tags.map((t, i) => (
                          <span key={i} className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-500 font-bold scale-90">
                            #{t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 text-xs text-gray-400 italic">No notes found. Create a new one above.</div>
            )}
          </div>
        </div>

        {/* Col 3: Note Editor workspace (2/4 Width) */}
        <div className="lg:col-span-2 flex flex-col h-full bg-white">
          {selectedNote ? (
            <div className="flex-1 flex flex-col h-full overflow-hidden">
              {/* Tab Toolbar edit vs preview */}
              <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">Editor mode:</span>
                  <div className="flex bg-white border border-gray-100 rounded-lg p-0.5">
                    <button
                      id="notes-mode-edit"
                      onClick={() => setEditorMode("edit")}
                      className={`flex items-center text-[10px] font-bold px-2.5 py-1 rounded-md transition-all ${
                        editorMode === "edit" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-800"
                      }`}
                    >
                      <Edit size={10} className="mr-1" />
                      <span>Write</span>
                    </button>
                    <button
                      id="notes-mode-preview"
                      onClick={() => setEditorMode("preview")}
                      className={`flex items-center text-[10px] font-bold px-2.5 py-1 rounded-md transition-all ${
                        editorMode === "preview" ? "bg-gray-800 text-white" : "text-gray-500 hover:text-gray-800"
                      }`}
                    >
                      <Eye size={10} className="mr-1" />
                      <span>Preview</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-[10px] text-gray-400 font-mono font-medium">
                    Updated: {new Date(selectedNote.updatedAt).toLocaleTimeString()}
                  </span>
                </div>
              </div>

              {/* Editing Area */}
              <div className="flex-1 flex flex-col overflow-y-auto p-6 space-y-4">
                <input
                  id="notes-editor-title"
                  type="text"
                  value={selectedNote.title}
                  placeholder="Note Title"
                  onChange={(e) => handleUpdateNote({ title: e.target.value })}
                  className="w-full text-lg md:text-xl font-black text-gray-900 border-none outline-hidden focus:ring-0 placeholder-gray-300"
                />

                {editorMode === "edit" ? (
                  <textarea
                    id="notes-editor-content"
                    value={selectedNote.content}
                    placeholder="Start typing your study logs using markdown format (# Title, ## Headers, - Bullets)..."
                    onChange={(e) => handleUpdateNote({ content: e.target.value })}
                    className="w-full flex-1 border-none outline-hidden focus:ring-0 text-xs md:text-sm text-gray-700 font-mono placeholder-gray-400 leading-relaxed resize-none h-[420px]"
                  />
                ) : (
                  <div className="flex-1 prose max-w-none prose-sm text-gray-700 font-sans" id="notes-markdown-preview-container">
                    {renderMarkdownPreview(selectedNote.content)}
                  </div>
                )}
              </div>

              {/* Tags panel */}
              <div className="px-6 py-3 border-t border-gray-50 bg-gray-50/20 flex items-center space-x-2">
                <span className="text-[10px] uppercase font-bold text-gray-400">Tags:</span>
                <input
                  id="notes-editor-tags"
                  type="text"
                  value={selectedNote.tags.join(", ")}
                  placeholder="Tags (comma separated)..."
                  onChange={(e) => {
                    const tagArr = e.target.value.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
                    handleUpdateNote({ tags: tagArr });
                  }}
                  className="bg-transparent border-none text-[11px] font-mono font-bold text-indigo-600 focus:ring-0 placeholder-gray-400 w-full"
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-gray-400 text-sm">
              <BookOpen size={36} className="text-gray-300 mb-3" />
              <span>Select or create a note to begin drafting.</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
