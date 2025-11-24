// Reports and Analytics functionality
class ReportsManagement {
    constructor() {
        this.charts = {};
        this.currentPeriod = '30d';
        this.reportData = {};
        this.init();
    }

    async init() {
        await this.loadReportData();
        this.initializeCharts();
        this.loadReportTables();
        this.setupEventListeners();
        this.updateLastUpdated();
    }

    async loadReportData() {
        try {
            // In a real app, fetch report data from API
            // For demo purposes, we'll generate sample data
            this.reportData = this.generateSampleData(this.currentPeriod);
            
        } catch (error) {
            console.error('Error loading report data:', error);
            this.showError('Failed to load report data');
        }
    }

    generateSampleData(period) {
        // Generate comprehensive sample data based on period
        const baseData = {
            financial: {
                revenue: [12500, 13200, 14100, 14800, 15600, 16400, 17200, 18100, 19000, 20000, 21000, 22458],
                profit: [8900, 9400, 10100, 10800, 11500, 12200, 12900, 13600, 14400, 15200, 16100, 17200],
                fees: [3600, 3800, 4000, 4200, 4400, 4600, 4800, 5000, 5200, 5400, 5600, 5800]
            },
            users: {
                total: [180, 195, 210, 225, 240, 255, 270, 285, 300, 315, 330, 348],
                new: [25, 28, 32, 35, 38, 42, 45, 48, 52, 55, 58, 62],
                active: [150, 162, 175, 188, 200, 212, 225, 237, 250, 262, 275, 290]
            },
            projects: {
                total: [120, 128, 136, 145, 154, 162, 171, 180, 189, 198, 207, 216],
                completed: [95, 102, 110, 118, 126, 134, 142, 150, 158, 166, 174, 182],
                active: [25, 26, 26, 27, 28, 28, 29, 30, 31, 32, 33, 34]
            }
        };

        // Adjust data based on period
        let dataPoints = 12; // Default for 1 year
        switch (period) {
            case '7d':
                dataPoints = 7;
                break;
            case '30d':
                dataPoints = 30;
                break;
            case '90d':
                dataPoints = 12; // 12 weeks
                break;
        }

        // Process data for the selected period
        const processedData = {};
        Object.keys(baseData).forEach(category => {
            processedData[category] = {};
            Object.keys(baseData[category]).forEach(metric => {
                const originalData = baseData[category][metric];
                processedData[category][metric] = this.adjustDataForPeriod(originalData, dataPoints);
            });
        });

        return processedData;
    }

    adjustDataForPeriod(originalData, targetPoints) {
        if (targetPoints >= originalData.length) {
            return originalData;
        }
        
        // Simple downsampling for demo
        const step = originalData.length / targetPoints;
        const result = [];
        for (let i = 0; i < targetPoints; i++) {
            const index = Math.floor(i * step);
            result.push(originalData[index]);
        }
        return result;
    }

    initializeCharts() {
        this.initializeMiniCharts();
        this.initializeRevenueAnalysisChart();
        this.initializeUserGrowthChart();
        this.initializeProjectDistributionChart();
        this.initializeTopDevelopersChart();
    }

    initializeMiniCharts() {
        // Revenue Mini Chart
        const revenueCtx = document.getElementById('revenueChart').getContext('2d');
        this.charts.revenueMini = new Chart(revenueCtx, {
            type: 'line',
            data: {
                labels: this.generateLabels(7),
                datasets: [{
                    data: [11000, 11500, 12000, 11800, 12200, 12500, 12458],
                    borderColor: '#27ae60',
                    backgroundColor: 'rgba(39, 174, 96, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { enabled: false }
                },
                scales: {
                    x: { display: false },
                    y: { display: false }
                },
                elements: {
                    point: { radius: 0 }
                }
            }
        });

        // Initialize other mini charts similarly...
        this.initializeOtherMiniCharts();
    }

    initializeOtherMiniCharts() {
        // Users Mini Chart
        const usersCtx = document.getElementById('usersChart').getContext('2d');
        this.charts.usersMini = new Chart(usersCtx, {
            type: 'line',
            data: {
                labels: this.generateLabels(7),
                datasets: [{
                    data: [200, 210, 220, 215, 230, 240, 248],
                    borderColor: '#3498db',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { enabled: false }
                },
                scales: {
                    x: { display: false },
                    y: { display: false }
                },
                elements: {
                    point: { radius: 0 }
                }
            }
        });

        // Projects Mini Chart
        const projectsCtx = document.getElementById('projectsChart').getContext('2d');
        this.charts.projectsMini = new Chart(projectsCtx, {
            type: 'line',
            data: {
                labels: this.generateLabels(7),
                datasets: [{
                    data: [140, 145, 150, 148, 152, 155, 156],
                    borderColor: '#9b59b6',
                    backgroundColor: 'rgba(155, 89, 182, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { enabled: false }
                },
                scales: {
                    x: { display: false },
                    y: { display: false }
                },
                elements: {
                    point: { radius: 0 }
                }
            }
        });
    }

    initializeRevenueAnalysisChart() {
        const ctx = document.getElementById('revenueAnalysisChart').getContext('2d');
        
        this.charts.revenueAnalysis = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: this.generateLabels(12),
                datasets: [
                    {
                        label: 'Revenue',
                        data: this.reportData.financial.revenue,
                        backgroundColor: 'rgba(52, 152, 219, 0.8)',
                        borderColor: '#3498db',
                        borderWidth: 1
                    },
                    {
                        label: 'Profit',
                        data: this.reportData.financial.profit,
                        backgroundColor: 'rgba(46, 204, 113, 0.8)',
                        borderColor: '#2ecc71',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    title: {
                        display: true,
                        text: 'Revenue vs Profit Analysis'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            drawBorder: false
                        },
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    initializeUserGrowthChart() {
        const ctx = document.getElementById('userGrowthChart').getContext('2d');
        
        this.charts.userGrowth = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.generateLabels(12),
                datasets: [
                    {
                        label: 'Total Users',
                        data: this.reportData.users.total,
                        borderColor: '#3498db',
                        backgroundColor: 'rgba(52, 152, 219, 0.1)',
                        tension: 0.4,
                        fill: true
                    },
                    {
                        label: 'New Users',
                        data: this.reportData.users.new,
                        borderColor: '#e74c3c',
                        backgroundColor: 'rgba(231, 76, 60, 0.1)',
                        tension: 0.4,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            drawBorder: false
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    initializeProjectDistributionChart() {
        const ctx = document.getElementById('projectDistributionChart').getContext('2d');
        
        this.charts.projectDistribution = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Web Development', 'Mobile Apps', 'E-commerce', 'API Development', 'UI/UX Design', 'Other'],
                datasets: [{
                    data: [35, 25, 15, 12, 8, 5],
                    backgroundColor: [
                        '#3498db',
                        '#2ecc71',
                        '#9b59b6',
                        '#e74c3c',
                        '#f39c12',
                        '#95a5a6'
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                },
                cutout: '60%'
            }
        });
    }

    initializeTopDevelopersChart() {
        const ctx = document.getElementById('topDevelopersChart').getContext('2d');
        
        this.charts.topDevelopers = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['John D.', 'Sarah M.', 'Mike R.', 'Alex K.', 'Lisa T.', 'David L.'],
                datasets: [{
                    label: 'Completed Projects',
                    data: [28, 24, 22, 19, 17, 15],
                    backgroundColor: 'rgba(52, 152, 219, 0.8)',
                    borderColor: '#3498db',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            drawBorder: false
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    generateLabels(count) {
        const labels = [];
        const now = new Date();
        
        for (let i = count - 1; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        }
        
        return labels;
    }

    loadReportTables() {
        this.loadFinancialTable();
        this.loadUserAnalyticsTable();
        this.loadProjectAnalyticsTable();
        this.loadPerformanceTable();
    }

    loadFinancialTable() {
        const tableBody = document.getElementById('financialTable');
        const periods = ['Current Month', 'Previous Month', 'Last Quarter', 'Last 6 Months', 'Last Year'];
        
        const data = [
            { revenue: 12458, fees: 2458, profit: 10000, growth: '18.2%', avgValue: 2450 },
            { revenue: 10540, fees: 2150, profit: 8390, growth: '12.5%', avgValue: 2280 },
            { revenue: 32500, fees: 6500, profit: 26000, growth: '15.8%', avgValue: 2350 },
            { revenue: 65800, fees: 13200, profit: 52600, growth: '20.1%', avgValue: 2420 },
            { revenue: 124500, fees: 24900, profit: 99600, growth: '22.3%', avgValue: 2550 }
        ];

        tableBody.innerHTML = data.map((row, index) => `
            <tr>
                <td>${periods[index]}</td>
                <td>$${row.revenue.toLocaleString()}</td>
                <td>$${row.fees.toLocaleString()}</td>
                <td>$${row.profit.toLocaleString()}</td>
                <td class="positive">${row.growth}</td>
                <td>$${row.avgValue.toLocaleString()}</td>
            </tr>
        `).join('');
    }

    loadUserAnalyticsTable() {
        const tableBody = document.getElementById('userAnalyticsTable');
        
        const data = [
            { type: 'Clients', new: 42, active: 185, retention: '92%', avgProjects: 2.4, revenue: 245 },
            { type: 'Developers', new: 20, active: 105, retention: '88%', avgProjects: 3.8, revenue: 185 },
            { type: 'Total', new: 62, active: 290, retention: '90%', avgProjects: 2.8, revenue: 215 }
        ];

        tableBody.innerHTML = data.map(row => `
            <tr>
                <td>${row.type}</td>
                <td>${row.new}</td>
                <td>${row.active}</td>
                <td>${row.retention}</td>
                <td>${row.avgProjects}</td>
                <td>$${row.revenue}</td>
            </tr>
        `).join('');
    }

    loadProjectAnalyticsTable() {
        const tableBody = document.getElementById('projectAnalyticsTable');
        
        const data = [
            { category: 'Web Development', total: 76, completed: 68, duration: '45 days', budget: 3200, success: '89%' },
            { category: 'Mobile Apps', total: 54, completed: 46, duration: '60 days', budget: 4500, success: '85%' },
            { category: 'E-commerce', total: 32, completed: 28, duration: '75 days', budget: 5800, success: '88%' },
            { category: 'API Development', total: 26, completed: 22, duration: '30 days', budget: 2200, success: '85%' },
            { category: 'UI/UX Design', total: 18, completed: 16, duration: '25 days', budget: 1800, success: '89%' }
        ];

        tableBody.innerHTML = data.map(row => `
            <tr>
                <td>${row.category}</td>
                <td>${row.total}</td>
                <td>${row.completed}</td>
                <td>${row.duration}</td>
                <td>$${row.budget.toLocaleString()}</td>
                <td>${row.success}</td>
            </tr>
        `).join('');
    }

    loadPerformanceTable() {
        const tableBody = document.getElementById('performanceTable');
        
        const data = [
            { metric: 'User Satisfaction', current: '4.8/5', previous: '4.7/5', change: '+0.1', target: '4.8/5', status: 'achieved' },
            { metric: 'Project Completion', current: '94%', previous: '92%', change: '+2%', target: '95%', status: 'on-track' },
            { metric: 'Revenue Growth', current: '18.2%', previous: '15.8%', change: '+2.4%', target: '20%', status: 'on-track' },
            { metric: 'New Users', current: '248', previous: '210', change: '+18%', target: '250', status: 'achieved' },
            { metric: 'Support Response', current: '2.1h', previous: '2.8h', change: '-0.7h', target: '2h', status: 'improving' }
        ];

        tableBody.innerHTML = data.map(row => `
            <tr>
                <td>${row.metric}</td>
                <td>${row.current}</td>
                <td>${row.previous}</td>
                <td class="${row.change.includes('+') ? 'positive' : 'negative'}">${row.change}</td>
                <td>${row.target}</td>
                <td><span class="status-${row.status}">${row.status}</span></td>
            </tr>
        `).join('');
    }

    updateReports() {
        const period = document.getElementById('reportPeriod').value;
        this.currentPeriod = period;
        
        this.showLoading('Updating reports...');
        
        setTimeout(() => {
            this.loadReportData();
            this.updateCharts();
            this.updateLastUpdated();
            this.showSuccess('Reports updated successfully!');
        }, 1000);
    }

    updateCharts() {
        // Update all charts with new data
        if (this.charts.revenueAnalysis) {
            this.charts.revenueAnalysis.data.datasets[0].data = this.reportData.financial.revenue;
            this.charts.revenueAnalysis.data.datasets[1].data = this.reportData.financial.profit;
            this.charts.revenueAnalysis.update();
        }

        if (this.charts.userGrowth) {
            this.charts.userGrowth.data.datasets[0].data = this.reportData.users.total;
            this.charts.userGrowth.data.datasets[1].data = this.reportData.users.new;
            this.charts.userGrowth.update();
        }

        // Update other charts as needed...
    }

    refreshReports() {
        this.updateReports();
    }

    updateLastUpdated() {
        const now = new Date();
        document.getElementById('lastUpdated').textContent = now.toLocaleString();
    }

    openReportTab(tabName) {
        // Hide all tab contents
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        
        // Remove active class from all tab headers
        document.querySelectorAll('.tab-header').forEach(header => {
            header.classList.remove('active');
        });
        
        // Show selected tab content
        document.getElementById(`${tabName}-tab`).classList.add('active');
        
        // Activate selected tab header
        document.querySelector(`.tab-header[onclick="openReportTab('${tabName}')"]`).classList.add('active');
    }

    generateReport() {
        document.getElementById('reportModal').style.display = 'block';
    }

    closeReportModal() {
        document.getElementById('reportModal').style.display = 'none';
    }

    async handleReportForm(event) {
        event.preventDefault();
        
        const formData = {
            type: document.getElementById('reportType').value,
            format: document.getElementById('reportFormat').value,
           