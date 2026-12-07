(() => {
    const generateVectorPair = (preset, dim) => {
        const n = Math.max(2, Math.min(30, Math.floor(dim || 6)));
        const x = [];
        const y = [];

        if (preset === 'parallel') {
            for (let i = 0; i < n; i++) {
                const v = i + 1;
                x.push(v);
                y.push(2.5 * v);
            }
        } else if (preset === 'orthogonal') {
            for (let i = 0; i < n; i++) {
                if (i % 2 === 0 && i + 1 < n) {
                    x.push(1, 1);
                    y.push(1, -1);
                } else if (i % 2 === 0) {
                    x.push(1);
                    y.push(0);
                }
            }
        } else if (preset === 'centered_corr') {
            for (let i = 0; i < n; i++) {
                const xi = Number((10 + i * 1.5 + (Math.random() - 0.5) * 2).toFixed(2));
                const yi = Number((5 + 0.8 * xi + (Math.random() - 0.5) * 1.5).toFixed(2));
                x.push(xi);
                y.push(yi);
            }
        } else if (preset === 'sparse_spike') {
            for (let i = 0; i < n; i++) {
                x.push(i === 0 ? 5.0 : 0.4);
                y.push(i === 0 ? 4.0 : 0.3);
            }
        } else {
            // random
            for (let i = 0; i < n; i++) {
                x.push(Number(((Math.random() - 0.5) * 8).toFixed(2)));
                y.push(Number(((Math.random() - 0.5) * 8).toFixed(2)));
            }
        }
        return { x, y };
    };

    const parseVector = (str) => String(str || '')
        .split(/[\s,;]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map(Number)
        .filter(Number.isFinite);

    const lpNorm = (vec, p) => {
        let sum = 0;
        for (let i = 0; i < vec.length; i++) {
            sum += Math.pow(Math.abs(vec[i]), p);
        }
        return Math.pow(sum, 1 / p);
    };

    const analyze = ({ x, y, p }) => {
        if (!x || !y || x.length === 0 || x.length !== y.length) {
            throw new Error('Vectors x and y must be non-empty and have equal length.');
        }
        const n = x.length;
        const pVal = Math.max(1.05, Math.min(20, Number(p) || 2.0));
        const qVal = pVal / (pVal - 1);

        let dot = 0;
        let absDot = 0;
        let sumX = 0;
        let sumY = 0;
        let sumSqX = 0;
        let sumSqY = 0;

        for (let i = 0; i < n; i++) {
            dot += x[i] * y[i];
            absDot += Math.abs(x[i] * y[i]);
            sumX += x[i];
            sumY += y[i];
            sumSqX += x[i] * x[i];
            sumSqY += y[i] * y[i];
        }

        const norm2X = Math.sqrt(sumSqX);
        const norm2Y = Math.sqrt(sumSqY);
        const csBound = norm2X * norm2Y;
        const absDotVal = Math.abs(dot);
        const csRatio = csBound > 0 ? Math.min(1, absDotVal / csBound) : 0;

        const normPX = lpNorm(x, pVal);
        const normQY = lpNorm(y, qVal);
        const holderBound = normPX * normQY;
        const holderRatio = holderBound > 0 ? Math.min(1, absDot / holderBound) : 0;

        // Centered vectors u = x - mean(x), v = y - mean(y) -> Pearson r
        const meanX = sumX / n;
        const meanY = sumY / n;
        const u = x.map((xi) => xi - meanX);
        const v = y.map((yi) => yi - meanY);
        let dotUV = 0;
        let sqU = 0;
        let sqV = 0;
        for (let i = 0; i < n; i++) {
            dotUV += u[i] * v[i];
            sqU += u[i] * u[i];
            sqV += v[i] * v[i];
        }
        const normU = Math.sqrt(sqU);
        const normV = Math.sqrt(sqV);
        const pearsonR = normU > 0 && normV > 0 ? Math.max(-1, Math.min(1, dotUV / (normU * normV))) : 0;
        const thetaDeg = csBound > 0 ? (Math.acos(Math.max(-1, Math.min(1, dot / csBound))) * 180) / Math.PI : 90;

        // Quadratic Q(t) = ||x + t y||_2^2 = sumSqX + 2 t dot + t^2 sumSqY >= 0
        const tStar = sumSqY > 0 ? -dot / sumSqY : 0;
        const qMin = sumSqX + 2 * tStar * dot + tStar * tStar * sumSqY;
        const tRadius = Math.max(2, Math.abs(tStar) * 2.2);
        const tGrid = [];
        const qGrid = [];
        for (let i = 0; i <= 100; i++) {
            const tv = (tStar - tRadius) + (2 * tRadius * i) / 100;
            tGrid.push(tv);
            qGrid.push(sumSqX + 2 * tv * dot + tv * tv * sumSqY);
        }

        // Young's Inequality illustration for normalized scalars a = |x_0|/||x||_p, b = |y_0|/||y||_q (or positive pair)
        const aSample = normPX > 0 ? Math.max(0.2, Math.abs(x[0]) / normPX + 0.6) : 1.1;
        const bSample = normQY > 0 ? Math.max(0.2, Math.abs(y[0]) / normQY + 0.5) : 0.9;
        const maxU = Math.max(aSample, Math.pow(bSample, qVal - 1)) * 1.25;
        const youngU = [];
        const youngCurveY = [];
        for (let i = 0; i <= 100; i++) {
            const uv = (maxU * i) / 100;
            youngU.push(uv);
            youngCurveY.push(Math.pow(uv, pVal - 1));
        }

        // Holder tightness across p in [1.1, 10]
        const pSweep = [];
        const holderBoundSweep = [];
        const absDotSweep = [];
        for (let i = 0; i <= 40; i++) {
            const pv = 1.1 + (8.9 * i) / 40;
            const qv = pv / (pv - 1);
            pSweep.push(pv);
            holderBoundSweep.push(lpNorm(x, pv) * lpNorm(y, qv));
            absDotSweep.push(absDot);
        }

        return {
            n,
            x,
            y,
            p: pVal,
            q: qVal,
            dot,
            absDot,
            absDotVal,
            norm2X,
            norm2Y,
            csBound,
            csRatio,
            normPX,
            normQY,
            holderBound,
            holderRatio,
            pearsonR,
            thetaDeg,
            u,
            v,
            normU,
            normV,
            tStar,
            qMin,
            tGrid,
            qGrid,
            aSample,
            bSample,
            youngU,
            youngCurveY,
            pSweep,
            holderBoundSweep,
            absDotSweep
        };
    };

    window.InequalitiesEngine = {
        generateVectorPair,
        parseVector,
        lpNorm,
        analyze
    };
})();
