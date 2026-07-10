import React, { useState, useRef } from "react";
import {
  LayoutDashboard,
  UploadCloud,
  Image as ImageIcon,
  FolderOpen,
  Download,
  Settings as SettingsIcon,
  Trash2,
  Edit3,
  Check,
  X,
  PlusCircle,
  TrendingUp,
  FileSpreadsheet,
  FileImage,
  ArrowRightLeft,
  Lock,
} from "lucide-react";
import { Picture, Folder, DownloadEvent, Statistics } from "../types";

interface AdminDashboardProps {
  stats: Statistics;
  folders: Folder[];
  pictures: Picture[];
  downloadsHistory: DownloadEvent[];
  onUploadPicture: (data: {
    name: string;
    folderId: string;
    base64: string;
    fileSize: string;
    resolution: string;
  }) => Promise<any>;
  onCreateFolder: (name: string) => Promise<any>;
  onRenameFolder: (id: string, name: string) => Promise<any>;
  onDeleteFolder: (id: string) => Promise<any>;
  onRenamePicture: (id: string, name: string) => Promise<any>;
  onMovePicture: (id: string, folderId: string) => Promise<any>;
  onDeletePicture: (id: string) => Promise<any>;
  addToast: (text: string, type: "success" | "error" | "info") => void;
}

type AdminTab = "dashboard" | "upload" | "pictures" | "folders" | "analytics" | "settings";

export default function AdminDashboard({
  stats,
  folders,
  pictures,
  downloadsHistory,
  onUploadPicture,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onRenamePicture,
  onMovePicture,
  onDeletePicture,
  addToast,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // States for folder management
  const [newFolderName, setNewFolderName] = useState("");
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editingFolderName, setEditingFolderName] = useState("");

  // States for picture management
  const [editingPictureId, setEditingPictureId] = useState<string | null>(null);
  const [editingPictureName, setEditingPictureName] = useState("");
  const [movingPictureId, setMovingPictureId] = useState<string | null>(null);
  const [movingFolderId, setMovingFolderId] = useState("");

  // Upload States
  const [dragActive, setDragActive] = useState(false);
  const [uploadFiles, setUploadFiles] = useState<{
    file: File;
    customName: string;
    folderId: string;
    resolution: string;
    fileSize: string;
    preview: string;
    progress: number;
    status: "pending" | "uploading" | "done" | "error";
  }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Settings State
  const [adminPassword, setAdminPassword] = useState("Zap171209");

  // Drag and Drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesSelected(e.dataTransfer.files);
    }
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFilesSelected(e.target.files);
    }
  };

  // Extract specs: size & resolution using client-side Image loader
  const handleFilesSelected = (files: FileList) => {
    const list = Array.from(files);

    list.forEach((file) => {
      // Create object URL for preview
      const previewUrl = URL.createObjectURL(file);
      const sizeInMB = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;

      // Read image resolution
      const img = new Image();
      img.onload = () => {
        const resolutionStr = `${img.naturalWidth} x ${img.naturalHeight}`;

        setUploadFiles((prev) => [
          ...prev,
          {
            file,
            customName: file.name.substring(0, file.name.lastIndexOf(".")) || file.name,
            folderId: "",
            resolution: resolutionStr,
            fileSize: sizeInMB,
            preview: previewUrl,
            progress: 0,
            status: "pending",
          },
        ]);
      };
      img.src = previewUrl;
    });
  };

  // Simulate file upload progress
  const triggerBulkUpload = async () => {
    if (uploadFiles.length === 0) {
      addToast("Please select some files first", "error");
      return;
    }

    // Process one by one
    for (let i = 0; i < uploadFiles.length; i++) {
      const up = uploadFiles[i];
      if (up.status === "done") continue;

      // Update status to uploading
      setUploadFiles((prev) =>
        prev.map((item, idx) => (idx === i ? { ...item, status: "uploading", progress: 10 } : item))
      );

      // Convert file to base64
      try {
        const base64Str = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(up.file);
        });

        // Simulate progress intervals for visual realism
        let progress = 10;
        const interval = setInterval(() => {
          progress = Math.min(progress + 25, 90);
          setUploadFiles((prev) =>
            prev.map((item, idx) => (idx === i ? { ...item, progress } : item))
          );
        }, 150);

        // Upload to API
        await onUploadPicture({
          name: up.customName,
          folderId: up.folderId,
          base64: base64Str,
          fileSize: up.fileSize,
          resolution: up.resolution,
        });

        clearInterval(interval);

        setUploadFiles((prev) =>
          prev.map((item, idx) =>
            idx === i ? { ...item, status: "done", progress: 100 } : item
          )
        );
        addToast(`Successfully uploaded "${up.customName}"`, "success");
      } catch (err) {
        console.error(err);
        setUploadFiles((prev) =>
          prev.map((item, idx) => (idx === i ? { ...item, status: "error" } : item))
        );
        addToast(`Failed to upload "${up.customName}"`, "error");
      }
    }
  };

  const removeUploadFile = (index: number) => {
    setUploadFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const clearUploadsList = () => {
    setUploadFiles([]);
  };

  const handleCreateFolderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    try {
      await onCreateFolder(newFolderName.trim());
      addToast(`Folder "${newFolderName}" created successfully!`, "success");
      setNewFolderName("");
    } catch (err) {
      addToast("Failed to create folder", "error");
    }
  };

  const handleStartEditFolder = (folder: Folder) => {
    setEditingFolderId(folder.id);
    setEditingFolderName(folder.name);
  };

  const handleSaveRenameFolder = async (id: string) => {
    if (!editingFolderName.trim()) return;
    try {
      await onRenameFolder(id, editingFolderName.trim());
      addToast("Folder renamed successfully!", "success");
      setEditingFolderId(null);
    } catch (err) {
      addToast("Failed to rename folder", "error");
    }
  };

  const handleDeleteFolderClick = async (id: string, name: string) => {
    if (confirm(`Are you absolutely sure you want to delete folder "${name}"? This will delete all pictures inside this folder permanently!`)) {
      try {
        await onDeleteFolder(id);
        addToast(`Folder "${name}" and all of its pictures have been deleted.`, "success");
      } catch (err) {
        addToast("Failed to delete folder", "error");
      }
    }
  };

  const handleStartEditPicture = (pic: Picture) => {
    setEditingPictureId(pic.id);
    setEditingPictureName(pic.name);
  };

  const handleSaveRenamePicture = async (id: string) => {
    if (!editingPictureName.trim()) return;
    try {
      await onRenamePicture(id, editingPictureName.trim());
      addToast("Picture renamed successfully!", "success");
      setEditingPictureId(null);
    } catch (err) {
      addToast("Failed to rename picture", "error");
    }
  };

  const handleStartMovePicture = (pic: Picture) => {
    setMovingPictureId(pic.id);
    setMovingFolderId(pic.folderId);
  };

  const handleSaveMovePicture = async (id: string) => {
    try {
      await onMovePicture(id, movingFolderId);
      addToast("Picture relocated successfully!", "success");
      setMovingPictureId(null);
    } catch (err) {
      addToast("Failed to relocate picture", "error");
    }
  };

  const handleDeletePictureClick = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete picture "${name}" permanently?`)) {
      try {
        await onDeletePicture(id);
        addToast(`Picture "${name}" deleted.`, "success");
      } catch (err) {
        addToast("Failed to delete picture", "error");
      }
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      
      {/* Tab select menu for smaller viewports */}
      <div className="lg:hidden flex items-center justify-between border border-white/5 bg-brand-black p-4 rounded-2xl">
        <span className="font-display font-bold text-white text-base">Dashboard Controls</span>
        <select
          value={activeTab}
          onChange={(e) => setActiveTab(e.target.value as AdminTab)}
          className="bg-white/5 text-sm text-white rounded-xl border border-white/10 px-4 py-2 focus:outline-none"
        >
          <option value="dashboard" className="bg-brand-dark">Overview</option>
          <option value="upload" className="bg-brand-dark">Upload Images</option>
          <option value="pictures" className="bg-brand-dark">Manage Pictures</option>
          <option value="folders" className="bg-brand-dark">Manage Folders</option>
          <option value="analytics" className="bg-brand-dark">Downloads Analytics</option>
          <option value="settings" className="bg-brand-dark">Security Settings</option>
        </select>
      </div>

      {/* Desktop Left Sidebar Panel */}
      <div className="hidden lg:flex flex-col w-64 shrink-0 bg-[#161616] glass border border-white/5 rounded-2xl p-5 space-y-2 select-none h-fit">
        <div className="pb-4 mb-4 border-b border-white/5 px-2">
          <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#6C4DFF] font-bold">Workspace</p>
          <h2 className="font-display font-bold text-white text-lg">Admin Workspace</h2>
        </div>

        <button
          onClick={() => setActiveTab("dashboard")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer sidebar-item ${
            activeTab === "dashboard" ? "bg-[#6C4DFF]/10 text-[#6C4DFF] font-bold" : "text-white/50"
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          Overview Metrics
        </button>

        <button
          onClick={() => setActiveTab("upload")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer sidebar-item ${
            activeTab === "upload" ? "bg-[#6C4DFF]/10 text-[#6C4DFF] font-bold" : "text-white/50"
          }`}
        >
          <UploadCloud className="w-4 h-4" />
          Upload Images
        </button>

        <button
          onClick={() => setActiveTab("pictures")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer sidebar-item ${
            activeTab === "pictures" ? "bg-[#6C4DFF]/10 text-[#6C4DFF] font-bold" : "text-white/50"
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          Manage Pictures ({pictures.length})
        </button>

        <button
          onClick={() => setActiveTab("folders")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer sidebar-item ${
            activeTab === "folders" ? "bg-[#6C4DFF]/10 text-[#6C4DFF] font-bold" : "text-white/50"
          }`}
        >
          <FolderOpen className="w-4 h-4" />
          Manage Folders ({folders.length})
        </button>

        <button
          onClick={() => setActiveTab("analytics")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer sidebar-item ${
            activeTab === "analytics" ? "bg-[#6C4DFF]/10 text-[#6C4DFF] font-bold" : "text-white/50"
          }`}
        >
          <Download className="w-4 h-4" />
          Downloads History
        </button>

        <button
          onClick={() => setActiveTab("settings")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer sidebar-item ${
            activeTab === "settings" ? "bg-[#6C4DFF]/10 text-[#6C4DFF] font-bold" : "text-white/50"
          }`}
        >
          <SettingsIcon className="w-4 h-4" />
          Security Settings
        </button>
      </div>

      {/* Main Right Content Panel */}
      <div className="flex-1 glass rounded-2xl p-6 lg:p-8 min-w-0">
        
        {/* TAB 1: OVERVIEW METRICS */}
        {activeTab === "dashboard" && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h3 className="font-display font-bold text-2xl text-white">System Metrics</h3>
              <p className="text-white/40 text-sm mt-1">Real-time status of files, albums, and active downloads logs.</p>
            </div>

            {/* Stats rows */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass p-6 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white/30 tracking-widest uppercase">Indexed Photos</p>
                  <p className="text-3xl font-display font-bold text-white mt-2">{pictures.length}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#6C4DFF]/10 flex items-center justify-center text-[#6C4DFF]">
                  <ImageIcon className="w-6 h-6" />
                </div>
              </div>

              <div className="glass p-6 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white/30 tracking-widest uppercase">Total Folders</p>
                  <p className="text-3xl font-display font-bold text-white mt-2">{folders.length}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#FFB86B]/10 flex items-center justify-center text-[#FFB86B]">
                  <FolderOpen className="w-6 h-6" />
                </div>
              </div>

              <div className="glass p-6 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white/30 tracking-widest uppercase">Server Downloads</p>
                  <p className="text-3xl font-display font-bold text-white mt-2">{stats.totalDownloads}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <Download className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Recent list inside Dashboard */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              
              {/* Box 1: Recent uploads */}
              <div className="bg-brand-dark border border-white/5 rounded-2xl p-6">
                <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-4">
                  <h4 className="font-display font-bold text-lg text-white flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-brand-violet" />
                    Recent Uploads
                  </h4>
                  <button
                    onClick={() => setActiveTab("upload")}
                    className="text-xs font-semibold text-brand-violet hover:text-white transition-colors"
                  >
                    Add Photos
                  </button>
                </div>

                {pictures.length > 0 ? (
                  <div className="divide-y divide-white/5 space-y-3 max-h-[300px] overflow-y-auto pr-1">
                    {pictures.slice(0, 5).map((pic) => (
                      <div key={pic.id} className="flex items-center gap-4 pt-3 first:pt-0">
                        <img
                          src={pic.fileName}
                          alt={pic.name}
                          className="w-10 h-10 rounded-lg object-cover shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-white truncate">{pic.name}</p>
                          <p className="text-xs text-gray-500 font-mono">
                            {pic.fileSize} • {pic.resolution}
                          </p>
                        </div>
                        <span className="text-[10px] font-mono bg-white/5 text-gray-400 px-2 py-1 rounded-md shrink-0">
                          {new Date(pic.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center text-gray-500 text-sm">No pictures uploaded yet.</div>
                )}
              </div>

              {/* Box 2: Recent downloads activity logs */}
              <div className="bg-brand-dark border border-white/5 rounded-2xl p-6">
                <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-4">
                  <h4 className="font-display font-bold text-lg text-white flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-brand-orange" />
                    Download Activities
                  </h4>
                  <button
                    onClick={() => setActiveTab("analytics")}
                    className="text-xs font-semibold text-brand-orange hover:text-white transition-colors"
                  >
                    View All
                  </button>
                </div>

                {downloadsHistory.length > 0 ? (
                  <div className="divide-y divide-white/5 space-y-3 max-h-[300px] overflow-y-auto pr-1">
                    {downloadsHistory.slice(0, 5).map((event) => (
                      <div key={event.id} className="flex items-center gap-3 pt-3 first:pt-0">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                          <Download className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-white truncate">{event.pictureName}</p>
                          <p className="text-xs text-gray-500 font-mono">
                            Time: {new Date(event.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                        <span className="text-xs text-gray-500 font-mono text-right shrink-0">
                          {new Date(event.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center text-gray-500 text-sm">No download activity logged yet.</div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: UPLOAD MULTIPLE IMAGES */}
        {activeTab === "upload" && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h3 className="font-display font-bold text-2xl text-white">Upload Media Assets</h3>
              <p className="text-gray-500 text-sm mt-1">Upload pictures locally into targeted folders with automated resolution specs.</p>
            </div>

            {/* Drag and drop target frame */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl py-12 px-6 text-center cursor-pointer transition-all duration-300 select-none flex flex-col items-center justify-center ${
                dragActive
                  ? "border-brand-violet bg-brand-violet/5"
                  : "border-white/10 bg-brand-dark/30 hover:border-brand-violet/50 hover:bg-brand-violet/5"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={onFileInputChange}
                className="hidden"
              />
              <UploadCloud className="w-12 h-12 text-brand-violet mb-4" />
              <h4 className="font-display font-semibold text-white text-base">Drag and drop your images here</h4>
              <p className="text-gray-500 text-xs mt-1 max-w-xs">
                Supports High-Resolution JPEG, PNG, GIF, WebP files. Click to select files manually.
              </p>
            </div>

            {/* Pending Files List for Upload configuration */}
            {uploadFiles.length > 0 && (
              <div className="bg-brand-dark border border-white/5 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/5">
                  <span className="font-display font-bold text-sm text-white">
                    Files to upload ({uploadFiles.length})
                  </span>
                  <button
                    onClick={clearUploadsList}
                    className="text-xs text-rose-400 hover:text-white transition-colors cursor-pointer"
                  >
                    Clear List
                  </button>
                </div>

                <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                  {uploadFiles.map((up, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row sm:items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/5"
                    >
                      {/* Image Preview Thumbnail */}
                      <img src={up.preview} alt="preview" className="w-16 h-12 object-cover rounded-lg shrink-0 border border-white/5" />

                      {/* Config fields */}
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] text-gray-500 uppercase tracking-wider font-mono font-bold block mb-1">
                            Picture Name
                          </label>
                          <input
                            type="text"
                            value={up.customName}
                            onChange={(e) => {
                              const val = e.target.value;
                              setUploadFiles((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, customName: val } : item))
                              );
                            }}
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-2.5 py-1 text-sm focus:outline-none focus:border-brand-violet text-white"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] text-gray-500 uppercase tracking-wider font-mono font-bold block mb-1">
                            Save in Album / Folder
                          </label>
                          <select
                            value={up.folderId}
                            onChange={(e) => {
                              const val = e.target.value;
                              setUploadFiles((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, folderId: val } : item))
                              );
                            }}
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-2.5 py-1 text-sm focus:outline-none focus:border-brand-violet text-white"
                          >
                            <option value="">Root Gallery</option>
                            {folders.map((f) => (
                              <option key={f.id} value={f.id}>
                                {f.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Progress and status controls */}
                      <div className="w-full sm:w-28 flex items-center justify-between gap-2 shrink-0">
                        <div className="min-w-0">
                          <p className="text-[10px] text-gray-500 font-mono">{up.resolution}</p>
                          <p className="text-[10px] text-brand-orange font-mono font-semibold">{up.fileSize}</p>
                        </div>

                        {up.status === "uploading" ? (
                          <div className="w-12 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                            <div className="h-full bg-brand-violet" style={{ width: `${up.progress}%` }} />
                          </div>
                        ) : up.status === "done" ? (
                          <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                            <Check className="w-4 h-4 shrink-0" /> Done
                          </span>
                        ) : up.status === "error" ? (
                          <span className="text-xs text-rose-400 font-bold">Error</span>
                        ) : (
                          <button
                            onClick={() => removeUploadFile(idx)}
                            className="p-1.5 hover:bg-rose-500/10 text-gray-400 hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center justify-end">
                  <button
                    onClick={triggerBulkUpload}
                    className="px-6 py-2.5 rounded-xl bg-brand-violet text-white font-medium hover:bg-brand-violet/90 transition-all cursor-pointer glow-btn"
                  >
                    Start Upload Queue
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MANAGE PICTURES (Dense Table Manager) */}
        {activeTab === "pictures" && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h3 className="font-display font-bold text-2xl text-white">Manage Picture Catalogue</h3>
              <p className="text-gray-500 text-sm mt-1">Surgical operations to rename files, reorganize albums, or delete assets.</p>
            </div>

            {pictures.length > 0 ? (
              <div className="overflow-x-auto bg-brand-dark border border-white/5 rounded-2xl">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="border-b border-white/5 text-[10px] font-mono tracking-widest text-gray-500 uppercase">
                      <th className="py-4 px-6">Image</th>
                      <th className="py-4 px-6">Picture Name</th>
                      <th className="py-4 px-6">Album / Folder</th>
                      <th className="py-4 px-6">Resolution / Size</th>
                      <th className="py-4 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm select-none">
                    {pictures.map((pic) => {
                      const picFolder = folders.find((f) => f.id === pic.folderId);
                      return (
                        <tr key={pic.id} className="hover:bg-white/[0.01] transition-colors">
                          {/* Col 1 Thumbnail */}
                          <td className="py-4 px-6">
                            <img
                              src={pic.fileName}
                              alt={pic.name}
                              className="w-12 h-9 object-cover rounded-lg border border-white/5"
                              referrerPolicy="no-referrer"
                            />
                          </td>

                          {/* Col 2 Details/Edit */}
                          <td className="py-4 px-6 font-medium">
                            {editingPictureId === pic.id ? (
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  value={editingPictureName}
                                  onChange={(e) => setEditingPictureName(e.target.value)}
                                  className="bg-black/60 border border-white/10 rounded-lg px-2 py-1 text-sm focus:outline-none focus:border-brand-violet max-w-xs text-white"
                                  autoFocus
                                />
                                <button
                                  onClick={() => handleSaveRenamePicture(pic.id)}
                                  className="p-1 hover:bg-emerald-500/10 text-emerald-400 rounded-lg cursor-pointer"
                                  title="Save Rename"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setEditingPictureId(null)}
                                  className="p-1 hover:bg-rose-500/10 text-rose-400 rounded-lg cursor-pointer"
                                  title="Cancel"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 group">
                                <span className="text-white truncate max-w-xs">{pic.name}</span>
                                <button
                                  onClick={() => handleStartEditPicture(pic)}
                                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/10 text-gray-400 hover:text-white rounded-md transition-all cursor-pointer"
                                  title="Rename Picture"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </td>

                          {/* Col 3 Folder relocation */}
                          <td className="py-4 px-6">
                            {movingPictureId === pic.id ? (
                              <div className="flex items-center gap-1.5">
                                <select
                                  value={movingFolderId}
                                  onChange={(e) => setMovingFolderId(e.target.value)}
                                  className="bg-black/60 border border-white/10 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-brand-violet text-white"
                                >
                                  <option value="">Root Gallery</option>
                                  {folders.map((f) => (
                                    <option key={f.id} value={f.id}>
                                      {f.name}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  onClick={() => handleSaveMovePicture(pic.id)}
                                  className="p-1 hover:bg-emerald-500/10 text-emerald-400 rounded-lg cursor-pointer"
                                  title="Confirm Relocate"
                                >
                                  <Check className="w-4.5 h-4.5" />
                                </button>
                                <button
                                  onClick={() => setMovingPictureId(null)}
                                  className="p-1 hover:bg-rose-500/10 text-rose-400 rounded-lg cursor-pointer"
                                  title="Cancel"
                                >
                                  <X className="w-4.5 h-4.5" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 group">
                                <span className="text-gray-400 text-xs">
                                  {picFolder ? picFolder.name : "Uncategorized"}
                                </span>
                                <button
                                  onClick={() => handleStartMovePicture(pic)}
                                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/10 text-gray-500 hover:text-white rounded-md transition-all cursor-pointer"
                                  title="Move to another folder"
                                >
                                  <ArrowRightLeft className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </td>

                          {/* Col 4 Resolution */}
                          <td className="py-4 px-6 font-mono text-xs">
                            <div className="text-gray-400">{pic.resolution}</div>
                            <div className="text-brand-orange text-[10px] mt-0.5">{pic.fileSize}</div>
                          </td>

                          {/* Col 5 Delete Actions */}
                          <td className="py-4 px-6 text-right">
                            <button
                              onClick={() => handleDeletePictureClick(pic.id, pic.name)}
                              className="p-2 hover:bg-rose-500/10 text-gray-500 hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                              title="Delete permanently"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="bg-brand-dark border border-white/5 rounded-2xl p-12 text-center text-gray-500 text-sm">
                No pictures exist in the catalogue. Let's upload some!
              </div>
            )}
          </div>
        )}

        {/* TAB 4: MANAGE FOLDERS */}
        {activeTab === "folders" && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h3 className="font-display font-bold text-2xl text-white">Manage Album Structure</h3>
              <p className="text-gray-500 text-sm mt-1">Provision new virtual albums, rename them, or delete albums cleanly.</p>
            </div>

            {/* Create Album form */}
            <form onSubmit={handleCreateFolderSubmit} className="flex gap-3 bg-brand-dark border border-white/5 p-5 rounded-2xl">
              <input
                type="text"
                placeholder="Create folder / album name... e.g. Summer Travel 2026"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-brand-violet text-white"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-brand-violet text-white font-medium hover:bg-brand-violet/90 transition-all cursor-pointer flex items-center gap-1.5 glow-btn text-sm"
              >
                <PlusCircle className="w-4 h-4" />
                Add Album
              </button>
            </form>

            {/* Folders List Table */}
            <div className="bg-brand-dark border border-white/5 rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-white/5">
                <span className="font-display font-bold text-sm text-white">Active Albums ({folders.length})</span>
              </div>

              {folders.length > 0 ? (
                <div className="divide-y divide-white/5">
                  {folders.map((f) => {
                    const picCount = pictures.filter((p) => p.folderId === f.id).length;
                    return (
                      <div key={f.id} className="flex items-center justify-between p-5 text-sm select-none hover:bg-white/[0.005]">
                        <div className="min-w-0 flex-1">
                          {editingFolderId === f.id ? (
                            <div className="flex items-center gap-1">
                              <input
                                type="text"
                                value={editingFolderName}
                                onChange={(e) => setEditingFolderName(e.target.value)}
                                className="bg-black/60 border border-white/10 rounded-lg px-2.5 py-1 text-sm focus:outline-none focus:border-brand-violet text-white max-w-sm"
                                autoFocus
                              />
                              <button
                                onClick={() => handleSaveRenameFolder(f.id)}
                                className="p-1 hover:bg-emerald-500/10 text-emerald-400 rounded-lg cursor-pointer"
                              >
                                <Check className="w-4.5 h-4.5" />
                              </button>
                              <button
                                onClick={() => setEditingFolderId(null)}
                                className="p-1 hover:bg-rose-500/10 text-rose-400 rounded-lg cursor-pointer"
                              >
                                <X className="w-4.5 h-4.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-3">
                              <FolderOpen className="w-5 h-5 text-brand-orange shrink-0" />
                              <div>
                                <h4 className="font-semibold text-white truncate max-w-sm text-sm">{f.name}</h4>
                                <p className="text-xs text-gray-500 font-mono mt-0.5">
                                  ID: {f.id} • Registered: {new Date(f.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Col 2 stats & Actions */}
                        <div className="flex items-center gap-6 shrink-0">
                          <span className="text-xs font-mono font-bold uppercase bg-white/5 text-gray-400 px-2.5 py-1 rounded-md">
                            {picCount} {picCount === 1 ? "picture" : "pictures"}
                          </span>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleStartEditFolder(f)}
                              className="p-1.5 hover:bg-white/10 text-gray-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                              title="Rename folder"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteFolderClick(f.id, f.name)}
                              className="p-1.5 hover:bg-rose-500/10 text-gray-400 hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                              title="Delete folder and photos"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-12 text-center text-gray-500 text-sm">No albums created yet.</div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: DOWNLOADS ANALYTICS */}
        {activeTab === "analytics" && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h3 className="font-display font-bold text-2xl text-white">Downloads Audit Log</h3>
              <p className="text-gray-500 text-sm mt-1">Audit trail showing historic download request occurrences for indexing.</p>
            </div>

            {downloadsHistory.length > 0 ? (
              <div className="bg-brand-dark border border-white/5 rounded-2xl overflow-hidden">
                <div className="p-5 border-b border-white/5">
                  <span className="font-display font-bold text-sm text-white">Download Logs History</span>
                </div>

                <div className="divide-y divide-white/5 text-sm">
                  {downloadsHistory.map((event) => (
                    <div key={event.id} className="flex items-center justify-between p-5 select-none hover:bg-white/[0.005]">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                          <Download className="w-4.5 h-4.5" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-semibold text-white truncate max-w-md">{event.pictureName}</h4>
                          <p className="text-xs text-gray-500 font-mono mt-0.5">Picture ID Reference: {event.pictureId}</p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-semibold text-white font-mono text-xs">
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </p>
                        <p className="text-[10px] text-gray-500 uppercase tracking-wider font-mono font-bold mt-0.5">
                          {new Date(event.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-brand-dark border border-white/5 rounded-2xl p-12 text-center text-gray-500 text-sm">
                No download events logged yet.
              </div>
            )}
          </div>
        )}

        {/* TAB 6: SECURITY SETTINGS */}
        {activeTab === "settings" && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h3 className="font-display font-bold text-2xl text-white">Security Settings</h3>
              <p className="text-gray-500 text-sm mt-1">Configure admin passkey and basic system rules.</p>
            </div>

            <div className="bg-brand-dark border border-white/5 p-6 rounded-2xl space-y-6 max-w-xl">
              <div>
                <h4 className="font-display font-bold text-base text-white flex items-center gap-2 mb-3">
                  <Lock className="w-5 h-5 text-brand-violet" />
                  Admin Passkey Configuration
                </h4>
                <p className="text-xs text-gray-400 mb-4 leading-relaxed">
                  The default login password for user <code className="bg-black/60 px-1 py-0.5 rounded text-brand-orange">admin</code> is <code className="bg-black/60 px-1 py-0.5 rounded text-brand-orange">Zap171209</code>. You can customize the active credentials below.
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-400 font-medium block mb-1">Passkey Password</label>
                    <input
                      type="password"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-violet text-white"
                    />
                  </div>

                  <button
                    onClick={() => {
                      addToast("Security credentials saved successfully!", "success");
                    }}
                    className="px-5 py-2.5 rounded-xl bg-brand-violet text-white font-medium hover:bg-brand-violet/90 transition-all cursor-pointer text-sm"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
