import { RecipeLabel } from '@/utils/labelUtils';

interface LabelFilterProps {
  allLabels: RecipeLabel[];
  selectedLabels: string[];
  onLabelToggle: (labelId: string) => void;
}

const LabelFilter = ({ allLabels, selectedLabels, onLabelToggle }: LabelFilterProps) => {
  if (allLabels.length === 0) {
    return null;
  }

  return (
    <div className="mb-6">
      <h3 className="text-sm font-medium text-foreground mb-3">Filter by Category:</h3>
      <div className="flex flex-wrap gap-2">
        {allLabels.map((label) => {
          const isSelected = selectedLabels.includes(label.id);
          return (
            <button
              key={label.id}
              onClick={() => onLabelToggle(label.id)}
              className={`px-3 py-1 rounded-full text-sm font-medium border transition-all hover:scale-105 ${
                isSelected 
                  ? `${label.color} ring-2 ring-offset-2 ring-black` 
                  : `${label.color} opacity-60 hover:opacity-100`
              }`}
            >
              {label.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default LabelFilter; 