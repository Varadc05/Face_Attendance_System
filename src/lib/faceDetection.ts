import * as faceapi from 'face-api.js';

let modelsLoaded = false;

export const loadFaceDetectionModels = async (): Promise<void> => {
  if (modelsLoaded) return;
  
  const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';
  
  await Promise.all([
    faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
    faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
  ]);
  
  modelsLoaded = true;
  console.log('Face detection models loaded');
};

export const detectFace = async (
  input: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement
): Promise<faceapi.WithFaceDescriptor<faceapi.WithFaceLandmarks<{ detection: faceapi.FaceDetection }>> | null> => {
  const detection = await faceapi
    .detectSingleFace(input)
    .withFaceLandmarks()
    .withFaceDescriptor();
  
  return detection || null;
};

export const getFaceDescriptor = async (
  input: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement
): Promise<Float32Array | null> => {
  const detection = await detectFace(input);
  return detection?.descriptor || null;
};

export const compareFaces = (
  descriptor1: Float32Array | number[],
  descriptor2: Float32Array | number[]
): number => {
  const d1 = descriptor1 instanceof Float32Array ? descriptor1 : new Float32Array(descriptor1);
  const d2 = descriptor2 instanceof Float32Array ? descriptor2 : new Float32Array(descriptor2);
  return faceapi.euclideanDistance(d1, d2);
};

export const isFaceMatch = (
  descriptor1: Float32Array | number[],
  descriptor2: Float32Array | number[],
  threshold: number = 0.6
): boolean => {
  const distance = compareFaces(descriptor1, descriptor2);
  return distance < threshold;
};

export const findBestMatch = (
  targetDescriptor: Float32Array,
  knownDescriptors: { id: string; descriptor: number[] }[],
  threshold: number = 0.6
): { id: string; distance: number } | null => {
  let bestMatch: { id: string; distance: number } | null = null;
  
  for (const known of knownDescriptors) {
    const distance = compareFaces(targetDescriptor, known.descriptor);
    
    if (distance < threshold && (!bestMatch || distance < bestMatch.distance)) {
      bestMatch = { id: known.id, distance };
    }
  }
  
  return bestMatch;
};
