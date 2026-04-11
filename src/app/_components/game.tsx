"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface FileItem {
  id: string;
  name: string;
  type: "document" | "image" | "video" | "audio" | "code";
  correctFolder: string;
}

interface Folder {
  id: string;
  name: string;
  icon: string;
  color: string;
  accepts: string[];
}

const FILE_TYPES: FileItem[] = [
  { id: "1", name: "Resume.pdf", type: "document", correctFolder: "documents" },
  { id: "2", name: "Photo.jpg", type: "image", correctFolder: "images" },
  { id: "3", name: "Song.mp3", type: "audio", correctFolder: "media" },
  { id: "4", name: "Script.js", type: "code", correctFolder: "code" },
  { id: "5", name: "Video.mp4", type: "video", correctFolder: "media" },
  { id: "6", name: "Article.docx", type: "document", correctFolder: "documents" },
  { id: "7", name: "Chart.png", type: "image", correctFolder: "images" },
  { id: "8", name: "Style.css", type: "code", correctFolder: "code" },
];

const FOLDERS: Folder[] = [
  { id: "documents", name: "Documents", icon: "📄", color: "from-blue-500 to-blue-600", accepts: ["document"] },
  { id: "images", name: "Images", icon: "🖼️", color: "from-purple-500 to-purple-600", accepts: ["image"] },
  { id: "media", name: "Media", icon: "🎬", color: "from-pink-500 to-pink-600", accepts: ["video", "audio"] },
  { id: "code", name: "Code", icon: "💻", color: "from-green-500 to-green-600", accepts: ["code"] },
];

export function FolderGame() {
  const [gameState, setGameState] = useState<"menu" | "playing" | "gameover">("menu");
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [currentFiles, setCurrentFiles] = useState<FileItem[]>([]);
  const [usedFileIds, setUsedFileIds] = useState<Set<string>>(new Set());
  const [draggedFile, setDraggedFile] = useState<FileItem | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; isCorrect: boolean } | null>(null);
  const [savedScore, setSavedScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [showCopyFeedback, setShowCopyFeedback] = useState(false);
  const [folderContents, setFolderContents] = useState<Record<string, string[]>>({
    documents: [],
    images: [],
    media: [],
    code: [],
  });

  // Share functions
  const shareOnTwitter = () => {
    const finalScore = score + savedScore;
    const text = `🎮 I just scored ${finalScore} points on Folder Chase! Can you beat my score? Try it now! 🚀 #FolderGameChallenge`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  const shareOnLine = () => {
    const finalScore = score + savedScore;
    const text = `🎮 I just scored ${finalScore} points on Folder Chase! Can you beat my score? Try it now! 🚀 #FolderGameChallenge`;
    const url = `https://www.instagram.com/`;
    window.open(url, "_blank");
  };

  const copyScore = () => {
    const finalScore = score + savedScore;
    const text = `🎮 Folder Chase Score: ${finalScore} points! #FolderGameChallenge`;
    navigator.clipboard.writeText(text);
    setShowCopyFeedback(true);
    setTimeout(() => setShowCopyFeedback(false), 2000);
  };

  // Load saved score on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("folderGameScore");
      if (saved) {
        setSavedScore(parseInt(saved, 10));
      }
    }
  }, []);

  // Save score to localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("folderGameScore", String(score + savedScore));
    }
  }, [score, savedScore]);

  const getNextFiles = () => {
    const available = FILE_TYPES.filter((f) => !usedFileIds.has(f.id));
    if (available.length === 0) {
      // All files used, reset
      setUsedFileIds(new Set());
      return FILE_TYPES.slice(0, 3);
    }
    return available.slice(0, Math.min(3, available.length));
  };

  const startGame = () => {
    setCurrentFiles(getNextFiles());
    setGameState("playing");
    setScore(0);
    setLevel(1);
    setUsedFileIds(new Set());
    setCorrectCount(0);
    setFolderContents({ documents: [], images: [], media: [], code: [] });
  };

  const handleDragStart = (file: FileItem) => {
    setDraggedFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDropOnFolder = (folder: Folder) => {
    if (!draggedFile) return;

    const isCorrect = folder.accepts.includes(draggedFile.type);

    if (isCorrect) {
      const points = 10 * level;
      setScore(score + points);
      setFeedback({ text: `✅ Perfect! +${points} pts`, isCorrect: true });
      setCorrectCount(correctCount + 1);

      // Add file to folder structure
      setFolderContents((prev) => ({
        ...prev,
        [folder.id]: [...prev[folder.id], draggedFile.name],
      }));

      // Remove file and add new one
      const newFiles = currentFiles.filter((f) => f.id !== draggedFile.id);
      const newUsedIds = new Set(usedFileIds);
      newUsedIds.add(draggedFile.id);
      setUsedFileIds(newUsedIds);

      if (newFiles.length === 0) {
        // Level complete
        if (level < 3) {
          setLevel(level + 1);
          setCurrentFiles(getNextFiles());
        } else {
          setGameState("gameover");
        }
      } else {
        setCurrentFiles(newFiles);
      }
    } else {
      setFeedback({ text: `❌ Wrong! This belongs in ${folder.name}`, isCorrect: false });
    }

    setDraggedFile(null);
    setTimeout(() => setFeedback(null), 2000);
  };

  const resetGame = () => {
    setGameState("menu");
    setSavedScore(score + savedScore);
    setScore(0);
    setLevel(1);
    setCurrentFiles([]);
    setUsedFileIds(new Set());
    setCorrectCount(0);
    setFolderContents({ documents: [], images: [], media: [], code: [] });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-900 via-purple-950 to-[#0f0518] text-white">
      {/* Menu State */}
      {gameState === "menu" && (
        <div className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
          <div className="mb-8 animate-bounce">
            <Image
              src="/logo.png"
              alt="Folder Game Challenge"
              width={200}
              height={200}
              className="h-auto w-40"
              priority
            />
          </div>
          <h1 className="mb-2 text-center text-6xl font-bold font-heading tracking-wider text-transparent bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text">
            Folder Game
          </h1>
          <p className="mb-8 max-w-md text-center text-lg text-zinc-300">
            Sort files into the correct folders and master your file system!
          </p>

          {/* High Score Card */}
          <div className="mb-12 rounded-2xl border border-purple-400/30 bg-gradient-to-br from-purple-900/50 to-pink-900/30 p-8 backdrop-blur-sm">
            <p className="text-center font-mono text-sm text-zinc-400 mb-2">HIGH SCORE</p>
            <p className="text-center text-5xl font-bold font-heading text-transparent bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text">
              {score + savedScore}
            </p>
          </div>

          <button
            onClick={startGame}
            className="relative rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-12 py-4 text-2xl font-bold transition hover:from-purple-500 hover:to-pink-500 shadow-lg hover:shadow-pink-500/50"
          >
            Start Game
          </button>

          <p className="mt-8 text-center text-sm text-zinc-400 font-mono">
            Drag files to folders to score points
          </p>
        </div>
      )}

      {/* Game State */}
      {gameState === "playing" && (
        <div className="flex min-h-screen flex-col p-6">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div className="space-y-2">
              <h2 className="text-4xl font-bold font-heading text-transparent bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text">
                Level {level}
              </h2>
              <div className="flex gap-8 font-mono text-sm">
                <p className="text-zinc-300">Score: <span className="text-yellow-300 font-bold">{score + savedScore}</span></p>
                <p className="text-zinc-300">Correct: <span className="text-green-300 font-bold">{correctCount}</span></p>
              </div>
            </div>
            <button
              onClick={resetGame}
              className="rounded-lg bg-red-600/80 px-6 py-2 font-bold transition hover:bg-red-500"
            >
              Quit
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mb-8 h-2 rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all"
              style={{ width: `${(correctCount % 3) * 33}%` }}
            />
          </div>

          {/* Game Area */}
          <div className="flex-1 flex gap-8">
            {/* Left: Files and Folders */}
            <div className="flex-1">
              {/* Files to Sort */}
              <div className="mb-12 space-y-4">
                <h3 className="text-lg font-bold font-heading text-zinc-300 uppercase tracking-widest">
                  🎯 Sort these files:
                </h3>
                <div className="flex flex-wrap gap-4">
                  {currentFiles.map((file) => (
                    <div
                      key={file.id}
                      draggable
                      onDragStart={() => handleDragStart(file)}
                      className={`cursor-grab rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 px-6 py-4 font-bold shadow-lg transition active:cursor-grabbing ${
                        draggedFile?.id === file.id ? "opacity-50" : "hover:shadow-xl hover:scale-105"
                      }`}
                    >
                      📁 {file.name}
                    </div>
                  ))}
                </div>
              </div>

              {/* Folders Grid */}
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {FOLDERS.map((folder) => (
                  <div
                    key={folder.id}
                    onDragOver={handleDragOver}
                    onDrop={() => handleDropOnFolder(folder)}
                    className={`group flex h-44 cursor-drop flex-col items-center justify-center rounded-xl border-2 border-dashed transition ${
                      draggedFile
                        ? "border-white/40 bg-white/10"
                        : "border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10"
                    }`}
                  >
                    <div className={`mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${folder.color} text-4xl shadow-lg group-hover:scale-110 transition`}>
                      {folder.icon}
                    </div>
                    <p className="font-bold text-center">{folder.name}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Folder Structure Display */}
            <div className="w-80 sticky top-24 h-fit">
              <div className="rounded-xl bg-gradient-to-br from-purple-900/40 to-pink-900/20 border border-purple-500/30 p-6">
                <h3 className="text-lg font-bold font-heading text-purple-300 mb-4 uppercase tracking-widest">
                  📁 Folder Structure
                </h3>
                <div className="space-y-4 text-sm font-mono text-zinc-300">
                  {FOLDERS.map((folder) => (
                    <div key={folder.id}>
                      <div className="text-white font-bold mb-2 flex items-center gap-2">
                        {folder.icon} {folder.name}
                      </div>
                      {folderContents[folder.id].length > 0 ? (
                        <div className="ml-4 space-y-1">
                          {folderContents[folder.id].map((fileName, idx) => (
                            <div key={`${folder.id}-${idx}`} className="text-zinc-400 flex items-start gap-2">
                              <span className="text-zinc-500">┗</span>
                              <span>{fileName}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="ml-4 text-zinc-600 italic text-xs">
                          (empty)
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Feedback Message */}
          {feedback && (
            <div
              className={`fixed bottom-8 left-8 rounded-xl px-8 py-4 text-xl font-bold transition shadow-lg ${
                feedback.isCorrect
                  ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white"
                  : "bg-gradient-to-r from-red-500 to-rose-500 text-white"
              }`}
            >
              {feedback.text}
            </div>
          )}
        </div>
      )}

      {/* Game Over State */}
      {gameState === "gameover" && (
        <div className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
          <h2 className="mb-4 text-6xl font-bold font-heading text-transparent bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text">
            🎉 All Levels Complete!
          </h2>
          <p className="mb-12 text-4xl font-bold font-heading text-purple-300">
            Final Score: {score + savedScore}
          </p>
          <div className="mb-12 space-y-4 text-center">
            <p className="text-xl text-zinc-300">
              You've become a file organization master! 🎓
            </p>
            <p className="text-lg text-zinc-400">
              This foundation will help you navigate digital systems with confidence.
            </p>
          </div>

          {/* Share Buttons */}
          <div className="mb-8 space-y-3 w-full max-w-sm">
            <p className="text-sm text-zinc-400 text-center mb-4">Share your score!</p>
            <div className="grid gap-3 grid-cols-3">
              <button
                onClick={shareOnTwitter}
                className="flex items-center justify-center gap-2 rounded-lg bg-blue-500 hover:bg-blue-600 px-4 py-3 font-bold text-white transition shadow-lg hover:shadow-blue-500/50"
              >
                <span>𝕏</span>
              </button>
              <button
                onClick={shareOnLine}
                className="flex items-center justify-center gap-2 rounded-lg bg-pink-500 hover:bg-pink-600 px-4 py-3 font-bold text-white transition shadow-lg hover:shadow-pink-500/50"
              >
                <span>📷</span>
              </button>
              <button
                onClick={copyScore}
                className="flex items-center justify-center gap-2 rounded-lg bg-cyan-500 hover:bg-cyan-600 px-4 py-3 font-bold text-white transition shadow-lg hover:shadow-cyan-500/50"
              >
                <span>📋</span>
              </button>
            </div>
            {showCopyFeedback && (
              <p className="text-center text-sm text-green-400 font-bold animate-pulse">
                ✅ Copied!
              </p>
            )}
          </div>

          <button
            onClick={resetGame}
            className="rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-12 py-4 text-2xl font-bold transition hover:from-purple-500 hover:to-pink-500 shadow-lg hover:shadow-pink-500/50"
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}
