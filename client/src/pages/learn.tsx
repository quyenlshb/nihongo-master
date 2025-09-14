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

export default function Learn() {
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

  const { data: newWords, isLoading: wordsLoading, error } = useQuery({
    queryKey: ["/api/learning/new-words"],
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

  const handleQuizComplete = (results: QuizResult) => {
    setQuizResults(results);
    setShowQuiz(false);
    toast({
      title: "Hoàn thành bài học!",
      description: `Bạn đã trả lời đúng ${results.correct}/${results.total} câu và được ${results.score} điểm.`,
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
  if (showQuiz && newWords && newWords.length > 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <Button
              variant="outline"
              onClick={resetQuiz}
              className="mb-4"
              data-testid="button-back-to-learn"
            >
              <i className="fas fa-arrow-left mr-2"></i>
              Quay lại
            </Button>
          </div>
          <QuizInterface
            words={newWords}
            onComplete={handleQuizComplete}
            sessionType="learn"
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
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-full mb-6">
            <i className="fas fa-book-open text-4xl text-primary"></i>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Học từ mới
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Khám phá từ vựng mới và gieo hạt giống trong vườn từ vựng của bạn. Mỗi từ học được sẽ trở thành một cây nhỏ!
          </p>
        </div>

        {wordsLoading ? (
          <div className="text-center">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-8">
                <i className="fas fa-spinner fa-spin text-4xl text-primary mb-4"></i>
                <p className="text-lg">Đang chuẩn bị từ mới...</p>
              </CardContent>
            </Card>
          </div>
        ) : !newWords || newWords.length === 0 ? (
          <div className="text-center">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-8">
                <i className="fas fa-seedling text-6xl text-muted-foreground mb-6"></i>
                <h3 className="text-2xl font-semibold mb-4">Không có từ mới</h3>
                <p className="text-muted-foreground mb-6">
                  Bạn đã học hết từ mới cho hôm nay hoặc chưa đăng ký học bộ từ vựng nào.
                </p>
                <div className="space-y-3">
                  <Button asChild className="w-full" data-testid="button-go-to-vocabulary">
                    <Link href="/vocabulary">
                      <i className="fas fa-book mr-2"></i>
                      Quản lý từ vựng
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full" data-testid="button-go-to-review">
                    <Link href="/review">
                      <i className="fas fa-redo mr-2"></i>
                      Ôn tập từ cũ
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
                  {quizResults.correct === quizResults.total ? "🌸" : quizResults.correct >= quizResults.total * 0.8 ? "🌱" : "🌿"}
                </div>
                <h3 className="text-2xl font-semibold mb-4">Hoàn thành bài học!</h3>
                <div className="space-y-2 mb-6">
                  <p className="text-lg">
                    <span className="font-semibold text-primary" data-testid="text-result-correct">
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
                    {quizResults.correct} hạt giống mới đã được gieo trong vườn của bạn!
                  </p>
                </div>
                <div className="space-y-3">
                  <Button 
                    onClick={() => window.location.reload()} 
                    className="w-full"
                    data-testid="button-learn-more"
                  >
                    <i className="fas fa-plus mr-2"></i>
                    Học thêm từ mới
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
                <div className="text-6xl mb-6">🌱</div>
                <h3 className="text-2xl font-semibold mb-4">Sẵn sàng học từ mới?</h3>
                <p className="text-muted-foreground mb-6">
                  Bạn có <span className="font-semibold text-primary" data-testid="text-available-words">
                    {newWords.length}
                  </span> từ mới để học. Hãy bắt đầu gieo hạt giống trong vườn từ vựng!
                </p>
                <div className="space-y-3">
                  <Button 
                    onClick={startQuiz} 
                    className="w-full text-lg py-6"
                    data-testid="button-start-learning"
                  >
                    <i className="fas fa-play mr-2"></i>
                    Bắt đầu học ({newWords.length} từ)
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

        {/* Learning Tips */}
        {!showQuiz && !quizResults && newWords && newWords.length > 0 && (
          <div className="mt-12">
            <Card className="max-w-2xl mx-auto">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4 text-center">
                  <i className="fas fa-lightbulb text-accent mr-2"></i>
                  Mẹo học hiệu quả
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-start space-x-2">
                    <i className="fas fa-seedling text-primary mt-1"></i>
                    <span>Mỗi từ học đúng sẽ trở thành một hạt giống trong vườn</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <i className="fas fa-redo text-secondary mt-1"></i>
                    <span>Ôn tập thường xuyên để cây phát triển</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <i className="fas fa-clock text-accent mt-1"></i>
                    <span>Học đều đặn mỗi ngày để duy trì streak</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <i className="fas fa-heart text-destructive mt-1"></i>
                    <span>Đừng nản lòng nếu có từ khó, hãy luyện tập nhiều lần</span>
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
