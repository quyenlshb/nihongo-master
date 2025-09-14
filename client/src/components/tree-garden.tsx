import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import type { VocabularyWord, UserWordProgress } from "@shared/schema";

interface TreeProps {
  word: string;
  meaning: string;
  stage: number; // 0=seed, 1=sprout, 2=small_tree, 3=tree, 4=flowering_tree
  position: { bottom: string; left?: string; right?: string };
  animationDelay?: string;
}

function TreeComponent({ word, meaning, stage, position, animationDelay }: TreeProps) {
  const getTreeIcon = (stage: number) => {
    switch (stage) {
      case 0: return "fas fa-seed text-yellow-600";
      case 1: return "fas fa-seedling text-green-500";
      case 2: return "fas fa-seedling text-green-600";
      case 3: return "fas fa-tree text-green-700";
      case 4: return "fas fa-tree text-green-800 tree-bloom";
      default: return "fas fa-seed text-yellow-600";
    }
  };

  const getTreeSize = (stage: number) => {
    switch (stage) {
      case 0: return "text-2xl";
      case 1: return "text-3xl";
      case 2: return "text-4xl";
      case 3: return "text-5xl";
      case 4: return "text-6xl";
      default: return "text-2xl";
    }
  };

  const style = {
    bottom: position.bottom,
    left: position.left,
    right: position.right,
    animationDelay: animationDelay || '0s',
  };

  return (
    <div className="absolute tree-animation" style={style}>
      <i className={`${getTreeIcon(stage)} ${getTreeSize(stage)}`}></i>
      <div className="text-xs text-center mt-1 bg-white/90 dark:bg-black/90 px-2 py-1 rounded max-w-20 truncate">
        <div className="japanese-text font-medium">{word}</div>
        <div className="text-muted-foreground text-[10px]">{meaning}</div>
      </div>
    </div>
  );
}

export default function TreeGarden() {
  const { data: userStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/user/stats"],
    retry: false,
  });

  const { data: treeData, isLoading: treesLoading } = useQuery<Array<{
    word: VocabularyWord;
    progress: UserWordProgress;
  }>>({
    queryKey: ["/api/user/trees"],
    retry: false,
  });

  // Convert tree data to TreeProps format
  const generateTreePosition = (index: number, total: number) => {
    const positions = [
      { bottom: "4rem", left: "2rem" },
      { bottom: "6rem", left: "8rem" },
      { bottom: "2rem", right: "8rem" },
      { bottom: "5rem", right: "15rem" },
      { bottom: "4rem", right: "3rem" },
      { bottom: "8rem", left: "15rem" },
      { bottom: "3rem", left: "5rem" },
      { bottom: "7rem", right: "12rem" },
      { bottom: "5rem", left: "12rem" },
      { bottom: "2rem", left: "18rem" }
    ];
    return positions[index % positions.length];
  };

  const trees: TreeProps[] = treeData?.map((data, index) => ({
    word: data.word.kanji || data.word.kana,
    meaning: data.word.meaning,
    stage: data.progress.stage,
    position: generateTreePosition(index, treeData.length),
    animationDelay: `${(index * 0.5)}s`,
  })) || [];

  // Fallback sample data for demonstration when no user data exists
  const sampleTrees: TreeProps[] = [
    {
      word: "学校",
      meaning: "trường",
      stage: 4,
      position: { bottom: "4rem", left: "2rem" },
      animationDelay: "0s",
    },
    {
      word: "本",
      meaning: "sách",
      stage: 2,
      position: { bottom: "6rem", left: "8rem" },
      animationDelay: "-1s",
    },
    {
      word: "友達", 
      meaning: "bạn bè",
      stage: 3,
      position: { bottom: "2rem", right: "8rem" },
      animationDelay: "-2s",
    },
    {
      word: "水",
      meaning: "nước", 
      stage: 1,
      position: { bottom: "5rem", right: "15rem" },
      animationDelay: "-0.5s",
    },
    {
      word: "新しい",
      meaning: "mới",
      stage: 0,
      position: { bottom: "4rem", right: "3rem" },
    },
    {
      word: "食べる",
      meaning: "ăn",
      stage: 2,
      position: { bottom: "8rem", left: "15rem" },
      animationDelay: "-1.5s",
    },
  ];

  const displayTrees = trees.length > 0 ? trees : sampleTrees;
  const isLoading = statsLoading || treesLoading;

  return (
    <Card className="card-hover">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold">Vườn từ vựng của bạn</h2>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <i className="fas fa-seedling"></i>
            <span data-testid="text-total-words">
              {userStats?.totalWords || 0} từ đang phát triển
            </span>
          </div>
        </div>
        
        {/* Garden visualization */}
        <div className="relative h-80 bg-gradient-to-b from-green-100 to-green-200 dark:from-green-900 dark:to-green-800 rounded-lg overflow-hidden">
          <div className="absolute inset-0 bg-primary/20"></div>
          
          {/* Render trees */}
          {displayTrees.map((tree, index) => (
            <TreeComponent key={`${tree.word}-${index}`} {...tree} />
          ))}
          
          {/* Today's progress indicator */}
          <div className="absolute top-4 right-4 bg-white/90 dark:bg-black/90 px-3 py-2 rounded-lg">
            <div className="text-sm font-semibold text-primary" data-testid="text-daily-progress">
              {isLoading ? "Đang tải..." : `Tổng cộng: ${displayTrees.length} từ`}
            </div>
          </div>
          
          {/* Legend */}
          <div className="absolute bottom-4 left-4 bg-white/90 dark:bg-black/90 px-3 py-2 rounded-lg">
            <div className="text-xs space-y-1">
              <div className="flex items-center space-x-2">
                <i className="fas fa-seed text-yellow-600 text-sm"></i>
                <span>Hạt giống (mới)</span>
              </div>
              <div className="flex items-center space-x-2">
                <i className="fas fa-seedling text-green-500 text-sm"></i>
                <span>Mầm non</span>
              </div>
              <div className="flex items-center space-x-2">
                <i className="fas fa-tree text-green-700 text-sm"></i>
                <span>Cây to</span>
              </div>
              <div className="flex items-center space-x-2">
                <i className="fas fa-tree text-green-800 text-sm"></i>
                <span>Nở hoa (thành thạo)</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Garden stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600" data-testid="text-seeds-count">
              {isLoading ? "..." : displayTrees.filter(t => t.stage === 0).length}
            </div>
            <div className="text-xs text-muted-foreground">Hạt giống</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-500" data-testid="text-sprouts-count">
              {isLoading ? "..." : displayTrees.filter(t => t.stage <= 2).length}
            </div>
            <div className="text-xs text-muted-foreground">Mầm non</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-700" data-testid="text-trees-count">
              {isLoading ? "..." : displayTrees.filter(t => t.stage === 3).length}
            </div>
            <div className="text-xs text-muted-foreground">Cây to</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-800" data-testid="text-flowers-count">
              {isLoading ? "..." : displayTrees.filter(t => t.stage === 4).length}
            </div>
            <div className="text-xs text-muted-foreground">Nở hoa</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
