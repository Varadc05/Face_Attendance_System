import { useState, useEffect, useRef, useCallback } from 'react';
import { loadFaceDetectionModels, detectFace, getFaceDescriptor } from '@/lib/faceDetection';

export const useFaceDetection = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectionIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    const initModels = async () => {
      try {
        await loadFaceDetectionModels();
        setIsReady(true);
      } catch (err) {
        setError('Failed to load face detection models');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    initModels();

    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = useCallback(async (videoElement: HTMLVideoElement) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 },
      });
      
      videoElement.srcObject = stream;
      videoRef.current = videoElement;
      streamRef.current = stream;
      
      await new Promise<void>((resolve) => {
        videoElement.onloadedmetadata = () => {
          videoElement.play();
          resolve();
        };
      });

      // Start continuous face detection
      detectionIntervalRef.current = window.setInterval(async () => {
        if (videoRef.current) {
          const detection = await detectFace(videoRef.current);
          setFaceDetected(!!detection);
        }
      }, 500);
    } catch (err) {
      setError('Failed to access camera. Please allow camera permissions.');
      console.error(err);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
      videoRef.current = null;
    }
    
    setFaceDetected(false);
  }, []);

  const captureDescriptor = useCallback(async (): Promise<Float32Array | null> => {
    if (!videoRef.current) return null;
    return getFaceDescriptor(videoRef.current);
  }, []);

  const capturePhoto = useCallback((): string | null => {
    if (!videoRef.current) return null;
    
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    
    ctx.drawImage(videoRef.current, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.8);
  }, []);

  return {
    isLoading,
    isReady,
    error,
    faceDetected,
    startCamera,
    stopCamera,
    captureDescriptor,
    capturePhoto,
    videoRef,
  };
};
