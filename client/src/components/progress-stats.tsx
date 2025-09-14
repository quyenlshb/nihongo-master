import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";

export default function ProgressStats() {
  const { data: userStats, isLoading } = useQuery({
    queryKey: ["/api/user/stats"],
    retry: false,
  });

  if (isLoading) {
    return (
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-8 text-center">Thống kê tiến độ</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-muted rounded-full mx-auto mb-4"></div>
                <div className="h-8 bg-muted rounded mb-2"></div>
                <div className="h-4 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    );
  }

  const stats = [
    {
      icon: "fas fa-seedling",
      color: "text-primary",
      bgColor: "text-primary",
      value: userStats?.totalWords || 0,
      label: "Từ đã học",
      testId: "text-total-words-stat"
    },
    {
      icon: "fas fa-tree", 
      color: "text-secondary",
      bgColor: "text-secondary",
      value: userStats?.learnedWords || 0,
      label: "Từ thành thạo",
      testId: "text-learned-words-stat"
    },
    {
      icon: "fas fa-fire",
      color: "text-accent",
      bgColor: "text-accent", 
      value: userStats?.currentStreak || 0,
      label: "Ngày liên tục",
      testId: "text-streak-stat"
    },
    {
      icon: "fas fa-trophy",
      color: "text-destructive",
      bgColor: "text-destructive",
      value: userStats?.totalScore || 0,
      label: "Tổng điểm",
      testId: "text-total-score-stat"
    }
  ];

  return (
    <section className="mb-12">
      <h2 className="text-3xl font-bold mb-8 text-center">Thống kê tiến độ</h2>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="card-hover">
            <CardContent className="p-6 text-center">
              <i className={`${stat.icon} text-4xl ${stat.color} mb-4`}></i>
              <div className="text-3xl font-bold mb-2" data-testid={stat.testId}>
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
