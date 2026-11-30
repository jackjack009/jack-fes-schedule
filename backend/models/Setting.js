import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema({
    key: {
        type: String,
        required: true,
        unique: true,
        default: 'site'
    },
    designStyle: {
        type: String,
        enum: ['bento', 'editorial'],
        default: 'bento'
    },
    themeConfigs: {
        type: mongoose.Schema.Types.Mixed,
        default: () => ({})
    },
    siteContent: {
        type: mongoose.Schema.Types.Mixed,
        default: () => ({})
    }
}, {
    timestamps: true,
    minimize: false
});

const Setting = mongoose.model('Setting', settingSchema);

export default Setting;
