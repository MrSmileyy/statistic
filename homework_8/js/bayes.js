(() => {
    const DISCRETE_SCENARIOS = {
        medical: {
            id: 'medical',
            name: 'Rare Disease Screening (Base-Rate Fallacy)',
            prior: 0.01,
            tpr: 0.99,
            fpr: 0.05,
            seqTests: 3,
            hypLabel: 'Disease Present (H)',
            evLabel: 'Positive Test (E)',
            description: 'Even with a 99% sensitive and 95% specific test, a 1% prevalence yields a low posterior after one positive test because false positives outnumber true positives.'
        },
        ids: {
            id: 'ids',
            name: 'Cybersecurity IDS Intrusion Alert',
            prior: 0.005,
            tpr: 0.98,
            fpr: 0.02,
            seqTests: 3,
            hypLabel: 'True Intrusion (H)',
            evLabel: 'IDS Alert Fired (E)',
            description: 'SOC alert triage: when real attacks occur on 0.5% of traffic sessions, a 2% false-positive rate produces substantial alert fatigue until corroborated by multiple signals.'
        },
        spam: {
            id: 'spam',
            name: 'Email Spam Filter Classification',
            prior: 0.30,
            tpr: 0.80,
            fpr: 0.05,
            seqTests: 3,
            hypLabel: 'Spam Email (H)',
            evLabel: 'Suspicious Token (E)',
            description: 'With a high 30% base rate of spam, even a moderately accurate token detector drives the posterior probability sharply upward.'
        }
    };

    const computeDiscrete = ({ prior, tpr, fpr, seqTests }) => {
        const pH = Math.max(0.0001, Math.min(0.9999, Number(prior)));
        const pEgivenH = Math.max(0.0001, Math.min(0.9999, Number(tpr)));
        const pEgivenNotH = Math.max(0.0001, Math.min(0.9999, Number(fpr)));
        const kTests = Math.max(1, Math.min(8, Math.floor(seqTests || 3)));

        const tp = pH * pEgivenH;
        const fn = pH * (1 - pEgivenH);
        const fp = (1 - pH) * pEgivenNotH;
        const tn = (1 - pH) * (1 - pEgivenNotH);

        const marginalE = tp + fp;
        const marginalNotE = fn + tn;
        const posteriorPos = marginalE > 0 ? tp / marginalE : 0;
        const posteriorNeg = marginalNotE > 0 ? fn / marginalNotE : 0;
        const bayesFactor = pEgivenH / pEgivenNotH;

        const priorGrid = [];
        const posteriorCurve = [];
        for (let i = 1; i <= 199; i++) {
            const p = i / 200;
            const num = pEgivenH * p;
            const den = num + pEgivenNotH * (1 - p);
            priorGrid.push(p);
            posteriorCurve.push(num / den);
        }

        const seqSteps = [0];
        const seqPosteriors = [pH];
        let currP = pH;
        for (let t = 1; t <= kTests; t++) {
            const num = pEgivenH * currP;
            const den = num + pEgivenNotH * (1 - currP);
            currP = num / den;
            seqSteps.push(t);
            seqPosteriors.push(currP);
        }

        return {
            prior: pH,
            tpr: pEgivenH,
            fpr: pEgivenNotH,
            seqTests: kTests,
            tp,
            fn,
            fp,
            tn,
            marginalE,
            marginalNotE,
            posteriorPos,
            posteriorNeg,
            bayesFactor,
            priorGrid,
            posteriorCurve,
            seqSteps,
            seqPosteriors,
            finalSeqPosterior: seqPosteriors[seqPosteriors.length - 1]
        };
    };

    /* ------------------------------------------------------------- */
    /* SPECIAL FUNCTIONS FOR BETA-BINOMIAL INFERENCE                 */
    /* ------------------------------------------------------------- */
    const LANCZOS_COEFFS = [
        0.99999999999980993,
        676.5203681218851,
        -1259.1392167224028,
        771.32342877765313,
        -176.61502916214059,
        12.507343278686905,
        -0.13857109526572012,
        9.9843695780195716e-6,
        1.5056327351493116e-7
    ];

    const lgamma = (z) => {
        if (z < 0.5) {
            return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z);
        }
        const z1 = z - 1;
        let x = LANCZOS_COEFFS[0];
        for (let i = 1; i < LANCZOS_COEFFS.length; i++) {
            x += LANCZOS_COEFFS[i] / (z1 + i);
        }
        const t = z1 + 7.5;
        return 0.5 * Math.log(2 * Math.PI) + (z1 + 0.5) * Math.log(t) - t + Math.log(x);
    };

    const lbeta = (a, b) => lgamma(a) + lgamma(b) - lgamma(a + b);

    const betaPdf = (x, a, b) => {
        if (x <= 0 || x >= 1) return 0;
        const logVal = (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - lbeta(a, b);
        return Math.exp(logVal);
    };

    const betacf = (a, b, x) => {
        const MAXIT = 200;
        const EPS = 3e-14;
        const FPMIN = 1e-30;
        const qab = a + b;
        const qap = a + 1;
        const qam = a - 1;
        let c = 1;
        let d = 1 - (qab * x) / qap;
        if (Math.abs(d) < FPMIN) d = FPMIN;
        d = 1 / d;
        let h = d;

        for (let m = 1; m <= MAXIT; m++) {
            const m2 = 2 * m;
            let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
            d = 1 + aa * d;
            if (Math.abs(d) < FPMIN) d = FPMIN;
            c = 1 + aa / c;
            if (Math.abs(c) < FPMIN) c = FPMIN;
            d = 1 / d;
            h *= d * c;

            aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
            d = 1 + aa * d;
            if (Math.abs(d) < FPMIN) d = FPMIN;
            c = 1 + aa / c;
            if (Math.abs(c) < FPMIN) c = FPMIN;
            d = 1 / d;
            const del = d * c;
            h *= del;
            if (Math.abs(del - 1) < EPS) break;
        }
        return h;
    };

    const betaCdf = (x, a, b) => {
        if (x <= 0) return 0;
        if (x >= 1) return 1;
        const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
        if (x < (a + 1) / (a + b + 2)) {
            return (bt * betacf(a, b, x)) / a;
        }
        return 1 - (bt * betacf(b, a, 1 - x)) / b;
    };

    const betaQuantile = (p, a, b) => {
        if (p <= 0) return 0;
        if (p >= 1) return 1;
        let lo = 0;
        let hi = 1;
        for (let i = 0; i < 60; i++) {
            const mid = 0.5 * (lo + hi);
            if (betaCdf(mid, a, b) < p) {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        return 0.5 * (lo + hi);
    };

    const PRIOR_PRESETS = {
        uniform: { name: 'Uniform Beta(1, 1)', alpha0: 1, beta0: 1 },
        jeffreys: { name: 'Jeffreys Beta(0.5, 0.5)', alpha0: 0.5, beta0: 0.5 },
        informative: { name: 'Balanced Informative Beta(4, 4)', alpha0: 4, beta0: 4 },
        strong_wrong: { name: 'Strong Skeptical Beta(2, 20)', alpha0: 2, beta0: 20 }
    };

    const computeBetaBinomial = ({ alpha0, beta0, n, k }) => {
        const a0 = Math.max(0.2, Math.min(100, Number(alpha0)));
        const b0 = Math.max(0.2, Math.min(100, Number(beta0)));
        const nTrials = Math.max(1, Math.min(500, Math.floor(n)));
        const kSucc = Math.max(0, Math.min(nTrials, Math.floor(k)));

        const a1 = a0 + kSucc;
        const b1 = b0 + (nTrials - kSucc);

        const priorMean = a0 / (a0 + b0);
        const mle = kSucc / nTrials;
        const postMean = a1 / (a1 + b1);
        const postSd = Math.sqrt((a1 * b1) / (Math.pow(a1 + b1, 2) * (a1 + b1 + 1)));
        const ciLow = betaQuantile(0.025, a1, b1);
        const ciHigh = betaQuantile(0.975, a1, b1);
        const dataWeight = nTrials / (nTrials + a0 + b0);

        const thetaGrid = [];
        const priorPdf = [];
        const likelihoodPdf = [];
        const postPdf = [];

        const compUniform = [];
        const compInformative = [];
        const compSkeptical = [];

        const points = 201;
        for (let i = 0; i < points; i++) {
            const th = 0.003 + (0.994 * i) / (points - 1);
            thetaGrid.push(th);
            priorPdf.push(betaPdf(th, a0, b0));
            likelihoodPdf.push(betaPdf(th, kSucc + 1, nTrials - kSucc + 1));
            postPdf.push(betaPdf(th, a1, b1));

            compUniform.push(betaPdf(th, 1 + kSucc, 1 + nTrials - kSucc));
            compInformative.push(betaPdf(th, 4 + kSucc, 4 + nTrials - kSucc));
            compSkeptical.push(betaPdf(th, 2 + kSucc, 20 + nTrials - kSucc));
        }

        // Sequential updating trajectory from m = 0 to nTrials
        const seqN = [];
        const seqMean = [];
        const seqCiLow = [];
        const seqCiHigh = [];
        const seqWeight = [];
        const steps = 20;
        const usedN = new Set([0]);
        for (let i = 1; i <= steps; i++) {
            usedN.add(Math.round((nTrials * i) / steps));
        }
        const sortedN = Array.from(usedN).sort((x, y) => x - y);
        for (const m of sortedN) {
            const km = Math.round(m * mle);
            const am = a0 + km;
            const bm = b0 + (m - km);
            seqN.push(m);
            seqMean.push(am / (am + bm));
            seqCiLow.push(betaQuantile(0.025, am, bm));
            seqCiHigh.push(betaQuantile(0.975, am, bm));
            seqWeight.push(m / (m + a0 + b0));
        }

        return {
            alpha0: a0,
            beta0: b0,
            n: nTrials,
            k: kSucc,
            alpha1: a1,
            beta1: b1,
            priorMean,
            mle,
            postMean,
            postSd,
            ciLow,
            ciHigh,
            dataWeight,
            priorWeight: 1 - dataWeight,
            thetaGrid,
            priorPdf,
            likelihoodPdf,
            postPdf,
            compUniform,
            compInformative,
            compSkeptical,
            seqN,
            seqMean,
            seqCiLow,
            seqCiHigh,
            seqWeight
        };
    };

    window.BayesEngine = {
        DISCRETE_SCENARIOS,
        PRIOR_PRESETS,
        computeDiscrete,
        computeBetaBinomial,
        lgamma,
        betaPdf,
        betaCdf,
        betaQuantile
    };
})();
