(() => {
    const Engine = window.BayesEngine;

    const elements = {
        tabButtons: document.querySelectorAll('.tab-btn'),
        tabPanes: document.querySelectorAll('.tab-pane'),
        btnHelp: document.getElementById('btn-help'),
        helpModal: document.getElementById('help-modal'),
        btnCloseModal: document.getElementById('btn-close-modal'),

        // Tab 1: Discrete Bayes
        selectScenario: document.getElementById('select-scenario'),
        rangePrior: document.getElementById('range-prior'),
        inputPrior: document.getElementById('input-prior'),
        rangeTpr: document.getElementById('range-tpr'),
        inputTpr: document.getElementById('input-tpr'),
        rangeFpr: document.getElementById('range-fpr'),
        inputFpr: document.getElementById('input-fpr'),
        rangeSeqTests: document.getElementById('range-seq-tests'),
        inputSeqTests: document.getElementById('input-seq-tests'),
        btnRunDiscrete: document.getElementById('btn-run-discrete'),
        scenarioPresetBtns: document.querySelectorAll('[data-scenario-preset]'),
        discDesc: document.getElementById('disc-desc'),
        discBf: document.getElementById('disc-bf'),
        discNpv: document.getElementById('disc-npv'),
        discNegPost: document.getElementById('disc-neg-post'),
        m1Prior: document.getElementById('m1-prior'),
        m1Evidence: document.getElementById('m1-evidence'),
        m1Post1: document.getElementById('m1-post1'),
        m1Post1Sub: document.getElementById('m1-post1-sub'),
        m1PostK: document.getElementById('m1-postk'),
        m1PostKSub: document.getElementById('m1-postk-sub'),
        badgeDiscrete: document.getElementById('badge-discrete'),
        discreteAnalysisText: document.getElementById('discrete-analysis-text'),

        // Tab 2: Continuous Beta-Binomial
        selectPriorPreset: document.getElementById('select-prior-preset'),
        rangeAlpha0: document.getElementById('range-alpha0'),
        inputAlpha0: document.getElementById('input-alpha0'),
        rangeBeta0: document.getElementById('range-beta0'),
        inputBeta0: document.getElementById('input-beta0'),
        rangeTrialsN: document.getElementById('range-trials-n'),
        inputTrialsN: document.getElementById('input-trials-n'),
        rangeSuccK: document.getElementById('range-succ-k'),
        inputSuccK: document.getElementById('input-succ-k'),
        btnRunBeta: document.getElementById('btn-run-beta'),
        btnSimBinom: document.getElementById('btn-sim-binom'),
        betaPostParams: document.getElementById('beta-post-params'),
        betaPostSd: document.getElementById('beta-post-sd'),
        betaDataWeight: document.getElementById('beta-data-weight'),
        m2PriorMean: document.getElementById('m2-prior-mean'),
        m2Mle: document.getElementById('m2-mle'),
        m2MleSub: document.getElementById('m2-mle-sub'),
        m2PostMean: document.getElementById('m2-post-mean'),
        m2PostMeanSub: document.getElementById('m2-post-mean-sub'),
        m2Ci: document.getElementById('m2-ci'),
        badgeBeta: document.getElementById('badge-beta'),
        betaAnalysisText: document.getElementById('beta-analysis-text')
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
        legend: { orientation: 'h', y: 1.13, x: 0, font: { size: 10 } }
    });

    const syncSliderPair = (numEl, rangeEl, onSync) => {
        rangeEl.addEventListener('input', () => {
            numEl.value = rangeEl.value;
            if (onSync) onSync();
        });
        numEl.addEventListener('input', () => {
            rangeEl.value = numEl.value;
            if (onSync) onSync();
        });
    };

    /* ------------------------------------------------------------- */
    /* TAB 1: DISCRETE BAYES' THEOREM                                */
    /* ------------------------------------------------------------- */
    const applyScenario = (scenarioId) => {
        const sc = Engine.DISCRETE_SCENARIOS[scenarioId];
        if (!sc) return;
        elements.selectScenario.value = scenarioId;
        elements.inputPrior.value = elements.rangePrior.value = sc.prior;
        elements.inputTpr.value = elements.rangeTpr.value = sc.tpr;
        elements.inputFpr.value = elements.rangeFpr.value = sc.fpr;
        elements.inputSeqTests.value = elements.rangeSeqTests.value = sc.seqTests;
        elements.discDesc.textContent = sc.description;
    };

    const runDiscrete = () => {
        const prior = Math.max(0.0005, Math.min(0.999, parseFloat(elements.inputPrior.value) || 0.01));
        const tpr = Math.max(0.01, Math.min(0.999, parseFloat(elements.inputTpr.value) || 0.99));
        const fpr = Math.max(0.001, Math.min(0.99, parseFloat(elements.inputFpr.value) || 0.05));
        const seqTests = Math.max(1, Math.min(8, parseInt(elements.inputSeqTests.value, 10) || 3));

        const res = Engine.computeDiscrete({ prior, tpr, fpr, seqTests });
        const sc = Engine.DISCRETE_SCENARIOS[elements.selectScenario.value];
        if (sc) {
            elements.discDesc.textContent = sc.description;
        } else {
            elements.discDesc.textContent = 'Custom conditional probability configuration.';
        }

        elements.discBf.textContent = `${res.bayesFactor.toFixed(2)}x`;
        elements.discNpv.textContent = `${((1 - res.posteriorNeg) * 100).toFixed(2)}%`;
        elements.discNegPost.textContent = `${(res.posteriorNeg * 100).toFixed(3)}%`;

        elements.m1Prior.textContent = `${(res.prior * 100).toFixed(2)}%`;
        elements.m1Evidence.textContent = `${(res.marginalE * 100).toFixed(2)}%`;
        elements.m1Post1.textContent = `${(res.posteriorPos * 100).toFixed(2)}%`;
        elements.m1Post1Sub.textContent = `Odds gain: BF = ${res.bayesFactor.toFixed(2)}`;
        elements.m1PostK.textContent = `${(res.finalSeqPosterior * 100).toFixed(2)}%`;
        elements.m1PostKSub.textContent = `After ${res.seqTests} independent positive tests`;

        elements.badgeDiscrete.textContent = `P(H) = ${(res.prior * 100).toFixed(2)}% -> P(H|E) = ${(res.posteriorPos * 100).toFixed(2)}%`;
        elements.discreteAnalysisText.innerHTML =
            `Applying Bayes' rule: <b>P(E) = P(E|H)P(H) + P(E|&not;H)P(&not;H)</b> = ` +
            `(${res.tpr.toFixed(3)} &times; ${res.prior.toFixed(4)}) + (${res.fpr.toFixed(3)} &times; ${(1 - res.prior).toFixed(4)}) = ` +
            `<span class="highlight-val">${res.marginalE.toFixed(5)}</span>. ` +
            `Out of this marginal evidence, true positives account for <b>${res.tp.toFixed(5)}</b> and false positives account for <b>${res.fp.toFixed(5)}</b>, ` +
            `yielding a single-test posterior <b>P(H|E)</b> = <span class="highlight-val">${(res.posteriorPos * 100).toFixed(2)}%</span>. ` +
            `Repeating the update sequentially across <b>${res.seqTests}</b> conditionally independent positive observations amplifies the posterior to ` +
            `<span class="highlight-val">${(res.finalSeqPosterior * 100).toFixed(2)}%</span>.`;

        if (!window.Plotly) return;

        // 1. Prior vs Posterior Bar Chart
        window.Plotly.newPlot('chart-disc-bar', [{
            x: ['Prior P(H)', 'Posterior P(H | 1E)', `Posterior P(H | ${res.seqTests}E)`],
            y: [res.prior * 100, res.posteriorPos * 100, res.finalSeqPosterior * 100],
            type: 'bar',
            marker: { color: ['#004488', '#d35400', '#900000'] },
            text: [
                `${(res.prior * 100).toFixed(2)}%`,
                `${(res.posteriorPos * 100).toFixed(2)}%`,
                `${(res.finalSeqPosterior * 100).toFixed(2)}%`
            ],
            textposition: 'auto'
        }], {
            ...createLayout('Inference Stage', 'Probability (%)', false),
            yaxis: { ...createLayout('Stage', 'Prob').yaxis, range: [0, 108] }
        }, plotlyConfig);

        // 2. Joint Probability Outcomes
        window.Plotly.newPlot('chart-disc-joint', [{
            x: ['True Pos P(H,E)', 'False Pos P(&not;H,E)', 'False Neg P(H,&not;E)', 'True Neg P(&not;H,&not;E)'],
            y: [res.tp * 100, res.fp * 100, res.fn * 100, res.tn * 100],
            type: 'bar',
            marker: { color: ['#27ae60', '#900000', '#d35400', '#004488'] },
            text: [
                `${(res.tp * 100).toFixed(2)}%`,
                `${(res.fp * 100).toFixed(2)}%`,
                `${(res.fn * 100).toFixed(2)}%`,
                `${(res.tn * 100).toFixed(2)}%`
            ],
            textposition: 'auto'
        }], createLayout('Joint Event Cell', 'Joint Probability (%)', false), plotlyConfig);

        // 3. Base-Rate Sensitivity Curve
        window.Plotly.newPlot('chart-disc-curve', [
            {
                x: res.priorGrid,
                y: res.posteriorCurve,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#004488', width: 2.3 },
                name: 'Posterior P(H | E)'
            },
            {
                x: [0, 1],
                y: [0, 1],
                type: 'scatter',
                mode: 'lines',
                line: { color: '#aaaaaa', width: 1.5, dash: 'dot' },
                name: 'No Update (y = x)'
            },
            {
                x: [res.prior],
                y: [res.posteriorPos],
                type: 'scatter',
                mode: 'markers',
                marker: { color: '#900000', size: 10 },
                name: 'Current Setting'
            }
        ], createLayout('Prior Base Rate P(H)', 'Posterior P(H | E)', true), plotlyConfig);

        // 4. Sequential Updating
        window.Plotly.newPlot('chart-disc-seq', [{
            x: res.seqSteps,
            y: res.seqPosteriors.map((p) => p * 100),
            type: 'scatter',
            mode: 'lines+markers',
            marker: { size: 7, color: '#900000' },
            line: { color: '#900000', width: 2.3 },
            name: 'Posterior P(H | E_1,...,E_t)'
        }], {
            ...createLayout('Number of Positive Tests (t)', 'Posterior Probability (%)', true),
            yaxis: { ...createLayout('t', 'Prob').yaxis, range: [0, 105] }
        }, plotlyConfig);
    };

    /* ------------------------------------------------------------- */
    /* TAB 2: CONTINUOUS BETA-BINOMIAL INFERENCE                     */
    /* ------------------------------------------------------------- */
    const syncKMax = () => {
        const nVal = Math.max(1, Math.min(500, parseInt(elements.inputTrialsN.value, 10) || 20));
        elements.rangeSuccK.max = nVal;
        elements.inputSuccK.max = nVal;
        if (parseInt(elements.inputSuccK.value, 10) > nVal) {
            elements.inputSuccK.value = elements.rangeSuccK.value = nVal;
        }
    };

    const runBetaBinomial = () => {
        syncKMax();
        const alpha0 = Math.max(0.2, Math.min(100, parseFloat(elements.inputAlpha0.value) || 2));
        const beta0 = Math.max(0.2, Math.min(100, parseFloat(elements.inputBeta0.value) || 2));
        const n = Math.max(1, Math.min(500, parseInt(elements.inputTrialsN.value, 10) || 20));
        const k = Math.max(0, Math.min(n, parseInt(elements.inputSuccK.value, 10) || 0));

        const res = Engine.computeBetaBinomial({ alpha0, beta0, n, k });

        elements.betaPostParams.textContent = `Beta(${res.alpha1.toFixed(1)}, ${res.beta1.toFixed(1)})`;
        elements.betaPostSd.textContent = res.postSd.toFixed(4);
        elements.betaDataWeight.textContent = `${(res.dataWeight * 100).toFixed(1)}%`;

        elements.m2PriorMean.textContent = res.priorMean.toFixed(4);
        elements.m2Mle.textContent = res.mle.toFixed(4);
        elements.m2MleSub.textContent = `${res.k} / ${res.n} observed successes`;
        elements.m2PostMean.textContent = res.postMean.toFixed(4);
        elements.m2PostMeanSub.textContent = `Shrinkage: ${(res.priorWeight * 100).toFixed(1)}% prior + ${(res.dataWeight * 100).toFixed(1)}% MLE`;
        elements.m2Ci.textContent = `[${res.ciLow.toFixed(3)}, ${res.ciHigh.toFixed(3)}]`;

        elements.badgeBeta.textContent = `Prior Beta(${res.alpha0.toFixed(1)}, ${res.beta0.toFixed(1)}) -> Post Beta(${res.alpha1.toFixed(1)}, ${res.beta1.toFixed(1)})`;
        elements.betaAnalysisText.innerHTML =
            `Because the Beta prior is <b>conjugate</b> to the Binomial likelihood <i>L(&theta;) &prop; &theta;<sup>${res.k}</sup>(1&minus;&theta;)<sup>${res.n - res.k}</sup></i>, ` +
            `the posterior updates analytically to <b>Beta(${res.alpha1.toFixed(1)}, ${res.beta1.toFixed(1)})</b>. ` +
            `Notice the exact convex-combination identity: the posterior mean <span class="highlight-val">${res.postMean.toFixed(4)}</span> ` +
            `equals <b>${(res.priorWeight * 100).toFixed(1)}%</b> of the prior mean (${res.priorMean.toFixed(4)}) plus ` +
            `<b>${(res.dataWeight * 100).toFixed(1)}%</b> of the sample MLE (${res.mle.toFixed(4)}). ` +
            `As <i>n</i> grows large, the likelihood dominates any non-zero prior (<b>Bayesian consistency</b>), while for small <i>n</i> the prior acts as regularizing pseudo-counts.`;

        if (!window.Plotly) return;

        // 1. Prior, Scaled Likelihood, Posterior
        window.Plotly.newPlot('chart-beta-triad', [
            {
                x: res.thetaGrid,
                y: res.priorPdf,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#004488', width: 2.2, dash: 'dash' },
                name: `Prior Beta(${res.alpha0.toFixed(1)}, ${res.beta0.toFixed(1)})`
            },
            {
                x: res.thetaGrid,
                y: res.likelihoodPdf,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#27ae60', width: 2.2, dash: 'dot' },
                name: 'Normalized Likelihood'
            },
            {
                x: res.thetaGrid,
                y: res.postPdf,
                type: 'scatter',
                mode: 'lines',
                fill: 'tozeroy',
                fillcolor: 'rgba(144, 0, 0, 0.14)',
                line: { color: '#900000', width: 2.6 },
                name: `Posterior Beta(${res.alpha1.toFixed(1)}, ${res.beta1.toFixed(1)})`
            }
        ], createLayout('Parameter theta', 'Density', true), plotlyConfig);

        // 2. Prior sensitivity comparison
        window.Plotly.newPlot('chart-beta-priors', [
            {
                x: res.thetaGrid,
                y: res.compUniform,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#27ae60', width: 2.2 },
                name: 'From Uniform Beta(1,1)'
            },
            {
                x: res.thetaGrid,
                y: res.compInformative,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#004488', width: 2.2, dash: 'dash' },
                name: 'From Balanced Beta(4,4)'
            },
            {
                x: res.thetaGrid,
                y: res.compSkeptical,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#d35400', width: 2.2, dash: 'dot' },
                name: 'From Skeptical Beta(2,20)'
            }
        ], createLayout('Parameter theta', 'Posterior Density', true), plotlyConfig);

        // 3. Sequential Posterior Mean & 95% CI shrinkage
        window.Plotly.newPlot('chart-beta-seq', [
            {
                x: res.seqN,
                y: res.seqCiHigh,
                type: 'scatter',
                mode: 'lines',
                line: { width: 0 },
                showlegend: false,
                name: '95% CI Upper'
            },
            {
                x: res.seqN,
                y: res.seqCiLow,
                type: 'scatter',
                mode: 'lines',
                fill: 'tonexty',
                fillcolor: 'rgba(0, 68, 136, 0.16)',
                line: { width: 0 },
                name: '95% Credible Interval'
            },
            {
                x: res.seqN,
                y: res.seqMean,
                type: 'scatter',
                mode: 'lines+markers',
                marker: { size: 5, color: '#900000' },
                line: { color: '#900000', width: 2.3 },
                name: 'Posterior Mean E[theta | data]'
            },
            {
                x: [0, res.n],
                y: [res.mle, res.mle],
                type: 'scatter',
                mode: 'lines',
                line: { color: '#27ae60', width: 1.8, dash: 'dash' },
                name: `Observed MLE = ${res.mle.toFixed(3)}`
            }
        ], {
            ...createLayout('Cumulative Sample Size m', 'Parameter Estimate', true),
            yaxis: { ...createLayout('m', 'theta').yaxis, range: [0, 1.02] }
        }, plotlyConfig);

        // 4. Data weight vs Prior weight
        window.Plotly.newPlot('chart-beta-weight', [
            {
                x: res.seqN,
                y: res.seqWeight.map((w) => w * 100),
                type: 'scatter',
                mode: 'lines+markers',
                marker: { size: 5, color: '#004488' },
                line: { color: '#004488', width: 2.3 },
                name: 'Data Weight w = m / (m + a0 + b0)'
            },
            {
                x: res.seqN,
                y: res.seqWeight.map((w) => (1 - w) * 100),
                type: 'scatter',
                mode: 'lines',
                line: { color: '#d35400', width: 2, dash: 'dash' },
                name: 'Prior Weight (1 - w)'
            }
        ], {
            ...createLayout('Sample Size m', 'Weight (%)', true),
            yaxis: { ...createLayout('m', 'w').yaxis, range: [0, 105] }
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

                if (targetId === 'pane-continuous' && !tab2Rendered) {
                    tab2Rendered = true;
                    runBetaBinomial();
                }

                if (window.Plotly) {
                    const chartIds = targetId === 'pane-discrete'
                        ? ['chart-disc-bar', 'chart-disc-joint', 'chart-disc-curve', 'chart-disc-seq']
                        : ['chart-beta-triad', 'chart-beta-priors', 'chart-beta-seq', 'chart-beta-weight'];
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

        syncSliderPair(elements.inputPrior, elements.rangePrior);
        syncSliderPair(elements.inputTpr, elements.rangeTpr);
        syncSliderPair(elements.inputFpr, elements.rangeFpr);
        syncSliderPair(elements.inputSeqTests, elements.rangeSeqTests);

        syncSliderPair(elements.inputAlpha0, elements.rangeAlpha0);
        syncSliderPair(elements.inputBeta0, elements.rangeBeta0);
        syncSliderPair(elements.inputTrialsN, elements.rangeTrialsN, syncKMax);
        syncSliderPair(elements.inputSuccK, elements.rangeSuccK);

        elements.selectScenario.addEventListener('change', () => {
            if (elements.selectScenario.value !== 'custom') {
                applyScenario(elements.selectScenario.value);
            }
            runDiscrete();
        });
        elements.scenarioPresetBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                applyScenario(btn.getAttribute('data-scenario-preset'));
                runDiscrete();
            });
        });
        elements.btnRunDiscrete.addEventListener('click', runDiscrete);

        elements.selectPriorPreset.addEventListener('change', () => {
            const p = Engine.PRIOR_PRESETS[elements.selectPriorPreset.value];
            if (p) {
                elements.inputAlpha0.value = elements.rangeAlpha0.value = p.alpha0;
                elements.inputBeta0.value = elements.rangeBeta0.value = p.beta0;
                runBetaBinomial();
            }
        });
        elements.btnRunBeta.addEventListener('click', runBetaBinomial);
        elements.btnSimBinom.addEventListener('click', () => {
            const n = Math.max(1, Math.min(500, parseInt(elements.inputTrialsN.value, 10) || 20));
            let succ = 0;
            for (let i = 0; i < n; i++) {
                if (Math.random() < 0.70) succ += 1;
            }
            elements.inputSuccK.value = elements.rangeSuccK.value = succ;
            runBetaBinomial();
        });

        applyScenario('medical');
        runDiscrete();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
