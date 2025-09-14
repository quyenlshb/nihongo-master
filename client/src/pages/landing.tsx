import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Navigation */}
      <nav className="bg-card/80 backdrop-blur-sm border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <i className="fas fa-seedling text-primary text-2xl"></i>
              <span className="text-2xl font-bold text-primary">JapanGarden</span>
            </div>
            
            <Button 
              onClick={() => window.location.href = '/api/login'}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-login"
            >
              Đăng nhập
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-32 h-32 bg-primary/10 rounded-full mb-6">
              <i className="fas fa-tree text-6xl text-primary tree-animation"></i>
            </div>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            JapanGarden
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-8 leading-relaxed">
            Trồng vườn từ vựng tiếng Nhật của bạn! Mỗi từ là một hạt giống, 
            kiên trì học tập để thấy chúng nở hoa trong khu vườn tri thức.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Button 
              size="lg"
              onClick={() => window.location.href = '/api/login'}
              className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-4 text-lg"
              data-testid="button-get-started"
            >
              <i className="fas fa-seedling mr-2"></i>
              Bắt đầu học ngay
            </Button>
            
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <i className="fas fa-users text-accent"></i>
              <span>Đã có hơn 1000+ học viên tin tưởng</span>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <Card className="card-hover">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-seedling text-3xl text-primary"></i>
              </div>
              <h3 className="text-xl font-semibold mb-3">Hệ thống trồng cây</h3>
              <p className="text-muted-foreground">
                Mỗi từ vựng là một hạt giống. Học đúng để xem cây phát triển từ mầm non thành cây to, rồi nở hoa!
              </p>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-gamepad text-3xl text-secondary"></i>
              </div>
              <h3 className="text-xl font-semibold mb-3">Học tập vui nhộn</h3>
              <p className="text-muted-foreground">
                Nhiều chế độ học khác nhau: học mới, ôn tập, từ khó, và thử thách tốc độ với timer.
              </p>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-trophy text-3xl text-accent"></i>
              </div>
              <h3 className="text-xl font-semibold mb-3">Bảng xếp hạng</h3>
              <p className="text-muted-foreground">
                Thi đua với bạn bè và cộng đồng học viên. Theo dõi tiến độ và duy trì streak học tập.
              </p>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-book-open text-3xl text-primary"></i>
              </div>
              <h3 className="text-xl font-semibold mb-3">Từ điển phong phú</h3>
              <p className="text-muted-foreground">
                Bộ từ vựng JLPT đầy đủ từ N5 đến N1. Tạo bộ từ riêng hoặc học theo chương trình có sẵn.
              </p>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-chart-line text-3xl text-secondary"></i>
              </div>
              <h3 className="text-xl font-semibold mb-3">Thống kê chi tiết</h3>
              <p className="text-muted-foreground">
                Theo dõi tiến độ học tập, số từ đã thuộc, streak ngày học liên tục và nhiều chỉ số khác.
              </p>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-mobile-alt text-3xl text-accent"></i>
              </div>
              <h3 className="text-xl font-semibold mb-3">Học mọi lúc mọi nơi</h3>
              <p className="text-muted-foreground">
                Giao diện responsive, hoạt động mượt mà trên mọi thiết bị. Đồng bộ tiến độ tự động.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Japanese Garden Visualization */}
        <Card className="mb-16 overflow-hidden">
          <CardContent className="p-0">
            <div className="relative h-80 bg-gradient-to-b from-green-100 to-green-200 dark:from-green-900 dark:to-green-800">
              <div className="absolute inset-0 bg-primary/20"></div>
              
              {/* Sample trees showing progress */}
              <div className="absolute bottom-8 left-12 tree-animation">
                <i className="fas fa-tree text-6xl text-green-700" style={{animationDelay: '0s'}}></i>
                <div className="text-xs text-center mt-1 bg-white/90 dark:bg-black/90 px-2 py-1 rounded">学校 (trường)</div>
              </div>
              
              <div className="absolute bottom-12 left-32 tree-animation">
                <i className="fas fa-seedling text-4xl text-green-600" style={{animationDelay: '-1s'}}></i>
                <div className="text-xs text-center mt-1 bg-white/90 dark:bg-black/90 px-2 py-1 rounded">本 (sách)</div>
              </div>
              
              <div className="absolute bottom-6 right-32 tree-animation">
                <i className="fas fa-tree text-5xl text-green-800" style={{animationDelay: '-2s'}}></i>
                <div className="text-xs text-center mt-1 bg-white/90 dark:bg-black/90 px-2 py-1 rounded">友達 (bạn bè)</div>
              </div>
              
              <div className="absolute bottom-10 right-12">
                <i className="fas fa-seed text-2xl text-yellow-600"></i>
                <div className="text-xs text-center mt-1 bg-white/90 dark:bg-black/90 px-2 py-1 rounded">Từ mới</div>
              </div>
              
              <div className="absolute top-8 left-1/2 transform -translate-x-1/2 text-center">
                <h3 className="text-2xl font-bold text-green-800 dark:text-green-200 mb-2">
                  Vườn từ vựng của bạn
                </h3>
                <p className="text-green-700 dark:text-green-300 bg-white/80 dark:bg-black/80 px-4 py-2 rounded-lg">
                  Từ hạt giống nhỏ bé đến cây to nở hoa - hành trình học tập thú vị đang chờ bạn!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <div className="text-center bg-gradient-to-r from-primary/10 to-accent/10 rounded-2xl p-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Sẵn sàng bắt đầu hành trình học tiếng Nhật?
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Tham gia cùng hàng nghìn học viên đã tin tưởng JapanGarden để chinh phục tiếng Nhật.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              onClick={() => window.location.href = '/api/login'}
              className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-4 text-lg"
              data-testid="button-start-learning"
            >
              <i className="fas fa-rocket mr-2"></i>
              Bắt đầu học miễn phí
            </Button>
          </div>
          
          <div className="flex items-center justify-center space-x-6 mt-8 text-sm text-muted-foreground">
            <div className="flex items-center space-x-2">
              <i className="fas fa-check-circle text-primary"></i>
              <span>Miễn phí</span>
            </div>
            <div className="flex items-center space-x-2">
              <i className="fas fa-check-circle text-primary"></i>
              <span>Không quảng cáo</span>
            </div>
            <div className="flex items-center space-x-2">
              <i className="fas fa-check-circle text-primary"></i>
              <span>Đồng bộ đa thiết bị</span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <i className="fas fa-seedling text-primary text-xl"></i>
              <span className="text-lg font-bold text-primary">JapanGarden</span>
            </div>
            
            <div className="text-center text-muted-foreground">
              <p>&copy; 2024 JapanGarden. Học tiếng Nhật một cách thú vị và hiệu quả.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
