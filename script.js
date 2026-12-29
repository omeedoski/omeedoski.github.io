document.addEventListener("DOMContentLoaded", () => {
  // 1. Dynamic copyright year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 2. Smooth section fade-in
  const sections = document.querySelectorAll("section");
  sections.forEach((section, idx) => {
    setTimeout(() => section.classList.add("visible"), 80 * (idx + 1));
  });

  // 3. Terminal typing effect
  const statusLine = 'status --role="SC Team Leader" --warranty="Foton & JAC Iraq" --stack="Diagnostics, PowerShell, VBA"';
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

  // 4. Multi-Brand Interactive DTC Quick Lookup (cached per JSON file)
  const dtcCache = {};
  const dtcBrand = document.getElementById("dtc-brand");
  const dtcInput = document.getElementById("dtc-input");
  const dtcBtn = document.getElementById("dtc-btn");
  const dtcResult = document.getElementById("dtc-result");

  const normalizeCode = (raw) => String(raw || "").trim().toUpperCase().replace(/[\s-]/g, "");

  const loadDtcDb = async (filePath) => {
    if (filePath === "dtc/MG.json") return {};
    if (dtcCache[filePath]) return dtcCache[filePath];
    try {
      const res = await fetch(filePath);
      if (!res.ok) return {};
      const data = await res.json();
      const map = {};

      if (Array.isArray(data)) {
        if (data.length > 0) {
          const firstKeys = Object.keys(data[0]);
          if (firstKeys.length >= 2) {
            map[firstKeys[0].replace(/^"+|"+$/g, "").trim().toUpperCase()] = String(firstKeys[1]).trim();
          }
        }
        data.forEach((entry) => {
          const values = Object.values(entry);
          if (values.length >= 2 && values[0] && values[1]) {
            const cleanKey = String(values[0]).replace(/^"+|"+$/g, "").trim().toUpperCase();
            map[cleanKey] = String(values[1]).trim();
          }
        });
      } else if (data && typeof data === "object") {
        Object.keys(data).forEach((rawKey) => {
          const cleanKey = rawKey.replace(/^"+|"+$/g, "").trim().toUpperCase();
          map[cleanKey] = String(data[rawKey]).trim();
        });
      }

      dtcCache[filePath] = map;
      return map;
    } catch {
      return {};
    }
  };

  const decodeStandardDtc = (code) => {
    const match = code.match(/^([PBCU])([0-3])([0-9A-F])([0-9A-F]{2})$/);
    if (!match) return null;

    const [, prefix, digit2, digit3] = match;
    const systems = {
      P: "Powertrain (Engine / Transmission)",
      B: "Body (Airbag / BCM / HVAC / IMMO)",
      C: "Chassis (ABS / ESP / Steering / TPMS)",
      U: "Network / CAN Communication"
    };
    const scope = digit2 === "0" ? "Generic (SAE Standard)" : "Manufacturer-Specific (OEM)";
    const powertrainSub = {
      "0": "Fuel & Air Metering / Auxiliary Emissions",
      "1": "Fuel & Air Metering",
      "2": "Fuel & Air Metering (Injector Circuit)",
      "3": "Ignition System / Misfire",
      "4": "Auxiliary Emissions Controls",
      "5": "Vehicle Speed & Idle Control",
      "6": "Computer / ECM Output Circuits",
      "7": "Transmission",
      "8": "Transmission",
      "9": "Transmission"
    };
    const subText = prefix === "P" && powertrainSub[digit3]
      ? ` · Subsystem: ${powertrainSub[digit3]}`
      : "";

    return `Not found in selected database. Standard decode → ${systems[prefix]} · ${scope}${subText}.`;
  };

  const runDtcLookup = async () => {
    if (!dtcInput || !dtcResult) return;
    if (dtcBrand && dtcBrand.value === "dtc/MG.json") return;

    const code = normalizeCode(dtcInput.value);
    if (!code) {
      dtcResult.textContent = "Please enter a code (e.g. P0300, P1855, 00522).";
      return;
    }

    const filePath = dtcBrand ? dtcBrand.value : "dtc-codes.json";
    dtcResult.textContent = "Searching database...";
    const db = await loadDtcDb(filePath);

    // Match exact code, or BMW 4-digit format without leading P (e.g. P0100 -> 0100)
    const lookupKey = db[code]
      ? code
      : (code.length === 5 && code.startsWith("P") && db[code.slice(1)] ? code.slice(1) : null);

    if (lookupKey) {
      dtcResult.innerHTML = `<strong style="color:#14b8a6">${code}</strong>: ${db[lookupKey]}`;
      return;
    }

    const fallback = decodeStandardDtc(code);
    if (fallback) {
      dtcResult.innerHTML = `<strong style="color:#14b8a6">${code}</strong>: ${fallback}`;
    } else {
      dtcResult.textContent = `"${code}" was not found in the selected database.`;
    }
  };

  if (dtcBtn) dtcBtn.addEventListener("click", runDtcLookup);
  if (dtcInput) {
    dtcInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") runDtcLookup();
    });
  }
  if (dtcBrand) {
    dtcBrand.addEventListener("change", () => {
      if (dtcBrand.value === "dtc/MG.json") return;
      loadDtcDb(dtcBrand.value);
      if (dtcInput && normalizeCode(dtcInput.value)) runDtcLookup();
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
