(() => {
    const Engine = window.ConvergenceEngine;

    const elements = {
        tabButtons: document.querySelectorAll('.tab-btn'),
        tabPanes: document.querySelectorAll('.tab-pane'),
        btnHelp: document.getElementById('btn-help'),
        helpModal: document.getElementById('help-modal'),
        btnCloseModal: document.getElementById('btn-close-modal'),

        // Tab 1: Modes of Convergence
        selectSeq: document.getElementById('select-seq'),
        rangeMaxN: document.getElementById('range-max-n'),
        inputMaxN: document.getElementById('input-max-n'),
        rangeTraj: document.getElementById('range-traj'),
        inputTraj: document.getElementById('input-traj'),
        rangeEps: document.getElementById('range-eps'),
        inputEps: document.getElementById('input-eps'),
        btnRunModes: document.getElementById('btn-run-modes'),
        seqPresetButtons: document.querySelectorAll('[data-seq-preset]'),
        seqFormula: document.getElementById('seq-formula'),
        seqNotes: document.getElementById('seq-notes'),
        seqBadgeL2: document.getElementById('seq-badge-l2'),
        seqBadgeAs: document.getElementById('seq-badge-as'),
        seqBadgeProb: document.getElementById('seq-badge-prob'),
        seqBadgeDist: document.getElementById('seq-badge-dist'),
        m1Prob: document.getElementById('m1-prob'),
        m1ProbSub: document.getElementById('m1-prob-sub'),
        m1Mse: document.getElementById('m1-mse'),
        m1MseSub: document.getElementById('m1-mse-sub'),
        m1As: document.getElementById('m1-as'),
        m1AsSub: document.getElementById('m1-as-sub'),
        m1Ks: document.getElementById('m1-ks'),
        m1KsSub: document.getElementById('m1-ks-sub'),
        badgeModes: document.getElementById('badge-modes'),
        modesAnalysisText: document.getElementById('modes-analysis-text'),

        // Tab 2: Why sqrt(n)
        selectDist: document.getElementById('select-dist'),
        rangeScaleN: document.getElementById('range-scale-n'),
        inputScaleN: document.getElementById('input-scale-n'),
        rangeScaleTrials: document.getElementById('range-scale-trials'),
        inputScaleTrials: document.getElementById('input-scale-trials'),
        rangeAlpha: document.getElementById('range-alpha'),
        inputAlpha: document.getElementById('input-alpha'),
        rangeRho: document.getElementById('range-rho'),
        inputRho: document.getElementById('input-rho'),
        btnRunScale: document.getElementById('btn-run-scale'),
        scalePresetButtons: document.querySelectorAll('[data-scale-preset]'),
        m2SdAlpha: document.getElementById('m2-sd-alpha'),
        m2SdAlphaSub: document.getElementById('m2-sd-alpha-sub'),
        m2SdSqrt: document.getElementById('m2-sd-sqrt'),
        m2SdSqrtSub: document.getElementById('m2-sd-sqrt-sub'),
        m2SeIndep: document.getElementById('m2-se-indep'),
        m2SeCorr: document.getElementById('m2-se-corr'),
        m2SeCorrSub: document.getElementById('m2-se-corr-sub'),
        scaleSummaryVar: document.getElementById('scale-summary-var'),
        scaleSummaryCov: document.getElementById('scale-summary-cov'),
        scaleSummaryRatio: document.getElementById('scale-summary-ratio'),
        badgeSqrtn: document.getElementById('badge-sqrtn'),
        sqrtnAnalysisText: document.getElementById('sqrtn-analysis-text')
    };

    let tab2Rendered = false;
    const plotlyConfig = { responsive: true, displayModeBar: false };

    const createLayout = (xTitle, yTitle, showLegend = true) => ({
        autosize: true,
        font: {
            family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif',
            size: 11,
            color: '#333333'
        },
        margin: { l: 58, r: 20, t: 26, b: 44 },
        paper_bgcolor: '#ffffff',
        plot_bgcolor: '#ffffff',
        xaxis: {
            title: { text: xTitle, font: { size: 11, color: '#444' } },
            gridcolor: '#f0f0f0',
            zerolinecolor: '#cccccc',
            showline: true,
            linecolor: '#dddddd'
        },
        yaxis: {
            title: { text: yTitle, font: { size: 11, color: '#444' } },
            gridcolor: '#f0f0f0',
            zerolinecolor: '#cccccc',
            showline: true,
            linecolor: '#dddddd'
        },
        showlegend: showLegend,
        legend: { orientation: 'h', y: 1.13, x: 0, font: { size: 10 } }
    });

    const syncSliderPair = (numEl, rangeEl) => {
        rangeEl.addEventListener('input', () => { numEl.value = rangeEl.value; });
        numEl.addEventListener('input', () => { rangeEl.value = numEl.value; });
    };

    const setBadge = (el, ok) => {
        el.textContent = ok ? 'YES' : 'NO';
        el.className = ok ? 'badge-yes' : 'badge-no';
    };

    /* ------------------------------------------------------------- */
    /* TAB 1: MODES OF CONVERGENCE                                   */
    /* ------------------------------------------------------------- */
    const runModes = () => {
        const seqId = elements.selectSeq.value || 'uniform_mean';
        const maxN = Math.max(20, Math.min(600, parseInt(elements.inputMaxN.value, 10) || 160));
        const numTraj = Math.max(50, Math.min(1000, parseInt(elements.inputTraj.value, 10) || 300));
        const eps = Math.max(0.02, Math.min(0.8, parseFloat(elements.inputEps.value) || 0.15));

        const res = Engine.simulateSequence(seqId, maxN, numTraj, eps);
        const { meta } = res;

        elements.seqFormula.textContent = meta.formula;
        elements.seqNotes.textContent = meta.notes;
        setBadge(elements.seqBadgeL2, meta.l2);
        setBadge(elements.seqBadgeAs, meta.as);
        setBadge(elements.seqBadgeProb, meta.prob);
        setBadge(elements.seqBadgeDist, meta.dist);

        elements.m1Prob.textContent = res.finalProbTail.toFixed(4);
        elements.m1ProbSub.textContent = `at n = ${res.maxN}, eps = ${res.eps.toFixed(2)}`;
        elements.m1Mse.textContent = res.finalMseEmp.toFixed(4);
        const theoLast = res.mseTheo[res.mseTheo.length - 1];
        elements.m1MseSub.textContent = Number.isFinite(theoLast)
            ? `Theoretical E[(X_n-X)^2] = ${theoLast.toFixed(4)}`
            : 'Theoretical E[(X_n-X)^2] = DNE (infinite)';
        elements.m1As.textContent = `${(res.asTailViolationRate * 100).toFixed(1)}%`;
        elements.m1AsSub.textContent = `Trajectories exceeding eps for k >= ${Math.floor(res.maxN / 2)}`;
        elements.m1Ks.textContent = res.ksDist.toFixed(4);
        elements.m1KsSub.textContent = 'sup |F_n(x) - F(x)|';

        elements.badgeModes.textContent = `${meta.name}`;
        elements.modesAnalysisText.innerHTML =
            `In this run with <b>M = ${res.numTraj}</b> trajectories up to <b>n = ${res.maxN}</b> and tolerance <b>&epsilon; = ${res.eps.toFixed(2)}</b>, ` +
            `the empirical tail probability is <span class="highlight-val">${res.finalProbTail.toFixed(4)}</span>, ` +
            `empirical L<sup>2</sup> MSE is <span class="highlight-val">${res.finalMseEmp.toFixed(4)}</span>, ` +
            `tail path-violation rate (<i>k &ge; ${Math.floor(res.maxN / 2)}</i>) is <span class="highlight-val">${(res.asTailViolationRate * 100).toFixed(1)}%</span>, ` +
            `and Kolmogorov&ndash;Smirnov CDF gap is <span class="highlight-val">${res.ksDist.toFixed(4)}</span>. ` +
            `${meta.notes}`;

        if (!window.Plotly) return;

        // 1. Sample trajectories
        const trajTraces = res.samplePaths.map((path, idx) => ({
            x: res.nValues,
            y: path,
            type: 'scatter',
            mode: 'lines',
            line: { width: 1.3, color: idx === 0 ? '#900000' : 'rgba(0, 68, 136, 0.32)' },
            name: idx === 0 ? 'Sample path 1' : 'Other paths',
            showlegend: idx < 2
        }));
        const trajLayout = createLayout('Step Index n', 'X_n(omega)', true);
        if (seqId === 'cauchy_mean') {
            trajLayout.yaxis.range = [-12, 12];
        }
        window.Plotly.newPlot('chart-modes-paths', trajTraces, trajLayout, plotlyConfig);

        // 2. Convergence in Probability
        window.Plotly.newPlot('chart-modes-prob', [{
            x: res.nValues,
            y: res.probTail,
            type: 'scatter',
            mode: 'lines',
            line: { color: '#900000', width: 2.2 },
            name: `P(|X_n - X| > ${res.eps.toFixed(2)})`
        }], {
            ...createLayout('Step Index n', 'Tail Probability', true),
            yaxis: { ...createLayout('n', 'P').yaxis, range: [-0.03, 1.05] }
        }, plotlyConfig);

        // 3. Mean-Square Error
        const mseTraces = [{
            x: res.nValues,
            y: res.mseEmp,
            type: 'scatter',
            mode: 'lines',
            line: { color: '#004488', width: 2.2 },
            name: 'Empirical E[(X_n - X)^2]'
        }];
        if (res.mseTheo.some(Number.isFinite)) {
            mseTraces.push({
                x: res.nValues,
                y: res.mseTheo,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#d35400', width: 2, dash: 'dash' },
                name: 'Theoretical L^2 MSE'
            });
        }
        const mseLayout = createLayout('Step Index n', 'Mean Squared Error', true);
        if (seqId === 'cauchy_mean') {
            mseLayout.yaxis.type = 'log';
        }
        window.Plotly.newPlot('chart-modes-mse', mseTraces, mseLayout, plotlyConfig);

        // 4. Empirical CDF vs Target CDF
        window.Plotly.newPlot('chart-modes-cdf', [
            {
                x: res.cdfX,
                y: res.cdfEmp,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#900000', width: 2.3 },
                name: `Empirical CDF (n = ${res.maxN})`
            },
            {
                x: res.cdfX,
                y: res.cdfTarget,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#27ae60', width: 2, dash: 'dash' },
                name: 'Target Limit CDF F(x)'
            }
        ], {
            ...createLayout('x', 'Cumulative Probability F(x)', true),
            yaxis: { ...createLayout('x', 'F(x)').yaxis, range: [-0.04, 1.05] }
        }, plotlyConfig);
    };

    /* ------------------------------------------------------------- */
    /* TAB 2: WHY SQRT(N) APPEARS                                    */
    /* ------------------------------------------------------------- */
    const runScaling = () => {
        const dist = elements.selectDist.value || 'rademacher';
        const maxN = Math.max(20, Math.min(1000, parseInt(elements.inputScaleN.value, 10) || 400));
        const numTrials = Math.max(100, Math.min(3000, parseInt(elements.inputScaleTrials.value, 10) || 1200));
        const alpha = Math.max(0.1, Math.min(1.0, parseFloat(elements.inputAlpha.value) || 0.5));
        const rho = Math.max(0.0, Math.min(0.8, parseFloat(elements.inputRho.value) || 0.0));

        const res = Engine.simulateScaling({ maxN, numTrials, alpha, rho, dist });

        elements.m2SdAlpha.textContent = res.finalSdAlphaEmp.toFixed(4);
        elements.m2SdAlphaSub.textContent = `at n = ${res.maxN}, alpha = ${res.alpha.toFixed(2)}`;
        elements.m2SdSqrt.textContent = res.sdSqrtEmp[res.sdSqrtEmp.length - 1].toFixed(4);
        elements.m2SdSqrtSub.textContent = `Theoretical = ${res.finalSdSqrtTheo.toFixed(4)}`;
        elements.m2SeIndep.textContent = res.finalSeIndepTheo.toFixed(4);
        elements.m2SeCorr.textContent = res.finalSeCorrTheo.toFixed(4);
        elements.m2SeCorrSub.textContent = `Asymptotic floor sqrt(rho) = ${Math.sqrt(res.rho).toFixed(4)}`;

        const varTotal = res.varSnTheoCorr[res.varSnTheoCorr.length - 1];
        const varDiag = res.maxN;
        const covSum = varTotal - varDiag;
        elements.scaleSummaryVar.textContent = varTotal.toFixed(1);
        elements.scaleSummaryCov.textContent = covSum.toFixed(1);
        elements.scaleSummaryRatio.textContent = `${((covSum / varTotal) * 100).toFixed(1)}%`;

        elements.badgeSqrtn.textContent = `alpha = ${res.alpha.toFixed(2)}, rho = ${res.rho.toFixed(2)}`;
        if (res.rho === 0) {
            elements.sqrtnAnalysisText.innerHTML =
                `With <b>&rho; = 0</b> (independent increments, &sigma; = 1), all pairwise covariances vanish so ` +
                `<b>Var(S<sub>n</sub>) = n&sigma;<sup>2</sup> = ${res.maxN}</b> grows linearly in <i>n</i>. ` +
                `Taking square roots yields <b>SD(S<sub>n</sub>) = &sigma;&radic;n</b>. ` +
                `Therefore: dividing by <b>n<sup>0.5</sup></b> stabilizes SD(S<sub>n</sub>/&radic;n) &rarr; <span class="highlight-val">1.000</span> (CLT regime), ` +
                `dividing by <b>n<sup>1.0</sup></b> collapses SD(X&#772;<sub>n</sub>) = 1/&radic;n &rarr; <span class="highlight-val">${res.finalSeIndepTheo.toFixed(4)}</span> (LLN regime), ` +
                `while your chosen <b>&alpha; = ${res.alpha.toFixed(2)}</b> yields SD(S<sub>n</sub>/n<sup>${res.alpha.toFixed(2)}</sup>) = <span class="highlight-val">${res.finalSdAlphaEmp.toFixed(4)}</span>.`;
        } else {
            elements.sqrtnAnalysisText.innerHTML =
                `With <b>&rho; = ${res.rho.toFixed(2)}</b> (broken independence!), there are <i>n(n&minus;1)</i> nonzero covariance terms contributing ` +
                `<span class="highlight-val">${((covSum / varTotal) * 100).toFixed(1)}%</span> of Var(S<sub>n</sub>) at <i>n = ${res.maxN}</i>! ` +
                `Because <b>Var(S<sub>n</sub>) = n + n(n&minus;1)&rho; = O(n<sup>2</sup>)</b>, the &radic;n scaling fails to stabilize the sum ` +
                `(SD(S<sub>n</sub>/&radic;n) grows to <span class="highlight-val">${res.finalSdSqrtTheo.toFixed(2)}</span>), ` +
                `and the standard error of the sample mean does <b>not</b> vanish to 0&mdash;it hits a floor of &radic;&rho; = <span class="highlight-val">${Math.sqrt(res.rho).toFixed(4)}</span>.`;
        }

        if (!window.Plotly) return;

        // 1. SD(S_n / n^alpha) vs n (log-log)
        const logLayout1 = createLayout('Sample Size n (log scale)', 'Standard Deviation (log scale)', true);
        logLayout1.xaxis.type = 'log';
        logLayout1.yaxis.type = 'log';
        window.Plotly.newPlot('chart-scale-sd', [
            {
                x: res.nGrid,
                y: res.sdAlphaEmp,
                type: 'scatter',
                mode: 'lines+markers',
                marker: { size: 5 },
                line: { color: '#900000', width: 2.3 },
                name: `Empirical SD(S_n / n^${res.alpha.toFixed(2)})`
            },
            {
                x: res.nGrid,
                y: res.sdSqrtEmp,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#27ae60', width: 2, dash: 'dash' },
                name: 'CLT: SD(S_n / sqrt(n))'
            },
            {
                x: res.nGrid,
                y: res.sdMeanEmp,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#004488', width: 2, dash: 'dot' },
                name: 'LLN: SD(S_n / n)'
            }
        ], logLayout1, plotlyConfig);

        // 2. Histogram of S_n / sqrt(n) vs N(0,1)
        const zGrid = [];
        const pdfGrid = [];
        for (let z = -4.2; z <= 4.2; z += 0.12) {
            zGrid.push(z);
            pdfGrid.push(Engine.normPdf(z));
        }
        window.Plotly.newPlot('chart-scale-hist', [
            {
                x: res.standardizedSqrtN,
                type: 'histogram',
                histnorm: 'probability density',
                nbinsx: 34,
                marker: { color: 'rgba(0, 68, 136, 0.55)', line: { color: '#004488', width: 1 } },
                name: `Empirical S_${res.maxN} / sqrt(${res.maxN})`
            },
            {
                x: zGrid,
                y: pdfGrid,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#900000', width: 2.4 },
                name: 'N(0, 1) Density'
            }
        ], createLayout(`S_${res.maxN} / sqrt(${res.maxN})`, 'Density', true), plotlyConfig);

        // 3. Variance additivity: Var(S_n) vs n
        window.Plotly.newPlot('chart-scale-var', [
            {
                x: res.nGrid,
                y: res.varSnEmp,
                type: 'scatter',
                mode: 'markers+lines',
                marker: { size: 5, color: '#900000' },
                line: { color: '#900000', width: 2 },
                name: 'Empirical Var(S_n)'
            },
            {
                x: res.nGrid,
                y: res.varSnTheoCorr,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#d35400', width: 2, dash: 'dash' },
                name: `Theo: n + n(n-1)*${res.rho.toFixed(2)}`
            },
            {
                x: res.nGrid,
                y: res.varSnTheoIndep,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#27ae60', width: 2, dash: 'dot' },
                name: 'Independent Baseline: Var(S_n) = n'
            }
        ], createLayout('Sample Size n', 'Var(S_n)', true), plotlyConfig);

        // 4. SE(X_bar_n) decay
        window.Plotly.newPlot('chart-scale-se', [
            {
                x: res.nGrid,
                y: res.seEmp,
                type: 'scatter',
                mode: 'markers+lines',
                marker: { size: 5, color: '#004488' },
                line: { color: '#004488', width: 2 },
                name: 'Empirical SE(X_bar_n)'
            },
            {
                x: res.nGrid,
                y: res.seIndepTheo,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#27ae60', width: 2, dash: 'dash' },
                name: 'Independent 1 / sqrt(n)'
            },
            {
                x: res.nGrid,
                y: res.seCorrTheo,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#900000', width: 2, dash: 'dot' },
                name: 'Correlated sqrt(rho + (1-rho)/n)'
            }
        ], createLayout('Sample Size n', 'SE(X_bar_n)', true), plotlyConfig);
    };

    /* ------------------------------------------------------------- */
    /* TABS, EVENTS & MODAL                                          */
    /* ------------------------------------------------------------- */
    const initTabs = () => {
        elements.tabButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const targetId = btn.getAttribute('data-tab');
                elements.tabButtons.forEach((b) => b.classList.remove('active'));
                elements.tabPanes.forEach((p) => p.classList.remove('active'));
                btn.classList.add('active');
                const pane = document.getElementById(targetId);
                if (pane) pane.classList.add('active');

                if (targetId === 'pane-sqrtn' && !tab2Rendered) {
                    tab2Rendered = true;
                    runScaling();
                }

                if (window.Plotly) {
                    const chartIds = targetId === 'pane-modes'
                        ? ['chart-modes-paths', 'chart-modes-prob', 'chart-modes-mse', 'chart-modes-cdf']
                        : ['chart-scale-sd', 'chart-scale-hist', 'chart-scale-var', 'chart-scale-se'];
                    chartIds.forEach((id) => {
                        const el = document.getElementById(id);
                        if (el && el.data) {
                            try { window.Plotly.Plots.resize(el); } catch (_e) { /* ignore */ }
                        }
                    });
                }
            });
        });
    };

    const initModal = () => {
        elements.btnHelp.addEventListener('click', () => elements.helpModal.classList.add('open'));
        elements.btnCloseModal.addEventListener('click', () => elements.helpModal.classList.remove('open'));
        elements.helpModal.addEventListener('click', (e) => {
            if (e.target === elements.helpModal) elements.helpModal.classList.remove('open');
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') elements.helpModal.classList.remove('open');
        });
    };

    const init = () => {
        initTabs();
        initModal();

        syncSliderPair(elements.inputMaxN, elements.rangeMaxN);
        syncSliderPair(elements.inputTraj, elements.rangeTraj);
        syncSliderPair(elements.inputEps, elements.rangeEps);
        syncSliderPair(elements.inputScaleN, elements.rangeScaleN);
        syncSliderPair(elements.inputScaleTrials, elements.rangeScaleTrials);
        syncSliderPair(elements.inputAlpha, elements.rangeAlpha);
        syncSliderPair(elements.inputRho, elements.rangeRho);

        elements.btnRunModes.addEventListener('click', runModes);
        elements.selectSeq.addEventListener('change', runModes);
        elements.seqPresetButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                elements.selectSeq.value = btn.getAttribute('data-seq-preset');
                runModes();
            });
        });

        elements.btnRunScale.addEventListener('click', runScaling);
        elements.selectDist.addEventListener('change', runScaling);
        elements.scalePresetButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const preset = btn.getAttribute('data-scale-preset');
                if (preset === 'clt') {
                    elements.inputAlpha.value = elements.rangeAlpha.value = '0.50';
                    elements.inputRho.value = elements.rangeRho.value = '0.00';
                } else if (preset === 'lln') {
                    elements.inputAlpha.value = elements.rangeAlpha.value = '1.00';
                    elements.inputRho.value = elements.rangeRho.value = '0.00';
                } else if (preset === 'div') {
                    elements.inputAlpha.value = elements.rangeAlpha.value = '0.25';
                    elements.inputRho.value = elements.rangeRho.value = '0.00';
                } else if (preset === 'corr') {
                    elements.inputAlpha.value = elements.rangeAlpha.value = '0.50';
                    elements.inputRho.value = elements.rangeRho.value = '0.25';
                }
                runScaling();
            });
        });

        runModes();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
