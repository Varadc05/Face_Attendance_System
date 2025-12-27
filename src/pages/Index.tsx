import { useState } from 'react';
import { Camera, Users, BarChart3 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FaceScanner } from '@/components/FaceScanner';
import { StudentRegistration } from '@/components/StudentRegistration';
import { StudentList } from '@/components/StudentList';
import { TodayAttendance } from '@/components/TodayAttendance';
import { AttendanceStats } from '@/components/AttendanceStats';

const Index = () => {
  const [activeTab, setActiveTab] = useState('scan');

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/80 backdrop-blur-lg sticky top-0 z-50">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-display font-bold text-foreground">
                Face Attendance
              </h1>
              <p className="text-sm text-muted-foreground">Classroom Attendance System</p>
            </div>
            <StudentRegistration />
          </div>
        </div>
      </header>

      <main className="container py-6 space-y-6">
        <AttendanceStats />

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-3">
            <TabsTrigger value="scan" className="flex items-center gap-2">
              <Camera className="w-4 h-4" />
              <span className="hidden sm:inline">Scan</span>
            </TabsTrigger>
            <TabsTrigger value="students" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">Students</span>
            </TabsTrigger>
            <TabsTrigger value="attendance" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">Records</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="scan" className="space-y-6">
            <div className="max-w-lg mx-auto">
              <FaceScanner />
            </div>
          </TabsContent>

          <TabsContent value="students">
            <div className="max-w-2xl mx-auto">
              <StudentList />
            </div>
          </TabsContent>

          <TabsContent value="attendance">
            <div className="max-w-2xl mx-auto">
              <TodayAttendance />
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Index;
