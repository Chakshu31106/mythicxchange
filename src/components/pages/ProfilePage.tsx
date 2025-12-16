import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useMember } from '@/integrations';
import { BaseCrudService } from '@/integrations';
import { UserProfiles, ItemListings } from '@/entities';
import { Image } from '@/components/ui/image';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { User, Mail, MapPin, Calendar, Package } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ProfilePage() {
  const { member } = useMember();
  const [userProfile, setUserProfile] = useState<UserProfiles | null>(null);
  const [userListings, setUserListings] = useState<ItemListings[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, [member]);

  const loadProfile = async () => {
    if (!member?.loginEmail) {
      setLoading(false);
      return;
    }

    setLoading(true);

    // Find user profile by email
    const { items: profiles } = await BaseCrudService.getAll<UserProfiles>('userprofiles');
    const profile = profiles.find((p) => p.contactEmail === member.loginEmail);

    if (profile) {
      setUserProfile(profile);
      
      // Load user's listings
      const { items: allListings } = await BaseCrudService.getAll<ItemListings>('itemlistings', ['userprofiles']);
      const myListings = allListings.filter((listing) => 
        listing.userprofiles?.some((u) => u._id === profile._id)
      );
      setUserListings(myListings);
    }

    setLoading(false);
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
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-marble-white rounded-2xl p-8 shadow-xl"
          >
            <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
              {/* Profile Picture */}
              <div className="flex-shrink-0">
                {userProfile?.profilePicture || member?.profile?.photo?.url ? (
                  <Image
                    src={userProfile?.profilePicture || member?.profile?.photo?.url || ''}
                    alt="Profile"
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
                  {userProfile?.userName || member?.profile?.nickname || 'Hero'}
                </h1>
                
                <div className="flex flex-col gap-2 mt-4">
                  {member?.loginEmail && (
                    <div className="flex items-center gap-2 text-foreground/70 justify-center md:justify-start">
                      <Mail className="w-4 h-4" />
                      <span className="font-paragraph text-sm">{member.loginEmail}</span>
                    </div>
                  )}
                  
                  {userProfile?.userLocation && (
                    <div className="flex items-center gap-2 text-foreground/70 justify-center md:justify-start">
                      <MapPin className="w-4 h-4" />
                      <span className="font-paragraph text-sm">{userProfile.userLocation}</span>
                    </div>
                  )}
                  
                  {userProfile?.joinedDate && (
                    <div className="flex items-center gap-2 text-foreground/70 justify-center md:justify-start">
                      <Calendar className="w-4 h-4" />
                      <span className="font-paragraph text-sm">
                        Joined {new Date(userProfile.joinedDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>

                {userProfile?.userBio && (
                  <p className="font-paragraph text-base text-foreground/80 mt-4 max-w-2xl">
                    {userProfile.userBio}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* My Listings Section */}
      <section className="py-12 px-4">
        <div className="max-w-[100rem] mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-heading text-3xl text-foreground flex items-center gap-3">
              <Package className="w-8 h-8 text-primary" />
              My Listings
            </h2>
            <Link to="/my-listings">
              <Button>Manage Listings</Button>
            </Link>
          </div>

          {userListings.length === 0 ? (
            <div className="bg-marble-white rounded-xl p-12 text-center shadow-md">
              <p className="font-paragraph text-lg text-foreground/60 mb-4">
                You haven't listed any items yet.
              </p>
              <Link to="/my-listings">
                <Button>Create Your First Listing</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {userListings.map((listing) => (
                <Link key={listing._id} to={`/item/${listing._id}`}>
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
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
