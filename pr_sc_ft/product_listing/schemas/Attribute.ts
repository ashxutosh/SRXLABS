import mongoose,{Schema ,Document ,model ,models} from "mongoose"

export interface IAttribute extends Document{
    name:string
    slug:string
    unit?:string | null
    options:string[]
}


const AttributeSchema = new Schema<IAttribute>({
    name:{
        type:String,
        required:true,
        trim:true
    },
    slug:{
        type:String,
        required:true,
        trim:true,
        unique:true
    },
    unit:{
        type:String,
        default:null
    },
    options:[
            {
                type:String,
                required:true
            
            }
        ]
})

export const Attribute= models.Attribute || model<IAttribute>('Attribute',AttributeSchema)