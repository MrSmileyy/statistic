(() => {
    const randn = () => {
        let u = 0;
        let v = 0;
        while (u === 0) u = Math.random();
        while (v === 0) v = Math.random();
        return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    };

    const erfApprox = (x) => {
        const sign = x < 0 ? -1 : 1;
        const ax = Math.abs(x);
        const t = 1 / (1 + 0.3275911 * ax);
        const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
        return sign * y;
    };

    const normCdf = (x) => 0.5 * (1 + erfApprox(x / Math.SQRT2));
    const normPdf = (x) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);

    const SEQUENCES = {
        uniform_mean: {
            id: 'uniform_mean',
            name: 'Sample Mean of Uniform(0,1) -> 0.5',
            formula: 'X_n = (1/n) sum_{i=1}^n U_i,  U_i ~ Uniform(0,1)',
            targetLabel: 'X = 0.5',
            l2: true,
            as: true,
            prob: true,
            dist: true,
            notes: 'Classic LLN benchmark: bounded variance sigma^2 = 1/12 guarantees L^2 convergence (MSE = 1/(12n) -> 0), almost sure convergence (SLLN), convergence in probability (WLLN), and convergence in distribution.',
            theoreticalMse: (n) => 1 / (12 * n),
            targetCdf: (x) => (x < 0.5 ? 0 : 1)
        },
        typewriter: {
            id: 'typewriter',
            name: 'Typewriter Sequence (L2 & P, NOT a.s.)',
            formula: 'X_n = 1_{I_n}(U),  I_n = [j/2^m, (j+1)/2^m),  m=floor(log2 n), j=n-2^m',
            targetLabel: 'X = 0',
            l2: true,
            as: false,
            prob: true,
            dist: true,
            notes: 'Canonical counterexample proving L^2 and P do NOT imply almost sure convergence: P(|X_n| > eps) = E[X_n^2] = 2^(-floor(log2 n)) -> 0, yet every sample path U in [0,1) hits 1 infinitely often.',
            theoreticalMse: (n) => Math.pow(2, -Math.floor(Math.log2(n))),
            targetCdf: (x) => (x < 0 ? 0 : 1)
        },
        rare_spike: {
            id: 'rare_spike',
            name: 'Rare Growing Spike (a.s. & P, NOT L2)',
            formula: 'P(X_n = n) = 1/n^2,  P(X_n = 0) = 1 - 1/n^2 (independent)',
            targetLabel: 'X = 0',
            l2: false,
            as: true,
            prob: true,
            dist: true,
            notes: 'Canonical counterexample proving a.s. does NOT imply L^2: sum 1/n^2 < infinity gives X_n -> 0 a.s. by Borel-Cantelli, yet E[X_n^2] = n^2 * (1/n^2) = 1 does not vanish.',
            theoreticalMse: () => 1.0,
            targetCdf: (x) => (x < 0 ? 0 : 1)
        },
        alternating_normal: {
            id: 'alternating_normal',
            name: 'Alternating Normal (-1)^n Z vs Z (Dist only)',
            formula: 'X_n = (-1)^n Z,  Target X = Z ~ N(0, 1)',
            l2: false,
            as: false,
            prob: false,
            dist: true,
            notes: 'Canonical counterexample proving convergence in distribution does NOT imply convergence in probability: X_n has the exact N(0,1) CDF for every n, yet |X_n - X| = 2|Z| on odd n never shrinks.',
            theoreticalMse: (n) => (n % 2 === 0 ? 0 : 4),
            targetCdf: normCdf
        },
        cauchy_mean: {
            id: 'cauchy_mean',
            name: 'Sample Mean of Cauchy(0,1) (Fails LLN)',
            formula: 'X_n = (1/n) sum_{i=1}^n C_i,  C_i ~ Cauchy(0,1)',
            targetLabel: 'X = 0 (Candidate)',
            l2: false,
            as: false,
            prob: false,
            dist: false,
            notes: 'Heavy-tailed warning: Cauchy(0,1) has undefined mean and infinite variance. By stability of the Cauchy law, the sample mean X_bar_n has the exact same Cauchy(0,1) distribution for every n — it never concentrates!',
            theoreticalMse: () => null,
            targetCdf: (x) => 0.5 + Math.atan(x) / Math.PI
        }
    };

    const simulateSequence = (seqId, maxN, numTraj, eps) => {
        const meta = SEQUENCES[seqId] || SEQUENCES.uniform_mean;
        const nMax = Math.max(10, Math.min(1000, Math.floor(maxN)));
        const M = Math.max(20, Math.min(2000, Math.floor(numTraj)));
        const epsilon = Math.max(0.01, Math.min(1.0, Number(eps)));

        const probTail = new Float64Array(nMax);
        const mseEmp = new Float64Array(nMax);
        const mseTheo = new Float64Array(nMax);
        const nValues = new Int32Array(nMax);

        const maxSavedTraj = Math.min(15, M);
        const samplePaths = Array.from({ length: maxSavedTraj }, () => new Float64Array(nMax));
        const finalValues = new Float64Array(M);
        const tailStart = Math.max(1, Math.floor(nMax / 2));
        let tailViolations = 0;

        for (let n = 1; n <= nMax; n++) {
            nValues[n - 1] = n;
            const tm = meta.theoreticalMse(n);
            mseTheo[n - 1] = tm === null ? NaN : tm;
        }

        for (let t = 0; t < M; t++) {
            let runningSum = 0;
            const uConst = Math.random();
            const zConst = randn();
            let violatedTail = false;

            for (let n = 1; n <= nMax; n++) {
                let x = 0;
                let target = 0;

                if (seqId === 'uniform_mean') {
                    runningSum += Math.random();
                    x = runningSum / n;
                    target = 0.5;
                } else if (seqId === 'typewriter') {
                    const m = Math.floor(Math.log2(n));
                    const j = n - (1 << m);
                    const width = 1 / (1 << m);
                    const lo = j * width;
                    const hi = (j + 1) * width;
                    x = uConst >= lo && uConst < hi ? 1 : 0;
                    target = 0;
                } else if (seqId === 'rare_spike') {
                    x = Math.random() < 1 / (n * n) ? n : 0;
                    target = 0;
                } else if (seqId === 'alternating_normal') {
                    x = (n % 2 === 0 ? 1 : -1) * zConst;
                    target = zConst;
                } else if (seqId === 'cauchy_mean') {
                    let u = Math.random();
                    if (u < 1e-6) u = 1e-6;
                    if (u > 1 - 1e-6) u = 1 - 1e-6;
                    runningSum += Math.tan(Math.PI * (u - 0.5));
                    x = runningSum / n;
                    target = 0;
                }

                const diff = x - target;
                const absDiff = Math.abs(diff);

                if (absDiff > epsilon) {
                    probTail[n - 1] += 1;
                    if (n >= tailStart) {
                        violatedTail = true;
                    }
                }
                mseEmp[n - 1] += diff * diff;

                if (t < maxSavedTraj) {
                    samplePaths[t][n - 1] = x;
                }
                if (n === nMax) {
                    finalValues[t] = x;
                }
            }

            if (violatedTail) {
                tailViolations += 1;
            }
        }

        for (let i = 0; i < nMax; i++) {
            probTail[i] /= M;
            mseEmp[i] /= M;
        }

        // Empirical CDF vs Target CDF
        const sortedFinal = Array.from(finalValues).sort((a, b) => a - b);
        let minGrid = sortedFinal[0];
        let maxGrid = sortedFinal[sortedFinal.length - 1];
        if (seqId === 'cauchy_mean') {
            minGrid = Math.max(-8, minGrid);
            maxGrid = Math.min(8, maxGrid);
        }
        if (Math.abs(maxGrid - minGrid) < 0.5) {
            const center = 0.5 * (minGrid + maxGrid);
            minGrid = center - 0.6;
            maxGrid = center + 0.6;
        } else {
            const pad = 0.1 * (maxGrid - minGrid);
            minGrid -= pad;
            maxGrid += pad;
        }

        const gridCount = 160;
        const cdfX = [];
        const cdfEmp = [];
        const cdfTarget = [];
        let ksDist = 0;
        let ptr = 0;

        for (let g = 0; g < gridCount; g++) {
            const xv = minGrid + ((maxGrid - minGrid) * g) / (gridCount - 1);
            while (ptr < sortedFinal.length && sortedFinal[ptr] <= xv) {
                ptr += 1;
            }
            const fEmp = ptr / sortedFinal.length;
            const fTheo = meta.targetCdf(xv);
            cdfX.push(xv);
            cdfEmp.push(fEmp);
            cdfTarget.push(fTheo);
            const d = Math.abs(fEmp - fTheo);
            if (d > ksDist) ksDist = d;
        }

        return {
            meta,
            maxN: nMax,
            numTraj: M,
            eps: epsilon,
            nValues: Array.from(nValues),
            samplePaths: samplePaths.map((arr) => Array.from(arr)),
            probTail: Array.from(probTail),
            mseEmp: Array.from(mseEmp),
            mseTheo: Array.from(mseTheo),
            asTailViolationRate: tailViolations / M,
            finalProbTail: probTail[nMax - 1],
            finalMseEmp: mseEmp[nMax - 1],
            cdfX,
            cdfEmp,
            cdfTarget,
            ksDist
        };
    };

    const drawUnitVarianceVar = (dist) => {
        if (dist === 'uniform_std') {
            return (Math.random() - 0.5) * Math.sqrt(12);
        }
        if (dist === 'rademacher') {
            return Math.random() < 0.5 ? -1 : 1;
        }
        if (dist === 'exp_std') {
            let u = Math.random();
            if (u >= 1) u = 1 - 1e-12;
            return -Math.log(1 - u) - 1;
        }
        return randn();
    };

    const sampleStdDev = (arr) => {
        const n = arr.length;
        if (n < 2) return 0;
        let mean = 0;
        let m2 = 0;
        for (let i = 0; i < n; i++) {
            const delta = arr[i] - mean;
            mean += delta / (i + 1);
            m2 += delta * (arr[i] - mean);
        }
        return Math.sqrt(m2 / (n - 1));
    };

    const simulateScaling = ({ maxN, numTrials, alpha, rho, dist }) => {
        const nMax = Math.max(20, Math.min(2000, Math.floor(maxN)));
        const M = Math.max(50, Math.min(5000, Math.floor(numTrials)));
        const aExp = Math.max(0.1, Math.min(1.0, Number(alpha)));
        const corr = Math.max(0.0, Math.min(0.85, Number(rho)));

        // Build roughly 20 evaluation grid points up to nMax
        const gridSet = new Set();
        const steps = 20;
        for (let i = 1; i <= steps; i++) {
            const val = Math.max(5, Math.round((nMax * i) / steps));
            gridSet.add(val);
        }
        gridSet.add(nMax);
        const nGrid = Array.from(gridSet).sort((a, b) => a - b);
        const gLen = nGrid.length;

        const sumsAtGrid = Array.from({ length: gLen }, () => new Float64Array(M));
        const sqrtRho = Math.sqrt(corr);
        const sqrtOneMinusRho = Math.sqrt(1 - corr);

        for (let t = 0; t < M; t++) {
            const z0 = corr > 0 ? drawUnitVarianceVar(dist) : 0;
            let sn = 0;
            let gIdx = 0;

            for (let n = 1; n <= nMax; n++) {
                const zi = drawUnitVarianceVar(dist);
                const xi = corr > 0 ? sqrtRho * z0 + sqrtOneMinusRho * zi : zi;
                sn += xi;

                if (gIdx < gLen && n === nGrid[gIdx]) {
                    sumsAtGrid[gIdx][t] = sn;
                    gIdx += 1;
                }
            }
        }

        const sdAlphaEmp = [];
        const sdSqrtEmp = [];
        const sdMeanEmp = [];
        const sdAlphaTheo = [];
        const varSnEmp = [];
        const varSnTheoIndep = [];
        const varSnTheoCorr = [];
        const seIndepTheo = [];
        const seCorrTheo = [];
        const seEmp = [];

        for (let g = 0; g < gLen; g++) {
            const n = nGrid[g];
            const sums = sumsAtGrid[g];
            const sdSn = sampleStdDev(sums);
            const varSn = sdSn * sdSn;

            sdAlphaEmp.push(sdSn / Math.pow(n, aExp));
            sdSqrtEmp.push(sdSn / Math.sqrt(n));
            sdMeanEmp.push(sdSn / n);
            seEmp.push(sdSn / n);
            varSnEmp.push(varSn);

            const varTheo = n + n * (n - 1) * corr;
            varSnTheoIndep.push(n);
            varSnTheoCorr.push(varTheo);
            sdAlphaTheo.push(Math.sqrt(varTheo) / Math.pow(n, aExp));
            seIndepTheo.push(1 / Math.sqrt(n));
            seCorrTheo.push(Math.sqrt(corr + (1 - corr) / n));
        }

        const finalSums = sumsAtGrid[gLen - 1];
        const standardizedSqrtN = new Array(M);
        const denom = Math.sqrt(nMax);
        for (let t = 0; t < M; t++) {
            standardizedSqrtN[t] = finalSums[t] / denom;
        }

        return {
            maxN: nMax,
            numTrials: M,
            alpha: aExp,
            rho: corr,
            dist,
            nGrid,
            sdAlphaEmp,
            sdAlphaTheo,
            sdSqrtEmp,
            sdMeanEmp,
            varSnEmp,
            varSnTheoIndep,
            varSnTheoCorr,
            seIndepTheo,
            seCorrTheo,
            seEmp,
            standardizedSqrtN,
            finalSdAlphaEmp: sdAlphaEmp[gLen - 1],
            finalSdSqrtTheo: Math.sqrt(1 + (nMax - 1) * corr),
            finalSeIndepTheo: seIndepTheo[gLen - 1],
            finalSeCorrTheo: seCorrTheo[gLen - 1],
            normPdf
        };
    };

    window.ConvergenceEngine = {
        SEQUENCES,
        simulateSequence,
        simulateScaling,
        normPdf,
        normCdf
    };
})();
