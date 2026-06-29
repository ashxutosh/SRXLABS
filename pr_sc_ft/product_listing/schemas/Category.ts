import mongoose, { Schema, Document, model, models } from 'mongoose'

export interface ICategory extends Document {
  name: string
  slug: string
}

const CategorySchema = new Schema<ICategory>({
  name: 
  { 
    type: String, 
    required: true, 
    trim: true },
  slug: 
  { type: String, 
    required: true, 
    unique: true, 
    trim: true }
}, { timestamps: true })

export const Category = models.Category || model<ICategory>('Category', CategorySchema)