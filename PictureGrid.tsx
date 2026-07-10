import React, { useState } from "react";
import { Search, LogIn, LayoutDashboard, Menu, X, Image as ImageIcon, FolderOpen, Home, Eye, UserPlus, MoreVertical } from "lucide-react";

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isAdmin: boolean;
  onLogout: () => void;
  onOpenLogin: () => void;
  user: any;
  onUserLogout: () => void;
}

export default function Navbar({
  currentTab,
  setCurrentTab,
  searchQuery,
  setSearchQuery,
  isAdmin,
  onLogout,
  onOpenLogin,
  user,
  onUserLogout,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);

  const handleNavClick = (tab: string) => {
    setCurrentTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-white/5 glass bg-[#121212]/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          
          {/* Logo */}
          <div 
            onClick={() => handleNavClick("home")} 
            className="flex items-center gap-3 cursor-pointer group select-none shrink-0"
          >
            <div className="w-10 h-10 violet-gradient rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/20 transition-transform duration-300 group-hover:scale-105">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
              </svg>
            </div>
            <span className="text-2xl font-bold tracking-tight text-white font-display">NOTE<span className="text-[#6C4DFF]">.</span></span>
          </div>

          {/* Desktop Navigation links */}
          <div className="hidden md:flex items-center gap-1 select-none">
            <button
              onClick={() => handleNavClick("home")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                currentTab === "home" ? "text-[#6C4DFF] bg-[#6C4DFF]/10 font-semibold" : "text-white/60 hover:text-[#6C4DFF]"
              }`}
            >
              <Home className="w-4 h-4" />
              Home
            </button>
            <button
              onClick={() => handleNavClick("gallery")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                currentTab === "gallery" ? "text-[#6C4DFF] bg-[#6C4DFF]/10 font-semibold" : "text-white/60 hover:text-[#6C4DFF]"
              }`}
            >
              <Eye className="w-4 h-4" />
              Gallery
            </button>
            <button
              onClick={() => handleNavClick("folders")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                currentTab === "folders" ? "text-[#6C4DFF] bg-[#6C4DFF]/10 font-semibold" : "text-white/60 hover:text-[#6C4DFF]"
              }`}
            >
              <FolderOpen className="w-4 h-4" />
              Folders
            </button>
          </div>

          {/* Search bar - Top of every page! */}
          <div className="flex-1 max-w-md mx-2 relative select-none">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
              <Search className="h-4 w-4 text-white/40" />
            </div>
            <input
              type="text"
              placeholder="Search high-res images, folders..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                // Switch tab to gallery automatically when searching to let the user see live search results
                if (currentTab !== "gallery" && currentTab !== "folders" && currentTab !== "admin") {
                  setCurrentTab("gallery");
                }
              }}
              className="block w-full bg-white/5 border border-white/10 rounded-full py-2.5 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-[#6C4DFF]/50 text-sm placeholder-white/40 text-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 flex items-center pr-4 text-white/40 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* User & Admin Buttons */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            {/* Supabase User Actions */}
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-300 font-mono border border-white/10 bg-white/5 rounded-full px-4 py-2 max-w-[180px] truncate animate-in fade-in" title={user.email}>
                  {user.email}
                </span>
                <button
                  onClick={onUserLogout}
                  className="px-6 py-2.5 rounded-full border border-white/10 hover:border-white/20 text-gray-300 hover:text-white text-sm font-bold transition-all cursor-pointer bg-white/5 hover:bg-white/10"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => handleNavClick("signin")}
                  className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer bg-brand-violet hover:bg-brand-violet/90 text-white shadow-lg shadow-brand-violet/30 hover:scale-[1.02] active:scale-[0.98] duration-200`}
                >
                  Login
                </button>
                <button
                  onClick={() => handleNavClick("signup")}
                  className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer border border-[#6C4DFF]/30 bg-[#6C4DFF]/10 text-white/90 hover:bg-[#6C4DFF]/20 hover:text-white duration-200`}
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* Separator */}
            <div className="w-px h-6 bg-white/10 mx-1.5" />

            {/* Three Dot Button & Admin Options */}
            <div className="relative">
              <button
                onClick={() => setAdminMenuOpen(!adminMenuOpen)}
                className="p-2.5 rounded-full border border-white/10 hover:border-white/20 text-gray-400 hover:text-white transition-all cursor-pointer hover:bg-white/5 flex items-center justify-center"
                title="System Menu"
              >
                <MoreVertical className="w-5 h-5" />
              </button>

              {adminMenuOpen && (
                <>
                  {/* Backdrop */}
                  <div 
                    className="fixed inset-0 z-40 cursor-default" 
                    onClick={() => setAdminMenuOpen(false)} 
                  />
                  {/* Dropdown Menu */}
                  <div className="absolute right-0 mt-2 w-48 rounded-xl bg-[#1A1A1A] border border-white/10 p-1.5 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    {isAdmin ? (
                      <div className="space-y-1">
                        <div className="px-3 py-1.5 text-[10px] font-bold text-gray-500 uppercase tracking-wider select-none">
                          Admin Panel
                        </div>
                        <button
                          onClick={() => {
                            handleNavClick("admin");
                            setAdminMenuOpen(false);
                          }}
                          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left cursor-pointer ${
                            currentTab === "admin" ? "text-brand-violet bg-brand-violet/10" : "text-gray-300 hover:text-white hover:bg-white/5"
                          }`}
                        >
                          <LayoutDashboard className="w-4 h-4 text-brand-violet" />
                          Dashboard
                        </button>
                        <button
                          onClick={() => {
                            onLogout();
                            setAdminMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-colors text-left cursor-pointer"
                        >
                          <LogIn className="w-4 h-4 rotate-180 text-rose-400" />
                          Logout
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <div className="px-3 py-1.5 text-[10px] font-bold text-gray-500 uppercase tracking-wider select-none">
                          System
                        </div>
                        <button
                          onClick={() => {
                            onOpenLogin();
                            setAdminMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors text-left cursor-pointer"
                        >
                          <LogIn className="w-4 h-4 text-brand-violet" />
                          Admin Login
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center shrink-0">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/5 bg-brand-black/95 px-4 pt-2 pb-4 space-y-2 select-none animate-in fade-in slide-in-from-top-3 duration-200">
          <button
            onClick={() => handleNavClick("home")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-base font-medium transition-colors ${
              currentTab === "home" ? "text-brand-violet bg-brand-violet/10" : "text-gray-300 hover:text-white"
            }`}
          >
            <Home className="w-5 h-5 text-brand-violet" />
            Home
          </button>
          <button
            onClick={() => handleNavClick("gallery")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-base font-medium transition-colors ${
              currentTab === "gallery" ? "text-brand-violet bg-brand-violet/10" : "text-gray-300 hover:text-white"
            }`}
          >
            <Eye className="w-5 h-5 text-brand-violet" />
            Gallery
          </button>
          <button
            onClick={() => handleNavClick("folders")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-base font-medium transition-colors ${
              currentTab === "folders" ? "text-brand-violet bg-brand-violet/10" : "text-gray-300 hover:text-white"
            }`}
          >
            <FolderOpen className="w-5 h-5 text-brand-violet" />
            Folders
          </button>

          <div className="pt-4 border-t border-white/5 flex flex-col gap-2">
            {/* Supabase User Actions Mobile */}
            {user ? (
              <div className="flex flex-col gap-2 bg-white/5 rounded-xl p-3 border border-white/5">
                <div className="text-xs text-gray-400 font-mono truncate" title={user.email}>
                  Signed in as: <span className="text-white font-semibold">{user.email}</span>
                </div>
                <button
                  onClick={() => {
                    onUserLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white text-sm font-semibold text-center"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    handleNavClick("signin");
                  }}
                  className="w-full py-2 rounded-xl bg-brand-violet text-white text-center text-sm font-semibold shadow-md shadow-brand-violet/20"
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    handleNavClick("signup");
                  }}
                  className="w-full py-2 rounded-xl bg-white/5 border border-white/10 text-white text-center text-sm font-semibold"
                >
                  Sign Up
                </button>
              </div>
            )}

            <div className="border-t border-white/5 my-2" />

            {isAdmin ? (
              <>
                <button
                  onClick={() => handleNavClick("admin")}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-brand-violet/10 border border-brand-violet/30 text-brand-violet font-medium`}
                >
                  <LayoutDashboard className="w-5 h-5" />
                  Dashboard
                </button>
                <button
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2.5 rounded-xl bg-white/5 text-gray-300 text-center font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  onOpenLogin();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-brand-violet text-white font-medium shadow-md shadow-brand-violet/20"
              >
                <LogIn className="w-5 h-5" />
                Admin Portal
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
