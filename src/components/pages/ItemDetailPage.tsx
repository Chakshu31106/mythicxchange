import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { BaseCrudService } from '@/integrations';
import { ItemListings, ItemCategories, ItemRarities, UserProfiles } from '@/entities';
import { useMember } from '@/integrations';
import { Image } from '@/components/ui/image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ArrowLeft, MessageSquare, User } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, actions } = useMember();
  const [item, setItem] = useState<ItemListings | null>(null);
  const [category, setCategory] = useState<ItemCategories | null>(null);
  const [rarity, setRarity] = useState<ItemRarities | null>(null);
  const [seller, setSeller] = useState<UserProfiles | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadItemDetails();
    }
  }, [id]);

  const loadItemDetails = async () => {
    if (!id) return;
    
    setLoading(true);
    const itemData = await BaseCrudService.getById<ItemListings>('itemlistings', id, ['userprofiles']);
    
    if (itemData) {
      setItem(itemData);
      
      // Load category
      if (itemData.category) {
        const categoryData = await BaseCrudService.getById<ItemCategories>('itemcategories', itemData.category);
        setCategory(categoryData);
      }
      
      // Load rarity
      if (itemData.rarity) {
        const rarityData = await BaseCrudService.getById<ItemRarities>('itemrarities', itemData.rarity);
        setRarity(rarityData);
      }
      
      // Get seller from populated userprofiles
      if (itemData.userprofiles && itemData.userprofiles.length > 0) {
        setSeller(itemData.userprofiles[0]);
      }
    }
    
    setLoading(false);
  };

  const handleContactSeller = () => {
    if (!isAuthenticated) {
      actions.login();
      return;
    }
    navigate('/messages', { state: { sellerId: seller?._id, itemName: item?.name } });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-heading text-3xl text-foreground mb-4">Item Not Found</h2>
          <Link to="/browse">
            <Button>Back to Browse</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Back Button */}
      <div className="bg-marble-white border-b border-gold-accent/20 py-4 px-4">
        <div className="max-w-[100rem] mx-auto">
          <Link to="/browse">
            <Button variant="ghost" className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Browse
            </Button>
          </Link>
        </div>
      </div>

      {/* Item Details */}
      <section className="py-12 px-4">
        <div className="max-w-[100rem] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Image Section */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="bg-marble-white rounded-2xl overflow-hidden shadow-xl"
            >
              <div className="aspect-square relative">
                {item.mainImage ? (
                  <Image
                    src={item.mainImage}
                    alt={item.name || 'Item'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10">
                    <span className="font-heading text-9xl text-foreground/20">?</span>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Details Section */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col"
            >
              {/* Rarity Badge */}
              {rarity && (
                <Badge
                  style={{
                    backgroundColor: rarity.displayColor || '#B8860B',
                    color: '#FFFFFF',
                  }}
                  className="font-paragraph text-sm px-4 py-2 w-fit mb-4"
                >
                  {rarity.rarityName}
                </Badge>
              )}

              {/* Title */}
              <h1 className="font-heading text-4xl sm:text-5xl text-foreground mb-4">
                {item.name || 'Unnamed Item'}
              </h1>

              {/* Category */}
              {category && (
                <p className="font-paragraph text-lg text-foreground/60 mb-6">
                  {category.categoryName}
                </p>
              )}

              {/* Description */}
              <div className="bg-marble-white rounded-xl p-6 mb-6 shadow-md">
                <h2 className="font-heading text-2xl text-foreground mb-3">Description</h2>
                <p className="font-paragraph text-base text-foreground/80 leading-relaxed">
                  {item.description || 'No description available for this item.'}
                </p>
              </div>

              {/* Rarity Details */}
              {rarity && rarity.description && (
                <div className="bg-marble-white rounded-xl p-6 mb-6 shadow-md">
                  <h2 className="font-heading text-2xl text-foreground mb-3">Rarity Information</h2>
                  <p className="font-paragraph text-base text-foreground/80 leading-relaxed">
                    {rarity.description}
                  </p>
                  {rarity.rarityLevel !== undefined && (
                    <p className="font-paragraph text-sm text-foreground/60 mt-2">
                      Rarity Level: {rarity.rarityLevel}
                    </p>
                  )}
                </div>
              )}

              {/* Seller Information */}
              {seller && (
                <div className="bg-marble-white rounded-xl p-6 mb-6 shadow-md">
                  <h2 className="font-heading text-2xl text-foreground mb-4">Seller Information</h2>
                  <div className="flex items-center gap-4 mb-4">
                    {seller.profilePicture ? (
                      <Image
                        src={seller.profilePicture}
                        alt={seller.userName || 'Seller'}
                        width={64}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-8 h-8 text-primary" />
                      </div>
                    )}
                    <div>
                      <p className="font-heading text-xl text-foreground">
                        {seller.userName || 'Anonymous Hero'}
                      </p>
                      {seller.userLocation && (
                        <p className="font-paragraph text-sm text-foreground/60">
                          {seller.userLocation}
                        </p>
                      )}
                    </div>
                  </div>
                  {seller.userBio && (
                    <p className="font-paragraph text-sm text-foreground/70 mb-4">
                      {seller.userBio}
                    </p>
                  )}
                  <Link to={`/user/${seller._id}`}>
                    <Button variant="outline" className="w-full">
                      View Seller Profile
                    </Button>
                  </Link>
                </div>
              )}

              {/* Contact Seller Button */}
              <Button
                size="lg"
                className="w-full flex items-center justify-center gap-2"
                onClick={handleContactSeller}
              >
                <MessageSquare className="w-5 h-5" />
                Contact Seller
              </Button>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
