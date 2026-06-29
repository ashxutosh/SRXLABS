import mongoose, { Schema, Document, models, model } from 'mongoose'

export interface IBrand extends Document {
  name: string
  slug: string
  category: mongoose.Types.ObjectId
  manufacturer: mongoose.Types.ObjectId, 
  logo: string
  tagline: string
  website: string
  about: string
}

const BrandSchema = new Schema<IBrand>({
  name: {
    type: String,
    required: [true, 'Brand name is required'],
    trim: true,
  },
  slug: {
    type: String,
    required: [true, 'Brand slug is required'],
    unique: true,
    trim: true,
    lowercase: true
  },
  category: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category reference is required']
  },
  manufacturer: {
    type: Schema.Types.ObjectId,
    ref: 'Manufacturer',
    required: [true, 'Manufacturer reference is required']
  },
  logo: {
    type: String,
    required: [true, 'Brand logo image path is required']
  },
  tagline: {
    type: String,
    trim: true
  },
  website: {
    type: String,
    trim: true
  },
  about: {
    type: String,
    trim: true
  }
}, { 
  timestamps: true 
})

export const Brand = models.Brand || model<IBrand>('Brand', BrandSchema)