(() => {
    const randn = () => {
        let u = 0;
        let v = 0;
        while (u === 0) u = Math.random();
        while (v === 0) v = Math.random();
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };

    const generateDataset = (preset, N, sigma) => {
        const n = Math.max(8, Math.min(250, Math.floor(N || 35)));
        const sd = Math.max(0, Math.min(5, Number(sigma) || 0.35));
        const pts = [];

        for (let i = 0; i < n; i++) {
            const frac = n > 1 ? i / (n - 1) : 0.5;
            let x = 0;
            let y = 0;
            if (preset === 'symmetric_parabola') {
                x = -3 + 6 * frac;
                y = 2 - x * x + randn() * sd;
            } else if (preset === 'monotonic_curve') {
                x = 4 * frac;
                y = 0.5 + 0.4 * x + 0.6 * x * x + randn() * sd;
            } else if (preset === 'pure_linear') {
                x = -2 + 5 * frac;
                y = 1 + 2 * x + randn() * sd;
            } else if (preset === 'projectile') {
                x = 2.04 * frac;
                y = 10 * x - 4.9 * x * x + randn() * sd;
            } else {
                x = -3 + 6 * frac;
                y = 2 - x * x + randn() * sd;
            }
            pts.push({ x: Number(x.toFixed(4)), y: Number(y.toFixed(4)) });
        }
        return pts;
    };

    const parsePoints = (text) => {
        const pts = [];
        const lines = String(text || '').split(/\r?\n/);
        for (const raw of lines) {
            const line = raw.trim();
            if (!line) continue;
            const parts = line.split(/[\s,;]+/).filter(Boolean);
            if (parts.length < 2) continue;
            const x = Number(parts[0]);
            const y = Number(parts[1]);
            if (Number.isFinite(x) && Number.isFinite(y)) {
                pts.push({ x, y });
            }
        }
        return pts;
    };

    const solveLinearSystem = (A, b) => {
        const m = b.length;
        const M = A.map((row, i) => [...row, b[i]]);

        for (let col = 0; col < m; col++) {
            let maxRow = col;
            for (let row = col + 1; row < m; row++) {
                if (Math.abs(M[row][col]) > Math.abs(M[maxRow][col])) {
                    maxRow = row;
                }
            }
            if (Math.abs(M[maxRow][col]) < 1e-12) {
                return null;
            }
            const tmp = M[col];
            M[col] = M[maxRow];
            M[maxRow] = tmp;

            const pivot = M[col][col];
            for (let j = col; j <= m; j++) {
                M[col][j] /= pivot;
            }
            for (let row = 0; row < m; row++) {
                if (row === col) continue;
                const factor = M[row][col];
                for (let j = col; j <= m; j++) {
                    M[row][j] -= factor * M[col][j];
                }
            }
        }
        return M.map((row) => row[m]);
    };

    const pearsonCorr = (arrA, arrB) => {
        const n = arrA.length;
        if (n < 2) return 0;
        let ma = 0;
        let mb = 0;
        for (let i = 0; i < n; i++) {
            ma += arrA[i];
            mb += arrB[i];
        }
        ma /= n;
        mb /= n;
        let num = 0;
        let da2 = 0;
        let db2 = 0;
        for (let i = 0; i < n; i++) {
            const da = arrA[i] - ma;
            const db = arrB[i] - mb;
            num += da * db;
            da2 += da * da;
            db2 += db * db;
        }
        const den = Math.sqrt(da2 * db2);
        return den > 0 ? num / den : 0;
    };

    const fitAndCompare = (points) => {
        if (!points || points.length < 4) {
            throw new Error('At least 4 valid (x, y) points are required for parabolic regression comparison.');
        }
        const n = points.length;
        const xs = points.map((p) => p.x);
        const ys = points.map((p) => p.y);

        let meanX = 0;
        let meanY = 0;
        let xMin = xs[0];
        let xMax = xs[0];
        for (let i = 0; i < n; i++) {
            meanX += xs[i];
            meanY += ys[i];
            if (xs[i] < xMin) xMin = xs[i];
            if (xs[i] > xMax) xMax = xs[i];
        }
        meanX /= n;
        meanY /= n;

        // Linear OLS
        let Sxx = 0;
        let Sxy = 0;
        let sst = 0;
        for (let i = 0; i < n; i++) {
            const dx = xs[i] - meanX;
            const dy = ys[i] - meanY;
            Sxx += dx * dx;
            Sxy += dx * dy;
            sst += dy * dy;
        }
        const linBeta = Sxx > 0 ? Sxy / Sxx : 0;
        const linAlpha = meanY - linBeta * meanX;

        const yPredLin = new Array(n);
        const residLin = new Array(n);
        let sseLin = 0;
        let ssrLin = 0;
        for (let i = 0; i < n; i++) {
            const yh = linAlpha + linBeta * xs[i];
            const e = ys[i] - yh;
            yPredLin[i] = yh;
            residLin[i] = e;
            sseLin += e * e;
            ssrLin += (yh - meanY) * (yh - meanY);
        }

        const r = pearsonCorr(xs, ys);
        const r2Lin = sst > 0 ? 1 - sseLin / sst : 1;
        const adjR2Lin = n > 2 && sst > 0 ? 1 - ((1 - r2Lin) * (n - 1)) / (n - 2) : r2Lin;

        // Parabolic OLS: y = a + b x + c x^2 via centered/raw 3x3 normal equations
        // Centering x around meanX improves numerical conditioning when |meanX| is large, then transform back
        const A = [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0]
        ];
        const rhs = [0, 0, 0];
        for (let i = 0; i < n; i++) {
            const u = xs[i] - meanX;
            const u2 = u * u;
            const u3 = u2 * u;
            const u4 = u2 * u2;
            A[0][0] += 1;
            A[0][1] += u;
            A[0][2] += u2;
            A[1][2] += u3;
            A[2][2] += u4;

            rhs[0] += ys[i];
            rhs[1] += u * ys[i];
            rhs[2] += u2 * ys[i];
        }
        A[1][0] = A[0][1];
        A[1][1] = A[0][2];
        A[2][0] = A[0][2];
        A[2][1] = A[1][2];

        const centeredCoeffs = solveLinearSystem(A, rhs);
        let aQuad = linAlpha;
        let bQuad = linBeta;
        let cQuad = 0;
        let degenerateQuad = false;

        if (centeredCoeffs) {
            const [a0, b0, c0] = centeredCoeffs;
            // a0 + b0(x - m) + c0(x - m)^2 = (a0 - b0 m + c0 m^2) + (b0 - 2 c0 m)x + c0 x^2
            cQuad = c0;
            bQuad = b0 - 2 * c0 * meanX;
            aQuad = a0 - b0 * meanX + c0 * meanX * meanX;
        } else {
            degenerateQuad = true;
        }

        const yPredQuad = new Array(n);
        const residQuad = new Array(n);
        let sseQuad = 0;
        let ssrQuad = 0;
        for (let i = 0; i < n; i++) {
            const yh = aQuad + bQuad * xs[i] + cQuad * xs[i] * xs[i];
            const e = ys[i] - yh;
            yPredQuad[i] = yh;
            residQuad[i] = e;
            sseQuad += e * e;
            ssrQuad += (yh - meanY) * (yh - meanY);
        }

        const r2Quad = sst > 0 ? 1 - sseQuad / sst : 1;
        const adjR2Quad = n > 3 && sst > 0 ? 1 - ((1 - r2Quad) * (n - 1)) / (n - 3) : r2Quad;
        const corrYYhatQuad = pearsonCorr(ys, yPredQuad);
        const corrYYhatQuadSq = corrYYhatQuad * corrYYhatQuad;
        const deltaR2 = r2Quad - r2Lin;

        // Smooth curve points
        const pad = Math.max(0.2, (xMax - xMin) * 0.05);
        const curveX = [];
        const curveYLin = [];
        const curveYQuad = [];
        for (let i = 0; i <= 120; i++) {
            const xv = (xMin - pad) + ((xMax - xMin + 2 * pad) * i) / 120;
            curveX.push(xv);
            curveYLin.push(linAlpha + linBeta * xv);
            curveYQuad.push(aQuad + bQuad * xv + cQuad * xv * xv);
        }

        return {
            n,
            points,
            xs,
            ys,
            meanX,
            meanY,
            sst,
            linAlpha,
            linBeta,
            yPredLin,
            residLin,
            sseLin,
            ssrLin,
            r,
            r2Lin,
            adjR2Lin,
            aQuad,
            bQuad,
            cQuad,
            degenerateQuad,
            yPredQuad,
            residQuad,
            sseQuad,
            ssrQuad,
            r2Quad,
            adjR2Quad,
            corrYYhatQuad,
            corrYYhatQuadSq,
            deltaR2,
            curveX,
            curveYLin,
            curveYQuad
        };
    };

    window.ParabolaEngine = {
        generateDataset,
        parsePoints,
        fitAndCompare
    };
})();
