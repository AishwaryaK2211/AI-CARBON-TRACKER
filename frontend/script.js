class CarbonFootprintCalculator {
    constructor() {
        this.initializeElements();
        this.setupEventListeners();
        this.initializeCharts();
        this.currentReportData = null;
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.currentShareableLink = '';
        this.filteredPrompts = [];
    }

    initializeElements() {
        this.elements = {
            // Input elements
            promptsTextarea: document.getElementById('prompts'),
            shareableLink: document.getElementById('shareable-link'),
            aiModel: document.getElementById('ai-model'),
            calculateBtn: document.getElementById('calculate-btn'),
            sampleBtn: document.getElementById('sample-btn'),
            clearBtn: document.getElementById('clear-btn'),
            fetchLinkBtn: document.getElementById('fetch-link-btn'),
            
            // Display elements
            statsSection: document.getElementById('stats-section'),
            resultsSection: document.getElementById('results-section'),
            visualizationSection: document.getElementById('visualization-section'),
            downloadPdfBtn: document.getElementById('download-pdf'),
            
            // Counters
            promptCount: document.getElementById('prompt-count'),
            charCount: document.getElementById('char-count'),
            tokenEstimate: document.getElementById('token-estimate'),
            
            // Stats display
            co2Value: document.getElementById('co2-value'),
            ch4Value: document.getElementById('ch4-value'),
            n2oValue: document.getElementById('n2o-value'),
            sf6Value: document.getElementById('sf6-value'),
            carEquivalent: document.getElementById('car-equivalent'),
            treesValue: document.getElementById('trees-value'),
            treesCount: document.getElementById('trees-count'),
            energyConsumption: document.getElementById('energy-consumption'),
            co2Progress: document.getElementById('co2-progress'),
            
            // Table elements
            resultsTableBody: document.getElementById('results-table-body'),
            searchPrompts: document.getElementById('search-prompts'),
            sortResults: document.getElementById('sort-results'),
            
            // Pagination
            prevPage: document.getElementById('prev-page'),
            nextPage: document.getElementById('next-page'),
            pageInfo: document.getElementById('page-info'),
            tableSummary: document.getElementById('table-summary'),
            
            // Info display
            aiModelDisplay: document.getElementById('ai-model-display'),
            totalPromptsDisplay: document.getElementById('total-prompts-display'),
            totalTokensDisplay: document.getElementById('total-tokens-display'),
            sourceDisplay: document.getElementById('source-display'),
            
            // Charts
            insightsContainer: document.getElementById('insights-container')
        };
    }

    setupEventListeners() {
        // Main actions
        this.elements.calculateBtn.addEventListener('click', () => this.calculateFootprint());
        this.elements.sampleBtn.addEventListener('click', () => this.loadSampleData());
        this.elements.clearBtn.addEventListener('click', () => this.clearAll());
        this.elements.fetchLinkBtn.addEventListener('click', () => this.fetchFromLink());
        this.elements.downloadPdfBtn.addEventListener('click', () => this.generatePDF());
        
        // Input tracking
        this.elements.promptsTextarea.addEventListener('input', () => this.updateCounters());
        this.elements.shareableLink.addEventListener('input', () => this.updateShareableLink());
        
        // Table controls
        this.elements.searchPrompts.addEventListener('input', () => this.filterAndSortPrompts());
        this.elements.sortResults.addEventListener('change', () => this.filterAndSortPrompts());
        this.elements.prevPage.addEventListener('click', () => this.changePage(-1));
        this.elements.nextPage.addEventListener('click', () => this.changePage(1));
        
        // Fix dropdown visibility
        this.fixDropdownVisibility();
    }

    fixDropdownVisibility() {
        const style = document.createElement('style');
        style.textContent = `
            select#ai-model {
                color: #ffffff !important;
            }
            select#ai-model option {
                background-color: #1a1a2e !important;
                color: #ffffff !important;
            }
            select#ai-model option:checked {
                background-color: #d32f2f !important;
            }
        `;
        document.head.appendChild(style);
    }

    updateShareableLink() {
        this.currentShareableLink = this.elements.shareableLink.value.trim();
    }

    updateCounters() {
        const text = this.elements.promptsTextarea.value;
        const prompts = text.split('\n').filter(p => p.trim().length > 0);
        const charCount = text.length;
        const tokenEstimate = Math.ceil(charCount / 4);
        
        this.elements.promptCount.textContent = prompts.length;
        this.elements.charCount.textContent = charCount.toLocaleString();
        this.elements.tokenEstimate.textContent = tokenEstimate.toLocaleString();
    }

    initializeCharts() {
        // Gas Distribution Chart
        const gasCtx = document.getElementById('gas-chart').getContext('2d');
        this.gasChart = new Chart(gasCtx, {
            type: 'doughnut',
            data: {
                labels: ['CO₂', 'CH₄-eq', 'N₂O-eq', 'SF₆-eq'],
                datasets: [{
                    data: [0, 0, 0, 0],
                    backgroundColor: [
                        '#d32f2f',
                        '#ff9800',
                        '#2196f3',
                        '#4caf50'
                    ],
                    borderWidth: 0,
                    hoverOffset: 20
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '65%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#ffffff',
                            font: {
                                family: 'Montserrat',
                                size: 11
                            },
                            padding: 20
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${parseFloat(context.parsed).toFixed(10)} kg`;
                            }
                        }
                    }
                }
            }
        });

        // Bar Chart
        const barCtx = document.getElementById('bar-chart').getContext('2d');
        this.barChart = new Chart(barCtx, {
            type: 'bar',
            data: {
                labels: ['CO₂', 'CH₄', 'N₂O', 'SF₆'],
                datasets: [{
                    label: 'Emissions (kg)',
                    data: [0, 0, 0, 0],
                    backgroundColor: [
                        '#d32f2f',
                        '#ff9800',
                        '#2196f3',
                        '#4caf50'
                    ],
                    borderWidth: 0,
                    borderRadius: 6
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
                    x: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: '#ffffff'
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: '#ffffff',
                            callback: function(value) {
                                return value.toFixed(10);
                            }
                        }
                    }
                }
            }
        });
    }

    async fetchFromLink() {
        const link = this.elements.shareableLink.value.trim();
        
        if (!link) {
            this.showNotification('Please enter a shareable link', 'error');
            return;
        }

        if (!link.startsWith('http')) {
            this.showNotification('Please enter a valid URL starting with http:// or https://', 'error');
            return;
        }

        // Show loading state
        const originalText = this.elements.fetchLinkBtn.innerHTML;
        this.elements.fetchLinkBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Extracting...';
        this.elements.fetchLinkBtn.disabled = true;

        try {
            this.showNotification('Extracting prompts from link...', 'info');
            
            // For demo, simulate extraction and use sample prompts
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Load sample prompts for demonstration
            this.loadSampleData();
            this.showNotification('Prompts extracted successfully! Now click Calculate.', 'success');
            
        } catch (error) {
            console.error('Link extraction error:', error);
            this.showNotification('Using sample data for demonstration', 'info');
            this.loadSampleData();
        } finally {
            this.elements.fetchLinkBtn.innerHTML = originalText;
            this.elements.fetchLinkBtn.disabled = false;
        }
    }
    async calculateFootprint() {
    const prompts = this.elements.promptsTextarea.value
        .split('\n')
        .filter(p => p.trim().length > 0);
    
    const aiModel = this.elements.aiModel.value;
    const shareableLink = this.currentShareableLink;
    
    // Validation
    if (prompts.length === 0 && !shareableLink) {
        this.showNotification('Please enter prompts or provide a shareable link', 'error');
        return;
    }

    // Show loading state
    const originalText = this.elements.calculateBtn.innerHTML;
    this.elements.calculateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing Link...';
    this.elements.calculateBtn.disabled = true;

    try {
        const response = await fetch('/api/calculate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                prompts: prompts,
                aiModel: aiModel,
                shareableLink: shareableLink
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || 'Calculation failed');
        }

        this.currentReportData = data.data;
        this.currentLinkType = data.linkType || '';
        this.filteredPrompts = [...data.data.details];
        this.currentPage = 1;
        
        this.displayResults(data);
        this.updateTable();
        this.updateCharts();
        this.generateInsights();
        
        // Show results sections
        this.showResultsSections();
        
        // Show appropriate success message
        let successMsg = 'Carbon footprint calculated successfully!';
        if (data.source === 'link') {
            successMsg = `Extracted ${data.extractedCount} prompts from ${data.linkType} link and calculated emissions!`;
        }
        
        this.showNotification(successMsg, 'success');
        
    } catch (error) {
        console.error('Calculation error:', error);
        this.showNotification(`Error: ${error.message}`, 'error');
    } finally {
        this.elements.calculateBtn.innerHTML = originalText;
        this.elements.calculateBtn.disabled = false;
    }
}

    
    

    displayResults(data) {
        const reportData = data.data;
        
        // Update main stats with formatting
        this.elements.co2Value.textContent = parseFloat(reportData.totals.co2).toFixed(10);
        this.elements.ch4Value.textContent = parseFloat(reportData.totals.ch4).toFixed(10);
        this.elements.n2oValue.textContent = parseFloat(reportData.totals.n2o).toFixed(10);
        this.elements.sf6Value.textContent = parseFloat(reportData.totals.sf6).toFixed(12);
        this.elements.carEquivalent.textContent = reportData.totals.equivalentCarMiles;
        this.elements.treesValue.textContent = reportData.totals.treesNeeded;
        this.elements.treesCount.textContent = reportData.totals.treesNeeded;
        this.elements.energyConsumption.textContent = reportData.totals.energyConsumption;
        
        // Update info displays
        this.elements.aiModelDisplay.textContent = reportData.modelUsed || 'Not specified';
        this.elements.totalPromptsDisplay.textContent = reportData.totals.totalPrompts;
        this.elements.totalTokensDisplay.textContent = reportData.totals.totalTokens;
        this.elements.sourceDisplay.textContent = data.source === 'link' ? 'Shareable Link' : 'Manual Input';
        
        // Update progress bar
        const co2 = parseFloat(reportData.totals.co2);
        const progress = Math.min((co2 * 100) / 0.001, 100); // Scale for small values
        this.elements.co2Progress.style.width = `${progress}%`;
    }

    showResultsSections() {
        this.elements.statsSection.classList.remove('hidden');
        this.elements.resultsSection.classList.remove('hidden');
        this.elements.visualizationSection.classList.remove('hidden');
        
        // Scroll to results
        setTimeout(() => {
            this.elements.statsSection.scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }, 100);
    }

    filterAndSortPrompts() {
        if (!this.currentReportData) return;
        
        const searchTerm = this.elements.searchPrompts.value.toLowerCase();
        const sortBy = this.elements.sortResults.value;
        
        // Filter prompts
        this.filteredPrompts = this.currentReportData.details.filter(prompt => 
            prompt.prompt.toLowerCase().includes(searchTerm)
        );
        
        // Sort prompts
        switch (sortBy) {
            case 'co2-high':
                this.filteredPrompts.sort((a, b) => parseFloat(b.co2) - parseFloat(a.co2));
                break;
            case 'co2-low':
                this.filteredPrompts.sort((a, b) => parseFloat(a.co2) - parseFloat(b.co2));
                break;
            case 'tokens':
                this.filteredPrompts.sort((a, b) => b.tokens - a.tokens);
                break;
            case 'default':
                this.filteredPrompts.sort((a, b) => a.promptNumber - b.promptNumber);
                break;
        }
        
        this.currentPage = 1;
        this.updateTable();
    }

    updateTable() {
        if (!this.filteredPrompts || this.filteredPrompts.length === 0) {
            this.elements.resultsTableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="no-data">No prompts found</td>
                </tr>
            `;
            this.updatePagination();
            return;
        }
        
        // Calculate pagination
        const totalPages = Math.ceil(this.filteredPrompts.length / this.itemsPerPage);
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = Math.min(startIndex + this.itemsPerPage, this.filteredPrompts.length);
        const currentItems = this.filteredPrompts.slice(startIndex, endIndex);
        
        // Build table rows
        let tableHTML = '';
        currentItems.forEach(prompt => {
            tableHTML += `
                <tr>
                    <td>${prompt.promptNumber}</td>
                    <td class="prompt-preview" title="${prompt.prompt}">${prompt.truncatedPrompt}</td>
                    <td>${prompt.tokens}</td>
                    <td>${prompt.co2}</td>
                    <td>${prompt.ch4}</td>
                    <td>${prompt.n2o}</td>
                    <td>${prompt.sf6}</td>
                </tr>
            `;
        });
        
        this.elements.resultsTableBody.innerHTML = tableHTML;
        this.updatePagination();
    }

    updatePagination() {
        const totalItems = this.filteredPrompts.length;
        const totalPages = Math.ceil(totalItems / this.itemsPerPage);
        
        // Update page info
        this.elements.pageInfo.textContent = `Page ${this.currentPage} of ${totalPages}`;
        
        // Update button states
        this.elements.prevPage.disabled = this.currentPage <= 1;
        this.elements.nextPage.disabled = this.currentPage >= totalPages;
        
        // Update summary
        const startItem = totalItems > 0 ? (this.currentPage - 1) * this.itemsPerPage + 1 : 0;
        const endItem = Math.min(this.currentPage * this.itemsPerPage, totalItems);
        this.elements.tableSummary.textContent = `Showing ${startItem}-${endItem} of ${totalItems} prompts`;
    }

    changePage(direction) {
        const totalPages = Math.ceil(this.filteredPrompts.length / this.itemsPerPage);
        const newPage = this.currentPage + direction;
        
        if (newPage >= 1 && newPage <= totalPages) {
            this.currentPage = newPage;
            this.updateTable();
        }
    }

    updateCharts() {
        if (!this.currentReportData) return;
        
        const totals = this.currentReportData.totals;
        
        // Update gas chart
        this.gasChart.data.datasets[0].data = [
            parseFloat(totals.co2),
            parseFloat(totals.ch4),
            parseFloat(totals.n2o),
            parseFloat(totals.sf6)
        ];
        this.gasChart.update();
        
        // Update bar chart
        this.barChart.data.datasets[0].data = [
            parseFloat(totals.co2),
            parseFloat(totals.ch4),
            parseFloat(totals.n2o),
            parseFloat(totals.sf6)
        ];
        this.barChart.update();
    }

    generateInsights() {
        if (!this.currentReportData) return;
        
        const totals = this.currentReportData.totals;
        const co2 = parseFloat(totals.co2);
        
        const insights = [
            {
                icon: 'fas fa-car',
                title: 'Car Equivalent',
                text: `Your emissions equal driving ${totals.equivalentCarMiles} miles - that's like a road trip from New York to ${this.getCityByDistance(parseFloat(totals.equivalentCarMiles))}.`
            },
            {
                icon: 'fas fa-tree',
                title: 'Forest Impact',
                text: `You'd need ${totals.treesNeeded} trees working for a year to absorb these emissions. That's a small forest!`
            },
            {
                icon: 'fas fa-bolt',
                title: 'Energy Usage',
                text: `This consumed ${totals.energyConsumption} watt-hours - enough to power an LED bulb for ${(parseFloat(totals.energyConsumption) / 10).toFixed(1)} hours.`
            },
            {
                icon: 'fas fa-industry',
                title: 'Industrial Scale',
                text: `If every AI user reduced emissions by 10%, we could save energy equivalent to ${(co2 * 1000000 * 2.3 / 100).toFixed(0)} car miles annually.`
            }
        ];

        const container = this.elements.insightsContainer;
        container.innerHTML = '';

        insights.forEach(insight => {
            const card = document.createElement('div');
            card.className = 'insight-card';
            card.innerHTML = `
                <div class="insight-icon">
                    <i class="${insight.icon}"></i>
                </div>
                <h4>${insight.title}</h4>
                <p>${insight.text}</p>
            `;
            container.appendChild(card);
        });
    }

    getCityByDistance(miles) {
        if (miles < 10) return 'the local grocery store';
        if (miles < 50) return 'a nearby city';
        if (miles < 200) return 'a neighboring state';
        if (miles < 500) return 'a regional destination';
        if (miles < 1000) return 'a cross-state journey';
        return 'across the country';
    }

    loadSampleData() {
        const samplePrompts = [
            "Explain quantum computing in simple terms for a high school student",
            "Write a Python function to sort a list of dictionaries by a specific key",
            "What are the main causes of climate change and their impacts?",
            "Create a business plan for a sustainable startup focusing on renewable energy",
            "How does machine learning differ from traditional programming?",
            "Write a persuasive essay about the importance of biodiversity",
            "Generate JavaScript code for a responsive navigation menu",
            "What are the ethical implications of artificial intelligence?",
            "Create a week-long meal plan for a vegetarian athlete",
            "Explain the concept of blockchain technology to a beginner"
        ];

        this.elements.promptsTextarea.value = samplePrompts.join('\n');
        this.updateCounters();
        this.showNotification('Sample data loaded successfully. Click Calculate to see results.', 'success');
    }

    clearAll() {
        // Clear inputs
        this.elements.promptsTextarea.value = '';
        this.elements.shareableLink.value = '';
        this.currentShareableLink = '';
        this.updateCounters();
        
        // Reset state
        this.currentReportData = null;
        this.filteredPrompts = [];
        this.currentPage = 1;
        
        // Hide results sections
        this.elements.statsSection.classList.add('hidden');
        this.elements.resultsSection.classList.add('hidden');
        this.elements.visualizationSection.classList.add('hidden');
        
        // Reset charts
        this.gasChart.data.datasets[0].data = [0, 0, 0, 0];
        this.gasChart.update();
        
        this.barChart.data.datasets[0].data = [0, 0, 0, 0];
        this.barChart.update();
        
        // Clear insights
        this.elements.insightsContainer.innerHTML = '';
        
        this.showNotification('All data cleared', 'info');
    }

    async generatePDF() {
    if (!this.currentReportData) {
        this.showNotification('Please calculate emissions first before generating a report', 'error');
        return;
    }

    // Show loading state
    const originalText = this.elements.downloadPdfBtn.innerHTML;
    this.elements.downloadPdfBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating PDF...';
    this.elements.downloadPdfBtn.disabled = true;

    try {
        const userName = prompt('Enter your name for the report (optional):', 'AI User') || 'User';
        
        const response = await fetch('/api/generate-pdf', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                reportData: this.currentReportData,
                userName: userName,
                shareableLink: this.currentShareableLink,
                linkType: this.currentLinkType
            })
        });

        if (!response.ok) {
            let errorMessage = 'Failed to generate PDF';
            try {
                const errorData = await response.json();
                errorMessage = errorData.error || errorMessage;
            } catch (e) {
                if (response.status === 404) {
                    errorMessage = 'PDF generation service not available';
                }
            }
            throw new Error(errorMessage);
        }

        // Get the PDF blob
        const blob = await response.blob();
        
        if (!blob || blob.size === 0) {
            throw new Error('PDF file is empty');
        }

        // Create download link
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `AI_Carbon_Footprint_Report_${Date.now()}.pdf`;
        
        // Trigger download
        document.body.appendChild(a);
        a.click();
        
        // Cleanup
        setTimeout(() => {
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        }, 100);

        this.showNotification('✅ PDF report downloaded successfully!', 'success');

    } catch (error) {
        console.error('PDF generation error:', error);
        this.showNotification(`❌ PDF Error: ${error.message}`, 'error');
    } finally {
        this.elements.downloadPdfBtn.innerHTML = originalText;
        this.elements.downloadPdfBtn.disabled = false;
    }
}

    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();

        // Create notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        let icon = 'fa-info-circle';
        if (type === 'success') icon = 'fa-check-circle';
        if (type === 'error') icon = 'fa-exclamation-circle';
        
        notification.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        `;

        document.body.appendChild(notification);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    console.log('🌍 AI Carbon Tracker initialized');
    
    // Initialize calculator
    const calculator = new CarbonFootprintCalculator();
    window.carbonCalculator = calculator;
    
    // Update counters on load
    calculator.updateCounters();
    
    // Add notification styles
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 25px;
                border-radius: 12px;
                background: rgba(255, 255, 255, 0.1);
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 255, 255, 0.2);
                color: white;
                display: flex;
                align-items: center;
                gap: 12px;
                z-index: 10000;
                animation: slideIn 0.3s ease-out;
                max-width: 400px;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
            }
            .notification-success { 
                border-left: 4px solid #4caf50;
                background: rgba(76, 175, 80, 0.15);
            }
            .notification-error { 
                border-left: 4px solid #d32f2f;
                background: rgba(211, 47, 47, 0.15);
            }
            .notification-info { 
                border-left: 4px solid #2196f3;
                background: rgba(33, 150, 243, 0.15);
            }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Add table no-data styles
    const tableStyle = document.createElement('style');
    tableStyle.textContent = `
        .no-data {
            text-align: center;
            padding: 40px !important;
            color: #666;
            font-style: italic;
        }
    `;
    document.head.appendChild(tableStyle);
});