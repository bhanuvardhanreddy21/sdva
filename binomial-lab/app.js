(() => {
  const byId = id => document.getElementById(id);
  const pages = ["home", "binomial", "poisson", "geometric"];
  const nInput = byId("n");
  const pInput = byId("p");
  const pmfInput = byId("pmf-k");
  const cdfInput = byId("cdf-k");
  const canvas = byId("plot");
  const ctx = canvas.getContext("2d");
  const tooltip = byId("tooltip");
  let model = null;
  let plotArea = null;

  function format(value) {
    if (!Number.isFinite(value)) return "Undefined";
    if (value !== 0 && Math.abs(value) < 0.000001) return value.toExponential(4);
    return String(Number(value.toPrecision(7)));
  }

  // Lanczos approximation for the logarithm of the gamma function.
  function logGamma(z) {
    const coefficients = [
      676.5203681218851, -1259.1392167224028, 771.3234287776531,
      -176.6150291621406, 12.507343278686905, -0.13857109526572012,
      0.000009984369578019572, 0.00000015056327351493116
    ];
    if (z < 0.5) return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - logGamma(1 - z);
    z -= 1;
    let x = 0.9999999999998099;
    for (let i = 0; i < coefficients.length; i++) x += coefficients[i] / (z + i + 1);
    const t = z + 7.5;
    return 0.9189385332046727 + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }

  function pmf(n, p, k) {
    if (p === 0) return k === 0 ? 1 : 0;
    if (p === 1) return k === n ? 1 : 0;
    const m = Math.min(k, n - k);
    let logChoose = 0;
    if (m < 50) {
      for (let j = 1; j <= m; j++) logChoose += Math.log(n - m + j) - Math.log(j);
    } else {
      logChoose = logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);
    }
    return Math.min(1, Math.exp(logChoose + k * Math.log(p) + (n - k) * Math.log1p(-p)));
  }

  // Continued fraction used to evaluate the regularized incomplete beta function.
  function betaFraction(a, b, x) {
    const tiny = 1e-300;
    const safe = v => Math.abs(v) < tiny ? (v < 0 ? -tiny : tiny) : v;
    let c = 1;
    let d = 1 / safe(1 - (a + b) * x / (a + 1));
    let h = d;
    for (let m = 1; m <= 400; m++) {
      let term = m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m));
      d = 1 / safe(1 + term * d);
      c = safe(1 + term / c);
      h *= d * c;
      term = -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1));
      d = 1 / safe(1 + term * d);
      c = safe(1 + term / c);
      const delta = d * c;
      h *= delta;
      if (Math.abs(delta - 1) < 3e-14) break;
    }
    return h;
  }

  function betaPair(x, a, b) {
    if (x === 0) return [0, 1];
    if (x === 1) return [1, 0];
    const factor = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b)
      + a * Math.log(x) + b * Math.log1p(-x));
    const clamp = v => Math.max(0, Math.min(1, v));
    if (x < (a + 1) / (a + b + 2)) {
      const lower = clamp(factor * betaFraction(a, b, x) / a);
      return [lower, 1 - lower];
    }
    const upper = clamp(factor * betaFraction(b, a, 1 - x) / b);
    return [1 - upper, upper];
  }

  function cumulative(n, p, k) {
    if (k === n || p === 0) return [1, 0];
    if (p === 1) return [0, 1];
    const [tail, cdf] = betaPair(p, k + 1, n - k);
    return [cdf, tail];
  }

  function validate(input, valid, message) {
    input.setAttribute("aria-invalid", String(!valid));
    const error = byId(input.id === "pmf-k" ? "pmf-error" :
      input.id === "cdf-k" ? "cdf-error" : input.id + "-error");
    error.hidden = valid;
    if (message) error.textContent = message;
  }

  function updateCalculator(input, n, p, type) {
    input.max = String(n);
    const k = input.valueAsNumber;
    const valid = Number.isSafeInteger(k) && k >= 0 && k <= n;
    validate(input, valid, "Enter a whole number from 0 to " + n + ".");
    if (!valid) {
      if (type === "pmf") {
        byId("pmf").textContent = "—";
        byId("pmf-label").textContent = "P(X = k)";
        byId("pmf-explain").textContent = "Enter a valid value of k to calculate the probability.";
      } else {
        byId("cdf").textContent = byId("tail").textContent = "—";
        byId("cdf-label").textContent = "P(X ≤ k)";
        byId("tail-label").textContent = "P(X > k)";
      }
      return;
    }
    if (type === "pmf") {
      byId("pmf-label").textContent = "P(X = " + k + ")";
      byId("pmf").textContent = format(pmf(n, p, k));
      byId("pmf-explain").textContent = "This is the probability of getting exactly " + k + (k === 1 ? " success." : " successes.");
    } else {
      const [cdf, tail] = cumulative(n, p, k);
      byId("cdf-label").textContent = "P(X ≤ " + k + ")";
      byId("tail-label").textContent = "P(X > " + k + ")";
      byId("cdf").textContent = format(cdf);
      byId("tail").textContent = format(tail);
    }
  }

  function update() {
    const n = nInput.valueAsNumber;
    const p = pInput.valueAsNumber;
    const validN = Number.isSafeInteger(n) && n > 0;
    const validP = Number.isFinite(p) && p >= 0 && p <= 1;
    validate(nInput, validN);
    validate(pInput, validP);
    byId("selected-values").textContent = "Selected values  n = " + (validN ? n : "—") + ", p = " + (validP ? p : "—");
    document.querySelectorAll("#binomial .section").forEach(section => section.hidden = !(validN && validP));
    if (!validN || !validP) {
      model = null;
      plotArea = null;
      tooltip.hidden = true;
      return;
    }
    byId("n-slider").value = String(Math.min(n, 100));
    byId("p-slider").value = String(p);
    const mean = n * p;
    const variance = n * p * (1 - p);
    const sd = Math.sqrt(variance);
    byId("mean").textContent = format(mean);
    byId("variance").textContent = format(variance);
    byId("sd").textContent = format(sd);
    byId("moment").textContent = format(variance + mean * mean);
    byId("skew").textContent = sd === 0 ? "Undefined" : format((1 - 2 * p) / sd);
    byId("skew-note").hidden = sd !== 0;
    updateCalculator(pmfInput, n, p, "pmf");
    updateCalculator(cdfInput, n, p, "cdf");
    model = { n, p, mean };
    tooltip.hidden = true;
    draw();
  }

  function draw() {
    if (!model || byId("binomial").hidden) return;
    const { n, p, mean } = model;
    const note = byId("graph-note");
    if (n > 10000) {
      canvas.hidden = true;
      plotArea = null;
      note.textContent = "The graph supports up to 10,000 trials. Statistics and calculators remain available.";
      return;
    }
    canvas.hidden = false;
    note.textContent = "Hover over a bar to see its probability. The dashed line marks the mean.";
    const width = canvas.getBoundingClientRect().width;
    const height = canvas.getBoundingClientRect().height;
    if (!width || !height) return;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const left = 62, right = 16, top = 20, bottom = 55;
    const w = Math.max(1, width - left - right);
    const h = height - top - bottom;
    const values = Array.from({ length: n + 1 }, (_, k) => pmf(n, p, k));
    const peak = values.reduce((a, b) => Math.max(a, b), 0);
    const ceiling = Math.min(1, Math.max(0.01, peak * 1.1));
    const step = w / (n + 1);
    const xpos = k => left + (k + 0.5) * step;
    const ypos = v => top + h * (1 - v / ceiling);
    ctx.clearRect(0, 0, width, height);
    ctx.font = "11px system-ui";
    ctx.lineWidth = 1;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let i = 0; i <= 5; i++) {
      const value = ceiling * i / 5;
      const y = ypos(value);
      ctx.strokeStyle = "#e5eaf2";
      ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(left + w, y); ctx.stroke();
      ctx.fillStyle = "#67758b";
      ctx.fillText(Number(value.toPrecision(3)).toString(), left - 8, y);
    }
    ctx.fillStyle = "#899cf5";
    values.forEach((value, k) => {
      const y = ypos(value);
      ctx.fillRect(xpos(k) - step * 0.38, y, Math.max(0.5, step * 0.76), top + h - y);
    });
    const meanX = xpos(mean);
    ctx.strokeStyle = "#c66b1a";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(meanX, top); ctx.lineTo(meanX, top + h); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#67758b";
    ctx.textAlign = "center";
    const ticks = Math.min(n, width < 450 ? 4 : 8);
    for (let i = 0; i <= ticks; i++) {
      const k = Math.round(i * n / ticks);
      ctx.fillText(String(k), xpos(k), top + h + 15);
    }
    ctx.fillStyle = "#34425a";
    ctx.fillText("Number of successes X", left + w / 2, height - 9);
    ctx.save();
    ctx.translate(13, top + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("Probability P(X)", 0, 0);
    ctx.restore();
    canvas.setAttribute("aria-label", "Binomial PMF graph, n = " + n + ", p = " + p + ", mean = " + format(mean));
    plotArea = { left, top, w, h, step, values };
  }

  function showTooltip(event) {
    if (!plotArea || !model) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const { left, top, w, h, step, values } = plotArea;
    if (x < left || x > left + w || y < top || y > top + h) {
      tooltip.hidden = true;
      return;
    }
    const k = Math.max(0, Math.min(model.n, Math.floor((x - left) / step)));
    tooltip.textContent = "X = " + k + "\nP(X=" + k + ") = " + format(values[k]);
    tooltip.hidden = false;
    tooltip.style.left = Math.max(0, Math.min(x + 12, rect.width - tooltip.offsetWidth)) + "px";
    tooltip.style.top = Math.max(0, y - tooltip.offsetHeight - 8) + "px";
  }

  function navigate() {
    const requested = location.hash.slice(1);
    const page = pages.includes(requested) ? requested : "binomial";
    pages.forEach(id => byId(id).hidden = id !== page);
    document.querySelectorAll("nav [data-page]").forEach(button => {
      const active = button.dataset.page === page;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    tooltip.hidden = true;
    if (page === "binomial") update();
  }

  document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", event => {
      event.preventDefault();
      if (location.hash !== "#" + button.dataset.page) {
        history.pushState(null, "", "#" + button.dataset.page);
      }
      navigate();
      window.scrollTo(0, 0);
    });
  });
  [nInput, pInput, pmfInput, cdfInput].forEach(input => input.addEventListener("input", update));
  byId("n-slider").addEventListener("input", event => {
    nInput.value = event.target.value;
    update();
  });
  byId("p-slider").addEventListener("input", event => {
    pInput.value = event.target.value;
    update();
  });
  byId("reset").addEventListener("click", () => {
    nInput.value = "20";
    pInput.value = "0.35";
    pmfInput.value = cdfInput.value = "7";
    update();
  });
  canvas.addEventListener("pointermove", showTooltip);
  canvas.addEventListener("pointerdown", showTooltip);
  canvas.addEventListener("pointerleave", () => tooltip.hidden = true);
  window.addEventListener("hashchange", navigate);
  window.addEventListener("popstate", navigate);
  window.addEventListener("load", () => window.scrollTo(0, 0));
  window.addEventListener("resize", draw);
  navigate();
})();
