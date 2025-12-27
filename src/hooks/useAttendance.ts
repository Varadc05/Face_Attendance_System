import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';

export interface AttendanceRecord {
  id: string;
  student_id: string;
  check_in_time: string;
  date: string;
  status: 'present' | 'late' | 'absent';
  created_at: string;
  students?: {
    id: string;
    name: string;
    student_id: string;
    photo_url: string | null;
  };
}

export const useAttendance = (date?: Date) => {
  const queryClient = useQueryClient();
  const targetDate = date || new Date();
  const dateString = format(targetDate, 'yyyy-MM-dd');

  const { data: attendance = [], isLoading, error } = useQuery({
    queryKey: ['attendance', dateString],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('attendance_records')
        .select(`
          *,
          students (
            id,
            name,
            student_id,
            photo_url
          )
        `)
        .eq('date', dateString)
        .order('check_in_time', { ascending: false });
      
      if (error) throw error;
      return data as AttendanceRecord[];
    },
  });

  const markAttendance = useMutation({
    mutationFn: async ({ 
      studentId, 
      status = 'present' 
    }: { 
      studentId: string; 
      status?: 'present' | 'late' | 'absent' 
    }) => {
      const { data, error } = await supabase
        .from('attendance_records')
        .upsert({
          student_id: studentId,
          date: dateString,
          status,
          check_in_time: new Date().toISOString(),
        }, {
          onConflict: 'student_id,date',
        })
        .select(`
          *,
          students (
            id,
            name,
            student_id,
            photo_url
          )
        `)
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      queryClient.invalidateQueries({ queryKey: ['attendance-stats'] });
      toast.success(`Attendance marked for ${(data as AttendanceRecord).students?.name || 'student'}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to mark attendance');
    },
  });

  return {
    attendance,
    isLoading,
    error,
    markAttendance,
  };
};

export const useAttendanceStats = () => {
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['attendance-stats'],
    queryFn: async () => {
      const today = format(new Date(), 'yyyy-MM-dd');
      
      // Get total students
      const { count: totalStudents } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true });
      
      // Get today's attendance
      const { data: todayAttendance } = await supabase
        .from('attendance_records')
        .select('status')
        .eq('date', today);
      
      const presentToday = todayAttendance?.filter(r => r.status === 'present').length || 0;
      const lateToday = todayAttendance?.filter(r => r.status === 'late').length || 0;
      
      // Get weekly stats (last 7 days)
      const weekAgo = format(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd');
      const { data: weeklyData } = await supabase
        .from('attendance_records')
        .select('date, status')
        .gte('date', weekAgo)
        .lte('date', today);
      
      const weeklyByDate = weeklyData?.reduce((acc, record) => {
        if (!acc[record.date]) {
          acc[record.date] = { present: 0, late: 0, absent: 0 };
        }
        acc[record.date][record.status]++;
        return acc;
      }, {} as Record<string, Record<string, number>>) || {};

      return {
        totalStudents: totalStudents || 0,
        presentToday,
        lateToday,
        absentToday: (totalStudents || 0) - presentToday - lateToday,
        weeklyData: weeklyByDate,
      };
    },
  });

  return { stats, isLoading, error };
};
