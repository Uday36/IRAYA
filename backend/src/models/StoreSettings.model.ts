import mongoose, { Document, Schema, Model } from 'mongoose';

interface IShippingRate {
  name: string;
  minAmount: number;
  maxAmount: number;
  rate: number;
}

export interface ICategoryShowcaseItem {
  title: string;
  subtitle?: string;
  imageUrl: string;
  imagePublicId?: string;
  link: string;
}

export interface IHomepageCMS {
  hero: {
    eyebrow?: string;
    heading: string;
    subheading?: string;
    mediaType?: 'image' | 'video';
    desktopImageUrl: string;
    desktopImagePublicId?: string;
    mobileImageUrl?: string;
    mobileImagePublicId?: string;
    videoUrl?: string;
    videoPublicId?: string;
    videoPosterUrl?: string;
    primaryCtaLabel: string;
    primaryCtaLink: string;
    secondaryCtaLabel?: string;
    secondaryCtaLink?: string;
  };
  featuredSection: {
    eyebrow?: string;
    heading: string;
    subheading?: string;
    viewAllLabel?: string;
    viewAllLink?: string;
  };
  categoryShowcase: ICategoryShowcaseItem[];
  promotionalSection: {
    enabled: boolean;
    eyebrow?: string;
    heading?: string;
    description?: string;
    mediaType?: 'image' | 'video';
    imageUrl?: string;
    imagePublicId?: string;
    videoUrl?: string;
    videoPublicId?: string;
    videoPosterUrl?: string;
    ctaLabel?: string;
    ctaLink?: string;
  };
  editorialSection: {
    eyebrow?: string;
    heading: string;
    body: string;
    imageUrl?: string;
    imagePublicId?: string;
    ctaLabel?: string;
    ctaLink?: string;
  };
  newsletterSection: {
    enabled: boolean;
    heading: string;
    subheading?: string;
    buttonLabel: string;
  };
}

export interface IStoreSettings {
  singletonKey: string;
  announcementBar: {
    enabled: boolean;
    text?: string;
    link?: string;
    bgColor: string;
    textColor: string;
  };
  homepage: IHomepageCMS;
  socialLinks: {
    instagram?: string;
    facebook?: string;
    twitter?: string;
    pinterest?: string;
    youtube?: string;
  };
  currency: string;
  currencySymbol: string;
  shippingRates: IShippingRate[];
  freeShippingAbove?: number;
  emailConfig: {
    fromName: string;
    fromEmail: string;
  };
  metaTitle?: string;
  metaDescription?: string;
  updatedAt: Date;
}

export interface IStoreSettingsDocument extends Omit<IStoreSettings, '_id'>, Document {}

const storeSettingsSchema = new Schema<IStoreSettingsDocument>(
  {
    singletonKey: { type: String, default: 'default', unique: true },
    announcementBar: {
      enabled: { type: Boolean, default: false },
      text: { type: String, default: '' },
      link: { type: String, default: '' },
      bgColor: { type: String, default: '#242321' },
      textColor: { type: String, default: '#F7F5F0' },
    },
    homepage: {
      hero: {
        eyebrow: { type: String, default: 'Contemporary Fashion' },
        heading: { type: String, default: 'Form & Poise' },
        subheading: {
          type: String,
          default: 'Refined silhouettes for women and men, crafted for the modern wardrobe.',
        },
        mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
        desktopImageUrl: { type: String, default: '' },
        desktopImagePublicId: { type: String, default: '' },
        mobileImageUrl: { type: String, default: '' },
        mobileImagePublicId: { type: String, default: '' },
        videoUrl: { type: String, default: '' },
        videoPublicId: { type: String, default: '' },
        videoPosterUrl: { type: String, default: '' },
        primaryCtaLabel: { type: String, default: 'Shop Women' },
        primaryCtaLink: { type: String, default: '/women' },
        secondaryCtaLabel: { type: String, default: 'Shop Men' },
        secondaryCtaLink: { type: String, default: '/men' },
      },
      featuredSection: {
        eyebrow: { type: String, default: 'Curated Selection' },
        heading: { type: String, default: 'Featured Pieces' },
        subheading: { type: String, default: '' },
        viewAllLabel: { type: String, default: 'View All Products' },
        viewAllLink: { type: String, default: '/shop' },
      },
      categoryShowcase: {
        type: [
          {
            title: { type: String, required: true },
            subtitle: { type: String, default: '' },
            imageUrl: { type: String, default: '' },
            imagePublicId: { type: String, default: '' },
            link: { type: String, required: true },
          },
        ],
        default: [
          { title: 'Women', subtitle: 'Tailored & Fluid', imageUrl: '', link: '/women' },
          { title: 'Men', subtitle: 'Structured Essentials', imageUrl: '', link: '/men' },
          { title: 'Accessories', subtitle: 'Finishing Touches', imageUrl: '', link: '/accessories' },
        ],
      },
      promotionalSection: {
        enabled: { type: Boolean, default: false },
        eyebrow: { type: String, default: '' },
        heading: { type: String, default: '' },
        description: { type: String, default: '' },
        mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
        imageUrl: { type: String, default: '' },
        imagePublicId: { type: String, default: '' },
        videoUrl: { type: String, default: '' },
        videoPublicId: { type: String, default: '' },
        videoPosterUrl: { type: String, default: '' },
        ctaLabel: { type: String, default: 'Explore Collection' },
        ctaLink: { type: String, default: '/collections' },
      },
      editorialSection: {
        eyebrow: { type: String, default: 'The House' },
        heading: { type: String, default: 'Quiet Precision' },
        body: {
          type: String,
          default:
            'IRAYA approaches contemporary dressing through clean proportions, considered fabrics, and an understated palette designed to endure beyond a single season.',
        },
        imageUrl: { type: String, default: '' },
        imagePublicId: { type: String, default: '' },
        ctaLabel: { type: String, default: 'Discover IRAYA' },
        ctaLink: { type: String, default: '/about' },
      },
      newsletterSection: {
        enabled: { type: Boolean, default: true },
        heading: { type: String, default: 'Stay Informed' },
        subheading: {
          type: String,
          default: 'Receive updates on new arrivals and seasonal releases.',
        },
        buttonLabel: { type: String, default: 'Subscribe' },
      },
    },
    socialLinks: {
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      twitter: { type: String, default: '' },
      pinterest: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
    currency: { type: String, default: 'INR' },
    currencySymbol: { type: String, default: '₹' },
    shippingRates: [
      {
        name: { type: String, required: true },
        minAmount: { type: Number, required: true },
        maxAmount: { type: Number, required: true },
        rate: { type: Number, required: true },
      },
    ],
    freeShippingAbove: { type: Number },
    emailConfig: {
      fromName: { type: String, default: 'IRAYA' },
      fromEmail: { type: String, default: 'noreply@iraya.in' },
    },
    metaTitle: { type: String, default: 'IRAYA — Contemporary Fashion' },
    metaDescription: {
      type: String,
      default: 'Contemporary fashion for women and men.',
    },
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
  }
);

const StoreSettings: Model<IStoreSettingsDocument> = mongoose.model<IStoreSettingsDocument>(
  'StoreSettings',
  storeSettingsSchema
);
export default StoreSettings;
