(function (root) {
    const SQRT2PI = Math.sqrt(2 * Math.PI);

    // 9-coefficient Lanczos approximation for ln Gamma(z)
    function logGamma(z) {
        const p = [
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
        if (z < 0.5) {
            return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
        }
        const z1 = z - 1;
        let x = p[0];
        for (let i = 1; i < p.length; i += 1) {
            x += p[i] / (z1 + i);
        }
        const t = z1 + 7.5;
        return 0.5 * Math.log(2 * Math.PI) + (z1 + 0.5) * Math.log(t) - t + Math.log(x);
    }

    function betaPdf(x, a, b) {
        if (x <= 0 || x >= 1) return 0;
        const logNorm = logGamma(a + b) - logGamma(a) - logGamma(b);
        return Math.exp(logNorm + (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x));
    }

    // Lentz continued fraction for incomplete beta function
    function betacf(x, a, b) {
        const MAXIT = 200;
        const EPS = 3e-12;
        const FPMIN = 1e-30;
        const qab = a + b;
        const qap = a + 1;
        const qam = a - 1;
        let c = 1;
        let d = 1 - (qab * x) / qap;
        if (Math.abs(d) < FPMIN) d = FPMIN;
        d = 1 / d;
        let h = d;

        for (let m = 1; m <= MAXIT; m += 1) {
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
    }

    function regIncompleteBeta(x, a, b) {
        if (x <= 0) return 0;
        if (x >= 1) return 1;
        const bt = Math.exp(
            logGamma(a + b) - logGamma(a) - logGamma(b) +
            a * Math.log(x) + b * Math.log(1 - x)
        );
        if (x < (a + 1) / (a + b + 2)) {
            return (bt * betacf(x, a, b)) / a;
        }
        return 1 - (bt * betacf(1 - x, b, a)) / b;
    }

    function betaQuantile(p, a, b) {
        if (p <= 0) return 0;
        if (p >= 1) return 1;
        let lo = 0;
        let hi = 1;
        for (let i = 0; i < 60; i += 1) {
            const mid = 0.5 * (lo + hi);
            if (regIncompleteBeta(mid, a, b) < p) {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        return 0.5 * (lo + hi);
    }

    function normalPdf(x, mu, sd) {
        const z = (x - mu) / sd;
        return Math.exp(-0.5 * z * z) / (sd * SQRT2PI);
    }

    function normalCdf(x, mu = 0, sd = 1) {
        const z = (x - mu) / sd;
        const sign = z < 0 ? -1 : 1;
        const absZ = Math.abs(z) / Math.SQRT2;
        const t = 1 / (1 + 0.3275911 * absZ);
        const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-absZ * absZ);
        return 0.5 * (1 + sign * y);
    }

    function betaSummary(a, b) {
        const mean = a / (a + b);
        const sd = Math.sqrt((a * b) / ((a + b) * (a + b) * (a + b + 1)));
        let mode = null;
        if (a > 1 && b > 1) {
            mode = (a - 1) / (a + b - 2);
        } else if (a <= 1 && b > 1) {
            mode = 0;
        } else if (a > 1 && b <= 1) {
            mode = 1;
        }
        return { a, b, mean, sd, mode };
    }

    function buildDeterministicSequence(n, k) {
        // Evenly distribute k successes across n trials (Bresenham-like)
        const seq = new Array(n);
        let acc = 0;
        for (let i = 0; i < n; i += 1) {
            acc += k;
            if (acc >= n) {
                acc -= n;
                seq[i] = 1;
            } else {
                seq[i] = 0;
            }
        }
        return seq;
    }

    function computeBetaBinomial({ alpha0 = 2, beta0 = 8, n = 20, k = 12 } = {}) {
        const safeN = Math.max(1, Math.round(n));
        const safeK = Math.max(0, Math.min(safeN, Math.round(k)));
        const a0 = Math.max(0.1, alpha0);
        const b0 = Math.max(0.1, beta0);

        const aPost = a0 + safeK;
        const bPost = b0 + (safeN - safeK);

        const prior = betaSummary(a0, b0);
        const post = betaSummary(aPost, bPost);
        const mle = safeK / safeN;

        const wPrior = (a0 + b0) / (a0 + b0 + safeN);
        const wData = safeN / (a0 + b0 + safeN);

        const ciLow = betaQuantile(0.025, aPost, bPost);
        const ciHigh = betaQuantile(0.975, aPost, bPost);

        // Density grid on (0, 1)
        const thetaGrid = [];
        const priorCurve = [];
        const normLikCurve = [];
        const postCurve = [];
        const pts = 200;
        for (let i = 1; i < pts; i += 1) {
            const theta = i / pts;
            thetaGrid.push(theta);
            priorCurve.push(betaPdf(theta, a0, b0));
            normLikCurve.push(betaPdf(theta, safeK + 1, safeN - safeK + 1));
            postCurve.push(betaPdf(theta, aPost, bPost));
        }

        // Sequential updating trace t = 0..n
        const seq = buildDeterministicSequence(safeN, safeK);
        const seqSteps = [0];
        const seqMean = [prior.mean];
        const seqCiLow = [betaQuantile(0.025, a0, b0)];
        const seqCiHigh = [betaQuantile(0.975, a0, b0)];

        let curA = a0;
        let curB = b0;
        for (let t = 1; t <= safeN; t += 1) {
            if (seq[t - 1] === 1) curA += 1;
            else curB += 1;
            seqSteps.push(t);
            seqMean.push(curA / (curA + curB));
            seqCiLow.push(betaQuantile(0.025, curA, curB));
            seqCiHigh.push(betaQuantile(0.975, curA, curB));
        }

        // Contrasting priors for sensitivity comparison
        const contrastDefs = [
            { name: `Current Beta(${a0.toFixed(1)}, ${b0.toFixed(1)})`, a: a0, b: b0, color: '#004488' },
            { name: 'Uniform Beta(1, 1)', a: 1, b: 1, color: '#27ae60' },
            { name: 'Jeffreys Beta(0.5, 0.5)', a: 0.5, b: 0.5, color: '#6c5ce7' },
            { name: 'Skeptical Beta(2, 18)', a: 2, b: 18, color: '#d35400' },
            { name: 'Optimistic Beta(18, 2)', a: 18, b: 2, color: '#900000' }
        ];

        const sensitivityCurves = contrastDefs.map((p) => {
            const pa = p.a + safeK;
            const pb = p.b + (safeN - safeK);
            return {
                name: p.name,
                color: p.color,
                priorMean: p.a / (p.a + p.b),
                postMean: pa / (pa + pb),
                y: thetaGrid.map((th) => betaPdf(th, pa, pb))
            };
        });

        // Sample-size scaling holding p_hat = k/n constant
        const nGrid = [1, 2, 5, 10, 20, 40, 80, 150, 300, 500];
        const nEffectCurves = contrastDefs.map((p) => ({
            name: p.name,
            color: p.color,
            y: nGrid.map((nVal) => (p.a + mle * nVal) / (p.a + p.b + nVal))
        }));

        return {
            modelKey: 'beta_binomial',
            a0,
            b0,
            n: safeN,
            k: safeK,
            aPost,
            bPost,
            prior,
            post,
            mle,
            wPrior,
            wData,
            ciLow,
            ciHigh,
            triad: {
                x: thetaGrid,
                prior: priorCurve,
                likelihood: normLikCurve,
                posterior: postCurve,
                xTitle: 'Success Probability θ ∈ (0, 1)'
            },
            sequential: {
                steps: seqSteps,
                mean: seqMean,
                ciLow: seqCiLow,
                ciHigh: seqCiHigh,
                reference: mle,
                xTitle: 'Observation Index (t)',
                yTitle: 'Posterior Mean E[θ | D_{1:t}]'
            },
            sensitivity: {
                mode: 'curves',
                x: thetaGrid,
                curves: sensitivityCurves,
                xTitle: 'Parameter θ',
                yTitle: 'Posterior Density p(θ | D)'
            },
            nEffect: {
                x: nGrid,
                curves: nEffectCurves,
                reference: mle,
                xTitle: 'Sample Size (n) at fixed p̂ = k/n',
                yTitle: 'Posterior Mean E[θ | D_n]'
            }
        };
    }

    function computeNormalNormal({ mu0 = 0, tau0 = 1.5, xbar = 2.0, sigma = 2.0, n = 16 } = {}) {
        const safeN = Math.max(1, Math.round(n));
        const safeTau0 = Math.max(0.05, tau0);
        const safeSigma = Math.max(0.05, sigma);

        const prec0 = 1 / (safeTau0 * safeTau0);
        const precData = safeN / (safeSigma * safeSigma);
        const precPost = prec0 + precData;
        const varPost = 1 / precPost;
        const sdPost = Math.sqrt(varPost);
        const muPost = varPost * (prec0 * mu0 + precData * xbar);

        const wPrior = prec0 / precPost;
        const wData = precData / precPost;
        const seData = safeSigma / Math.sqrt(safeN);

        const ciLow = muPost - 1.959964 * sdPost;
        const ciHigh = muPost + 1.959964 * sdPost;

        // Grid covering prior, likelihood, and posterior
        const minX = Math.min(mu0 - 3.5 * safeTau0, xbar - 3.5 * seData, muPost - 4 * sdPost);
        const maxX = Math.max(mu0 + 3.5 * safeTau0, xbar + 3.5 * seData, muPost + 4 * sdPost);
        const xGrid = [];
        const priorCurve = [];
        const likCurve = [];
        const postCurve = [];
        const pts = 220;
        for (let i = 0; i <= pts; i += 1) {
            const x = minX + (i / pts) * (maxX - minX);
            xGrid.push(x);
            priorCurve.push(normalPdf(x, mu0, safeTau0));
            likCurve.push(normalPdf(x, xbar, seData));
            postCurve.push(normalPdf(x, muPost, sdPost));
        }

        // Sequential updating t = 0..n (assuming sample mean approaches xbar)
        const seqSteps = [];
        const seqMean = [];
        const seqCiLow = [];
        const seqCiHigh = [];
        for (let t = 0; t <= safeN; t += 1) {
            const pT = prec0 + t / (safeSigma * safeSigma);
            const sdT = Math.sqrt(1 / pT);
            const muT = (prec0 * mu0 + (t / (safeSigma * safeSigma)) * xbar) / pT;
            seqSteps.push(t);
            seqMean.push(muT);
            seqCiLow.push(muT - 1.959964 * sdT);
            seqCiHigh.push(muT + 1.959964 * sdT);
        }

        const contrastDefs = [
            { name: `Current N(${mu0.toFixed(1)}, ${safeTau0.toFixed(2)}²)`, mu: mu0, tau: safeTau0, color: '#004488' },
            { name: `Diffuse N(${mu0.toFixed(1)}, ${(5 * safeSigma).toFixed(1)}²)`, mu: mu0, tau: 5 * safeSigma, color: '#27ae60' },
            { name: `Low-Bias N(${(xbar - 2 * safeSigma).toFixed(1)}, ${(0.5 * safeSigma).toFixed(2)}²)`, mu: xbar - 2 * safeSigma, tau: 0.5 * safeSigma, color: '#d35400' },
            { name: `High-Bias N(${(xbar + 2 * safeSigma).toFixed(1)}, ${(0.5 * safeSigma).toFixed(2)}²)`, mu: xbar + 2 * safeSigma, tau: 0.5 * safeSigma, color: '#900000' }
        ];

        const sensitivityCurves = contrastDefs.map((p) => {
            const p0 = 1 / (p.tau * p.tau);
            const pPost = p0 + precData;
            const mPost = (p0 * p.mu + precData * xbar) / pPost;
            const sPost = Math.sqrt(1 / pPost);
            return {
                name: p.name,
                color: p.color,
                postMean: mPost,
                y: xGrid.map((x) => normalPdf(x, mPost, sPost))
            };
        });

        const nGrid = [1, 2, 5, 10, 20, 40, 80, 150, 300, 500];
        const nEffectCurves = contrastDefs.map((p) => {
            const p0 = 1 / (p.tau * p.tau);
            return {
                name: p.name,
                color: p.color,
                y: nGrid.map((nVal) => {
                    const pD = nVal / (safeSigma * safeSigma);
                    return (p0 * p.mu + pD * xbar) / (p0 + pD);
                })
            };
        });

        return {
            modelKey: 'normal_normal',
            mu0,
            tau0: safeTau0,
            xbar,
            sigma: safeSigma,
            n: safeN,
            seData,
            muPost,
            sdPost,
            wPrior,
            wData,
            ciLow,
            ciHigh,
            triad: {
                x: xGrid,
                prior: priorCurve,
                likelihood: likCurve,
                posterior: postCurve,
                xTitle: 'Mean Parameter μ'
            },
            sequential: {
                steps: seqSteps,
                mean: seqMean,
                ciLow: seqCiLow,
                ciHigh: seqCiHigh,
                reference: xbar,
                xTitle: 'Sample Size Accumulated (t)',
                yTitle: 'Posterior Mean E[μ | D_{1:t}]'
            },
            sensitivity: {
                mode: 'curves',
                x: xGrid,
                curves: sensitivityCurves,
                xTitle: 'Mean Parameter μ',
                yTitle: 'Posterior Density p(μ | D)'
            },
            nEffect: {
                x: nGrid,
                curves: nEffectCurves,
                reference: xbar,
                xTitle: 'Sample Size (n) at fixed x̄',
                yTitle: 'Posterior Mean E[μ | D_n]'
            }
        };
    }

    function computeDiscreteBayes({
        priorH1 = 0.01,
        sensitivity = 0.95,
        fpr = 0.05,
        posTests = 2,
        negTests = 0
    } = {}) {
        const p1 = Math.max(0.0005, Math.min(0.9995, priorH1));
        const sens = Math.max(0.01, Math.min(0.999, sensitivity));
        const alpha = Math.max(0.001, Math.min(0.99, fpr));
        const nPos = Math.max(0, Math.round(posTests));
        const nNeg = Math.max(0, Math.round(negTests));

        // Single positive test Bayes rule
        const pPosEvidence = sens * p1 + alpha * (1 - p1);
        const postSinglePos = (sens * p1) / pPosEvidence;
        const lrPos = sens / alpha;
        const lrNeg = (1 - sens) / (1 - alpha);

        // Sequential updating across nPos positive tests followed by nNeg negative tests
        const seqSteps = [0];
        const seqPost = [p1];
        const seqLabels = ['Prior'];
        let curP = p1;

        for (let i = 1; i <= nPos; i += 1) {
            const ev = sens * curP + alpha * (1 - curP);
            curP = (sens * curP) / ev;
            seqSteps.push(seqSteps.length);
            seqPost.push(curP);
            seqLabels.push(`+${i}`);
        }
        for (let j = 1; j <= nNeg; j += 1) {
            const ev = (1 - sens) * curP + (1 - alpha) * (1 - curP);
            curP = ((1 - sens) * curP) / ev;
            seqSteps.push(seqSteps.length);
            seqPost.push(curP);
            seqLabels.push(`-${j}`);
        }

        const totalBayesFactor = Math.pow(lrPos, nPos) * Math.pow(lrNeg, nNeg);
        const postOdds = (p1 / (1 - p1)) * totalBayesFactor;

        // Prior sensitivity curve: P(H1 | +) vs Prior P(H1)
        const priorGrid = [];
        for (let p = 0.005; p <= 0.995; p += 0.01) priorGrid.push(+p.toFixed(3));
        const fprVariants = [
            { name: 'Low FPR (0.01)', f: 0.01, color: '#27ae60' },
            { name: `Current FPR (${alpha.toFixed(3)})`, f: alpha, color: '#004488' },
            { name: 'High FPR (0.15)', f: 0.15, color: '#900000' }
        ];

        const sensitivityCurves = fprVariants.map((v) => ({
            name: v.name,
            color: v.color,
            y: priorGrid.map((pr) => (sens * pr) / (sens * pr + v.f * (1 - pr)))
        }));

        // Test count scaling (0..6 positive tests) across contrasting priors
        const kGrid = [0, 1, 2, 3, 4, 5, 6];
        const priorLevels = [
            { name: 'Rare Prior (0.1%)', p: 0.001, color: '#900000' },
            { name: 'Low Prior (1%)', p: 0.01, color: '#d35400' },
            { name: `Current Prior (${(p1 * 100).toFixed(1)}%)`, p: p1, color: '#004488' },
            { name: 'High Prior (50%)', p: 0.50, color: '#27ae60' }
        ];

        const nEffectCurves = priorLevels.map((lv) => ({
            name: lv.name,
            color: lv.color,
            y: kGrid.map((kVal) => {
                const odds = (lv.p / (1 - lv.p)) * Math.pow(lrPos, kVal);
                return odds / (1 + odds);
            })
        }));

        return {
            modelKey: 'discrete_bayes',
            priorH1: p1,
            sensitivity: sens,
            fpr: alpha,
            posTests: nPos,
            negTests: nNeg,
            pPosEvidence,
            postSinglePos,
            finalPost: curP,
            lrPos,
            lrNeg,
            totalBayesFactor,
            postOdds,
            triad: {
                priorH1: p1,
                priorH0: 1 - p1,
                likH1: sens,
                likH0: alpha,
                postSinglePos,
                postFinalH1: curP,
                postFinalH0: 1 - curP
            },
            sequential: {
                steps: seqSteps,
                labels: seqLabels,
                mean: seqPost,
                xTitle: 'Sequential Test Step',
                yTitle: 'Posterior P(H₁ | D_{1:t})'
            },
            sensitivity: {
                mode: 'base_rate',
                x: priorGrid,
                curves: sensitivityCurves,
                xTitle: 'Prior Prevalence P(H₁)',
                yTitle: 'Posterior P(H₁ | Positive Test)'
            },
            nEffect: {
                x: kGrid,
                curves: nEffectCurves,
                xTitle: 'Consecutive Positive Tests (k)',
                yTitle: 'Posterior P(H₁ | k Positives)'
            }
        };
    }

    root.BayesianEngine = {
        logGamma,
        betaPdf,
        regIncompleteBeta,
        betaQuantile,
        normalPdf,
        normalCdf,
        computeBetaBinomial,
        computeNormalNormal,
        computeDiscreteBayes
    };
})(typeof window !== 'undefined' ? window : globalThis);
