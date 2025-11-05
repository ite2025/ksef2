// Application State (in-memory)
const state = {
    currentStep: 1,
    hasSymphony: null,
    symphonyModules: {
        handel: false,
        finance: false,
        eDocs: false
    },
    otherSystems: {
        sales: '',
        finance: ''
    },
    invoiceSalesCount: 0,
    invoicePurchaseCount: 0,
    needsWorkflow365: false,
    workflowStands: 0
};

// Pricing Data
const pricing = {
    packages: [
        { name: 'Mini', limit: 120, annual: 59.00 },
        { name: 'Starter', limit: 500, annual: 190.00 },
        { name: 'Basic', limit: 2000, annual: 690.00 },
        { name: 'Standard', limit: 10000, annual: 1900.00 },
        { name: 'Optimum', limit: 20000, annual: 3400.00 },
        { name: 'Premium', limit: 50000, annual: 6900.00 },
        { name: 'Enterprise', limit: 100000, annual: 10900.00 }
    ],
    implementation: {
        withEDocs: {
            hoursTotal: 14,
            hourlyRate: 300,
            total: 4200,
            breakdown: [
                { item: 'Aktualizacja Symfonia ERP', hours: 7 },
                { item: 'Konfiguracja KSeF Plus', hours: 7 }
            ]
        },
        withDocumentFlow: {
            hoursTotal: 47,
            hourlyRate: 300,
            breakdown: [
                { item: 'Diagnoza przedwdrożeniowa', hours: 4 },
                { item: 'Aktualizacja Symfonia ERP', hours: 7 },
                { item: 'Konfiguracja KSeF Plus', hours: 4 },
                { item: 'Konfiguracja ITE Workflow365', hours: 21 },
                { item: 'Konfiguracja Symfonia Handel, FK', hours: 4 },
                { item: 'Asysta powdrożeniowa', hours: 7 }
            ]
        },
        withoutDocumentFlow: {
            hoursTotal: 11,
            hourlyRate: 300,
            breakdown: [
                { item: 'Aktualizacja Symfonia ERP', hours: 7 },
                { item: 'Konfiguracja KSeF Plus', hours: 4 }
            ]
        }
    },
    workflow365: {
        annualPerStand: 1300.00
    }
};

// Initialize
function init() {
    updateProgress();
}

// Progress Bar
function updateProgress() {
    const totalSteps = 6;
    const progress = (state.currentStep / totalSteps) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
    document.getElementById('progressText').textContent = `Krok ${state.currentStep} z ${totalSteps}`;
}

// Navigation
function showStep(stepNumber) {
    // Hide all steps
    document.querySelectorAll('.step').forEach(step => {
        step.classList.remove('active');
    });
    
    // Show current step
    const stepId = 'step' + stepNumber;
    const stepElement = document.getElementById(stepId);
    if (stepElement) {
        stepElement.classList.add('active');
    }
    
    state.currentStep = stepNumber;
    updateProgress();
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Step 1: Symphony Check
function setSymphony(hasSymphony) {
    state.hasSymphony = hasSymphony;
    
    if (hasSymphony) {
        showStep('2a');
    } else {
        showStep('2b');
    }
}

// Step 2a: Update Symphony Modules
function updateModules() {
    state.symphonyModules.handel = document.getElementById('moduleHandel').checked;
    state.symphonyModules.finance = document.getElementById('moduleFinance').checked;
    state.symphonyModules.eDocs = document.getElementById('moduleEDocs').checked;
}

// Step 2a: Next from Modules
function nextFromModules() {
    if (!state.symphonyModules.handel && !state.symphonyModules.finance) {
        alert('Proszę wybrać co najmniej jeden moduł');
        return;
    }
    
    prepareStep3();
    showStep(3);
}

// Step 2b: Next from Other Systems
function nextFromOtherSystems() {
    const sales = document.getElementById('otherSalesSystem').value.trim();
    const finance = document.getElementById('otherFinanceSystem').value.trim();
    
    if (!sales || !finance) {
        alert('Proszę wypełnić oba pola');
        return;
    }
    
    state.otherSystems.sales = sales;
    state.otherSystems.finance = finance;
    
    prepareStep3();
    showStep(3);
}

// Format number with thousand separators (space)
function formatNumberWithSpaces(num) {
    if (num === 0 || num === '') return '0';
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

// Format currency with thousand separators (space) and decimal comma
function formatCurrency(amount) {
    return amount.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(',', ',').replace(/\s/g, ' ');
}

// Update invoice sum display
function updateInvoiceSum() {
    const salesInput = document.getElementById('invoiceSales');
    const purchaseInput = document.getElementById('invoicePurchase');
    const sumDisplay = document.getElementById('invoiceSum');
    
    if (!sumDisplay) return;
    
    let total = 0;
    
    if (salesInput) {
        const salesValue = parseInt(salesInput.value) || 0;
        total += salesValue;
    }
    
    if (purchaseInput) {
        const purchaseValue = parseInt(purchaseInput.value) || 0;
        total += purchaseValue;
    }
    
    sumDisplay.textContent = formatNumberWithSpaces(total);
}

// Prepare Step 3 based on selections
function prepareStep3() {
    const container = document.getElementById('invoiceFields');
    let html = '';
    
    if (!state.hasSymphony) {
        // Other systems - both fields
        html = `
            <div class="form-group">
                <label class="form-label">Liczba faktur sprzedaży rocznie:</label>
                <input type="number" class="form-input" id="invoiceSales" min="0" placeholder="np. 1000" oninput="updateInvoiceSum()">
            </div>
            <div class="form-group">
                <label class="form-label">Liczba faktur zakupu rocznie:</label>
                <input type="number" class="form-input" id="invoicePurchase" min="0" placeholder="np. 500" oninput="updateInvoiceSum()">
            </div>
            <div class="form-group" style="margin-top: 20px; padding: 16px; background: rgba(59, 130, 246, 0.1); border-radius: 10px; border-left: 4px solid #3B82F6;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-weight: 600; color: #1F2937;">Razem faktur rocznie:</span>
                    <span id="invoiceSum" style="font-size: 20px; font-weight: 700; color: #2563EB;">0</span>
                </div>
            </div>
        `;
    } else {
        const hasHandel = state.symphonyModules.handel;
        const hasFinance = state.symphonyModules.finance;
        
        if (hasHandel && hasFinance) {
            // Both
            html = `
                <div class="form-group">
                    <label class="form-label">Liczba faktur sprzedaży rocznie:</label>
                    <input type="number" class="form-input" id="invoiceSales" min="0" placeholder="np. 1000" oninput="updateInvoiceSum()">
                </div>
                <div class="form-group">
                    <label class="form-label">Liczba faktur zakupu rocznie:</label>
                    <input type="number" class="form-input" id="invoicePurchase" min="0" placeholder="np. 500" oninput="updateInvoiceSum()">
                </div>
                <div class="form-group" style="margin-top: 20px; padding: 16px; background: rgba(59, 130, 246, 0.1); border-radius: 10px; border-left: 4px solid #3B82F6;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-weight: 600; color: #1F2937;">Razem faktur rocznie:</span>
                        <span id="invoiceSum" style="font-size: 20px; font-weight: 700; color: #2563EB;">0</span>
                    </div>
                </div>
            `;
        } else if (hasHandel) {
            // Only sales
            html = `
                <div class="form-group">
                    <label class="form-label">Liczba faktur sprzedaży rocznie:</label>
                    <input type="number" class="form-input" id="invoiceSales" min="0" placeholder="np. 1000" oninput="updateInvoiceSum()">
                </div>
                <div class="form-group" style="margin-top: 20px; padding: 16px; background: rgba(59, 130, 246, 0.1); border-radius: 10px; border-left: 4px solid #3B82F6;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-weight: 600; color: #1F2937;">Razem faktur rocznie:</span>
                        <span id="invoiceSum" style="font-size: 20px; font-weight: 700; color: #2563EB;">0</span>
                    </div>
                </div>
            `;
        } else if (hasFinance) {
            // Only purchase
            html = `
                <div class="form-group">
                    <label class="form-label">Liczba faktur zakupu rocznie:</label>
                    <input type="number" class="form-input" id="invoicePurchase" min="0" placeholder="np. 500" oninput="updateInvoiceSum()">
                </div>
                <div class="form-group" style="margin-top: 20px; padding: 16px; background: rgba(59, 130, 246, 0.1); border-radius: 10px; border-left: 4px solid #3B82F6;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-weight: 600; color: #1F2937;">Razem faktur rocznie:</span>
                        <span id="invoiceSum" style="font-size: 20px; font-weight: 700; color: #2563EB;">0</span>
                    </div>
                </div>
            `;
        }
    }
    
    container.innerHTML = html;
    
    // Initialize sum display
    setTimeout(() => updateInvoiceSum(), 0);
}

// Step 3: Next from Invoices
function nextFromInvoices() {
    const salesInput = document.getElementById('invoiceSales');
    const purchaseInput = document.getElementById('invoicePurchase');
    
    if (salesInput) {
        const sales = parseInt(salesInput.value);
        if (isNaN(sales) || sales < 0) {
            alert('Proszę podać prawidłową liczbę faktur sprzedaży');
            return;
        }
        state.invoiceSalesCount = sales;
    }
    
    if (purchaseInput) {
        const purchase = parseInt(purchaseInput.value);
        if (isNaN(purchase) || purchase < 0) {
            alert('Proszę podać prawidłową liczbę faktur zakupu');
            return;
        }
        state.invoicePurchaseCount = purchase;
    }
    
    // Check if we need step 4 (Workflow)
    if (state.hasSymphony && state.symphonyModules.eDocs) {
        // Skip step 4, go to summary
        generateSummary();
        showStep(5);
    } else {
        // Show step 4
        showStep(4);
    }
}

// Step 4: Set Workflow Need
function setWorkflowNeed(needs) {
    state.needsWorkflow365 = needs;
    
    if (needs) {
        document.getElementById('workflowStandsContainer').style.display = 'block';
        document.getElementById('workflowBackButton').style.display = 'none';
    } else {
        state.workflowStands = 0;
        generateSummary();
        showStep(5);
    }
}

// Step 4: Next from Workflow
function nextFromWorkflow() {
    const stands = parseInt(document.getElementById('workflowStands').value);
    
    if (isNaN(stands) || stands < 1) {
        alert('Proszę podać prawidłową liczbę stanowisk (minimum 1)');
        return;
    }
    
    state.workflowStands = stands;
    generateSummary();
    showStep(5);
}

// Previous Step
function previousStep() {
    if (state.currentStep === 1) return;
    
    // Special handling for step navigation
    const currentStepElement = document.querySelector('.step.active');
    const currentStepId = currentStepElement.id;
    
    if (currentStepId === 'step2a' || currentStepId === 'step2b') {
        showStep(1);
    } else if (currentStepId === 'step3') {
        if (state.hasSymphony) {
            showStep('2a');
        } else {
            showStep('2b');
        }
    } else if (currentStepId === 'step4') {
        showStep(3);
    } else if (currentStepId === 'step5') {
        if (state.hasSymphony && state.symphonyModules.eDocs) {
            showStep(3);
        } else {
            showStep(4);
        }
    } else if (currentStepId === 'step6') {
        showStep(5);
    }
}

// Calculate Package
function calculatePackage(invoiceCount) {
    for (let pkg of pricing.packages) {
        if (invoiceCount <= pkg.limit) {
            return pkg;
        }
    }
    return pricing.packages[pricing.packages.length - 1];
}

// Generate Summary
function generateSummary() {
    const container = document.getElementById('summaryContent');
    let html = '';
    
    let totalSubscription = 0;
    let totalImplementation = 0;
    
    // Subscription Section
    html += '<div class="summary-section">';
    html += '<h3>💳 Subskrypcja (12 miesięcy)</h3>';
    
    // Symfonia KSeF Plus (only if has Symphony and Handel)
    if (state.hasSymphony && state.symphonyModules.handel) {
        const totalInvoices = state.invoiceSalesCount + state.invoicePurchaseCount;
        const pkg = calculatePackage(totalInvoices);
        const annualCost = pkg.annual;
        totalSubscription += annualCost;
        
        html += '<div class="summary-item">';
        html += '<div class="summary-item-label">';
        html += `Symfonia KSeF Plus - pakiet ${pkg.name}`;
        html += `<div class="package-info">Do ${formatNumberWithSpaces(pkg.limit)} faktur rocznie (suma zakupu i sprzedaży)</div>`;
        html += '</div>';
        html += `<div class="summary-item-value">${formatCurrency(annualCost)} zł/rok</div>`;
        html += '</div>';
    }
    
    // ITE Workflow365 System
    const hasEDocs = state.hasSymphony && state.symphonyModules.eDocs;
    
    // Add ITE Workflow365 if:
    // 1. Has Symphony without eDocs and needs workflow with stands > 0
    // 2. No Symphony and needs workflow with stands > 0
    // 3. No Symphony and doesn't need workflow (still add 1 stand)
    let showWorkflow365 = false;
    let workflow365Stands = 0;
    
    if (!state.hasSymphony) {
        // No Symfonia: always show ITE Workflow365
        showWorkflow365 = true;
        workflow365Stands = state.workflowStands > 0 ? state.workflowStands : 1;
    } else if (!hasEDocs && state.needsWorkflow365 && state.workflowStands > 0) {
        // Has Symfonia without eDocs but needs workflow
        showWorkflow365 = true;
        workflow365Stands = state.workflowStands;
    }
    
    if (showWorkflow365) {
        const workflowAnnual = workflow365Stands * pricing.workflow365.annualPerStand;
        totalSubscription += workflowAnnual;
        
        html += '<div class="summary-item">';
        html += '<div class="summary-item-label">';
        html += `ITE Workflow365 - ${workflow365Stands} ${workflow365Stands === 1 ? 'stanowisko' : 'stanowiska/stanowisk'}`;
        html += `<div class="package-info">Elektroniczny obieg dokumentów</div>`;
        html += '</div>';
        html += `<div class="summary-item-value">${formatCurrency(workflowAnnual)} zł/rok</div>`;
        html += '</div>';
    }
    
    html += '<div class="summary-total">';
    html += '<div class="summary-total-label">Razem subskrypcja roczna:</div>';
    html += `<div class="summary-total-value">${formatCurrency(totalSubscription)} zł</div>`;
    html += '</div>';
    html += '</div>';
    
    // Implementation Section
    html += '<div class="summary-section">';
    html += '<h3>🔧 Wdrożenie (jednorazowo)</h3>';
    
    if (state.hasSymphony) {
        // Has eDokumenty - simplified implementation
        if (state.symphonyModules.eDocs) {
            totalImplementation = pricing.implementation.withEDocs.total;
            
            html += '<div class="summary-breakdown">';
            pricing.implementation.withEDocs.breakdown.forEach(item => {
                const cost = item.hours * pricing.implementation.withEDocs.hourlyRate;
                html += '<div class="breakdown-item">';
                html += `<span>${item.item} (${item.hours} godz.)</span>`;
                html += `<span>${formatCurrency(cost)} zł</span>`;
                html += '</div>';
            });
            html += '</div>';
            
            html += '<div class="summary-total">';
            html += '<div class="summary-total-label">Razem wdrożenie:</div>';
            html += `<div class="summary-total-value">${formatCurrency(totalImplementation)} zł</div>`;
            html += '</div>';
            html += `<div class="individual-pricing">${pricing.implementation.withEDocs.hoursTotal} godzin × ${pricing.implementation.withEDocs.hourlyRate} zł/godz.</div>`;
        }
        // Has both Handel AND Finance - full implementation or without workflow
        else if (state.symphonyModules.handel && state.symphonyModules.finance) {
            if (state.needsWorkflow365) {
                // Full implementation with document flow
                totalImplementation = pricing.implementation.withDocumentFlow.hoursTotal * pricing.implementation.withDocumentFlow.hourlyRate;
                
                html += '<div class="summary-breakdown">';
                pricing.implementation.withDocumentFlow.breakdown.forEach(item => {
                    const cost = item.hours * pricing.implementation.withDocumentFlow.hourlyRate;
                    html += '<div class="breakdown-item">';
                    html += `<span>${item.item} (${item.hours} godz.)</span>`;
                    html += `<span>${formatCurrency(cost)} zł</span>`;
                    html += '</div>';
                });
                html += '</div>';
                
                html += '<div class="summary-total">';
                html += '<div class="summary-total-label">Razem wdrożenie:</div>';
                html += `<div class="summary-total-value">${formatCurrency(totalImplementation)} zł</div>`;
                html += '</div>';
                html += `<div class="individual-pricing">${pricing.implementation.withDocumentFlow.hoursTotal} godzin × ${pricing.implementation.withDocumentFlow.hourlyRate} zł/godz.</div>`;
            } else {
                // Without document flow
                totalImplementation = pricing.implementation.withoutDocumentFlow.hoursTotal * pricing.implementation.withoutDocumentFlow.hourlyRate;
                
                html += '<div class="summary-breakdown">';
                pricing.implementation.withoutDocumentFlow.breakdown.forEach(item => {
                    const cost = item.hours * pricing.implementation.withoutDocumentFlow.hourlyRate;
                    html += '<div class="breakdown-item">';
                    html += `<span>${item.item} (${item.hours} godz.)</span>`;
                    html += `<span>${formatCurrency(cost)} zł</span>`;
                    html += '</div>';
                });
                html += '</div>';
                
                html += '<div class="summary-total">';
                html += '<div class="summary-total-label">Razem wdrożenie:</div>';
                html += `<div class="summary-total-value">${formatCurrency(totalImplementation)} zł</div>`;
                html += '</div>';
                html += `<div class="individual-pricing">${pricing.implementation.withoutDocumentFlow.hoursTotal} godzin × ${pricing.implementation.withoutDocumentFlow.hourlyRate} zł/godz.</div>`;
            }
        }
        // Only Handel OR only Finance
        else {
            if (state.needsWorkflow365) {
                // With document flow - full implementation
                totalImplementation = pricing.implementation.withDocumentFlow.hoursTotal * pricing.implementation.withDocumentFlow.hourlyRate;
                
                html += '<div class="summary-breakdown">';
                pricing.implementation.withDocumentFlow.breakdown.forEach(item => {
                    const cost = item.hours * pricing.implementation.withDocumentFlow.hourlyRate;
                    html += '<div class="breakdown-item">';
                    html += `<span>${item.item} (${item.hours} godz.)</span>`;
                    html += `<span>${formatCurrency(cost)} zł</span>`;
                    html += '</div>';
                });
                html += '</div>';
                
                html += '<div class="summary-total">';
                html += '<div class="summary-total-label">Razem wdrożenie:</div>';
                html += `<div class="summary-total-value">${formatCurrency(totalImplementation)} zł</div>`;
                html += '</div>';
                html += `<div class="individual-pricing">${pricing.implementation.withDocumentFlow.hoursTotal} godzin × ${pricing.implementation.withDocumentFlow.hourlyRate} zł/godz.</div>`;
            } else {
                // Without document flow - simplified
                totalImplementation = pricing.implementation.withoutDocumentFlow.hoursTotal * pricing.implementation.withoutDocumentFlow.hourlyRate;
                
                html += '<div class="summary-breakdown">';
                pricing.implementation.withoutDocumentFlow.breakdown.forEach(item => {
                    const cost = item.hours * pricing.implementation.withoutDocumentFlow.hourlyRate;
                    html += '<div class="breakdown-item">';
                    html += `<span>${item.item} (${item.hours} godz.)</span>`;
                    html += `<span>${formatCurrency(cost)} zł</span>`;
                    html += '</div>';
                });
                html += '</div>';
                
                html += '<div class="summary-total">';
                html += '<div class="summary-total-label">Razem wdrożenie:</div>';
                html += `<div class="summary-total-value">${formatCurrency(totalImplementation)} zł</div>`;
                html += '</div>';
                html += `<div class="individual-pricing">${pricing.implementation.withoutDocumentFlow.hoursTotal} godzin × ${pricing.implementation.withoutDocumentFlow.hourlyRate} zł/godz.</div>`;
            }
        }
    } else {
        html += '<div class="summary-highlight">';
        html += '<p><strong>Wycena indywidualna</strong></p>';
        html += '<p>Wdrożenie obejmuje integrację z podanymi systemami:</p>';
        html += '<ul style="margin: 8px 0 0 20px;">';
        html += `<li>${state.otherSystems.sales} (system sprzedaży)</li>`;
        html += `<li>${state.otherSystems.finance} (system finansów)</li>`;
        html += '</ul>';
        html += '</div>';
    }
    
    html += '</div>';
    
    // Financial Summary
    html += '<div class="summary-section">';
    html += '<h3>📊 Podsumowanie finansowe</h3>';
    
    html += '<div class="summary-item">';
    html += '<div class="summary-item-label">Subskrypcja (12 miesięcy):</div>';
    html += `<div class="summary-item-value">${formatCurrency(totalSubscription)} zł</div>`;
    html += '</div>';
    
    html += '<div class="summary-item">';
    html += '<div class="summary-item-label">Wdrożenie (jednorazowo):</div>';
    if (totalImplementation > 0) {
        html += `<div class="summary-item-value">${formatCurrency(totalImplementation)} zł</div>`;
    } else {
        html += '<div class="summary-item-value">Wycena indywidualna</div>';
    }
    html += '</div>';
    
    if (totalImplementation > 0) {
        const totalYear1 = totalSubscription + totalImplementation;
        html += '<div class="summary-total">';
        html += '<div class="summary-total-label">RAZEM (rok 1):</div>';
        html += `<div class="summary-total-value">${formatCurrency(totalYear1)} zł</div>`;
        html += '</div>';
    }
    
    html += '<div class="summary-highlight">';
    html += '<p><strong>💡 Koszt odnowienia w kolejnych latach:</strong></p>';
    html += `<p>${formatCurrency(totalSubscription)} zł (tylko subskrypcja)</p>`;
    html += '</div>';
    
    html += '</div>';
    
    container.innerHTML = html;
}

// Generate PDF
function generatePDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Set font
    doc.setFont('helvetica');
    
    // Header
    doc.setFontSize(20);
    doc.setTextColor(37, 99, 235);
    doc.text('IT Excellence', 20, 20);
    
    doc.setFontSize(16);
    doc.setTextColor(31, 41, 55);
    doc.text('Oferta wdrożenia KSeF', 20, 30);
    
    // Date
    doc.setFontSize(10);
    doc.setTextColor(107, 114, 128);
    const today = new Date();
    doc.text(`Data: ${today.toLocaleDateString('pl-PL')}`, 20, 38);
    doc.text('Ważność oferty: 30 dni', 20, 43);
    
    let yPos = 55;
    
    // Client Data
    doc.setFontSize(14);
    doc.setTextColor(37, 99, 235);
    doc.text('Informacje o systemach:', 20, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);
    
    if (state.hasSymphony) {
        doc.text('System: Symfonia', 25, yPos);
        yPos += 6;
        if (state.symphonyModules.handel) doc.text('- Symfonia Handel', 30, yPos), yPos += 6;
        if (state.symphonyModules.finance) doc.text('- Symfonia Finanse i Księgowość', 30, yPos), yPos += 6;
        if (state.symphonyModules.eDocs) doc.text('- Symfonia eDokumenty', 30, yPos), yPos += 6;
    } else {
        doc.text(`System sprzedaży: ${state.otherSystems.sales}`, 25, yPos);
        yPos += 6;
        doc.text(`System finansów: ${state.otherSystems.finance}`, 25, yPos);
        yPos += 6;
    }
    
    if (state.invoiceSalesCount > 0) {
        doc.text(`Faktury sprzedaży rocznie: ${formatNumberWithSpaces(state.invoiceSalesCount)}`, 25, yPos);
        yPos += 6;
    }
    if (state.invoicePurchaseCount > 0) {
        doc.text(`Faktury zakupu rocznie: ${formatNumberWithSpaces(state.invoicePurchaseCount)}`, 25, yPos);
        yPos += 6;
    }
    
    yPos += 5;
    
    // Subscription
    doc.setFontSize(14);
    doc.setTextColor(37, 99, 235);
    doc.text('Subskrypcja (12 miesięcy):', 20, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);
    
    let totalSub = 0;
    
    if (state.hasSymphony && state.symphonyModules.handel) {
        const totalInvoices = state.invoiceSalesCount + state.invoicePurchaseCount;
        const pkg = calculatePackage(totalInvoices);
        const annual = pkg.annual;
        totalSub += annual;
        doc.text(`Symfonia KSeF Plus - ${pkg.name}`, 25, yPos);
        yPos += 6;
        doc.text(`${formatCurrency(annual)} zł`, 160, yPos - 6);
    }
    
    // ITE Workflow365 for PDF
    const hasEDocsPDF = state.hasSymphony && state.symphonyModules.eDocs;
    let showWorkflow365PDF = false;
    let workflow365StandsPDF = 0;
    
    if (!state.hasSymphony) {
        showWorkflow365PDF = true;
        workflow365StandsPDF = state.workflowStands > 0 ? state.workflowStands : 1;
    } else if (!hasEDocsPDF && state.needsWorkflow365 && state.workflowStands > 0) {
        showWorkflow365PDF = true;
        workflow365StandsPDF = state.workflowStands;
    }
    
    if (showWorkflow365PDF) {
        const workflowAnnual = workflow365StandsPDF * pricing.workflow365.annualPerStand;
        totalSub += workflowAnnual;
        doc.text(`ITE Workflow365 - ${workflow365StandsPDF} stanowisk`, 25, yPos);
        yPos += 6;
        doc.text(`${formatCurrency(workflowAnnual)} zł`, 160, yPos - 6);
    }
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`Razem: ${formatCurrency(totalSub)} zł`, 25, yPos);
    yPos += 10;
    
    // Implementation
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(14);
    doc.setTextColor(37, 99, 235);
    doc.text('Wdrożenie (jednorazowo):', 20, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);
    
    let totalImpl = 0;
    
    if (state.hasSymphony) {
        if (state.symphonyModules.eDocs) {
            totalImpl = pricing.implementation.withEDocs.total;
            pricing.implementation.withEDocs.breakdown.forEach(item => {
                const cost = item.hours * pricing.implementation.withEDocs.hourlyRate;
                doc.text(`${item.item} (${item.hours}h)`, 25, yPos);
                doc.text(`${formatCurrency(cost)} zł`, 160, yPos);
                yPos += 6;
            });
        } else if (state.symphonyModules.handel && state.symphonyModules.finance) {
            if (state.needsWorkflow365) {
                totalImpl = pricing.implementation.withDocumentFlow.hoursTotal * pricing.implementation.withDocumentFlow.hourlyRate;
                pricing.implementation.withDocumentFlow.breakdown.forEach(item => {
                    const cost = item.hours * pricing.implementation.withDocumentFlow.hourlyRate;
                    doc.text(`${item.item} (${item.hours}h)`, 25, yPos);
                    doc.text(`${formatCurrency(cost)} zł`, 160, yPos);
                    yPos += 6;
                });
            } else {
                totalImpl = pricing.implementation.withoutDocumentFlow.hoursTotal * pricing.implementation.withoutDocumentFlow.hourlyRate;
                pricing.implementation.withoutDocumentFlow.breakdown.forEach(item => {
                    const cost = item.hours * pricing.implementation.withoutDocumentFlow.hourlyRate;
                    doc.text(`${item.item} (${item.hours}h)`, 25, yPos);
                    doc.text(`${formatCurrency(cost)} zł`, 160, yPos);
                    yPos += 6;
                });
            }
        } else {
            if (state.needsWorkflow365) {
                totalImpl = pricing.implementation.withDocumentFlow.hoursTotal * pricing.implementation.withDocumentFlow.hourlyRate;
                pricing.implementation.withDocumentFlow.breakdown.forEach(item => {
                    const cost = item.hours * pricing.implementation.withDocumentFlow.hourlyRate;
                    doc.text(`${item.item} (${item.hours}h)`, 25, yPos);
                    doc.text(`${formatCurrency(cost)} zł`, 160, yPos);
                    yPos += 6;
                });
            } else {
                totalImpl = pricing.implementation.withoutDocumentFlow.hoursTotal * pricing.implementation.withoutDocumentFlow.hourlyRate;
                pricing.implementation.withoutDocumentFlow.breakdown.forEach(item => {
                    const cost = item.hours * pricing.implementation.withoutDocumentFlow.hourlyRate;
                    doc.text(`${item.item} (${item.hours}h)`, 25, yPos);
                    doc.text(`${formatCurrency(cost)} zł`, 160, yPos);
                    yPos += 6;
                });
            }
        }
        
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(`Razem: ${formatCurrency(totalImpl)} zł`, 25, yPos);
        yPos += 10;
        
        // Total Year 1
        const totalYear1 = totalSub + totalImpl;
        doc.setFontSize(14);
        doc.setTextColor(37, 99, 235);
        doc.text(`RAZEM (rok 1): ${formatCurrency(totalYear1)} zł`, 20, yPos);
        yPos += 10;
    } else {
        doc.text('Wycena indywidualna', 25, yPos);
        yPos += 6;
        doc.text('Integracja z podanymi systemami', 25, yPos);
        yPos += 10;
    }
    
    // Renewal
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(31, 41, 55);
    doc.text('Koszt odnowienia w kolejnych latach:', 20, yPos);
    yPos += 6;
    doc.text(`${formatCurrency(totalSub)} zł (tylko subskrypcja)`, 20, yPos);
    
    // Disclaimer
    yPos += 15;
    doc.setFontSize(9);
    doc.setTextColor(120, 53, 15);
    doc.text('Uwaga: Przedstawione wartości są szacunkowe i mogą ulec zmianie', 20, yPos);
    doc.text('po szczegółowej analizie potrzeb firmy.', 20, yPos + 5);
    
    // Footer
    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text('© 2025 IT Excellence. Wszelkie prawa zastrzeżone.', 20, 280);
    
    // Save PDF
    doc.save('oferta-kseff-it-excellence.pdf');
}

// Show Email Step
function showEmailStep() {
    showStep(6);
}

// Send Email
function sendEmail() {
    const emailInput = document.getElementById('userEmail');
    const email = emailInput.value.trim();
    
    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showMessage('error', 'Proszę podać prawidłowy adres email');
        return;
    }
    
    // Simulate email sending (in real app, this would call a backend API)
    showMessage('success', `Oferta została wysłana na adres: ${email}`);
    
    // Generate and "send" PDF
    setTimeout(() => {
        generatePDF();
        showMessage('success', 'Oferta została również pobrana na Twoje urządzenie.');
        
        // Show return button after 3 seconds
        setTimeout(() => {
            const messageDiv = document.getElementById('emailMessage');
            messageDiv.innerHTML += '<br><br><button class="btn btn-primary" onclick="resetCalculator()">Powrót do początku</button>';
        }, 2000);
    }, 1000);
}

// Show Message
function showMessage(type, message) {
    const messageDiv = document.getElementById('emailMessage');
    messageDiv.className = 'message ' + type;
    messageDiv.textContent = message;
    messageDiv.style.display = 'block';
}

// Reset Calculator
function resetCalculator() {
    // Reset state
    state.currentStep = 1;
    state.hasSymphony = null;
    state.symphonyModules = { handel: false, finance: false, eDocs: false };
    state.otherSystems = { sales: '', finance: '' };
    state.invoiceSalesCount = 0;
    state.invoicePurchaseCount = 0;
    state.needsWorkflow365 = false;
    state.workflowStands = 0;
    
    // Reset form inputs
    document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
    document.querySelectorAll('input[type="text"], input[type="number"], input[type="email"]').forEach(input => input.value = '');
    
    // Reset workflow display
    document.getElementById('workflowStandsContainer').style.display = 'none';
    document.getElementById('workflowBackButton').style.display = 'flex';
    
    // Show first step
    showStep(1);
}

// Initialize on load
window.addEventListener('DOMContentLoaded', init);