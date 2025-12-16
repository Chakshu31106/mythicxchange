import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useMember } from '@/integrations';
import { BaseCrudService } from '@/integrations';
import { UserProfiles, ItemListings } from '@/entities';
import { Image } from '@/components/ui/image';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { User, Mail, MapPin, Calendar, MessageSquare, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function UserProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, actions } = useMember();
  const [userProfile, setUserProfile] = useState<UserProfiles | null>(null);
  const [userListings, setUserListings] = useState<ItemListings[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadUserProfile();
    }
  }, [id]);

  const loadUserProfile = async () => {
    if (!id) return;

    setLoading(true);

    const profile = await BaseCrudService.getById<UserProfiles>('userprofiles', id);
    
    if (profile) {
      setUserProfile(profile);
      
      // Load user's listings
      const { items: allListings } = await BaseCrudService.getAll<ItemListings>('itemlistings', ['userprofiles']);
      const listings = allListings.filter((listing) => 
        listing.userprofiles?.some((u) => u._id === id)
      );
      setUserListings(listings);
    }

    setLoading(false);
  };

  const handleContactUser = () => {
    if (!isAuthenticated) {
      actions.login();
      return;
    }
    navigate('/messages', { state: { sellerId: id } });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-heading text-3xl text-foreground mb-4">User Not Found</h2>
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
          <Button variant="ghost" onClick={() => navigate(-1)} className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </div>
      </div>

      {/* Profile Header */}
      <section className="bg-gradient-to-r from-primary/20 via-secondary/20 to-primary/20 py-16 px-4">
        <div className="max-w-[100rem] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-marble-white rounded-2xl p-8 shadow-xl"
          >
            <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
              {/* Profile Picture */}
              <div className="flex-shrink-0">
                {userProfile.profilePicture ? (
                  <Image
                    src={userProfile.profilePicture}
                    alt={userProfile.userName || 'User'}
                    width={128}
                    className="w-32 h-32 rounded-full object-cover shadow-lg"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center shadow-lg">
                    <User className="w-16 h-16 text-primary" />
                  </div>
                )}
              </div>

              {/* Profile Info */}
              <div className="flex-1 text-center md:text-left">
                <h1 className="font-heading text-4xl text-foreground mb-2">
                  {userProfile.userName || 'Anonymous Hero'}
                </h1>
                
                <div className="flex flex-col gap-2 mt-4">
                  {userProfile.contactEmail && (
                    <div className="flex items-center gap-2 text-foreground/70 justify-center md:justify-start">
                      <Mail className="w-4 h-4" />
                      <span className="font-paragraph text-sm">{userProfile.contactEmail}</span>
                    </div>
                  )}
                  
                  {userProfile.userLocation && (
                    <div className="flex items-center gap-2 text-foreground/70 justify-center md:justify-start">
                      <MapPin className="w-4 h-4" />
                      <span className="font-paragraph text-sm">{userProfile.userLocation}</span>
                    </div>
                  )}
                  
                  {userProfile.joinedDate && (
                    <div className="flex items-center gap-2 text-foreground/70 justify-center md:justify-start">
                      <Calendar className="w-4 h-4" />
                      <span className="font-paragraph text-sm">
                        Joined {new Date(userProfile.joinedDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>

                {userProfile.userBio && (
                  <p className="font-paragraph text-base text-foreground/80 mt-4 max-w-2xl">
                    {userProfile.userBio}
                  </p>
                )}

                <Button
                  size="lg"
                  className="mt-6 flex items-center gap-2"
                  onClick={handleContactUser}
                >
                  <MessageSquare className="w-5 h-5" />
                  Send Message
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* User's Listings */}
      <section className="py-12 px-4">
        <div className="max-w-[100rem] mx-auto">
          <h2 className="font-heading text-3xl text-foreground mb-8">
            {userProfile.userName || 'User'}'s Listings
          </h2>

          {userListings.length === 0 ? (
            <div className="bg-marble-white rounded-xl p-12 text-center shadow-md">
              <p className="font-paragraph text-lg text-foreground/60">
                This user hasn't listed any items yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {userListings.map((listing, index) => (
                <motion.div
                  key={listing._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                >
                  <Link to={`/item/${listing._id}`}>
                    <div className="bg-marble-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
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
                      <div className="p-4">
                        <h3 className="font-heading text-lg text-foreground line-clamp-1">
                          {listing.name || 'Unnamed Item'}
                        </h3>
                        <p className="font-paragraph text-sm text-foreground/60 line-clamp-2 mt-1">
                          {listing.description || 'No description'}
                        </p>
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
