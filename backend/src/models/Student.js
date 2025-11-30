const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema(
  {
    total: { type: Number, required: true },
    paid: { type: Number, required: true, default: 0 },
    dueDate: { type: Date },
  },
  { _id: false }
);

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    rollNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    course: {
      type: String,
      required: true,
      trim: true,
    },
    batch: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    joinDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'completed'],
      default: 'active',
    },
    fee: feeSchema,
  },
  {
    timestamps: true,
  }
);

studentSchema.virtual('feeBalance').get(function feeBalance() {
  if (!this.fee) return 0;
  return this.fee.total - this.fee.paid;
});

module.exports = mongoose.model('Student', studentSchema);