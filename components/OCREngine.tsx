'use client';

import { useState, useRef } from 'react';

// Simple OCR using Tesseract.js client-side
export function useOCREngine() {
  const [isReady, setIsReady] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const workerRef = useRef<any>(null);

  const initialize = async () => {
    if (isReady || isInitializing) return;
    
    setIsInitializing(true);
    setError(null);
    
    try {
      // Dynamically import Tesseract to avoid SSR issues
      const Tesseract = await import('tesseract.js');
      const worker = await Tesseract.createWorker('eng');
      workerRef.current = worker;
      setIsReady(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize OCR');
      console.error('OCR initialization failed:', err);
    } finally {
      setIsInitializing(false);
    }
  };

  const processImage = async (imageFile: File): Promise<string | null> => {
    if (!workerRef.current && !isReady) {
      await initialize();
    }
    
    if (!workerRef.current) return null;
    
    try {
      // Convert file to data URL
      const imageData = URL.createObjectURL(imageFile);
      const { data: { text } } = await workerRef.current.recognize(imageData);
      URL.revokeObjectURL(imageData);
      return text;
    } catch (err) {
      console.error('OCR processing failed:', err);
      return null;
    }
  };

  const terminate = async () => {
    if (workerRef.current) {
      await workerRef.current.terminate();
      workerRef.current = null;
      setIsReady(false);
    }
  };

  return { initialize, processImage, terminate, isReady, isInitializing, error };
}