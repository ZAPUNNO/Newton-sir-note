import React, { useState } from "react";
import { Folder, ArrowLeft, Download, Heart, ZoomIn, SlidersHorizontal, Grid, Star } from "lucide-react";
import { Picture, Folder as FolderType } from "../types";

interface PictureGridProps {
  pictures: Picture[];
  folders: FolderType[];
  selectedFolderId: string | null;
  onSelectFolder: (id: string | null) => void;
  searchQuery: string;
  onOpenPicture: (picture: Picture) => void;
  onDownload: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  addToast: (text: string, type: "success" | "error" | "info") => void;
}

type SortOption = "newest" | "oldest" | "alphabetical" | "downloads";

export default function PictureGrid({
  pictures,
  folders,
  selectedFolderId,
  onSelectFolder,
  searchQuery,
  onOpenPicture,
  onDownload,
  onToggleFavorite,
  addToast,
}: PictureGridProps) {
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [filterFavoritesOnly, setFilterFavoritesOnly] = useState(false);

  // Filter logic
  let filteredPics = [...pictures];

  // 1. Filter by selected folder
  if (selectedFolderId !== null) {
    filteredPics = filteredPics.filter((p) => p.folderId === selectedFolderId);
  }

  // 2. Filter by search query (live search of picture name or folder name)
  if (searchQuery.trim() !== "") {
    const q = searchQuery.toLowerCase();
    filteredPics = filteredPics.filter((pic) => {
      const matchName = pic.name.toLowerCase().includes(q);
      const folder = folders.find((f) => f.id === pic.folderId);
      const matchFolder = folder ? folder.name.toLowerCase().includes(q) : false;
      return matchName || matchFolder;
    });
  }

  // 3. Filter favorites
  if (filterFavoritesOnly) {
    filteredPics = filteredPics.filter((p) => p.isFavorite);
  }

  // Sorting logic
  filteredPics.sort((a, b) => {
    if (sortBy === "newest") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === "oldest") {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    if (sortBy === "alphabetical") {
      return a.name.localeCompare(b.name);
    }
    if (sortBy === "downloads") {
      return b.downloads - a.downloads;
    }
    return 0;
  });

  const activeFolder = folders.find((f) => f.id === selectedFolderId);

  const handleDownloadClick = (e: React.MouseEvent, pic: Picture) => {
    e.stopPropagation();
    onDownload(pic.id);
    
    // Create download link
    const link = document.createElement("a");
    link.href = pic.fileName;
    link.download = `${pic.name.replace(/\s+/g, "_")}_vividshare`;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    addToast(`Downloading "${pic.name}"...`, "success");
  };

  const handleFavoriteClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    onToggleFavorite(id);
    const isFavNow = !pictures.find((p) => p.id === id)?.isFavorite;
    addToast(
      isFavNow ? "Added to favorites" : "Removed from favorites",
      "success"
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Filters, Breadcrumb and Sorting controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
        
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-sm font-medium">
          <button
            onClick={() => onSelectFolder(null)}
            className="text-gray-400 hover:text-brand-violet transition-colors font-display"
          >
            Gallery
          </button>
          
          {selectedFolderId !== null && (
            <>
              <span className="text-gray-600">/</span>
              <span className="text-white font-semibold truncate max-w-xs font-display">
                {activeFolder ? activeFolder.name : "Uncategorized"}
              </span>
              <button
                onClick={() => onSelectFolder(null)}
                className="ml-2 flex items-center gap-1 text-xs text-brand-orange hover:text-white transition-colors bg-brand-orange/10 px-2 py-0.5 rounded-md"
              >
                <ArrowLeft className="w-3 h-3" /> Clear Folder
              </button>
            </>
          )}
        </div>

        {/* Filters Panel right */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {/* Favorite Toggle button */}
          <button
            onClick={() => setFilterFavoritesOnly(!filterFavoritesOnly)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
              filterFavoritesOnly
                ? "bg-rose-950/40 border-rose-500/50 text-rose-300"
                : "bg-white/5 border-white/5 hover:border-white/15 text-gray-400 hover:text-white"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${filterFavoritesOnly ? "fill-rose-400 text-rose-400" : ""}`} />
            Favorites Only
          </button>

          {/* Sorter Dropdown */}
          <div className="flex items-center gap-2 bg-white/5 border border-white/5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-300">
            <SlidersHorizontal className="w-3.5 h-3.5 text-gray-500" />
            <span className="hidden xs:inline text-gray-500 font-normal">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-transparent border-none text-white focus:outline-none cursor-pointer font-medium"
            >
              <option value="newest" className="bg-brand-dark">Newest Uploaded</option>
              <option value="oldest" className="bg-brand-dark">Oldest Uploaded</option>
              <option value="alphabetical" className="bg-brand-dark">Alphabetical</option>
              <option value="downloads" className="bg-brand-dark">Popular Downloads</option>
            </select>
          </div>
        </div>

      </div>

      {/* Grid Canvas */}
      {filteredPics.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredPics.map((pic, idx) => {
            const currentFolderObj = folders.find((f) => f.id === pic.folderId);
            return (
              <div
                key={pic.id}
                onClick={() => onOpenPicture(pic)}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#2a2a2a] glass cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:border-[#6C4DFF]/30 hover:shadow-xl hover:shadow-[#6C4DFF]/5"
              >
                {/* Thumbnail Image */}
                <img
                  src={pic.fileName}
                  alt={pic.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />

                {/* Dark Vignette Overlay on Hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Top Action Indicators (Favorites) */}
                <div className="absolute top-3 left-3 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                  <span className="text-[10px] font-mono font-bold uppercase bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md text-[#FFB86B] border border-white/5">
                    {pic.resolution}
                  </span>
                </div>

                <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                  <button
                    onClick={(e) => handleFavoriteClick(e, pic.id)}
                    className="w-8 h-8 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-rose-400 hover:bg-rose-500 hover:text-white hover:scale-105 transition-all cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${pic.isFavorite ? "fill-rose-400" : ""}`} />
                  </button>
                </div>

                {/* Bottom Spec Summary Bar */}
                <div className="absolute inset-x-0 bottom-0 p-4 flex items-center justify-between translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300 z-10 select-none">
                  <div className="flex flex-col min-w-0 flex-1 pr-2">
                    <span className="text-[9px] font-mono tracking-wider font-bold text-[#6C4DFF] uppercase truncate">
                      {currentFolderObj ? currentFolderObj.name : "General Album"}
                    </span>
                    <h4 className="font-display font-bold text-white text-sm truncate mt-0.5">
                      {pic.name}
                    </h4>
                    <span className="text-[10px] text-white/50 mt-0.5">{pic.fileSize || "4.2 MB"}</span>
                  </div>

                  {/* Direct Download Button */}
                  <button
                    onClick={(e) => handleDownloadClick(e, pic)}
                    className="w-8 h-8 rounded-lg bg-[#FFB86B] text-black hover:opacity-90 flex items-center justify-center transition-all cursor-pointer shrink-0"
                    title="Download image"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>

                {/* Center Zoom Icon on Hover */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-30 pointer-events-none transition-opacity duration-300">
                  <ZoomIn className="w-10 h-10 text-white" />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-panel rounded-2xl py-20 text-center max-w-md mx-auto">
          <Grid className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="font-display font-semibold text-white text-lg">No Pictures Found</h3>
          <p className="text-gray-500 text-sm mt-1 max-w-xs mx-auto">
            {searchQuery
              ? "We couldn't find any pictures matching your query. Try searching for other tags."
              : "This gallery or album doesn't contain any images yet."}
          </p>
          {(searchQuery || filterFavoritesOnly || selectedFolderId) && (
            <button
              onClick={() => {
                onSelectFolder(null);
                setFilterFavoritesOnly(false);
              }}
              className="mt-6 px-4 py-2 rounded-xl bg-brand-violet/10 border border-brand-violet/20 text-brand-violet text-xs font-semibold hover:bg-brand-violet/20 transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

    </div>
  );
}
