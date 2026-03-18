const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let tickets = [];

app.get('/api/tickets', (req, res) => {
    res.json(tickets);
});

app.post('/api/tickets', (req, res) => {
    // BAGONG DAGDAG: Isinama natin ang 'department' sa pagtanggap ng data
    const { employeeName, department, issueType, priority, description } = req.body;
    
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    const securityNumber = `SEC-TKT-${randomNum}`;

    const newTicket = {
        id: securityNumber,
        employeeName,
        department, // BAGONG DAGDAG: Ise-save sa ticket
        issueType,
        priority,
        description,
        status: 'Pending',
        date: new Date().toLocaleString()
    };

    tickets.push(newTicket);
    res.status(201).json(newTicket);
});

app.patch('/api/tickets/:id', (req, res) => {
    const ticket = tickets.find(t => t.id === req.params.id);
    if (ticket) {
        ticket.status = req.body.status;
        res.json(ticket);
    } else {
        res.status(404).json({ message: 'Ticket not found' });
    }
});

app.delete('/api/tickets/:id', (req, res) => {
    tickets = tickets.filter(t => t.id !== req.params.id);
    res.json({ message: 'Ticket deleted' });
});

app.listen(PORT, () => {
    console.log(`System Live: http://localhost:${PORT}`);
});