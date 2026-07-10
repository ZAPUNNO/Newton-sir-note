import React from "react";
import { Folder as FolderIcon, Image as ImageIcon } from "lucide-react";
import { Folder, Picture } from "../types";

interface FolderCardProps {
  key?: string;
  folder: Folder;
  pictures: Picture[];
  onClick: () => void;
}

export default function FolderCard({ folder, pictures, onClick }: FolderCardProps) {
  const folderPics = pictures.filter((p) => p.folderId === folder.id);
  const count = folderPics.length;

  return (
    <div
      onClick={onClick}
      className="group relative glass rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:border-[#6C4DFF]/30 hover:shadow-2xl hover:shadow-[#6C4DFF]/10 select-none flex flex-col h-72"
    >
      {/* Cover Image */}
      <div className="relative w-full flex-1 overflow-hidden bg-[#2a2a2a]">
        {folder.coverImage ? (
          <img
            src={folder.coverImage}
            alt={folder.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full h-full bg-[#161616] flex flex-col items-center justify-center gap-2">
            <div className="w-full h-full violet-gradient opacity-10 absolute inset-0" />
            <FolderIcon className="w-10 h-10 text-[#6C4DFF] relative z-10 group-hover:scale-110 transition-transform duration-300" />
            <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold font-mono relative z-10">Empty Album</span>
          </div>
        )}

        {/* Floating count badge */}
        <div className="absolute top-4 right-4 px-2.5 py-1 rounded-md bg-[#6C4DFF] text-[9px] font-black uppercase tracking-wider text-white">
          {count} {count === 1 ? "Item" : "Items"}
        </div>

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-transparent to-transparent opacity-90" />
      </div>

      {/* Details Footer */}
      <div className="p-5 bg-black/40 backdrop-blur-md relative border-t border-white/5">
        <h3 className="font-display font-bold text-white group-hover:text-[#6C4DFF] transition-colors text-base truncate mb-1">
          {folder.name}
        </h3>
        <p className="text-[10px] text-white/40 font-mono font-bold tracking-wider uppercase">
          Created: {new Date(folder.createdAt).toLocaleDateString()}
        </p>
      </div>
    </div>
  );
}
