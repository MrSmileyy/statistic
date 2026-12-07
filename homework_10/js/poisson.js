(() => {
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

    const expPdf = (t, lambda) => (t < 0 ? 0 : lambda * Math.exp(-lambda * t));

    const erlangPdf = (t, k, lambda) => {
        if (t < 0) return 0;
        if (t === 0) return k === 1 ? lambda : 0;
        return Math.exp(k * Math.log(lambda) + (k - 1) * Math.log(t) - lambda * t - lgamma(k));
    };

    const poissonPmf = (n, mu) => {
        if (n < 0) return 0;
        if (mu <= 0) return n === 0 ? 1 : 0;
        if (n === 0) return Math.exp(-mu);
        return Math.exp(-mu + n * Math.log(mu) - lgamma(n + 1));
    };

    const meanAndVar = (arr) => {
        const n = arr.length;
        if (n === 0) return { mean: 0, variance: 0 };
        let mean = 0;
        let m2 = 0;
        for (let i = 0; i < n; i++) {
            const d = arr[i] - mean;
            mean += d / (i + 1);
            m2 += d * (arr[i] - mean);
        }
        return { mean, variance: n > 1 ? m2 / (n - 1) : 0 };
    };

    const simulate = ({ lambda, T, k, numRuns }) => {
        const lam = Math.max(0.1, Math.min(20, Number(lambda)));
        const horizon = Math.max(1, Math.min(100, Number(T)));
        const kIdx = Math.max(1, Math.min(25, Math.floor(k)));
        const M = Math.max(50, Math.min(6000, Math.floor(numRuns)));
        const fixedInterCount = Math.max(kIdx, 4);

        const maxSavedPaths = Math.min(15, M);
        const paths = [];
        const interarrivals = [];
        const arrivalSk = new Array(M);
        const countsNT = new Array(M);

        for (let r = 0; r < M; r++) {
            let t = 0;
            let countInHorizon = 0;
            let arrivalCount = 0;
            let pathT = null;
            let pathN = null;

            if (r < maxSavedPaths) {
                pathT = [0];
                pathN = [0];
            }

            while (t <= horizon || arrivalCount < fixedInterCount) {
                let u = Math.random();
                if (u >= 1) u = 1 - 1e-12;
                const tau = -Math.log(1 - u) / lam;
                t += tau;
                arrivalCount += 1;

                if (arrivalCount <= fixedInterCount) {
                    interarrivals.push(tau);
                }
                if (arrivalCount === kIdx) {
                    arrivalSk[r] = t;
                }
                if (t <= horizon) {
                    countInHorizon += 1;
                    if (pathT) {
                        pathT.push(t, t);
                        pathN.push(countInHorizon - 1, countInHorizon);
                    }
                }
            }

            if (pathT) {
                pathT.push(horizon);
                pathN.push(countInHorizon);
                paths.push({ t: pathT, n: pathN });
            }
            countsNT[r] = countInHorizon;
        }

        const tauStats = meanAndVar(interarrivals);
        const skStats = meanAndVar(arrivalSk);
        const ntStats = meanAndVar(countsNT);

        // Theoretical curves for plotting
        const maxTauPlot = Math.max(5 / lam, tauStats.mean * 4.5);
        const tauGrid = [];
        const tauTheoPdf = [];
        for (let i = 0; i <= 120; i++) {
            const x = (maxTauPlot * i) / 120;
            tauGrid.push(x);
            tauTheoPdf.push(expPdf(x, lam));
        }

        const skMaxVal = Math.max(...arrivalSk, (kIdx + 4 * Math.sqrt(kIdx)) / lam);
        const skGrid = [];
        const skTheoPdf = [];
        for (let i = 0; i <= 140; i++) {
            const x = (skMaxVal * i) / 140;
            skGrid.push(x);
            skTheoPdf.push(erlangPdf(x, kIdx, lam));
        }

        const maxCount = Math.max(...countsNT, Math.ceil(lam * horizon + 4 * Math.sqrt(lam * horizon)));
        const minCount = Math.max(0, Math.floor(lam * horizon - 4 * Math.sqrt(lam * horizon)));
        const freqMap = new Map();
        for (let i = 0; i < M; i++) {
            freqMap.set(countsNT[i], (freqMap.get(countsNT[i]) || 0) + 1);
        }
        const countSupport = [];
        const countEmpPmf = [];
        const countTheoPmf = [];
        for (let n = minCount; n <= maxCount; n++) {
            countSupport.push(n);
            countEmpPmf.push((freqMap.get(n) || 0) / M);
            countTheoPmf.push(poissonPmf(n, lam * horizon));
        }

        return {
            lambda: lam,
            T: horizon,
            k: kIdx,
            numRuns: M,
            paths,
            interarrivals,
            arrivalSk,
            countsNT,
            tauEmpMean: tauStats.mean,
            tauEmpVar: tauStats.variance,
            tauTheoMean: 1 / lam,
            tauTheoVar: 1 / (lam * lam),
            skEmpMean: skStats.mean,
            skEmpVar: skStats.variance,
            skTheoMean: kIdx / lam,
            skTheoVar: kIdx / (lam * lam),
            ntEmpMean: ntStats.mean,
            ntEmpVar: ntStats.variance,
            ntTheoMean: lam * horizon,
            ntTheoVar: lam * horizon,
            tauGrid,
            tauTheoPdf,
            skGrid,
            skTheoPdf,
            countSupport,
            countEmpPmf,
            countTheoPmf
        };
    };

    window.PoissonEngine = {
        simulate,
        expPdf,
        erlangPdf,
        poissonPmf,
        lgamma
    };
})();
