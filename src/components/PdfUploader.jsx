"use client";

import { useState } from "react";

const MAX_FILE_SIZE_MB = 15;

export default function PdfUploader({ onFileSelect }) {
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file) => {
    setError("");
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Please upload a valid PDF file (.pdf).");
      return;
    }

    const sizeInMB = file.size / (1024 * 1024);
    if (sizeInMB > MAX_FILE_SIZE_MB) {
      setError(
        `File is too large (${sizeInMB.toFixed(1)} MB). Maximum allowed size is ${MAX_FILE_SIZE_MB} MB.`
      );
      return;
    }

    onFileSelect(file);
  };

  const handleChange = (e) => {
    handleFile(e.target.files?.[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-2xl cursor-pointer transition-all ${
          isDragging
            ? "border-blue-600 bg-blue-50"
            : "border-gray-300 bg-white hover:bg-gray-50"
        }`}
      >
        <div className="flex flex-col items-center justify-center px-6 text-center">
          <div className="w-12 h-12 mb-3 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-2xl font-bold">
            ↑
          </div>
          <p className="mb-1 text-base font-semibold text-gray-800">
            Drop your PDF here or click to choose a file
          </p>
          <p className="text-xs text-gray-500">
            Max {MAX_FILE_SIZE_MB} MB • Up to 25 pages per flipbook
          </p>
        </div>
        <input
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={handleChange}
        />
      </label>

      {error && (
        <p className="mt-3 text-sm text-red-600 text-center font-medium">
          {error}
        </p>
      )}
    </div>
  );
}