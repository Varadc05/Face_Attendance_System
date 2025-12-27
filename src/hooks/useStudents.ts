import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface Student {
  id: string;
  name: string;
  student_id: string;
  face_descriptor: number[] | null;
  photo_url: string | null;
  created_at: string;
  updated_at: string;
}

export const useStudents = () => {
  const queryClient = useQueryClient();

  const { data: students = [], isLoading, error } = useQuery({
    queryKey: ['students'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('name');
      
      if (error) throw error;
      return data as Student[];
    },
  });

  const addStudent = useMutation({
    mutationFn: async (student: { 
      name: string; 
      student_id: string; 
      face_descriptor?: number[];
      photo_url?: string;
    }) => {
      const { data, error } = await supabase
        .from('students')
        .insert({
          name: student.name,
          student_id: student.student_id,
          face_descriptor: student.face_descriptor || null,
          photo_url: student.photo_url || null,
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Student registered successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to register student');
    },
  });

  const updateStudent = useMutation({
    mutationFn: async ({ 
      id, 
      updates 
    }: { 
      id: string; 
      updates: Partial<Pick<Student, 'name' | 'student_id' | 'face_descriptor' | 'photo_url'>> 
    }) => {
      const { data, error } = await supabase
        .from('students')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Student updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update student');
    },
  });

  const deleteStudent = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Student deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete student');
    },
  });

  return {
    students,
    isLoading,
    error,
    addStudent,
    updateStudent,
    deleteStudent,
  };
};
