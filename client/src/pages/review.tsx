import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navbar from "@/components/navbar";
import QuizInterface from "@/components/quiz-interface";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface QuizResult {
  correct: number;
  total: number;
  score: number;
}

export default function Review() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizResults, setQuizResults] = useState<QuizResult | null>(null);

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

  const { data: reviewData, isLoading: wordsLoading, error } = useQuery({
    queryKey: ["/api/learning/review-words"],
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

  const reviewWords = reviewData?.map((item: any) => item.word) || [];

  const handleQuizComplete = (results: QuizResult) => {
    setQuizResults(results);
    setShowQuiz(false);
    toast({
      title: "Hoàn thành ôn tập!",
      description: `Bạn đã ôn tập ${results.correct}/${results.total} từ đúng và được ${results.score} điểm.`,
    });
  };

  const startQuiz = () => {
    setShowQuiz(true);
    setQuizResults(null);
  };

  const resetQuiz = () => {
    setShowQuiz(false);
    setQuizResults(null);
  };

  // Show quiz interface
  if (showQuiz && reviewWords.length > 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <Button
              variant="outline"
              onClick={resetQuiz}
              className="mb-4"
              data-testid="button-back-to-review"
            >
              <i className="fas fa-arrow-left mr-2"></i>
              Quay lại
            </Button>
          </div>
          <QuizInterface
            words={reviewWords}
            onComplete={handleQuizComplete}
            sessionType="review"
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-secondary/10 rounded-full mb-6">
            <i className="fas fa-redo text-4xl text-secondary"></i>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-secondary to-accent bg-clip-text text-transparent">
            Ôn tập từ vựng
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Tưới nước cho những từ đã học để chúng phát triển mạnh mẽ. Ôn tập thường xuyên giúp từ vựng bền vững trong trí nhớ.
          </p>
        </div>

        {wordsLoading ? (
          <div className="text-center">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-8">
                <i className="fas fa-spinner fa-spin text-4xl text-secondary mb-4"></i>
                <p className="text-lg">Đang chuẩn bị từ ôn tập...</p>
              </CardContent>
            </Card>
          </div>
        ) : !reviewWords || reviewWords.length === 0 ? (
          <div className="text-center">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-8">
                <i className="fas fa-tree text-6xl text-muted-foreground mb-6"></i>
                <h3 className="text-2xl font-semibold mb-4">Không có từ cần ôn tập</h3>
                <p className="text-muted-foreground mb-6">
                  Tuyệt vời! Bạn đã ôn tập hết các từ cần thiết hoặc chưa có từ nào để ôn tập.
                </p>
                <div className="space-y-3">
                  <Button asChild className="w-full" data-testid="button-go-to-learn">
                    <Link href="/learn">
                      <i className="fas fa-book-open mr-2"></i>
                      Học từ mới
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full" data-testid="button-go-to-home">
                    <Link href="/">
                      <i className="fas fa-home mr-2"></i>
                      Về trang chủ
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : quizResults ? (
          <div className="text-center">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-8">
                <div className="text-6xl mb-6">
                  {quizResults.correct === quizResults.total ? "🌳" : quizResults.correct >= quizResults.total * 0.8 ? "🌲" : "🌿"}
                </div>
                <h3 className="text-2xl font-semibold mb-4">Hoàn thành ôn tập!</h3>
                <div className="space-y-2 mb-6">
                  <p className="text-lg">
                    <span className="font-semibold text-secondary" data-testid="text-result-correct">
                      {quizResults.correct}
                    </span>
                    <span className="text-muted-foreground">/{quizResults.total} câu đúng</span>
                  </p>
                  <p className="text-lg">
                    <span className="font-semibold text-accent" data-testid="text-result-score">
                      +{quizResults.score}
                    </span>
                    <span className="text-muted-foreground"> điểm</span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Các cây trong vườn của bạn đã được tưới nước và phát triển mạnh hơn!
                  </p>
                </div>
                <div className="space-y-3">
                  <Button 
                    onClick={() => window.location.reload()} 
                    className="w-full"
                    data-testid="button-review-more"
                  >
                    <i className="fas fa-redo mr-2"></i>
                    Ôn tập thêm
                  </Button>
                  <Button asChild variant="outline" className="w-full" data-testid="button-go-to-home">
                    <Link href="/">
                      <i className="fas fa-home mr-2"></i>
                      Về trang chủ
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="text-center">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-8">
                <div className="text-6xl mb-6">🌲</div>
                <h3 className="text-2xl font-semibold mb-4">Sẵn sàng ôn tập?</h3>
                <p className="text-muted-foreground mb-6">
                  Bạn có <span className="font-semibold text-secondary" data-testid="text-available-words">
                    {reviewWords.length}
                  </span> từ cần ôn tập. Hãy tưới nước cho vườn từ vựng của bạn!
                </p>
                <div className="space-y-3">
                  <Button 
                    onClick={startQuiz} 
                    className="w-full text-lg py-6 bg-secondary hover:bg-secondary/90"
                    data-testid="button-start-review"
                  >
                    <i className="fas fa-redo mr-2"></i>
                    Bắt đầu ôn tập ({reviewWords.length} từ)
                  </Button>
                  <Button asChild variant="outline" className="w-full" data-testid="button-back-to-home">
                    <Link href="/">
                      <i className="fas fa-arrow-left mr-2"></i>
                      Quay lại trang chủ
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Review Tips */}
        {!showQuiz && !quizResults && reviewWords && reviewWords.length > 0 && (
          <div className="mt-12">
            <Card className="max-w-2xl mx-auto">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4 text-center">
                  <i className="fas fa-lightbulb text-accent mr-2"></i>
                  Lợi ích của việc ôn tập
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-start space-x-2">
                    <i className="fas fa-tree text-secondary mt-1"></i>
                    <span>Giúp từ vựng chuyển từ trí nhớ tạm thời sang dài hạn</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <i className="fas fa-chart-line text-primary mt-1"></i>
                    <span>Tăng độ chắc chắn và tốc độ nhớ lại</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <i className="fas fa-fire text-accent mt-1"></i>
                    <span>Duy trì streak học tập hàng ngày</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <i className="fas fa-trophy text-destructive mt-1"></i>
                    <span>Tích lũy điểm số và cải thiện xếp hạng</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
