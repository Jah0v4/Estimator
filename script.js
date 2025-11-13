// --- Constants (Adjust your rates here) ---
const LABOUR_RATES = {
    mosaic: 130, metro: 85, small: 70, medium: 65, large: 75
};
// NEW: Substrate prep rates per m²
const PREP_RATES = {
    jacko: 25, plasterboard: 20, hardie: 15, none: 0
};
const ADHESIVE_COST = 25;
const ADHESIVE_COVERAGE = 3.5; // m² per bag
const TRIM_COST = 16;
const TRIM_LENGTH = 2.2; // meters per length
const SOCKET_PRICE = 20;
const SUNDRIES_FIRST_DAY = 35;
const SUNDRIES_THEREAFTER = 10;
// Placeholder rates for extras
const MITER_RATE = 15;
const NICHE_SIMPLE_RATE = 70;
const NICHE_COMPLEX_RATE = 120;
// --- End of Constants ---


// Function to add a new Job Area block
const addJobArea = () => {
    const container = document.getElementById('job-area-container');
    const areaId = `area-${Date.now()}`;
    const newAreaBlock = document.createElement('div');
    newAreaBlock.classList.add('job-area-block');
    newAreaBlock.id = areaId;

    newAreaBlock.innerHTML = `
        <fieldset>
            <legend>New Job Area</legend>
            <button class="remove-btn" style="float: right;" onclick="removeJobArea('${areaId}')">Remove Area</button>
            <div class="area-settings">
                <input type="text" class="area-name" placeholder="Area Name (e.g., Kitchen Floor)" oninput="calculateCost()">
                
                <label for="tile-format-${areaId}">Tile Format:</label>
                <select id="tile-format-${areaId}" class="tile-format-select" onchange="calculateCost()">
                    <option value="medium">Medium (60x60) - £65/m²</option>
                    <option value="mosaic">Mosaic - £130/m²</option>
                    <option value="metro">Metro - £85/m²</option>
                    <option value="small">Small - £70/m²</option>
                    <option value="large">Large - £75/m²</option>
                </select>
                
                <label for="tile-material-cost-${areaId}">Tile Material Cost (£/m²):</label>
                <input type="number" id="tile-material-cost-${areaId}" class="tile-material-cost" value="30" min="0" step="0.01" oninput="calculateCost()">
            </div>
            
            <div class="area-lines" id="measurement-lines-${areaId}">
                </div>
            
            <button onclick="addMeasurementLine('${areaId}')">+ Add Measurement Line</button>
            <div class="area-subtotal">Area Total: <span class="area-sqm-subtotal">0.00</span> m²</div>
        </fieldset>
    `;
    
    container.appendChild(newAreaBlock);
    addMeasurementLine(areaId); // Add one measurement line by default
}

// Function to add a measurement line *to a specific area*
const addMeasurementLine = (areaId) => {
    const container = document.getElementById(`measurement-lines-${areaId}`);
    const lineId = `line-${Date.now()}`;
    const newLine = document.createElement('div');
    newLine.classList.add('measurement-line');
    newLine.id = lineId;
    newLine.setAttribute('data-area-id', areaId); 

    // *** UPDATED with Substrate dropdown ***
    newLine.innerHTML = `
        <input type="text" class="line-name" placeholder="Line Name (e.g., Main Wall)" oninput="calculateCost()">
        <select class="line-type" onchange="calculateCost()">
            <option value="wall">Wall</option>
            <option value="floor">Floor</option>
        </select>
        <input type="number" class="length-mm" placeholder="Length (mm)" min="0" value="1000" oninput="calculateCost()">
        <input type="number" class="height-mm" placeholder="Height/Width (mm)" min="0" value="1000" oninput="calculateCost()">
        
        <select class="line-substrate" onchange="calculateCost()">
            <option value="none">No Prep</option>
            <option value="jacko">Jacko (£25/m²)</option>
            <option value="plasterboard">Plasterboard (£20/m²)</option>
            <option value="hardie">Hardie (£15/m²)</option>
        </select>
        
        <span class="sqm-display">Area: 1.00 m²</span>
        <button class="remove-btn" onclick="removeMeasurementLine('${lineId}')">Remove Line</button>
    `;

    container.appendChild(newLine);
    calculateCost(); // Recalculate everything
}

// Function to remove a Job Area
const removeJobArea = (areaId) => {
    const areaToRemove = document.getElementById(areaId);
    if (areaToRemove) {
        areaToRemove.remove();
        calculateCost();
    }
}

// Function to remove a single measurement line
const removeMeasurementLine = (lineId) => {
    const lineToRemove = document.getElementById(lineId);
    if (lineToRemove) {
        lineToRemove.remove();
        calculateCost();
    }
}

// Function to calculate m² from mm inputs
const calculateSquareMeters = (lengthMM, heightMM) => {
    return (lengthMM * heightMM) / 1000000; // Return raw number
}

// --- Main Cost Calculation Function (THE ENGINE) ---
const calculateCost = () => {
    let grandTotalSqm = 0;
    let totalBaseLabourCost = 0;
    let totalTileMaterialCost = 0;
    let totalPrepLabourCost = 0; // NEW for prep

    // 1. Loop through each Job Area Block
    const jobAreas = document.querySelectorAll('.job-area-block');
    jobAreas.forEach(area => {
        let areaSubtotalSqm = 0;
        const tileFormat = area.querySelector('.tile-format-select').value;
        const labourRate = LABOUR_RATES[tileFormat] || 0;
        const tileMaterialRate = parseFloat(area.querySelector('.tile-material-cost').value) || 0;

        // Loop through all measurement lines *within this area*
        const linesInArea = area.querySelectorAll('.measurement-line');
        linesInArea.forEach(line => {
            const lengthMM = parseFloat(line.querySelector('.length-mm').value) || 0;
            const heightMM = parseFloat(line.querySelector('.height-mm').value) || 0;
            const lineSqm = calculateSquareMeters(lengthMM, heightMM);
            areaSubtotalSqm += lineSqm;
            
            // Update the display for that individual line
            line.querySelector('.sqm-display').textContent = `Area: ${lineSqm.toFixed(2)} m²`;

            // *** NEW: Calculate Prep Cost for this line ***
            const substrateType = line.querySelector('.line-substrate').value; // e.g., 'jacko'
            const prepRate = PREP_RATES[substrateType] || 0;
            totalPrepLabourCost += (lineSqm * prepRate);
        });

        // Update this area's subtotal display
        area.querySelector('.area-sqm-subtotal').textContent = areaSubtotalSqm.toFixed(2);

        // Add this area's totals to the grand totals
        grandTotalSqm += areaSubtotalSqm;
        totalBaseLabourCost += (areaSubtotalSqm * labourRate);
        totalTileMaterialCost += (areaSubtotalSqm * tileMaterialRate);
    });

    // Update the grand total m² display
    document.getElementById('total-sqm-all').textContent = grandTotalSqm.toFixed(2);

    // 2. Calculate Global Extras (Labour)
    const sockets = parseInt(document.getElementById('sockets').value) || 0;
    const mitersLinearMeters = parseFloat(document.getElementById('miters').value) || 0;
    const niches = parseInt(document.getElementById('niches').value) || 0;
    const nicheType = document.getElementById('niche-size').value;

    const chargeableSockets = Math.max(0, sockets - 3);
    const socketCost = chargeableSockets * SOCKET_PRICE;
    const miterCost = mitersLinearMeters * MITER_RATE;
    let nicheLabourCost = 0;
    if (nicheType === 'simple') nicheLabourCost = niches * NICHE_SIMPLE_RATE;
    if (nicheType === 'complex') nicheLabourCost = niches * NICHE_COMPLEX_RATE;
    
    const totalExtrasLabourCost = socketCost + miterCost + nicheLabourCost;

    // 3. NEW: Calculate Misc Labour Costs
    const miscLabourCost = parseFloat(document.getElementById('extra-cost-amount').value) || 0;

    // 4. Combine all Labour
    const totalLabourCost = totalBaseLabourCost + totalPrepLabourCost + totalExtrasLabourCost + miscLabourCost;

    // 5. Calculate Materials (based on grand total m²)
    const bagsRequired = Math.ceil(grandTotalSqm / ADHESIVE_COVERAGE);
    const adhesiveCost = bagsRequired * ADHESIVE_COST;
    
    const trimMeters = parseFloat(document.getElementById('trim-meters').value) || 0;
    const trimLengthsRequired = Math.ceil(trimMeters / TRIM_LENGTH);
    const trimCost = trimLengthsRequired * TRIM_COST;

    // 6. Calculate Sundries
    const estimatedDays = parseInt(document.getElementById('estimated-days').value) || 1;
    let sundriesCost = 0;
    if (estimatedDays === 1) sundriesCost = SUNDRIES_FIRST_DAY;
    else if (estimatedDays > 1) sundriesCost = SUNDRIES_FIRST_DAY + (SUNDRIES_THEREAFTER * (estimatedDays - 1));

    // 7. Apply "Customer Supplying" Logic
    const isCustomerSupplying = document.getElementById('customer-supplying').checked;
    let finalTileCost = totalTileMaterialCost;
    let finalAdhesiveCost = adhesiveCost;
    let finalTrimCost = trimCost;

    if (isCustomerSupplying) {
        finalTileCost = 0;
        finalAdhesiveCost = 0;
        finalTrimCost = 0;
        const extraAdhesiveBags = parseInt(document.getElementById('extra-adhesive').value) || 0;
        finalAdhesiveCost = extraAdhesiveBags * ADHESIVE_COST;
    }

    // 8. Calculate Subtotal
    const subtotal = finalTileCost + finalAdhesiveCost + finalTrimCost + totalLabourCost + sundriesCost;

    // 9. Apply Discount
    const isDiscountApplied = document.getElementById('apply-discount').checked;
    const discountRateValue = parseFloat(document.getElementById('discount-rate').value) || 10;
    let discountAmount = 0;
    let grandTotal = subtotal;

    if (isDiscountApplied) {
        discountAmount = subtotal * (discountRateValue / 100);
        grandTotal = subtotal - discountAmount;
        document.getElementById('discount-display-line').style.display = 'block';
        document.getElementById('discount-percent-display').textContent = discountRateValue;
        document.getElementById('discount-amount').textContent = discountAmount.toFixed(2);
    } else {
        document.getElementById('discount-display-line').style.display = 'none';
    }

    // 10. Update All Final Results Spans
    document.getElementById('material-cost').textContent = finalTileCost.toFixed(2);
    document.getElementById('adhesive-bags').textContent = isCustomerSupplying ? 'N/A' : bagsRequired;
    document.getElementById('adhesive-cost').textContent = finalAdhesiveCost.toFixed(2);
    document.getElementById('trim-lengths').textContent = isCustomerSupplying ? 'N/A' : trimLengthsRequired;
    document.getElementById('trim-cost').textContent = finalTrimCost.toFixed(2);
    
    // NEW Labour Breakdown
    document.getElementById('base-labour-cost').textContent = totalBaseLabourCost.toFixed(2);
    document.getElementById('prep-labour-cost').textContent = totalPrepLabourCost.toFixed(2);
    document.getElementById('extras-labour-cost').textContent = totalExtrasLabourCost.toFixed(2);
    document.getElementById('misc-labour-cost').textContent = miscLabourCost.toFixed(2);
    document.getElementById('labour-cost').textContent = totalLabourCost.toFixed(2);
    
    document.getElementById('sundries-cost').textContent = sundriesCost.toFixed(2);
    document.getElementById('sundries-final-cost').textContent = sundriesCost.toFixed(2);

    document.getElementById('subtotal').textContent = subtotal.toFixed(2);
    document.getElementById('grand-total').textContent = grandTotal.toFixed(2);
}

// *** NEW FUNCTION: GENERATE EMAIL QUOTE ***
const generateEmail = () => {
    // 1. Run calculateCost one last time to ensure all values are 100% current
    calculateCost();
    
    // 2. Get Customer Details
    const custName = document.getElementById('customer-name').value;
    const custAddress = document.getElementById('customer-address').value;
    const custEmail = document.getElementById('customer-email').value;
    const custPhone = document.getElementById('customer-phone').value;

    // 3. Get Job Notes
    const jobNotes = document.getElementById('job-notes').value;

    // 4. Get Cost Totals from the results spans
    const grandTotal = document.getElementById('grand-total').textContent;
    const subtotal = document.getElementById('subtotal').textContent;
    const totalLabour = document.getElementById('labour-cost').textContent;
    const totalMaterial = (
        parseFloat(document.getElementById('material-cost').textContent) +
        parseFloat(document.getElementById('adhesive-cost').textContent) +
        parseFloat(document.getElementById('trim-cost').textContent)
    ).toFixed(2);
    const sundries = document.getElementById('sundries-final-cost').textContent;
    const discountLine = document.getElementById('discount-display-line');
    const discountAmount = document.getElementById('discount-amount').textContent;
    const discountPercent = document.getElementById('discount-percent-display').textContent;
    
    // 5. Build the Email Body string
    let body = `
Hi ${custName || 'Customer'},

Thank you for the opportunity to provide a quote. Please find the cost breakdown for the tiling work at ${custAddress || 'your address'} below.

---
QUOTE SUMMARY
---
Total Materials: £${totalMaterial}
Total Labour: £${totalLabour}
Sundries: £${sundries}
---------------------
Subtotal: £${subtotal}
`;

    // Add discount line only if it's applied
    if (discountLine.style.display === 'block') {
        body += `
Contractor Discount (${discountPercent}%): -£${discountAmount}
`;
    }

    body += `
---------------------
GRAND TOTAL: £${grandTotal}
---------------------

---
JOB NOTES
---
${jobNotes || 'No additional notes.'}

---
CUSTOMER DETAILS
---
Name: ${custName || 'N/A'}
Address: ${custAddress || 'N/A'}
Email: ${custEmail || 'N/A'}
Phone: ${custPhone || 'N/A'}

Please let me know if you have any questions.

Best regards,

The Luxe Tile Co.
`;

    // 6. Create the mailto link
    // We use encodeURIComponent to ensure characters like '£' and '\n' (new line) are formatted correctly in a URL.
    const subject = encodeURIComponent(`Tiling Quote for ${custName} at ${custAddress}`);
    const mailtoLink = `mailto:info@theluxetileco.com?subject=${subject}&body=${encodeURIComponent(body)}`;

    // 7. Open the user's email client
    window.location.href = mailtoLink;
}


// Initialize the page with one Job Area when loaded
window.onload = () => {
    addJobArea();
};