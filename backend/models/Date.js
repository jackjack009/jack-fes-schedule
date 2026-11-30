import mongoose from 'mongoose';

const slotSchema = new mongoose.Schema({
  time: {
    type: String,
    required: true
  },
  available: {
    type: Boolean,
    default: true
  }
});

const dateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  location: {
    type: String,
    default: ''
  },
  note: {
    type: String,
    default: ''
  },
  fullSlot: {
    type: Boolean,
    default: false
  },
  fullSlotMessage: {
    type: String,
    default: ''
  },
  order: {
    type: Number,
    required: true
  },
  slots: [slotSchema]
}, {
  timestamps: true
});

// Generate 15-minute slots from startHour to endHour (defaults: 10 AM to 6 PM = 32 slots)
dateSchema.methods.generateSlots = function(
  startHour = parseInt(process.env.SLOT_START_HOUR, 10) || 10,
  endHour = parseInt(process.env.SLOT_END_HOUR, 10) || 18
) {
  const safeStart = Math.max(0, Math.min(22, startHour));
  const safeEnd = Math.max(safeStart + 1, Math.min(24, endHour));
  const slots = [];

  for (let hour = safeStart; hour < safeEnd; hour++) {
    for (let minute = 0; minute < 60; minute += 15) {
      const period = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour === 0 ? 12 : (hour > 12 ? hour - 12 : hour);
      const timeString = `${displayHour}:${minute.toString().padStart(2, '0')} ${period}`;

      slots.push({
        time: timeString,
        available: true
      });
    }
  }

  this.slots = slots;
  return this;
};

const Date = mongoose.model('Date', dateSchema);

export default Date;
