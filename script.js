document.addEventListener("DOMContentLoaded", () => {
  // 1. Dynamic copyright year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 2. Smooth section fade-in
  const sections = document.querySelectorAll("section");
  sections.forEach((section, idx) => {
    setTimeout(() => section.classList.add("visible"), 80 * (idx + 1));
  });

  // 3. Terminal typing effect
  const statusLine = "status --role=\"SC Team Leader\" --warranty=\"Foton & JAC Iraq\" --stack=\"Diagnostics, PowerShell, VBA\"";
  const typedEl = document.getElementById("typed-output");
  if (typedEl) {
    let i = 0;
    const type = () => {
      if (i < statusLine.length) {
        typedEl.textContent += statusLine.charAt(i);
        i++;
        setTimeout(type, 26);
      }
    };
    type();
  }

  // 4. Interactive DTC Quick Lookup
  const dtcDb = {
    P0300: "Random/Multiple Cylinder Misfire Detected — Check spark plugs, ignition coils, fuel pressure, vacuum leaks, and live misfire counters.",
    P1855: "High-Speed Stall / Transmission Control Symptom (e.g. MG5) — Inspect live cranking RPM, swap main/fuel pump relays, check chassis grounds, and verify fuel pump prime.",
    P0340: "Camshaft Position Sensor Circuit Malfunction — Verify sensor resistance, 5V reference/ground wiring, connector pins, and timing alignment.",
    P0335: "Crankshaft Position Sensor Circuit Malfunction — Check crank signal on live data, harness continuity, and reluctor wheel condition.",
    P0171: "System Too Lean (Bank 1) — Check intake/vacuum leaks, MAF/MAP readings, fuel trims (STFT/LTFT), and fuel pressure.",
    U0100: "Lost Communication with ECM/PCM — Test CAN-H / CAN-L resistance (~60 ohms), power/ground feeds, and module connectors."
  };

  const dtcInput = document.getElementById("dtc-input");
  const dtcBtn = document.getElementById("dtc-btn");
  const dtcResult = document.getElementById("dtc-result");

  const runDtcLookup = () => {
    if (!dtcInput || !dtcResult) return;
    const code = dtcInput.value.trim().toUpperCase();
    if (!code) {
      dtcResult.textContent = "Please enter a code (e.g. P0300, P1855, U0100).";
      return;
    }
    if (dtcDb[code]) {
      dtcResult.innerHTML = `<strong style="color:#14b8a6">${code}</strong>: ${dtcDb[code]}`;
    } else {
      dtcResult.textContent = `${code} is not in the quick demo list yet. Try P0300, P1855, P0340, P0335, P0171, or U0100.`;
    }
  };

  if (dtcBtn) dtcBtn.addEventListener("click", runDtcLookup);
  if (dtcInput) {
    dtcInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") runDtcLookup();
    });
  }

  // 5. Warranty Claim Readiness Checklist
  const checkboxes = document.querySelectorAll(".wc-item");
  const bar = document.getElementById("checklist-bar");
  const progressText = document.getElementById("checklist-text");

  const updateProgress = () => {
    const total = checkboxes.length;
    const checked = document.querySelectorAll(".wc-item:checked").length;
    const pct = total ? Math.round((checked / total) * 100) : 0;
    if (bar) bar.style.width = `${pct}%`;
    if (progressText) {
      progressText.textContent = `${checked} / ${total} verified (${pct}%)${pct === 100 ? " — Ready for submission" : ""}`;
    }
  };
  checkboxes.forEach((cb) => cb.addEventListener("change", updateProgress));

  // 6. Certification Filter Pills
  const filterBtns = document.querySelectorAll(".filter-btn");
  const certItems = document.querySelectorAll(".cert-item");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      certItems.forEach((item) => {
        if (filter === "all" || item.dataset.category === filter) {
          item.classList.remove("hidden");
        } else {
          item.classList.add("hidden");
        }
      });
    });
  });
});
