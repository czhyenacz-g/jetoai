"use client";

import { useEffect, useState } from "react";
import { parseYouTubeUrl } from "@/app/lib/youtube";
import { PresentationFields, type PresentationMode } from "./PresentationFields";

export function EditPresentationFields({
  currentCoverUrl,
  initialVideoUrl,
}: {
  currentCoverUrl?: string | null;
  initialVideoUrl?: string;
}) {
  const [mode, setMode] = useState<PresentationMode>("upload");
  const [cover, setCover] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState("");
  const [screenshots, setScreenshots] = useState<File[]>([]);
  const [screenshotPreviews, setScreenshotPreviews] = useState<string[]>([]);
  const [gif, setGif] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState(initialVideoUrl ?? "");
  const youtube = parseYouTubeUrl(videoUrl);

  useEffect(() => {
    if (!cover) {
      setCoverPreview("");
      return;
    }
    const url = URL.createObjectURL(cover);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [cover]);

  useEffect(() => {
    const urls = screenshots.map((file) => URL.createObjectURL(file));
    setScreenshotPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [screenshots]);

  return (
    <PresentationFields
      mode={mode}
      onModeChange={setMode}
      cover={cover}
      onCoverChange={setCover}
      coverPreview={coverPreview}
      currentCoverUrl={currentCoverUrl}
      screenshots={screenshots}
      onScreenshotsChange={setScreenshots}
      screenshotPreviews={screenshotPreviews}
      gif={gif}
      onGifChange={setGif}
      videoUrl={videoUrl}
      onVideoUrlChange={setVideoUrl}
      youtube={youtube}
      fileInputNames
    />
  );
}
