const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true, 
    trim: true 
  },
  status: { 
    type: String, 
    enum: ['Pending', 'Completed'], 
    default: 'Pending' 
  },
  priority: { 
    type: String, 
    enum: ['High', 'Medium', 'Low'], 
    default: 'Medium' 
  },
  dueDate: { 
    type: Date, 
    required: true 
  },
  assignedTo: { 
    type: String, 
    required: true 
  }, // Name of the Member (Candidate)
  assignedBy: { 
    type: String 
  }  // Name of the Admin who created it
}, { timestamps: true }); // Automatically adds createdAt and updatedAt

module.exports = mongoose.model('Task', TaskSchema);