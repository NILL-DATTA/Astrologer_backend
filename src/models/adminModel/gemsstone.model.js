const mongoose = require("mongoose");

const gemstoneSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Gemstone name is required"],
      trim: true
    },

    slug: {
      type: String,
      unique: true,
      trim: true,
      lowercase: true
    },

    hindiName: {
      type: String,
      trim: true,
      default: ""
    },

    planet: {
      type: String,
      required: [true, "Planet is required"],
      trim: true
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true
    },

    description: {
      type: String,
      default: ""
    },

    benefits: [
      {
        type: String,
        trim: true
      }
    ],

    weight: {
      min: {
        type: Number,
        min: 0
      },
      max: {
        type: Number,
        min: 0
      },
      unit: {
        type: String,
        default: "ratti"
      }
    },

    metal: [
      {
        type: String,
        trim: true
      }
    ],

    suitableFor: [
      {
        type: String,
        trim: true
      }
    ],

    image: {
      url: {
        type: String,
        default: ""
      },
      public_id: {
        type: String,
        default: ""
      }
    },

    gallery: [
      {
        url: { type: String },
        public_id: { type: String }
      }
    ],

    price: {
      type: Number,
      min: 0,
      default: 0
    },

    wearingFinger: {
      type: String,
      default: ""
    },

    wearingDay: {
      type: String,
      default: ""
    },

    wearingMantra: {
      type: String,
      default: ""
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    },

    isDeleted: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// INDEXES
gemstoneSchema.index({ name: 1 });
gemstoneSchema.index({ planet: 1 });
gemstoneSchema.index({ category: 1 });
gemstoneSchema.index({ status: 1 });
gemstoneSchema.index({ isDeleted: 1 });

module.exports = mongoose.model("Gemstone", gemstoneSchema);