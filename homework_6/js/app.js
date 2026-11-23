(() => {
    const ConvergenceEngine = window.ConvergenceEngine;
    const BayesianEngine = window.BayesianEngine;

    const elements = {
        tabButtons: document.querySelectorAll('.tab-btn'),
        tabPanes: document.querySelectorAll('.tab-pane'),
        btnHelp: document.getElementById('btn-help'),
        helpModal: document.getElementById('help-modal'),
        btnCloseModal: document.getElementById('btn-close-modal'),

        // Part 1: Modes of Convergence
        selectScenario: document.getElementById('select-scenario'),
        rangeMaxN: document.getElementById('range-max-n'),
        inputMaxN: document.getElementById('input-max-n'),
        rangePaths: document.getElementById('range-paths'),
        inputPaths: document.getElementById('input-paths'),
        rangeEps: document.getElementById('range-eps'),
        inputEps: document.getElementById('input-eps'),
        rangeRho: document.getElementById('range-rho'),
        inputRho: document.getElementById('input-rho'),
        rowRho: document.getElementById('row-rho'),
        btnRunEx1: document.getElementById('btn-run-ex1'),
        convPresetButtons: document.querySelectorAll('[data-conv-preset]'),
        convNotes: document.getElementById('conv-notes'),
        convFormula: document.getElementById('conv-formula'),
        statusAs: document.getElementById('status-as'),
        statusL2: document.getElementById('status-l2'),
        statusProb: document.getElementById('status-prob'),
        statusDist: document.getElementById('status-dist'),
        diagNeff: document.getElementById('diag-neff'),

        m1Prob: document.getElementById('m1-prob'),
        m1ProbSub: document.getElementById('m1-prob-sub'),
        m1Mse: document.getElementById('m1-mse'),
        m1MseSub: document.getElementById('m1-mse-sub'),
        m1TailSup: document.getElementById('m1-tailsup'),
        m1TailSupSub: document.getElementById('m1-tailsup-sub'),
        m1Dist: document.getElementById('m1-dist'),
        m1DistSub: document.getElementById('m1-dist-sub'),

        sqrtNPills: document.querySelectorAll('[data-sqrtn-view]'),
        badgeEx1Scenario: document.getElementById('badge-ex1-scenario'),
        ex1AnalysisModes: document.getElementById('ex1-analysis-modes'),
        ex1AnalysisTheorems: document.getElementById('ex1-analysis-theorems'),
        ex1AnalysisSqrtN: document.getElementById('ex1-analysis-sqrtn'),

        // Part 2: Bayesian Inference
        selectBayesModel: document.getElementById('select-bayes-model'),
        paramsBeta: document.getElementById('params-beta'),
        paramsNormal: document.getElementById('params-normal'),
        paramsDiscrete: document.getElementById('params-discrete'),
        btnRunEx2: document.getElementById('btn-run-ex2'),
        bayesPresetButtons: document.querySelectorAll('[data-bayes-preset]'),

        rangeAlpha0: document.getElementById('range-alpha0'),
        inputAlpha0: document.getElementById('input-alpha0'),
        rangeBeta0: document.getElementById('range-beta0'),
        inputBeta0: document.getElementById('input-beta0'),
        rangeBbN: document.getElementById('range-bb-n'),
        inputBbN: document.getElementById('input-bb-n'),
        rangeBbK: document.getElementById('range-bb-k'),
        inputBbK: document.getElementById('input-bb-k'),

        rangeMu0: document.getElementById('range-mu0'),
        inputMu0: document.getElementById('input-mu0'),
        rangeTau0: document.getElementById('range-tau0'),
        inputTau0: document.getElementById('input-tau0'),
        rangeXbar: document.getElementById('range-xbar'),
        inputXbar: document.getElementById('input-xbar'),
        rangeSigma: document.getElementById('range-sigma'),
        inputSigma: document.getElementById('input-sigma'),
        rangeNnN: document.getElementById('range-nn-n'),
        inputNnN: document.getElementById('input-nn-n'),

        rangePriorH1: document.getElementById('range-prior-h1'),
        inputPriorH1: document.getElementById('input-prior-h1'),
        rangeSens: document.getElementById('range-sens'),
        inputSens: document.getElementById('input-sens'),
        rangeFpr: document.getElementById('range-fpr'),
        inputFpr: document.getElementById('input-fpr'),
        rangePosTests: document.getElementById('range-pos-tests'),
        inputPosTests: document.getElementById('input-pos-tests'),
        rangeNegTests: document.getElementById('range-neg-tests'),
        inputNegTests: document.getElementById('input-neg-tests'),

        bayesFormulaBox: document.getElementById('bayes-formula-box'),
        bayesSummaryNotes: document.getElementById('bayes-summary-notes'),
        diagPriorWeight: document.getElementById('diag-prior-weight'),
        diagDataWeight: document.getElementById('diag-data-weight'),
        diagPostParams: document.getElementById('diag-post-params'),
        diagBayesFactor: document.getElementById('diag-bayes-factor'),

        m2Prior: document.getElementById('m2-prior'),
        m2PriorSub: document.getElementById('m2-prior-sub'),
        m2Lik: document.getElementById('m2-lik'),
        m2LikSub: document.getElementById('m2-lik-sub'),
        m2Post: document.getElementById('m2-post'),
        m2PostSub: document.getElementById('m2-post-sub'),
        m2Ci: document.getElementById('m2-ci'),
        m2CiSub: document.getElementById('m2-ci-sub'),

        badgeEx2Model: document.getElementById('badge-ex2-model'),
        ex2AnalysisCond: document.getElementById('ex2-analysis-cond'),
        ex2AnalysisUpdating: document.getElementById('ex2-analysis-updating'),
        ex2AnalysisApps: document.getElementById('ex2-analysis-apps')
    };

    let convSeed = 2026;
    let currentSqrtNView = 'decay';
    let lastSimResult = null;

    const plotlyConfig = { responsive: true, displayModeBar: false };

    const createPlotlyLayout = (xTitle, yTitle, showLegend = false) => ({
        autosize: true,
        font: { family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif', size: 11, color: '#333333' },
        margin: { l: 55, r: 22, t: 28, b: 45 },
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
        showlegend: showLegend
    });

    const syncSliderPair = (numEl, rangeEl, onChange) => {
        rangeEl.addEventListener('input', () => {
            numEl.value = rangeEl.value;
            if (onChange) onChange();
        });
        numEl.addEventListener('input', () => {
            rangeEl.value = numEl.value;
            if (onChange) onChange();
        });
    };

    const setPairValue = (numEl, rangeEl, val) => {
        numEl.value = val;
        rangeEl.value = val;
    };

    const initTabs = () => {
        elements.tabButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const targetId = btn.getAttribute('data-tab');
                elements.tabButtons.forEach((b) => b.classList.remove('active'));
                elements.tabPanes.forEach((p) => p.classList.remove('active'));
                btn.classList.add('active');
                const pane = document.getElementById(targetId);
                if (pane) pane.classList.add('active');

                if (window.Plotly) {
                    const chartIds = targetId === 'pane-ex1'
                        ? ['chart-conv-paths', 'chart-conv-prob-l2', 'chart-conv-dist', 'chart-conv-sqrtn']
                        : ['chart-bayes-triad', 'chart-bayes-sequential', 'chart-bayes-sensitivity', 'chart-bayes-n-effect'];
                    chartIds.forEach((id) => {
                        const el = document.getElementById(id);
                        if (el && el.data) {
                            try {
                                window.Plotly.Plots.resize(el);
                            } catch (e) {
                                // Ignore resize race
                            }
                        }
                    });
                }
            });
        });
    };

    /* ------------------------------------------------------------- */
    /* PART 1: MODES OF CONVERGENCE, LLN, CLT & SQRT(N)              */
    /* ------------------------------------------------------------- */
    const getEx1Params = () => {
        const scenarioKey = elements.selectScenario.value || 'iid_bernoulli';
        const maxN = Math.max(20, Math.min(1000, parseInt(elements.inputMaxN.value, 10) || 300));
        const numPaths = Math.max(50, Math.min(800, parseInt(elements.inputPaths.value, 10) || 300));
        const eps = Math.max(0.02, Math.min(0.50, parseFloat(elements.inputEps.value) || 0.10));
        const rho = Math.max(0, Math.min(0.80, parseFloat(elements.inputRho.value) || 0));
        return { scenarioKey, maxN, numPaths, eps, rho };
    };

    const formatHoldBadge = (holds) => (
        holds
            ? '<span class="status-holds">HOLDS</span>'
            : '<span class="status-fails">FAILS</span>'
    );

    const renderPathsChart = (res) => {
        if (!window.Plotly) return;
        const { gridN, samplePaths, scenario, eps } = res;
        const traces = [];

        samplePaths.forEach((path, idx) => {
            traces.push({
                name: idx === 0 ? 'Sample paths X_n(ω)' : undefined,
                showlegend: idx === 0,
                x: gridN,
                y: path,
                type: 'scatter',
                mode: 'lines',
                line: {
                    color: idx < 3 ? '#004488' : 'rgba(0, 68, 136, 0.25)',
                    width: idx < 3 ? 1.8 : 1.0
                },
                hoverinfo: 'skip'
            });
        });

        if (scenario.key !== 'sign_flip') {
            const target = scenario.target;
            traces.push({
                name: `Limit (${scenario.limitLabel})`,
                x: [gridN[0], gridN[gridN.length - 1]],
                y: [target, target],
                type: 'scatter',
                mode: 'lines',
                line: { color: '#900000', width: 2.2, dash: 'dash' }
            });
            traces.push({
                name: `+ε / -ε (${eps.toFixed(2)})`,
                x: [gridN[0], gridN[gridN.length - 1]],
                y: [target + eps, target + eps],
                type: 'scatter',
                mode: 'lines',
                line: { color: '#d35400', width: 1.4, dash: 'dot' }
            });
            traces.push({
                showlegend: false,
                x: [gridN[0], gridN[gridN.length - 1]],
                y: [target - eps, target - eps],
                type: 'scatter',
                mode: 'lines',
                line: { color: '#d35400', width: 1.4, dash: 'dot' }
            });
        }

        const layout = createPlotlyLayout('Index / Sample Size (n)', 'Value X_n(ω)', true);
        layout.legend = { orientation: 'h', x: 0.02, y: 1.15, font: { size: 10 } };
        window.Plotly.react('chart-conv-paths', traces, layout, plotlyConfig);
    };

    const renderProbAndL2Chart = (res) => {
        if (!window.Plotly) return;
        const { gridN, empProbExceed, theoProbExceed, empMse, theoMse, theoProbLabel } = res;

        const traces = [
            {
                name: 'Empirical P(|X_n - X| > ε)',
                x: gridN,
                y: empProbExceed,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#004488', width: 2.3 }
            },
            {
                name: theoProbLabel,
                x: gridN,
                y: theoProbExceed,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#004488', width: 1.6, dash: 'dot' }
            },
            {
                name: 'Empirical MSE (L²)',
                x: gridN,
                y: empMse,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#900000', width: 2.3 }
            },
            {
                name: 'Theoretical E[(X_n - X)²]',
                x: gridN,
                y: theoMse,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#d35400', width: 1.8, dash: 'dash' }
            }
        ];

        const layout = createPlotlyLayout('Index / Sample Size (n)', 'Probability / Mean-Square Error', true);
        layout.legend = { orientation: 'h', x: 0.02, y: 1.16, font: { size: 10 } };
        window.Plotly.react('chart-conv-prob-l2', traces, layout, plotlyConfig);
    };

    const renderDistChart = (res) => {
        if (!window.Plotly) return;
        const { distDiagnostics, scenario, maxN } = res;

        const empTrace = {
            name: `Empirical CDF F_n at n=${maxN}`,
            x: distDiagnostics.xGrid,
            y: distDiagnostics.empCdf,
            type: 'scatter',
            mode: 'lines',
            line: { color: '#004488', width: 2.5, shape: 'hv' }
        };

        const theoLabel = distDiagnostics.mode === 'point_mass'
            ? 'Limiting Step CDF 1_{[0,∞)}'
            : 'Standard Normal Φ(z)';

        const theoTrace = {
            name: theoLabel,
            x: distDiagnostics.xGrid,
            y: distDiagnostics.theoCdf,
            type: 'scatter',
            mode: 'lines',
            line: {
                color: '#900000',
                width: 2.2,
                dash: 'dash',
                shape: distDiagnostics.mode === 'point_mass' ? 'hv' : 'linear'
            }
        };

        const traces = [empTrace, theoTrace];

        if (scenario.key === 'correlated' && res.rho > 0) {
            const scaleFactor = Math.sqrt(1 - res.rho + maxN * res.rho);
            const scaledNormal = distDiagnostics.xGrid.map((z) => ConvergenceEngine.normalCdf(z / scaleFactor));
            traces.push({
                name: `Inflated N(0, 1+(n-1)ρ)`,
                x: distDiagnostics.xGrid,
                y: scaledNormal,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#27ae60', width: 1.8, dash: 'dot' }
            });
        }

        const layout = createPlotlyLayout(distDiagnostics.xTitle, 'Cumulative Probability', true);
        layout.yaxis.range = [-0.03, 1.04];
        layout.legend = { orientation: 'h', x: 0.02, y: 1.15, font: { size: 10 } };
        window.Plotly.react('chart-conv-dist', traces, layout, plotlyConfig);
    };

    const renderSqrtNChart = (res) => {
        if (!window.Plotly) return;
        const { sqrtNData, scenario, gridN, rho } = res;

        if (currentSqrtNView === 'decay') {
            const traces = [
                {
                    name: 'i.i.d. SD = σ / √n (slope -1/2)',
                    x: sqrtNData.nCurve,
                    y: sqrtNData.sdIidTheo,
                    type: 'scatter',
                    mode: 'lines+markers',
                    line: { color: '#004488', width: 2.4 }
                },
                {
                    name: `Correlated SD (ρ=${rho.toFixed(2)})`,
                    x: sqrtNData.nCurve,
                    y: sqrtNData.sdCorrTheo,
                    type: 'scatter',
                    mode: 'lines+markers',
                    line: { color: '#900000', width: 2.3, dash: 'dash' }
                }
            ];

            if (scenario.isSampleMean) {
                traces.push({
                    name: 'Simulated Empirical SD',
                    x: gridN,
                    y: res.empSd,
                    type: 'scatter',
                    mode: 'lines',
                    line: { color: '#27ae60', width: 2.0 }
                });
            }

            const layout = createPlotlyLayout('Sample Size (n) [Log Scale]', 'Standard Deviation [Log Scale]', true);
            layout.xaxis.type = 'log';
            layout.yaxis.type = 'log';
            layout.legend = { orientation: 'h', x: 0.02, y: 1.15, font: { size: 10 } };
            window.Plotly.react('chart-conv-sqrtn', traces, layout, plotlyConfig);
        } else {
            const traces = [
                {
                    name: 'α = 0: X̄_n − μ (collapses → 0, LLN)',
                    x: gridN,
                    y: sqrtNData.scaleSdA0,
                    type: 'scatter',
                    mode: 'lines',
                    line: { color: '#27ae60', width: 2.2 }
                },
                {
                    name: 'α = 0.5: √n(X̄_n − μ) (stabilizes at σ, CLT)',
                    x: gridN,
                    y: sqrtNData.scaleSdA05,
                    type: 'scatter',
                    mode: 'lines',
                    line: { color: '#004488', width: 2.5 }
                },
                {
                    name: 'α = 0.85: n^{0.85}(X̄_n − μ) (diverges → ∞)',
                    x: gridN,
                    y: sqrtNData.scaleSdA085,
                    type: 'scatter',
                    mode: 'lines',
                    line: { color: '#900000', width: 2.2, dash: 'dash' }
                }
            ];

            const layout = createPlotlyLayout('Sample Size (n)', 'Empirical RMS of n^α (X_n - X)', true);
            layout.legend = { orientation: 'h', x: 0.02, y: 1.15, font: { size: 10 } };
            window.Plotly.react('chart-conv-sqrtn', traces, layout, plotlyConfig);
        }
    };

    const updateEx1Conclusions = (res) => {
        const sc = res.scenario;
        elements.convNotes.textContent = sc.notes;
        elements.convFormula.textContent = sc.formula;

        elements.statusAs.innerHTML = formatHoldBadge(sc.holds.as);
        elements.statusL2.innerHTML = formatHoldBadge(sc.holds.l2);
        elements.statusProb.innerHTML = formatHoldBadge(sc.holds.prob);
        elements.statusDist.innerHTML = formatHoldBadge(sc.holds.dist);

        const nEff = res.sqrtNData.nEffAtMaxN;
        elements.diagNeff.textContent = res.rho > 0
            ? `${nEff.toFixed(2)} / ${res.maxN}`
            : `${res.maxN} (i.i.d.)`;

        elements.m1Prob.textContent = res.finalProbExceed.toFixed(4);
        elements.m1ProbSub.textContent = `Theo: ${res.theoProbExceed[res.theoProbExceed.length - 1].toFixed(4)} (ε=${res.eps.toFixed(2)})`;

        elements.m1Mse.textContent = res.finalEmpMse.toFixed(4);
        elements.m1MseSub.textContent = `Theo E[(X_n - X)²] = ${res.finalTheoMse.toFixed(4)}`;

        elements.m1TailSup.textContent = res.tailSupMean.toFixed(4);
        elements.m1TailSupSub.textContent = `${(res.tailSupExceedFrac * 100).toFixed(1)}% paths exceed ε in tail`;

        elements.m1Dist.textContent = res.distDiagnostics.ksDist.toFixed(4);
        elements.m1DistSub.textContent = sc.distLabel;

        elements.badgeEx1Scenario.textContent = sc.name;

        elements.ex1AnalysisModes.innerHTML = `
            In the active simulation (<span class="highlight-val">${sc.name}</span>, <b>n = ${res.maxN}</b>,
            <b>M = ${res.numPaths}</b> paths, <b>&epsilon; = ${res.eps.toFixed(2)}</b>):
            empirical exceedance probability is <span class="highlight-val">P(|X<sub>n</sub> &minus; X| &gt; &epsilon;) &approx; ${res.finalProbExceed.toFixed(4)}</span>,
            empirical mean-square error is <span class="highlight-val">MSE &approx; ${res.finalEmpMse.toFixed(4)}</span> (theoretical: ${res.finalTheoMse.toFixed(4)}),
            and average pathwise tail supremum over k &ge; ${res.tailStart} is <span class="highlight-val">${res.tailSupMean.toFixed(4)}</span>.
            Notice how the hierarchy strictly separates the modes: <b>L&sup2;</b> and <b>a.s.</b> each imply convergence in probability <b>P</b>,
            which implies convergence in distribution <b>d</b>, but <b>neither L&sup2; nor a.s. implies the other</b> (compare the Typewriter vs. Rare Giant Spike counterexamples).
        `;

        elements.ex1AnalysisTheorems.innerHTML = `
            <b>Law of Large Numbers (LLN):</b> The <b>Weak LLN</b> (Khinchin) proves X&#772;<sub>n</sub> &rarr;<sup>P</sup> &mu; whenever E[|X<sub>1</sub>|] &lt; &infin;
            (or via Chebyshev when Var(X<sub>1</sub>) &lt; &infin;, yielding L&sup2; &rArr; P), ensuring estimator consistency.
            The <b>Strong LLN</b> (Kolmogorov) strengthens this to X&#772;<sub>n</sub> &rarr;<sup>a.s.</sup> &mu;, meaning almost every individual trajectory stabilizes at &mu; forever.
            <b>Central Limit Theorem (CLT):</b> Once X&#772;<sub>n</sub> collapses to &mu;, magnifying deviations by &radic;n yields
            <b>&radic;n(X&#772;<sub>n</sub> &minus; &mu;)/&sigma; &rarr;<sup>d</sup> N(0, 1)</b>&mdash;convergence in distribution (not in probability!),
            enabling asymptotic confidence intervals, hypothesis tests, <b>Slutsky's Theorem</b>, and the <b>Delta Method</b>.
        `;

        elements.ex1AnalysisSqrtN.innerHTML = `
            When X<sub>1</sub>, &hellip;, X<sub>n</sub> are uncorrelated (or independent) with variance &sigma;&sup2;,
            the cross-covariance terms in <b>Bienaym&eacute;'s variance formula</b>
            Var(&Sigma; X<sub>i</sub>) = &Sigma; Var(X<sub>i</sub>) + 2&Sigma;<sub>i&lt;j</sub> Cov(X<sub>i</sub>, X<sub>j</sub>) vanish,
            giving <b>Var(&Sigma; X<sub>i</sub>) = n&sigma;&sup2;</b>. Dividing by n for the sample mean produces
            Var(X&#772;<sub>n</sub>) = &sigma;&sup2;/n, hence <b>SD(X&#772;<sub>n</sub>) = &sigma;/&radic;n</b>.
            To prevent the distribution from collapsing to a point mass (&alpha; = 0) or exploding (&alpha; &gt; 1/2),
            one must rescale by exactly <b>n<sup>1/2</sup> = &radic;n</b>.
            When independence fails with pairwise correlation <span class="highlight-val">&rho; = ${res.rho.toFixed(2)}</span>,
            covariance adds n(n&minus;1)&rho;&sigma;&sup2;, leaving Var(Y&#772;<sub>n</sub>) = &sigma;&sup2;[(1&minus;&rho;)/n + &rho;] &rarr; &rho;&sigma;&sup2; &gt; 0
            and reducing the effective sample size from ${res.maxN} down to <span class="highlight-val">n<sub>eff</sub> = ${nEff.toFixed(2)}</span>.
        `;
    };

    const runExercise1 = () => {
        const params = getEx1Params();
        elements.rowRho.style.display = params.scenarioKey === 'correlated' ? 'block' : 'none';
        const res = ConvergenceEngine.simulate({ ...params, seed: convSeed });
        lastSimResult = res;

        renderPathsChart(res);
        renderProbAndL2Chart(res);
        renderDistChart(res);
        renderSqrtNChart(res);
        updateEx1Conclusions(res);
    };

    /* ------------------------------------------------------------- */
    /* PART 2: CONDITIONAL PROBABILITY & BAYESIAN INFERENCE          */
    /* ------------------------------------------------------------- */
    const toggleBayesParamGroups = () => {
        const model = elements.selectBayesModel.value;
        elements.paramsBeta.style.display = model === 'beta_binomial' ? 'block' : 'none';
        elements.paramsNormal.style.display = model === 'normal_normal' ? 'block' : 'none';
        elements.paramsDiscrete.style.display = model === 'discrete_bayes' ? 'block' : 'none';
    };

    const clampBetaSuccesses = () => {
        const nVal = Math.max(1, parseInt(elements.inputBbN.value, 10) || 20);
        elements.rangeBbK.max = nVal;
        elements.inputBbK.max = nVal;
        let kVal = parseInt(elements.inputBbK.value, 10);
        if (!Number.isFinite(kVal)) kVal = 0;
        if (kVal > nVal) {
            setPairValue(elements.inputBbK, elements.rangeBbK, nVal);
        }
    };

    const renderBayesTriadChart = (res) => {
        if (!window.Plotly) return;
        if (res.modelKey === 'discrete_bayes') {
            const categories = ['H₁ (Present)', 'H₀ (Absent)'];
            const traces = [
                {
                    name: 'Prior P(H)',
                    x: categories,
                    y: [res.triad.priorH1, res.triad.priorH0],
                    type: 'bar',
                    marker: { color: 'rgba(0, 68, 136, 0.72)' }
                },
                {
                    name: 'Likelihood P(+ | H)',
                    x: categories,
                    y: [res.triad.likH1, res.triad.likH0],
                    type: 'bar',
                    marker: { color: 'rgba(211, 84, 0, 0.72)' }
                },
                {
                    name: 'Posterior P(H | Data)',
                    x: categories,
                    y: [res.triad.postFinalH1, res.triad.postFinalH0],
                    type: 'bar',
                    marker: { color: 'rgba(144, 0, 0, 0.80)' }
                }
            ];
            const layout = createPlotlyLayout('Hypothesis', 'Probability / Likelihood', true);
            layout.barmode = 'group';
            layout.yaxis.range = [0, 1.05];
            layout.legend = { orientation: 'h', x: 0.02, y: 1.15, font: { size: 10 } };
            window.Plotly.react('chart-bayes-triad', traces, layout, plotlyConfig);
            return;
        }

        const traces = [
            {
                name: 'Prior p(θ)',
                x: res.triad.x,
                y: res.triad.prior,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#004488', width: 2.2, dash: 'dash' }
            },
            {
                name: res.modelKey === 'beta_binomial' ? 'Normalized Likelihood' : 'Likelihood L(μ)',
                x: res.triad.x,
                y: res.triad.likelihood,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#d35400', width: 2.0, dash: 'dot' }
            },
            {
                name: 'Posterior p(θ | D)',
                x: res.triad.x,
                y: res.triad.posterior,
                type: 'scatter',
                mode: 'lines',
                fill: 'tozeroy',
                fillcolor: 'rgba(144, 0, 0, 0.16)',
                line: { color: '#900000', width: 2.6 }
            }
        ];

        const layout = createPlotlyLayout(res.triad.xTitle, 'Probability Density', true);
        layout.legend = { orientation: 'h', x: 0.02, y: 1.15, font: { size: 10 } };
        window.Plotly.react('chart-bayes-triad', traces, layout, plotlyConfig);
    };

    const renderBayesSequentialChart = (res) => {
        if (!window.Plotly) return;
        const seq = res.sequential;
        const traces = [];

        if (res.modelKey === 'discrete_bayes') {
            traces.push({
                name: 'Posterior P(H₁ | D_{1:t})',
                x: seq.labels,
                y: seq.mean,
                type: 'scatter',
                mode: 'lines+markers',
                line: { color: '#900000', width: 2.5 },
                marker: { size: 7 }
            });
            const layout = createPlotlyLayout(seq.xTitle, seq.yTitle, true);
            layout.yaxis.range = [0, 1.04];
            layout.legend = { orientation: 'h', x: 0.02, y: 1.15, font: { size: 10 } };
            window.Plotly.react('chart-bayes-sequential', traces, layout, plotlyConfig);
            return;
        }

        traces.push({
            name: '95% Credible Band',
            x: seq.steps.concat(seq.steps.slice().reverse()),
            y: seq.ciHigh.concat(seq.ciLow.slice().reverse()),
            type: 'scatter',
            mode: 'lines',
            fill: 'toself',
            fillcolor: 'rgba(0, 68, 136, 0.14)',
            line: { color: 'transparent' }
        });

        traces.push({
            name: 'Posterior Mean',
            x: seq.steps,
            y: seq.mean,
            type: 'scatter',
            mode: 'lines',
            line: { color: '#004488', width: 2.4 }
        });

        traces.push({
            name: 'Pure Data MLE',
            x: [seq.steps[0], seq.steps[seq.steps.length - 1]],
            y: [seq.reference, seq.reference],
            type: 'scatter',
            mode: 'lines',
            line: { color: '#d35400', width: 1.8, dash: 'dash' }
        });

        const layout = createPlotlyLayout(seq.xTitle, seq.yTitle, true);
        layout.legend = { orientation: 'h', x: 0.02, y: 1.15, font: { size: 10 } };
        window.Plotly.react('chart-bayes-sequential', traces, layout, plotlyConfig);
    };

    const renderBayesSensitivityChart = (res) => {
        if (!window.Plotly) return;
        const sens = res.sensitivity;
        const traces = sens.curves.map((c, idx) => ({
            name: c.name,
            x: sens.x,
            y: c.y,
            type: 'scatter',
            mode: 'lines',
            line: { color: c.color, width: idx === 0 || sens.mode === 'base_rate' && idx === 1 ? 2.5 : 1.7 }
        }));

        const layout = createPlotlyLayout(sens.xTitle, sens.yTitle, true);
        layout.legend = { orientation: 'h', x: 0.02, y: 1.18, font: { size: 9.5 } };
        window.Plotly.react('chart-bayes-sensitivity', traces, layout, plotlyConfig);
    };

    const renderBayesNEffectChart = (res) => {
        if (!window.Plotly) return;
        const nEff = res.nEffect;
        const traces = nEff.curves.map((c, idx) => ({
            name: c.name,
            x: nEff.x,
            y: c.y,
            type: 'scatter',
            mode: 'lines+markers',
            line: { color: c.color, width: idx === 0 ? 2.4 : 1.7 }
        }));

        if (res.modelKey !== 'discrete_bayes') {
            traces.push({
                name: 'Observed MLE Asymptote',
                x: [nEff.x[0], nEff.x[nEff.x.length - 1]],
                y: [nEff.reference, nEff.reference],
                type: 'scatter',
                mode: 'lines',
                line: { color: '#333333', width: 1.5, dash: 'dot' }
            });
        }

        const layout = createPlotlyLayout(nEff.xTitle, nEff.yTitle, true);
        if (res.modelKey !== 'discrete_bayes') {
            layout.xaxis.type = 'log';
        }
        layout.legend = { orientation: 'h', x: 0.02, y: 1.18, font: { size: 9.5 } };
        window.Plotly.react('chart-bayes-n-effect', traces, layout, plotlyConfig);
    };

    const updateEx2Summaries = (res) => {
        if (res.modelKey === 'beta_binomial') {
            elements.bayesFormulaBox.textContent = `Beta(${res.a0.toFixed(1)}, ${res.b0.toFixed(1)}) × Binom(${res.k}/${res.n}) → Beta(${res.aPost.toFixed(1)}, ${res.bPost.toFixed(1)})`;
            elements.bayesSummaryNotes.textContent = 'Conjugate Beta-Binomial updating adds observed successes k to α₀ and failures (n − k) to β₀ as exact pseudo-counts.';
            elements.diagPriorWeight.textContent = `${(res.wPrior * 100).toFixed(1)}%`;
            elements.diagDataWeight.textContent = `${(res.wData * 100).toFixed(1)}%`;
            elements.diagPostParams.textContent = `α_n=${res.aPost.toFixed(1)}, β_n=${res.bPost.toFixed(1)}`;
            elements.diagBayesFactor.textContent = `ESS = ${(res.a0 + res.b0 + res.n).toFixed(1)}`;

            elements.m2Prior.textContent = res.prior.mean.toFixed(4);
            elements.m2PriorSub.textContent = `SD = ${res.prior.sd.toFixed(4)} | α₀+β₀ = ${(res.a0 + res.b0).toFixed(1)}`;
            elements.m2Lik.textContent = res.mle.toFixed(4);
            elements.m2LikSub.textContent = `MLE k/n = ${res.k}/${res.n}`;
            elements.m2Post.textContent = res.post.mean.toFixed(4);
            elements.m2PostSub.textContent = `SD = ${res.post.sd.toFixed(4)}${res.post.mode !== null ? ` | MAP = ${res.post.mode.toFixed(4)}` : ''}`;
            elements.m2Ci.textContent = `[${res.ciLow.toFixed(3)}, ${res.ciHigh.toFixed(3)}]`;
            elements.m2CiSub.textContent = `Width = ${(res.ciHigh - res.ciLow).toFixed(4)}`;

            elements.badgeEx2Model.textContent = `Beta-Binomial (${res.k}/${res.n})`;
            elements.ex2AnalysisUpdating.innerHTML = `
                Here the prior <span class="highlight-val">Beta(${res.a0.toFixed(1)}, ${res.b0.toFixed(1)})</span> encodes
                <i>&alpha;<sub>0</sub> + &beta;<sub>0</sub> = ${(res.a0 + res.b0).toFixed(1)}</i> pseudo-observations with prior mean
                <span class="highlight-val">${res.prior.mean.toFixed(4)}</span>. After observing <b>${res.k}</b> successes in <b>${res.n}</b> trials
                (MLE <span class="highlight-val">${res.mle.toFixed(4)}</span>), Bayes' Theorem yields the exact conjugate posterior
                <span class="highlight-val">Beta(${res.aPost.toFixed(1)}, ${res.bPost.toFixed(1)})</span>.
                The posterior mean <span class="highlight-val">${res.post.mean.toFixed(4)}</span> is literally the convex combination
                <b>w<sub>0</sub>&middot;E[&theta;] + w<sub>D</sub>&middot;&theta;&#770;<sub>MLE</sub></b> with prior weight
                <b>${(res.wPrior * 100).toFixed(1)}%</b> and data weight <b>${(res.wData * 100).toFixed(1)}%</b>,
                giving an exact 95% credible interval of <b>[${res.ciLow.toFixed(3)}, ${res.ciHigh.toFixed(3)}]</b>.
            `;
        } else if (res.modelKey === 'normal_normal') {
            elements.bayesFormulaBox.textContent = `N(${res.mu0.toFixed(1)}, ${res.tau0.toFixed(2)}²) × N(${res.xbar.toFixed(1)}, ${res.seData.toFixed(2)}²) → N(${res.muPost.toFixed(3)}, ${res.sdPost.toFixed(3)}²)`;
            elements.bayesSummaryNotes.textContent = 'Precision-weighted averaging: posterior precision τ_n⁻² equals prior precision τ₀⁻² plus data precision n/σ².';
            elements.diagPriorWeight.textContent = `${(res.wPrior * 100).toFixed(1)}%`;
            elements.diagDataWeight.textContent = `${(res.wData * 100).toFixed(1)}%`;
            elements.diagPostParams.textContent = `μ_n=${res.muPost.toFixed(3)}, τ_n=${res.sdPost.toFixed(3)}`;
            elements.diagBayesFactor.textContent = `SE = σ/√n = ${res.seData.toFixed(3)}`;

            elements.m2Prior.textContent = res.mu0.toFixed(3);
            elements.m2PriorSub.textContent = `Prior SD τ₀ = ${res.tau0.toFixed(2)}`;
            elements.m2Lik.textContent = res.xbar.toFixed(3);
            elements.m2LikSub.textContent = `SE = ${res.seData.toFixed(3)} (n=${res.n})`;
            elements.m2Post.textContent = res.muPost.toFixed(3);
            elements.m2PostSub.textContent = `Posterior SD τ_n = ${res.sdPost.toFixed(3)}`;
            elements.m2Ci.textContent = `[${res.ciLow.toFixed(2)}, ${res.ciHigh.toFixed(2)}]`;
            elements.m2CiSub.textContent = `Width = ${(res.ciHigh - res.ciLow).toFixed(3)}`;

            elements.badgeEx2Model.textContent = `Normal-Normal (n=${res.n})`;
            elements.ex2AnalysisUpdating.innerHTML = `
                Under a Gaussian prior <span class="highlight-val">N(${res.mu0.toFixed(2)}, ${res.tau0.toFixed(2)}&sup2;)</span>
                and sample mean <span class="highlight-val">x&#772; = ${res.xbar.toFixed(2)}</span> (with SE = &sigma;/&radic;n = ${res.seData.toFixed(3)}),
                Bayes' Theorem combines prior and data by adding their <b>precisions</b> (inverse variances):
                &tau;<sub>n</sub><sup>&minus;2</sup> = &tau;<sub>0</sub><sup>&minus;2</sup> + n/&sigma;&sup2;.
                The posterior mean <span class="highlight-val">${res.muPost.toFixed(4)}</span> shrinks the MLE toward &mu;<sub>0</sub> with prior weight
                <b>${(res.wPrior * 100).toFixed(1)}%</b> and data weight <b>${(res.wData * 100).toFixed(1)}%</b>,
                while posterior uncertainty contracts to &tau;<sub>n</sub> = <span class="highlight-val">${res.sdPost.toFixed(4)}</span>.
            `;
        } else {
            elements.bayesFormulaBox.textContent = `P(H₁|+) = [Sens·P(H₁)] / [Sens·P(H₁) + FPR·P(H₀)]`;
            elements.bayesSummaryNotes.textContent = 'Discrete hypothesis updating: posterior odds equal prior odds multiplied by the product of likelihood ratios (Bayes factor).';
            elements.diagPriorWeight.textContent = `Odds ${(res.priorH1 / (1 - res.priorH1)).toFixed(4)}`;
            elements.diagDataWeight.textContent = `LR+ = ${res.lrPos.toFixed(2)}`;
            elements.diagPostParams.textContent = `1-test: ${(res.postSinglePos * 100).toFixed(2)}%`;
            elements.diagBayesFactor.textContent = `BF = ${res.totalBayesFactor.toFixed(2)}`;

            elements.m2Prior.textContent = `${(res.priorH1 * 100).toFixed(2)}%`;
            elements.m2PriorSub.textContent = `Base rate P(H₁)`;
            elements.m2Lik.textContent = `${res.lrPos.toFixed(2)}×`;
            elements.m2LikSub.textContent = `LR+ = Sens/FPR | LR− = ${res.lrNeg.toFixed(3)}`;
            elements.m2Post.textContent = `${(res.finalPost * 100).toFixed(2)}%`;
            elements.m2PostSub.textContent = `After ${res.posTests}+, ${res.negTests}− tests`;
            elements.m2Ci.textContent = `${res.postOdds.toFixed(3)} : 1`;
            elements.m2CiSub.textContent = `Posterior Odds P(H₁|D)/P(H₀|D)`;

            elements.badgeEx2Model.textContent = `Discrete Bayes (${res.posTests}+ / ${res.negTests}−)`;
            elements.ex2AnalysisUpdating.innerHTML = `
                Starting from prior prevalence <span class="highlight-val">P(H<sub>1</sub>) = ${(res.priorH1 * 100).toFixed(2)}%</span>
                with test sensitivity <b>${(res.sensitivity * 100).toFixed(1)}%</b> and false positive rate <b>${(res.fpr * 100).toFixed(2)}%</b>,
                a single positive test yields marginal evidence P(+) = ${res.pPosEvidence.toFixed(4)} and updates belief to
                <span class="highlight-val">P(H<sub>1</sub> | +) = ${(res.postSinglePos * 100).toFixed(2)}%</span>
                (demonstrating the <b>base-rate fallacy</b> when P(H<sub>1</sub>) is small).
                Updating sequentially across <b>${res.posTests} positive</b> and <b>${res.negTests} negative</b> independent tests multiplies prior odds by
                Bayes factor <span class="highlight-val">${res.totalBayesFactor.toFixed(2)}</span>, reaching final posterior
                <span class="highlight-val">${(res.finalPost * 100).toFixed(2)}%</span>.
            `;
        }

        elements.ex2AnalysisCond.innerHTML = `
            In Kolmogorov's probability theory, <b>conditional probability</b> <i>P(A | B) = P(A &cap; B) / P(B)</i> restricts the sample space
            to the observed event <i>B</i> and renormalizes measure so probabilities sum to 1.
            In <b>statistical inference</b>, the forward generative model specifies <i>p(D | &theta;)</i> (how likely data <i>D</i> is given parameter &theta;),
            whereas the scientist observes <i>D</i> and wants the inverse probability <i>p(&theta; | D)</i>.
            Combining the definition of conditional probability with the Law of Total Probability <i>p(D) = &int; p(D | &theta;) p(&theta;) d&theta;</i>
            produces <b>Bayes' Theorem</b>: <i>p(&theta; | D) = p(D | &theta;) p(&theta;) / p(D)</i>, turning conditional probability into a normative engine for learning from data.
        `;

        elements.ex2AnalysisApps.innerHTML = `
            <b>Applications:</b> clinical screening and intrusion detection (combining rare base rates with detector FPR),
            Bayesian A/B conversion testing (Beta-Binomial), hierarchical shrinkage in small-sample estimation (Normal-Normal), and spam filtering.
            <b>Advantages:</b> coherent sequential updating (order-invariant for exchangeable data), exact small-sample uncertainty via credible intervals,
            and natural regularization that prevents overfitting when <i>n</i> is small.
            <b>Limitations:</b> sensitivity to subjective or dogmatic priors when <i>n</i> is small (avoid zero-support priors via Cromwell's Rule),
            vulnerability to likelihood misspecification, and intractable normalizing integrals <i>p(D)</i> in high-dimensional non-conjugate models (requiring MCMC or Variational Inference).
        `;
    };

    const runExercise2 = () => {
        const model = elements.selectBayesModel.value;
        let res;
        if (model === 'beta_binomial') {
            clampBetaSuccesses();
            res = BayesianEngine.computeBetaBinomial({
                alpha0: parseFloat(elements.inputAlpha0.value),
                beta0: parseFloat(elements.inputBeta0.value),
                n: parseInt(elements.inputBbN.value, 10),
                k: parseInt(elements.inputBbK.value, 10)
            });
        } else if (model === 'normal_normal') {
            res = BayesianEngine.computeNormalNormal({
                mu0: parseFloat(elements.inputMu0.value),
                tau0: parseFloat(elements.inputTau0.value),
                xbar: parseFloat(elements.inputXbar.value),
                sigma: parseFloat(elements.inputSigma.value),
                n: parseInt(elements.inputNnN.value, 10)
            });
        } else {
            res = BayesianEngine.computeDiscreteBayes({
                priorH1: parseFloat(elements.inputPriorH1.value),
                sensitivity: parseFloat(elements.inputSens.value),
                fpr: parseFloat(elements.inputFpr.value),
                posTests: parseInt(elements.inputPosTests.value, 10),
                negTests: parseInt(elements.inputNegTests.value, 10)
            });
        }

        renderBayesTriadChart(res);
        renderBayesSequentialChart(res);
        renderBayesSensitivityChart(res);
        renderBayesNEffectChart(res);
        updateEx2Summaries(res);
    };

    const applyBayesPreset = (presetKey) => {
        if (presetKey === 'uniform_small') {
            elements.selectBayesModel.value = 'beta_binomial';
            setPairValue(elements.inputAlpha0, elements.rangeAlpha0, 1);
            setPairValue(elements.inputBeta0, elements.rangeBeta0, 1);
            setPairValue(elements.inputBbN, elements.rangeBbN, 10);
            setPairValue(elements.inputBbK, elements.rangeBbK, 7);
        } else if (presetKey === 'prior_conflict') {
            elements.selectBayesModel.value = 'beta_binomial';
            setPairValue(elements.inputAlpha0, elements.rangeAlpha0, 2);
            setPairValue(elements.inputBeta0, elements.rangeBeta0, 18);
            setPairValue(elements.inputBbN, elements.rangeBbN, 15);
            setPairValue(elements.inputBbK, elements.rangeBbK, 12);
        } else if (presetKey === 'large_n') {
            elements.selectBayesModel.value = 'beta_binomial';
            setPairValue(elements.inputAlpha0, elements.rangeAlpha0, 2);
            setPairValue(elements.inputBeta0, elements.rangeBeta0, 18);
            setPairValue(elements.inputBbN, elements.rangeBbN, 200);
            setPairValue(elements.inputBbK, elements.rangeBbK, 140);
        } else if (presetKey === 'normal_shrink') {
            elements.selectBayesModel.value = 'normal_normal';
            setPairValue(elements.inputMu0, elements.rangeMu0, 0);
            setPairValue(elements.inputTau0, elements.rangeTau0, 1.0);
            setPairValue(elements.inputXbar, elements.rangeXbar, 3.0);
            setPairValue(elements.inputSigma, elements.rangeSigma, 2.5);
            setPairValue(elements.inputNnN, elements.rangeNnN, 10);
        } else if (presetKey === 'base_rate') {
            elements.selectBayesModel.value = 'discrete_bayes';
            setPairValue(elements.inputPriorH1, elements.rangePriorH1, 0.01);
            setPairValue(elements.inputSens, elements.rangeSens, 0.95);
            setPairValue(elements.inputFpr, elements.rangeFpr, 0.05);
            setPairValue(elements.inputPosTests, elements.rangePosTests, 2);
            setPairValue(elements.inputNegTests, elements.rangeNegTests, 0);
        }
        toggleBayesParamGroups();
        runExercise2();
    };

    /* ------------------------------------------------------------- */
    /* MODAL & INITIALIZATION                                        */
    /* ------------------------------------------------------------- */
    const initModal = () => {
        elements.btnHelp.addEventListener('click', () => elements.helpModal.classList.add('open'));
        elements.btnCloseModal.addEventListener('click', () => elements.helpModal.classList.remove('open'));
        elements.helpModal.addEventListener('click', (e) => {
            if (e.target === elements.helpModal) elements.helpModal.classList.remove('open');
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && elements.helpModal.classList.contains('open')) {
                elements.helpModal.classList.remove('open');
            }
        });
    };

    const init = () => {
        initTabs();
        initModal();

        // Part 1 bindings
        syncSliderPair(elements.inputMaxN, elements.rangeMaxN);
        syncSliderPair(elements.inputPaths, elements.rangePaths);
        syncSliderPair(elements.inputEps, elements.rangeEps);
        syncSliderPair(elements.inputRho, elements.rangeRho, runExercise1);

        elements.selectScenario.addEventListener('change', runExercise1);
        elements.btnRunEx1.addEventListener('click', () => {
            convSeed += 1;
            runExercise1();
        });
        elements.convPresetButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                elements.selectScenario.value = btn.getAttribute('data-conv-preset');
                runExercise1();
            });
        });

        elements.sqrtNPills.forEach((pill) => {
            pill.addEventListener('click', () => {
                elements.sqrtNPills.forEach((p) => p.classList.remove('active'));
                pill.classList.add('active');
                currentSqrtNView = pill.getAttribute('data-sqrtn-view');
                if (lastSimResult) {
                    renderSqrtNChart(lastSimResult);
                }
            });
        });

        // Part 2 bindings
        syncSliderPair(elements.inputAlpha0, elements.rangeAlpha0, runExercise2);
        syncSliderPair(elements.inputBeta0, elements.rangeBeta0, runExercise2);
        syncSliderPair(elements.inputBbN, elements.rangeBbN, runExercise2);
        syncSliderPair(elements.inputBbK, elements.rangeBbK, runExercise2);

        syncSliderPair(elements.inputMu0, elements.rangeMu0, runExercise2);
        syncSliderPair(elements.inputTau0, elements.rangeTau0, runExercise2);
        syncSliderPair(elements.inputXbar, elements.rangeXbar, runExercise2);
        syncSliderPair(elements.inputSigma, elements.rangeSigma, runExercise2);
        syncSliderPair(elements.inputNnN, elements.rangeNnN, runExercise2);

        syncSliderPair(elements.inputPriorH1, elements.rangePriorH1, runExercise2);
        syncSliderPair(elements.inputSens, elements.rangeSens, runExercise2);
        syncSliderPair(elements.inputFpr, elements.rangeFpr, runExercise2);
        syncSliderPair(elements.inputPosTests, elements.rangePosTests, runExercise2);
        syncSliderPair(elements.inputNegTests, elements.rangeNegTests, runExercise2);

        elements.selectBayesModel.addEventListener('change', () => {
            toggleBayesParamGroups();
            runExercise2();
        });
        elements.btnRunEx2.addEventListener('click', runExercise2);
        elements.bayesPresetButtons.forEach((btn) => {
            btn.addEventListener('click', () => applyBayesPreset(btn.getAttribute('data-bayes-preset')));
        });

        // Initial renders
        toggleBayesParamGroups();
        runExercise1();
        runExercise2();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
