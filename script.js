document.addEventListener('DOMContentLoaded', () => {
    const viewIntake = document.getElementById('viewIntake');
    const viewDashboard = document.getElementById('viewDashboard');
    const intakeForm = document.getElementById('intakeForm');
    const scanningOverlay = document.getElementById('scanningOverlay');
    const scanStatus = document.getElementById('scanStatus');
    const scanProgressFill = document.getElementById('scanProgressFill');

    // Bind Interactive UI Elements
    const tshRange = document.getElementById('tsh');
    const t3Range = document.getElementById('t3');
    const tt4Range = document.getElementById('tt4');

    const tshNum = document.getElementById('tshNum');
    const t3Num = document.getElementById('t3Num');
    const tt4Num = document.getElementById('tt4Num');

    function syncInputs(rangeEl, numEl) {
        rangeEl.addEventListener('input', e => numEl.value = e.target.value);
        numEl.addEventListener('input', e => rangeEl.value = e.target.value);
    }

    syncInputs(tshRange, tshNum);
    syncInputs(t3Range, t3Num);
    syncInputs(tt4Range, tt4Num);

    // Reset View
    document.getElementById('btnNewScan').addEventListener('click', () => {
        viewDashboard.classList.remove('active');
        setTimeout(() => {
            viewDashboard.classList.add('hidden');
            viewIntake.classList.remove('hidden');
            setTimeout(() => viewIntake.classList.add('active'), 50);
        }, 300);
    });

    const CONFIG = {
        API_URL: 'https://thyroid-backend-lq8y.onrender.com/predict' // Replace with your live Render URL
    };

    const scanMessages = [
        "Synthesizing 16-Feature Physiological Vector...",
        "Evaluating Extracted TSH/TT4 Dynamics...",
        "Consulting Random Forest Core Engine...",
        "Executing KAN Symbolic Splines...",
        "Aligning TabNet Attention Pathways...",
        "Aggregating Final Multi-Paradigm Consensus..."
    ];

    let lastDiagnosticData = null;
    let lastPayload = null;

    intakeForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Exact API Mapping Required by Fastapi
        const payload = {
            age: parseFloat(document.getElementById('age').value),
            sex: document.getElementById('sex').value,
            tsh: parseFloat(tshNum.value || 0),
            t3: parseFloat(t3Num.value || 0),
            tt4: parseFloat(tt4Num.value || 0),
            on_thyroxine: document.getElementById('f1').checked,
            query_on_thyroxine: document.getElementById('f2').checked,
            on_antithyroid_medication: document.getElementById('f3').checked,
            thyroid_surgery: document.getElementById('f4').checked,
            pregnant: document.getElementById('f5').checked,
            I131_treatment: document.getElementById('f6').checked,
            sick: document.getElementById('f7').checked,
            query_hypothyroid: document.getElementById('f8').checked,
            query_hyperthyroid: document.getElementById('f9').checked,
            tumor: document.getElementById('f10').checked,
            psych: document.getElementById('f11').checked
        };

        // Render Hardware Animation Overlay
        scanningOverlay.classList.remove('hidden');
        scanProgressFill.style.width = '0%';

        // Cold start detection mapped to 3 seconds
        const coldStartTimeoutId = setTimeout(() => {
            document.querySelector('.pulse-core').classList.add('cold-start-pulse');
            scanStatus.innerText = 'Engine Hibernating... Waking up AI Paradigms (30-45s)...';
            scanStatus.style.color = '#FCD34D'; // Yellow warning text mapping
            scanStatus.style.borderColor = 'rgba(252,211,77,0.3)';
            scanStatus.style.background = 'rgba(252,211,77,0.1)';
        }, 3000);

        let msgIndex = 0;
        const msgInterval = setInterval(() => {
            msgIndex++;
            if (msgIndex >= scanMessages.length) {
                // Keep the final array message pulsing unless cold start timeout overrides it
                msgIndex = scanMessages.length - 1;
                return;
            }
            scanStatus.innerText = scanMessages[msgIndex];
            scanProgressFill.style.width = `${Math.min(100, (msgIndex / (scanMessages.length - 1)) * 100)}%`;
        }, 500);

        try {
            const startStr = Date.now();
            const response = await fetch(CONFIG.API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            clearTimeout(coldStartTimeoutId);

            if (!response.ok) throw new Error('API Error');
            const data = await response.json();

            // Guarantee animation duration
            const elapsed = Date.now() - startStr;
            const targetMinDelay = 3000;
            if (elapsed < targetMinDelay) {
                await new Promise(r => setTimeout(r, targetMinDelay - elapsed));
            }

            clearInterval(msgInterval);
            scanProgressFill.style.width = '100%';
            scanStatus.innerText = "Diagnosis Approved.";

            populateDashboard(data, payload);

            setTimeout(() => {
                scanningOverlay.classList.add('hidden');
                viewIntake.classList.remove('active');
                setTimeout(() => {
                    viewIntake.classList.add('hidden');
                    viewDashboard.classList.remove('hidden');
                    setTimeout(() => viewDashboard.classList.add('active'), 50);
                    showToast("Diagnostic analysis complete. AI consensus successfully reached.", "success");
                }, 300);
            }, 600);

        } catch (error) {
            clearTimeout(coldStartTimeoutId);
            clearInterval(msgInterval);
            scanningOverlay.classList.add('hidden');
            showToast("Diagnostic engine offline. Ensure 'uvicorn main:app --reload' is running.", "error");
        }
    });

    const MODEL_NAMES = {
        rf: "Random Forest Core",
        xgb: "XGBoost Module",
        tabnet: "TabNet AutoEncoder",
        kan: "KAN Spline Model",
        saint: "SAINT Transformer"
    };

    document.getElementById('btnDownloadReport').addEventListener('click', () => {
        if (!lastDiagnosticData || !lastPayload) return;

        const timestamp = new Date().toISOString().replace('T', ' ').split('.')[0];
        const rawDiagnosis = lastDiagnosticData.primary_diagnosis;
        // Ensure Capitalization explicitly for the text file since CSS isn't present
        const diagnosis = rawDiagnosis.charAt(0).toUpperCase() + rawDiagnosis.slice(1);

        const reportContent = `==== Thyroid CDSS | Patient Diagnostic Summary ====

Timestamp: ${timestamp}
Clinical ID: THY-2026-X

== Patient Demographics & Vitals ==
Age: ${lastPayload.age} years
Sex: ${lastPayload.sex}
TSH Level: ${lastPayload.tsh} mIU/L
T3 Level: ${lastPayload.t3} nmol/L
TT4 Level: ${lastPayload.tt4} nmol/L

== Diagnostic Assessment ==
Primary Consensus Diagnosis: ${diagnosis}
Confidence Score: ${(lastDiagnosticData.confidence_score * 100).toFixed(1)}%
Model Consensus: ${lastDiagnosticData.model_consensus_count}/5 Paradigms Agree

== Medical Reasoning ==
${lastDiagnosticData.clinical_reasoning}

-----------------------------------------------------
Digitally validated via Multi-Paradigm Inter-Model Consensus.
Clinical ID: THY-2026-X.`;

        const blob = new Blob([reportContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Thyroid_Report_${timestamp.replace(/[: ]/g, '_')}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    function populateDashboard(data, payload) {
        lastDiagnosticData = data;
        lastPayload = payload;

        // UI Validation Checks
        const pDiag = data.primary_diagnosis.toLowerCase();
        const isNegative = pDiag.includes('negative') || pDiag.includes('euthyroid');
        const diagColorClass = isNegative ? 'negative' : 'abnormal';

        // Push Primary
        const dText = document.getElementById('diagnosisText');
        dText.innerText = data.primary_diagnosis;
        dText.className = 'diagnosis-text ' + diagColorClass;
        document.querySelector('.border-glow').className = 'glass-card flex-2 hero-card border-glow ' + diagColorClass;

        // Push Confidence Ring
        document.getElementById('consensusCount').innerText = data.model_consensus_count;
        const confPercent = (data.confidence_score * 100).toFixed(1);
        document.getElementById('confidenceVal').innerText = confPercent + '%';

        const gaugeFill = document.getElementById('gaugeFill');
        gaugeFill.className = 'gauge-fill ' + diagColorClass;
        // 251.2 is exact SVG dash array math for a radius 40 circle
        const offset = 251.2 - (251.2 * (data.confidence_score));
        gaugeFill.style.strokeDasharray = "251.2";
        gaugeFill.style.strokeDashoffset = "251.2";
        setTimeout(() => gaugeFill.style.strokeDashoffset = offset, 200);

        // Map Dynamic LED Panel
        const ledList = document.getElementById('ledList');
        ledList.innerHTML = '';
        Object.entries(data.individual_predictions).forEach(([modelKey, predictionResult]) => {
            const agrees = predictionResult === data.primary_diagnosis;
            const statusClass = agrees ? 'agree' : 'disagree';

            const html = `
                <div class="led-item ${statusClass}">
                    <span class="led-name">${MODEL_NAMES[modelKey] || modelKey.toUpperCase()}</span>
                    <div class="led-indicator"></div>
                </div>
            `;
            ledList.insertAdjacentHTML('beforeend', html);
        });

        // Hydrate Telemetry
        document.getElementById('rv-age').innerText = payload.age;
        document.getElementById('rv-tsh').innerText = payload.tsh;
        document.getElementById('rv-t3').innerText = payload.t3;
        document.getElementById('rv-tt4').innerText = payload.tt4;

        updateVitalBadge('tsh', payload.tsh, 0.4, 4.0);
        updateVitalBadge('t3', payload.t3, 1.2, 2.7);
        updateVitalBadge('tt4', payload.tt4, 60, 160);

        // XAI Primary Driver Highlighting
        document.getElementById('vc-tsh').classList.remove('highlight-driver');
        document.getElementById('vc-t3').classList.remove('highlight-driver');
        document.getElementById('vc-tt4').classList.remove('highlight-driver');

        if (data.primary_driver) {
            const driverCard = document.getElementById(`vc-${data.primary_driver.toLowerCase()}`);
            if (driverCard) driverCard.classList.add('highlight-driver');
        }

        // Render Deep XAI Language
        document.getElementById('reasoningText').innerText = `"${data.clinical_reasoning}"`;
    }

    function updateVitalBadge(id, val, min, max) {
        const isNormal = val >= min && val <= max;
        const badge = document.getElementById(`rs-${id}`);
        const card = document.getElementById(`vc-${id}`);

        if (isNormal) {
            badge.innerText = 'NORMAL';
            badge.className = 'status-badge normal';
            card.classList.remove('abnormal');
        } else {
            badge.innerText = 'ABNORMAL BND';
            badge.className = 'status-badge abnormal';
            card.classList.add('abnormal');
        }
    }

    function showToast(msg, type) {
        const toast = document.getElementById('toast');
        document.getElementById('toastMessage').innerText = msg;
        const iconSVG = type === 'success'
            ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>'
            : '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';

        document.getElementById('toastIcon').innerHTML = iconSVG;
        toast.className = `toast ${type}`;
        setTimeout(() => toast.classList.add('hidden'), 4000);
    }
});
