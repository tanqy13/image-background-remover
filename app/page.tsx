"use client";

import { useState, useCallback, useRef } from "react";

export default function Home() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processImage = useCallback(async (file: File) => {
    setError(null);
    setResultImage(null);

    // 预览原图
    const reader = new FileReader();
    reader.onload = (e) => setOriginalImage(e.target?.result as string);
    reader.readAsDataURL(file);

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/remove-bg", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Something went wrong");
      }

      const blob = await res.blob();
      setResultImage(URL.createObjectURL(blob));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processImage(file);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) processImage(file);
    },
    [processImage]
  );

  const handleDownload = () => {
    if (!resultImage) return;
    const a = document.createElement("a");
    a.href = resultImage;
    a.download = "removed-bg.png";
    a.click();
  };

  const handleReset = () => {
    setOriginalImage(null);
    setResultImage(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-2">
          <span className="text-2xl">✂️</span>
          <span className="font-bold text-lg text-slate-800">BG Remover</span>
          <span className="ml-auto text-sm text-slate-500">Free &amp; No Signup</span>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Hero */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4">
            Remove Image Background Free
          </h1>
          <p className="text-lg text-slate-500 max-w-xl mx-auto">
            Upload any photo and remove the background instantly. No signup required.
            Powered by AI. Download transparent PNG in seconds.
          </p>
        </div>

        {/* Upload Area */}
        {!originalImage && (
          <div
            className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200 bg-white
              ${isDragging ? "border-blue-500 bg-blue-50 scale-[1.01]" : "border-slate-300 hover:border-blue-400 hover:bg-blue-50/50"}`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="text-5xl mb-4">🖼️</div>
            <p className="text-xl font-semibold text-slate-700 mb-2">
              Drop your image here
            </p>
            <p className="text-slate-400 mb-4">or click to select a file</p>
            <span className="inline-block bg-blue-600 text-white px-6 py-2 rounded-full text-sm font-medium">
              Choose Image
            </span>
            <p className="text-xs text-slate-400 mt-4">Supports JPG, PNG, WEBP · Max 10MB</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm text-center">
            ⚠️ {error}
          </div>
        )}

        {/* Preview Area */}
        {originalImage && (
          <div className="mt-8">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Original */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <p className="text-sm font-medium text-slate-500 mb-3">Original</p>
                <img
                  src={originalImage}
                  alt="Original"
                  className="w-full rounded-xl object-contain max-h-80"
                />
              </div>

              {/* Result */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <p className="text-sm font-medium text-slate-500 mb-3">Background Removed</p>
                {loading ? (
                  <div className="flex flex-col items-center justify-center h-64 gap-3">
                    <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-slate-400 text-sm">Removing background...</p>
                  </div>
                ) : resultImage ? (
                  <div
                    className="rounded-xl overflow-hidden max-h-80"
                    style={{
                      backgroundImage:
                        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Crect width='8' height='8' fill='%23e5e7eb'/%3E%3Crect x='8' y='8' width='8' height='8' fill='%23e5e7eb'/%3E%3C/svg%3E\")",
                    }}
                  >
                    <img
                      src={resultImage}
                      alt="Result"
                      className="w-full object-contain max-h-80"
                    />
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-64 text-slate-300">
                    Result will appear here
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 justify-center mt-6">
              {resultImage && (
                <button
                  onClick={handleDownload}
                  className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-full font-semibold text-base transition-colors shadow-md"
                >
                  ⬇ Download PNG
                </button>
              )}
              <button
                onClick={handleReset}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-full font-medium text-base transition-colors"
              >
                Try Another Image
              </button>
            </div>
          </div>
        )}

        {/* How it works */}
        <div className="mt-20 grid md:grid-cols-3 gap-6 text-center">
          {[
            { icon: "📤", title: "Upload", desc: "Drag & drop or select your image (JPG, PNG, WEBP)" },
            { icon: "🤖", title: "AI Processing", desc: "Our AI instantly detects and removes the background" },
            { icon: "⬇️", title: "Download", desc: "Get your transparent PNG file in seconds" },
          ].map((item) => (
            <div key={item.title} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="text-4xl mb-3">{item.icon}</div>
              <h3 className="font-semibold text-slate-800 mb-1">{item.title}</h3>
              <p className="text-sm text-slate-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center py-8 text-sm text-slate-400 border-t mt-12">
        © 2024 BG Remover · Free Image Background Removal Tool
      </footer>
    </main>
  );
}
