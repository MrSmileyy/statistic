(() => {
    const Poisson = window.PoissonEngine;
    const Ineq = window.InequalitiesEngine;
    const Parabola = window.ParabolaEngine;

    const elements = {
        tabButtons: document.querySelectorAll('.tab-btn'),
        tabPanes: document.querySelectorAll('.tab-pane'),
        btnHelp: document.getElementById('btn-help'),
        helpModal: document.getElementById('help-modal'),
        btnCloseModal: document.getElementById('btn-close-modal'),

        // Tab 1A: Poisson Process
        rangeLambda: document.getElementById('range-lambda'),
        inputLambda: document.getElementById('input-lambda'),
        rangeHorizonT: document.getElementById('range-horizon-t'),
        inputHorizonT: document.getElementById('input-horizon-t'),
        rangeKArrival: document.getElementById('range-k-arrival'),
        inputKArrival: document.getElementById('input-k-arrival'),
        rangeRuns: document.getElementById('range-runs'),
        inputRuns: document.getElementById('input-runs'),
        btnRunPoisson: document.getElementById('btn-run-poisson'),
        poissonPresetBtns: document.querySelectorAll('[data-poisson-preset]'),
        m1aTau: document.getElementById('m1a-tau'),
        m1aTauSub: document.getElementById('m1a-tau-sub'),
        m1aSk: document.getElementById('m1a-sk'),
        m1aSkSub: document.getElementById('m1a-sk-sub'),
        m1aNtMean: document.getElementById('m1a-nt-mean'),
        m1aNtMeanSub: document.getElementById('m1a-nt-mean-sub'),
        m1aNtVar: document.getElementById('m1a-nt-var'),
        m1aNtVarSub: document.getElementById('m1a-nt-var-sub'),
        diagTauVar: document.getElementById('diag-tau-var'),
        diagSkVar: document.getElementById('diag-sk-var'),
        diagEqui: document.getElementById('diag-equi'),
        badgeEx1a: document.getElementById('badge-ex1a'),
        ex1aAnalysisText: document.getElementById('ex1a-analysis-text'),

        // Tab 1B: Cauchy-Schwarz & Holder
        selectVecPreset: document.getElementById('select-vec-preset'),
        rangeVecDim: document.getElementById('range-vec-dim'),
        inputVecDim: document.getElementById('input-vec-dim'),
        rangeHolderP: document.getElementById('range-holder-p'),
        inputHolderP: document.getElementById('input-holder-p'),
        inputVecX: document.getElementById('input-vec-x'),
        inputVecY: document.getElementById('input-vec-y'),
        btnRunIneq: document.getElementById('btn-run-ineq'),
        btnRegenVec: document.getElementById('btn-regen-vec'),
        ineqNorm2x: document.getElementById('ineq-norm2x'),
        ineqNorm2y: document.getElementById('ineq-norm2y'),
        ineqQExp: document.getElementById('ineq-q-exp'),
        ineqTheta: document.getElementById('ineq-theta'),
        m1bDot: document.getElementById('m1b-dot'),
        m1bCsBound: document.getElementById('m1b-cs-bound'),
        m1bCsRatio: document.getElementById('m1b-cs-ratio'),
        m1bCsRatioSub: document.getElementById('m1b-cs-ratio-sub'),
        m1bHolder: document.getElementById('m1b-holder'),
        m1bHolderSub: document.getElementById('m1b-holder-sub'),
        badgeEx1b: document.getElementById('badge-ex1b'),
        ex1bAnalysisText: document.getElementById('ex1b-analysis-text'),

        // Tab 2: Parabolic Regression
        selectParaPreset: document.getElementById('select-para-preset'),
        rangeParaN: document.getElementById('range-para-n'),
        inputParaN: document.getElementById('input-para-n'),
        rangeParaNoise: document.getElementById('range-para-noise'),
        inputParaNoise: document.getElementById('input-para-noise'),
        textareaParaCsv: document.getElementById('textarea-para-csv'),
        btnRunPara: document.getElementById('btn-run-para'),
        paraPresetBtns: document.querySelectorAll('[data-para-preset]'),
        paraEqLin: document.getElementById('para-eq-lin'),
        paraEqQuad: document.getElementById('para-eq-quad'),
        paraRxy: document.getElementById('para-rxy'),
        paraAdjR2: document.getElementById('para-adj-r2'),
        m2R2Quad: document.getElementById('m2-r2-quad'),
        m2R2QuadSub: document.getElementById('m2-r2-quad-sub'),
        m2R2Lin: document.getElementById('m2-r2-lin'),
        m2R2LinSub: document.getElementById('m2-r2-lin-sub'),
        m2DeltaR2: document.getElementById('m2-delta-r2'),
        m2CorrYhat: document.getElementById('m2-corr-yhat'),
        m2CorrYhatSub: document.getElementById('m2-corr-yhat-sub'),
        badgeEx2: document.getElementById('badge-ex2'),
        ex2AnalysisText: document.getElementById('ex2-analysis-text')
    };

    let tab1bRendered = false;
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
    /* TAB 1A: POISSON PROCESS                                       */
    /* ------------------------------------------------------------- */
    const runPoisson = () => {
        const lambda = Math.max(0.2, Math.min(10, parseFloat(elements.inputLambda.value) || 2.0));
        const T = Math.max(2, Math.min(40, parseFloat(elements.inputHorizonT.value) || 10));
        const k = Math.max(1, Math.min(15, parseInt(elements.inputKArrival.value, 10) || 4));
        const numRuns = Math.max(100, Math.min(5000, parseInt(elements.inputRuns.value, 10) || 1500));

        const res = Poisson.simulate({ lambda, T, k, numRuns });

        elements.m1aTau.textContent = res.tauEmpMean.toFixed(4);
        elements.m1aTauSub.textContent = `Theo 1/lambda = ${res.tauTheoMean.toFixed(4)}`;
        elements.m1aSk.textContent = res.skEmpMean.toFixed(4);
        elements.m1aSkSub.textContent = `Theo ${res.k}/lambda = ${res.skTheoMean.toFixed(4)}`;
        elements.m1aNtMean.textContent = res.ntEmpMean.toFixed(3);
        elements.m1aNtMeanSub.textContent = `Theo lambda*T = ${res.ntTheoMean.toFixed(3)}`;
        elements.m1aNtVar.textContent = res.ntEmpVar.toFixed(3);
        elements.m1aNtVarSub.textContent = `Theo lambda*T = ${res.ntTheoVar.toFixed(3)}`;

        elements.diagTauVar.textContent = `${res.tauEmpVar.toFixed(3)} / ${res.tauTheoVar.toFixed(3)}`;
        elements.diagSkVar.textContent = `${res.skEmpVar.toFixed(3)} / ${res.skTheoVar.toFixed(3)}`;
        elements.diagEqui.textContent = (res.ntEmpVar / Math.max(res.ntEmpMean, 1e-6)).toFixed(3);

        elements.badgeEx1a.textContent = `lambda = ${res.lambda.toFixed(2)}, T = ${res.T}, k = ${res.k}`;
        elements.ex1aAnalysisText.innerHTML =
            `Over <b>M = ${res.numRuns}</b> simulated trajectories at rate <b>&lambda; = ${res.lambda.toFixed(2)}</b>, ` +
            `the pooled interarrival times match Exp(&lambda;) with empirical mean <span class="highlight-val">${res.tauEmpMean.toFixed(4)}</span> vs. 1/&lambda; = ${res.tauTheoMean.toFixed(4)} ` +
            `(and variance ${res.tauEmpVar.toFixed(3)} vs. ${res.tauTheoVar.toFixed(3)}). ` +
            `The <b>${res.k}-th arrival time S<sub>${res.k}</sub></b> matches Erlang(${res.k}, &lambda;) with mean <span class="highlight-val">${res.skEmpMean.toFixed(4)}</span> vs. ${res.skTheoMean.toFixed(4)}. ` +
            `At horizon <b>T = ${res.T}</b>, the terminal count N(T) exhibits Poisson equidispersion: mean <span class="highlight-val">${res.ntEmpMean.toFixed(2)}</span> ` +
            `and variance <span class="highlight-val">${res.ntEmpVar.toFixed(2)}</span> (both theoretical = ${res.ntTheoMean.toFixed(2)}).`;

        if (!window.Plotly) return;

        // 1. Sample step paths
        const pathTraces = res.paths.map((p, idx) => ({
            x: p.t,
            y: p.n,
            type: 'scatter',
            mode: 'lines',
            line: { width: 1.5, color: idx === 0 ? '#900000' : 'rgba(0, 68, 136, 0.35)' },
            name: idx === 0 ? 'Sample trajectory 1' : 'Other trajectories',
            showlegend: idx < 2
        }));
        pathTraces.push({
            x: [0, res.T],
            y: [0, res.lambda * res.T],
            type: 'scatter',
            mode: 'lines',
            line: { color: '#27ae60', width: 2.3, dash: 'dash' },
            name: 'Theoretical E[N(t)] = lambda * t'
        });
        window.Plotly.newPlot('chart-pois-paths', pathTraces, createLayout('Time t', 'Count N(t)', true), plotlyConfig);

        // 2. Interarrival times vs Exp(lambda)
        window.Plotly.newPlot('chart-pois-inter', [
            {
                x: res.interarrivals,
                type: 'histogram',
                histnorm: 'probability density',
                nbinsx: 32,
                marker: { color: 'rgba(0, 68, 136, 0.55)', line: { color: '#004488', width: 1 } },
                name: 'Empirical tau_i'
            },
            {
                x: res.tauGrid,
                y: res.tauTheoPdf,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#900000', width: 2.4 },
                name: `Exp(${res.lambda.toFixed(2)}) PDF`
            }
        ], createLayout('Interarrival Time tau', 'Density', true), plotlyConfig);

        // 3. k-th arrival S_k vs Erlang(k, lambda)
        window.Plotly.newPlot('chart-pois-sk', [
            {
                x: res.arrivalSk,
                type: 'histogram',
                histnorm: 'probability density',
                nbinsx: 32,
                marker: { color: 'rgba(211, 84, 0, 0.50)', line: { color: '#d35400', width: 1 } },
                name: `Empirical S_${res.k}`
            },
            {
                x: res.skGrid,
                y: res.skTheoPdf,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#900000', width: 2.4 },
                name: `Erlang(${res.k}, ${res.lambda.toFixed(2)}) PDF`
            }
        ], createLayout(`k-th Arrival Time S_${res.k}`, 'Density', true), plotlyConfig);

        // 4. Terminal Count N(T) PMF
        window.Plotly.newPlot('chart-pois-nt', [
            {
                x: res.countSupport,
                y: res.countEmpPmf,
                type: 'bar',
                marker: { color: 'rgba(0, 68, 136, 0.65)' },
                name: 'Empirical N(T) PMF'
            },
            {
                x: res.countSupport,
                y: res.countTheoPmf,
                type: 'scatter',
                mode: 'lines+markers',
                marker: { size: 6, color: '#900000' },
                line: { color: '#900000', width: 2.2 },
                name: `Poisson(${res.ntTheoMean.toFixed(1)}) PMF`
            }
        ], createLayout(`Count N(${res.T})`, 'Probability', true), plotlyConfig);
    };

    /* ------------------------------------------------------------- */
    /* TAB 1B: CAUCHY-SCHWARZ & HOLDER'S INEQUALITY                  */
    /* ------------------------------------------------------------- */
    const applyVecPreset = (preset) => {
        const dim = Math.max(2, Math.min(20, parseInt(elements.inputVecDim.value, 10) || 6));
        const { x, y } = Ineq.generateVectorPair(preset, dim);
        elements.inputVecX.value = x.join(', ');
        elements.inputVecY.value = y.join(', ');
    };

    const runInequalities = () => {
        const x = Ineq.parseVector(elements.inputVecX.value);
        const y = Ineq.parseVector(elements.inputVecY.value);
        const p = Math.max(1.1, Math.min(10, parseFloat(elements.inputHolderP.value) || 2.0));

        let res;
        try {
            res = Ineq.analyze({ x, y, p });
        } catch (err) {
            elements.ex1bAnalysisText.textContent = err.message;
            return;
        }

        elements.ineqNorm2x.textContent = res.norm2X.toFixed(4);
        elements.ineqNorm2y.textContent = res.norm2Y.toFixed(4);
        elements.ineqQExp.textContent = res.q.toFixed(4);
        elements.ineqTheta.textContent = `${res.thetaDeg.toFixed(2)} deg`;

        elements.m1bDot.textContent = res.absDotVal.toFixed(4);
        elements.m1bCsBound.textContent = res.csBound.toFixed(4);
        elements.m1bCsRatio.textContent = res.csRatio.toFixed(6);
        elements.m1bCsRatioSub.textContent = `Centered |r| = ${Math.abs(res.pearsonR).toFixed(4)}`;
        elements.m1bHolder.textContent = res.holderBound.toFixed(4);
        elements.m1bHolderSub.textContent = `sum|x_i y_i| = ${res.absDot.toFixed(4)} (${(res.holderRatio * 100).toFixed(1)}% of bound)`;

        elements.badgeEx1b.textContent = `p = ${res.p.toFixed(2)}, q = ${res.q.toFixed(2)} (1/p + 1/q = 1)`;
        elements.ex1bAnalysisText.innerHTML =
            `For these <b>n = ${res.n}</b>-dimensional vectors, Cauchy&ndash;Schwarz gives ` +
            `<span class="highlight-val">|x &middot; y| = ${res.absDotVal.toFixed(4)} &le; ||x||<sub>2</sub>||y||<sub>2</sub> = ${res.csBound.toFixed(4)}</span> ` +
            `(tightness ratio ${(res.csRatio * 100).toFixed(2)}%, quadratic minimum Q(t*) = ${Math.max(0, res.qMin).toFixed(5)} &ge; 0). ` +
            `Applying the same inequality to mean-centered vectors <i>u = x &minus; x&#772;</i>, <i>v = y &minus; y&#772;</i> guarantees ` +
            `Pearson correlation <b>r = ${res.pearsonR.toFixed(4)} &isin; [&minus;1, 1]</b>. ` +
            `For <b>p = ${res.p.toFixed(2)}, q = ${res.q.toFixed(2)}</b>, H&ouml;lder's inequality holds: ` +
            `<span class="highlight-val">&sum;|x<sub>i</sub>y<sub>i</sub>| = ${res.absDot.toFixed(4)} &le; ||x||<sub>p</sub>||y||<sub>q</sub> = ${res.holderBound.toFixed(4)}</span>.`;

        if (!window.Plotly) return;

        // 1. Quadratic Q(t) = ||x + t y||^2 >= 0
        window.Plotly.newPlot('chart-ineq-quad', [
            {
                x: res.tGrid,
                y: res.qGrid,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#004488', width: 2.3 },
                name: 'Q(t) = ||x + t y||_2^2 >= 0'
            },
            {
                x: [res.tStar],
                y: [res.qMin],
                type: 'scatter',
                mode: 'markers',
                marker: { color: '#900000', size: 10 },
                name: `Minimum Q(${res.tStar.toFixed(2)}) = ${res.qMin.toFixed(2)}`
            },
            {
                x: [res.tGrid[0], res.tGrid[res.tGrid.length - 1]],
                y: [0, 0],
                type: 'scatter',
                mode: 'lines',
                line: { color: '#27ae60', width: 1.5, dash: 'dash' },
                name: 'Zero threshold'
            }
        ], createLayout('Scalar t', 'Q(t) = ||x + t y||^2', true), plotlyConfig);

        // 2. Young's inequality geometric area proof
        const youngLimit = Math.pow(res.bSample, res.q - 1);
        window.Plotly.newPlot('chart-ineq-young', [
            {
                x: res.youngU,
                y: res.youngCurveY,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#004488', width: 2.4 },
                name: `y = u^(p-1), p=${res.p.toFixed(2)}`
            },
            {
                x: [0, res.aSample, res.aSample, 0, 0],
                y: [0, 0, res.bSample, res.bSample, 0],
                type: 'scatter',
                mode: 'lines',
                fill: 'toself',
                fillcolor: 'rgba(144, 0, 0, 0.14)',
                line: { color: '#900000', width: 2, dash: 'dash' },
                name: `Rectangle a*b = ${(res.aSample * res.bSample).toFixed(2)} <= a^p/p + b^q/q = ${(Math.pow(res.aSample, res.p) / res.p + Math.pow(res.bSample, res.q) / res.q).toFixed(2)}`
            },
            {
                x: [youngLimit],
                y: [res.bSample],
                type: 'scatter',
                mode: 'markers',
                marker: { color: '#d35400', size: 8 },
                name: 'b = u^(p-1) inverse'
            }
        ], createLayout('u', 'v = u^(p-1)', true), plotlyConfig);

        // 3. Holder bound sweep over p
        window.Plotly.newPlot('chart-ineq-holder', [
            {
                x: res.pSweep,
                y: res.holderBoundSweep,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#004488', width: 2.3 },
                name: 'Holder Bound ||x||_p ||y||_q'
            },
            {
                x: res.pSweep,
                y: res.absDotSweep,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#27ae60', width: 2, dash: 'dash' },
                name: `LHS sum |x_i y_i| = ${res.absDot.toFixed(2)}`
            },
            {
                x: [res.p],
                y: [res.holderBound],
                type: 'scatter',
                mode: 'markers',
                marker: { color: '#900000', size: 10 },
                name: `Current p = ${res.p.toFixed(2)}`
            }
        ], createLayout('Exponent p (q = p/(p-1))', 'Bound vs. Sum', true), plotlyConfig);

        // 4. Centered vector geometry / correlation normalization
        window.Plotly.newPlot('chart-ineq-corr', [
            {
                x: res.u,
                y: res.v,
                type: 'scatter',
                mode: 'markers+text',
                text: res.u.map((_, i) => `i=${i + 1}`),
                textposition: 'top center',
                marker: { color: '#900000', size: 8 },
                name: 'Centered (u_i, v_i)'
            },
            {
                x: [Math.min(...res.u), Math.max(...res.u)],
                y: [
                    Math.min(...res.u) * (res.normU > 0 ? (res.pearsonR * res.normV) / res.normU : 0),
                    Math.max(...res.u) * (res.normU > 0 ? (res.pearsonR * res.normV) / res.normU : 0)
                ],
                type: 'scatter',
                mode: 'lines',
                line: { color: '#004488', width: 2, dash: 'dash' },
                name: `Projection slope (r = ${res.pearsonR.toFixed(3)})`
            }
        ], createLayout('u_i = x_i - x_bar', 'v_i = y_i - y_bar', true), plotlyConfig);
    };

    /* ------------------------------------------------------------- */
    /* TAB 2: PARABOLIC REGRESSION & R^2 VS r^2                      */
    /* ------------------------------------------------------------- */
    const loadParaPreset = (preset) => {
        const N = Math.max(8, Math.min(200, parseInt(elements.inputParaN.value, 10) || 35));
        const noise = Math.max(0, Math.min(4, parseFloat(elements.inputParaNoise.value) || 0.35));
        elements.selectParaPreset.value = preset;
        const pts = Parabola.generateDataset(preset, N, noise);
        elements.textareaParaCsv.value = pts.map((p) => `${p.x}, ${p.y}`).join('\n');
    };

    const runParabola = () => {
        let res;
        try {
            const pts = Parabola.parsePoints(elements.textareaParaCsv.value);
            res = Parabola.fitAndCompare(pts);
        } catch (err) {
            elements.ex2AnalysisText.textContent = err.message;
            return;
        }

        const fmtSign = (val, term) => `${val >= 0 ? '+ ' : '- '}${Math.abs(val).toFixed(3)}${term}`;
        elements.paraEqLin.textContent = `y = ${res.linAlpha.toFixed(3)} ${fmtSign(res.linBeta, 'x')}`;
        elements.paraEqQuad.textContent = `y = ${res.aQuad.toFixed(3)} ${fmtSign(res.bQuad, 'x')} ${fmtSign(res.cQuad, 'x^2')}`;
        elements.paraRxy.textContent = res.r.toFixed(5);
        elements.paraAdjR2.textContent = `${res.adjR2Quad.toFixed(4)} vs ${res.adjR2Lin.toFixed(4)}`;

        elements.m2R2Quad.textContent = res.r2Quad.toFixed(5);
        elements.m2R2QuadSub.textContent = `Adj R^2 = ${res.adjR2Quad.toFixed(4)}`;
        elements.m2R2Lin.textContent = res.r2Lin.toFixed(5);
        elements.m2R2LinSub.textContent = `Pearson r = ${res.r.toFixed(4)}`;
        elements.m2DeltaR2.textContent = `+${res.deltaR2.toFixed(5)}`;
        elements.m2CorrYhat.textContent = res.corrYYhatQuadSq.toFixed(5);
        elements.m2CorrYhatSub.textContent = `|R^2_quad - Corr^2| = ${Math.abs(res.r2Quad - res.corrYYhatQuadSq).toExponential(1)}`;

        elements.badgeEx2.textContent = `R^2_quad = ${res.r2Quad.toFixed(4)} vs r^2 = ${res.r2Lin.toFixed(4)}`;
        elements.ex2AnalysisText.innerHTML =
            `For these <b>n = ${res.n}</b> points, linear correlation is <b>r<sub>xy</sub> = ${res.r.toFixed(4)}</b> (so <b>r<sub>xy</sub><sup>2</sup> = <span class="highlight-val">${res.r2Lin.toFixed(4)}</span></b>), ` +
            `whereas parabolic OLS captures quadratic curvature (<i>c&#770; = ${res.cQuad.toFixed(4)}</i>) and achieves ` +
            `<b>R<sup>2</sup><sub>quad</sub> = <span class="highlight-val">${res.r2Quad.toFixed(4)}</span></b> ` +
            `(a gain of <b>&Delta;R<sup>2</sup> = +${res.deltaR2.toFixed(4)}</b>). ` +
            `Notice that <b>R<sup>2</sup><sub>quad</sub> &ne; r<sub>xy</sub><sup>2</sup></b> whenever <i>c&#770; &ne; 0</i>, ` +
            `yet <b>R<sup>2</sup><sub>quad</sub> === Corr(y, y&#770;<sub>quad</sub>)<sup>2</sup> = <span class="highlight-val">${res.corrYYhatQuadSq.toFixed(5)}</span></b> holds identically ` +
            `because the parabolic fit includes an intercept!`;

        if (!window.Plotly) return;

        // 1. Scatter + Linear + Parabolic fits
        window.Plotly.newPlot('chart-para-fit', [
            {
                x: res.xs,
                y: res.ys,
                type: 'scatter',
                mode: 'markers',
                marker: { color: '#222222', size: 6.5 },
                name: 'Observed (x_i, y_i)'
            },
            {
                x: res.curveX,
                y: res.curveYLin,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#004488', width: 2.2, dash: 'dash' },
                name: `Linear Fit (r^2 = ${res.r2Lin.toFixed(3)})`
            },
            {
                x: res.curveX,
                y: res.curveYQuad,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#900000', width: 2.6 },
                name: `Parabolic Fit (R^2 = ${res.r2Quad.toFixed(3)})`
            }
        ], createLayout('x', 'y', true), plotlyConfig);

        // 2. Residuals comparison
        window.Plotly.newPlot('chart-para-resid', [
            {
                x: res.xs,
                y: res.residLin,
                type: 'scatter',
                mode: 'markers',
                marker: { color: '#004488', size: 6.5, symbol: 'square' },
                name: 'Linear Residuals'
            },
            {
                x: res.xs,
                y: res.residQuad,
                type: 'scatter',
                mode: 'markers',
                marker: { color: '#900000', size: 6.5 },
                name: 'Parabolic Residuals'
            },
            {
                x: [res.curveX[0], res.curveX[res.curveX.length - 1]],
                y: [0, 0],
                type: 'scatter',
                mode: 'lines',
                line: { color: '#27ae60', width: 1.5, dash: 'dash' },
                name: 'Zero line'
            }
        ], createLayout('x', 'Residual (y - y_hat)', true), plotlyConfig);

        // 3. Variance decomposition SST = SSR + SSE
        window.Plotly.newPlot('chart-para-anova', [
            {
                x: ['Linear Model', 'Parabolic Model'],
                y: [res.ssrLin, res.ssrQuad],
                type: 'bar',
                marker: { color: '#27ae60' },
                name: 'Explained SSR'
            },
            {
                x: ['Linear Model', 'Parabolic Model'],
                y: [res.sseLin, res.sseQuad],
                type: 'bar',
                marker: { color: '#900000' },
                name: 'Unexplained SSE'
            }
        ], {
            ...createLayout('Regression Model', `Sum of Squares (SST = ${res.sst.toFixed(1)})`, true),
            barmode: 'stack'
        }, plotlyConfig);

        // 4. Observed y vs Predicted y_hat_quad
        const yMin = Math.min(...res.ys, ...res.yPredQuad);
        const yMax = Math.max(...res.ys, ...res.yPredQuad);
        window.Plotly.newPlot('chart-para-yhat', [
            {
                x: res.yPredQuad,
                y: res.ys,
                type: 'scatter',
                mode: 'markers',
                marker: { color: '#004488', size: 7 },
                name: `Corr(y, y_hat)^2 = ${res.corrYYhatQuadSq.toFixed(4)}`
            },
            {
                x: [yMin, yMax],
                y: [yMin, yMax],
                type: 'scatter',
                mode: 'lines',
                line: { color: '#900000', width: 2, dash: 'dash' },
                name: '45-deg Identity (y = y_hat)'
            }
        ], createLayout('Parabolic Prediction y_hat_quad', 'Observed y', true), plotlyConfig);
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

                if (targetId === 'pane-ex1b' && !tab1bRendered) {
                    tab1bRendered = true;
                    runInequalities();
                }
                if (targetId === 'pane-ex2' && !tab2Rendered) {
                    tab2Rendered = true;
                    runParabola();
                }

                if (window.Plotly) {
                    let chartIds = [];
                    if (targetId === 'pane-ex1a') {
                        chartIds = ['chart-pois-paths', 'chart-pois-inter', 'chart-pois-sk', 'chart-pois-nt'];
                    } else if (targetId === 'pane-ex1b') {
                        chartIds = ['chart-ineq-quad', 'chart-ineq-young', 'chart-ineq-holder', 'chart-ineq-corr'];
                    } else {
                        chartIds = ['chart-para-fit', 'chart-para-resid', 'chart-para-anova', 'chart-para-yhat'];
                    }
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

        // Tab 1A sliders
        syncSliderPair(elements.inputLambda, elements.rangeLambda);
        syncSliderPair(elements.inputHorizonT, elements.rangeHorizonT);
        syncSliderPair(elements.inputKArrival, elements.rangeKArrival);
        syncSliderPair(elements.inputRuns, elements.rangeRuns);
        elements.btnRunPoisson.addEventListener('click', runPoisson);
        elements.poissonPresetBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const p = btn.getAttribute('data-poisson-preset');
                if (p === 'low') {
                    elements.inputLambda.value = elements.rangeLambda.value = '0.8';
                    elements.inputHorizonT.value = elements.rangeHorizonT.value = '12';
                    elements.inputKArrival.value = elements.rangeKArrival.value = '3';
                } else if (p === 'std') {
                    elements.inputLambda.value = elements.rangeLambda.value = '2.0';
                    elements.inputHorizonT.value = elements.rangeHorizonT.value = '10';
                    elements.inputKArrival.value = elements.rangeKArrival.value = '4';
                } else if (p === 'burst') {
                    elements.inputLambda.value = elements.rangeLambda.value = '5.0';
                    elements.inputHorizonT.value = elements.rangeHorizonT.value = '10';
                    elements.inputKArrival.value = elements.rangeKArrival.value = '8';
                }
                runPoisson();
            });
        });

        // Tab 1B sliders & controls
        syncSliderPair(elements.inputVecDim, elements.rangeVecDim);
        syncSliderPair(elements.inputHolderP, elements.rangeHolderP);
        elements.selectVecPreset.addEventListener('change', () => {
            applyVecPreset(elements.selectVecPreset.value);
            runInequalities();
        });
        elements.btnRegenVec.addEventListener('click', () => {
            applyVecPreset(elements.selectVecPreset.value);
            runInequalities();
        });
        elements.btnRunIneq.addEventListener('click', runInequalities);

        // Tab 2 sliders & controls
        syncSliderPair(elements.inputParaN, elements.rangeParaN);
        syncSliderPair(elements.inputParaNoise, elements.rangeParaNoise);
        elements.selectParaPreset.addEventListener('change', () => {
            if (elements.selectParaPreset.value !== 'custom') {
                loadParaPreset(elements.selectParaPreset.value);
                runParabola();
            }
        });
        elements.textareaParaCsv.addEventListener('input', () => {
            elements.selectParaPreset.value = 'custom';
        });
        elements.btnRunPara.addEventListener('click', runParabola);
        elements.paraPresetBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                loadParaPreset(btn.getAttribute('data-para-preset'));
                runParabola();
            });
        });

        // Initial seeds for lazy tabs + immediate render of Tab 1A
        applyVecPreset('random');
        loadParaPreset('symmetric_parabola');
        runPoisson();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
