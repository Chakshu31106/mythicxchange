/**
 * Auto-generated entity types
 * Contains all CMS collection interfaces in a single file 
 */

/**
 * Collection ID: itemcategories
 * Interface for ItemCategories
 */
export interface ItemCategories {
  _id: string;
  _createdDate?: Date;
  _updatedDate?: Date;
  /** @wixFieldType text */
  categoryName?: string;
  /** @wixFieldType text */
  categoryDescription?: string;
  /** @wixFieldType image */
  categoryImage?: string;
  /** @wixFieldType text */
  categorySlug?: string;
  /** @wixFieldType number */
  displayOrder?: number;
  /** @wixFieldType boolean */
  isActive?: boolean;
}


/**
 * Collection ID: itemlistings
 * Interface for ItemListings
 */
export interface ItemListings {
  _id: string;
  _createdDate?: Date;
  _updatedDate?: Date;
  /** @wixFieldType text */
  name?: string;
  /** @wixFieldType image */
  mainImage?: string;
  /** @wixFieldType text */
  description?: string;
  /** @wixFieldType text */
  category?: string;
  /** @wixFieldType text */
  rarity?: string;
  /** @wixFieldType multi_reference */
  userprofiles?: UserProfiles[];
}


/**
 * Collection ID: itemrarities
 * Interface for ItemRarities
 */
export interface ItemRarities {
  _id: string;
  _createdDate?: Date;
  _updatedDate?: Date;
  /** @wixFieldType text */
  rarityName?: string;
  /** @wixFieldType text */
  description?: string;
  /** @wixFieldType number */
  rarityLevel?: number;
  /** @wixFieldType text */
  displayColor?: string;
  /** @wixFieldType boolean */
  isDefault?: boolean;
}


/**
 * Collection ID: userprofiles
 * Interface for UserProfiles
 */
export interface UserProfiles {
  _id: string;
  _createdDate?: Date;
  _updatedDate?: Date;
  /** @wixFieldType multi_reference */
  listeditems?: ItemListings[];
  /** @wixFieldType text */
  userName?: string;
  /** @wixFieldType image */
  profilePicture?: string;
  /** @wixFieldType text */
  userBio?: string;
  /** @wixFieldType text */
  userLocation?: string;
  /** @wixFieldType text */
  contactEmail?: string;
  /** @wixFieldType datetime */
  joinedDate?: Date | string;
}
