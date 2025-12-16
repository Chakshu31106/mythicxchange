import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useMember } from '@/integrations';
import { BaseCrudService } from '@/integrations';
import { UserProfiles, ItemListings, ItemCategories, ItemRarities } from '@/entities';
import { Image } from '@/components/ui/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Edit } from 'lucide-react';
import { motion } from 'framer-motion';

export default function MyListingsPage() {
  const { member } = useMember();
  const [userProfile, setUserProfile] = useState<UserProfiles | null>(null);
  const [myListings, setMyListings] = useState<ItemListings[]>([]);
  const [categories, setCategories] = useState<ItemCategories[]>([]);
  const [rarities, setRarities] = useState<ItemRarities[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ItemListings | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    rarity: '',
    mainImage: '',
  });

  useEffect(() => {
    loadData();
  }, [member]);

  const loadData = async () => {
    if (!member?.loginEmail) {
      setLoading(false);
      return;
    }

    setLoading(true);

    // Load categories and rarities
    const [categoriesData, raritiesData] = await Promise.all([
      BaseCrudService.getAll<ItemCategories>('itemcategories'),
      BaseCrudService.getAll<ItemRarities>('itemrarities'),
    ]);
    setCategories(categoriesData.items);
    setRarities(raritiesData.items);

    // Find user profile
    const { items: profiles } = await BaseCrudService.getAll<UserProfiles>('userprofiles');
    const profile = profiles.find((p) => p.contactEmail === member.loginEmail);

    if (profile) {
      setUserProfile(profile);
      
      // Load user's listings
      const { items: allListings } = await BaseCrudService.getAll<ItemListings>('itemlistings', ['userprofiles']);
      const listings = allListings.filter((listing) => 
        listing.userprofiles?.some((u) => u._id === profile._id)
      );
      setMyListings(listings);
    }

    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!userProfile) return;

    if (editingItem) {
      // Update existing item
      await BaseCrudService.update<ItemListings>('itemlistings', {
        _id: editingItem._id,
        name: formData.name,
        description: formData.description,
        category: formData.category,
        rarity: formData.rarity,
        mainImage: formData.mainImage,
      });
    } else {
      // Create new item
      await BaseCrudService.create(
        'itemlistings',
        {
          _id: crypto.randomUUID(),
          name: formData.name,
          description: formData.description,
          category: formData.category,
          rarity: formData.rarity,
          mainImage: formData.mainImage,
        },
        { userprofiles: [userProfile._id] }
      );
    }

    // Reset form and reload
    setFormData({ name: '', description: '', category: '', rarity: '', mainImage: '' });
    setEditingItem(null);
    setDialogOpen(false);
    loadData();
  };

  const handleEdit = (item: ItemListings) => {
    setEditingItem(item);
    setFormData({
      name: item.name || '',
      description: item.description || '',
      category: item.category || '',
      rarity: item.rarity || '',
      mainImage: item.mainImage || '',
    });
    setDialogOpen(true);
  };

  const handleDelete = async (itemId: string) => {
    if (confirm('Are you sure you want to delete this listing?')) {
      await BaseCrudService.delete('itemlistings', itemId);
      loadData();
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setEditingItem(null);
    setFormData({ name: '', description: '', category: '', rarity: '', mainImage: '' });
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
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h1 className="font-heading text-4xl sm:text-5xl text-foreground mb-2">
                My Listings
              </h1>
              <p className="font-paragraph text-lg text-foreground/70">
                Manage your mythic treasures and create new listings
              </p>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="flex items-center gap-2" onClick={() => handleDialogClose()}>
                  <Plus className="w-5 h-5" />
                  Create Listing
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="font-heading text-2xl">
                    {editingItem ? 'Edit Listing' : 'Create New Listing'}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6 mt-4">
                  <div>
                    <Label htmlFor="name" className="font-paragraph text-sm font-semibold">
                      Item Name *
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      placeholder="e.g., Sword of Olympus"
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="category" className="font-paragraph text-sm font-semibold">
                      Category *
                    </Label>
                    <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat._id} value={cat._id}>
                            {cat.categoryName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="rarity" className="font-paragraph text-sm font-semibold">
                      Rarity *
                    </Label>
                    <Select value={formData.rarity} onValueChange={(value) => setFormData({ ...formData, rarity: value })}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Select rarity" />
                      </SelectTrigger>
                      <SelectContent>
                        {rarities.map((rar) => (
                          <SelectItem key={rar._id} value={rar._id}>
                            {rar.rarityName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="mainImage" className="font-paragraph text-sm font-semibold">
                      Image URL
                    </Label>
                    <Input
                      id="mainImage"
                      value={formData.mainImage}
                      onChange={(e) => setFormData({ ...formData, mainImage: e.target.value })}
                      placeholder="https://example.com/image.jpg"
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="description" className="font-paragraph text-sm font-semibold">
                      Description *
                    </Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      required
                      placeholder="Describe your item in detail..."
                      rows={5}
                      className="mt-2"
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button type="submit" className="flex-1">
                      {editingItem ? 'Update Listing' : 'Create Listing'}
                    </Button>
                    <Button type="button" variant="outline" onClick={handleDialogClose}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </section>

      {/* Listings Grid */}
      <section className="py-12 px-4">
        <div className="max-w-[100rem] mx-auto">
          {myListings.length === 0 ? (
            <div className="bg-marble-white rounded-xl p-12 text-center shadow-md">
              <p className="font-paragraph text-lg text-foreground/60 mb-4">
                You haven't created any listings yet.
              </p>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={() => handleDialogClose()}>Create Your First Listing</Button>
                </DialogTrigger>
              </Dialog>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {myListings.map((listing, index) => (
                <motion.div
                  key={listing._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  className="bg-marble-white rounded-xl overflow-hidden shadow-lg"
                >
                  <Link to={`/item/${listing._id}`}>
                    <div className="aspect-square relative bg-secondary/10">
                      {listing.mainImage ? (
                        <Image
                          src={listing.mainImage}
                          alt={listing.name || 'Item'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="font-heading text-4xl text-foreground/20">?</span>
                        </div>
                      )}
                    </div>
                  </Link>
                  <div className="p-4">
                    <h3 className="font-heading text-lg text-foreground line-clamp-1 mb-2">
                      {listing.name || 'Unnamed Item'}
                    </h3>
                    <p className="font-paragraph text-sm text-foreground/60 line-clamp-2 mb-4">
                      {listing.description || 'No description'}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 flex items-center justify-center gap-2"
                        onClick={() => handleEdit(listing)}
                      >
                        <Edit className="w-4 h-4" />
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="flex items-center justify-center"
                        onClick={() => handleDelete(listing._id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
