document.addEventListener('DOMContentLoaded', fetchTickets);

const form = document.getElementById('ticketForm');
let globalTickets = []; // Dito natin ise-save ang data para mabilis i-search

// Pags-submit ng Form
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const ticketData = {
        employeeName: document.getElementById('employeeName').value,
        department: document.getElementById('department').value,
        issueType: document.getElementById('issueType').value,
        priority: document.getElementById('priority').value,
        description: document.getElementById('description').value
    };

    try {
        const response = await fetch('/api/tickets', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(ticketData)
        });

        if (response.ok) {
            form.reset();
            fetchTickets(); 
        }
    } catch (error) {
        console.error('Error submitting ticket:', error);
    }
});

// Pagkuha ng Data mula sa Server
async function fetchTickets() {
    try {
        const response = await fetch('/api/tickets');
        globalTickets = await response.json();
        
        // I-update ang counters
        document.getElementById('countPending').innerText = globalTickets.filter(t => t.status === 'Pending').length;
        document.getElementById('countProgress').innerText = globalTickets.filter(t => t.status === 'In Progress').length;
        document.getElementById('countResolved').innerText = globalTickets.filter(t => t.status === 'Resolved').length;

        renderTickets(globalTickets);
    } catch (error) {
        console.error('Error fetching tickets:', error);
    }
}

// Logic para i-display ang tickets at i-handle ang Dropdown Lock
function renderTickets(ticketsToDisplay) {
    const ticketList = document.getElementById('ticketList');
    ticketList.innerHTML = '';

    ticketsToDisplay.slice().reverse().forEach(ticket => {
        
        // STATUS LOGIC: One-way update lang
        let statusDropdown = '';
        if (ticket.status === 'Pending') {
            statusDropdown = `
                <select class="status-drop" onchange="updateStatus('${ticket.id}', this.value)">
                    <option value="Pending" selected>Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                </select>
            `;
        } else if (ticket.status === 'In Progress') {
            statusDropdown = `
                <select class="status-drop" onchange="updateStatus('${ticket.id}', this.value)">
                    <option value="In Progress" selected>In Progress</option>
                    <option value="Resolved">Resolved</option>
                </select>
            `;
        } else {
            // Kapag Resolved, naka-disable na
            statusDropdown = `
                <select class="status-drop" disabled>
                    <option value="Resolved" selected>Closed / Resolved</option>
                </select>
            `;
        }

        const div = document.createElement('div');
        div.className = `ticket-card ${ticket.priority}`;
        div.innerHTML = `
            <div class="ticket-header">
                <div>
                    <span class="sec-num">${ticket.id}</span>
                    <span style="font-size: 12px; margin-left: 10px; font-weight: bold; color: gray;">Priority: ${ticket.priority}</span>
                </div>
                <div class="controls">
                    ${statusDropdown}
                    <button class="btn-delete" onclick="deleteTicket('${ticket.id}')">Delete</button>
                </div>
            </div>
            <div class="ticket-details">
                <p><strong>Employee:</strong> ${ticket.employeeName}</p>
                <p><strong>Department:</strong> ${ticket.department}</p>
                <p><strong>Issue:</strong> ${ticket.issueType}</p>
                <p><strong>Description:</strong> ${ticket.description}</p>
            </div>
            <span class="timestamp">Submitted: ${ticket.date}</span>
        `;
        ticketList.appendChild(div);
    });
}

// SEARCH FUNCTIONALITY
document.getElementById('searchInput').addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    
    // I-filter kung match sa ID, Name, or Department
    const filteredTickets = globalTickets.filter(ticket => 
        ticket.id.toLowerCase().includes(searchTerm) ||
        ticket.employeeName.toLowerCase().includes(searchTerm) ||
        ticket.department.toLowerCase().includes(searchTerm) ||
        ticket.issueType.toLowerCase().includes(searchTerm)
    );
    
    renderTickets(filteredTickets);
});

// Update Status API
async function updateStatus(id, newStatus) {
    await fetch(`/api/tickets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
    });
    fetchTickets();
}

// Delete Logic with Password
async function deleteTicket(id) {
    const password = prompt('SECURITY WARNING: Enter Admin Password to delete this ticket:');
    
    // Ang password na naka-set ay "admin123"
    if (password === 'admin123') {
        await fetch(`/api/tickets/${id}`, { method: 'DELETE' });
        fetchTickets();
    } else if (password !== null) {
        alert('Access Denied: Incorrect Password!');
    }
}