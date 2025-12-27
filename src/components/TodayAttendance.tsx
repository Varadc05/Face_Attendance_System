import { format } from 'date-fns';
import { ClipboardList, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAttendance, AttendanceRecord } from '@/hooks/useAttendance';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface TodayAttendanceProps {
  date?: Date;
}

export const TodayAttendance = ({ date }: TodayAttendanceProps) => {
  const { attendance, isLoading } = useAttendance(date);
  const displayDate = date || new Date();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-display">
            <ClipboardList className="w-5 h-5" />
            Today's Attendance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-display">
          <ClipboardList className="w-5 h-5" />
          {format(displayDate, 'EEEE, MMMM d')} Attendance
          <Badge variant="secondary" className="ml-auto">
            {attendance.length} checked in
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {attendance.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <ClipboardList className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No attendance records yet</p>
            <p className="text-sm">Use the scanner to mark attendance</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
            {attendance.map((record) => (
              <AttendanceCard key={record.id} record={record} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const AttendanceCard = ({ record }: { record: AttendanceRecord }) => {
  const student = record.students;
  const initials = student?.name
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '??';

  const statusConfig = {
    present: { 
      icon: CheckCircle2, 
      className: 'text-success border-success bg-success/10',
      label: 'Present'
    },
    late: { 
      icon: Clock, 
      className: 'text-warning border-warning bg-warning/10',
      label: 'Late'
    },
    absent: { 
      icon: AlertCircle, 
      className: 'text-destructive border-destructive bg-destructive/10',
      label: 'Absent'
    },
  };

  const status = statusConfig[record.status];
  const StatusIcon = status.icon;

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
      <Avatar>
        <AvatarImage src={student?.photo_url || undefined} alt={student?.name} />
        <AvatarFallback className="bg-primary text-primary-foreground">
          {initials}
        </AvatarFallback>
      </Avatar>
      
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{student?.name || 'Unknown Student'}</p>
        <p className="text-sm text-muted-foreground flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {format(new Date(record.check_in_time), 'h:mm a')}
        </p>
      </div>
      
      <Badge variant="outline" className={cn("flex items-center gap-1", status.className)}>
        <StatusIcon className="w-3 h-3" />
        {status.label}
      </Badge>
    </div>
  );
};
