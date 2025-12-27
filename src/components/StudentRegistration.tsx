import { useState } from 'react';
import { UserPlus, Loader2, Camera } from 'lucide-react';
import { useStudents } from '@/hooks/useStudents';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { FaceScanner } from './FaceScanner';
import { supabase } from '@/integrations/supabase/client';

export const StudentRegistration = () => {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'form' | 'capture'>('form');
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [faceDescriptor, setFaceDescriptor] = useState<number[] | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { addStudent } = useStudents();

  const handleCapture = (descriptor: Float32Array, photo: string) => {
    setFaceDescriptor(Array.from(descriptor));
    setPhotoUrl(photo);
  };

  const uploadPhoto = async (base64Photo: string): Promise<string | null> => {
    try {
      const base64Data = base64Photo.split(',')[1];
      const bytes = atob(base64Data);
      const arr = new Uint8Array(bytes.length);
      for (let i = 0; i < bytes.length; i++) {
        arr[i] = bytes.charCodeAt(i);
      }
      const blob = new Blob([arr], { type: 'image/jpeg' });
      
      const fileName = `${studentId}-${Date.now()}.jpg`;
      const { data, error } = await supabase.storage
        .from('student-photos')
        .upload(fileName, blob, { contentType: 'image/jpeg' });
      
      if (error) throw error;
      
      const { data: urlData } = supabase.storage
        .from('student-photos')
        .getPublicUrl(data.path);
      
      return urlData.publicUrl;
    } catch (err) {
      console.error('Error uploading photo:', err);
      return null;
    }
  };

  const handleSubmit = async () => {
    if (!name.trim() || !studentId.trim()) return;
    
    setIsSubmitting(true);
    
    try {
      let uploadedPhotoUrl: string | undefined;
      
      if (photoUrl) {
        const url = await uploadPhoto(photoUrl);
        if (url) uploadedPhotoUrl = url;
      }
      
      await addStudent.mutateAsync({
        name: name.trim(),
        student_id: studentId.trim(),
        face_descriptor: faceDescriptor || undefined,
        photo_url: uploadedPhotoUrl,
      });
      
      // Reset form
      setName('');
      setStudentId('');
      setFaceDescriptor(null);
      setPhotoUrl(null);
      setStep('form');
      setOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setName('');
    setStudentId('');
    setFaceDescriptor(null);
    setPhotoUrl(null);
    setStep('form');
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      setOpen(isOpen);
      if (!isOpen) resetForm();
    }}>
      <DialogTrigger asChild>
        <Button className="gradient-primary">
          <UserPlus className="w-4 h-4 mr-2" />
          Register Student
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            {step === 'form' ? 'Register New Student' : 'Capture Face'}
          </DialogTitle>
          <DialogDescription>
            {step === 'form' 
              ? 'Enter student details and capture their face for attendance.' 
              : 'Position the student\'s face in the frame and capture.'}
          </DialogDescription>
        </DialogHeader>
        
        {step === 'form' ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                placeholder="Enter student name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="studentId">Student ID</Label>
              <Input
                id="studentId"
                placeholder="Enter student ID"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
              />
            </div>
            
            {faceDescriptor && (
              <div className="flex items-center gap-2 p-3 bg-success/10 text-success rounded-lg">
                <Camera className="w-5 h-5" />
                <span>Face captured successfully</span>
              </div>
            )}
            
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setStep('capture')}
                disabled={!name.trim() || !studentId.trim()}
              >
                <Camera className="w-4 h-4 mr-2" />
                {faceDescriptor ? 'Recapture Face' : 'Capture Face'}
              </Button>
              
              <Button
                className="flex-1 gradient-primary"
                onClick={handleSubmit}
                disabled={!name.trim() || !studentId.trim() || isSubmitting}
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <UserPlus className="w-4 h-4 mr-2" />
                )}
                Register
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <FaceScanner 
              mode="register" 
              onCapture={(descriptor, photo) => {
                handleCapture(descriptor, photo);
                setStep('form');
              }} 
            />
            
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setStep('form')}
            >
              Back to Form
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
