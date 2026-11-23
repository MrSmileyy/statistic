(function (root) {
    const SQRT2PI = Math.sqrt(2 * Math.PI);

    function createRng(seed) {
        let a = (seed >>> 0) || 1;
        return function () {
            a |= 0;
            a = (a + 0x6D2B79F5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            const u = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
            return u <= 0 ? 1e-12 : u;
        };
    }

    function randn(rng) {
        const u1 = rng();
        const u2 = rng();
        return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    }

    function normalPdf(z) {
        return Math.exp(-0.5 * z * z) / SQRT2PI;
    }

    // Abramowitz & Stegun 7.1.26 approximation (max error ~ 1.5e-7)
    function normalCdf(z) {
        const sign = z < 0 ? -1 : 1;
        const x = Math.abs(z) / Math.SQRT2;
        const t = 1 / (1 + 0.3275911 * x);
        const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-x * x);
        return 0.5 * (1 + sign * y);
    }

    function getScenarios(rho = 0.3) {
        const pBern = 0.35;
        const sdBern = Math.sqrt(pBern * (1 - pBern));
        const corrActive = rho > 0;

        return {
            iid_bernoulli: {
                key: 'iid_bernoulli',
                name: 'i.i.d. Sample Mean — Bernoulli(p = 0.35)',
                formula: 'X̄_n = (1/n) Σ B_i,  B_i ~ Bern(0.35),  μ = 0.35, σ ≈ 0.4770',
                limitLabel: 'X = μ = 0.35',
                target: pBern,
                sigma: sdBern,
                isSampleMean: true,
                holds: { as: true, l2: true, prob: true, dist: true },
                distLabel: 'Standardized Z_n = √n(X̄_n - μ)/σ → N(0, 1) (CLT)',
                notes: 'All four modes hold: SLLN gives a.s. convergence, finite variance gives L² and WLLN (in probability), and CLT gives N(0, 1) after √n rescaling.'
            },
            iid_exp: {
                key: 'iid_exp',
                name: 'i.i.d. Sample Mean — Exponential(λ = 1)',
                formula: 'X̄_n = (1/n) Σ E_i,  E_i ~ Exp(1),  μ = 1.0, σ = 1.0',
                limitLabel: 'X = μ = 1.0',
                target: 1.0,
                sigma: 1.0,
                isSampleMean: true,
                holds: { as: true, l2: true, prob: true, dist: true },
                distLabel: 'Standardized Z_n = √n(X̄_n - 1) → N(0, 1) (CLT)',
                notes: 'Even though Exp(1) is strongly right-skewed, √n(X̄_n - μ)/σ converges in distribution to symmetric N(0, 1) as n grows.'
            },
            typewriter: {
                key: 'typewriter',
                name: 'Typewriter Sequence — P & L² Hold, a.s. Fails',
                formula: 'X_n = 1_{I_n}(U),  U ~ Unif(0,1),  I_n dyadic intervals, X = 0',
                limitLabel: 'X = 0',
                target: 0,
                sigma: 1.0,
                isSampleMean: false,
                holds: { as: false, l2: true, prob: true, dist: true },
                distLabel: 'X_n → 0 in distribution (P(X_n = 1) = 2^{-k} → 0)',
                notes: 'Classic counterexample showing L² and P do NOT imply a.s.: E[X_n²] = 2^{-k} → 0, yet every single sample path jumps to 1 infinitely often.'
            },
            rare_spike: {
                key: 'rare_spike',
                name: 'Rare Giant Spike — a.s. & P Hold, L² Fails',
                formula: 'X_n = n · 1_{U_n < 1/n²},  indep. U_n ~ Unif(0,1), X = 0',
                limitLabel: 'X = 0',
                target: 0,
                sigma: 1.0,
                isSampleMean: false,
                holds: { as: true, l2: false, prob: true, dist: true },
                distLabel: 'X_n → 0 in distribution (spike prob 1/n² → 0)',
                notes: 'Counterexample showing a.s. does NOT imply L²: since Σ 1/n² = π²/6 < ∞, Borel-Cantelli guarantees X_n → 0 a.s., yet E[X_n²] = n²(1/n²) = 1 ↛ 0.'
            },
            sign_flip: {
                key: 'sign_flip',
                name: 'Alternating Sign — Only Dist. Holds (d)',
                formula: 'X_n = (-1)^n Z,  Z ~ N(0, 1),  candidate limit X = Z',
                limitLabel: 'X = Z ~ N(0,1)',
                target: 0,
                sigma: 1.0,
                isSampleMean: false,
                holds: { as: false, l2: false, prob: false, dist: true },
                distLabel: 'F_{X_n}(x) = Φ(x) for every n (exact equality in dist.)',
                notes: 'Counterexample showing d does NOT imply P, L², or a.s.: X_n has the exact same N(0, 1) distribution as Z for every n, yet |X_n - Z| = 2|Z| on odd n.'
            },
            correlated: {
                key: 'correlated',
                name: 'Equicorrelated Mean (Cov = ρ) — Breaks 1/√n & LLN',
                formula: 'Y_i = √ρ·C + √(1-ρ)·E_i,  Var(Ȳ_n) = (1-ρ)/n + ρ → ρ',
                limitLabel: 'μ = 0 (broken if ρ > 0)',
                target: 0,
                sigma: 1.0,
                isSampleMean: true,
                holds: {
                    as: !corrActive,
                    l2: !corrActive,
                    prob: !corrActive,
                    dist: !corrActive
                },
                distLabel: corrActive
                    ? '√n · Ȳ_n diverges (Var = 1 + (n-1)ρ → ∞); Ȳ_n → √ρ·C'
                    : 'At ρ = 0, reduces to i.i.d. N(0, 1) sample mean',
                notes: 'Shared factor C creates pairwise correlation ρ. Variance of Ȳ_n hits an irreducible floor ρ instead of decaying at 1/n, destroying convergence to μ = 0 and √n CLT scaling.'
            }
        };
    }

    function computeTheoreticalPoint(scenarioKey, n, eps, rho) {
        const sc = getScenarios(rho)[scenarioKey];
        if (scenarioKey === 'iid_bernoulli' || scenarioKey === 'iid_exp') {
            const mse = (sc.sigma * sc.sigma) / n;
            const cheb = Math.min(1, mse / (eps * eps));
            return { mse, probExceed: cheb, probLabel: 'Chebyshev bound' };
        }
        if (scenarioKey === 'typewriter') {
            const k = Math.floor(Math.log2(n));
            const p = Math.pow(2, -k);
            return { mse: p, probExceed: eps < 1 ? p : 0, probLabel: 'Exact P(|X_n| > ε)' };
        }
        if (scenarioKey === 'rare_spike') {
            const p = 1 / (n * n);
            return { mse: 1.0, probExceed: n > eps ? p : 0, probLabel: 'Exact P(|X_n| > ε)' };
        }
        if (scenarioKey === 'sign_flip') {
            if (n % 2 === 0) {
                return { mse: 0, probExceed: 0, probLabel: 'Exact P(|X_n - Z| > ε)' };
            }
            const prob = 2 * (1 - normalCdf(eps / 2));
            return { mse: 4.0, probExceed: prob, probLabel: 'Exact P(|X_n - Z| > ε)' };
        }
        // correlated
        const v = (1 - rho) / n + rho;
        const sd = Math.sqrt(Math.max(1e-12, v));
        const prob = 2 * (1 - normalCdf(eps / sd));
        return { mse: v, probExceed: prob, probLabel: 'Exact P(|Ȳ_n| > ε)' };
    }

    function buildSampleGrid(maxN, targetPoints = 140) {
        if (maxN <= targetPoints) {
            const arr = [];
            for (let i = 1; i <= maxN; i += 1) arr.push(i);
            return arr;
        }
        const set = new Set([1, maxN]);
        for (let i = 0; i < targetPoints; i += 1) {
            const idx = Math.max(1, Math.min(maxN, Math.round(1 + (i / (targetPoints - 1)) * (maxN - 1))));
            set.add(idx);
        }
        return Array.from(set).sort((a, b) => a - b);
    }

    function computeEmpiricalCdf(values, gridX) {
        const sorted = values.slice().sort((a, b) => a - b);
        const m = sorted.length;
        const y = new Array(gridX.length);
        let ptr = 0;
        for (let i = 0; i < gridX.length; i += 1) {
            const x = gridX[i];
            while (ptr < m && sorted[ptr] <= x) ptr += 1;
            y[i] = ptr / m;
        }
        return y;
    }

    function computeKsDistance(values, cdfFn) {
        const sorted = values.slice().sort((a, b) => a - b);
        const m = sorted.length;
        let maxDiff = 0;
        for (let i = 0; i < m; i += 1) {
            const fVal = cdfFn(sorted[i]);
            const d1 = Math.abs((i + 1) / m - fVal);
            const d2 = Math.abs(i / m - fVal);
            if (d1 > maxDiff) maxDiff = d1;
            if (d2 > maxDiff) maxDiff = d2;
        }
        return maxDiff;
    }

    function simulate({
        scenarioKey = 'iid_bernoulli',
        maxN = 300,
        numPaths = 300,
        eps = 0.1,
        rho = 0.3,
        seed = 2026
    } = {}) {
        const scenarios = getScenarios(rho);
        const scenario = scenarios[scenarioKey] || scenarios.iid_bernoulli;
        const rng = createRng(seed);

        const gridN = buildSampleGrid(maxN, 140);
        const gridLookup = new Int32Array(maxN + 1).fill(-1);
        gridN.forEach((nVal, idx) => {
            gridLookup[nVal] = idx;
        });

        const gLen = gridN.length;
        const exceedCounts = new Int32Array(gLen);
        const sqErrSums = new Float64Array(gLen);
        const valSums = new Float64Array(gLen);
        const valSqSums = new Float64Array(gLen);

        const numShownPaths = Math.min(16, numPaths);
        const samplePaths = Array.from({ length: numShownPaths }, () => new Array(gLen));
        const finalValues = new Array(numPaths);
        const finalDiffs = new Array(numPaths);
        const tailStart = Math.max(1, Math.floor(maxN / 2));

        let tailSupSum = 0;
        let tailSupExceedCount = 0;

        // Rescaling regimes at grid points (specifically for sample-mean behaviors or reference i.i.d.)
        const scaleSqSumsA0 = new Float64Array(gLen);   // n^0 * (X_n - target)
        const scaleSqSumsA05 = new Float64Array(gLen);  // n^0.5 * (X_n - target)
        const scaleSqSumsA085 = new Float64Array(gLen); // n^0.85 * (X_n - target)

        for (let m = 0; m < numPaths; m += 1) {
            let sum = 0;
            let tailSup = 0;
            const uConst = rng();
            const zConst = randn(rng);
            const cCommon = randn(rng);
            const targetPath = scenarioKey === 'sign_flip' ? zConst : scenario.target;

            for (let n = 1; n <= maxN; n += 1) {
                let val = 0;
                if (scenarioKey === 'iid_bernoulli') {
                    sum += rng() < 0.35 ? 1 : 0;
                    val = sum / n;
                } else if (scenarioKey === 'iid_exp') {
                    sum += -Math.log(rng());
                    val = sum / n;
                } else if (scenarioKey === 'typewriter') {
                    const k = Math.floor(Math.log2(n));
                    const pow2k = Math.pow(2, k);
                    const j = n - pow2k;
                    const left = j / pow2k;
                    const right = (j + 1) / pow2k;
                    val = uConst >= left && uConst < right ? 1 : 0;
                } else if (scenarioKey === 'rare_spike') {
                    val = rng() < 1 / (n * n) ? n : 0;
                } else if (scenarioKey === 'sign_flip') {
                    val = (n % 2 === 0 ? 1 : -1) * zConst;
                } else {
                    // correlated equicorrelated mean
                    sum += randn(rng);
                    val = Math.sqrt(rho) * cCommon + Math.sqrt(1 - rho) * (sum / n);
                }

                const err = Math.abs(val - targetPath);
                if (n >= tailStart && err > tailSup) {
                    tailSup = err;
                }

                const gIdx = gridLookup[n];
                if (gIdx !== -1) {
                    if (err > eps) exceedCounts[gIdx] += 1;
                    sqErrSums[gIdx] += err * err;
                    valSums[gIdx] += val;
                    valSqSums[gIdx] += val * val;

                    if (m < numShownPaths) {
                        samplePaths[m][gIdx] = val;
                    }

                    const dev = val - targetPath;
                    scaleSqSumsA0[gIdx] += dev * dev;
                    const s05 = Math.sqrt(n) * dev;
                    scaleSqSumsA05[gIdx] += s05 * s05;
                    const s085 = Math.pow(n, 0.85) * dev;
                    scaleSqSumsA085[gIdx] += s085 * s085;
                }

                if (n === maxN) {
                    finalValues[m] = val;
                    finalDiffs[m] = val - targetPath;
                }
            }

            tailSupSum += tailSup;
            if (tailSup > eps) tailSupExceedCount += 1;
        }

        const empProbExceed = new Array(gLen);
        const theoProbExceed = new Array(gLen);
        const empMse = new Array(gLen);
        const theoMse = new Array(gLen);
        const empSd = new Array(gLen);
        const scaleSdA0 = new Array(gLen);
        const scaleSdA05 = new Array(gLen);
        const scaleSdA085 = new Array(gLen);

        let theoProbLabel = 'Theoretical Bound';
        for (let i = 0; i < gLen; i += 1) {
            const nVal = gridN[i];
            empProbExceed[i] = exceedCounts[i] / numPaths;
            empMse[i] = sqErrSums[i] / numPaths;
            const meanVal = valSums[i] / numPaths;
            const variance = Math.max(0, valSqSums[i] / numPaths - meanVal * meanVal);
            empSd[i] = Math.sqrt(variance);

            scaleSdA0[i] = Math.sqrt(scaleSqSumsA0[i] / numPaths);
            scaleSdA05[i] = Math.sqrt(scaleSqSumsA05[i] / numPaths);
            scaleSdA085[i] = Math.sqrt(scaleSqSumsA085[i] / numPaths);

            const theo = computeTheoreticalPoint(scenarioKey, nVal, eps, rho);
            theoProbExceed[i] = theo.probExceed;
            theoMse[i] = theo.mse;
            theoProbLabel = theo.probLabel;
        }

        // Distribution diagnostics at maxN
        let distDiagnostics;
        if (scenario.isSampleMean) {
            const standardized = finalDiffs.map((d) => (Math.sqrt(maxN) * d) / scenario.sigma);
            const zGrid = [];
            for (let z = -3.8; z <= 3.801; z += 0.1) zGrid.push(+z.toFixed(2));
            const empCdf = computeEmpiricalCdf(standardized, zGrid);
            const theoCdf = zGrid.map((z) => normalCdf(z));
            const ksDist = computeKsDistance(standardized, normalCdf);
            distDiagnostics = {
                mode: 'clt',
                values: standardized,
                xGrid: zGrid,
                empCdf,
                theoCdf,
                ksDist,
                xTitle: 'Standardized Z_n = √n(X̄_n - μ)/σ'
            };
        } else if (scenarioKey === 'sign_flip') {
            const zGrid = [];
            for (let z = -3.8; z <= 3.801; z += 0.1) zGrid.push(+z.toFixed(2));
            const empCdf = computeEmpiricalCdf(finalValues, zGrid);
            const theoCdf = zGrid.map((z) => normalCdf(z));
            const ksDist = computeKsDistance(finalValues, normalCdf);
            distDiagnostics = {
                mode: 'exact_normal',
                values: finalValues,
                xGrid: zGrid,
                empCdf,
                theoCdf,
                ksDist,
                xTitle: 'X_n Value (Limiting CDF = Φ(x))'
            };
        } else {
            // Point mass at 0 (typewriter, rare_spike)
            const xGrid = [];
            for (let x = -0.5; x <= 1.501; x += 0.04) xGrid.push(+x.toFixed(2));
            const empCdf = computeEmpiricalCdf(finalValues, xGrid);
            const stepCdf = (x) => (x < 0 ? 0 : 1);
            const theoCdf = xGrid.map(stepCdf);
            const ksDist = computeKsDistance(finalValues, stepCdf);
            distDiagnostics = {
                mode: 'point_mass',
                values: finalValues,
                xGrid,
                empCdf,
                theoCdf,
                ksDist,
                xTitle: 'X_n Value (Limiting CDF = 1_{[0, ∞)})'
            };
        }

        // √n & Variance Additivity theoretical curve
        const nCurve = [5, 10, 20, 40, 80, 150, 300, 600, 1000];
        if (!nCurve.includes(maxN)) {
            nCurve.push(maxN);
            nCurve.sort((a, b) => a - b);
        }
        const sdIidTheo = nCurve.map((n) => scenario.sigma / Math.sqrt(n));
        const sdCorrTheo = nCurve.map((n) => scenario.sigma * Math.sqrt((1 - rho) / n + rho));
        const nEffCurve = nCurve.map((n) => n / (1 + (n - 1) * rho));

        return {
            scenario,
            maxN,
            numPaths,
            eps,
            rho,
            tailStart,
            gridN,
            samplePaths,
            empProbExceed,
            theoProbExceed,
            theoProbLabel,
            empMse,
            theoMse,
            empSd,
            tailSupMean: tailSupSum / numPaths,
            tailSupExceedFrac: tailSupExceedCount / numPaths,
            finalProbExceed: empProbExceed[gLen - 1],
            finalEmpMse: empMse[gLen - 1],
            finalTheoMse: theoMse[gLen - 1],
            finalEmpSd: empSd[gLen - 1],
            distDiagnostics,
            sqrtNData: {
                nCurve,
                sdIidTheo,
                sdCorrTheo,
                nEffCurve,
                nEffAtMaxN: maxN / (1 + (maxN - 1) * rho),
                scaleSdA0,
                scaleSdA05,
                scaleSdA085
            }
        };
    }

    root.ConvergenceEngine = {
        createRng,
        randn,
        normalPdf,
        normalCdf,
        getScenarios,
        computeTheoreticalPoint,
        simulate
    };
})(typeof window !== 'undefined' ? window : globalThis);
