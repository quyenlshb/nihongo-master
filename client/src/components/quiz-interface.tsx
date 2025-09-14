import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

interface QuizWord {
  id: string;
  kanji?: string;
  kana: string;
  romanji?: string;
  meaning: string;
  example?: string;
}

interface QuizInterfaceProps {
  words: QuizWord[];
  onComplete: (results: { correct: number; total: number; score: number }) => void;
  sessionType: "learn" | "review" | "difficult" | "speed_review";
  hasTimer?: boolean;
  timeLimit?: number; // seconds per question
}

export default function QuizInterface({ 
  words, 
  onComplete, 
  sessionType, 
  hasTimer = false, 
  timeLimit = 30 
}: QuizInterfaceProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [isAnswered, setIsAnswered] = useState(false);
  const [startTime, setStartTime] = useState<number>(Date.now());

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateProgressMutation = useMutation({
    mutationFn: async (data: { wordId: string; correct: boolean; timeSpent: number }) => {
      return await apiRequest("POST", "/api/progress/word", data);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      console.error("Error updating progress:", error);
    },
  });

  const createSessionMutation = useMutation({
    mutationFn: async (data: {
      sessionType: string;
      wordsStudied: number;
      correctAnswers: number;
      totalAnswers: number;
      timeSpent: number;
      scoreEarned: number;
    }) => {
      return await apiRequest("POST", "/api/learning/sessions", data);
    },
    onSuccess: () => {
      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/user/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/sessions"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      console.error("Error creating session:", error);
    },
  });

  // Timer countdown
  useEffect(() => {
    if (hasTimer && timeLeft > 0 && !showResult && !isAnswered) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (hasTimer && timeLeft === 0 && !isAnswered) {
      handleTimeOut();
    }
  }, [timeLeft, hasTimer, showResult, isAnswered]);

  // Reset timer when moving to next question
  useEffect(() => {
    setTimeLeft(timeLimit);
    setStartTime(Date.now());
  }, [currentIndex, timeLimit]);

  if (!words || words.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <i className="fas fa-seedling text-6xl text-muted-foreground mb-4"></i>
          <h3 className="text-xl font-semibold mb-2">Không có từ để học</h3>
          <p className="text-muted-foreground">
            Hãy đăng ký học một bộ từ vựng để bắt đầu!
          </p>
        </CardContent>
      </Card>
    );
  }

  const currentWord = words[currentIndex];
  
  // Generate wrong answers
  const generateOptions = (correctWord: QuizWord, allWords: QuizWord[]) => {
    const wrongAnswers = allWords
      .filter(w => w.id !== correctWord.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map(w => w.meaning);
    
    const options = [correctWord.meaning, ...wrongAnswers]
      .sort(() => Math.random() - 0.5);
    
    return options;
  };

  const options = generateOptions(currentWord, words);

  const handleAnswer = (answer: string) => {
    if (isAnswered) return;
    
    setSelectedAnswer(answer);
    setIsAnswered(true);
    const correct = answer === currentWord.meaning;
    setIsCorrect(correct);
    
    const timeSpent = Math.round((Date.now() - startTime) / 1000);
    
    if (correct) {
      setCorrectAnswers(prev => prev + 1);
      const points = hasTimer ? Math.max(1, Math.round(timeLeft / timeLimit * 10)) : 5;
      setScore(prev => prev + points);
    }

    // Update word progress
    updateProgressMutation.mutate({
      wordId: currentWord.id,
      correct,
      timeSpent,
    });

    setShowResult(true);
    
    setTimeout(() => {
      if (currentIndex < words.length - 1) {
        nextQuestion();
      } else {
        finishQuiz();
      }
    }, 2000);
  };

  const handleTimeOut = () => {
    handleAnswer(""); // Incorrect answer
  };

  const nextQuestion = () => {
    setCurrentIndex(prev => prev + 1);
    setSelectedAnswer(null);
    setShowResult(false);
    setIsCorrect(null);
    setIsAnswered(false);
  };

  const finishQuiz = () => {
    const totalTimeSpent = Math.round((Date.now() - startTime) / 1000);
    
    // Create learning session
    createSessionMutation.mutate({
      sessionType,
      wordsStudied: words.length,
      correctAnswers,
      totalAnswers: words.length,
      timeSpent: totalTimeSpent,
      scoreEarned: score,
    });

    onComplete({
      correct: correctAnswers,
      total: words.length,
      score,
    });
  };

  const progress = ((currentIndex + 1) / words.length) * 100;

  return (
    <Card className="max-w-2xl mx-auto">
      <CardContent className="p-8">
        {/* Progress and Timer */}
        <div className="text-center mb-8">
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm text-muted-foreground" data-testid="text-question-counter">
              Câu {currentIndex + 1}/{words.length}
            </span>
            {hasTimer && (
              <div className="flex items-center space-x-2">
                <i className={`fas fa-clock ${timeLeft <= 10 ? 'text-destructive' : 'text-accent'}`}></i>
                <span 
                  className={`font-semibold ${timeLeft <= 10 ? 'text-destructive' : 'text-accent'}`}
                  data-testid="text-timer"
                >
                  {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                </span>
              </div>
            )}
          </div>
          <Progress value={progress} className="h-2 mb-6" />
        </div>
        
        {/* Question */}
        <div className="text-center mb-8">
          <h3 className="text-sm text-muted-foreground mb-2">Từ tiếng Nhật này có nghĩa là gì?</h3>
          <div className="text-6xl font-bold mb-4 japanese-text" data-testid="text-question-word">
            {currentWord.kanji || currentWord.kana}
          </div>
          {currentWord.kanji && (
            <div className="text-lg text-muted-foreground japanese-text" data-testid="text-question-reading">
              {currentWord.kana}
            </div>
          )}
          {currentWord.romanji && (
            <div className="text-sm text-muted-foreground mt-2" data-testid="text-question-romanji">
              {currentWord.romanji}
            </div>
          )}
        </div>
        
        {/* Options */}
        <div className="grid grid-cols-1 gap-3 mb-6">
          {options.map((option, index) => {
            let buttonClass = "p-4 border border-border rounded-lg hover:bg-muted transition-colors text-left w-full";
            
            if (showResult && selectedAnswer === option) {
              if (isCorrect) {
                buttonClass += " quiz-correct bg-primary/10 border-primary";
              } else {
                buttonClass += " quiz-incorrect bg-destructive/10 border-destructive";
              }
            } else if (showResult && option === currentWord.meaning) {
              buttonClass += " bg-primary/10 border-primary";
            }

            return (
              <Button
                key={index}
                variant="outline"
                className={buttonClass}
                onClick={() => handleAnswer(option)}
                disabled={isAnswered}
                data-testid={`button-option-${index}`}
              >
                <span className="font-medium">
                  {String.fromCharCode(65 + index)}. {option}
                </span>
              </Button>
            );
          })}
        </div>
        
        {/* Result feedback */}
        {showResult && (
          <div className="text-center">
            <div className={`text-lg font-semibold mb-2 ${isCorrect ? 'text-primary' : 'text-destructive'}`}>
              {isCorrect ? (
                <>
                  <i className="fas fa-check-circle mr-2"></i>
                  Chính xác!
                </>
              ) : (
                <>
                  <i className="fas fa-times-circle mr-2"></i>
                  Sai rồi!
                </>
              )}
            </div>
            {!isCorrect && (
              <p className="text-sm text-muted-foreground">
                Đáp án đúng: <span className="font-semibold">{currentWord.meaning}</span>
              </p>
            )}
            {currentWord.example && (
              <p className="text-sm text-muted-foreground mt-2">
                Ví dụ: <span className="japanese-text">{currentWord.example}</span>
              </p>
            )}
          </div>
        )}

        {/* Score display */}
        <div className="text-center text-sm text-muted-foreground mt-4">
          Điểm: <span className="font-semibold text-primary" data-testid="text-current-score">{score}</span>
          {" | "}
          Đúng: <span className="font-semibold text-primary">{correctAnswers}</span>/{words.length}
        </div>
      </CardContent>
    </Card>
  );
}
