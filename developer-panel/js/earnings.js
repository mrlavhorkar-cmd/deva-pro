// Earnings Page Functionality
class EarningsPage {
    constructor() {
        this.auth = developerAuth;
        this.transactions = [];
        this.paymentMethods = [];
        this.init();
    }

    async init() {
        if (!this.auth.isAuthenticated()) return;

        await this.loadEarningsData();
        this.setupEventListeners();
    }

    async loadEarningsData() {
        try {
            // Load transactions (invoices)
            this.transactions = await this.auth.makeAuthenticatedRequest('/invoices');
            
            // Load payment methods (mock data for demo)
            this.paymentMethods = this.getMockPaymentMethods();
            
            this.updateEarningsOverview();
            this.renderTransactions();
            this.renderPaymentMethods();
            this.renderEarningsBreakdown();

        } catch (error) {
            console.error('Error loading earnings data:', error);
            this.showError('Failed to load earnings data');
        }
    }

    updateEarningsOverview() {
        const totalEarnings = this.transactions
            .filter(t => t.status === 'paid')
            .reduce((sum, transaction) => sum + transaction.amount, 0);

        const pendingEarnings = this.transactions
            .filter(t => t.status === 'pending')
            .reduce((sum, transaction) => sum + transaction.amount, 0);

        const thisMonthEarnings = this.transactions
            .filter(t => {
                const transactionDate = new Date(t.createdAt);
                const now = new Date();
                return t.status === 'paid' && 
                       transactionDate.getMonth() === now.getMonth() &&
                       transactionDate.getFullYear() === now.getFullYear();
            })
            .reduce((sum, transaction) => sum + transaction.amount, 0);

        // Update UI
        this.updateElement('totalEarnings', `₹${totalEarnings.toLocaleString()}`);
        this.updateElement('availableBalance', `₹${totalEarnings.toLocaleString()}`);
        this.updateElement('pendingEarnings', `₹${pendingEarnings.toLocaleString()}`);
        this.updateElement('thisMonthEarnings', `₹${thisMonthEarnings.toLocaleString()}`);
        this.updateElement('availableBalanceDisplay', `₹${totalEarnings.toLocaleString()}`);
    }

    renderTransactions() {
        const transactionsTable = document.getElementById('transactionsTable');
        if (!transactionsTable) return;

        const recentTransactions = this.transactions.slice(0, 10);

        transactionsTable.innerHTML = recentTransactions.map(transaction => `
            <tr class="fade-in">
                <td>${this.formatDate(transaction.createdAt)}</td>
                <td>
                    <div class="project-info">
                        <strong>${transaction.project?.title || 'Unknown Project'}</strong>
                        <span>${transaction.invoiceNumber}</span>
                    </div>
                </td>
                <td>${transaction.client?.name || 'Unknown Client'}</td>
                <td class="amount">₹${transaction.amount?.toLocaleString() || '0'}</td>
                <td>
                    <span class="status-badge status-${transaction.status}">
                        ${this.formatStatus(transaction.status)}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-action small" onclick="earningsPage.viewInvoice('${transaction._id}')">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-action small" onclick="earningsPage.downloadInvoice('${transaction._id}')">
                            <i class="fas fa-download"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    renderPaymentMethods() {
        const paymentMethodsContainer = document.getElementById('paymentMethods');
        if (!paymentMethodsContainer) return;

        paymentMethodsContainer.innerHTML = this.paymentMethods.map(method => `
            <div class="payment-method-card">
                <div class="method-icon">
                    <i class="${method.icon}"></i>
                </div>
                <div class="method-details">
                    <h4>${method.name}</h4>
                    <p>${method.details}</p>
                    <span class="method-status ${method.isDefault ? 'default' : ''}">
                        ${method.isDefault ? 'Default' : ''}
                    </span>
                </div>
                <div class="method-actions">
                    <button class="btn-action" onclick="earningsPage.editPaymentMethod('${method.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action" onclick="earningsPage.removePaymentMethod('${method.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderEarningsBreakdown() {
        const breakdownContainer = document.getElementById('earningsBreakdown');
        if (!breakdownContainer) return;

        const breakdown = this.calculateEarningsBreakdown();

        breakdownContainer.innerHTML = `
            <div class="breakdown-item">
                <span class="breakdown-label">Completed Projects</span>
                <span class="breakdown-value">${breakdown.completedProjects}</span>
            </div>
            <div class="breakdown-item">
                <span class="breakdown-label">Average per Project</span>
                <span class="breakdown-value">₹${breakdown.averagePerProject.toLocaleString()}</span>
            </div>
            <div class="breakdown-item">
                <span class="breakdown-label">Highest Payment</span>
                <span class="breakdown-value">₹${breakdown.highestPayment.toLocaleString()}</span>
            </div>
            <div class="breakdown-item">
                <span class="breakdown-label">Active Clients</span>
                <span class="breakdown-value">${breakdown.activeClients}</span>
            </div>
        `;
    }

    calculateEarningsBreakdown() {
        const paidTransactions = this.transactions.filter(t => t.status === 'paid');
        const completedProjects = paidTransactions.length;
        const totalEarnings = paidTransactions.reduce((sum, t) => sum + t.amount, 0);
        const averagePerProject = completedProjects > 0 ? Math.round(totalEarnings / completedProjects) : 0;
        const highestPayment = paidTransactions.length > 0 ? Math.max(...paidTransactions.map(t => t.amount)) : 0;
        
        // Count unique clients
        const uniqueClients = new Set(paidTransactions.map(t => t.client?._id).filter(id => id));
        const activeClients = uniqueClients.size;

        return {
            completedProjects,
            averagePerProject,
            highestPayment,
            activeClients
        };
    }

    getMockPaymentMethods() {
        return [
            {
                id: '1',
                name: 'Bank Transfer',
                icon: 'fas fa-university',
                details: 'HDFC Bank •••• 1234',
                isDefault: true
            },
            {
                id: '2',
                name: 'UPI',
                icon: 'fas fa-mobile-alt',
                details: 'developer@upi',
                isDefault: false
            },
            {
                id: '3',
                name: 'PayPal',
                icon: 'fab fa-paypal',
                details: 'developer@example.com',
                isDefault: false
            }
        ];
    }

    withdrawFunds() {
        document.getElementById('withdrawalModal').style.display = 'block';
    }

    closeWithdrawalModal() {
        document.getElementById('withdrawalModal').style.display = 'none';
        document.getElementById('withdrawalForm').reset();
    }

    async processWithdrawal(formData) {
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            this.showSuccess(`Successfully withdrew ₹${formData.amount}! Funds will be transferred within 3-5 business days.`);
            this.closeWithdrawalModal();
            
        } catch (error) {
            console.error('Withdrawal error:', error);
            this.showError('Failed to process withdrawal');
        }
    }

    viewInvoice(invoiceId) {
        const invoice = this.transactions.find(t => t._id === invoiceId);
        if (invoice) {
            alert(`Invoice Details:\n\nProject: ${invoice.project?.title}\nAmount: ₹${invoice.amount}\nStatus: ${invoice.status}\nDate: ${this.formatDate(invoice.createdAt)}`);
        }
    }

    downloadInvoice(invoiceId) {
        alert(`Downloading invoice ${invoiceId}. In a real application, this would generate a PDF.`);
    }

    addPaymentMethod() {
        alert('This would open a form to add a new payment method. In a real application, this would integrate with payment processors.');
    }

    editPaymentMethod(methodId) {
        alert(`Editing payment method ${methodId}`);
    }

    removePaymentMethod(methodId) {
        if (confirm('Are you sure you want to remove this payment method?')) {
            this.paymentMethods = this.paymentMethods.filter(m => m.id !== methodId);
            this.renderPaymentMethods();
            this.showSuccess('Payment method removed successfully');
        }
    }

    exportTransactions() {
        alert('Exporting transactions to CSV. In a real application, this would generate a downloadable file.');
    }

    formatStatus(status) {
        const statusMap = {
            'pending': 'Pending',
            'paid': 'Paid',
            'overdue': 'Overdue',
            'cancelled': 'Cancelled'
        };
        return statusMap[status] || status;
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-IN');
    }

    updateElement(elementId, value) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = value;
        }
    }

    showError(message) {
        alert('Error: ' + message);
    }

    showSuccess(message) {
        alert('Success: ' + message);
    }

    setupEventListeners() {
        // Withdrawal form submission
        const withdrawalForm = document.getElementById('withdrawalForm');
        if (withdrawalForm) {
            withdrawalForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = {
                    amount: document.getElementById('withdrawalAmount').value,
                    method: document.getElementById('paymentMethod').value
                };
                this.processWithdrawal(formData);
            });
        }

        // Time range filter
        const timeRange = document.getElementById('timeRange');
        if (timeRange) {
            timeRange.addEventListener('change', () => {
                this.filterTransactionsByTime();
            });
        }

        // Close modal when clicking outside
        window.addEventListener('click', (event) => {
            const modal = document.getElementById('withdrawalModal');
            if (event.target === modal) {
                this.closeWithdrawalModal();
            }
        });
    }

    filterTransactionsByTime() {
        // This would filter transactions based on selected time range
        console.log('Filtering transactions by time range');
    }
}

// Initialize earnings page
let earningsPage;
document.addEventListener('DOMContentLoaded', function() {
    earningsPage = new EarningsPage();
});