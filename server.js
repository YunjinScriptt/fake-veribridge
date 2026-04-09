require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// MongoDB connection
const mongoUri = process.env.MONGODB_URI || 'mongodb+srv://cluster:<db_password>@kariela.7n55hon.mongodb.net/veribridge?appName=kariela';
mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Define schema
const linkSchema = new mongoose.Schema({
    verifyCode: { type: String, unique: true, required: true },
    targetUrl: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const Link = mongoose.model('Link', linkSchema);

// Main generator page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API to generate verification link
app.post('/api/generate', async (req, res) => {
    const { url } = req.body;
    
    if (!url) {
        return res.status(400).json({ error: 'No URL provided', success: false });
    }
    
    // Generate 12 random digits for the verify code
    const verifyCode = Math.floor(100000000000 + Math.random() * 900000000000).toString();
    
    // Get the base URL
    const baseUrl = process.env.VERCEL_URL 
        ? `https://${process.env.VERCEL_URL}`
        : `http://localhost:${process.env.PORT || 3000}`;
    
    const generatedLink = `${baseUrl}/verify=${verifyCode}`;
    
    try {
        // Save to database
        const newLink = new Link({
            verifyCode,
            targetUrl: url
        });
        await newLink.save();
        
        console.log(`[Server] Generated link for: ${url}`);
        console.log(`[Server] Verification code: ${verifyCode}`);
        
        res.json({
            success: true,
            originalUrl: url,
            generatedUrl: generatedLink,
            verifyCode: verifyCode
        });
    } catch (err) {
        console.error('Error saving link:', err);
        res.status(500).json({ error: 'Failed to generate link', success: false });
    }
});

// Dynamic route for /verify=XXXXXXXXXXXX
app.get('/verify=:code', async (req, res) => {
    const code = req.params.code;
    
    try {
        const linkData = await Link.findOne({ verifyCode: code });
        
        // Read the verify.html template
        const htmlPath = path.join(__dirname, 'public', 'verify.html');
        
        if (!fs.existsSync(htmlPath)) {
            return res.status(404).send('Verification page not found.');
        }
        
        let html = fs.readFileSync(htmlPath, 'utf8');
        
        // Get the target URL (what the user entered)
        const targetUrl = linkData?.targetUrl || 'https://www.roblox.com';
        
        // Replace placeholders
        html = html.replace(/\{\{VERIFY_CODE\}\}/g, code);
        html = html.replace(/\{\{TARGET_URL\}\}/g, targetUrl);
        
        console.log(`[Server] Serving verification page for code: ${code}`);
        console.log(`[Server] Iframe will load: ${targetUrl}`);
        
        res.setHeader('Content-Type', 'text/html');
        res.send(html);
    } catch (err) {
        console.error('Error fetching link:', err);
        res.status(500).send('Server error');
    }
});

// API to get link data
app.get('/api/link/:code', async (req, res) => {
    const code = req.params.code;
    
    try {
        const linkData = await Link.findOne({ verifyCode: code });
        
        if (linkData) {
            res.json({ success: true, ...linkData.toObject() });
        } else {
            res.json({ success: false, error: 'Invalid verification link' });
        }
    } catch (err) {
        console.error('Error fetching link:', err);
        res.status(500).json({ success: false, error: 'Server error' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

module.exports = app;
