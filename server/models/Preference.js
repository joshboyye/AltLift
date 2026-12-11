import mongoose from "mongoose"

const preferenceSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },

    equipment: [{
        type: String,
        enum: [
            'barbell',
            'dumbbells',
            'ez bar',
            'kettlebell',
            'cable',
            'machine',
            'bodyweight',
            'bench',
            'pull up bar',
            'ab wheel',
            'resistance band'
        ]
    }],

    avoidPatterns: [{
        type: String,
        enum: [
            'Horizontal push',
            'Vertical push',
            'Horizontal pull',
            'Vertical pull',
            'Squat',
            'Hinge',
            'Lunge',
            'Carry',
            'Core',
            'Isolation'
        ]
    }]

}, { timestamps: true })

const Preference = mongoose.model(
    "Preference",
    preferenceSchema
)

export default Preference