import mongoose, { Schema, Document, model, models } from 'mongoose'

export interface IManufacturer extends Document {
  name: string
  slug:string
  shortName: string
  category: mongoose.Types.ObjectId
  logo: string
  description?: string
  website?: string
  country: string
  contactEmail?: string
  contactPhone?: string
  address?: string
  establishedYear?: number
  certifications: string[]
}

const ManufacturerSchema = new Schema<IManufacturer>({
  name: { 
    type: String, 
    required:true,
    trim: true 
  },
  slug:{
    type:String,
    required:true,
  },
  shortName: { 
    type: String, 
    required:true,
    unique: true, 
    trim: true,
    uppercase: true 
  },
  category: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
    required:true,
  },
  logo: { 
    type: String, 
    required:true,
  },
  description: { 
    type: String, 
    trim: true 
  },
  website: { 
    type: String, 
    trim: true,
    validate: {
      validator: (v: string) => !v || /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/.test(v),
      message: 'Please enter a valid website URL'
    }
  },
  country: { 
    type: String, 
    required:true,
    default: 'India',
    trim: true 
  },
  contactEmail: { 
    type: String, 
    trim: true, 
    lowercase: true 
  },
  contactPhone: { 
    type: String, 
    trim: true 
  },
  address: { 
    type: String, 
    trim: true 
  },
  establishedYear: { 
    type: Number,
    min: [1700, 'Year must be realistic'],
    max: [2026, 'Year cannot be in the future'] 
  },
  certifications: [{ 
    type: String, 
    trim: true 
  }]
}, { 
  timestamps: true 
})

export const Manufacturer = models.Manufacturer || model<IManufacturer>('Manufacturer', ManufacturerSchema)