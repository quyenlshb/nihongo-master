import { useEffect } from "react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navbar from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

type TimeFrame = "week" | "month" | "all";

export default function Leaderboard() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [timeframe, setTimeframe] = useState<TimeFrame>("week");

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

  const { data: leaderboard, isLoading: leaderboardLoading, error } = useQuery({
    queryKey: ["/api/leaderboard", { timeframe, limit: 50 }],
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

  if (error && isUnauthorizedError(error)) {
    return null; // Will redirect
  }

  const getInitials = (firstName?: string, lastName?: string) => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "U";
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return "🥇";
      case 2: return "🥈";
      case 3: return "🥉";
      default: return null;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return "text-yellow-600 dark:text-yellow-400";
      case 2: return "text-gray-600 dark:text-gray-400";
      case 3: return "text-orange-600 dark:text-orange-400";
      default: return "text-muted-foreground";
    }
  };

  const timeframeLabels = {
    week: "Tuần này",
    month: "Tháng này", 
    all: "Tất cả thời gian"
  };

  const currentUserRank = leaderboard?.find((entry: any) => entry.user.id === user?.id);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-accent/10 rounded-full mb-6">
            <i className="fas fa-trophy text-4xl text-accent"></i>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-accent to-destructive bg-clip-text text-transparent">
            Bảng xếp hạng
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Thi đua với cộng đồng học viên và thể hiện thành tích học tập của bạn!
          </p>
        </div>

        {/* Timeframe Selection */}
        <div className="flex justify-center mb-8">
          <div className="flex space-x-2">
            {(Object.keys(timeframeLabels) as TimeFrame[]).map((tf) => (
              <Button
                key={tf}
                variant={timeframe === tf ? "default" : "outline"}
                onClick={() => setTimeframe(tf)}
                className="px-6"
                data-testid={`button-timeframe-${tf}`}
              >
                {timeframeLabels[tf]}
              </Button>
            ))}
          </div>
        </div>

        {/* Current User Rank */}
        {currentUserRank && (
          <Card className="card-hover mb-8 bg-primary/5 border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${getRankColor(currentUserRank.rank)}`}>
                    #{currentUserRank.rank}
                  </div>
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={currentUserRank.user.profileImageUrl || ""} alt="Bạn" />
                    <AvatarFallback>{getInitials(currentUserRank.user.firstName, currentUserRank.user.lastName)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold flex items-center space-x-2">
                      <span data-testid="text-current-user-name">Bạn</span>
                      <Badge variant="secondary">Vị trí của bạn</Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {currentUserRank.user.firstName && currentUserRank.user.lastName 
                        ? `${currentUserRank.user.firstName} ${currentUserRank.user.lastName}`
                        : currentUserRank.user.email
                      }
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-xl" data-testid="text-current-user-score">
                    {currentUserRank.score} điểm
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {timeframeLabels[timeframe]}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Leaderboard */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center space-x-2">
                <i className="fas fa-ranking-star text-accent"></i>
                <span>Xếp hạng {timeframeLabels[timeframe]}</span>
              </span>
              <Badge variant="outline" data-testid="text-total-participants">
                {leaderboard?.length || 0} người tham gia
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {leaderboardLoading ? (
              <div className="text-center py-8">
                <i className="fas fa-spinner fa-spin text-4xl text-muted-foreground mb-4"></i>
                <p className="text-lg text-muted-foreground">Đang tải bảng xếp hạng...</p>
              </div>
            ) : !leaderboard || leaderboard.length === 0 ? (
              <div className="text-center py-8">
                <i className="fas fa-trophy text-6xl text-muted-foreground mb-6"></i>
                <h3 className="text-xl font-semibold mb-2">Chưa có dữ liệu xếp hạng</h3>
                <p className="text-muted-foreground">
                  Hãy bắt đầu học tập để xuất hiện trên bảng xếp hạng!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {leaderboard.map((entry: any, index: number) => {
                  const isCurrentUser = entry.user.id === user?.id;
                  const rankIcon = getRankIcon(entry.rank);
                  
                  return (
                    <div 
                      key={entry.user.id} 
                      className={`flex items-center justify-between p-4 rounded-lg transition-colors ${
                        isCurrentUser 
                          ? "bg-primary/5 border border-primary/20" 
                          : index < 3 
                          ? "bg-accent/5" 
                          : "bg-muted/30"
                      }`}
                      data-testid={`leaderboard-entry-${index}`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${getRankColor(entry.rank)}`}>
                          {rankIcon || `#${entry.rank}`}
                        </div>
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={entry.user.profileImageUrl || ""} alt={entry.user.firstName || "User"} />
                          <AvatarFallback>{getInitials(entry.user.firstName, entry.user.lastName)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-semibold flex items-center space-x-2">
                            <span data-testid={`text-user-name-${index}`}>
                              {isCurrentUser 
                                ? "Bạn" 
                                : entry.user.firstName && entry.user.lastName
                                ? `${entry.user.firstName} ${entry.user.lastName}`
                                : entry.user.email?.split('@')[0] || "Học viên"
                              }
                            </span>
                            {isCurrentUser && <Badge variant="secondary">Bạn</Badge>}
                            {entry.rank <= 3 && <Badge variant="outline" className="text-xs">Top {entry.rank}</Badge>}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {entry.user.email && !isCurrentUser ? entry.user.email : "Học viên tích cực"}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg" data-testid={`text-user-score-${index}`}>
                          {entry.score} điểm
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Xếp hạng #{entry.rank}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Competition Info */}
        <div className="mt-12">
          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <i className="fas fa-info-circle text-primary"></i>
                <span>Cách tính điểm</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-primary/5 rounded-lg">
                  <i className="fas fa-book-open text-primary text-2xl mb-2"></i>
                  <div className="font-semibold">Học từ mới</div>
                  <div className="text-sm text-muted-foreground">+5 điểm/từ đúng</div>
                </div>
                
                <div className="text-center p-4 bg-secondary/5 rounded-lg">
                  <i className="fas fa-redo text-secondary text-2xl mb-2"></i>
                  <div className="font-semibold">Ôn tập</div>
                  <div className="text-sm text-muted-foreground">+3 điểm/từ đúng</div>
                </div>
                
                <div className="text-center p-4 bg-accent/5 rounded-lg">
                  <i className="fas fa-exclamation-triangle text-accent text-2xl mb-2"></i>
                  <div className="font-semibold">Từ khó</div>
                  <div className="text-sm text-muted-foreground">+7 điểm/từ đúng</div>
                </div>
                
                <div className="text-center p-4 bg-destructive/5 rounded-lg">
                  <i className="fas fa-stopwatch text-destructive text-2xl mb-2"></i>
                  <div className="font-semibold">Ôn nhanh</div>
                  <div className="text-sm text-muted-foreground">+1-10 điểm (theo tốc độ)</div>
                </div>
              </div>
              
              <div className="mt-6 text-center text-sm text-muted-foreground">
                <p>
                  Điểm số được tính dựa trên độ chính xác và tốc độ trả lời. 
                  Học đều đặn mỗi ngày để duy trì vị trí cao trên bảng xếp hạng!
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
