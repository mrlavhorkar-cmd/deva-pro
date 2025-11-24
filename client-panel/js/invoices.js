// Invoices page functionality
class InvoicesPage {
    constructor() {
        this.invoices = [];
        this.filteredInvoices = [];
        this.init();
    }

    async init() {
        await this.loadInvoices();
        this.setupEventListeners();
    }

    async loadInvoices() {
        try {
            // For demo purposes, we'll create sample invoice data
            // In a real app, you would fetch this from your API
            this.invoices = this.generateSampleInvoices();
            this.filteredInvoices = [...this.invoices];
            
            this.updateStats();
            this.renderInvoices();
            this.toggleEmptyState();

        } catch (error) {
            console.error('Error loading invoices:', error);
            this.showError('Failed to load invoices');
        }
    }

    generateSampleInvoices() {
        return [
            {
                _id: '1',
                invoiceNumber: 'INV-2024-001',
                project: {
                    _id: '1',
                    title: 'E-commerce Website Development'
                },
                developer: {
                    _id: '1',
                    name: 'John Developer'
                },
                amount: 5000,
                dueDate: '2024-02-15',
                status: 'paid',
                createdAt: '2024-01-15'
            },
            {
                _id: '2',
                invoiceNumber: 'INV-2024-002',
                project: {
                    _id: '2',
                    title: 'Mobile App UI/UX Design'
                },
                developer: {
                    _id: '2',
                    name: 'Sarah Designer'
                },
                amount: 3000,
                dueDate: '2024-02-28',
                status: 'pending',
                createdAt: '2024-01-20'
            },
            {
                _id: '3',
                invoiceNumber: 'INV-2024-003',
                project: {
                    _id: '3',
                    title: 'API Integration Service'
                },
                developer: {
                    _id: '3',
                    name: 'Mike Backend'
                },
                amount: 2500,
                dueDate: '2024-01-31',
                status: 'overdue',
                createdAt: '2024-01-10'
            },
            {
                _id: '4',
                invoiceNumber: 'INV-2024-004',
                project: {
                    _id: '4',
                    title: 'Database Optimization'
                },
                developer: {
                    _id: '4',
                    name: 'Alex Database'
                },
                amount: 1800,
                dueDate: '2024-03-15',
                status: 'pending',
                createdAt: '2024-02-01'
            }
        ];
    }

    updateStats() {
        const totalInvoices = this.invoices.length;
        const pendingInvoices = this.invoices.filter(inv => inv.status === 'pending').length;
        const paidInvoices = this.invoices.filter(inv => inv.status === 'paid').length;
        const totalAmount = this.invoices.reduce((sum, inv) => sum + inv.amount, 0);

        document.getElementById('totalInvoices').textContent = totalInvoices;
        document.getElementById('pendingInvoices').textContent = pendingInvoices;
        document.getElementById('paidInvoices').textContent = paidInvoices;
        document.getElementById('totalAmount').textContent = `$${totalAmount.toLocaleString()}`;
    }

    renderInvoices() {
        const tableBody = document.getElementById('invoicesTable');
        tableBody.innerHTML = '';

        this.filteredInvoices.forEach(invoice => {
            const row = this.createInvoiceRow(invoice);
            tableBody.appendChild(row);
        });
    }

    createInvoiceRow(invoice) {
        const row = document.createElement('tr');
        
        const dueDate = new Date(invoice.dueDate);
        const today = new Date();
        const isOverdue = dueDate < today && invoice.status === 'pending';
        
        row.innerHTML = `
            <td>
                <strong>${invoice.invoiceNumber}</strong>
                <br>
                <small class="text-muted">${new Date(invoice.createdAt).toLocaleDateString()}</small>
            </td>
            <td>${this.escapeHtml(invoice.project.title)}</td>
            <td>${this.escapeHtml(invoice.developer.name)}</td>
            <td><strong>$${invoice.amount.toLocaleString()}</strong></td>
            <td>
                ${dueDate.toLocaleDateString()}
                ${isOverdue ? '<br><small class="text-danger">Overdue</small>' : ''}
            </td>
            <td>
                <span class="invoice-status status-${invoice.status}">
                    ${this.formatStatus(invoice.status)}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-action" onclick="invoicesPage.viewInvoice('${invoice._id}')" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-action" onclick="invoicesPage.downloadInvoice('${invoice._id}')" title="Download">
                        <i class="fas fa-download"></i>
                    </button>
                    ${invoice.status === 'pending' ? `
                        <button class="btn-action btn-primary" onclick="invoicesPage.payInvoice('${invoice._id}')" title="Pay Now">
                            <i class="fas fa-credit-card"></i>
                        </button>
                    ` : ''}
                </div>
            </td>
        `;

        return row;
    }

    filterInvoices() {
        const statusFilter = document.getElementById('invoiceStatusFilter').value;
        const dateRangeFilter = document.getElementById('dateRangeFilter').value;
        const searchTerm = document.getElementById('invoiceSearch').value.toLowerCase();

        this.filteredInvoices = this.invoices.filter(invoice => {
            const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
            const matchesSearch = invoice.invoiceNumber.toLowerCase().includes(searchTerm) ||
                                invoice.project.title.toLowerCase().includes(searchTerm) ||
                                invoice.developer.name.toLowerCase().includes(searchTerm);

            // Date range filtering
            let matchesDateRange = true;
            if (dateRangeFilter !== 'all') {
                const invoiceDate = new Date(invoice.createdAt);
                const now = new Date();
                
                switch (dateRangeFilter) {
                    case 'month':
                        matchesDateRange = invoiceDate.getMonth() === now.getMonth() && 
                                         invoiceDate.getFullYear() === now.getFullYear();
                        break;
                    case 'quarter':
                        const quarterStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
                        matchesDateRange = invoiceDate >= quarterStart;
                        break;
                    case 'year':
                        matchesDateRange = invoiceDate.getFullYear() === now.getFullYear();
                        break;
                }
            }

            return matchesStatus && matchesSearch && matchesDateRange;
        });

        this.renderInvoices();
        this.toggleEmptyState();
    }

    toggleEmptyState() {
        const emptyState = document.getElementById('emptyInvoices');
        const tableBody = document.getElementById('invoicesTable');
        
        if (this.filteredInvoices.length === 0) {
            emptyState.style.display = 'block';
            tableBody.style.display = 'none';
        } else {
            emptyState.style.display = 'none';
            tableBody.style.display = 'table-row-group';
        }
    }

    viewInvoice(invoiceId) {
        const invoice = this.invoices.find(inv => inv._id === invoiceId);
        if (invoice) {
            this.openInvoiceModal(invoice);
        }
    }

    openInvoiceModal(invoice) {
        const modalContent = document.getElementById('invoiceModalContent');
        const dueDate = new Date(invoice.dueDate);
        const today = new Date();
        const isOverdue = dueDate < today && invoice.status === 'pending';
        
        modalContent.innerHTML = `
            <div class="invoice-details">
                <div class="invoice-header">
                    <div class="invoice-info">
                        <h4>${invoice.invoiceNumber}</h4>
                        <p class="invoice-project"><strong>Project:</strong> ${this.escapeHtml(invoice.project.title)}</p>
                        <p class="invoice-developer"><strong>Developer:</strong> ${this.escapeHtml(invoice.developer.name)}</p>
                    </div>
                    <div class="invoice-status-large status-${invoice.status}">
                        ${this.formatStatus(invoice.status)}
                    </div>
                </div>

                <div class="invoice-meta">
                    <div class="meta-item">
                        <label>Issue Date:</label>
                        <span>${new Date(invoice.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div class="meta-item">
                        <label>Due Date:</label>
                        <span class="${isOverdue ? 'text-danger' : ''}">
                            ${dueDate.toLocaleDateString()}
                            ${isOverdue ? ' (Overdue)' : ''}
                        </span>
                    </div>
                    <div class="meta-item">
                        <label>Amount:</label>
                        <span class="invoice-amount">$${invoice.amount.toLocaleString()}</span>
                    </div>
                </div>

                <div class="invoice-description">
                    <h5>Description</h5>
                    <p>Payment for completed work on "${this.escapeHtml(invoice.project.title)}" project.</p>
                </div>

                <div class="invoice-actions">
                    ${invoice.status === 'pending' ? `
                        <button class="btn-primary" onclick="invoicesPage.payInvoice('${invoice._id}')">
                            <i class="fas fa-credit-card"></i>
                            Pay Now
                        </button>
                    ` : ''}
                    <button class="btn-secondary" onclick="invoicesPage.downloadInvoice('${invoice._id}')">
                        <i class="fas fa-download"></i>
                        Download PDF
                    </button>
                    <button class="btn-secondary" onclick="invoicesPage.sendReminder('${invoice._id}')">
                        <i class="fas fa-envelope"></i>
                        Send Reminder
                    </button>
                </div>
            </div>
        `;

        document.getElementById('invoiceModal').style.display = 'block';
    }

    closeInvoiceModal() {
        document.getElementById('invoiceModal').style.display = 'none';
    }

    async payInvoice(invoiceId) {
        const invoice = this.invoices.find(inv => inv._id === invoiceId);
        if (invoice) {
            if (confirm(`Pay $${invoice.amount.toLocaleString()} for invoice ${invoice.invoiceNumber}?`)) {
                try {
                    // Simulate payment processing
                    this.showLoading('Processing payment...');
                    await new Promise(resolve => setTimeout(resolve, 2000));
                    
                    // Update invoice status
                    invoice.status = 'paid';
                    this.updateStats();
                    this.renderInvoices();
                    this.closeInvoiceModal();
                    
                    this.showSuccess('Payment processed successfully!');
                } catch (error) {
                    this.showError('Payment failed. Please try again.');
                }
            }
        }
    }

    downloadInvoice(invoiceId) {
        const invoice = this.invoices.find(inv => inv._id === invoiceId);
        if (invoice) {
            // In a real app, this would generate and download a PDF
            this.showLoading('Generating invoice PDF...');
            setTimeout(() => {
                alert(`Invoice ${invoice.invoiceNumber} downloaded successfully!`);
            }, 1000);
        }
    }

    downloadAllInvoices() {
        // In a real app, this would generate a zip file with all invoices
        this.showLoading('Preparing invoices for export...');
        setTimeout(() => {
            alert('All invoices exported successfully!');
        }, 1500);
    }

    sendReminder(invoiceId) {
        const invoice = this.invoices.find(inv => inv._id === invoiceId);
        if (invoice) {
            this.showLoading('Sending reminder...');
            setTimeout(() => {
                this.showSuccess(`Reminder sent to ${invoice.developer.name} for invoice ${invoice.invoiceNumber}`);
            }, 1000);
        }
    }

    formatStatus(status) {
        const statusMap = {
            'pending': 'Pending Payment',
            'paid': 'Paid',
            'overdue': 'Overdue',
            'cancelled': 'Cancelled'
        };
        return statusMap[status] || status;
    }

    showLoading(message) {
        // Simple loading indicator
        console.log('Loading:', message);
    }

    setupEventListeners() {
        // Close modal when clicking outside
        window.addEventListener('click', (event) => {
            const modal = document.getElementById('invoiceModal');
            if (event.target === modal) {
                this.closeInvoiceModal();
            }
        });
    }

    escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    showError(message) {
        alert('Error: ' + message);
    }

    showSuccess(message) {
        alert('Success: ' + message);
    }
}

// Global functions for HTML onclick handlers
function filterInvoices() {
    invoicesPage.filterInvoices();
}

function closeInvoiceModal() {
    invoicesPage.closeInvoiceModal();
}

function downloadAllInvoices() {
    invoicesPage.downloadAllInvoices();
}

// Initialize invoices page
let invoicesPage;
document.addEventListener('DOMContentLoaded', function() {
    invoicesPage = new InvoicesPage();
});