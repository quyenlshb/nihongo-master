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

export default function Difficult() {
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

  const { data: difficultData, isLoading: wordsLoading, error } = useQuery({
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

  if (error && isUnauthorizedError(error)) {
    return null; // Will redirect
  }

  const difficultWords = difficultData?.map((item: any) => item.word) || [];

  const handleQuizComplete = (results: QuizResult) => {
    setQuizResults(results);
    setShowQuiz(false);
    toast({
      title: "Hoàn thành luyện tập!",
      description: `Bạn đã cải thiện ${results.correct}/${results.total} từ khó và được ${results.score} điểm.`,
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
  if (showQuiz && difficultWords.length > 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <Button
              variant="outline"
              onClick={resetQuiz}
              className="mb-4"
              data-testid="button-back-to-difficult"
            >
              <i className="fas fa-arrow-left mr-2"></i>
              Quay lại
            </Button>
          </div>
          <QuizInterface
            words={difficultWords}
            onComplete={handleQuizComplete}
            sessionType="difficult"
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
          <div className="inline-flex items-center justify-center w-20 h-20 bg-accent/10 rounded-full mb-6">
            <i className="fas fa-exclamation-triangle text-4xl text-accent"></i>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-accent to-destructive bg-clip-text text-transparent">
            Từ khó
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Chăm sóc đặc biệt cho những từ hay quên. Luyện tập các từ khó để chúng phát triển tốt hơn trong vườn từ vựng.
          </p>
        </div>

        {wordsLoading ? (
          <div className="text-center">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-8">
                <i className="fas fa-spinner fa-spin text-4xl text-accent mb-4"></i>
                <p className="text-lg">Đang tìm từ khó...</p>
              </CardContent>
            </Card>
          </div>
        ) : !difficultWords || difficultWords.length === 0 ? (
          <div className="text-center">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-8">
                <i className="fas fa-trophy text-6xl text-muted-foreground mb-6"></i>
                <h3 className="text-2xl font-semibold mb-4">Không có từ khó!</h3>
                <p className="text-muted-foreground mb-6">
                  Xuất sắc! Bạn đã làm chủ được tất cả các từ vựng hoặc chưa có từ nào gặp khó khăn.
                </p>
                <div className="space-y-3">
                  <Button asChild className="w-full" data-testid="button-go-to-learn">
                    <Link href="/learn">
                      <i className="fas fa-book-open mr-2"></i>
                      Học từ mới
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
                  {quizResults.correct === quizResults.total ? "🏆" : quizResults.correct >= quizResults.total * 0.7 ? "💪" : "📚"}
                </div>
                <h3 className="text-2xl font-semibold mb-4">Hoàn thành luyện tập!</h3>
                <div className="space-y-2 mb-6">
                  <p className="text-lg">
                    <span className="font-semibold text-accent" data-testid="text-result-correct">
                      {quizResults.correct}
                    </span>
                    <span className="text-muted-foreground">/{quizResults.total} từ cải thiện</span>
                  </p>
                  <p className="text-lg">
                    <span className="font-semibold text-accent" data-testid="text-result-score">
                      +{quizResults.score}
                    </span>
                    <span className="text-muted-foreground"> điểm</span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {quizResults.correct > 0 
                      ? `${quizResults.correct} từ khó đã được cải thiện!`
                      : "Đừng nản lòng, hãy tiếp tục luyện tập!"
                    }
                  </p>
                </div>
                <div className="space-y-3">
                  <Button 
                    onClick={() => window.location.reload()} 
                    className="w-full"
                    data-testid="button-practice-more"
                  >
                    <i className="fas fa-dumbbell mr-2"></i>
                    Luyện tập thêm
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
                <div className="text-6xl mb-6">💪</div>
                <h3 className="text-2xl font-semibold mb-4">Sẵn sàng thử thách?</h3>
                <p className="text-muted-foreground mb-6">
                  Bạn có <span className="font-semibold text-accent" data-testid="text-available-words">
                    {difficultWords.length}
                  </span> từ khó cần luyện tập. Hãy cùng chinh phục chúng!
                </p>
                <div className="space-y-3">
                  <Button 
                    onClick={startQuiz} 
                    className="w-full text-lg py-6 bg-accent hover:bg-accent/90"
                    data-testid="button-start-difficult"
                  >
                    <i className="fas fa-dumbbell mr-2"></i>
                    Luyện từ khó ({difficultWords.length} từ)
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

        {/* Difficult Words Tips */}
        {!showQuiz && !quizResults && difficultWords && difficultWords.length > 0 && (
          <div className="mt-12">
            <Card className="max-w-2xl mx-auto">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4 text-center">
                  <i className="fas fa-lightbulb text-accent mr-2"></i>
                  Chiến lược học từ khó
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-start space-x-2">
                    <i className="fas fa-repeat text-accent mt-1"></i>
                    <span>Lặp lại nhiều lần để tạo kết nối mạnh trong não</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <i className="fas fa-book-open text-secondary mt-1"></i>
                    <span>Tìm hiểu ngữ cảnh và cách sử dụng của từ</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <i className="fas fa-heart text-destructive mt-1"></i>
                    <span>Kiên nhẫn và không nản lòng khi gặp khó khăn</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <i className="fas fa-target text-primary mt-1"></i>
                    <span>Tập trung vào từng từ một cách có chủ đích</span>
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
