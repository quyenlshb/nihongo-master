import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Vocabulary() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isAddWordDialogOpen, setIsAddWordDialogOpen] = useState(false);
  const [selectedSetId, setSelectedSetId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Form states
  const [setForm, setSetForm] = useState({
    title: "",
    description: "",
    level: "",
    isPublic: false,
  });

  const [wordForm, setWordForm] = useState({
    kanji: "",
    kana: "",
    romanji: "",
    meaning: "",
    example: "",
  });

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

  // Queries
  const { data: publicSets, isLoading: publicSetsLoading } = useQuery({
    queryKey: ["/api/vocabulary-sets"],
    retry: false,
  });

  const { data: userSets, isLoading: userSetsLoading, error: userSetsError } = useQuery({
    queryKey: ["/api/vocabulary-sets/user"],
    retry: false,
  });

  const { data: enrollments, error: enrollmentsError } = useQuery({
    queryKey: ["/api/enrollments"],
    retry: false,
  });

  // Mutations
  const createSetMutation = useMutation({
    mutationFn: async (setData: any) => {
      return await apiRequest("POST", "/api/vocabulary-sets", setData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vocabulary-sets/user"] });
      toast({
        title: "Tạo bộ từ thành công!",
        description: "Bộ từ vựng mới đã được tạo. Bạn có thể bắt đầu thêm từ vào bộ.",
      });
      setIsCreateDialogOpen(false);
      setSetForm({ title: "", description: "", level: "", isPublic: false });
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
      toast({
        title: "Lỗi tạo bộ từ",
        description: "Có lỗi xảy ra khi tạo bộ từ vựng. Vui lòng thử lại.",
        variant: "destructive",
      });
    },
  });

  const addWordMutation = useMutation({
    mutationFn: async (wordData: any) => {
      return await apiRequest("POST", "/api/vocabulary-words", wordData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vocabulary-sets/user"] });
      toast({
        title: "Thêm từ thành công!",
        description: "Từ vựng mới đã được thêm vào bộ từ.",
      });
      setIsAddWordDialogOpen(false);
      setWordForm({ kanji: "", kana: "", romanji: "", meaning: "", example: "" });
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
      toast({
        title: "Lỗi thêm từ",
        description: "Có lỗi xảy ra khi thêm từ vào bộ từ vựng. Vui lòng thử lại.",
        variant: "destructive",
      });
    },
  });

  const enrollMutation = useMutation({
    mutationFn: async (setId: string) => {
      return await apiRequest("POST", "/api/enrollments", { setId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enrollments"] });
      toast({
        title: "Đăng ký thành công!",
        description: "Bạn đã đăng ký học bộ từ vựng này.",
      });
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
      toast({
        title: "Lỗi đăng ký",
        description: "Có lỗi xảy ra khi đăng ký bộ từ vựng. Vui lòng thử lại.",
        variant: "destructive",
      });
    },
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

  if ((userSetsError && isUnauthorizedError(userSetsError)) || (enrollmentsError && isUnauthorizedError(enrollmentsError))) {
    return null; // Will redirect
  }

  const handleCreateSet = () => {
    if (!setForm.title.trim()) {
      toast({
        title: "Thiếu thông tin",
        description: "Vui lòng nhập tên bộ từ vựng.",
        variant: "destructive",
      });
      return;
    }

    createSetMutation.mutate(setForm);
  };

  const handleAddWord = () => {
    if (!selectedSetId) {
      toast({
        title: "Chưa chọn bộ từ",
        description: "Vui lòng chọn bộ từ vựng để thêm từ.",
        variant: "destructive",
      });
      return;
    }

    if (!wordForm.kana.trim() || !wordForm.meaning.trim()) {
      toast({
        title: "Thiếu thông tin",
        description: "Vui lòng nhập ít nhất cách đọc (kana) và nghĩa tiếng Việt.",
        variant: "destructive",
      });
      return;
    }

    addWordMutation.mutate({
      ...wordForm,
      setId: selectedSetId,
    });
  };

  const handleEnroll = (setId: string) => {
    enrollMutation.mutate(setId);
  };

  const isEnrolled = (setId: string) => {
    return enrollments?.some((enrollment: any) => enrollment.setId === setId && enrollment.isActive);
  };

  const getLevelBadgeColor = (level: string) => {
    switch (level) {
      case "N5": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "N4": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      case "N3": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      case "N2": return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300";
      case "N1": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-secondary/10 rounded-full mb-6">
            <i className="fas fa-book text-4xl text-secondary"></i>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-secondary to-accent bg-clip-text text-transparent">
            Quản lý từ vựng
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Tạo và quản lý các bộ từ vựng của riêng bạn hoặc tham gia học các bộ từ có sẵn.
          </p>
        </div>

        {/* My Vocabulary Sets */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Bộ từ của tôi</h2>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-secondary hover:bg-secondary/90" data-testid="button-create-set">
                  <i className="fas fa-plus mr-2"></i>
                  Tạo bộ từ mới
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Tạo bộ từ vựng mới</DialogTitle>
                  <DialogDescription>
                    Tạo bộ từ vựng của riêng bạn để học tập cá nhân hoặc chia sẻ với cộng đồng.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="title">Tên bộ từ *</Label>
                    <Input
                      id="title"
                      value={setForm.title}
                      onChange={(e) => setSetForm({ ...setForm, title: e.target.value })}
                      placeholder="Ví dụ: Từ vựng hàng ngày"
                      data-testid="input-set-title"
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Mô tả</Label>
                    <Textarea
                      id="description"
                      value={setForm.description}
                      onChange={(e) => setSetForm({ ...setForm, description: e.target.value })}
                      placeholder="Mô tả ngắn về bộ từ vựng này"
                      data-testid="textarea-set-description"
                    />
                  </div>
                  <div>
                    <Label htmlFor="level">Cấp độ JLPT</Label>
                    <Select value={setForm.level} onValueChange={(value) => setSetForm({ ...setForm, level: value })}>
                      <SelectTrigger data-testid="select-set-level">
                        <SelectValue placeholder="Chọn cấp độ" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="N5">N5 - Cơ bản</SelectItem>
                        <SelectItem value="N4">N4 - Sơ cấp</SelectItem>
                        <SelectItem value="N3">N3 - Trung cấp</SelectItem>
                        <SelectItem value="N2">N2 - Trung cao</SelectItem>
                        <SelectItem value="N1">N1 - Cao cấp</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="isPublic"
                      checked={setForm.isPublic}
                      onCheckedChange={(checked) => setSetForm({ ...setForm, isPublic: checked })}
                      data-testid="switch-set-public"
                    />
                    <Label htmlFor="isPublic">Chia sẻ công khai</Label>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Hủy
                  </Button>
                  <Button 
                    onClick={handleCreateSet} 
                    disabled={createSetMutation.isPending}
                    data-testid="button-submit-create-set"
                  >
                    {createSetMutation.isPending ? "Đang tạo..." : "Tạo bộ từ"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {userSetsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-muted rounded mb-3"></div>
                    <div className="h-3 bg-muted rounded mb-2"></div>
                    <div className="h-3 bg-muted rounded w-2/3"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : !userSets || userSets.length === 0 ? (
            <Card className="text-center py-8">
              <CardContent>
                <i className="fas fa-plus-circle text-6xl text-muted-foreground mb-4"></i>
                <h3 className="text-xl font-semibold mb-2">Chưa có bộ từ nào</h3>
                <p className="text-muted-foreground mb-4">
                  Tạo bộ từ vựng đầu tiên để bắt đầu hành trình học tập!
                </p>
                <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-first-set">
                  <i className="fas fa-plus mr-2"></i>
                  Tạo bộ từ đầu tiên
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userSets.map((set: any) => (
                <Card key={set.id} className="card-hover">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-lg" data-testid={`text-user-set-title-${set.id}`}>
                        {set.title}
                      </h3>
                      <div className="flex items-center space-x-2">
                        {set.level && (
                          <Badge className={getLevelBadgeColor(set.level)}>
                            {set.level}
                          </Badge>
                        )}
                        {set.isPublic && (
                          <Badge variant="outline">
                            <i className="fas fa-globe mr-1 text-xs"></i>
                            Công khai
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    {set.description && (
                      <p className="text-sm text-muted-foreground mb-4">
                        {set.description}
                      </p>
                    )}
                    
                    <div className="flex items-center justify-between text-sm mb-4">
                      <span data-testid={`text-user-set-words-${set.id}`}>
                        {set.totalWords || 0} từ
                      </span>
                      <span className="text-muted-foreground">
                        {new Date(set.createdAt).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={() => {
                          setSelectedSetId(set.id);
                          setIsAddWordDialogOpen(true);
                        }}
                        data-testid={`button-add-word-${set.id}`}
                      >
                        <i className="fas fa-plus mr-2"></i>
                        Thêm từ mới
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Public Vocabulary Sets */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Bộ từ công khai</h2>
          
          {publicSetsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-muted rounded mb-3"></div>
                    <div className="h-3 bg-muted rounded mb-2"></div>
                    <div className="h-3 bg-muted rounded w-2/3 mb-4"></div>
                    <div className="h-8 bg-muted rounded"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : !publicSets || publicSets.length === 0 ? (
            <Card className="text-center py-8">
              <CardContent>
                <i className="fas fa-book-open text-6xl text-muted-foreground mb-4"></i>
                <h3 className="text-xl font-semibold mb-2">Chưa có bộ từ công khai</h3>
                <p className="text-muted-foreground">
                  Chưa có bộ từ vựng nào được chia sẻ công khai.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {publicSets.map((set: any) => {
                const enrolled = isEnrolled(set.id);
                
                return (
                  <Card key={set.id} className="card-hover">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-semibold text-lg" data-testid={`text-public-set-title-${set.id}`}>
                          {set.title}
                        </h3>
                        <div className="flex items-center space-x-2">
                          {set.level && (
                            <Badge className={getLevelBadgeColor(set.level)}>
                              {set.level}
                            </Badge>
                          )}
                          {enrolled && (
                            <Badge variant="secondary">
                              <i className="fas fa-check mr-1 text-xs"></i>
                              Đã đăng ký
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      {set.description && (
                        <p className="text-sm text-muted-foreground mb-4">
                          {set.description}
                        </p>
                      )}
                      
                      <div className="flex items-center justify-between text-sm mb-4">
                        <span data-testid={`text-public-set-words-${set.id}`}>
                          {set.totalWords || 0} từ
                        </span>
                        <span className="text-muted-foreground">
                          {new Date(set.createdAt).toLocaleDateString('vi-VN')}
                        </span>
                      </div>
                      
                      <Button 
                        className="w-full"
                        onClick={() => handleEnroll(set.id)}
                        disabled={enrolled || enrollMutation.isPending}
                        variant={enrolled ? "outline" : "default"}
                        data-testid={`button-enroll-${set.id}`}
                      >
                        {enrolled ? (
                          <>
                            <i className="fas fa-check mr-2"></i>
                            Đã đăng ký
                          </>
                        ) : enrollMutation.isPending ? (
                          "Đang đăng ký..."
                        ) : (
                          <>
                            <i className="fas fa-plus mr-2"></i>
                            Đăng ký học
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        {/* Add Word Dialog */}
        <Dialog open={isAddWordDialogOpen} onOpenChange={setIsAddWordDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Thêm từ vựng mới</DialogTitle>
              <DialogDescription>
                Thêm từ vựng tiếng Nhật mới vào bộ từ của bạn.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="kanji">Kanji</Label>
                <Input
                  id="kanji"
                  value={wordForm.kanji}
                  onChange={(e) => setWordForm({ ...wordForm, kanji: e.target.value })}
                  placeholder="学校"
                  className="japanese-text"
                  data-testid="input-word-kanji"
                />
              </div>
              <div>
                <Label htmlFor="kana">Kana (Hiragana/Katakana) *</Label>
                <Input
                  id="kana"
                  value={wordForm.kana}
                  onChange={(e) => setWordForm({ ...wordForm, kana: e.target.value })}
                  placeholder="がっこう"
                  className="japanese-text"
                  data-testid="input-word-kana"
                />
              </div>
              <div>
                <Label htmlFor="romanji">Romanji</Label>
                <Input
                  id="romanji"
                  value={wordForm.romanji}
                  onChange={(e) => setWordForm({ ...wordForm, romanji: e.target.value })}
                  placeholder="gakkou"
                  data-testid="input-word-romanji"
                />
              </div>
              <div>
                <Label htmlFor="meaning">Nghĩa tiếng Việt *</Label>
                <Input
                  id="meaning"
                  value={wordForm.meaning}
                  onChange={(e) => setWordForm({ ...wordForm, meaning: e.target.value })}
                  placeholder="trường học"
                  data-testid="input-word-meaning"
                />
              </div>
              <div>
                <Label htmlFor="example">Ví dụ</Label>
                <Input
                  id="example"
                  value={wordForm.example}
                  onChange={(e) => setWordForm({ ...wordForm, example: e.target.value })}
                  placeholder="学校に行きます"
                  className="japanese-text"
                  data-testid="input-word-example"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddWordDialogOpen(false)}>
                Hủy
              </Button>
              <Button 
                onClick={handleAddWord} 
                disabled={addWordMutation.isPending}
                data-testid="button-submit-add-word"
              >
                {addWordMutation.isPending ? "Đang thêm..." : "Thêm từ"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
