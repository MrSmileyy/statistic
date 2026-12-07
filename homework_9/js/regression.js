(() => {
    const randn = () => {
        let u = 0;
        let v = 0;
        while (u === 0) u = Math.random();
        while (v === 0) v = Math.random();
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };

    const PRESETS = {
        study_scores: {
            name: 'Study Hours vs. Exam Score',
            csv: '1.5, 52\n2.0, 56\n2.5, 61\n3.0, 64\n3.5, 68\n4.0, 72\n4.5, 73\n5.0, 78\n5.5, 81\n6.0, 84\n6.5, 86\n7.0, 91\n7.5, 92\n8.0, 96\n3.2, 62\n4.8, 76\n6.2, 83\n2.8, 59'
        },
        latency_load: {
            name: 'Server Load (%) vs. Latency (ms)',
            csv: '12, 24\n18, 28\n25, 39\n31, 35\n38, 46\n44, 52\n51, 49\n57, 61\n63, 66\n69, 64\n74, 78\n81, 82\n86, 89\n92, 95\n40, 41\n55, 58\n72, 71'
        },
        price_demand: {
            name: 'Unit Price vs. Weekly Demand (Negative r)',
            csv: '10, 95\n12, 88\n14, 83\n16, 76\n18, 74\n20, 66\n22, 61\n24, 54\n26, 51\n28, 44\n30, 39\n32, 34\n34, 28\n36, 25\n15, 79\n25, 49'
        },
        uncorrelated_noise: {
            name: 'Uncorrelated Bivariate Noise (r ~ 0)',
            csv: '-2.1, 1.4\n-1.8, -1.2\n-1.3, 0.5\n-0.9, -1.7\n-0.5, 1.9\n-0.2, -0.3\n0.1, 1.1\n0.4, -1.4\n0.8, 0.7\n1.2, -0.9\n1.5, 1.6\n1.9, -1.1\n2.2, 0.4\n-1.5, -0.6\n0.6, 1.5\n-0.7, 0.9'
        }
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

    const generateCorrelated = (rho, n) => {
        const r = Math.max(-0.99, Math.min(0.99, Number(rho)));
        const count = Math.max(10, Math.min(300, Math.floor(n)));
        const pts = [];
        const sq = Math.sqrt(1 - r * r);
        for (let i = 0; i < count; i++) {
            const z1 = randn();
            const z2 = randn();
            const x = 10 + 3 * z1;
            const y = 20 + 5 * (r * z1 + sq * z2);
            pts.push({ x: Number(x.toFixed(3)), y: Number(y.toFixed(3)) });
        }
        return pts;
    };

    const analyzeLinear = (points) => {
        if (!points || points.length < 2) {
            throw new Error('At least 2 valid (x, y) data points are required.');
        }
        const n = points.length;
        let sumX = 0;
        let sumY = 0;
        for (let i = 0; i < n; i++) {
            sumX += points[i].x;
            sumY += points[i].y;
        }
        const meanX = sumX / n;
        const meanY = sumY / n;

        let Sxx = 0;
        let Syy = 0;
        let Sxy = 0;
        let xMin = points[0].x;
        let xMax = points[0].x;
        let yMin = points[0].y;
        let yMax = points[0].y;

        for (let i = 0; i < n; i++) {
            const dx = points[i].x - meanX;
            const dy = points[i].y - meanY;
            Sxx += dx * dx;
            Syy += dy * dy;
            Sxy += dx * dy;
            if (points[i].x < xMin) xMin = points[i].x;
            if (points[i].x > xMax) xMax = points[i].x;
            if (points[i].y < yMin) yMin = points[i].y;
            if (points[i].y > yMax) yMax = points[i].y;
        }

        const varX = Sxx / (n - 1);
        const varY = Syy / (n - 1);
        const sdX = Math.sqrt(varX);
        const sdY = Math.sqrt(varY);
        const covXY = Sxy / (n - 1);

        const denom = Math.sqrt(Sxx * Syy);
        const r = denom > 0 ? Sxy / denom : 0;

        const bYX = Sxx > 0 ? Sxy / Sxx : 0;
        const aYX = meanY - bYX * meanX;

        const bXY = Syy > 0 ? Sxy / Syy : 0;
        const aXY = meanX - bXY * meanY;

        const geomMeanSigned = Sxy === 0 ? 0 : Math.sign(Sxy) * Math.sqrt(Math.max(0, bYX * bXY));
        const identityError = Math.abs(r - geomMeanSigned);

        const yPredOnX = [];
        const residY = [];
        const xPredOnY = [];
        const residX = [];
        let sseYX = 0;
        let sseXY = 0;

        for (let i = 0; i < n; i++) {
            const yh = aYX + bYX * points[i].x;
            const ey = points[i].y - yh;
            yPredOnX.push(yh);
            residY.push(ey);
            sseYX += ey * ey;

            const xh = aXY + bXY * points[i].y;
            const ex = points[i].x - xh;
            xPredOnY.push(xh);
            residX.push(ex);
            sseXY += ex * ex;
        }

        // Line endpoints for plotting
        const xPad = Math.max(0.5, (xMax - xMin) * 0.08);
        const yPad = Math.max(0.5, (yMax - yMin) * 0.08);
        const xSpan = [xMin - xPad, xMax + xPad];
        const ySpan = [yMin - yPad, yMax + yPad];

        const lineYX = {
            x: [xSpan[0], xSpan[1]],
            y: [aYX + bYX * xSpan[0], aYX + bYX * xSpan[1]]
        };
        // Parameterize X on Y via y so bXY = 0 renders cleanly as a vertical line x = aXY
        const lineXY = {
            x: [aXY + bXY * ySpan[0], aXY + bXY * ySpan[1]],
            y: [ySpan[0], ySpan[1]]
        };

        // Angle between direction vectors (1, bYX) and (bXY, 1)
        const dotDir = Math.abs(bXY + bYX);
        const norm1 = Math.sqrt(1 + bYX * bYX);
        const norm2 = Math.sqrt(bXY * bXY + 1);
        const cosTheta = Math.min(1, dotDir / (norm1 * norm2));
        const angleDeg = (Math.acos(cosTheta) * 180) / Math.PI;

        // 2D OLS loss contour S(a, b) = sum (y_i - a - b x_i)^2 around (aYX, bYX)
        const gridSize = 31;
        const bRadius = Math.max(0.5, Math.abs(bYX) * 0.9, sdY / Math.max(sdX, 1e-6));
        const aRadius = Math.max(1.0, bRadius * Math.max(1, Math.abs(meanX)));
        const aGrid = [];
        const bGrid = [];
        const lossMatrix = [];

        for (let ib = 0; ib < gridSize; ib++) {
            const bVal = (bYX - bRadius) + (2 * bRadius * ib) / (gridSize - 1);
            bGrid.push(bVal);
            const row = [];
            for (let ia = 0; ia < gridSize; ia++) {
                const aVal = (aYX - aRadius) + (2 * aRadius * ia) / (gridSize - 1);
                if (ib === 0) aGrid.push(aVal);
                let s = 0;
                for (let k = 0; k < n; k++) {
                    const diff = points[k].y - (aVal + bVal * points[k].x);
                    s += diff * diff;
                }
                row.push(s);
            }
            lossMatrix.push(row);
        }

        return {
            n,
            points,
            meanX,
            meanY,
            Sxx,
            Syy,
            Sxy,
            sdX,
            sdY,
            covXY,
            r,
            r2: r * r,
            bYX,
            aYX,
            bXY,
            aXY,
            geomMeanSigned,
            identityError,
            yPredOnX,
            residY,
            xPredOnY,
            residX,
            sseYX,
            sseXY,
            lineYX,
            lineXY,
            angleDeg,
            aGrid,
            bGrid,
            lossMatrix
        };
    };

    const simulateCounterexample = (type, numPoints) => {
        const N = Math.max(40, Math.min(2000, Math.floor(numPoints || 400)));
        const pts = [];

        for (let i = 0; i < N; i++) {
            let x = 0;
            let y = 0;
            if (type === 'parabola') {
                x = (Math.random() * 4) - 2;
                y = x * x + randn() * 0.08;
            } else if (type === 'circle') {
                const th = Math.random() * 2 * Math.PI;
                x = Math.cos(th) + randn() * 0.03;
                y = Math.sin(th) + randn() * 0.03;
            } else if (type === 'cross') {
                x = randn();
                const s = Math.random() < 0.5 ? -1 : 1;
                y = s * x + randn() * 0.08;
            } else {
                x = randn();
                y = randn();
            }
            pts.push({ x, y });
        }

        const lin = analyzeLinear(pts);

        // Quantile-bin X and Y into 4x4 grid to compute joint probabilities, chi2 & Mutual Information
        const B = 4;
        const sortedX = pts.map((p) => p.x).sort((a, b) => a - b);
        const sortedY = pts.map((p) => p.y).sort((a, b) => a - b);
        const xEdges = [];
        const yEdges = [];
        for (let b = 1; b < B; b++) {
            xEdges.push(sortedX[Math.floor((b * N) / B)]);
            yEdges.push(sortedY[Math.floor((b * N) / B)]);
        }

        const getBin = (val, edges) => {
            for (let i = 0; i < edges.length; i++) {
                if (val <= edges[i]) return i;
            }
            return edges.length;
        };

        const counts = Array.from({ length: B }, () => new Float64Array(B));
        const rowTotals = new Float64Array(B);
        const colTotals = new Float64Array(B);

        for (let i = 0; i < N; i++) {
            const bx = getBin(pts[i].x, xEdges);
            const by = getBin(pts[i].y, yEdges);
            counts[bx][by] += 1;
            rowTotals[bx] += 1;
            colTotals[by] += 1;
        }

        let chi2 = 0;
        let mi = 0;
        let hx = 0;
        let hy = 0;
        const diffMatrix = [];

        for (let bx = 0; bx < B; bx++) {
            const px = rowTotals[bx] / N;
            if (px > 0) hx -= px * Math.log(px);
        }
        for (let by = 0; by < B; by++) {
            const py = colTotals[by] / N;
            if (py > 0) hy -= py * Math.log(py);
        }

        for (let by = 0; by < B; by++) {
            const row = [];
            for (let bx = 0; bx < B; bx++) {
                const o = counts[bx][by];
                const e = (rowTotals[bx] * colTotals[by]) / N;
                const pxy = o / N;
                const pxpy = (rowTotals[bx] / N) * (colTotals[by] / N);
                if (e > 0) {
                    chi2 += ((o - e) * (o - e)) / e;
                }
                if (pxy > 0 && pxpy > 0) {
                    mi += pxy * Math.log(pxy / pxpy);
                }
                row.push(pxy - pxpy);
            }
            diffMatrix.push(row);
        }

        const nmi = Math.min(hx, hy) > 0 ? mi / Math.min(hx, hy) : 0;

        // Conditional E[Y | X-bin] and Var(Y | X-bin) across 6 quantile bins of X
        const KB = 6;
        const sortedPts = pts.slice().sort((a, b) => a.x - b.x);
        const binCenters = [];
        const condMeans = [];
        const condStds = [];
        for (let b = 0; b < KB; b++) {
            const start = Math.floor((b * N) / KB);
            const end = Math.floor(((b + 1) * N) / KB);
            const slice = sortedPts.slice(start, end);
            if (slice.length === 0) continue;
            const mx = slice.reduce((acc, p) => acc + p.x, 0) / slice.length;
            const my = slice.reduce((acc, p) => acc + p.y, 0) / slice.length;
            const vy = slice.reduce((acc, p) => acc + (p.y - my) * (p.y - my), 0) / Math.max(1, slice.length - 1);
            binCenters.push(mx);
            condMeans.push(my);
            condStds.push(Math.sqrt(vy));
        }

        return {
            type,
            N,
            pts,
            r: lin.r,
            bYX: lin.bYX,
            aYX: lin.aYX,
            lineYX: lin.lineYX,
            chi2,
            df: (B - 1) * (B - 1),
            mutualInfo: mi,
            nmi,
            diffMatrix,
            binCenters,
            condMeans,
            condStds
        };
    };

    window.RegressionEngine = {
        PRESETS,
        parsePoints,
        generateCorrelated,
        analyzeLinear,
        simulateCounterexample
    };
})();
