import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navbar from "@/components/navbar";
import TreeGarden from "@/components/tree-garden";
import ProgressStats from "@/components/progress-stats";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export default function Home() {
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

  const { data: userStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/user/stats"],
    retry: false,
  });

  const { data: newWords } = useQuery({
    queryKey: ["/api/learning/new-words"],
    retry: false,
  });

  const { data: reviewWords } = useQuery({
    queryKey: ["/api/learning/review-words"],
    retry: false,
  });

  const { data: difficultWords } = useQuery({
    queryKey: ["/api/learning/difficult-words"],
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

  const todayProgress = {
    newWords: Math.min(5, newWords?.length || 0),
    targetNewWords: 10,
    reviewWords: Math.min(12, reviewWords?.length || 0),
    targetReviewWords: 15,
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <section className="mb-12">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Chào mừng đến với JapanGarden
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Trồng vườn từ vựng tiếng Nhật của bạn! Mỗi từ là một hạt giống, kiên trì học tập để thấy chúng nở hoa.
            </p>
          </div>
        </section>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Tree Garden Visualization */}
          <div className="lg:col-span-2">
            <TreeGarden />
          </div>
          
          {/* Quick Stats */}
          <div className="space-y-6">
            {/* Learning Streak */}
            <Card className="card-hover">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Chuỗi học tập</h3>
                  <i className="fas fa-fire text-2xl text-accent fire-animation"></i>
                </div>
                <div className="text-3xl font-bold text-accent mb-2" data-testid="text-current-streak">
                  {userStats?.currentStreak || 0} ngày
                </div>
                <p className="text-sm text-muted-foreground">
                  Kỷ lục cá nhân: {userStats?.currentStreak || 0} ngày
                </p>
              </CardContent>
            </Card>
            
            {/* Today's Progress */}
            <Card className="card-hover">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Tiến độ hôm nay</h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Từ mới</span>
                      <span data-testid="text-new-words-progress">
                        {todayProgress.newWords}/{todayProgress.targetNewWords}
                      </span>
                    </div>
                    <Progress 
                      value={(todayProgress.newWords / todayProgress.targetNewWords) * 100} 
                      className="h-2"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Ôn tập</span>
                      <span data-testid="text-review-words-progress">
                        {todayProgress.reviewWords}/{todayProgress.targetReviewWords}
                      </span>
                    </div>
                    <Progress 
                      value={(todayProgress.reviewWords / todayProgress.targetReviewWords) * 100} 
                      className="h-2"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Quick Actions */}
            <Card className="card-hover">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Hành động nhanh</h3>
                <div className="space-y-3">
                  <Button 
                    asChild 
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    data-testid="button-continue-learning"
                  >
                    <Link href="/learn">
                      <i className="fas fa-play mr-2"></i>
                      Tiếp tục học
                    </Link>
                  </Button>
                  <Button 
                    asChild
                    variant="secondary" 
                    className="w-full"
                    data-testid="button-review"
                  >
                    <Link href="/review">
                      <i className="fas fa-redo mr-2"></i>
                      Ôn tập
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Learning Modes */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold mb-8 text-center">Chế độ học tập</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Learn Mode */}
            <Link href="/learn">
              <Card className="card-hover cursor-pointer" data-testid="card-learn-mode">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-book-open text-2xl text-primary"></i>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Học mới</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Khám phá từ vựng mới và gieo hạt giống trong vườn của bạn
                  </p>
                  <div className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full inline-block">
                    {newWords?.length || 0} từ chờ
                  </div>
                </CardContent>
              </Card>
            </Link>
            
            {/* Review Mode */}
            <Link href="/review">
              <Card className="card-hover cursor-pointer" data-testid="card-review-mode">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-redo text-2xl text-secondary"></i>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Ôn tập</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Tưới nước cho các từ đã học để chúng phát triển mạnh
                  </p>
                  <div className="text-xs bg-secondary/10 text-secondary px-3 py-1 rounded-full inline-block">
                    {reviewWords?.length || 0} từ cần ôn
                  </div>
                </CardContent>
              </Card>
            </Link>
            
            {/* Difficult Words */}
            <Link href="/difficult">
              <Card className="card-hover cursor-pointer" data-testid="card-difficult-mode">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-exclamation-triangle text-2xl text-accent"></i>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Từ khó</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Chăm sóc đặc biệt cho những từ hay quên
                  </p>
                  <div className="text-xs bg-accent/10 text-accent px-3 py-1 rounded-full inline-block">
                    {difficultWords?.length || 0} từ khó
                  </div>
                </CardContent>
              </Card>
            </Link>
            
            {/* Speed Review */}
            <Link href="/speed-review">
              <Card className="card-hover cursor-pointer" data-testid="card-speed-review-mode">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-stopwatch text-2xl text-destructive"></i>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Ôn nhanh</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Thử thách tốc độ với bài quiz có thời gian
                  </p>
                  <div className="text-xs bg-destructive/10 text-destructive px-3 py-1 rounded-full inline-block">
                    Sẵn sàng
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </section>

        {/* Progress Stats */}
        <ProgressStats />
      </main>
    </div>
  );
}
