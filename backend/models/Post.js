const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
    content: String,
    scheduledAt: Date,
    status: { type: String, default: 'pending' },
});

module.exports = mongoose.model('Post', PostSchema);
