import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Calendar,
  Folder,
  FileText,
  Sparkles,
  Download,
  Copy,
  Check,
  Play,
  Pause,
} from "lucide-react";
import { Picture, Folder as FolderType } from "../types";

interface LightboxProps {
  picture: Picture;
  allPictures: Picture[];
  folders: FolderType[];
  onClose: () => void;
  onNavigate: (index: number) => void;
  onDownload: (id: string) => void;
  addToast: (text: string, type: "success" | "error" | "info") => void;
}

export default function Lightbox({
  picture,
  allPictures,
  folders,
  onClose,
  onNavigate,
  onDownload,
  addToast,
}: LightboxProps) {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [copied, setCopied] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const slideshowTimer = useRef<NodeJS.Timeout | null>(null);

  const currentIndex = allPictures.findIndex((p) => p.id === picture.id);
  const currentFolder = folders.find((f) => f.id === picture.folderId);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, allPictures]);

  // Slideshow logic
  useEffect(() => {
    if (isPlaying) {
      slideshowTimer.current = setInterval(() => {
        handleNext();
      }, 3500); // 3.5 seconds per slide
    } else {
      if (slideshowTimer.current) {
        clearInterval(slideshowTimer.current);
      }
    }
    return () => {
      if (slideshowTimer.current) clearInterval(slideshowTimer.current);
    };
  }, [isPlaying, currentIndex, allPictures]);

  const handlePrev = () => {
    setZoomLevel(1);
    if (currentIndex > 0) {
      onNavigate(currentIndex - 1);
    } else {
      onNavigate(allPictures.length - 1); // Wrap around
    }
  };

  const handleNext = () => {
    setZoomLevel(1);
    if (currentIndex < allPictures.length - 1) {
      onNavigate(currentIndex + 1);
    } else {
      onNavigate(0); // Wrap around
    }
  };

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.25, 1));
  const handleResetZoom = () => setZoomLevel(1);

  const handleCopyLink = () => {
    // Generate direct share link
    const fileUrl = picture.fileName.startsWith("http")
      ? picture.fileName
      : `${window.location.origin}${picture.fileName}`;
    
    navigator.clipboard.writeText(fileUrl);
    setCopied(true);
    addToast("Direct download link copied to clipboard!", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  const triggerDownload = () => {
    onDownload(picture.id);
    
    // Create an anchor element to trigger download in browser
    const link = document.createElement("a");
    link.href = picture.fileName;
    // Set filename
    link.download = `${picture.name.replace(/\s+/g, "_")}_vividshare`;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast(`Downloading "${picture.name}"...`, "success");
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden flex flex-col md:flex-row bg-[#050505]/98 select-none">
        
        {/* Main Viewport Container */}
        <div className="relative flex-1 flex flex-col justify-between p-4 bg-black/40">
          
          {/* Top Control Bar */}
          <div className="flex items-center justify-between gap-4 z-10 w-full bg-brand-dark/40 backdrop-blur-md px-4 py-2 rounded-xl border border-white/5">
            <div className="text-sm font-medium text-gray-200 truncate pr-4">
              {picture.name} <span className="text-xs text-gray-500">({currentIndex + 1} of {allPictures.length})</span>
            </div>
            
            <div className="flex items-center gap-1">
              {/* Play / Slideshow */}
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  isPlaying ? "bg-brand-violet/20 text-brand-violet" : "hover:bg-white/10 text-gray-400 hover:text-white"
                }`}
                title={isPlaying ? "Pause Slideshow" : "Start Slideshow"}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>

              {/* Zoom Out */}
              <button
                onClick={handleZoomOut}
                disabled={zoomLevel <= 1}
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>

              {/* Reset Zoom indicator */}
              <button
                onClick={handleResetZoom}
                className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-white/5 text-brand-orange hover:bg-white/10 hover:text-white transition-all cursor-pointer"
                title="Reset Zoom"
              >
                {Math.round(zoomLevel * 100)}%
              </button>

              {/* Zoom In */}
              <button
                onClick={handleZoomIn}
                disabled={zoomLevel >= 3}
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              <div className="h-4 w-[1px] bg-white/10 mx-1" />

              {/* Close Button */}
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-rose-500/20 text-gray-400 hover:text-rose-400 transition-colors cursor-pointer"
                title="Close Lightbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Active Canvas Frame */}
          <div className="flex-1 flex items-center justify-center relative py-6 overflow-hidden">
            {/* Nav Previous Button */}
            <button
              onClick={handlePrev}
              className="absolute left-4 z-10 w-11 h-11 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-gray-300 hover:text-white transition-all duration-200 flex items-center justify-center cursor-pointer shadow-lg active:scale-95"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Navigation Slide Content */}
            <div className="w-full h-full flex items-center justify-center max-w-5xl mx-auto overflow-hidden">
              <motion.img
                key={picture.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ 
                  opacity: 1, 
                  scale: zoomLevel,
                  transition: { type: "spring", stiffness: 300, damping: 30 }
                }}
                exit={{ opacity: 0, scale: 0.9 }}
                style={{ 
                  transformOrigin: "center center",
                  cursor: zoomLevel > 1 ? "grab" : "default"
                }}
                src={picture.fileName}
                alt={picture.name}
                className="max-w-full max-h-[72vh] object-contain select-none"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Nav Next Button */}
            <button
              onClick={handleNext}
              className="absolute right-4 z-10 w-11 h-11 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-gray-300 hover:text-white transition-all duration-200 flex items-center justify-center cursor-pointer shadow-lg active:scale-95"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Bottom Thumbnails Strip / Helper bar */}
          <div className="z-10 w-full flex items-center justify-center py-1">
            <span className="text-xs font-mono text-gray-500">
              Tip: Use Left/Right Arrow keys to navigate, Esc to close.
            </span>
          </div>

        </div>

        {/* Right Details Specifications Panel */}
        <div className="w-full md:w-80 shrink-0 border-t md:border-t-0 md:border-l border-white/5 bg-brand-black/95 p-6 flex flex-col justify-between max-h-[40vh] md:max-h-full overflow-y-auto">
          
          {/* Section 1: Picture Info Card */}
          <div className="space-y-6">
            <div>
              <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-brand-violet">
                Picture Specifications
              </span>
              <h2 className="font-display font-bold text-xl text-white mt-1 leading-tight">
                {picture.name}
              </h2>
            </div>

            {/* Meta Specifications list */}
            <div className="space-y-4">
              {/* Folder */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-brand-violet/10 flex items-center justify-center text-brand-violet border border-brand-violet/10 shrink-0">
                  <Folder className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Album</p>
                  <p className="text-sm text-gray-200 font-medium truncate">
                    {currentFolder ? currentFolder.name : "Root Directory"}
                  </p>
                </div>
              </div>

              {/* Date */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-brand-orange/10 flex items-center justify-center text-brand-orange border border-brand-orange/10 shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Published Date</p>
                  <p className="text-sm text-gray-200 font-medium">
                    {new Date(picture.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>

              {/* Resolution */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/10 shrink-0">
                  <Maximize2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Original Resolution</p>
                  <p className="text-sm text-gray-200 font-mono font-medium">
                    {picture.resolution}
                  </p>
                </div>
              </div>

              {/* File size */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/10 shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">File Weight</p>
                  <p className="text-sm text-gray-200 font-mono font-medium">
                    {picture.fileSize}
                  </p>
                </div>
              </div>

              {/* Quality Rating */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-yellow-500/10 flex items-center justify-center text-yellow-500 border border-yellow-500/10 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Total Downloads</p>
                  <p className="text-sm text-gray-200 font-medium">
                    {picture.downloads} times
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Download & Action Buttons */}
          <div className="mt-8 space-y-3 pt-6 border-t border-white/5">
            <button
              onClick={triggerDownload}
              className="w-full py-3.5 rounded-xl bg-brand-violet text-white font-medium hover:bg-brand-violet/90 transition-all shadow-md shadow-brand-violet/20 flex items-center justify-center gap-2 group cursor-pointer"
            >
              <Download className="w-4 h-4 group-hover:translate-y-[1px] transition-transform" />
              Download Original
            </button>

            <button
              onClick={handleCopyLink}
              className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-gray-200 hover:text-white text-sm font-medium transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-gray-400" />}
              {copied ? "Link Copied" : "Copy Download Link"}
            </button>
          </div>

        </div>

      </div>
    </AnimatePresence>
  );
}
