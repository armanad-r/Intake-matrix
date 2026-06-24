// Automatic Phone Number Formatter
document.getElementById('phone').addEventListener('input', function (e) {
  let x = e.target.value.replace(/\D/g, '').match(/(\d{0,3})(\d{0,3})(\d{0,4})/);
  e.target.value = !x[2] ? x[1] : '(' + x[1] + ') ' + x[2] + (x[3] ? '-' + x[3] : '');
});

window.onload = function() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('dateContact').value = today;
  document.getElementById('moveInDate').value = today;
  generateTenantFields();
};

function toggleOtherSource() {
  const source = document.getElementById('source').value;
  document.getElementById('otherSourceWrapper').style.display = (source === "Other") ? "block" : "none";
}

function togglePetDetails() {
  const hasPets = document.getElementById('hasPets').value;
  document.getElementById('petDetails').style.display = (hasPets === "Yes") ? "block" : "none";
}

function toggleCarDetails() {
  const hasCar = document.getElementById('hasCar').value;
  document.getElementById('carDetailsWrapper').style.display = (hasCar === "Yes") ? "block" : "none";
}

function generateTenantFields() {
  const count = parseInt(document.getElementById('tenantCount').value);
  const container = document.getElementById('tenantContainer');
  container.innerHTML = "";

  for (let i = 1; i <= count; i++) {
    const tenantBlock = document.createElement('div');
    tenantBlock.className = 'tenant-block';
    tenantBlock.innerHTML = `
            <h4>👤 Tenant Profile #${i}</h4>
            <div class="grid-3">
                <div><label>Full Name</label><input type="text" id="t_name_${i}" placeholder="e.g., Tenant ${i}"></div>
                <div><label>Occupation</label><input type="text" id="t_occ_${i}"></div>
                <div><label>Employer</label><input type="text" id="t_emp_${i}"></div>
            </div>
            <div class="grid-3" style="margin-top: 10px;">
                <div><label>Length of Employment</label><input type="text" id="t_len_${i}" placeholder="e.g., 2 years"></div>
                <div><label>Monthly Gross Income ($)</label><input type="number" id="t_income_${i}" value="0"></div>
                <div><label>Credit Score Range</label><input type="number" id="t_credit_${i}" value="700"></div>
            </div>
            <div class="grid-3" style="margin-top: 10px;">
                <div><label>Student? (Y/N)</label><select id="t_student_${i}"><option value="No">No</option><option value="Yes">Yes</option></select></div>
                <div><label>School (If Student)</label><input type="text" id="t_school_${i}"></div>
                <div><label>Year in School</label><input type="text" id="t_year_${i}"></div>
            </div>
            <div class="grid-3" style="margin-top: 10px;">
                <div><label>Evictions? (Y/N)</label><select id="t_evict_${i}"><option value="No">No</option><option value="Yes">Yes</option></select></div>
                <div><label>Smoker? (Y/N)</label><select id="t_smoker_${i}"><option value="No">No</option><option value="Yes">Yes</option></select></div>
                <div><label>Cosigner Needed? (Y/N)</label><select id="t_cosigner_${i}"><option value="No">No</option><option value="Yes">Yes</option></select></div>
            </div>
            <div class="grid-2" style="margin-top: 10px;">
                <div><label>Pay Stubs / Proof of Income Available? (Y/N)</label><select id="t_stubs_${i}"><option value="Yes">Yes</option><option value="No">No</option></select></div>
                <div><label>ID Available? (Y/N)</label><select id="t_id_${i}"><option value="Yes">Yes</option><option value="No">No</option></select></div>
            </div>
            <div style="margin-top: 10px;">
                <label>Notes</label><textarea id="t_notes_${i}" rows="2"></textarea>
            </div>
        `;
    container.appendChild(tenantBlock);
  }
}

function calculateUnderwriting() {
  const maxRentBudget = parseFloat(document.getElementById('maxBudget').value) || 0;
  const count = parseInt(document.getElementById('tenantCount').value);

  let totalHouseholdMonthlyIncome = 0;
  let baselineCreditMet = true;
  let cleanEvictionRecord = true;
  let tenantDossierBlockText = "";

  for (let i = 1; i <= count; i++) {
    const tName = document.getElementById(`t_name_${i}`).value || `Tenant ${i}`;
    const tOcc = document.getElementById(`t_occ_${i}`).value || 'N/A';
    const tEmp = document.getElementById(`t_emp_${i}`).value || 'N/A';
    const tLen = document.getElementById(`t_len_${i}`).value || 'N/A';
    const tIncome = parseFloat(document.getElementById(`t_income_${i}`).value) || 0;
    const tCredit = parseInt(document.getElementById(`t_credit_${i}`).value) || 0;
    const tStudent = document.getElementById(`t_student_${i}`).value;
    const tSchool = document.getElementById(`t_school_${i}`).value || 'N/A';
    const tYear = document.getElementById(`t_year_${i}`).value || 'N/A';
    const tEvict = document.getElementById(`t_evict_${i}`).value;
    const tSmoker = document.getElementById(`t_smoker_${i}`).value;
    const tCosigner = document.getElementById(`t_cosigner_${i}`).value;
    const tStubs = document.getElementById(`t_stubs_${i}`).value;
    const tId = document.getElementById(`t_id_${i}`).value;
    const tNotes = document.getElementById(`t_notes_${i}`).value || 'None';

    totalHouseholdMonthlyIncome += tIncome;

    if (tCredit < 700) { baselineCreditMet = false; }
    if (tEvict === "Yes") { cleanEvictionRecord = false; }

    tenantDossierBlockText += `
* **Tenant #${i}:** ${tName}
  - Professional: ${tOcc} at ${tEmp} (${tLen})
  - Metrics: Monthly Income: $${tIncome.toLocaleString()} | Credit Score: ${tCredit}
  - Rules: Student: ${tStudent} (School: ${tSchool}, Year: ${tYear}) | Evictions: ${tEvict} | Smoker: ${tSmoker}
  - Status: Cosigner Available: ${tCosigner} | Pay Stubs/Proof: ${tStubs} | ID: ${tId}
  - Notes: ${tNotes}\n`;
  }

  let multiplier = 0;
  let ratio = 100;
  if (maxRentBudget > 0 && totalHouseholdMonthlyIncome > 0) {
    multiplier = (totalHouseholdMonthlyIncome / maxRentBudget).toFixed(2);
    ratio = ((maxRentBudget / totalHouseholdMonthlyIncome) * 100).toFixed(1);
  }

  const meets3xIncome = multiplier >= 3.0;

  let finalGradeText = "";
  if (meets3xIncome && baselineCreditMet && cleanEvictionRecord) {
    finalGradeText = "🏆 YES - FULLY PRE-QUALIFIED";
  } else if (meets3xIncome && !baselineCreditMet && cleanEvictionRecord) {
    finalGradeText = "⚠️ Income is good. They qualify based on everything except credit score.";
  } else {
    finalGradeText = "🚨 AUTOMATED HOLD / UNQUALIFIED";
  }

  document.getElementById('outTotalIncome').innerText = `$${totalHouseholdMonthlyIncome.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
  document.getElementById('outRentBudget').innerText = `$${maxRentBudget.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
  document.getElementById('outRatio').innerText = `${ratio}%`;
  document.getElementById('outMultiplier').innerText = `${multiplier}x`;

  document.getElementById('chkIncome').innerHTML = meets3xIncome ? '<span class="status-pass">YES (Passed)</span>' : '<span class="status-fail">NO (Failed)</span>';
  document.getElementById('chkCredit').innerHTML = baselineCreditMet ? '<span class="status-pass">YES (>= 700)</span>' : '<span class="status-fail">NO (< 700)</span>';

  const qualifiedBox = document.getElementById('chkQualified');
  if (meets3xIncome && baselineCreditMet && cleanEvictionRecord) {
    qualifiedBox.innerHTML = `<span class="status-pass">${finalGradeText}</span>`;
  } else if (meets3xIncome && !baselineCreditMet && cleanEvictionRecord) {
    qualifiedBox.innerHTML = `<span class="status-warn">${finalGradeText}</span>`;
  } else {
    qualifiedBox.innerHTML = `<span class="status-fail">${finalGradeText}</span>`;
  }

  const leadName = document.getElementById('leadName').value || 'Unnamed Lead';
  const phone = document.getElementById('phone').value || 'N/A';
  const email = document.getElementById('email').value || 'N/A';
  const dateContact = document.getElementById('dateContact').value;
  const source = document.getElementById('source').value;
  const otherDetails = document.getElementById('otherSourceDetails').value;
  const finalSource = (source === "Other") ? `Other (${otherDetails})` : source;
  const agentNotes = document.getElementById('agentNotes').value || 'None logged.';

  const minBudget = parseFloat(document.getElementById('minBudget').value) || 0;
  const propType = document.getElementById('propType').value;
  const bedsBaths = document.getElementById('bedsBaths').value;
  const moveInDate = document.getElementById('moveInDate').value;
  const mustHaves = document.getElementById('mustHaves').value || 'None stated';
  const niceToHaves = document.getElementById('niceToHaves').value || 'None stated';
  const hasPets = document.getElementById('hasPets').value;
  const petDetails = document.getElementById('petDetails').value || 'N/A';
  const hasCar = document.getElementById('hasCar').value;
  const carCount = document.getElementById('carCount').value || '1';
  const carState = document.getElementById('carState').value || 'N/A';
  const noiseTolerance = document.getElementById('noiseTolerance').value;
  const floorPreference = document.getElementById('floorPreference').value || 'No preference';
  const viewPreference = document.getElementById('viewPreference').value || 'No preference';
  const commuteLocation = document.getElementById('commuteLocation').value || 'N/A';
  const luxuryProperty = document.getElementById('luxuryProperty').value;
  const incomeVerified = document.getElementById('incomeVerified').value;
  const targetPlaces = document.getElementById('perspectivePlaces').value || 'None logged yet.';

  const selectedAreasOptions = Array.from(document.getElementById('neighborhoods').selectedOptions).map(option => option.value);
  const geographiesString = selectedAreasOptions.length > 0 ? selectedAreasOptions.join(', ') : 'None selected';

  const dossierText = `### 📁 CLIENT DOSSIER: ${leadName.toUpperCase()}
**Date Tracked:** ${dateContact} | **Source Channel:** ${finalSource}
**Phone Line:** ${phone} | **Email:** ${email}
---
#### 🏢 OPERATIONAL PROPERTY PREFERENCES
* **Target Geographies:** ${geographiesString}
* **Configuration:** ${bedsBaths} (${propType})
* **Budget Array:** $${minBudget.toLocaleString()} - $${maxRentBudget.toLocaleString()} / month
* **Target Handover Date:** ${moveInDate}
* **Luxury Track Status:** ${luxuryProperty} | **Noise Sensitivity Profile:** ${noiseTolerance}
* **Feature Flags:** Must Haves: ${mustHaves} | Nice to Haves: ${niceToHaves}
* **Logistical Infrastructure:** Pets Present: ${hasPets === "Yes" ? `Yes (${petDetails})` : 'No'} | Vehicle Status: ${hasCar === "Yes" ? `Yes (${carCount} Car(s), Plate State(s): ${carState})` : 'No'}
* **Spatial Preferences:** Floor Level: ${floorPreference} | Views: ${viewPreference} | Commute Vector: ${commuteLocation}
* **Income Verified upfront?:** ${incomeVerified}

---
#### 🧮 SYSTEM UNDERWRITING CALCULATION METRICS
* **Total Combined Monthly Household Gross Income:** $${totalHouseholdMonthlyIncome.toLocaleString()}
* **Rent-to-Income Ratio Metric:** ${ratio}%
* **Income-to-Rent Multiplier Score:** ${multiplier}x
* **Meets 3x Rule Check?:** ${meets3xIncome ? "YES" : "NO"}
* **Credit Clear Status?:** ${baselineCreditMet ? "YES (All >= 700)" : "NO (Under 700 Floor)"}
* **Pre-Qualified Grade State:** ${finalGradeText}

---
#### 👥 DYNAMIC APPLICANT PROFILES CAPTURED
${tenantDossierBlockText}
---
#### 📍 PERSPECTIVE PLACES MATCHED
${targetPlaces}

---
#### 📝 QUALITATIVE AGENT INTERVIEW NOTES
${agentNotes}
`;

  document.getElementById('dossierText').innerText = dossierText;
  document.getElementById('outputCard').style.display = 'block';
  document.getElementById('outputCard').scrollIntoView({ behavior: 'smooth' });
}

// ---------------------------------------------------------
// COMPREHENSIVE CSV EXPORT GENERATOR (100% DATA CAPTURE)
// ---------------------------------------------------------
function escapeCSV(val) {
  if (val === null || val === undefined) return '""';
  return '"' + String(val).replace(/"/g, '""') + '"';
}

function saveDataToCSV() {
  // Collect Part 1 Fields
  const leadName = document.getElementById('leadName').value || '';
  const phone = document.getElementById('phone').value || '';
  const email = document.getElementById('email').value || '';
  const dateContact = document.getElementById('dateContact').value;
  const source = document.getElementById('source').value;
  const otherDetails = document.getElementById('otherSourceDetails').value;
  const finalSource = (source === "Other") ? `Other (${otherDetails})` : source;
  const agentNotes = document.getElementById('agentNotes').value || '';

  // Collect Part 2 Fields
  const selectedAreas = Array.from(document.getElementById('neighborhoods').selectedOptions).map(option => option.value).join('; ');
  const propType = document.getElementById('propType').value;
  const bedsBaths = document.getElementById('bedsBaths').value;
  const moveInDate = document.getElementById('moveInDate').value;
  const minBudget = document.getElementById('minBudget').value || '0';
  const maxBudget = document.getElementById('maxBudget').value || '0';
  const mustHaves = document.getElementById('mustHaves').value || '';
  const niceToHaves = document.getElementById('niceToHaves').value || '';
  const hasPets = document.getElementById('hasPets').value;
  const petDetails = document.getElementById('petDetails').value || '';
  const hasCar = document.getElementById('hasCar').value;
  const carCount = document.getElementById('carCount').value || '0';
  const carState = document.getElementById('carState').value || '';
  const noiseTolerance = document.getElementById('noiseTolerance').value;
  const floorPreference = document.getElementById('floorPreference').value || '';
  const viewPreference = document.getElementById('viewPreference').value || '';
  const commuteLocation = document.getElementById('commuteLocation').value || '';
  const luxuryProperty = document.getElementById('luxuryProperty').value;
  const incomeVerified = document.getElementById('incomeVerified').value;

  // Collect Part 4 Fields
  const totalIncome = document.getElementById('outTotalIncome').innerText.replace(/[$,]/g, '');
  const multiplier = document.getElementById('outMultiplier').innerText;
  const ratio = document.getElementById('outRatio').innerText;
  const grade = document.getElementById('chkQualified').innerText;
  const perspectivePlaces = document.getElementById('perspectivePlaces').value || '';

  let csvRows = [];

  // --- Section 1 & 2 Block ---
  csvRows.push("LEAD PROFILE & RENTAL PREFERENCES");
  csvRows.push("Full Name,Phone,Email,Date Contacted,Referral Source,Agent Notes,Neighborhoods,Property Type,Beds/Baths,Move-In Date,Min Budget,Max Budget,Must Haves,Nice To Haves,Has Pets,Pet Details,Has Car,Car Count,Car State,Noise Tolerance,Floor Preference,View Preference,Commute Location,Luxury Property,Income Verified");
  csvRows.push([
    escapeCSV(leadName), escapeCSV(phone), escapeCSV(email), escapeCSV(dateContact), escapeCSV(finalSource), escapeCSV(agentNotes),
    escapeCSV(selectedAreas), escapeCSV(propType), escapeCSV(bedsBaths), escapeCSV(moveInDate), escapeCSV(minBudget), escapeCSV(maxBudget),
    escapeCSV(mustHaves), escapeCSV(niceToHaves), escapeCSV(hasPets), escapeCSV(petDetails), escapeCSV(hasCar), escapeCSV(carCount), escapeCSV(carState),
    escapeCSV(noiseTolerance), escapeCSV(floorPreference), escapeCSV(viewPreference), escapeCSV(commuteLocation), escapeCSV(luxuryProperty), escapeCSV(incomeVerified)
  ].join(","));

  // --- Section 4 Underwriting Block ---
  csvRows.push(""); // Spacing line for Excel readability
  csvRows.push("FINANCIAL SUMMARY CALCULATOR");
  csvRows.push("Total Monthly Income,Income Multiplier,Rent-to-Income Ratio,System Grade");
  csvRows.push([
    escapeCSV(totalIncome), escapeCSV(multiplier), escapeCSV(ratio), escapeCSV(grade)
  ].join(","));

  // --- Section 3 Dynamic Occupant Block ---
  csvRows.push("");
  csvRows.push("OCCUPANT PROFILES (TENANTS)");
  csvRows.push("Tenant #,Full Name,Occupation,Employer,Length Employed,Monthly Income,Credit Score,Student?,School,Year,Evictions?,Smoker?,Cosigner?,Pay Stubs?,ID Available?,Tenant Notes");

  const count = parseInt(document.getElementById('tenantCount').value);
  for (let i = 1; i <= count; i++) {
    const tName = document.getElementById(`t_name_${i}`).value || '';
    const tOcc = document.getElementById(`t_occ_${i}`).value || '';
    const tEmp = document.getElementById(`t_emp_${i}`).value || '';
    const tLen = document.getElementById(`t_len_${i}`).value || '';
    const tIncome = document.getElementById(`t_income_${i}`).value || '0';
    const tCredit = document.getElementById(`t_credit_${i}`).value || '0';
    const tStudent = document.getElementById(`t_student_${i}`).value;
    const tSchool = document.getElementById(`t_school_${i}`).value || '';
    const tYear = document.getElementById(`t_year_${i}`).value || '';
    const tEvict = document.getElementById(`t_evict_${i}`).value;
    const tSmoker = document.getElementById(`t_smoker_${i}`).value;
    const tCosigner = document.getElementById(`t_cosigner_${i}`).value;
    const tStubs = document.getElementById(`t_stubs_${i}`).value;
    const tId = document.getElementById(`t_id_${i}`).value;
    const tNotes = document.getElementById(`t_notes_${i}`).value || '';

    csvRows.push([
      escapeCSV(i), escapeCSV(tName), escapeCSV(tOcc), escapeCSV(tEmp), escapeCSV(tLen), escapeCSV(tIncome), escapeCSV(tCredit),
      escapeCSV(tStudent), escapeCSV(tSchool), escapeCSV(tYear), escapeCSV(tEvict), escapeCSV(tSmoker), escapeCSV(tCosigner),
      escapeCSV(tStubs), escapeCSV(tId), escapeCSV(tNotes)
    ].join(","));
  }

  // --- Section 5 Perspective Places (Moved to the bottom) ---
  csvRows.push("");
  csvRows.push("TARGET MATCHING ASSET INVENTORY (PERSPECTIVE PLACES)");
  csvRows.push("Properties / Links");
  csvRows.push(escapeCSV(perspectivePlaces));

  // Compile and Export
  const csvString = csvRows.join("\n");
  // UTF-8 BOM helps Excel parse special characters properly
  const blob = new Blob(["\uFEFF" + csvString], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement("a");

  const dateStr = new Date().toISOString().split('T')[0];
  const safeName = leadName ? leadName.replace(/\s+/g, '_') : 'Unnamed';
  link.href = URL.createObjectURL(blob);
  link.setAttribute("download", `Intake_${safeName}_${dateStr}.csv`);

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
