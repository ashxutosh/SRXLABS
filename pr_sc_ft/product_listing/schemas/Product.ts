import mongoose, { Schema, Document, model, models } from 'mongoose'

export interface IProduct extends Document {
  name: string
  slug: string
  brand: mongoose.Types.ObjectId
  category: mongoose.Types.ObjectId
  manufacturer: mongoose.Types.ObjectId
  images: string[]
  about: string
  specification: Map<string, string>
  priceRange: { min: number, max: number }
  isActive: boolean
  isFeatured: boolean
  attributeSequence: mongoose.Types.ObjectId[]
  tags: string[]
}

const ProductSchema = new Schema<IProduct>({
  name: 
  { 
    type: String, 
    required: true, 
    trim: true },
  slug: 
  { 
    type: String, 
    required: true, 
    unique: true, 
    trim: true },
  brand: 
  { 
    type: Schema.Types.ObjectId, 
    ref: 'Brand', 
    required: true },
  category: 
  { 
    type: Schema.Types.ObjectId, 
    ref: 'Category', 
    required: true },
  manufacturer: 
  { 
    type: Schema.Types.ObjectId, 
    ref: 'Manufacturer', 
    required: true },
  images: [String],
  tags: [String],
  about: 
  { 
    type: String, 
    required: true },
  specification: 
  { 
    type: Schema.Types.Map, 
    of: String },
  priceRange: 
  {
    min: 
    { 
        type: Number, 
        required: true },
    max: 
    { 
        type: Number, 
        required: true }
  },
  isActive: 
  { type: Boolean,
     default: true },
  isFeatured: 
  { type: Boolean, 
    default: false },
  attributeSequence: 
  [{
     type: Schema.Types.ObjectId, 
    ref: 'Attribute' }]
}, { timestamps: true })

export const Product = models.Product || model<IProduct>('Product', ProductSchema)