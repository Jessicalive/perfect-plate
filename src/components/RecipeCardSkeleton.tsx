import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function RecipeCardSkeleton() {
  return (
    <Card className="hover:shadow-lg transition-shadow flex flex-col h-96">
      <CardHeader className="flex-shrink-0">
        <div className="flex justify-between items-start gap-2">
          <div className="space-y-2 flex-1">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          <div className="flex gap-1 flex-shrink-0">
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-8 rounded" />
          </div>
        </div>
        
        <div className="flex gap-2 flex-wrap mt-3">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        
        <div className="flex gap-1 flex-wrap mt-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      </CardHeader>
      
      <CardContent className="flex flex-col flex-1">
        <Skeleton className="h-4 w-32 mb-4" />
        
        <div className="space-y-2 mb-4 flex-1">
          <Skeleton className="h-4 w-24" />
          <div className="space-y-1">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-3/4" />
          </div>
        </div>
        
        <Skeleton className="h-9 w-full mt-auto pt-4" />
      </CardContent>
    </Card>
  );
}

export function RecipeCardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <RecipeCardSkeleton key={index} />
      ))}
    </div>
  );
} 