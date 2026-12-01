import mongoose, { Schema, Document } from 'mongoose';

export interface IDestination extends Document {
    name: string;
    location: { city: string; country: string };
    images: string[];
    description: string;
    price: { amount: number; currency: string; per: string };
    rating: { average: number; count: number };
    category: string[];
}

const DestinationSchema: Schema = new Schema({
    name: { type: String, required: true },
    location: {
        city: { type: String, required: true },
        country: { type: String, required: true }
    },
    images: [{ type: String }],
    description: { type: String, required: true },
    price: {
        amount: { type: Number, required: true },
        currency: { type: String, default: 'USD' },
        per: { type: String, default: 'night' }
    },
    rating: {
        average: { type: Number, default: 0 },
        count: { type: Number, default: 0 }
    },
    category: [{ type: String }]
}, {
    timestamps: true,
    toJSON: { virtuals: true },    // This tells Mongoose to include virtuals when sending JSON
    toObject: { virtuals: true }   // This tells Mongoose to include virtuals when converting to objects
});

// This creates a virtual field 'id' that mirrors '_id' as a string
DestinationSchema.virtual('id').get(function (this: any) {
    return this._id.toHexString();
});

export const Destination = mongoose.model<IDestination>('Destination', DestinationSchema);