(() => {
    const Engine = window.RegressionEngine;

    const elements = {
        tabButtons: document.querySelectorAll('.tab-btn'),
        tabPanes: document.querySelectorAll('.tab-pane'),
        btnHelp: document.getElementById('btn-help'),
        helpModal: document.getElementById('help-modal'),
        btnCloseModal: document.getElementById('btn-close-modal'),

        // Tab 1: Dual Regression
        selectDataset: document.getElementById('select-dataset'),
        textareaCsv: document.getElementById('textarea-csv'),
        rangeGenRho: document.getElementById('range-gen-rho'),
        inputGenRho: document.getElementById('input-gen-rho'),
        btnGenCorr: document.getElementById('btn-gen-corr'),
        chkResiduals: document.getElementById('chk-residuals'),
        btnAnalyze: document.getElementById('btn-analyze'),
        diagN: document.getElementById('diag-n'),
        diagCov: document.getElementById('diag-cov'),
        diagAngle: document.getElementById('diag-angle'),
        diagErr: document.getElementById('diag-err'),
        m1R: document.getElementById('m1-r'),
        m1RSub: document.getElementById('m1-r-sub'),
        m1Byx: document.getElementById('m1-byx'),
        m1ByxSub: document.getElementById('m1-byx-sub'),
        m1Bxy: document.getElementById('m1-bxy'),
        m1BxySub: document.getElementById('m1-bxy-sub'),
        m1Gm: document.getElementById('m1-gm'),
        m1GmSub: document.getElementById('m1-gm-sub'),
        badgeIdentity: document.getElementById('badge-identity'),
        regAnalysisText: document.getElementById('reg-analysis-text'),

        // Tab 2: Independence Proof Lab
        selectCounter: document.getElementById('select-counter'),
        rangeCounterN: document.getElementById('range-counter-n'),
        inputCounterN: document.getElementById('input-counter-n'),
        btnRunCounter: document.getElementById('btn-run-counter'),
        counterPresetBtns: document.querySelectorAll('[data-counter-preset]'),
        counterBanner: document.getElementById('counter-banner'),
        counterBannerText: document.getElementById('counter-banner-text'),
        counterBannerBadge: document.getElementById('counter-banner-badge'),
        m2R: document.getElementById('m2-r'),
        m2Chi2: document.getElementById('m2-chi2'),
        m2Chi2Sub: document.getElementById('m2-chi2-sub'),
        m2Mi: document.getElementById('m2-mi'),
        m2Nmi: document.getElementById('m2-nmi'),
        badgeCounter: document.getElementById('badge-counter'),
        counterAnalysisText: document.getElementById('counter-analysis-text')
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
        margin: { l: 56, r: 20, t: 26, b: 44 },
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
        legend: { orientation: 'h', y: 1.14, x: 0, font: { size: 10 } }
    });

    const syncSliderPair = (numEl, rangeEl) => {
        rangeEl.addEventListener('input', () => { numEl.value = rangeEl.value; });
        numEl.addEventListener('input', () => { rangeEl.value = numEl.value; });
    };

    /* ------------------------------------------------------------- */
    /* TAB 1: DUAL REGRESSION & GEOMETRIC MEAN                       */
    /* ------------------------------------------------------------- */
    const loadPreset = (key) => {
        const p = Engine.PRESETS[key];
        if (!p) return;
        elements.selectDataset.value = key;
        elements.textareaCsv.value = p.csv;
    };

    const runRegression = () => {
        let res;
        try {
            const pts = Engine.parsePoints(elements.textareaCsv.value);
            res = Engine.analyzeLinear(pts);
        } catch (err) {
            elements.regAnalysisText.textContent = err.message;
            return;
        }

        elements.diagN.textContent = String(res.n);
        elements.diagCov.textContent = res.covXY.toFixed(4);
        elements.diagAngle.textContent = `${res.angleDeg.toFixed(2)} deg`;
        elements.diagErr.textContent = res.identityError.toExponential(2);

        elements.m1R.textContent = res.r.toFixed(6);
        elements.m1RSub.textContent = `R^2 = ${(res.r2 * 100).toFixed(2)}%`;
        elements.m1Byx.textContent = res.bYX.toFixed(4);
        elements.m1ByxSub.textContent = `y = ${res.aYX.toFixed(2)} + ${res.bYX.toFixed(3)}x`;
        elements.m1Bxy.textContent = res.bXY.toFixed(4);
        elements.m1BxySub.textContent = `x = ${res.aXY.toFixed(2)} + ${res.bXY.toFixed(3)}y`;
        elements.m1Gm.textContent = res.geomMeanSigned.toFixed(6);
        elements.m1GmSub.textContent = `|r - GM| = ${res.identityError.toExponential(1)}`;

        elements.badgeIdentity.textContent = `b_YX * b_XY = r^2 = ${res.r2.toFixed(5)}`;
        elements.regAnalysisText.innerHTML =
            `Across <b>n = ${res.n}</b> points (centroid <i>(x&#772;, y&#772;) = (${res.meanX.toFixed(2)}, ${res.meanY.toFixed(2)})</i>), ` +
            `minimizing vertical squared errors yields <b>y = ${res.aYX.toFixed(3)} + ${res.bYX.toFixed(4)}x</b> (SSE<sub>YX</sub> = ${res.sseYX.toFixed(2)}), ` +
            `while minimizing horizontal squared errors yields <b>x = ${res.aXY.toFixed(3)} + ${res.bXY.toFixed(4)}y</b> (SSE<sub>XY</sub> = ${res.sseXY.toFixed(2)}). ` +
            `Both lines intersect at the centroid, and their slopes satisfy ` +
            `<b>sgn(b<sub>YX</sub>)&radic;(b<sub>YX</sub> &sdot; b<sub>XY</sub>)</b> = <span class="highlight-val">${res.geomMeanSigned.toFixed(8)}</span> ` +
            `=== <b>r</b> = <span class="highlight-val">${res.r.toFixed(8)}</span> (difference: ${res.identityError.toExponential(2)}).`;

        if (!window.Plotly) return;

        // 1. Scatter + Both Regression Lines + optional residuals
        const traces1 = [
            {
                x: res.points.map((p) => p.x),
                y: res.points.map((p) => p.y),
                type: 'scatter',
                mode: 'markers',
                marker: { color: '#222222', size: 7, opacity: 0.8 },
                name: 'Data (x_i, y_i)'
            },
            {
                x: res.lineYX.x,
                y: res.lineYX.y,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#900000', width: 2.5 },
                name: 'Y on X (min vertical SSE)'
            },
            {
                x: res.lineXY.x,
                y: res.lineXY.y,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#004488', width: 2.5, dash: 'dash' },
                name: 'X on Y (min horizontal SSE)'
            },
            {
                x: [res.meanX],
                y: [res.meanY],
                type: 'scatter',
                mode: 'markers',
                marker: { color: '#d35400', size: 11, symbol: 'diamond' },
                name: 'Centroid (x_bar, y_bar)'
            }
        ];

        if (elements.chkResiduals.checked && res.n <= 80) {
            const rx = [];
            const ry = [];
            const hx = [];
            const hy = [];
            for (let i = 0; i < res.n; i++) {
                rx.push(res.points[i].x, res.points[i].x, null);
                ry.push(res.points[i].y, res.yPredOnX[i], null);
                hx.push(res.points[i].x, res.xPredOnY[i], null);
                hy.push(res.points[i].y, res.points[i].y, null);
            }
            traces1.push({
                x: rx,
                y: ry,
                type: 'scatter',
                mode: 'lines',
                line: { color: 'rgba(144, 0, 0, 0.32)', width: 1.2 },
                name: 'Vertical errors'
            });
            traces1.push({
                x: hx,
                y: hy,
                type: 'scatter',
                mode: 'lines',
                line: { color: 'rgba(0, 68, 136, 0.32)', width: 1.2 },
                name: 'Horizontal errors'
            });
        }
        window.Plotly.newPlot('chart-reg-dual', traces1, createLayout('X', 'Y', true), plotlyConfig);

        // 2. Vertical Residuals e_i vs x_i
        window.Plotly.newPlot('chart-reg-resid', [
            {
                x: res.points.map((p) => p.x),
                y: res.residY,
                type: 'scatter',
                mode: 'markers',
                marker: { color: '#900000', size: 7 },
                name: 'Residual e_i = y_i - y_hat'
            },
            {
                x: res.lineYX.x,
                y: [0, 0],
                type: 'scatter',
                mode: 'lines',
                line: { color: '#27ae60', width: 1.8, dash: 'dash' },
                name: 'Zero Residual (sum = 0)'
            }
        ], createLayout('X', 'Vertical Residual e_i', true), plotlyConfig);

        // 3. OLS Loss Surface Contour S(a, b)
        window.Plotly.newPlot('chart-reg-loss', [
            {
                x: res.aGrid,
                y: res.bGrid,
                z: res.lossMatrix,
                type: 'contour',
                colorscale: 'Blues',
                reversescale: true,
                contours: { coloring: 'heatmap' },
                showscale: false,
                name: 'SSE(a, b)'
            },
            {
                x: [res.aYX],
                y: [res.bYX],
                type: 'scatter',
                mode: 'markers',
                marker: { color: '#900000', size: 11, symbol: 'x' },
                name: `OLS Minimum (${res.aYX.toFixed(2)}, ${res.bYX.toFixed(2)})`
            }
        ], createLayout('Intercept a', 'Slope b', true), plotlyConfig);

        // 4. Angle between lines vs |r|
        const absRGrid = [];
        const angleGrid = [];
        const ratio = res.sdY / Math.max(res.sdX, 1e-6);
        for (let i = 0; i <= 100; i++) {
            const rv = i / 100;
            const byx = rv * ratio;
            const bxy = rv / ratio;
            const dot = byx + bxy;
            const n1 = Math.sqrt(1 + byx * byx);
            const n2 = Math.sqrt(bxy * bxy + 1);
            const ang = (Math.acos(Math.min(1, dot / (n1 * n2))) * 180) / Math.PI;
            absRGrid.push(rv);
            angleGrid.push(ang);
        }
        window.Plotly.newPlot('chart-reg-angle', [
            {
                x: absRGrid,
                y: angleGrid,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#004488', width: 2.3 },
                name: 'Angle(Y|X, X|Y) for current sx, sy'
            },
            {
                x: [Math.abs(res.r)],
                y: [res.angleDeg],
                type: 'scatter',
                mode: 'markers',
                marker: { color: '#900000', size: 10 },
                name: `Current |r| = ${Math.abs(res.r).toFixed(3)}`
            }
        ], {
            ...createLayout('|r|', 'Angle Between Lines (deg)', true),
            yaxis: { ...createLayout('r', 'deg').yaxis, range: [-3, 95] }
        }, plotlyConfig);
    };

    /* ------------------------------------------------------------- */
    /* TAB 2: INDEPENDENCE => UNCORRELATION PROOF LAB                */
    /* ------------------------------------------------------------- */
    const runCounterexample = () => {
        const type = elements.selectCounter.value || 'parabola';
        const N = Math.max(80, Math.min(2000, parseInt(elements.inputCounterN.value, 10) || 450));

        const res = Engine.simulateCounterexample(type, N);

        elements.m2R.textContent = res.r.toFixed(4);
        elements.m2Chi2.textContent = res.chi2.toFixed(2);
        elements.m2Chi2Sub.textContent = `4x4 grid (df = ${res.df})`;
        elements.m2Mi.textContent = res.mutualInfo.toFixed(4);
        elements.m2Nmi.textContent = `${(res.nmi * 100).toFixed(1)}%`;

        const isIndep = type === 'independent';
        elements.counterBanner.className = isIndep
            ? 'decision-banner decision-independent'
            : 'decision-banner decision-dependent';

        if (isIndep) {
            elements.counterBannerText.innerHTML =
                `<b>Truly Independent (X, Y ~ N(0,1)):</b> Both linear correlation (<i>r</i> &approx; 0) and nonlinear dependence (&chi;&sup2;, Mutual Information) vanish.`;
            elements.counterBannerBadge.textContent = `Independent & Uncorrelated`;
        } else {
            elements.counterBannerText.innerHTML =
                `<b>Uncorrelated Yet Strongly Dependent!</b> Linear Pearson <i>r = ${res.r.toFixed(3)}</i> fails to detect the deterministic/nonlinear dependence caught by &chi;&sup2; = ${res.chi2.toFixed(1)} and NMI = ${(res.nmi * 100).toFixed(1)}%.`;
            elements.counterBannerBadge.textContent = `r ~ 0 BUT Dependent`;
        }

        elements.badgeCounter.textContent = `${type} (N = ${res.N})`;
        elements.counterAnalysisText.innerHTML =
            `In this sample (<i>N = ${res.N}</i>), Pearson's linear correlation is <span class="highlight-val">r = ${res.r.toFixed(4)}</span>, ` +
            `giving a nearly flat OLS line. Yet a 4&times;4 quantile contingency test yields &chi;&sup2; = <span class="highlight-val">${res.chi2.toFixed(2)}</span> (df = 9) ` +
            `and Normalized Mutual Information <span class="highlight-val">${(res.nmi * 100).toFixed(1)}%</span>. ` +
            `This demonstrates empirically that <b>Independence &rArr; Cov(X, Y) = 0</b> always holds, whereas the converse <b>Cov(X, Y) = 0 &rArr; Independence</b> fails whenever dependence is nonlinear or symmetric!`;

        if (!window.Plotly) return;

        // 1. Scatter + flat OLS line
        window.Plotly.newPlot('chart-indep-scatter', [
            {
                x: res.pts.map((p) => p.x),
                y: res.pts.map((p) => p.y),
                type: 'scatter',
                mode: 'markers',
                marker: { color: 'rgba(0, 68, 136, 0.55)', size: 5.5 },
                name: '(X_i, Y_i)'
            },
            {
                x: res.lineYX.x,
                y: res.lineYX.y,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#900000', width: 2.5 },
                name: `OLS Line (r = ${res.r.toFixed(3)})`
            }
        ], createLayout('X', 'Y', true), plotlyConfig);

        // 2. Heatmap of P(X, Y) - P(X)P(Y)
        window.Plotly.newPlot('chart-indep-heat', [{
            z: res.diffMatrix,
            x: ['Q1(X)', 'Q2(X)', 'Q3(X)', 'Q4(X)'],
            y: ['Q1(Y)', 'Q2(Y)', 'Q3(Y)', 'Q4(Y)'],
            type: 'heatmap',
            colorscale: 'RdBu',
            zmid: 0
        }], createLayout('X Quantile Bin', 'Y Quantile Bin', false), plotlyConfig);

        // 3. Conditional Mean and SD across X bins
        window.Plotly.newPlot('chart-indep-cond', [{
            x: res.binCenters,
            y: res.condMeans,
            error_y: {
                type: 'data',
                array: res.condStds,
                visible: true,
                color: '#004488'
            },
            type: 'scatter',
            mode: 'lines+markers',
            marker: { size: 7, color: '#900000' },
            line: { color: '#900000', width: 2.2 },
            name: 'E[Y | X-bin] +/- SD'
        }], createLayout('X Bin Center', 'Conditional E[Y | X]', true), plotlyConfig);

        // 4. |r| vs NMI bar comparison
        window.Plotly.newPlot('chart-indep-bar', [{
            x: ['Linear |Pearson r|', 'Normalized Mutual Info (NMI)'],
            y: [Math.abs(res.r), res.nmi],
            type: 'bar',
            marker: { color: ['#004488', '#900000'] },
            text: [Math.abs(res.r).toFixed(3), res.nmi.toFixed(3)],
            textposition: 'auto'
        }], {
            ...createLayout('Dependence Metric', 'Normalized Score [0, 1]', false),
            yaxis: { ...createLayout('m', 's').yaxis, range: [0, 1.08] }
        }, plotlyConfig);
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

                if (targetId === 'pane-proof' && !tab2Rendered) {
                    tab2Rendered = true;
                    runCounterexample();
                }

                if (window.Plotly) {
                    const chartIds = targetId === 'pane-regression'
                        ? ['chart-reg-dual', 'chart-reg-resid', 'chart-reg-loss', 'chart-reg-angle']
                        : ['chart-indep-scatter', 'chart-indep-heat', 'chart-indep-cond', 'chart-indep-bar'];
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

        syncSliderPair(elements.inputGenRho, elements.rangeGenRho);
        syncSliderPair(elements.inputCounterN, elements.rangeCounterN);

        elements.selectDataset.addEventListener('change', () => {
            if (elements.selectDataset.value !== 'custom') {
                loadPreset(elements.selectDataset.value);
                runRegression();
            }
        });
        elements.textareaCsv.addEventListener('input', () => {
            elements.selectDataset.value = 'custom';
        });
        elements.btnGenCorr.addEventListener('click', () => {
            const rho = parseFloat(elements.inputGenRho.value) || 0.75;
            const pts = Engine.generateCorrelated(rho, 45);
            elements.selectDataset.value = 'custom';
            elements.textareaCsv.value = pts.map((p) => `${p.x}, ${p.y}`).join('\n');
            runRegression();
        });
        elements.chkResiduals.addEventListener('change', runRegression);
        elements.btnAnalyze.addEventListener('click', runRegression);

        elements.selectCounter.addEventListener('change', runCounterexample);
        elements.btnRunCounter.addEventListener('click', runCounterexample);
        elements.counterPresetBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                elements.selectCounter.value = btn.getAttribute('data-counter-preset');
                runCounterexample();
            });
        });

        loadPreset('study_scores');
        runRegression();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
