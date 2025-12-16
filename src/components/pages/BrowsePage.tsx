import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BaseCrudService } from '@/integrations';
import { ItemListings, ItemCategories, ItemRarities } from '@/entities';
import { Image } from '@/components/ui/image';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

export default function BrowsePage() {
  const [items, setItems] = useState<ItemListings[]>([]);
  const [categories, setCategories] = useState<ItemCategories[]>([]);
  const [rarities, setRarities] = useState<ItemRarities[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedRarity, setSelectedRarity] = useState<string>('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [itemsData, categoriesData, raritiesData] = await Promise.all([
      BaseCrudService.getAll<ItemListings>('itemlistings'),
      BaseCrudService.getAll<ItemCategories>('itemcategories'),
      BaseCrudService.getAll<ItemRarities>('itemrarities'),
    ]);
    setItems(itemsData.items);
    setCategories(categoriesData.items);
    setRarities(raritiesData.items);
    setLoading(false);
  };

  const filteredItems = items.filter((item) => {
    const categoryMatch = selectedCategory === 'all' || item.category === selectedCategory;
    const rarityMatch = selectedRarity === 'all' || item.rarity === selectedRarity;
    return categoryMatch && rarityMatch;
  });

  const getRarityColor = (rarityId?: string) => {
    const rarity = rarities.find((r) => r._id === rarityId);
    return rarity?.displayColor || '#B8860B';
  };

  const getRarityName = (rarityId?: string) => {
    const rarity = rarities.find((r) => r._id === rarityId);
    return rarity?.rarityName || 'Unknown';
  };

  const getCategoryName = (categoryId?: string) => {
    const category = categories.find((c) => c._id === categoryId);
    return category?.categoryName || 'Unknown';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header Section */}
      <section className="bg-gradient-to-r from-primary/20 via-secondary/20 to-primary/20 py-16 px-4">
        <div className="max-w-[100rem] mx-auto">
          <h1 className="font-heading text-4xl sm:text-5xl text-foreground mb-4 text-center">
            Browse Mythic Treasures
          </h1>
          <p className="font-paragraph text-lg text-foreground/70 text-center max-w-2xl mx-auto">
            Explore our vast collection of rare relics, enchanted tools, and legendary artifacts.
          </p>
        </div>
      </section>

      {/* Filters Section */}
      <section className="bg-marble-white border-b border-gold-accent/20 py-8 px-4">
        <div className="max-w-[100rem] mx-auto">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              {/* Category Filter */}
              <div className="w-full sm:w-64">
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category._id} value={category._id}>
                        {category.categoryName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Rarity Filter */}
              <div className="w-full sm:w-64">
                <Select value={selectedRarity} onValueChange={setSelectedRarity}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Rarities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Rarities</SelectItem>
                    {rarities.map((rarity) => (
                      <SelectItem key={rarity._id} value={rarity._id}>
                        {rarity.rarityName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="font-paragraph text-sm text-foreground/60">
              {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'} found
            </div>
          </div>
        </div>
      </section>

      {/* Items Grid */}
      <section className="py-12 px-4">
        <div className="max-w-[100rem] mx-auto">
          {filteredItems.length === 0 ? (
            <div className="text-center py-16">
              <p className="font-paragraph text-lg text-foreground/60">
                No items found matching your filters.
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedRarity('all');
                }}
              >
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredItems.map((item, index) => (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                >
                  <Link to={`/item/${item._id}`}>
                    <div className="bg-marble-white rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 h-full flex flex-col">
                      {/* Image */}
                      <div className="relative aspect-square overflow-hidden bg-secondary/10">
                        {item.mainImage ? (
                          <Image
                            src={item.mainImage}
                            alt={item.name || 'Item'}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10">
                            <span className="font-heading text-4xl text-foreground/20">?</span>
                          </div>
                        )}
                        {/* Rarity Badge */}
                        <div className="absolute top-3 right-3">
                          <Badge
                            style={{
                              backgroundColor: getRarityColor(item.rarity),
                              color: '#FFFFFF',
                            }}
                            className="font-paragraph text-xs px-3 py-1"
                          >
                            {getRarityName(item.rarity)}
                          </Badge>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-6 flex-1 flex flex-col">
                        <h3 className="font-heading text-xl text-foreground mb-2 line-clamp-1">
                          {item.name || 'Unnamed Item'}
                        </h3>
                        <p className="font-paragraph text-sm text-foreground/60 mb-3">
                          {getCategoryName(item.category)}
                        </p>
                        <p className="font-paragraph text-sm text-foreground/70 line-clamp-2 flex-1">
                          {item.description || 'No description available.'}
                        </p>
                        <Button className="w-full mt-4" variant="outline">
                          View Details
                        </Button>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
