import { Users, UserCheck, Clock, UserX } from 'lucide-react';
import { useAttendanceStats } from '@/hooks/useAttendance';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export const AttendanceStats = () => {
  const { stats, isLoading } = useAttendanceStats();

  const statCards = [
    {
      title: 'Total Students',
      value: stats?.totalStudents || 0,
      icon: Users,
      className: 'bg-primary/10 text-primary',
      iconClassName: 'text-primary',
    },
    {
      title: 'Present Today',
      value: stats?.presentToday || 0,
      icon: UserCheck,
      className: 'bg-success/10 text-success',
      iconClassName: 'text-success',
    },
    {
      title: 'Late Today',
      value: stats?.lateToday || 0,
      icon: Clock,
      className: 'bg-warning/10 text-warning',
      iconClassName: 'text-warning',
    },
    {
      title: 'Absent Today',
      value: stats?.absentToday || 0,
      icon: UserX,
      className: 'bg-destructive/10 text-destructive',
      iconClassName: 'text-destructive',
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="pt-6">
              <Skeleton className="h-10 w-10 rounded-lg mb-3" />
              <Skeleton className="h-8 w-16 mb-1" />
              <Skeleton className="h-4 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((stat) => (
        <Card key={stat.title} className="relative overflow-hidden">
          <CardContent className="pt-6">
            <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center mb-3", stat.className)}>
              <stat.icon className={cn("w-5 h-5", stat.iconClassName)} />
            </div>
            <p className="text-3xl font-display font-bold">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.title}</p>
          </CardContent>
          <div className={cn(
            "absolute -right-6 -bottom-6 w-24 h-24 rounded-full opacity-10",
            stat.className.replace('/10', '/50')
          )} />
        </Card>
      ))}
    </div>
  );
};
