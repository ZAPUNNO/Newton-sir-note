import React, { useState, useEffect } from "react";
import { Folder as FolderIcon, LayoutGrid, LogIn, Lock, X, Star, Sparkles, TrendingUp, Download, FolderOpen, ChevronRight, Eye, ArrowLeft } from "lucide-react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import FolderCard from "./components/FolderCard";
import PictureGrid from "./components/PictureGrid";
import Lightbox from "./components/Lightbox";
import AdminDashboard from "./components/AdminDashboard";
import Toast, { ToastMessage } from "./components/Toast";
import { Picture, Folder, DownloadEvent, Statistics } from "./types";
import { supabase } from "./supabaseClient";
import SignIn from "./components/SignIn";
import SignUp from "./components/SignUp";

const DEFAULT_DB = {
  folders: [
    {
      id: "physics",
      name: "Physics",
      createdAt: new Date("2026-06-15T10:00:00Z").toISOString(),
      coverImage: "/src/assets/images/regenerated_image_1783695486104.jpg"
    },
    {
      id: "higher-math",
      name: "Higher Math",
      createdAt: new Date("2026-06-20T12:00:00Z").toISOString(),
      coverImage: "/src/assets/images/regenerated_image_1783695487747.jpg"
    },
    {
      id: "general-math",
      name: "General Math",
      createdAt: new Date("2026-06-25T15:30:00Z").toISOString(),
      coverImage: "/src/assets/images/regenerated_image_1783695489227.jpg"
    }
  ],
  pictures: [
    {
      id: "pic-1",
      name: "Quantum Mechanics Lecture 1",
      fileName: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
      folderId: "physics",
      fileSize: "1.4 MB",
      resolution: "1920 x 1080",
      createdAt: new Date("2026-06-15T10:15:00Z").toISOString(),
      downloads: 48,
      isFavorite: true
    },
    {
      id: "pic-2",
      name: "Classical Mechanics Formula Sheet",
      fileName: "https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=1200&q=80",
      folderId: "physics",
      fileSize: "920 KB",
      resolution: "1200 x 800",
      createdAt: new Date("2026-06-16T08:20:00Z").toISOString(),
      downloads: 32,
      isFavorite: false
    },
    {
      id: "pic-3",
      name: "Calculus Limits & Derivatives Guide",
      fileName: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=1200&q=80",
      folderId: "higher-math",
      fileSize: "2.1 MB",
      resolution: "2400 x 1600",
      createdAt: new Date("2026-06-17T11:45:00Z").toISOString(),
      downloads: 29,
      isFavorite: false
    },
    {
      id: "pic-4",
      name: "Linear Algebra Vector Spaces",
      fileName: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1200&q=80",
      folderId: "higher-math",
      fileSize: "1.8 MB",
      resolution: "1920 x 1280",
      createdAt: new Date("2026-06-20T12:05:00Z").toISOString(),
      downloads: 74,
      isFavorite: true
    },
    {
      id: "pic-5",
      name: "Geometry Theorems Cheat Sheet",
      fileName: "https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?auto=format&fit=crop&w=1200&q=80",
      folderId: "general-math",
      fileSize: "1.2 MB",
      resolution: "1600 x 1200",
      createdAt: new Date("2026-06-21T21:40:00Z").toISOString(),
      downloads: 89,
      isFavorite: false
    },
    {
      id: "pic-6",
      name: "Algebra Fundamentals Practice Sheet",
      fileName: "https://images.unsplash.com/photo-1453733190148-c44698c265a8?auto=format&fit=crop&w=1200&q=80",
      folderId: "general-math",
      fileSize: "850 KB",
      resolution: "1024 x 768",
      createdAt: new Date("2026-06-22T09:10:00Z").toISOString(),
      downloads: 14,
      isFavorite: false
    }
  ],
  downloadsHistory: [
    { id: "dl-1", pictureId: "pic-1", pictureName: "Quantum Mechanics Lecture 1", timestamp: new Date("2026-07-02T18:30:00Z").toISOString() },
    { id: "dl-2", pictureId: "pic-4", pictureName: "Linear Algebra Vector Spaces", timestamp: new Date("2026-07-02T19:45:00Z").toISOString() }
  ]
};

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>("home");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [activeLightboxPic, setActiveLightboxPic] = useState<Picture | null>(null);
  const [user, setUser] = useState<any>(null);

  // Database States
  const [folders, setFolders] = useState<Folder[]>([]);
  const [pictures, setPictures] = useState<Picture[]>([]);
  const [downloadsHistory, setDownloadsHistory] = useState<DownloadEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [authChecking, setAuthChecking] = useState<boolean>(true);

  // Login states
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loginError, setLoginError] = useState<string>("");

  // Toast States
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (text: string, type: "success" | "error" | "info" = "success") => {
    const id = Date.now().toString() + Math.random().toString().substring(2, 6);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch complete database state
  const fetchState = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/data");
      if (res.ok) {
        const data = await res.json();
        setFolders(data.folders || []);
        setPictures(data.pictures || []);
        setDownloadsHistory(data.downloadsHistory || []);
        // Sync local storage cache
        localStorage.setItem("vivid_notes_db", JSON.stringify(data));
      } else {
        throw new Error("Server response not ok");
      }
    } catch (err) {
      console.log("Using client-side localStorage fallback:", err);
      let localDBString = localStorage.getItem("vivid_notes_db");
      if (!localDBString) {
        localStorage.setItem("vivid_notes_db", JSON.stringify(DEFAULT_DB));
        localDBString = JSON.stringify(DEFAULT_DB);
      }
      const localDB = JSON.parse(localDBString);
      setFolders(localDB.folders || []);
      setPictures(localDB.pictures || []);
      setDownloadsHistory(localDB.downloadsHistory || []);
    } finally {
      setLoading(false);
    }
  };

  const handleUserLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        addToast(error.message, "error");
      } else {
        addToast("Signed out successfully", "success");
        setCurrentTab("home");
      }
    } catch (err: any) {
      addToast(err?.message || "Error signing out", "error");
    }
  };

  useEffect(() => {
    fetchState();
    
    // Check initial path & listen to browser back/forward buttons
    const handleLocationChange = () => {
      const path = window.location.pathname;
      if (path === "/login") {
        setCurrentTab("signin");
      } else if (path === "/signup") {
        setCurrentTab("signup");
      } else {
        // If they navigate back and it's not signin/signup, default to home
        setCurrentTab("home");
      }
    };

    handleLocationChange();
    window.addEventListener("popstate", handleLocationChange);
    
    // Auto-login admin state from session storage for smooth refresh
    const adminToken = sessionStorage.getItem("adminToken");
    if (adminToken) {
      setIsAdmin(true);
    }

    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthChecking(false);
    });

    // Listen to Supabase auth events
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthChecking(false);
    });

    return () => {
      subscription.unsubscribe();
      window.removeEventListener("popstate", handleLocationChange);
    };
  }, []);

  // Protect all pages — if no session, redirect to /login or keep on auth screens
  useEffect(() => {
    const protectAllPages = async () => {
      if (authChecking) return;
      
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        if (currentTab !== "signin" && currentTab !== "signup") {
          window.history.pushState(null, "", "/login");
          setCurrentTab("signin");
          addToast("Please log in to access the portal.", "info");
        }
      }
    };
    protectAllPages();
  }, [currentTab, user, authChecking]);

  // Keep pathname synchronized with current tab state
  useEffect(() => {
    if (currentTab === "signin") {
      if (window.location.pathname !== "/login") {
        window.history.pushState(null, "", "/login");
      }
    } else if (currentTab === "signup") {
      if (window.location.pathname !== "/signup") {
        window.history.pushState(null, "", "/signup");
      }
    } else {
      if (window.location.pathname !== "/") {
        window.history.pushState(null, "", "/");
      }
    }
  }, [currentTab]);

  // Redirect logged-in users away from auth pages
  useEffect(() => {
    if (user && (currentTab === "signin" || currentTab === "signup")) {
      setCurrentTab("home");
    }
  }, [user, currentTab]);

  // Compute calculated metrics
  const totalDownloads = pictures.reduce((sum, p) => sum + p.downloads, 0);
  
  const stats: Statistics = {
    totalPictures: pictures.length,
    totalFolders: folders.length,
    totalDownloads: totalDownloads,
    recentUploads: [...pictures]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 4),
    popularDownloads: [...pictures]
      .sort((a, b) => b.downloads - a.downloads)
      .slice(0, 4),
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (res.ok) {
        const payload = await res.json();
        sessionStorage.setItem("adminToken", payload.token);
        setIsAdmin(true);
        setShowLoginModal(false);
        addToast("Welcome back, Administrator!", "success");
        setCurrentTab("admin");
      } else {
        const errPayload = await res.json();
        setLoginError(errPayload.message || "Invalid passkey.");
      }
    } catch (err) {
      // Fallback for Netlify / local offline mode
      const localPassword = localStorage.getItem("adminPassword") || "Zap171209";
      if (username === "admin" && password === localPassword) {
        sessionStorage.setItem("adminToken", "local-admin-token");
        setIsAdmin(true);
        setShowLoginModal(false);
        addToast("Welcome back, Administrator (Local Mode)!", "success");
        setCurrentTab("admin");
      } else {
        setLoginError("Invalid admin credentials.");
      }
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("adminToken");
    setIsAdmin(false);
    addToast("Logged out of administrator portal", "info");
    if (currentTab === "admin") {
      setCurrentTab("home");
    }
  };

  // API Mutators

  const handleCreateFolder = async (name: string) => {
    try {
      const res = await fetch("/api/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (res.ok) {
        await fetchState();
      } else {
        throw new Error();
      }
    } catch (err) {
      const localDBString = localStorage.getItem("vivid_notes_db") || JSON.stringify(DEFAULT_DB);
      const db = JSON.parse(localDBString);
      const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();
      const newFolder = {
        id,
        name,
        createdAt: new Date().toISOString(),
        coverImage: undefined
      };
      db.folders.push(newFolder);
      localStorage.setItem("vivid_notes_db", JSON.stringify(db));
      setFolders(db.folders);
      addToast(`Folder "${name}" created (saved locally)!`, "success");
    }
  };

  const handleRenameFolder = async (id: string, name: string) => {
    try {
      const res = await fetch(`/api/folders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (res.ok) {
        await fetchState();
      } else {
        throw new Error();
      }
    } catch (err) {
      const localDBString = localStorage.getItem("vivid_notes_db") || JSON.stringify(DEFAULT_DB);
      const db = JSON.parse(localDBString);
      const folder = db.folders.find((f: any) => f.id === id);
      if (folder) {
        folder.name = name;
        localStorage.setItem("vivid_notes_db", JSON.stringify(db));
        setFolders(db.folders);
        addToast("Folder renamed (saved locally)!", "success");
      }
    }
  };

  const handleDeleteFolder = async (id: string) => {
    try {
      const res = await fetch(`/api/folders/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await fetchState();
      } else {
        throw new Error();
      }
    } catch (err) {
      const localDBString = localStorage.getItem("vivid_notes_db") || JSON.stringify(DEFAULT_DB);
      const db = JSON.parse(localDBString);
      db.folders = db.folders.filter((f: any) => f.id !== id);
      db.pictures = db.pictures.filter((p: any) => p.folderId !== id);
      localStorage.setItem("vivid_notes_db", JSON.stringify(db));
      setFolders(db.folders);
      setPictures(db.pictures);
      addToast("Folder deleted (saved locally)!", "success");
    }
  };

  const handleUploadPicture = async (payload: {
    name: string;
    folderId: string;
    base64: string;
    fileSize: string;
    resolution: string;
  }) => {
    try {
      const res = await fetch("/api/pictures", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await fetchState();
      } else {
        throw new Error();
      }
    } catch (err) {
      const localDBString = localStorage.getItem("vivid_notes_db") || JSON.stringify(DEFAULT_DB);
      const db = JSON.parse(localDBString);
      const id = "pic-" + Date.now();
      const newPic = {
        id,
        name: payload.name,
        fileName: payload.base64,
        folderId: payload.folderId,
        fileSize: payload.fileSize,
        resolution: payload.resolution,
        createdAt: new Date().toISOString(),
        downloads: 0,
        isFavorite: false
      };
      db.pictures.push(newPic);
      localStorage.setItem("vivid_notes_db", JSON.stringify(db));
      setPictures(db.pictures);
      addToast(`Uploaded "${payload.name}" successfully (saved locally)!`, "success");
    }
  };

  const handleRenamePicture = async (id: string, name: string) => {
    try {
      const res = await fetch(`/api/pictures/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (res.ok) {
        await fetchState();
      } else {
        throw new Error();
      }
    } catch (err) {
      const localDBString = localStorage.getItem("vivid_notes_db") || JSON.stringify(DEFAULT_DB);
      const db = JSON.parse(localDBString);
      const pic = db.pictures.find((p: any) => p.id === id);
      if (pic) {
        pic.name = name;
        localStorage.setItem("vivid_notes_db", JSON.stringify(db));
        setPictures(db.pictures);
        addToast("Picture renamed (saved locally)!", "success");
      }
    }
  };

  const handleMovePicture = async (id: string, folderId: string) => {
    try {
      const res = await fetch(`/api/pictures/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folderId }),
      });
      if (res.ok) {
        await fetchState();
      } else {
        throw new Error();
      }
    } catch (err) {
      const localDBString = localStorage.getItem("vivid_notes_db") || JSON.stringify(DEFAULT_DB);
      const db = JSON.parse(localDBString);
      const pic = db.pictures.find((p: any) => p.id === id);
      if (pic) {
        pic.folderId = folderId;
        localStorage.setItem("vivid_notes_db", JSON.stringify(db));
        setPictures(db.pictures);
        addToast("Picture moved (saved locally)!", "success");
      }
    }
  };

  const handleDeletePicture = async (id: string) => {
    try {
      const res = await fetch(`/api/pictures/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await fetchState();
      } else {
        throw new Error();
      }
    } catch (err) {
      const localDBString = localStorage.getItem("vivid_notes_db") || JSON.stringify(DEFAULT_DB);
      const db = JSON.parse(localDBString);
      db.pictures = db.pictures.filter((p: any) => p.id !== id);
      localStorage.setItem("vivid_notes_db", JSON.stringify(db));
      setPictures(db.pictures);
      addToast("Picture deleted (saved locally)!", "success");
    }
  };

  const handleTrackDownload = async (id: string) => {
    try {
      const res = await fetch(`/api/pictures/${id}/download`, {
        method: "POST",
      });
      if (res.ok) {
        // Refresh local downloads list silently
        const updatedState = await fetch("/api/data");
        if (updatedState.ok) {
          const payload = await updatedState.json();
          setPictures(payload.pictures);
          setDownloadsHistory(payload.downloadsHistory);
        }
      } else {
        throw new Error();
      }
    } catch (err) {
      const localDBString = localStorage.getItem("vivid_notes_db") || JSON.stringify(DEFAULT_DB);
      const db = JSON.parse(localDBString);
      const pic = db.pictures.find((p: any) => p.id === id);
      if (pic) {
        pic.downloads += 1;
        const newEvent = {
          id: "dl-" + Date.now(),
          pictureId: id,
          pictureName: pic.name,
          timestamp: new Date().toISOString()
        };
        db.downloadsHistory = [newEvent, ...(db.downloadsHistory || [])];
        localStorage.setItem("vivid_notes_db", JSON.stringify(db));
        setPictures(db.pictures);
        setDownloadsHistory(db.downloadsHistory);
      }
    }
  };

  const handleToggleFavorite = async (id: string) => {
    try {
      const res = await fetch(`/api/pictures/${id}/toggle-favorite`, {
        method: "POST",
      });
      if (res.ok) {
        const payload = await res.json();
        setPictures((prev) => prev.map((p) => (p.id === id ? { ...p, isFavorite: payload.isFavorite } : p)));
      } else {
        throw new Error();
      }
    } catch (err) {
      const localDBString = localStorage.getItem("vivid_notes_db") || JSON.stringify(DEFAULT_DB);
      const db = JSON.parse(localDBString);
      const pic = db.pictures.find((p: any) => p.id === id);
      if (pic) {
        pic.isFavorite = !pic.isFavorite;
        localStorage.setItem("vivid_notes_db", JSON.stringify(db));
        setPictures(db.pictures);
      }
    }
  };

  const handleSelectFolderFromDashboard = (folderId: string | null) => {
    setSelectedFolderId(folderId);
    setCurrentTab("gallery");
  };

  // Filter picture list for lightbox navigation context
  const filteredPicturesForLightbox = [...pictures];
  if (selectedFolderId !== null) {
    // If viewing single album, only loop in that album
    const filterIdx = filteredPicturesForLightbox.filter((p) => p.folderId === selectedFolderId);
    // fallback if search query matches
  }

  if (loading || authChecking) {
    return (
      <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center gap-3 select-none">
        <div className="w-10 h-10 rounded-full border-2 border-brand-violet/20 border-t-brand-violet animate-spin" />
        <span className="text-xs text-gray-500 font-mono tracking-widest uppercase">Indexing Catalogue...</span>
      </div>
    );
  }

  if (currentTab === "signin" || currentTab === "signup") {
    return (
      <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center p-4 relative overflow-hidden select-none">
        {/* Decorative background glows */}
        <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] rounded-full bg-brand-violet/10 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] rounded-full bg-brand-orange/10 blur-[120px] pointer-events-none" />

        {/* Back link - only shown if user is logged in */}
        {user && (
          <button
            onClick={() => setCurrentTab("home")}
            className="absolute top-6 left-6 text-xs font-semibold text-gray-400 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/5 bg-white/5 hover:bg-white/10"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Gallery
          </button>
        )}

        {/* Outer brand/title info */}
        <div className="text-center mb-6">
          <h1 className="font-display font-bold text-4xl sm:text-5xl tracking-tight text-white flex items-center justify-center gap-4">
            <span className="bg-gradient-to-r from-brand-violet to-[#9d85ff] bg-clip-text text-transparent">Newton Sir's</span>
            <span>Note</span>
          </h1>
          <p className="text-xs text-gray-500 font-mono mt-1 uppercase tracking-wider">Premium Original Portal</p>
        </div>

        {currentTab === "signin" ? (
          <SignIn
            onSuccess={() => {
              addToast("Successfully signed in!", "success");
              setCurrentTab("home");
            }}
            onNavigateToSignUp={() => setCurrentTab("signup")}
          />
        ) : (
          <SignUp
            onSuccess={() => {
              addToast("Successfully created your account! Welcome!", "success");
              setCurrentTab("home");
            }}
            onNavigateToSignIn={() => setCurrentTab("signin")}
          />
        )}

        <div className="mt-8 text-center text-[10px] text-gray-600 font-mono">
          NEWTON PORTAL V2.6 • ALL DIGITAL TRANSACTIONS VERIFIED
        </div>
        
        {/* Global animated notifications banner list */}
        <Toast toasts={toasts} onClose={removeToast} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col justify-between">
      
      {/* Navbar header */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
        }}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isAdmin={isAdmin}
        onLogout={handleLogout}
        onOpenLogin={() => setShowLoginModal(true)}
        user={user}
        onUserLogout={handleUserLogout}
      />

      {/* Main viewport canvas */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <>
          
          {/* 1. HOME TAB */}
          {currentTab === "home" && (
            <div className="space-y-16 animate-in fade-in duration-300">
              
              {/* Hero block */}
              <Hero
                stats={stats}
                onExplore={() => {
                  setSelectedFolderId(null);
                  setCurrentTab("gallery");
                }}
                onViewFolders={() => {
                  setCurrentTab("folders");
                }}
              />

              {/* Featured Folders block */}
              <section className="space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-white/5">
                  <h3 className="font-display font-bold text-xl text-white flex items-center gap-2">
                    <FolderOpen className="w-5 h-5 text-brand-violet" />
                    Featured Albums
                  </h3>
                  <button
                    onClick={() => setCurrentTab("folders")}
                    className="text-xs font-semibold text-brand-violet hover:text-white transition-colors cursor-pointer flex items-center gap-1"
                  >
                    Browse Albums <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {folders.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {folders.slice(0, 3).map((folder) => (
                      <FolderCard
                        key={folder.id}
                        folder={folder}
                        pictures={pictures}
                        onClick={() => handleSelectFolderFromDashboard(folder.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No folders created yet.</p>
                )}
              </section>

            </div>
          )}

          {/* 2. GALLERY TAB */}
          {currentTab === "gallery" && (
            <div className="animate-in fade-in duration-300">
              <div className="mb-6">
                <h2 className="font-display font-bold text-3xl text-white">Interactive Gallery</h2>
                <p className="text-gray-500 text-sm mt-1">
                  {selectedFolderId
                    ? `Browsing original pieces inside "${folders.find((f) => f.id === selectedFolderId)?.name}"`
                    : "Seamless responsive catalog of high-resolution images."}
                </p>
              </div>

              <PictureGrid
                pictures={pictures}
                folders={folders}
                selectedFolderId={selectedFolderId}
                onSelectFolder={setSelectedFolderId}
                searchQuery={searchQuery}
                onOpenPicture={setActiveLightboxPic}
                onDownload={handleTrackDownload}
                onToggleFavorite={handleToggleFavorite}
                addToast={addToast}
              />
            </div>
          )}

          {/* 3. FOLDERS TAB */}
          {currentTab === "folders" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div>
                <h2 className="font-display font-bold text-3xl text-white">Curated Albums</h2>
                <p className="text-gray-500 text-sm mt-1">Organized directories of themed high-resolution photo folders.</p>
              </div>

              {folders.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {folders.map((folder) => (
                    <FolderCard
                      key={folder.id}
                      folder={folder}
                      pictures={pictures}
                      onClick={() => handleSelectFolderFromDashboard(folder.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="glass-panel rounded-2xl py-20 text-center max-w-md mx-auto">
                  <FolderIcon className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                  <h3 className="font-display font-semibold text-white text-lg">No Folders Registered</h3>
                  <p className="text-gray-500 text-sm mt-1">
                    There are no active albums in the portal yet. Log in to create themed image directories.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* 4. ADMIN DASHBOARD VIEW */}
          {currentTab === "admin" && (
            <div className="animate-in fade-in duration-300">
              {isAdmin ? (
                <AdminDashboard
                  stats={stats}
                  folders={folders}
                  pictures={pictures}
                  downloadsHistory={downloadsHistory}
                  onUploadPicture={handleUploadPicture}
                  onCreateFolder={handleCreateFolder}
                  onRenameFolder={handleRenameFolder}
                  onDeleteFolder={handleDeleteFolder}
                  onRenamePicture={handleRenamePicture}
                  onMovePicture={handleMovePicture}
                  onDeletePicture={handleDeletePicture}
                  addToast={addToast}
                />
              ) : (
                <div className="glass-panel rounded-2xl py-16 px-6 max-w-md mx-auto text-center">
                  <Lock className="w-12 h-12 text-brand-violet mx-auto mb-4" />
                  <h3 className="font-display font-bold text-white text-lg">Secure Administrator Access Required</h3>
                  <p className="text-gray-400 text-sm mt-2 max-w-xs mx-auto">
                    Please log in using your admin credentials to access upload progress flows, metrics, and directories.
                  </p>
                  <button
                    onClick={() => setShowLoginModal(true)}
                    className="mt-6 px-6 py-2.5 rounded-xl bg-brand-violet text-white font-medium hover:bg-brand-violet/90 transition-all glow-btn"
                  >
                    Open Admin Login
                  </button>
                </div>
              )}
            </div>
          )}

        </>
      </main>

      {/* Footer footer */}
      <footer className="border-t border-white/5 bg-brand-black/40 py-8 select-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left sm:flex sm:items-center sm:justify-between text-gray-500 text-xs">
          <p>© 2026 Vivid Share Premium. All rights reserved. Original files retained in full quality.</p>
          <p className="mt-2 sm:mt-0 font-mono">
            Portal latency: <span className="text-brand-orange">online</span> • Database indexing: <span className="text-brand-violet">active</span>
          </p>
        </div>
      </footer>

      {/* IMMERSIVE LIGHTBOX VIEWER MODAL */}
      {activeLightboxPic && (
        <Lightbox
          picture={activeLightboxPic}
          allPictures={selectedFolderId !== null ? pictures.filter((p) => p.folderId === selectedFolderId) : pictures}
          folders={folders}
          onClose={() => setActiveLightboxPic(null)}
          onNavigate={(index) => {
            const contextPicturesList = selectedFolderId !== null ? pictures.filter((p) => p.folderId === selectedFolderId) : pictures;
            if (index >= 0 && index < contextPicturesList.length) {
              setActiveLightboxPic(contextPicturesList[index]);
            }
          }}
          onDownload={handleTrackDownload}
          addToast={addToast}
        />
      )}

      {/* LOGIN PORTAL DIALOG MODAL */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md select-none animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-2xl bg-brand-black border border-white/5 shadow-2xl p-6 sm:p-8">
            
            {/* Close */}
            <button
              onClick={() => setShowLoginModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Banner logo */}
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-brand-violet/10 border border-brand-violet/20 flex items-center justify-center text-brand-violet mb-4">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-white text-2xl">Access Key Credentials</h3>
              <p className="text-gray-500 text-xs mt-1 max-w-xs">
                Provide secure administrative authentication credentials to unlock directory parameters.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 font-medium block mb-1">User Identifier</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-violet text-white"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 font-medium block mb-1">Passkey Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-violet text-white"
                />
              </div>

              {loginError && (
                <p className="text-xs font-semibold text-rose-400 text-center">{loginError}</p>
              )}



              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-brand-violet text-white font-medium hover:bg-brand-violet/90 transition-all cursor-pointer glow-btn mt-2 text-sm flex items-center justify-center gap-1.5"
              >
                <LogIn className="w-4 h-4" />
                Authenticate
              </button>
            </form>

          </div>
        </div>
      )}

      {/* Global animated notifications banner list */}
      <Toast toasts={toasts} onClose={removeToast} />

    </div>
  );
}
