import { categories, getItemsByCategoryId } from '../data';
import { useNavigationStore } from '../stores/navigationStore';
import { cn } from '../utils/cn';

export const MasterIndex = () => {
    const { setItem, setCategoryOverview, setCategory } = useNavigationStore();

    const totalItems = categories.reduce((sum, cat) => sum + cat.items.length, 0);

    const handleItemClick = (categoryId: string, itemId: number) => {
        setCategory(categoryId);
        setItem(itemId);
    };

    return (
        <div className="p-8 max-w-6xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-4xl font-bold text-text-primary mb-2">
                    Complete Index
                </h1>
                <p className="text-text-secondary text-lg">
                    {categories.length} Categories &bull; {totalItems} Items
                </p>
            </div>

            {/* Category List */}
            <div className="space-y-8">
                {categories.map((category, categoryIndex) => {
                    const categoryItems = getItemsByCategoryId(category.id);

                    return (
                        <div
                            key={category.id}
                            className="border border-border-subtle rounded-lg p-6 bg-bg-surface hover:bg-bg-elevated transition-colors"
                        >
                            {/* Category Header */}
                            <div className="flex items-center gap-3 mb-4">
                                <span className="text-2xl font-bold text-text-muted">
                                    {categoryIndex + 1}.
                                </span>
                                <span
                                    className="w-4 h-4 rounded-full flex-shrink-0"
                                    style={{ backgroundColor: category.color }}
                                />
                                <button
                                    onClick={() => setCategoryOverview(category.id)}
                                    className="text-2xl font-bold text-text-primary hover:text-accent-primary transition-colors hover:underline text-left"
                                >
                                    {category.name}
                                </button>
                                <span className="text-sm text-text-muted ml-auto">
                                    ({categoryItems.length} items)
                                </span>
                            </div>

                            {/* Category Description */}
                            <p className="text-text-secondary italic mb-4 ml-11">
                                {category.description}
                            </p>

                            {/* Item List */}
                            <div className="ml-11 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                                {categoryItems.map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => handleItemClick(category.id, item.id)}
                                        className={cn(
                                            "flex items-center gap-2 px-3 py-2 rounded-md text-left transition-all w-full group",
                                            "text-text-secondary hover:text-text-primary hover:bg-accent-primary/10 border border-transparent hover:border-accent-primary/20"
                                        )}
                                    >
                                        <span
                                            className="w-2 h-2 rounded-full flex-shrink-0"
                                            style={{ backgroundColor: category.color }}
                                        />
                                        <span className="text-sm font-medium truncate">
                                            {item.name}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
