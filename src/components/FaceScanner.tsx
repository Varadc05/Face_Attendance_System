import { useEffect, useRef, useState } from 'react';
import { Camera, AlertCircle, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFaceDetection } from '@/hooks/useFaceDetection';
import { useStudents } from '@/hooks/useStudents';
import { useAttendance } from '@/hooks/useAttendance';
import { findBestMatch } from '@/lib/faceDetection';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface FaceScannerProps {
  onFaceDetected?: (studentId: string, studentName: string) => void;
  mode?: 'attendance' | 'register';
  onCapture?: (descriptor: Float32Array, photoUrl: string) => void;
}

export const FaceScanner = ({ onFaceDetected, mode = 'attendance', onCapture }: FaceScannerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { 
    isLoading, 
    isReady, 
    error, 
    faceDetected, 
    startCamera, 
    stopCamera,
    captureDescriptor,
    capturePhoto,
  } = useFaceDetection();
  
  const { students } = useStudents();
  const { markAttendance } = useAttendance();
  
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<{
    success: boolean;
    message: string;
    studentName?: string;
  } | null>(null);
  const [lastMatchedId, setLastMatchedId] = useState<string | null>(null);

  useEffect(() => {
    if (isReady && videoRef.current) {
      startCamera(videoRef.current);
    }
    
    return () => stopCamera();
  }, [isReady, startCamera, stopCamera]);

  const handleScan = async () => {
    if (!faceDetected) return;
    
    setIsScanning(true);
    setScanResult(null);
    
    try {
      const descriptor = await captureDescriptor();
      
      if (!descriptor) {
        setScanResult({ success: false, message: 'No face detected. Please try again.' });
        return;
      }

      if (mode === 'register' && onCapture) {
        const photoUrl = capturePhoto();
        if (photoUrl) {
          onCapture(descriptor, photoUrl);
          setScanResult({ success: true, message: 'Face captured successfully!' });
        }
        return;
      }

      // Find matching student
      const knownDescriptors = students
        .filter(s => s.face_descriptor)
        .map(s => ({
          id: s.id,
          descriptor: s.face_descriptor as number[],
        }));

      if (knownDescriptors.length === 0) {
        setScanResult({ 
          success: false, 
          message: 'No registered students with face data. Please register students first.' 
        });
        return;
      }

      const match = findBestMatch(descriptor, knownDescriptors);

      if (match && match.id !== lastMatchedId) {
        const student = students.find(s => s.id === match.id);
        if (student) {
          await markAttendance.mutateAsync({ studentId: student.id });
          setLastMatchedId(match.id);
          setScanResult({ 
            success: true, 
            message: 'Attendance marked!', 
            studentName: student.name 
          });
          onFaceDetected?.(student.id, student.name);
          
          // Reset after 3 seconds
          setTimeout(() => {
            setLastMatchedId(null);
            setScanResult(null);
          }, 3000);
        }
      } else if (!match) {
        setScanResult({ success: false, message: 'Face not recognized. Please register first.' });
      }
    } catch (err) {
      console.error(err);
      setScanResult({ success: false, message: 'Error during face scan.' });
    } finally {
      setIsScanning(false);
    }
  };

  if (error) {
    return (
      <Card className="w-full max-w-lg mx-auto">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-4 text-destructive">
            <AlertCircle className="w-12 h-12" />
            <p className="text-center">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-lg mx-auto overflow-hidden">
      <CardContent className="p-0">
        <div className="relative aspect-[4/3] bg-muted">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <Loader2 className="w-10 h-10 animate-spin mx-auto mb-2 text-primary" />
                <p className="text-muted-foreground">Loading face detection...</p>
              </div>
            </div>
          )}
          
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={cn(
              "w-full h-full object-cover",
              isLoading && "opacity-0"
            )}
          />
          
          {/* Scan overlay */}
          {isReady && (
            <div className="absolute inset-0 pointer-events-none">
              {/* Face detection indicator */}
              <div className={cn(
                "absolute inset-8 border-4 rounded-3xl transition-colors duration-300",
                faceDetected 
                  ? "border-success shadow-[0_0_20px_hsl(var(--success)/0.5)]" 
                  : "border-muted-foreground/30"
              )}>
                {isScanning && (
                  <div className="absolute inset-0 overflow-hidden rounded-3xl">
                    <div className="absolute inset-x-0 h-1 bg-primary animate-scan-line" />
                  </div>
                )}
              </div>
              
              {/* Face detection status */}
              <div className="absolute bottom-4 left-4 right-4">
                <div className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium backdrop-blur-md",
                  faceDetected 
                    ? "bg-success/20 text-success" 
                    : "bg-muted/80 text-muted-foreground"
                )}>
                  {faceDetected ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Face Detected
                    </>
                  ) : (
                    <>
                      <Camera className="w-4 h-4" />
                      Position your face in the frame
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {/* Result overlay */}
          {scanResult && (
            <div className={cn(
              "absolute inset-0 flex items-center justify-center backdrop-blur-sm",
              scanResult.success ? "bg-success/20" : "bg-destructive/20"
            )}>
              <div className={cn(
                "text-center p-6 rounded-2xl",
                scanResult.success ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground"
              )}>
                {scanResult.success ? (
                  <CheckCircle2 className="w-16 h-16 mx-auto mb-2" />
                ) : (
                  <XCircle className="w-16 h-16 mx-auto mb-2" />
                )}
                {scanResult.studentName && (
                  <p className="text-2xl font-display font-bold mb-1">
                    {scanResult.studentName}
                  </p>
                )}
                <p className="text-lg">{scanResult.message}</p>
              </div>
            </div>
          )}
        </div>
        
        <div className="p-4">
          <Button 
            onClick={handleScan}
            disabled={!faceDetected || isScanning}
            className="w-full gradient-primary"
            size="lg"
          >
            {isScanning ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                Scanning...
              </>
            ) : mode === 'register' ? (
              <>
                <Camera className="w-5 h-5 mr-2" />
                Capture Face
              </>
            ) : (
              <>
                <Camera className="w-5 h-5 mr-2" />
                Mark Attendance
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
