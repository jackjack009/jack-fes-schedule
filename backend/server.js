import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import dateRoutes from './routes/dates.js';
import settingsRoutes from './routes/settings.js';
import { syncGoogleSheets } from './services/sheetSync.js';
import Admin from './models/Admin.js';
import dns from 'dns';

// Fix Node.js DNS resolution bug on Windows where it incorrectly defaults to 127.0.0.1
try {
    const dnsServers = dns.getServers();
    if (dnsServers.length === 1 && dnsServers[0] === '127.0.0.1') {
        dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
    }
} catch (e) {
    console.warn('Failed to set custom DNS servers:', e.message);
}

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

// Trust proxy is required for cookies to work on Render/Heroku
app.set('trust proxy', 1);

// Middleware
app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
}));
app.use(cors({
    origin: [
        'http://localhost:5173',
        'https://jack-fes-schedule.vercel.app',
        'https://www.jackjack.cc',
        'https://jackjack.cc'
    ],
    credentials: true
}));
app.use(express.json({ limit: '100kb' }));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Server is running' });
});

// Database connection and server start
const startServer = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            console.error('❌ FATAL ERROR: MONGODB_URI is not defined in environment variables.');
            process.exit(1);
        }

        if (isProduction && !process.env.SESSION_SECRET) {
            console.error('❌ FATAL ERROR: SESSION_SECRET must be set in production.');
            process.exit(1);
        }

        const adminUsername = process.env.ADMIN_USERNAME;
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!adminUsername || !adminPassword) {
            console.error('❌ FATAL ERROR: ADMIN_USERNAME or ADMIN_PASSWORD is not defined in environment variables.');
            process.exit(1);
        }

        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Configure persistent MongoDB session store
        app.use(session({
            secret: process.env.SESSION_SECRET || 'dev-slot-booking-secret',
            resave: false,
            saveUninitialized: false,
            store: MongoStore.create({
                client: mongoose.connection.getClient(),
                ttl: 24 * 60 * 60 // 24 hours
            }),
            cookie: {
                secure: isProduction,
                sameSite: isProduction ? 'none' : 'lax',
                httpOnly: true,
                maxAge: 24 * 60 * 60 * 1000 // 24 hours
            }
        }));

        // Routes
        app.use('/api/auth', authRoutes);
        app.use('/api/dates', dateRoutes);
        app.use('/api/settings', settingsRoutes);

        // Seed default admin only if it does not exist yet
        const existingAdmin = await Admin.findOne({ username: adminUsername });
        if (!existingAdmin) {
            const defaultAdmin = new Admin({
                username: adminUsername,
                password: adminPassword
            });
            await defaultAdmin.save();
            console.log(`✅ Default admin created (username: ${adminUsername})`);
        } else {
            console.log(`✅ Admin account verified (username: ${adminUsername})`);
        }

        // Start server
        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);

            // Run initial sync after a short delay (5 seconds) to allow the app to fully load
            setTimeout(() => {
                syncGoogleSheets().catch(err => {
                    console.error('❌ Initial Google Sheets sync failed:', err);
                });
            }, 5000);

            // Set up background sync interval (every 5 minutes)
            setInterval(() => {
                syncGoogleSheets().catch(err => {
                    console.error('❌ Background Google Sheets sync failed:', err);
                });
            }, 5 * 60 * 1000);
        });
    } catch (error) {
        console.error('❌ Error starting server:', error);
        process.exit(1);
    }
};

startServer();
