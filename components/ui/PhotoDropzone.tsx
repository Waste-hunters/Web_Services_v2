'use client';

import React, { useRef, useState } from 'react';
import { Camera, Image as ImageIcon, Trash2, Star, UploadCloud } from 'lucide-react';

export interface PhotoDropzoneProps {
  photos: string[];
  onChange: (photos: string[]) => void;
  maxPhotos?: number;
  className?: string;
}

export function PhotoDropzone({
  photos,
  onChange,
  maxPhotos = 5,
  className = '',
}: PhotoDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | File[]) => {
    const validFiles: File[] = [];
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (allowed.includes(file.type) && file.size <= 5 * 1024 * 1024) {
        validFiles.push(file);
      }
    }

    if (validFiles.length === 0) return;

    const remainingSlots = maxPhotos - photos.length;
    const toAdd = validFiles.slice(0, remainingSlots).map((file) => URL.createObjectURL(file));

    onChange([...photos, ...toAdd]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer?.files) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleRemove = (index: number) => {
    const updated = photos.filter((_, i) => i !== index);
    onChange(updated);
  };

  const handleSetCover = (index: number) => {
    if (index === 0) return;
    const picked = photos[index];
    const rest = photos.filter((_, i) => i !== index);
    onChange([picked, ...rest]);
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Previews grid */}
      {photos.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {photos.map((src, idx) => (
            <div
              key={src + idx}
              className="group relative aspect-square overflow-hidden rounded-xl border border-[#E6EAE8] bg-[#F5F7F6] dark:border-[#1F2E27] dark:bg-[#0B1411]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`Upload ${idx + 1}`} className="h-full w-full object-cover" />

              {/* Cover badge */}
              {idx === 0 ? (
                <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded bg-[#0E7A4F] px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-sm">
                  <Star className="h-2.5 w-2.5 fill-white" />
                  Cover
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSetCover(idx)}
                  className="absolute left-1.5 top-1.5 hidden rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm transition-opacity group-hover:inline-flex hover:bg-black/80"
                >
                  Set as cover
                </button>
              )}

              {/* Delete button */}
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 backdrop-blur-sm transition-all group-hover:opacity-100 hover:bg-[#DC2626]"
                title="Remove photo"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Drop area */}
      {photos.length < maxPhotos && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-all ${
            isDragging
              ? 'border-[#0E7A4F] bg-[#E6F4EC]/40 dark:bg-[#0E7A4F]/10'
              : 'border-[#D0D7D4] bg-[#F9FBFA] hover:border-[#0E7A4F]/50 hover:bg-white dark:border-[#1F2E27] dark:bg-[#111C17]/50 dark:hover:border-[#2DD4A0]/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) handleFiles(e.target.files);
            }}
          />
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E6F4EC] text-[#0E7A4F] dark:bg-[#0E7A4F]/20 dark:text-[#2DD4A0]">
            <UploadCloud className="h-5 w-5" />
          </div>
          <p className="mt-2 text-[13px] font-semibold text-[#0F1B16] dark:text-[#E8F1ED]">
            Click to upload or drag &amp; drop photos
          </p>
          <p className="mt-0.5 text-[11.5px] text-[#66736D] dark:text-[#93A69E]">
            JPEG, PNG, or WebP up to 5MB ({photos.length}/{maxPhotos} uploaded)
          </p>
        </div>
      )}
    </div>
  );
}

