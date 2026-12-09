"""Interactive HTML/CSS/GSAP mock UI scenes for guides 1-4:
report-incident, manage-incident, member-tracking, operator-tracking."""

from __future__ import annotations

from mock_ui_shell import dumai_map_svg, rapi_navbar_html


def scene_report_incident() -> tuple[str, str, str]:
    stage_html = rapi_navbar_html("Kelola", True, "Administrator") + """
    <div class="page-body">
      <div class="page-header">
        <div>
          <h1 class="page-title">Kejadian</h1>
          <p class="page-sub">Manajemen kejadian dengan pagination server-side, filter status, level, dan jenis kejadian.</p>
        </div>
        <div class="header-actions">
          <div class="btn btn-outline">↻ Perbarui data</div>
          <div class="btn btn-primary" id="btn-buat-kejadian">+ Buat Kejadian</div>
        </div>
      </div>

      <div class="toolbar">
        <div class="search-input"><span class="placeholder">🔍 Cari judul, pelapor, deskripsi...</span></div>
        <div class="filter-select"><span>Semua Status</span><span>▾</span></div>
        <div class="filter-select"><span>Semua Level</span><span>▾</span></div>
        <div class="filter-select"><span>Semua Jenis</span><span>▾</span></div>
      </div>

      <div class="card table-wrap">
        <div class="tbl-head" style="grid-template-columns: 44px 2.2fr 1.2fr 1fr 0.9fr 0.8fr 1fr 90px;">
          <div>☐</div><div>KEJADIAN</div><div>LOKASI</div><div>WAKTU</div><div>STATUS</div><div>LEVEL</div><div>KORBAN</div><div>AKSI</div>
        </div>
        <div class="tbl-row highlight" id="new-incident-row" style="grid-template-columns: 44px 2.2fr 1.2fr 1fr 0.9fr 0.8fr 1fr 90px; height: 0; padding-top:0; padding-bottom:0; opacity:0; overflow:hidden;">
          <div>☐</div>
          <div><div class="tbl-title">Banjir di Jl. Bukit Datuk ↗</div><div class="tbl-meta">baru saja · Banjir</div></div>
          <div><div style="font-weight:700">Dumai Selatan</div><div class="tbl-meta">Jl. Bukit Datuk RT 04</div></div>
          <div>9 Des 2026, 10.15</div>
          <div><span class="badge badge-slate">Dilaporkan</span></div>
          <div><span class="badge badge-amber">Sedang</span></div>
          <div>24 terdampak</div>
          <div style="display:flex;gap:10px;color:#476355;">👁 ✎</div>
        </div>
        <div class="tbl-row" style="grid-template-columns: 44px 2.2fr 1.2fr 1fr 0.9fr 0.8fr 1fr 90px;">
          <div>☐</div>
          <div><div class="tbl-title">Pohon Tumbang Jl. Sudirman ↗</div><div class="tbl-meta">d8f6a149 · Angin Kencang</div></div>
          <div><div style="font-weight:700">Dumai Kota</div><div class="tbl-meta">Jl. Jend. Sudirman</div></div>
          <div>8 Des 2026, 09.20</div>
          <div><span class="badge badge-blue">Terverifikasi</span></div>
          <div><span class="badge badge-amber">Sedang</span></div>
          <div>0 terdampak</div>
          <div style="display:flex;gap:10px;color:#476355;">👁 ✎</div>
        </div>
        <div class="tbl-row" style="grid-template-columns: 44px 2.2fr 1.2fr 1fr 0.9fr 0.8fr 1fr 90px;">
          <div>☐</div>
          <div><div class="tbl-title">Genangan Air Pelabuhan ↗</div><div class="tbl-meta">a31c902b · Banjir</div></div>
          <div><div style="font-weight:700">Dumai Timur</div><div class="tbl-meta">Jl. Datuk Laksamana</div></div>
          <div>7 Des 2026, 16.40</div>
          <div><span class="badge badge-green">Selesai</span></div>
          <div><span class="badge badge-emerald">Rendah</span></div>
          <div>8 terdampak</div>
          <div style="display:flex;gap:10px;color:#476355;">👁 ✎</div>
        </div>
      </div>

      <!-- Modal Lapor Kejadian -->
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-card" id="modal-card" style="width:820px; height:760px;">
          <div class="modal-header">
            <div>
              <div class="modal-header-title">⚠ Lapor Kejadian</div>
              <div class="modal-header-sub">RAPI Kota Dumai · Formulir Pelaporan Lapangan</div>
            </div>
            <div style="font-size:20px;opacity:0.8;">✕</div>
          </div>
          <div class="modal-body" style="flex:1; padding:0;">
            <!-- Progress Bar Sticky -->
            <div style="padding:16px 26px 12px; background:#F8FBF9; border-bottom:1px solid #E5EFEA;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <span style="font-size:13px;font-weight:800;color:#143022;">Progress laporan</span>
                <span id="prog-count" style="font-size:12.5px;font-weight:700;color:#0B4F32;">1/5 diisi</span>
              </div>
              <div style="display:flex;gap:10px;">
                <div class="prog-pill warn" id="pp-info">! Kejadian</div>
                <div class="prog-pill warn" id="pp-loc">! Lokasi</div>
                <div class="prog-pill" id="pp-sev">○ Keparahan</div>
                <div class="prog-pill" id="pp-korban">○ Korban</div>
                <div class="prog-pill" id="pp-keb">○ Kebutuhan</div>
              </div>
            </div>

            <!-- Scrollable Form Content -->
            <div style="height:520px; overflow:hidden; position:relative;">
              <div id="modal-scroll-inner" style="padding:20px 26px;">
                <div style="display:grid;grid-template-columns:1.5fr 1fr;gap:16px;margin-bottom:14px;">
                  <div>
                    <label class="field-label">Judul Kejadian <span class="field-req">*</span></label>
                    <div class="input-box" id="box-judul"><span id="txt-judul" class="placeholder" data-placeholder="cth: Banjir di Jl. Merdeka">cth: Banjir di Jl. Merdeka</span><span class="caret" id="car-judul"></span></div>
                  </div>
                  <div style="position:relative;">
                    <label class="field-label">Kategori</label>
                    <div class="input-box" id="box-kat" style="justify-content:space-between;"><span id="txt-kat">Pilih kategori...</span><span>▾</span></div>
                    <div class="dd-popup" id="dd-kat">
                      <div class="dd-opt hover" id="opt-banjir"><span>🌊 Banjir</span><span>✓</span></div>
                      <div class="dd-opt"><span>🔥 Kebakaran</span></div>
                      <div class="dd-opt"><span>💨 Angin Kencang</span></div>
                    </div>
                  </div>
                </div>

                <div style="margin-bottom:18px;">
                  <label class="field-label">Deskripsi <span class="field-req">*</span></label>
                  <div class="textarea-box" id="box-desc"><span id="txt-desc" class="placeholder" data-placeholder="Jelaskan kondisi kejadian secara singkat dan jelas...">Jelaskan kondisi kejadian secara singkat dan jelas...</span><span class="caret" id="car-desc"></span></div>
                </div>

                <!-- Lokasi Box -->
                <div style="border:1.5px solid #DCE8E1;border-radius:14px;padding:16px;background:#FAFDFB;margin-bottom:18px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                    <span style="font-weight:800;font-size:14px;color:#122B1E;">📍 Lokasi <span class="field-req">*</span></span>
                    <div class="btn btn-primary btn-sm" id="btn-gps">⌖ Gunakan GPS</div>
                  </div>
                  <div style="display:grid;grid-template-columns:1fr 1.4fr;gap:12px;margin-bottom:12px;">
                    <div>
                      <label class="field-label">Kecamatan</label>
                      <div class="input-box" id="box-kec"><span id="txt-kec" class="placeholder" data-placeholder="Kecamatan">Kecamatan</span><span class="caret" id="car-kec"></span></div>
                    </div>
                    <div>
                      <label class="field-label">Alamat Lengkap</label>
                      <div class="input-box" id="box-alm"><span id="txt-alm" class="placeholder" data-placeholder="Alamat Lengkap">Alamat Lengkap</span><span class="caret" id="car-alm"></span></div>
                    </div>
                  </div>
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                    <div>
                      <label class="field-label">Latitude</label>
                      <div class="input-box" id="box-lat"><span id="txt-lat" class="placeholder">-</span></div>
                    </div>
                    <div>
                      <label class="field-label">Longitude</label>
                      <div class="input-box" id="box-lng"><span id="txt-lng" class="placeholder">-</span></div>
                    </div>
                  </div>
                </div>

                <!-- Dampak & Korban (revealed on scroll) -->
                <div style="border:1.5px solid #DCE8E1;border-radius:14px;padding:16px;background:#FFFFFF;margin-bottom:14px;">
                  <div style="font-weight:800;font-size:14px;color:#122B1E;margin-bottom:12px;">📊 Keparahan, Korban & Kebutuhan</div>
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px;">
                    <div style="position:relative;">
                      <label class="field-label">Tingkat Keparahan</label>
                      <div class="input-box" id="box-sev" style="justify-content:space-between;"><span id="txt-sev">Rendah</span><span>▾</span></div>
                    </div>
                    <div>
                      <label class="field-label">Warga Terdampak</label>
                      <div class="input-box" id="box-korban"><span id="txt-korban" class="placeholder" data-placeholder="0">0</span><span class="caret" id="car-korban"></span></div>
                    </div>
                  </div>
                  <label class="field-label">Kebutuhan Mendesak</label>
                  <div style="display:flex;gap:10px;flex-wrap:wrap;">
                    <div class="check-chip" id="chk-perahu"><span class="check-box">✓</span> Perahu Karet</div>
                    <div class="check-chip" id="chk-logistik"><span class="check-box">✓</span> Makanan & Air</div>
                    <div class="check-chip" id="chk-medis"><span class="check-box">✓</span> Tim Medis</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <div class="btn btn-outline">Batal</div>
            <div class="btn btn-primary" id="btn-submit" style="min-width:210px;"><span id="btn-submit-txt">➤ Kirim Laporan</span></div>
          </div>
        </div>
      </div>

      <div class="toast" id="toast-ok">✓ Laporan kejadian berhasil dikirim!</div>
    </div>
    """

    extra_css = """
    .prog-pill {
      flex: 1; text-align: center; padding: 7px 10px; border-radius: 10px;
      border: 1.5px solid #DCE7E1; background: #FFFFFF;
      font-size: 12px; font-weight: 700; color: #5C7367;
    }
    .prog-pill.warn { border-color: #F59E0B; background: #FFFBEB; color: #B45309; }
    .prog-pill.done { border-color: #16A34A; background: #DCFCE7; color: #15803D; }
    """

    scene_js = r"""
    const s1 = SEGS["open-modal"].start;
    const s2 = SEGS["fill-info"].start;
    const s3 = SEGS["fill-location"].start;
    const s4 = SEGS["fill-impact"].start;
    const s5 = SEGS["submit"].start;
    const s6 = SEGS["wrap"].start;

    // Opening gentle settle
    camTo(tl, 1.0, 0, 0, 0, 0.01);
    moveCursor(tl, 1740, 128, s1 + 0.1, 0.65);
    camTo(tl, 1.15, -240, -10, s1 + 0.15, 0.7);
    clickAt(tl, 1740, 128, "#btn-buat-kejadian", s1 + 0.85);
    camTo(tl, 1.04, -38, -14, s1 + 1.0, 0.65);
    openModal(tl, "#modal-bg", "#modal-card", s1 + 0.95);

    // Step 2: Fill Judul, Kategori, Deskripsi
    moveCursor(tl, 730, 340, s2 + 0.05, 0.45);
    clickAt(tl, 730, 340, "#box-judul", s2 + 0.52);
    typeText(tl, "#box-judul", "#txt-judul", "#car-judul", "Banjir di Jl. Bukit Datuk", s2 + 0.62, 1.35);

    moveCursor(tl, 1140, 340, s2 + 2.05, 0.4);
    clickAt(tl, 1140, 340, "#box-kat", s2 + 2.48);
    tl.to("#dd-kat", { opacity: 1, y: 0, duration: 0.2 }, s2 + 2.52);
    moveCursor(tl, 1140, 395, s2 + 2.75, 0.3);
    clickAt(tl, 1140, 395, "#opt-banjir", s2 + 3.08);
    tl.call(() => { document.getElementById("txt-kat").textContent = "Banjir"; }, null, s2 + 3.12);
    tl.to("#dd-kat", { opacity: 0, y: -6, duration: 0.16 }, s2 + 3.14);

    moveCursor(tl, 760, 445, s2 + 3.35, 0.35);
    clickAt(tl, 760, 445, "#box-desc", s2 + 3.72);
    typeText(tl, "#box-desc", "#txt-desc", "#car-desc", "Air menggenang setinggi 50 cm di permukiman warga RT 04.", s2 + 3.8, 1.65);
    tl.call(() => {
      const p = document.getElementById("pp-info");
      p.className = "prog-pill done"; p.textContent = "✓ Kejadian";
      document.getElementById("prog-count").textContent = "2/5 diisi";
    }, null, s2 + 5.5);

    // Step 3: GPS + Kecamatan + Alamat
    camTo(tl, 1.12, -110, -85, s3 + 0.05, 0.65);
    moveCursor(tl, 1265, 515, s3 + 0.15, 0.5);
    clickAt(tl, 1265, 515, "#btn-gps", s3 + 0.7);
    tl.call(() => {
      const lat = document.getElementById("txt-lat");
      const lng = document.getElementById("txt-lng");
      lat.textContent = "1.667120"; lat.classList.remove("placeholder");
      lng.textContent = "101.443810"; lng.classList.remove("placeholder");
      document.getElementById("box-lat").classList.add("focused");
      document.getElementById("box-lng").classList.add("focused");
    }, null, s3 + 0.88);
    tl.call(() => {
      document.getElementById("box-lat").classList.remove("focused");
      document.getElementById("box-lng").classList.remove("focused");
    }, null, s3 + 1.9);

    moveCursor(tl, 730, 595, s3 + 1.5, 0.45);
    clickAt(tl, 730, 595, "#box-kec", s3 + 2.0);
    typeText(tl, "#box-kec", "#txt-kec", "#car-kec", "Dumai Selatan", s3 + 2.08, 0.95);

    moveCursor(tl, 1080, 595, s3 + 3.15, 0.4);
    clickAt(tl, 1080, 595, "#box-alm", s3 + 3.6);
    typeText(tl, "#box-alm", "#txt-alm", "#car-alm", "Jl. Bukit Datuk RT 04", s3 + 3.68, 1.15);
    tl.call(() => {
      const p = document.getElementById("pp-loc");
      p.className = "prog-pill done"; p.textContent = "✓ Lokasi";
      document.getElementById("prog-count").textContent = "3/5 diisi";
    }, null, s3 + 4.9);

    // Step 4: Scroll modal down, Severity, Korban, Kebutuhan
    camTo(tl, 1.06, -56, -42, s4 + 0.05, 0.6);
    tl.to("#modal-scroll-inner", { y: -280, duration: 0.7, ease: "power2.inOut" }, s4 + 0.1);
    moveCursor(tl, 760, 565, s4 + 0.75, 0.45);
    clickAt(tl, 760, 565, "#box-sev", s4 + 1.25);
    tl.call(() => {
      document.getElementById("txt-sev").textContent = "Sedang";
      const p = document.getElementById("pp-sev");
      p.className = "prog-pill done"; p.textContent = "✓ Keparahan";
    }, null, s4 + 1.35);

    moveCursor(tl, 1120, 565, s4 + 1.55, 0.4);
    clickAt(tl, 1120, 565, "#box-korban", s4 + 1.98);
    typeText(tl, "#box-korban", "#txt-korban", "#car-korban", "24", s4 + 2.06, 0.45);
    tl.call(() => {
      const p = document.getElementById("pp-korban");
      p.className = "prog-pill done"; p.textContent = "✓ Korban";
    }, null, s4 + 2.6);

    moveCursor(tl, 680, 650, s4 + 2.75, 0.4);
    clickAt(tl, 680, 650, "#chk-perahu", s4 + 3.18);
    tl.call(() => { document.getElementById("chk-perahu").classList.add("checked"); }, null, s4 + 3.22);
    moveCursor(tl, 860, 650, s4 + 3.45, 0.35);
    clickAt(tl, 860, 650, "#chk-logistik", s4 + 3.85);
    tl.call(() => {
      document.getElementById("chk-logistik").classList.add("checked");
      const p = document.getElementById("pp-keb");
      p.className = "prog-pill done"; p.textContent = "✓ Kebutuhan";
      document.getElementById("prog-count").textContent = "5/5 lengkap";
    }, null, s4 + 3.9);

    // Step 5: Submit Laporan
    moveCursor(tl, 1210, 810, s5 + 0.25, 0.55);
    clickAt(tl, 1210, 810, "#btn-submit", s5 + 0.88);
    tl.call(() => { document.getElementById("btn-submit-txt").textContent = "⏳ Mengirim..."; }, null, s5 + 0.95);
    closeModal(tl, "#modal-bg", "#modal-card", s5 + 1.75);
    camTo(tl, 1.0, 0, 0, s5 + 1.8, 0.65);
    showToast(tl, "#toast-ok", s5 + 1.95, 3.2);

    // Step 6: New row smoothly appears in table
    tl.to("#new-incident-row", { height: 74, paddingTop: 15, paddingBottom: 15, opacity: 1, duration: 0.55, ease: "power2.out" }, s6 + 0.15);
    moveCursor(tl, 540, 315, s6 + 0.5, 0.6);
    """
    return stage_html, extra_css, scene_js


def scene_manage_incident() -> tuple[str, str, str]:
    stage_html = rapi_navbar_html("Kelola", True, "Administrator") + """
    <div class="page-body">
      <!-- View 1: Incident List -->
      <div id="view-list">
        <div class="page-header">
          <div>
            <h1 class="page-title">Kejadian</h1>
            <p class="page-sub">Tinjau laporan masuk dan perbarui status penanganan lapangan.</p>
          </div>
          <div class="header-actions">
            <div class="btn btn-outline">↻ Perbarui data</div>
            <div class="btn btn-primary">+ Buat Kejadian</div>
          </div>
        </div>
        <div class="toolbar">
          <div class="search-input" id="box-search"><span>🔍</span><span id="txt-search" class="placeholder" data-placeholder="Cari judul, pelapor, deskripsi...">Cari judul, pelapor, deskripsi...</span><span class="caret" id="car-search"></span></div>
          <div class="filter-select"><span>Status: Dilaporkan</span><span>▾</span></div>
          <div class="filter-select"><span>Semua Level</span><span>▾</span></div>
        </div>
        <div class="card table-wrap">
          <div class="tbl-head" style="grid-template-columns: 2.3fr 1.2fr 1fr 1fr 0.9fr 110px;">
            <div>KEJADIAN</div><div>LOKASI</div><div>WAKTU</div><div>STATUS</div><div>LEVEL</div><div>AKSI</div>
          </div>
          <div class="tbl-row highlight" id="row-target" style="grid-template-columns: 2.3fr 1.2fr 1fr 1fr 0.9fr 110px;">
            <div><div class="tbl-title">Banjir di Jl. Bukit Datuk</div><div class="tbl-meta">Pelapor: Budi Santoso · Banjir</div></div>
            <div><div style="font-weight:700">Dumai Selatan</div><div class="tbl-meta">Jl. Bukit Datuk RT 04</div></div>
            <div>9 Des 2026, 10.15</div>
            <div><span class="badge badge-slate">Dilaporkan</span></div>
            <div><span class="badge badge-amber">Sedang</span></div>
            <div><div class="btn btn-soft btn-sm" id="btn-open-detail">👁 Detail</div></div>
          </div>
          <div class="tbl-row" id="row-other" style="grid-template-columns: 2.3fr 1.2fr 1fr 1fr 0.9fr 110px;">
            <div><div class="tbl-title">Pohon Tumbang Jl. Sudirman</div><div class="tbl-meta">Pelapor: Andi Wijaya · Angin</div></div>
            <div><div style="font-weight:700">Dumai Kota</div><div class="tbl-meta">Jl. Jend. Sudirman</div></div>
            <div>8 Des 2026, 09.20</div>
            <div><span class="badge badge-blue">Terverifikasi</span></div>
            <div><span class="badge badge-amber">Sedang</span></div>
            <div><div class="btn btn-outline btn-sm">👁 Detail</div></div>
          </div>
        </div>
      </div>

      <!-- View 2: Incident Detail -->
      <div id="view-detail" style="position:absolute;inset:28px 40px;opacity:0;transform:translateX(40px);pointer-events:none;">
        <div class="page-header" style="margin-bottom:16px;">
          <div>
            <div style="font-size:13px;font-weight:700;color:#0B4F32;margin-bottom:4px;">← Kembali ke Daftar Kejadian</div>
            <div style="display:flex;align-items:center;gap:12px;">
              <h1 class="page-title" style="margin:0;">Banjir di Jl. Bukit Datuk</h1>
              <span class="badge badge-slate" id="detail-status-badge">Dilaporkan</span>
              <span class="badge badge-amber">Sedang</span>
            </div>
            <p class="page-sub" style="margin-top:4px;">Dumai Selatan · 9 Des 2026, 10.15 WIB · Pelapor: Budi Santoso</p>
          </div>
          <div class="header-actions">
            <div class="btn btn-primary" id="btn-ubah-status">✎ Ubah Status</div>
          </div>
        </div>

        <div class="tabs" style="margin-bottom:18px;">
          <div class="tab active" id="tab-ringkasan">Ringkasan</div>
          <div class="tab" id="tab-korban">Korban (24)</div>
          <div class="tab" id="tab-kebutuhan">Kebutuhan (2)</div>
          <div class="tab" id="tab-media">Media (2)</div>
          <div class="tab" id="tab-aktivitas">Aktivitas</div>
        </div>

        <div class="card" style="padding:26px; min-height:540px; position:relative;">
          <!-- Tab Ringkasan -->
          <div id="pane-ringkasan" class="tab-pane">
            <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:24px;">
              <div>
                <h3 style="margin:0 0 10px;font-size:16px;color:#0B4F32;">Deskripsi Kejadian</h3>
                <p style="margin:0 0 20px;line-height:1.6;color:#2E463A;">Air menggenang setinggi 50 cm di permukiman warga RT 04 akibat hujan deras sejak subuh. Akses gang utama masih bisa dilalui kendaraan tinggi.</p>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
                  <div class="stat-mini"><div class="stat-lbl">Kecamatan</div><div class="stat-val">Dumai Selatan</div></div>
                  <div class="stat-mini"><div class="stat-lbl">Koordinat</div><div class="stat-val">1.6671, 101.4438</div></div>
                  <div class="stat-mini"><div class="stat-lbl">Kategori</div><div class="stat-val">Banjir</div></div>
                  <div class="stat-mini"><div class="stat-lbl">Pelapor</div><div class="stat-val">Budi Santoso</div></div>
                </div>
              </div>
              <div class="map-box" style="height:320px;">
                """ + dumai_map_svg(560, 320) + """
                <div style="position:absolute;left:48%;top:56%;width:22px;height:22px;border-radius:50%;background:#DC2626;border:4px solid #FFF;box-shadow:0 4px 12px rgba(220,38,38,0.45);"></div>
              </div>
            </div>
          </div>

          <!-- Tab Korban -->
          <div id="pane-korban" class="tab-pane" style="opacity:0;position:absolute;inset:26px;">
            <h3 style="margin:0 0 16px;font-size:17px;color:#0B4F32;">Ringkasan Korban & Terdampak</h3>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;">
              <div class="stat-mini"><div class="stat-lbl">Warga Terdampak</div><div class="stat-val" style="font-size:30px;color:#0B4F32;">24</div></div>
              <div class="stat-mini"><div class="stat-lbl">Mengungsi</div><div class="stat-val" style="font-size:30px;color:#D97706;">10</div></div>
              <div class="stat-mini"><div class="stat-lbl">Luka Ringan</div><div class="stat-val" style="font-size:30px;">0</div></div>
              <div class="stat-mini"><div class="stat-lbl">Hilang</div><div class="stat-val" style="font-size:30px;">0</div></div>
            </div>
          </div>

          <!-- Tab Kebutuhan -->
          <div id="pane-kebutuhan" class="tab-pane" style="opacity:0;position:absolute;inset:26px;">
            <h3 style="margin:0 0 16px;font-size:17px;color:#0B4F32;">Daftar Kebutuhan Mendesak</h3>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
              <div class="stat-mini"><div style="font-weight:800;font-size:16px;">🚤 Perahu Karet</div><div class="tbl-meta">Prioritas Tinggi · 2 unit diminta</div></div>
              <div class="stat-mini"><div style="font-weight:800;font-size:16px;">🍱 Paket Makanan & Air Bersih</div><div class="tbl-meta">Prioritas Sedang · 30 paket</div></div>
            </div>
          </div>

          <!-- Tab Media -->
          <div id="pane-media" class="tab-pane" style="opacity:0;position:absolute;inset:26px;">
            <h3 style="margin:0 0 16px;font-size:17px;color:#0B4F32;">Bukti Foto Lapangan Terverifikasi</h3>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
              <div style="height:240px;border-radius:14px;background:linear-gradient(135deg,#0F4C3A,#2B7A5B);color:#fff;padding:20px;display:flex;flex-direction:column;justify-content:flex-end;">
                <div style="font-weight:800;font-size:16px;">Foto 1 · Genangan Jl. Bukit Datuk</div>
                <div style="font-size:13px;opacity:0.85;">Diunggah 09 Des 2026 · 10.14 WIB</div>
              </div>
              <div style="height:240px;border-radius:14px;background:linear-gradient(135deg,#1E4E68,#367FA0);color:#fff;padding:20px;display:flex;flex-direction:column;justify-content:flex-end;">
                <div style="font-weight:800;font-size:16px;">Foto 2 · Akses Masuk RT 04</div>
                <div style="font-size:13px;opacity:0.85;">Diunggah 09 Des 2026 · 10.15 WIB</div>
              </div>
            </div>
          </div>

          <!-- Tab Aktivitas -->
          <div id="pane-aktivitas" class="tab-pane" style="opacity:0;position:absolute;inset:26px;">
            <h3 style="margin:0 0 16px;font-size:17px;color:#0B4F32;">Riwayat Aktivitas & Perubahan Status</h3>
            <div style="display:flex;flex-direction:column;gap:14px;">
              <div id="act-new" style="padding:16px 20px;border-radius:12px;background:#ECFDF5;border:1.5px solid #86EFAC;opacity:0;transform:translateY(-10px);">
                <div style="display:flex;justify-content:space-between;"><strong style="color:#065F46;">Status diubah: Dilaporkan → Ditangani</strong><span class="tbl-meta">Baru saja · Administrator</span></div>
                <div style="margin-top:6px;color:#1F3D2E;font-size:14px;">Catatan: Tim TRC-01 sedang menuju lokasi membawa 2 perahu karet.</div>
              </div>
              <div style="padding:16px 20px;border-radius:12px;background:#F8FBF9;border:1px solid #DFEAE4;">
                <div style="display:flex;justify-content:space-between;"><strong>Laporan dibuat</strong><span class="tbl-meta">09 Des 2026, 10.15 · Budi Santoso</span></div>
                <div style="margin-top:6px;color:#4E6659;font-size:14px;">Status awal: Dilaporkan · Level: Sedang</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Ubah Status -->
      <div class="modal-backdrop" id="status-modal-bg">
        <div class="modal-card" id="status-modal-card" style="width:580px;">
          <div class="modal-header">
            <div><div class="modal-header-title">✎ Perbarui Status Kejadian</div><div class="modal-header-sub">Banjir di Jl. Bukit Datuk</div></div>
            <div>✕</div>
          </div>
          <div class="modal-body">
            <div style="position:relative;margin-bottom:18px;">
              <label class="field-label">Status Penanganan <span class="field-req">*</span></label>
              <div class="input-box" id="box-st" style="justify-content:space-between;"><span id="txt-st">Dilaporkan</span><span>▾</span></div>
              <div class="dd-popup" id="dd-st">
                <div class="dd-opt"><span>Terverifikasi</span></div>
                <div class="dd-opt hover" id="opt-ditangani"><span>Ditangani</span><span>✓</span></div>
                <div class="dd-opt"><span>Selesai (hanya jika tuntas)</span></div>
              </div>
            </div>
            <div>
              <label class="field-label">Catatan Alasan / Bukti Lapangan</label>
              <div class="textarea-box" id="box-note"><span id="txt-note" class="placeholder" data-placeholder="Tuliskan alasan perubahan status...">Tuliskan alasan perubahan status...</span><span class="caret" id="car-note"></span></div>
            </div>
          </div>
          <div class="modal-footer">
            <div class="btn btn-outline">Batal</div>
            <div class="btn btn-primary" id="btn-save-st">✓ Simpan Status</div>
          </div>
        </div>
      </div>

      <div class="toast" id="toast-st">✓ Status diperbarui menjadi Ditangani</div>
    </div>
    """

    extra_css = """
    .stat-mini { padding: 16px 18px; border-radius: 12px; background: #F5FAF7; border: 1px solid #E1ECE6; }
    .stat-lbl { font-size: 12px; font-weight: 700; color: #5B7366; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 4px; }
    .stat-val { font-size: 16px; font-weight: 800; color: #122A1E; }
    """

    scene_js = r"""
    const s1 = SEGS["filter-open"].start;
    const s2 = SEGS["check-tabs"].start;
    const s3 = SEGS["open-status"].start;
    const s4 = SEGS["select-status"].start;
    const s5 = SEGS["save-status"].start;
    const s6 = SEGS["wrap"].start;

    function switchTab(id, at) {
      tl.call(() => {
        ["ringkasan","korban","kebutuhan","media","aktivitas"].forEach(k => {
          document.getElementById("tab-" + k).classList.toggle("active", k === id);
          document.getElementById("pane-" + k).style.opacity = k === id ? "1" : "0";
        });
      }, null, at);
    }

    // Step 1: Search and open Detail
    moveCursor(tl, 320, 215, s1 + 0.1, 0.5);
    clickAt(tl, 320, 215, "#box-search", s1 + 0.65);
    typeText(tl, "#box-search", "#txt-search", "#car-search", "Bukit Datuk", s1 + 0.72, 1.0);
    tl.to("#row-other", { opacity: 0.18, duration: 0.35 }, s1 + 1.3);

    moveCursor(tl, 1790, 325, s1 + 2.0, 0.65);
    clickAt(tl, 1790, 325, "#btn-open-detail", s1 + 2.75);
    tl.to("#view-list", { opacity: 0, x: -30, duration: 0.35, ease: "power2.in" }, s1 + 2.9);
    tl.to("#view-detail", { opacity: 1, x: 0, duration: 0.4, ease: "power2.out" }, s1 + 3.05);

    // Step 2: Check tabs Korban -> Kebutuhan -> Media
    moveCursor(tl, 250, 232, s2 + 0.35, 0.5);
    clickAt(tl, 250, 232, "#tab-korban", s2 + 0.9);
    switchTab("korban", s2 + 0.95);

    moveCursor(tl, 400, 232, s2 + 2.1, 0.4);
    clickAt(tl, 400, 232, "#tab-kebutuhan", s2 + 2.55);
    switchTab("kebutuhan", s2 + 2.6);

    moveCursor(tl, 540, 232, s2 + 3.7, 0.4);
    clickAt(tl, 540, 232, "#tab-media", s2 + 4.15);
    switchTab("media", s2 + 4.2);

    // Step 3: Click Ubah Status -> open modal
    moveCursor(tl, 1770, 145, s3 + 0.3, 0.6);
    camTo(tl, 1.12, -180, -10, s3 + 0.35, 0.65);
    clickAt(tl, 1770, 145, "#btn-ubah-status", s3 + 1.0);
    camTo(tl, 1.05, -48, -20, s3 + 1.1, 0.55);
    openModal(tl, "#status-modal-bg", "#status-modal-card", s3 + 1.08);

    // Step 4: Select Ditangani & type note
    moveCursor(tl, 960, 410, s4 + 0.15, 0.45);
    clickAt(tl, 960, 410, "#box-st", s4 + 0.65);
    tl.to("#dd-st", { opacity: 1, y: 0, duration: 0.2 }, s4 + 0.7);
    moveCursor(tl, 960, 505, s4 + 1.0, 0.35);
    clickAt(tl, 960, 505, "#opt-ditangani", s4 + 1.4);
    tl.call(() => { document.getElementById("txt-st").textContent = "Ditangani"; }, null, s4 + 1.44);
    tl.to("#dd-st", { opacity: 0, y: -6, duration: 0.16 }, s4 + 1.48);

    moveCursor(tl, 920, 520, s4 + 1.75, 0.35);
    clickAt(tl, 920, 520, "#box-note", s4 + 2.15);
    typeText(tl, "#box-note", "#txt-note", "#car-note", "Tim TRC-01 sedang menuju lokasi membawa 2 perahu karet.", s4 + 2.25, 1.9);

    // Step 5: Save Status
    moveCursor(tl, 1145, 650, s5 + 0.2, 0.5);
    clickAt(tl, 1145, 650, "#btn-save-st", s5 + 0.78);
    closeModal(tl, "#status-modal-bg", "#status-modal-card", s5 + 1.05);
    camTo(tl, 1.0, 0, 0, s5 + 1.1, 0.6);
    showToast(tl, "#toast-st", s5 + 1.25, 3.0);
    tl.call(() => {
      const b = document.getElementById("detail-status-badge");
      b.textContent = "Ditangani"; b.className = "badge badge-green";
    }, null, s5 + 1.3);

    // Step 6: Switch to Aktivitas and show new entry
    moveCursor(tl, 665, 232, s6 + 0.15, 0.5);
    clickAt(tl, 665, 232, "#tab-aktivitas", s6 + 0.7);
    switchTab("aktivitas", s6 + 0.75);
    tl.to("#act-new", { opacity: 1, y: 0, duration: 0.45, ease: "back.out(1.4)" }, s6 + 0.85);
    """
    return stage_html, extra_css, scene_js


def scene_member_tracking() -> tuple[str, str, str]:
    stage_html = rapi_navbar_html("Menu", False, "Anggota Lapangan") + """
    <div class="page-body" style="padding:22px 36px;">
      <div style="display:grid;grid-template-columns:460px 1fr;gap:24px;height:810px;">
        <!-- Left Control Panel -->
        <div class="card" style="padding:24px;display:flex;flex-direction:column;gap:18px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <h1 style="margin:0;font-size:22px;font-weight:800;">Live Tracking</h1>
              <div class="tbl-meta">Mode Anggota Lapangan</div>
            </div>
            <span class="badge badge-slate" id="trk-status-pill">● Nonaktif</span>
          </div>

          <div style="position:relative;">
            <label class="field-label">Unit Penugasan Aktif</label>
            <div class="input-box" id="box-unit" style="justify-content:space-between;"><span id="txt-unit" class="placeholder">Pilih unit penugasan...</span><span>▾</span></div>
            <div class="dd-popup" id="dd-unit">
              <div class="dd-opt hover" id="opt-trc01"><span>🚐 TRC-01 · Regu A (Evakuasi)</span><span>✓</span></div>
              <div class="dd-opt"><span>🚑 MED-02 · Tim Medis</span></div>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;background:#F5FAF7;border:1px solid #E0ECE5;border-radius:12px;padding:14px;">
            <div><div class="tbl-meta">GPS Akurasi</div><div id="gps-acc" style="font-weight:800;font-size:15px;">Belum aktif</div></div>
            <div><div class="tbl-meta">Terakhir Kirim</div><div id="gps-last" style="font-weight:800;font-size:15px;">-</div></div>
          </div>

          <div class="btn btn-primary" id="btn-start-trk" style="height:50px;font-size:15.5px;">▶ Mulai Tracking</div>
          <div class="btn btn-outline" id="btn-stop-trk" style="height:46px;opacity:0.45;border-color:#F59E0B;color:#B45309;">■ Hentikan Tracking</div>

          <div style="border-top:1px solid #E7F0EB;padding-top:14px;">
            <label class="field-label">Status Pergerakan Unit</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="btn btn-outline btn-sm" id="st-menuju">🚐 Menuju Lokasi</div>
              <div class="btn btn-outline btn-sm" id="st-dilokasi">📍 Di Lokasi</div>
            </div>
          </div>

          <div style="margin-top:auto;border:1.5px solid #FECACA;background:#FEF2F2;border-radius:14px;padding:14px;">
            <div style="font-size:12.5px;font-weight:800;color:#991B1B;margin-bottom:8px;">DARURAT LAPANGAN</div>
            <div class="btn btn-danger" id="btn-sos" style="width:100%;">🚨 Kirim Sinyal SOS</div>
          </div>
        </div>

        <!-- Right Map Panel -->
        <div class="map-box" style="height:100%;">
          """ + dumai_map_svg(1360, 810) + """
          <!-- Live Unit Pin -->
          <div id="unit-pin-wrap" style="position:absolute;left:52%;top:54%;opacity:0;transform:scale(0.3);">
            <div id="unit-pulse" style="position:absolute;left:-32px;top:-32px;width:64px;height:64px;border-radius:50%;background:rgba(22,163,74,0.28);"></div>
            <div style="position:absolute;left:-16px;top:-16px;width:32px;height:32px;border-radius:50%;background:#16A34A;border:4px solid #FFF;box-shadow:0 4px 14px rgba(22,163,74,0.45);"></div>
            <div style="position:absolute;left:22px;top:-22px;background:#0B4F32;color:#FFF;padding:7px 14px;border-radius:10px;white-space:nowrap;font-size:13px;font-weight:700;box-shadow:0 8px 20px rgba(8,28,18,0.25);">
              TRC-01 · Regu A <span id="pin-status-tag" style="color:#CFFF42;">(Aktif)</span>
            </div>
          </div>
        </div>
      </div>

      <!-- GPS Permission Dialog -->
      <div class="modal-backdrop" id="gps-modal-bg">
        <div class="modal-card" id="gps-modal-card" style="width:460px;">
          <div class="modal-header"><div class="modal-header-title">📍 Izin Akses Lokasi GPS</div></div>
          <div class="modal-body">
            <p style="margin:0;font-size:15px;line-height:1.55;color:#2A4336;">RAPI Kota Dumai meminta izin mengakses lokasi perangkat untuk mengirim koordinat unit <strong>TRC-01</strong> ke posko.</p>
          </div>
          <div class="modal-footer">
            <div class="btn btn-outline">Tolak</div>
            <div class="btn btn-primary" id="btn-allow-gps">Izinkan</div>
          </div>
        </div>
      </div>

      <div class="toast" id="toast-trk">✓ Live Tracking aktif · Posisi terkirim ke posko</div>
      <div class="toast" id="toast-stop" style="background:#334155;">■ Sesi Live Tracking dihentikan</div>
    </div>
    """

    extra_css = ""

    scene_js = r"""
    const s1 = SEGS["select-unit"].start;
    const s2 = SEGS["start-gps"].start;
    const s3 = SEGS["live-active"].start;
    const s4 = SEGS["update-status"].start;
    const s5 = SEGS["stop-tracking"].start;
    const s6 = SEGS["wrap"].start;

    // Step 1: Select Unit
    camTo(tl, 1.14, 0, -10, s1 + 0.1, 0.6);
    moveCursor(tl, 260, 228, s1 + 0.2, 0.55);
    clickAt(tl, 260, 228, "#box-unit", s1 + 0.8);
    tl.to("#dd-unit", { opacity: 1, y: 0, duration: 0.2 }, s1 + 0.85);
    moveCursor(tl, 260, 290, s1 + 1.25, 0.35);
    clickAt(tl, 260, 290, "#opt-trc01", s1 + 1.65);
    tl.call(() => {
      const t = document.getElementById("txt-unit");
      t.textContent = "TRC-01 · Regu A (Evakuasi)"; t.classList.remove("placeholder");
    }, null, s1 + 1.7);
    tl.to("#dd-unit", { opacity: 0, y: -6, duration: 0.16 }, s1 + 1.72);

    // Step 2: Click Mulai Tracking & Allow GPS
    moveCursor(tl, 260, 405, s2 + 0.15, 0.5);
    clickAt(tl, 260, 405, "#btn-start-trk", s2 + 0.72);
    camTo(tl, 1.0, 0, 0, s2 + 0.75, 0.5);
    openModal(tl, "#gps-modal-bg", "#gps-modal-card", s2 + 0.82);

    moveCursor(tl, 1110, 560, s2 + 1.5, 0.5);
    clickAt(tl, 1110, 560, "#btn-allow-gps", s2 + 2.08);
    closeModal(tl, "#gps-modal-bg", "#gps-modal-card", s2 + 2.2);

    // Step 3: Live Active Pin + Pulse
    tl.call(() => {
      const p = document.getElementById("trk-status-pill");
      p.textContent = "● LIVE"; p.className = "badge badge-green";
      document.getElementById("gps-acc").textContent = "± 6 meter";
      document.getElementById("gps-last").textContent = "Baru saja";
      document.getElementById("btn-stop-trk").style.opacity = "1";
    }, null, s3 - 0.1);
    tl.to("#unit-pin-wrap", { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.7)" }, s3);
    tl.to("#unit-pulse", { scale: 1.9, opacity: 0, duration: 1.4, repeat: 8, ease: "power1.out" }, s3 + 0.2);
    showToast(tl, "#toast-trk", s3 + 0.1, 2.8);
    camTo(tl, 1.12, -160, -40, s3 + 0.6, 0.8);

    // Step 4: Update Status & highlight SOS
    camTo(tl, 1.12, 0, -90, s4 + 0.05, 0.65);
    moveCursor(tl, 155, 635, s4 + 0.3, 0.45);
    clickAt(tl, 155, 635, "#st-menuju", s4 + 0.8);
    tl.call(() => {
      document.getElementById("st-menuju").className = "btn btn-soft btn-sm";
      document.getElementById("pin-status-tag").textContent = "(Menuju Lokasi)";
    }, null, s4 + 0.86);

    moveCursor(tl, 355, 635, s4 + 1.5, 0.45);
    clickAt(tl, 355, 635, "#st-dilokasi", s4 + 2.0);
    tl.call(() => {
      document.getElementById("st-menuju").className = "btn btn-outline btn-sm";
      document.getElementById("st-dilokasi").className = "btn btn-primary btn-sm";
      document.getElementById("pin-status-tag").textContent = "(Di Lokasi)";
    }, null, s4 + 2.06);

    // Point briefly to SOS without clicking
    moveCursor(tl, 260, 795, s4 + 3.0, 0.65);
    tl.to("#btn-sos", { boxShadow: "0 0 0 6px rgba(220,38,38,0.3)", duration: 0.35, yoyo: true, repeat: 3 }, s4 + 3.5);

    // Step 5: Hentikan Tracking
    camTo(tl, 1.0, 0, 0, s5 + 0.05, 0.55);
    moveCursor(tl, 260, 485, s5 + 0.35, 0.55);
    clickAt(tl, 260, 485, "#btn-stop-trk", s5 + 0.98);
    tl.call(() => {
      const p = document.getElementById("trk-status-pill");
      p.textContent = "● Nonaktif"; p.className = "badge badge-slate";
      document.getElementById("gps-acc").textContent = "Dihentikan";
      document.getElementById("btn-stop-trk").style.opacity = "0.45";
    }, null, s5 + 1.15);
    tl.to("#unit-pin-wrap", { opacity: 0.25, duration: 0.45 }, s6);
    showToast(tl, "#toast-stop", s5 + 1.2, 3.0);
    """
    return stage_html, extra_css, scene_js


def scene_operator_tracking() -> tuple[str, str, str]:
    stage_html = rapi_navbar_html("Menu", True, "Administrator") + """
    <div class="page-body" style="padding:20px 34px;">
      <!-- SOS Alert Banner (hidden until step 5) -->
      <div id="sos-banner" style="position:absolute;top:16px;left:50%;transform:translate(-50%,-80px);z-index:55;background:#B91C1C;color:#FFF;padding:12px 24px;border-radius:14px;display:flex;align-items:center;gap:18px;box-shadow:0 16px 40px rgba(185,28,28,0.42);opacity:0;">
        <span style="font-size:20px;">🚨</span>
        <div>
          <div style="font-weight:800;font-size:15px;">ALERT SOS AKTIF — TRC-04 (Jl. Bukit Datuk)</div>
          <div style="font-size:12.5px;opacity:0.9;">Membutuhkan bantuan perahu tambahan segera</div>
        </div>
        <div class="btn btn-sm" id="btn-akui-sos" style="background:#FFF;color:#B91C1C;">Akui Alert</div>
        <div class="btn btn-sm" id="btn-selesai-sos" style="background:#16A34A;color:#FFF;opacity:0.4;">Selesaikan</div>
      </div>

      <div style="display:grid;grid-template-columns:560px 1fr;gap:22px;height:815px;">
        <!-- Left Operator Tabs -->
        <div class="card" style="padding:22px;display:flex;flex-direction:column;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <h1 style="margin:0;font-size:21px;font-weight:800;">Operasi Live Tracking</h1>
            <span class="badge badge-green">● 3 Unit Online</span>
          </div>
          <div class="tabs" style="margin-bottom:16px;width:100%;justify-content:space-between;">
            <div class="tab active" id="otab-unit" style="flex:1;text-align:center;">Unit</div>
            <div class="tab" id="otab-roster" style="flex:1;text-align:center;">Roster</div>
            <div class="tab" id="otab-dispatch" style="flex:1;text-align:center;">Dispatch</div>
          </div>

          <div style="position:relative;flex:1;">
            <!-- Pane Unit -->
            <div id="opane-unit">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <span style="font-weight:700;font-size:14px;color:#4A6457;">Daftar Unit Operasional</span>
                <div class="btn btn-primary btn-sm" id="btn-add-unit">+ Tambah Unit</div>
              </div>
              <div class="op-item" id="unit-new-row" style="opacity:0;height:0;padding:0 14px;overflow:hidden;border-color:#86EFAC;background:#ECFDF5;">
                <div><strong>TRC-04</strong> · Tim Reaksi Cepat 04<div class="tbl-meta">Tipe: Evakuasi</div></div>
                <span class="badge badge-green">Siaga</span>
              </div>
              <div class="op-item"><div><strong>TRC-01</strong> · Regu Reaksi Cepat 01<div class="tbl-meta">Tipe: Evakuasi</div></div><span class="badge badge-green">Aktif</span></div>
              <div class="op-item"><div><strong>MED-02</strong> · Ambulans RAPI 02<div class="tbl-meta">Tipe: Medis</div></div><span class="badge badge-blue">Bertugas</span></div>
            </div>

            <!-- Pane Roster -->
            <div id="opane-roster" style="opacity:0;position:absolute;inset:0;">
              <div style="font-weight:700;font-size:14px;color:#4A6457;margin-bottom:14px;">Pasangkan Personel ke Unit TRC-04</div>
              <div style="margin-bottom:12px;">
                <label class="field-label">Personel Aktif</label>
                <div class="input-box" id="box-personel"><span id="txt-personel">Budi Santoso (RAPI-0406)</span></div>
              </div>
              <div style="margin-bottom:16px;">
                <label class="field-label">Peran Lapangan</label>
                <div class="input-box" id="box-peran"><span id="txt-peran">Komandan Regu</span></div>
              </div>
              <div class="btn btn-primary" id="btn-save-roster" style="width:100%;">✓ Simpan Penugasan Roster</div>
              <div id="roster-saved" class="op-item" style="margin-top:14px;opacity:0;background:#ECFDF5;border-color:#86EFAC;">
                <div><strong>Budi Santoso</strong> → TRC-04<div class="tbl-meta">Komandan Regu · Aktif</div></div>
                <span class="badge badge-green">Terpasang</span>
              </div>
            </div>

            <!-- Pane Dispatch -->
            <div id="opane-dispatch" style="opacity:0;position:absolute;inset:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <span style="font-weight:700;font-size:14px;color:#4A6457;">Penugasan Dispatch</span>
                <div class="btn btn-primary btn-sm" id="btn-add-dispatch">+ Kirim Dispatch</div>
              </div>
              <div id="dispatch-card-new" class="op-item" style="opacity:0;background:#ECFDF5;border-color:#86EFAC;flex-direction:column;align-items:flex-start;gap:6px;">
                <div style="display:flex;justify-content:space-between;width:100%;"><strong>TRC-04 → Banjir Jl. Bukit Datuk</strong><span class="badge badge-blue" id="disp-st-badge">Dikirim</span></div>
                <div class="tbl-meta">Catatan: Masuk lewat simpang RSUD, bawa 2 perahu karet.</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Map with Route & SOS -->
        <div class="map-box" style="height:100%;">
          """ + dumai_map_svg(1260, 815) + """
          <svg viewBox="0 0 1260 815" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">
            <path id="dispatch-route" d="M 320 260 Q 520 320 760 470" fill="none" stroke="#0B4F32" stroke-width="6" stroke-dasharray="14 10" stroke-linecap="round" opacity="0"/>
          </svg>
          <!-- Posko pin -->
          <div style="position:absolute;left:24%;top:30%;background:#0B4F32;color:#FFF;padding:6px 12px;border-radius:9px;font-size:12.5px;font-weight:800;box-shadow:0 4px 12px rgba(0,0,0,0.2);">🏢 Posko TRC-04</div>
          <!-- Target Incident + SOS pulse -->
          <div id="sos-map-pin" style="position:absolute;left:59%;top:56%;">
            <div id="sos-ring" style="position:absolute;left:-44px;top:-44px;width:88px;height:88px;border-radius:50%;background:rgba(220,38,38,0.34);opacity:0;"></div>
            <div style="position:absolute;left:-14px;top:-14px;width:28px;height:28px;border-radius:50%;background:#DC2626;border:4px solid #FFF;"></div>
            <div style="position:absolute;left:20px;top:-18px;background:#FFF;border:1.5px solid #DC2626;color:#991B1B;padding:5px 11px;border-radius:8px;font-size:12.5px;font-weight:800;white-space:nowrap;">⚠ Banjir Bukit Datuk</div>
          </div>
        </div>
      </div>

      <!-- Modal Tambah Unit -->
      <div class="modal-backdrop" id="unit-modal-bg">
        <div class="modal-card" id="unit-modal-card" style="width:520px;">
          <div class="modal-header"><div class="modal-header-title">+ Tambah Unit Baru</div></div>
          <div class="modal-body" style="display:flex;flex-direction:column;gap:14px;">
            <div><label class="field-label">Kode Unit</label><div class="input-box" id="box-ukode"><span id="txt-ukode" class="placeholder" data-placeholder="cth: TRC-04">cth: TRC-04</span><span class="caret" id="car-ukode"></span></div></div>
            <div><label class="field-label">Nama Unit</label><div class="input-box" id="box-unama"><span id="txt-unama" class="placeholder" data-placeholder="Nama unit">Nama unit</span><span class="caret" id="car-unama"></span></div></div>
            <div><label class="field-label">Tipe Unit</label><div class="input-box"><span>Evakuasi</span></div></div>
          </div>
          <div class="modal-footer"><div class="btn btn-primary" id="btn-save-unit">✓ Simpan Unit</div></div>
        </div>
      </div>

      <!-- Modal Kirim Dispatch -->
      <div class="modal-backdrop" id="disp-modal-bg">
        <div class="modal-card" id="disp-modal-card" style="width:560px;">
          <div class="modal-header"><div class="modal-header-title">➤ Kirim Dispatch ke Lapangan</div></div>
          <div class="modal-body" style="display:flex;flex-direction:column;gap:14px;">
            <div><label class="field-label">Kejadian Tujuan</label><div class="input-box"><span>Banjir di Jl. Bukit Datuk (Dumai Selatan)</span></div></div>
            <div><label class="field-label">Unit Tersedia</label><div class="input-box"><span>TRC-04 · Tim Reaksi Cepat 04</span></div></div>
            <div><label class="field-label">Catatan Akses</label><div class="input-box" id="box-dnote"><span id="txt-dnote" class="placeholder" data-placeholder="Catatan rute / peralatan...">Catatan rute / peralatan...</span><span class="caret" id="car-dnote"></span></div></div>
          </div>
          <div class="modal-footer"><div class="btn btn-primary" id="btn-send-disp">➤ Kirim Dispatch</div></div>
        </div>
      </div>

      <div class="toast" id="toast-op">✓ Alert SOS terselesaikan · Operasi kembali normal</div>
    </div>
    """

    extra_css = """
    .op-item {
      display: flex; align-items: center; justify-content: space-between;
      padding: 13px 16px; border-radius: 12px; border: 1px solid #DFEAE4;
      background: #FFFFFF; margin-bottom: 10px; font-size: 14px;
    }
    """

    scene_js = r"""
    const s1 = SEGS["add-unit"].start;
    const s2 = SEGS["set-roster"].start;
    const s3 = SEGS["send-dispatch"].start;
    const s4 = SEGS["route-visible"].start;
    const s5 = SEGS["handle-sos"].start;
    const s6 = SEGS["wrap"].start;

    function opTab(id, at) {
      tl.call(() => {
        ["unit","roster","dispatch"].forEach(k => {
          document.getElementById("otab-" + k).classList.toggle("active", k === id);
          document.getElementById("opane-" + k).style.opacity = k === id ? "1" : "0";
        });
      }, null, at);
    }

    // Step 1: Add Unit
    moveCursor(tl, 510, 250, s1 + 0.15, 0.5);
    clickAt(tl, 510, 250, "#btn-add-unit", s1 + 0.7);
    openModal(tl, "#unit-modal-bg", "#unit-modal-card", s1 + 0.78);
    moveCursor(tl, 880, 395, s1 + 1.15, 0.35);
    typeText(tl, "#box-ukode", "#txt-ukode", "#car-ukode", "TRC-04", s1 + 1.55, 0.7);
    typeText(tl, "#box-unama", "#txt-unama", "#car-unama", "Tim Reaksi Cepat 04", s1 + 2.4, 1.2);
    moveCursor(tl, 1140, 650, s1 + 3.8, 0.4);
    clickAt(tl, 1140, 650, "#btn-save-unit", s1 + 4.25);
    closeModal(tl, "#unit-modal-bg", "#unit-modal-card", s1 + 4.4);
    tl.to("#unit-new-row", { height: 68, paddingTop: 13, paddingBottom: 13, opacity: 1, duration: 0.45 }, s1 + 4.6);

    // Step 2: Set Roster
    moveCursor(tl, 310, 185, s2 + 0.15, 0.45);
    clickAt(tl, 310, 185, "#otab-roster", s2 + 0.65);
    opTab("roster", s2 + 0.7);
    moveCursor(tl, 310, 445, s2 + 1.6, 0.5);
    clickAt(tl, 310, 445, "#btn-save-roster", s2 + 2.2);
    tl.to("#roster-saved", { opacity: 1, duration: 0.4 }, s2 + 2.35);

    // Step 3: Send Dispatch
    moveCursor(tl, 485, 185, s3 + 0.15, 0.45);
    clickAt(tl, 485, 185, "#otab-dispatch", s3 + 0.65);
    opTab("dispatch", s3 + 0.7);
    moveCursor(tl, 495, 250, s3 + 0.9, 0.4);
    clickAt(tl, 495, 250, "#btn-add-dispatch", s3 + 1.35);
    openModal(tl, "#disp-modal-bg", "#disp-modal-card", s3 + 1.42);
    typeText(tl, "#box-dnote", "#txt-dnote", "#car-dnote", "Masuk lewat simpang RSUD, bawa 2 perahu karet.", s3 + 1.9, 1.8);
    moveCursor(tl, 1145, 650, s3 + 3.8, 0.4);
    clickAt(tl, 1145, 650, "#btn-send-disp", s3 + 4.25);
    closeModal(tl, "#disp-modal-bg", "#disp-modal-card", s3 + 4.4);
    tl.to("#dispatch-card-new", { opacity: 1, duration: 0.4 }, s3 + 4.55);

    // Step 4: Route animates on map
    tl.to("#dispatch-route", { opacity: 1, duration: 0.4 }, s4 + 0.1);
    tl.fromTo("#dispatch-route", { strokeDashoffset: 180 }, { strokeDashoffset: 0, duration: 2.8, ease: "none" }, s4 + 0.15);
    camTo(tl, 1.14, -210, -45, s4 + 0.2, 0.75);

    // Step 5: SOS Alert pops in -> Akui Alert
    camTo(tl, 1.0, 0, 0, s5 + 0.05, 0.5);
    tl.to("#sos-banner", { opacity: 1, y: 0, duration: 0.4, ease: "back.out(1.4)" }, s5 + 0.15);
    tl.to("#sos-ring", { opacity: 0.9, scale: 1.9, duration: 1.1, repeat: 5, ease: "power1.out" }, s5 + 0.25);
    moveCursor(tl, 1140, 115, s5 + 1.5, 0.55);
    clickAt(tl, 1140, 115, "#btn-akui-sos", s5 + 2.15);
    tl.call(() => {
      document.getElementById("btn-akui-sos").textContent = "✓ Diakui";
      document.getElementById("btn-selesai-sos").style.opacity = "1";
    }, null, s5 + 2.25);

    // Step 6: Selesaikan SOS
    moveCursor(tl, 1255, 115, s6 + 0.2, 0.45);
    clickAt(tl, 1255, 115, "#btn-selesai-sos", s6 + 0.75);
    tl.to("#sos-banner", { opacity: 0, y: -60, duration: 0.35 }, s6 + 0.95);
    tl.call(() => {
      const b = document.getElementById("disp-st-badge");
      b.textContent = "Selesai"; b.className = "badge badge-green";
    }, null, s6 + 1.0);
    showToast(tl, "#toast-op", s6 + 1.1, 3.0);
    """
    return stage_html, extra_css, scene_js
