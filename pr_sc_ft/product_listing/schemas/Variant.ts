import mongoose, { Schema, Document, model, models } from 'mongoose'

export interface IVariant extends Document {
  sku: string
  combination: Map<string, string>
  products: mongoose.Types.ObjectId[]
  isActive: boolean
}

const VariantSchema = new Schema<IVariant>({
  sku: 
  { 
    type: String,
    required: true, 
    unique: true, 
    trim: true, 
    uppercase: true },
  combination: 
  { 
    type: Schema.Types.Map, 
    of: String, 
    required: true },
  isActive: 
  { 
    type: Boolean, 
    default: true },
  products: 
  [
    { 
        type: Schema.Types.ObjectId, 
        ref: 'Product' 
    }
] 
}, { timestamps: true })

export const Variant = models.Variant || model<IVariant>('Variant', VariantSchema)