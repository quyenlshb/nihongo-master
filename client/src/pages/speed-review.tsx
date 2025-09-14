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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface QuizResult {
  correct: number;
  total: number;
  score: number;
}

export default function SpeedReview() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizResults, setQuizResults] = useState<QuizResult | null>(null);
  const [timeLimit, setTimeLimit] = useState(30); // seconds per question
  const [wordCount, setWordCount] = useState(10);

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
    queryKey: ["/api/learning/review-words", { limit: wordCount }],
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

  const reviewWords = reviewData?.map((item: any) => item.word).slice(0, wordCount) || [];

  const handleQuizComplete = (results: QuizResult) => {
    setQuizResults(results);
    setShowQuiz(false);
    toast({
      title: "Hoàn thành thử thách tốc độ!",
      description: `Bạn đã trả lời đúng ${results.correct}/${results.total} câu trong thời gian giới hạn và được ${results.score} điểm.`,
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
              data-testid="button-back-to-speed-review"
            >
              <i className="fas fa-arrow-left mr-2"></i>
              Quay lại
            </Button>
          </div>
          <QuizInterface
            words={reviewWords}
            onComplete={handleQuizComplete}
            sessionType="speed_review"
            hasTimer={true}
            timeLimit={timeLimit}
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
          <div className="inline-flex items-center justify-center w-20 h-20 bg-destructive/10 rounded-full mb-6">
            <i className="fas fa-stopwatch text-4xl text-destructive"></i>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-destructive to-accent bg-clip-text text-transparent">
            Ôn tập tốc độ
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Thử thách tốc độ và phản xạ của bạn! Trả lời các câu hỏi trong thời gian giới hạn để tích lũy điểm cao.
          </p>
        </div>

        {wordsLoading ? (
          <div className="text-center">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-8">
                <i className="fas fa-spinner fa-spin text-4xl text-destructive mb-4"></i>
                <p className="text-lg">Đang chuẩn bị thử thách...</p>
              </CardContent>
            </Card>
          </div>
        ) : !reviewWords || reviewWords.length === 0 ? (
          <div className="text-center">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-8">
                <i className="fas fa-clock text-6xl text-muted-foreground mb-6"></i>
                <h3 className="text-2xl font-semibold mb-4">Chưa có từ để thử thách</h3>
                <p className="text-muted-foreground mb-6">
                  Bạn cần học và ôn tập một số từ trước khi có thể tham gia thử thách tốc độ.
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
                      Ôn tập thường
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
                  {quizResults.correct === quizResults.total ? "🏆" : quizResults.correct >= quizResults.total * 0.8 ? "⚡" : "⏱️"}
                </div>
                <h3 className="text-2xl font-semibold mb-4">Hoàn thành thử thách!</h3>
                <div className="space-y-2 mb-6">
                  <p className="text-lg">
                    <span className="font-semibold text-destructive" data-testid="text-result-correct">
                      {quizResults.correct}
                    </span>
                    <span className="text-muted-foreground">/{quizResults.total} câu đúng</span>
                  </p>
                  <p className="text-lg">
                    <span className="font-semibold text-accent" data-testid="text-result-score">
                      +{quizResults.score}
                    </span>
                    <span className="text-muted-foreground"> điểm tốc độ</span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {quizResults.correct === quizResults.total 
                      ? "Hoàn hảo! Tốc độ và độ chính xác tuyệt vời!"
                      : quizResults.correct >= quizResults.total * 0.8
                      ? "Tốt lắm! Bạn có phản xạ nhanh!"
                      : "Tốc độ cần cải thiện, hãy luyện tập thêm!"
                    }
                  </p>
                </div>
                <div className="space-y-3">
                  <Button 
                    onClick={() => window.location.reload()} 
                    className="w-full"
                    data-testid="button-challenge-again"
                  >
                    <i className="fas fa-bolt mr-2"></i>
                    Thử thách lại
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
                <div className="text-6xl mb-6">⚡</div>
                <h3 className="text-2xl font-semibold mb-4">Cài đặt thử thách</h3>
                
                {/* Settings */}
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Số câu hỏi</label>
                    <Select value={wordCount.toString()} onValueChange={(value) => setWordCount(parseInt(value))}>
                      <SelectTrigger data-testid="select-word-count">
                        <SelectValue placeholder="Chọn số câu" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 câu</SelectItem>
                        <SelectItem value="10">10 câu</SelectItem>
                        <SelectItem value="15">15 câu</SelectItem>
                        <SelectItem value="20">20 câu</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Thời gian mỗi câu</label>
                    <Select value={timeLimit.toString()} onValueChange={(value) => setTimeLimit(parseInt(value))}>
                      <SelectTrigger data-testid="select-time-limit">
                        <SelectValue placeholder="Chọn thời gian" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="15">15 giây</SelectItem>
                        <SelectItem value="30">30 giây</SelectItem>
                        <SelectItem value="45">45 giây</SelectItem>
                        <SelectItem value="60">60 giây</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <p className="text-muted-foreground mb-6">
                  Sẵn sàng cho <span className="font-semibold text-destructive" data-testid="text-challenge-settings">
                    {wordCount} câu hỏi
                  </span> với <span className="font-semibold text-destructive">
                    {timeLimit} giây
                  </span> mỗi câu?
                </p>
                
                <div className="space-y-3">
                  <Button 
                    onClick={startQuiz} 
                    className="w-full text-lg py-6 bg-destructive hover:bg-destructive/90"
                    disabled={reviewWords.length < wordCount}
                    data-testid="button-start-speed-challenge"
                  >
                    <i className="fas fa-bolt mr-2"></i>
                    Bắt đầu thử thách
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

        {/* Speed Challenge Tips */}
        {!showQuiz && !quizResults && reviewWords && reviewWords.length > 0 && (
          <div className="mt-12">
            <Card className="max-w-2xl mx-auto">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4 text-center">
                  <i className="fas fa-lightbulb text-accent mr-2"></i>
                  Mẹo thử thách tốc độ
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-start space-x-2">
                    <i className="fas fa-eye text-destructive mt-1"></i>
                    <span>Đọc nhanh và tin vào linh cảm đầu tiên</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <i className="fas fa-brain text-primary mt-1"></i>
                    <span>Không suy nghĩ quá lâu, phản xạ tự nhiên</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <i className="fas fa-clock text-accent mt-1"></i>
                    <span>Quản lý thời gian, đừng bỏ lỡ câu nào</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <i className="fas fa-heart-pulse text-secondary mt-1"></i>
                    <span>Giữ bình tĩnh dù có áp lực thời gian</span>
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
