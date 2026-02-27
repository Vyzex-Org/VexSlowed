// Node.js backend server
const express = require('express');
const cors = require('cors');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const moment = require('moment');

const app = express();
const PORT = process.env.PORT || 5002;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sample data
let users = [
    { id: 1, name: 'Alice Johnson', email: 'alice@example.com' },
    { id: 2, name: 'Bob Smith', email: 'bob@example.com' },
    { id: 3, name: 'Carol Davis', email: 'carol@example.com' }
];

// Routes
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to the Node.js backend service!',
        timestamp: moment().toISOString(),
        language: 'JavaScript',
        runtime: 'Node.js'
    });
});

app.get('/api/nodejs/status', (req, res) => {
    res.json({
        status: 'running',
        language: 'JavaScript',
        framework: 'Express.js',
        version: process.version,
        uptime: process.uptime(),
        timestamp: moment().toISOString()
    });
});

// Get all users
app.get('/api/users', (req, res) => {
    res.json(users);
});

// Get user by ID
app.get('/api/users/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const user = users.find(u => u.id === id);
    
    if (user) {
        res.json(user);
    } else {
        res.status(404).json({ error: 'User not found' });
    }
});

// Create new user
app.post('/api/users', (req, res) => {
    const { name, email } = req.body;
    
    if (!name || !email) {
        return res.status(400).json({ error: 'Name and email are required' });
    }
    
    const newUser = {
        id: Math.max(...users.map(u => u.id)) + 1,
        name,
        email
    };
    
    users.push(newUser);
    res.status(201).json(newUser);
});

// Update user
app.put('/api/users/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const userIndex = users.findIndex(u => u.id === id);
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    const { name, email } = req.body;
    users[userIndex] = { ...users[userIndex], name, email };
    res.json(users[userIndex]);
});

// Delete user
app.delete('/api/users/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const userIndex = users.findIndex(u => u.id === id);
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    const deletedUser = users.splice(userIndex, 1)[0];
    res.json(deletedUser);
});

// Hello from Node.js
app.get('/api/nodejs/hello', (req, res) => {
    res.json({
        message: 'Hello from Node.js backend!',
        timestamp: moment().toISOString()
    });
});

// Node.js features
app.get('/api/nodejs/features', (req, res) => {
    res.json({
        features: [
            'Non-blocking I/O',
            'Single-threaded Event Loop',
            'NPM Ecosystem',
            'JavaScript Runtime',
            'Asynchronous Programming',
            'Real-time Applications'
        ]
    });
});

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: moment().toISOString(),
        uptime: process.uptime()
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Node.js server is running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;