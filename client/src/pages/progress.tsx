import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navbar from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default function ProgressPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Chưa đăng nhập",
        description: "Đang chuyển hướng đến trang đăng nhập...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: userStats, isLoading: statsLoading, error: statsError } = useQuery({
    queryKey: ["/api/user/stats"],
    retry: false,
  });

  const { data: sessions, isLoading: sessionsLoading, error: sessionsError } = useQuery({
    queryKey: ["/api/user/sessions"],
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <i className="fas fa-seedling text-6xl text-primary animate-pulse mb-4"></i>
          <p className="text-lg text-muted-foreground">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect
  }

  if ((statsError && isUnauthorizedError(statsError)) || (sessionsError && isUnauthorizedError(sessionsError))) {
    return null; // Will redirect
  }

  const recentSessions = sessions?.slice(0, 10) || [];
  const stats = userStats || { totalWords: 0, learnedWords: 0, currentStreak: 0, totalScore: 0 };

  const getSessionIcon = (type: string) => {
    switch (type) {
      case "learn": return "fas fa-book-open text-primary";
      case "review": return "fas fa-redo text-secondary";
      case "difficult": return "fas fa-exclamation-triangle text-accent";
      case "speed_review": return "fas fa-stopwatch text-destructive";
      default: return "fas fa-book text-muted-foreground";
    }
  };

  const getSessionTypeName = (type: string) => {
    switch (type) {
      case "learn": return "Học mới";
      case "review": return "Ôn tập";
      case "difficult": return "Từ khó";
      case "speed_review": return "Ôn nhanh";
      default: return "Học tập";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const learningProgress = stats.totalWords > 0 ? (stats.learnedWords / stats.totalWords) * 100 : 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-full mb-6">
            <i className="fas fa-chart-line text-4xl text-primary"></i>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Tiến độ học tập
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Theo dõi hành trình học tập của bạn. Mỗi bước tiến đều là thành tựu đáng tự hào!
          </p>
        </div>

        {/* Overall Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card className="card-hover">
            <CardContent className="p-6 text-center">
              <i className="fas fa-seedling text-4xl text-primary mb-4"></i>
              <div className="text-3xl font-bold mb-2" data-testid="text-total-words">
                {statsLoading ? "..." : stats.totalWords}
              </div>
              <div className="text-sm text-muted-foreground">Từ đã học</div>
            </CardContent>
          </Card>
          
          <Card className="card-hover">
            <CardContent className="p-6 text-center">
              <i className="fas fa-tree text-4xl text-secondary mb-4"></i>
              <div className="text-3xl font-bold mb-2" data-testid="text-learned-words">
                {statsLoading ? "..." : stats.learnedWords}
              </div>
              <div className="text-sm text-muted-foreground">Từ thành thạo</div>
            </CardContent>
          </Card>
          
          <Card className="card-hover">
            <CardContent className="p-6 text-center">
              <i className="fas fa-fire text-4xl text-accent fire-animation mb-4"></i>
              <div className="text-3xl font-bold mb-2" data-testid="text-current-streak">
                {statsLoading ? "..." : stats.currentStreak}
              </div>
              <div className="text-sm text-muted-foreground">Ngày liên tục</div>
            </CardContent>
          </Card>
          
          <Card className="card-hover">
            <CardContent className="p-6 text-center">
              <i className="fas fa-trophy text-4xl text-destructive mb-4"></i>
              <div className="text-3xl font-bold mb-2" data-testid="text-total-score">
                {statsLoading ? "..." : stats.totalScore}
              </div>
              <div className="text-sm text-muted-foreground">Tổng điểm</div>
            </CardContent>
          </Card>
        </div>

        {/* Learning Progress */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <i className="fas fa-chart-pie text-primary"></i>
                <span>Tiến độ tổng quan</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Tỷ lệ thành thạo</span>
                    <span className="text-sm text-muted-foreground" data-testid="text-mastery-percentage">
                      {learningProgress.toFixed(1)}%
                    </span>
                  </div>
                  <Progress value={learningProgress} className="h-3" />
                  <p className="text-xs text-muted-foreground mt-1">
                    {stats.learnedWords} / {stats.totalWords} từ đã thành thạo
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="text-center p-4 bg-primary/5 rounded-lg">
                    <div className="text-2xl font-bold text-primary" data-testid="text-learning-rate">
                      {stats.totalWords > 0 ? Math.round((stats.learnedWords / stats.totalWords) * 100) : 0}%
                    </div>
                    <div className="text-xs text-muted-foreground">Tỷ lệ học</div>
                  </div>
                  <div className="text-center p-4 bg-secondary/5 rounded-lg">
                    <div className="text-2xl font-bold text-secondary" data-testid="text-remaining-words">
                      {Math.max(0, stats.totalWords - stats.learnedWords)}
                    </div>
                    <div className="text-xs text-muted-foreground">Từ còn lại</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <i className="fas fa-calendar-alt text-secondary"></i>
                <span>Hoạt động gần đây</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {sessionsLoading ? (
                <div className="text-center py-8">
                  <i className="fas fa-spinner fa-spin text-2xl text-muted-foreground mb-2"></i>
                  <p className="text-sm text-muted-foreground">Đang tải hoạt động...</p>
                </div>
              ) : recentSessions.length === 0 ? (
                <div className="text-center py-8">
                  <i className="fas fa-clock text-4xl text-muted-foreground mb-4"></i>
                  <p className="text-muted-foreground">Chưa có hoạt động học tập nào</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {recentSessions.map((session: any, index: number) => (
                    <div key={session.id || index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <i className={getSessionIcon(session.sessionType)}></i>
                        <div>
                          <div className="font-medium text-sm" data-testid={`text-session-type-${index}`}>
                            {getSessionTypeName(session.sessionType)}
                          </div>
                          <div className="text-xs text-muted-foreground" data-testid={`text-session-date-${index}`}>
                            {formatDate(session.createdAt)}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold" data-testid={`text-session-score-${index}`}>
                          +{session.scoreEarned}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {session.correctAnswers}/{session.totalAnswers}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Achievements */}
        <Card className="card-hover mb-12">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <i className="fas fa-medal text-accent"></i>
              <span>Thành tựu</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* First Word Achievement */}
              <div className="flex items-center space-x-3 p-4 bg-primary/5 rounded-lg">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <i className="fas fa-seedling text-primary text-xl"></i>
                </div>
                <div>
                  <div className="font-semibold">Người mới bắt đầu</div>
                  <div className="text-sm text-muted-foreground">Học từ đầu tiên</div>
                  <Badge variant="secondary" className="mt-1">
                    {stats.totalWords > 0 ? "Đã đạt" : "Chưa đạt"}
                  </Badge>
                </div>
              </div>

              {/* Streak Achievement */}
              <div className="flex items-center space-x-3 p-4 bg-accent/5 rounded-lg">
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
                  <i className="fas fa-fire text-accent text-xl"></i>
                </div>
                <div>
                  <div className="font-semibold">Người kiên trì</div>
                  <div className="text-sm text-muted-foreground">Học 7 ngày liên tục</div>
                  <Badge variant="secondary" className="mt-1">
                    {stats.currentStreak >= 7 ? "Đã đạt" : `${stats.currentStreak}/7`}
                  </Badge>
                </div>
              </div>

              {/* Mastery Achievement */}
              <div className="flex items-center space-x-3 p-4 bg-secondary/5 rounded-lg">
                <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center">
                  <i className="fas fa-tree text-secondary text-xl"></i>
                </div>
                <div>
                  <div className="font-semibold">Chuyên gia</div>
                  <div className="text-sm text-muted-foreground">Thành thạo 50 từ</div>
                  <Badge variant="secondary" className="mt-1">
                    {stats.learnedWords >= 50 ? "Đã đạt" : `${stats.learnedWords}/50`}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Study Tips */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <i className="fas fa-lightbulb text-accent"></i>
              <span>Gợi ý cải thiện</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {stats.currentStreak < 7 && (
                <div className="flex items-start space-x-3 p-4 bg-accent/5 rounded-lg">
                  <i className="fas fa-calendar-check text-accent mt-1"></i>
                  <div>
                    <div className="font-semibold">Học đều đặn</div>
                    <div className="text-sm text-muted-foreground">
                      Hãy cố gắng học ít nhất 10 phút mỗi ngày để duy trì streak.
                    </div>
                  </div>
                </div>
              )}
              
              {learningProgress < 50 && (
                <div className="flex items-start space-x-3 p-4 bg-primary/5 rounded-lg">
                  <i className="fas fa-target text-primary mt-1"></i>
                  <div>
                    <div className="font-semibold">Tăng tỷ lệ thành thạo</div>
                    <div className="text-sm text-muted-foreground">
                      Ôn tập thường xuyên để tăng tỷ lệ từ thành thạo lên trên 50%.
                    </div>
                  </div>
                </div>
              )}
              
              {stats.totalWords < 100 && (
                <div className="flex items-start space-x-3 p-4 bg-secondary/5 rounded-lg">
                  <i className="fas fa-plus text-secondary mt-1"></i>
                  <div>
                    <div className="font-semibold">Mở rộng từ vựng</div>
                    <div className="text-sm text-muted-foreground">
                      Hãy đăng ký thêm các bộ từ vựng để có nhiều từ để học.
                    </div>
                  </div>
                </div>
              )}
              
              <div className="flex items-start space-x-3 p-4 bg-destructive/5 rounded-lg">
                <i className="fas fa-stopwatch text-destructive mt-1"></i>
                <div>
                  <div className="font-semibold">Thử thách bản thân</div>
                  <div className="text-sm text-muted-foreground">
                    Tham gia ôn tập tốc độ để cải thiện phản xạ và tích điểm cao.
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
