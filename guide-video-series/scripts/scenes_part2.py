"""Interactive HTML/CSS/GSAP mock UI scenes for guides 5-8:
map-resources, custom-markers, members-access, logs-reports."""

from __future__ import annotations

from mock_ui_shell import dumai_map_svg, rapi_navbar_html


def scene_map_resources() -> tuple[str, str, str]:
    stage_html = rapi_navbar_html("Kelola", True, "Administrator") + """
    <div class="page-body">
      <!-- View A: Posko -->
      <div id="view-posko">
        <div class="page-header">
          <div>
            <h1 class="page-title">Posko</h1>
            <p class="page-sub">Kelola lokasi posko, kapasitas, okupansi, fasilitas, dan kontak koordinator.</p>
          </div>
          <div class="header-actions">
            <div class="btn btn-primary" id="btn-add-posko">+ Tambah Posko</div>
          </div>
        </div>
        <div class="card table-wrap">
          <div class="tbl-head" style="grid-template-columns: 2fr 1.5fr 1fr 1.2fr 1fr 90px;">
            <div>NAMA POSKO</div><div>ALAMAT</div><div>STATUS</div><div>OKUPANSI / KAP.</div><div>FASILITAS</div><div>AKSI</div>
          </div>
          <div class="tbl-row highlight" id="posko-new-row" style="grid-template-columns: 2fr 1.5fr 1fr 1.2fr 1fr 90px; height:0; padding-top:0; padding-bottom:0; opacity:0; overflow:hidden;">
            <div><div class="tbl-title">Posko Bukit Datuk</div><div class="tbl-meta">Koordinator: Hendra (0812-xxxx)</div></div>
            <div>Jl. Bukit Datuk No. 12</div>
            <div><span class="badge badge-green">Aktif</span></div>
            <div><strong id="posko-occ-txt">0 / 120</strong> orang</div>
            <div>Dapur, Medis</div>
            <div><div class="btn btn-soft btn-sm" id="btn-edit-posko">✎ Edit</div></div>
          </div>
          <div class="tbl-row" style="grid-template-columns: 2fr 1.5fr 1fr 1.2fr 1fr 90px;">
            <div><div class="tbl-title">Posko Induk Dumai Kota</div><div class="tbl-meta">Koordinator: Agus Salim</div></div>
            <div>Jl. HR Soebrantas</div>
            <div><span class="badge badge-green">Aktif</span></div>
            <div><strong>45 / 200</strong> orang</div>
            <div>Dapur, Medis, MCK</div>
            <div><div class="btn btn-outline btn-sm">✎ Edit</div></div>
          </div>
        </div>
      </div>

      <!-- View B: Titik Evakuasi -->
      <div id="view-evac" style="position:absolute;inset:28px 40px;opacity:0;transform:translateX(40px);">
        <div class="page-header">
          <div>
            <h1 class="page-title">Titik Evakuasi</h1>
            <p class="page-sub">Area kumpul aman dengan akses kendaraan, aksesibilitas, dan koordinat peta terpisah dari Posko.</p>
          </div>
          <div class="header-actions">
            <div class="btn btn-primary" id="btn-add-evac">+ Tambah Titik</div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1.1fr 1fr;gap:22px;height:660px;">
          <div class="card table-wrap">
            <div class="tbl-head" style="grid-template-columns: 1.8fr 1fr 1.3fr;">
              <div>TITIK EVAKUASI</div><div>KAPASITAS</div><div>AKSES KENDARAAN</div>
            </div>
            <div class="tbl-row highlight" id="evac-new-row" style="grid-template-columns: 1.8fr 1fr 1.3fr; opacity:0;">
              <div><div class="tbl-title">Lapangan Merdeka Dumai</div><div class="tbl-meta">Ramah disabilitas · 1.669, 101.448</div></div>
              <div><strong>300</strong> orang</div>
              <div><span class="badge badge-blue">Truk & Ambulans</span></div>
            </div>
            <div class="tbl-row" style="grid-template-columns: 1.8fr 1fr 1.3fr;">
              <div><div class="tbl-title">Stadion Mini Dumai Timur</div><div class="tbl-meta">1.672, 101.455</div></div>
              <div><strong>450</strong> orang</div>
              <div><span class="badge badge-blue">Truk & Bus</span></div>
            </div>
          </div>
          <div class="map-box">
            """ + dumai_map_svg(820, 660) + """
            <div id="evac-pin" style="position:absolute;left:54%;top:44%;opacity:0;transform:translateY(-28px);">
              <div style="background:#0284C7;color:#FFF;padding:7px 14px;border-radius:10px;font-size:13px;font-weight:800;box-shadow:0 8px 20px rgba(2,132,199,0.35);">📍 Lapangan Merdeka (300 org)</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Tambah Posko -->
      <div class="modal-backdrop" id="posko-modal-bg">
        <div class="modal-card" id="posko-modal-card" style="width:660px;">
          <div class="modal-header"><div class="modal-header-title">🏕 Tambah Posko Baru</div></div>
          <div class="modal-body" style="display:flex;flex-direction:column;gap:14px;">
            <div style="display:grid;grid-template-columns:1.5fr 1fr;gap:14px;">
              <div><label class="field-label">Nama Posko</label><div class="input-box" id="box-pnama"><span id="txt-pnama" class="placeholder" data-placeholder="Nama posko...">Nama posko...</span><span class="caret" id="car-pnama"></span></div></div>
              <div><label class="field-label">Kapasitas (orang)</label><div class="input-box" id="box-pkap"><span id="txt-pkap" class="placeholder" data-placeholder="0">0</span><span class="caret" id="car-pkap"></span></div></div>
            </div>
            <div><label class="field-label">Alamat Lengkap</label><div class="input-box" id="box-palm"><span id="txt-palm" class="placeholder" data-placeholder="Alamat posko...">Alamat posko...</span><span class="caret" id="car-palm"></span></div></div>
            <div>
              <label class="field-label">Fasilitas Tersedia</label>
              <div style="display:flex;gap:10px;">
                <div class="check-chip" id="f-dapur"><span class="check-box">✓</span> Dapur Umum</div>
                <div class="check-chip" id="f-medis"><span class="check-box">✓</span> Pos Medis</div>
                <div class="check-chip"><span class="check-box">✓</span> Air Bersih</div>
              </div>
            </div>
          </div>
          <div class="modal-footer"><div class="btn btn-primary" id="btn-save-posko">✓ Simpan Posko</div></div>
        </div>
      </div>

      <!-- Modal Tambah Titik Evakuasi -->
      <div class="modal-backdrop" id="evac-modal-bg">
        <div class="modal-card" id="evac-modal-card" style="width:680px;">
          <div class="modal-header"><div class="modal-header-title">📍 Tambah Titik Evakuasi</div></div>
          <div class="modal-body" style="display:flex;flex-direction:column;gap:14px;">
            <div style="display:grid;grid-template-columns:1.5fr 1fr;gap:14px;">
              <div><label class="field-label">Nama Titik Evakuasi</label><div class="input-box" id="box-enama"><span id="txt-enama" class="placeholder" data-placeholder="Nama titik...">Nama titik...</span><span class="caret" id="car-enama"></span></div></div>
              <div><label class="field-label">Kapasitas</label><div class="input-box" id="box-ekap"><span id="txt-ekap" class="placeholder" data-placeholder="0">0</span><span class="caret" id="car-ekap"></span></div></div>
            </div>
            <div style="display:flex;gap:12px;align-items:center;">
              <div class="check-chip" id="e-akses"><span class="check-box">✓</span> Truk & Ambulans</div>
              <div class="check-chip" id="e-disab"><span class="check-box">✓</span> Akses Disabilitas</div>
            </div>
            <div class="map-box" id="mini-evac-map" style="height:175px;">
              """ + dumai_map_svg(620, 175) + """
              <div id="mini-evac-pin" style="position:absolute;left:56%;top:48%;width:22px;height:22px;border-radius:50%;background:#0284C7;border:4px solid #FFF;opacity:0;transform:scale(0.3);"></div>
            </div>
          </div>
          <div class="modal-footer"><div class="btn btn-primary" id="btn-save-evac">✓ Simpan Titik</div></div>
        </div>
      </div>

      <div class="toast" id="toast-res">✓ Data diperbarui · Peta operasional tersinkron</div>
    </div>
    """

    extra_css = ""

    scene_js = r"""
    const s1 = SEGS["open-posko"].start;
    const s2 = SEGS["fill-posko"].start;
    const s3 = SEGS["open-evac"].start;
    const s4 = SEGS["evac-access"].start;
    const s5 = SEGS["update-occ"].start;
    const s6 = SEGS["wrap"].start;

    // Step 1: Open Kelola -> Posko -> click Tambah Posko
    moveCursor(tl, 1145, 34, s1 + 0.1, 0.5);
    clickAt(tl, 1145, 34, "#nav-kelola", s1 + 0.65);
    tl.to("#kelola-dropdown", { opacity: 1, y: 0, scale: 1, duration: 0.2 }, s1 + 0.7);
    tl.call(() => { document.getElementById("dd-posko").classList.add("hover"); }, null, s1 + 1.0);
    tl.to("#kelola-dropdown", { opacity: 0, duration: 0.18 }, s1 + 1.45);
    moveCursor(tl, 1775, 128, s1 + 1.5, 0.55);
    clickAt(tl, 1775, 128, "#btn-add-posko", s1 + 2.15);
    openModal(tl, "#posko-modal-bg", "#posko-modal-card", s1 + 2.25);

    // Step 2: Fill Posko
    typeText(tl, "#box-pnama", "#txt-pnama", "#car-pnama", "Posko Bukit Datuk", s2 + 0.15, 1.1);
    typeText(tl, "#box-pkap", "#txt-pkap", "#car-pkap", "120", s2 + 1.35, 0.45);
    typeText(tl, "#box-palm", "#txt-palm", "#car-palm", "Jl. Bukit Datuk No. 12", s2 + 1.9, 1.0);
    moveCursor(tl, 740, 560, s2 + 2.9, 0.35);
    clickAt(tl, 740, 560, "#f-dapur", s2 + 3.3);
    tl.call(() => { document.getElementById("f-dapur").classList.add("checked"); }, null, s2 + 3.35);
    moveCursor(tl, 900, 560, s2 + 3.55, 0.3);
    clickAt(tl, 900, 560, "#f-medis", s2 + 3.9);
    tl.call(() => { document.getElementById("f-medis").classList.add("checked"); }, null, s2 + 3.95);
    moveCursor(tl, 1185, 650, s2 + 4.2, 0.35);
    clickAt(tl, 1185, 650, "#btn-save-posko", s2 + 4.65);
    closeModal(tl, "#posko-modal-bg", "#posko-modal-card", s2 + 4.8);
    tl.to("#posko-new-row", { height: 74, paddingTop: 15, paddingBottom: 15, opacity: 1, duration: 0.45 }, s2 + 5.0);

    // Step 3: Switch to Titik Evakuasi & open modal
    tl.to("#view-posko", { opacity: 0, x: -30, duration: 0.35 }, s3 + 0.3);
    tl.to("#view-evac", { opacity: 1, x: 0, duration: 0.4 }, s3 + 0.45);
    moveCursor(tl, 1785, 128, s3 + 1.0, 0.5);
    clickAt(tl, 1785, 128, "#btn-add-evac", s3 + 1.55);
    openModal(tl, "#evac-modal-bg", "#evac-modal-card", s3 + 1.65);
    typeText(tl, "#box-enama", "#txt-enama", "#car-enama", "Lapangan Merdeka Dumai", s3 + 2.1, 1.25);
    typeText(tl, "#box-ekap", "#txt-ekap", "#car-ekap", "300", s3 + 3.45, 0.45);

    // Step 4: Vehicle access, accessibility & map click
    moveCursor(tl, 760, 445, s4 + 0.15, 0.4);
    clickAt(tl, 760, 445, "#e-akses", s4 + 0.6);
    tl.call(() => { document.getElementById("e-akses").classList.add("checked"); }, null, s4 + 0.65);
    moveCursor(tl, 960, 445, s4 + 0.85, 0.35);
    clickAt(tl, 960, 445, "#e-disab", s4 + 1.25);
    tl.call(() => { document.getElementById("e-disab").classList.add("checked"); }, null, s4 + 1.3);
    moveCursor(tl, 995, 575, s4 + 1.65, 0.5);
    clickAt(tl, 995, 575, "#mini-evac-map", s4 + 2.2);
    tl.to("#mini-evac-pin", { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, s4 + 2.25);
    moveCursor(tl, 1185, 725, s4 + 3.0, 0.4);
    clickAt(tl, 1185, 725, "#btn-save-evac", s4 + 3.5);
    closeModal(tl, "#evac-modal-bg", "#evac-modal-card", s4 + 3.65);
    tl.to("#evac-new-row", { opacity: 1, duration: 0.4 }, s4 + 3.8);
    tl.to("#evac-pin", { opacity: 1, y: 0, duration: 0.45, ease: "back.out(1.6)" }, s4 + 3.9);

    // Step 5: Back to Posko & update occupancy
    tl.to("#view-evac", { opacity: 0, duration: 0.3 }, s5 + 0.2);
    tl.to("#view-posko", { opacity: 1, x: 0, duration: 0.35 }, s5 + 0.35);
    moveCursor(tl, 1800, 255, s5 + 0.9, 0.5);
    clickAt(tl, 1800, 255, "#btn-edit-posko", s5 + 1.48);
    tl.call(() => { document.getElementById("posko-occ-txt").textContent = "68 / 120"; }, null, s5 + 1.65);
    showToast(tl, "#toast-res", s5 + 1.75, 3.2);
    """
    return stage_html, extra_css, scene_js


def scene_custom_markers() -> tuple[str, str, str]:
    stage_html = rapi_navbar_html("Kelola", True, "Administrator") + """
    <div class="page-body">
      <div class="page-header">
        <div>
          <h1 class="page-title">Marker Kustom</h1>
          <p class="page-sub">Atur jenis marker seragam beserta atribut, lalu tambahkan titik ke peta.</p>
        </div>
        <div class="header-actions">
          <div class="tabs">
            <div class="tab active" id="cm-tab-jenis">Jenis Marker</div>
            <div class="tab" id="cm-tab-marker">Marker</div>
          </div>
          <div class="btn btn-primary" id="btn-cm-action">+ Buat Jenis</div>
        </div>
      </div>

      <!-- Pane Jenis -->
      <div id="cm-pane-jenis">
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px;">
          <div class="card" id="jenis-new-card" style="padding:20px;border:2px solid #0EA5E9;background:#F0F9FF;opacity:0;transform:scale(0.92);">
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
              <div style="width:42px;height:42px;border-radius:12px;background:#0EA5E9;color:#FFF;display:flex;align-items:center;justify-content:center;font-size:20px;">💧</div>
              <div><div style="font-weight:800;font-size:16px;">Pompa Air</div><div class="tbl-meta">Warna #0EA5E9 · Pin Bulat</div></div>
            </div>
            <span class="badge badge-blue">Atribut: Kapasitas (L/s)</span>
          </div>
          <div class="card" style="padding:20px;">
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
              <div style="width:42px;height:42px;border-radius:12px;background:#F59E0B;color:#FFF;display:flex;align-items:center;justify-content:center;font-size:20px;">📦</div>
              <div><div style="font-weight:800;font-size:16px;">Gudang Logistik</div><div class="tbl-meta">Warna #F59E0B · Pin Kotak</div></div>
            </div>
            <span class="badge badge-amber">Atribut: Stok Paket</span>
          </div>
          <div class="card" style="padding:20px;">
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
              <div style="width:42px;height:42px;border-radius:12px;background:#10B981;color:#FFF;display:flex;align-items:center;justify-content:center;font-size:20px;">📡</div>
              <div><div style="font-weight:800;font-size:16px;">Repeater Radio</div><div class="tbl-meta">Warna #10B981 · Pin Menara</div></div>
            </div>
            <span class="badge badge-green">Atribut: Frekuensi VHF</span>
          </div>
        </div>
      </div>

      <!-- Pane Marker + Map -->
      <div id="cm-pane-marker" style="position:absolute;left:40px;right:40px;top:116px;bottom:28px;opacity:0;pointer-events:none;">
        <div style="display:grid;grid-template-columns:1fr 1.15fr;gap:22px;height:100%;">
          <div class="card table-wrap">
            <div class="tbl-head" style="grid-template-columns: 1.7fr 1fr 0.8fr;">
              <div>MARKER</div><div>JENIS</div><div>STATUS</div>
            </div>
            <div class="tbl-row highlight" id="cm-row-new" style="grid-template-columns: 1.7fr 1fr 0.8fr; opacity:0;">
              <div><div class="tbl-title">Pompa Air Jl. Sudirman</div><div class="tbl-meta">Kapasitas: 250 L/s</div></div>
              <div><span class="badge badge-blue">💧 Pompa Air</span></div>
              <div><span class="badge badge-green">Aktif</span></div>
            </div>
            <div class="tbl-row" style="grid-template-columns: 1.7fr 1fr 0.8fr;">
              <div><div class="tbl-title">Repeater RAPI Dumai Kota</div><div class="tbl-meta">Frekuensi: 143.500 MHz</div></div>
              <div><span class="badge badge-green">📡 Repeater</span></div>
              <div><span class="badge badge-green">Aktif</span></div>
            </div>
          </div>
          <div class="map-box">
            """ + dumai_map_svg(940, 700) + """
            <div id="cm-map-pin" style="position:absolute;left:49%;top:45%;opacity:0;transform:translateY(-35px) scale(0.5);">
              <div style="width:42px;height:42px;border-radius:50%;background:#0EA5E9;border:4px solid #FFF;display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 8px 20px rgba(14,165,233,0.45);">💧</div>
              <div style="position:absolute;left:50px;top:-6px;background:#0F172A;color:#FFF;padding:8px 14px;border-radius:10px;white-space:nowrap;font-size:13px;font-weight:700;">
                Pompa Air Jl. Sudirman<div style="color:#7DD3FC;font-size:11.5px;">Kapasitas: 250 L/s · Aktif</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Buat Jenis -->
      <div class="modal-backdrop" id="jenis-modal-bg">
        <div class="modal-card" id="jenis-modal-card" style="width:600px;">
          <div class="modal-header"><div class="modal-header-title">+ Buat Jenis Marker</div></div>
          <div class="modal-body" style="display:flex;flex-direction:column;gap:14px;">
            <div><label class="field-label">Nama Jenis</label><div class="input-box" id="box-jnama"><span id="txt-jnama" class="placeholder" data-placeholder="cth: Pompa Air">cth: Pompa Air</span><span class="caret" id="car-jnama"></span></div></div>
            <div>
              <label class="field-label">Warna & Ikon Pin</label>
              <div style="display:flex;gap:12px;align-items:center;">
                <div class="swatch" id="sw-blue" style="background:#0EA5E9;">💧</div>
                <div class="swatch" style="background:#F59E0B;">📦</div>
                <div class="swatch" style="background:#10B981;">📡</div>
                <div class="swatch" style="background:#EF4444;">🏥</div>
              </div>
            </div>
            <div><label class="field-label">Atribut Kustom</label><div class="input-box" id="box-jattr"><span id="txt-jattr" class="placeholder" data-placeholder="cth: Kapasitas (L/s)">cth: Kapasitas (L/s)</span><span class="caret" id="car-jattr"></span></div></div>
          </div>
          <div class="modal-footer"><div class="btn btn-primary" id="btn-save-jenis">✓ Simpan Jenis</div></div>
        </div>
      </div>

      <!-- Modal Tambah Marker -->
      <div class="modal-backdrop" id="mk-modal-bg">
        <div class="modal-card" id="mk-modal-card" style="width:640px;">
          <div class="modal-header"><div class="modal-header-title">📌 Tambah Marker Kustom</div></div>
          <div class="modal-body" style="display:flex;flex-direction:column;gap:13px;">
            <div style="display:grid;grid-template-columns:1fr 1.4fr;gap:12px;">
              <div><label class="field-label">Jenis Marker</label><div class="input-box"><span>💧 Pompa Air</span></div></div>
              <div><label class="field-label">Judul Marker</label><div class="input-box" id="box-mjudul"><span id="txt-mjudul" class="placeholder" data-placeholder="Judul lokasi...">Judul lokasi...</span><span class="caret" id="car-mjudul"></span></div></div>
            </div>
            <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:12px;">
              <div><label class="field-label">Alamat</label><div class="input-box" id="box-malm"><span id="txt-malm" class="placeholder" data-placeholder="Alamat...">Alamat...</span><span class="caret" id="car-malm"></span></div></div>
              <div><label class="field-label">Kapasitas (L/s)</label><div class="input-box" id="box-mkap"><span id="txt-mkap" class="placeholder" data-placeholder="cth: 250 L/s">cth: 250 L/s</span><span class="caret" id="car-mkap"></span></div></div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;background:#F4F9F6;padding:12px 16px;border-radius:11px;">
              <span style="font-weight:700;font-size:14px;">Status Aktif di Peta</span>
              <div class="toggle" id="mk-toggle"><div class="toggle-knob"></div></div>
            </div>
          </div>
          <div class="modal-footer"><div class="btn btn-primary" id="btn-save-mk">✓ Simpan Marker</div></div>
        </div>
      </div>

      <div class="toast" id="toast-cm">✓ Marker kustom Pompa Air tampil aktif di peta</div>
    </div>
    """

    extra_css = """
    .swatch {
      width: 44px; height: 44px; border-radius: 12px; color: #FFF;
      display: flex; align-items: center; justify-content: center; font-size: 20px;
      border: 3px solid transparent;
    }
    .swatch.selected { border-color: #0B1F16; transform: scale(1.1); }
    """

    scene_js = r"""
    const s1 = SEGS["open-type"].start;
    const s2 = SEGS["fill-type"].start;
    const s3 = SEGS["switch-marker"].start;
    const s4 = SEGS["fill-marker"].start;
    const s5 = SEGS["activate-save"].start;
    const s6 = SEGS["wrap"].start;

    // Step 1: Click Buat Jenis
    moveCursor(tl, 1795, 128, s1 + 0.2, 0.55);
    clickAt(tl, 1795, 128, "#btn-cm-action", s1 + 0.85);
    openModal(tl, "#jenis-modal-bg", "#jenis-modal-card", s1 + 0.95);

    // Step 2: Fill Jenis
    typeText(tl, "#box-jnama", "#txt-jnama", "#car-jnama", "Pompa Air", s2 + 0.15, 0.95);
    moveCursor(tl, 710, 480, s2 + 1.25, 0.4);
    clickAt(tl, 710, 480, "#sw-blue", s2 + 1.7);
    tl.call(() => { document.getElementById("sw-blue").classList.add("selected"); }, null, s2 + 1.75);
    typeText(tl, "#box-jattr", "#txt-jattr", "#car-jattr", "Kapasitas (L/s)", s2 + 2.1, 1.15);

    // Step 3: Save Jenis & switch to tab Marker
    moveCursor(tl, 1170, 648, s3 + 0.1, 0.4);
    clickAt(tl, 1170, 648, "#btn-save-jenis", s3 + 0.55);
    closeModal(tl, "#jenis-modal-bg", "#jenis-modal-card", s3 + 0.7);
    tl.to("#jenis-new-card", { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.4)" }, s3 + 0.85);

    moveCursor(tl, 1650, 128, s3 + 1.5, 0.45);
    clickAt(tl, 1650, 128, "#cm-tab-marker", s3 + 2.0);
    tl.call(() => {
      document.getElementById("cm-tab-jenis").classList.remove("active");
      document.getElementById("cm-tab-marker").classList.add("active");
      document.getElementById("btn-cm-action").textContent = "+ Tambah Marker";
      document.getElementById("cm-pane-jenis").style.opacity = "0";
      document.getElementById("cm-pane-marker").style.opacity = "1";
    }, null, s3 + 2.05);
    moveCursor(tl, 1795, 128, s3 + 2.45, 0.35);
    clickAt(tl, 1795, 128, "#btn-cm-action", s3 + 2.88);
    openModal(tl, "#mk-modal-bg", "#mk-modal-card", s3 + 2.98);

    // Step 4: Fill Marker details
    typeText(tl, "#box-mjudul", "#txt-mjudul", "#car-mjudul", "Pompa Air Jl. Sudirman", s4 + 0.2, 1.3);
    typeText(tl, "#box-malm", "#txt-malm", "#car-malm", "Jl. Jend. Sudirman No. 45", s4 + 1.7, 1.15);
    typeText(tl, "#box-mkap", "#txt-mkap", "#car-mkap", "250 L/s", s4 + 3.0, 0.7);

    // Step 5: Flip Active Toggle ON & Save
    moveCursor(tl, 1215, 585, s5 + 0.2, 0.45);
    clickAt(tl, 1215, 585, "#mk-toggle", s5 + 0.72);
    tl.call(() => { document.getElementById("mk-toggle").classList.add("on"); }, null, s5 + 0.78);
    moveCursor(tl, 1175, 675, s5 + 1.35, 0.45);
    clickAt(tl, 1175, 675, "#btn-save-mk", s5 + 1.88);
    closeModal(tl, "#mk-modal-bg", "#mk-modal-card", s5 + 2.05);

    // Step 6: Pin drops onto map + row appears
    tl.to("#cm-row-new", { opacity: 1, duration: 0.4 }, s6 + 0.05);
    tl.to("#cm-map-pin", { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "bounce.out" }, s6 + 0.15);
    showToast(tl, "#toast-cm", s6 + 0.2, 3.0);
    camTo(tl, 1.12, -180, -35, s6 + 0.3, 0.7);
    """
    return stage_html, extra_css, scene_js


def scene_members_access() -> tuple[str, str, str]:
    stage_html = rapi_navbar_html("Kelola", True, "Administrator") + """
    <div class="page-body">
      <div class="page-header">
        <div>
          <h1 class="page-title">Pengguna & Akses</h1>
          <p class="page-sub">Kelola akun anggota, periksa status aktif, dan berikan role sesuai tanggung jawab.</p>
        </div>
        <div class="header-actions">
          <div class="btn btn-primary" id="btn-add-user">+ Tambah Pengguna</div>
        </div>
      </div>

      <div class="toolbar">
        <div class="search-input" id="box-usearch"><span>🔍</span><span id="txt-usearch" class="placeholder" data-placeholder="Cari nama, email, atau ID anggota...">Cari nama, email, atau ID anggota...</span><span class="caret" id="car-usearch"></span></div>
        <div class="filter-select"><span>Semua Role</span><span>▾</span></div>
        <div class="filter-select"><span>Semua Status</span><span>▾</span></div>
      </div>

      <div class="card table-wrap">
        <div class="tbl-head" style="grid-template-columns: 1.8fr 1.8fr 1fr 0.9fr 110px;">
          <div>NAMA PENGGUNA</div><div>EMAIL</div><div>ROLE</div><div>STATUS</div><div>AKSI</div>
        </div>
        <div class="tbl-row highlight" id="user-new-row" style="grid-template-columns: 1.8fr 1.8fr 1fr 0.9fr 110px; height:0; padding-top:0; padding-bottom:0; opacity:0; overflow:hidden;">
          <div><div class="tbl-title">Siti Rahma</div><div class="tbl-meta">ID: RAPI-0412</div></div>
          <div>siti@rapidumai.id</div>
          <div><span class="badge badge-blue">Anggota</span></div>
          <div><span class="badge badge-green">Aktif</span></div>
          <div><div class="btn btn-soft btn-sm" id="btn-edit-user">✎ Edit</div></div>
        </div>
        <div class="tbl-row" id="user-budi" style="grid-template-columns: 1.8fr 1.8fr 1fr 0.9fr 110px;">
          <div><div class="tbl-title">Budi Santoso</div><div class="tbl-meta">ID: RAPI-0406</div></div>
          <div>budi@rapidumai.id</div>
          <div><span class="badge badge-blue">Anggota</span></div>
          <div><span class="badge badge-green">Aktif</span></div>
          <div><div class="btn btn-outline btn-sm">✎ Edit</div></div>
        </div>
        <div class="tbl-row" id="user-admin" style="grid-template-columns: 1.8fr 1.8fr 1fr 0.9fr 110px;">
          <div><div class="tbl-title">Nanda Kurniawan</div><div class="tbl-meta">ID: RAPI-0001</div></div>
          <div>admin@rapidumai.id</div>
          <div><span class="badge badge-emerald">Administrator</span></div>
          <div><span class="badge badge-green">Aktif</span></div>
          <div><div class="btn btn-outline btn-sm">✎ Edit</div></div>
        </div>
      </div>

      <!-- Modal Tambah Pengguna -->
      <div class="modal-backdrop" id="user-modal-bg">
        <div class="modal-card" id="user-modal-card" style="width:580px;">
          <div class="modal-header"><div class="modal-header-title">👤 Tambah Pengguna Baru</div></div>
          <div class="modal-body" style="display:flex;flex-direction:column;gap:14px;">
            <div><label class="field-label">Nama Lengkap</label><div class="input-box" id="box-unm"><span id="txt-unm" class="placeholder" data-placeholder="Nama lengkap...">Nama lengkap...</span><span class="caret" id="car-unm"></span></div></div>
            <div><label class="field-label">Alamat Email</label><div class="input-box" id="box-uem"><span id="txt-uem" class="placeholder" data-placeholder="nama@rapidumai.id">nama@rapidumai.id</span><span class="caret" id="car-uem"></span></div></div>
            <div style="position:relative;">
              <label class="field-label">Role Akses</label>
              <div class="input-box" id="box-urole" style="justify-content:space-between;"><span id="txt-urole">Pilih role...</span><span>▾</span></div>
              <div class="dd-popup" id="dd-urole">
                <div class="dd-opt hover" id="opt-anggota"><span>👤 Anggota (Petugas Lapangan)</span><span>✓</span></div>
                <div class="dd-opt"><span>🛡 Administrator (Pengelola Sistem)</span></div>
              </div>
            </div>
            <div><label class="field-label">Kata Sandi Sementara</label><div class="input-box" id="box-upw"><span id="txt-upw" class="placeholder" data-placeholder="••••••••">••••••••</span><span class="caret" id="car-upw"></span></div></div>
            <div style="display:flex;align-items:center;justify-content:space-between;background:#F4F9F6;padding:10px 14px;border-radius:10px;">
              <span style="font-weight:700;font-size:13.5px;">Status Akun Aktif</span>
              <div class="toggle" id="user-toggle"><div class="toggle-knob"></div></div>
            </div>
          </div>
          <div class="modal-footer"><div class="btn btn-primary" id="btn-save-user">✓ Simpan Pengguna</div></div>
        </div>
      </div>

      <div class="toast" id="toast-user">✓ Akun Siti Rahma (Anggota) berhasil dibuat</div>
    </div>
    """

    extra_css = ""

    scene_js = r"""
    const s1 = SEGS["search-user"].start;
    const s2 = SEGS["open-create"].start;
    const s3 = SEGS["fill-user"].start;
    const s4 = SEGS["least-privilege"].start;
    const s5 = SEGS["save-edit"].start;
    const s6 = SEGS["wrap"].start;

    // Step 1: Search Budi
    moveCursor(tl, 320, 215, s1 + 0.15, 0.5);
    clickAt(tl, 320, 215, "#box-usearch", s1 + 0.7);
    typeText(tl, "#box-usearch", "#txt-usearch", "#car-usearch", "budi", s1 + 0.78, 0.85);
    tl.to("#user-admin", { opacity: 0.18, duration: 0.35 }, s1 + 1.35);
    tl.call(() => { document.getElementById("user-budi").classList.add("highlight"); }, null, s1 + 1.4);

    // Step 2: Click Tambah Pengguna
    tl.to("#user-admin", { opacity: 1, duration: 0.3 }, s2);
    tl.call(() => { document.getElementById("user-budi").classList.remove("highlight"); }, null, s2);
    moveCursor(tl, 1770, 128, s2 + 0.15, 0.55);
    camTo(tl, 1.12, -190, -8, s2 + 0.2, 0.6);
    clickAt(tl, 1770, 128, "#btn-add-user", s2 + 0.82);
    camTo(tl, 1.04, -38, -14, s2 + 0.9, 0.55);
    openModal(tl, "#user-modal-bg", "#user-modal-card", s2 + 0.92);

    // Step 3: Fill Name & Email, open Role dropdown
    typeText(tl, "#box-unm", "#txt-unm", "#car-unm", "Siti Rahma", s3 + 0.2, 1.0);
    typeText(tl, "#box-uem", "#txt-uem", "#car-uem", "siti@rapidumai.id", s3 + 1.4, 1.25);
    moveCursor(tl, 960, 495, s3 + 2.85, 0.45);
    clickAt(tl, 960, 495, "#box-urole", s3 + 3.35);
    tl.to("#dd-urole", { opacity: 1, y: 0, duration: 0.2 }, s3 + 3.4);

    // Step 4: Pick Anggota (least privilege)
    moveCursor(tl, 960, 550, s4 + 0.35, 0.45);
    clickAt(tl, 960, 550, "#opt-anggota", s4 + 0.9);
    tl.call(() => { document.getElementById("txt-urole").textContent = "Anggota"; }, null, s4 + 0.95);
    tl.to("#dd-urole", { opacity: 0, y: -6, duration: 0.18 }, s4 + 0.98);

    // Step 5: Password, Active Toggle, Save
    typeText(tl, "#box-upw", "#txt-upw", "#car-upw", "••••••••••••", s5 + 0.15, 0.85);
    moveCursor(tl, 1185, 650, s5 + 1.1, 0.4);
    clickAt(tl, 1185, 650, "#user-toggle", s5 + 1.55);
    tl.call(() => { document.getElementById("user-toggle").classList.add("on"); }, null, s5 + 1.6);
    moveCursor(tl, 1145, 735, s5 + 1.9, 0.4);
    clickAt(tl, 1145, 735, "#btn-save-user", s5 + 2.38);
    closeModal(tl, "#user-modal-bg", "#user-modal-card", s5 + 2.55);
    camTo(tl, 1.0, 0, 0, s5 + 2.6, 0.6);
    showToast(tl, "#toast-user", s5 + 2.75, 3.0);

    // Step 6: New row appears + point to Edit
    tl.to("#user-new-row", { height: 74, paddingTop: 15, paddingBottom: 15, opacity: 1, duration: 0.5 }, s6 + 0.1);
    moveCursor(tl, 1810, 325, s6 + 0.6, 0.55);
    """
    return stage_html, extra_css, scene_js


def scene_logs_reports() -> tuple[str, str, str]:
    stage_html = rapi_navbar_html("Kelola", True, "Administrator") + """
    <div class="page-body">
      <!-- View 1: Log Sistem (Read-Only) -->
      <div id="view-logs">
        <div class="page-header">
          <div>
            <div style="display:flex;align-items:center;gap:12px;">
              <h1 class="page-title" style="margin:0;">Log Sistem</h1>
              <span class="badge badge-slate">🔒 Baca Saja</span>
            </div>
            <p class="page-sub" style="margin-top:4px;">Jejak audit permanen setiap perubahan data di RAPI Kota Dumai.</p>
          </div>
        </div>
        <div class="toolbar">
          <div class="filter-select" id="flt-entitas"><span id="txt-ent">Entitas: Semua</span><span>▾</span></div>
          <div class="filter-select" id="flt-aksi"><span id="txt-aksi">Aksi: Semua</span><span>▾</span></div>
          <div class="search-input"><span class="placeholder">🔍 Cari aktor atau ID objek...</span></div>
        </div>
        <div class="card table-wrap">
          <div class="tbl-head" style="grid-template-columns: 1.2fr 1.2fr 1.1fr 1.1fr 2fr;">
            <div>WAKTU</div><div>AKTOR</div><div>ENTITAS</div><div>AKSI</div><div>RINGKASAN</div>
          </div>
          <div class="tbl-row highlight" id="log-row-1" style="grid-template-columns: 1.2fr 1.2fr 1.1fr 1.1fr 2fr;">
            <div>9 Des 2026, 10.22</div>
            <div><strong>Administrator</strong></div>
            <div><span class="badge badge-blue">Kejadian</span></div>
            <div><span class="badge badge-amber">Ubah Status</span></div>
            <div>Banjir Jl. Bukit Datuk: Dilaporkan → Ditangani</div>
          </div>
          <div class="tbl-row" id="log-row-2" style="grid-template-columns: 1.2fr 1.2fr 1.1fr 1.1fr 2fr;">
            <div>9 Des 2026, 09.40</div>
            <div><strong>Administrator</strong></div>
            <div><span class="badge badge-emerald">Posko</span></div>
            <div><span class="badge badge-green">Tambah</span></div>
            <div>Posko Bukit Datuk (kapasitas 120)</div>
          </div>
        </div>

        <!-- Detail Payload Drawer -->
        <div id="log-drawer" style="position:absolute;top:0;right:-520px;bottom:0;width:490px;background:#FFFFFF;border-left:1px solid #D5E3DC;box-shadow:-16px 0 40px rgba(8,30,20,0.16);padding:26px;z-index:45;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
            <h2 style="margin:0;font-size:19px;font-weight:800;color:#0B4F32;">Detail Audit Log</h2>
            <span class="badge badge-slate">Read-Only</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;">
            <div class="kpi-mini"><div class="tbl-meta">Aktor</div><strong>Administrator</strong></div>
            <div class="kpi-mini"><div class="tbl-meta">Waktu</div><strong>09 Des, 10.22</strong></div>
          </div>
          <label class="field-label">Payload Perubahan (JSON)</label>
          <pre style="background:#0B261C;color:#C8F5DC;padding:16px;border-radius:12px;font-size:13px;line-height:1.55;overflow:hidden;margin:0;">{
  "entity": "incident",
  "action": "status_update",
  "before": { "status": "Dilaporkan" },
  "after":  { "status": "Ditangani" },
  "note": "Tim TRC-01 menuju lokasi"
}</pre>
        </div>
      </div>

      <!-- View 2: Laporan Kejadian & Export -->
      <div id="view-reports" style="position:absolute;inset:28px 40px;opacity:0;transform:translateX(40px);">
        <div class="page-header">
          <div>
            <h1 class="page-title">Laporan Kejadian</h1>
            <p class="page-sub">Analisis grafik kejadian berdasarkan filter dan ekspor ringkasan ke Excel.</p>
          </div>
          <div class="header-actions">
            <div class="btn btn-primary" id="btn-export-xls">⬇ Ekspor Excel</div>
          </div>
        </div>

        <div class="toolbar">
          <div class="filter-select" id="r-tgl"><span>📅 1–9 Des 2026</span><span>▾</span></div>
          <div class="filter-select" id="r-kec"><span id="txt-rkec">Semua Kecamatan</span><span>▾</span></div>
          <div class="filter-select" id="r-kat"><span id="txt-rkat">Semua Kategori</span><span>▾</span></div>
          <div class="filter-select"><span>Semua Status</span><span>▾</span></div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:18px;">
          <div class="card" style="padding:18px 22px;"><div class="tbl-meta">Total Kejadian Terfilter</div><div id="kpi-total" style="font-size:32px;font-weight:800;color:#0B4F32;">18</div></div>
          <div class="card" style="padding:18px 22px;"><div class="tbl-meta">Warga Terdampak</div><div id="kpi-warga" style="font-size:32px;font-weight:800;color:#D97706;">142</div></div>
          <div class="card" style="padding:18px 22px;"><div class="tbl-meta">Sudah Ditangani</div><div id="kpi-done" style="font-size:32px;font-weight:800;color:#15803D;">14</div></div>
        </div>

        <div class="card" style="padding:24px;height:390px;display:flex;flex-direction:column;">
          <div style="font-weight:800;font-size:15.5px;margin-bottom:20px;color:#132D20;">Grafik Kejadian per Kategori</div>
          <div style="flex:1;display:flex;align-items:flex-end;gap:48px;padding:0 40px 10px;border-bottom:2px solid #E2ECE7;">
            <div class="bar-col"><div class="bar-fill" id="bar-1" style="height:220px;background:#0B4F32;"></div><span>Banjir</span></div>
            <div class="bar-col"><div class="bar-fill" id="bar-2" style="height:145px;background:#2E7D5B;"></div><span>Angin</span></div>
            <div class="bar-col"><div class="bar-fill" id="bar-3" style="height:95px;background:#65A386;"></div><span>Kebakaran</span></div>
            <div class="bar-col"><div class="bar-fill" id="bar-4" style="height:60px;background:#9EC5B2;"></div><span>Lainnya</span></div>
          </div>
        </div>
      </div>

      <div class="toast" id="toast-xls">✓ File laporan-kejadian-2026.xlsx berhasil diunduh!</div>
    </div>
    """

    extra_css = """
    .kpi-mini { padding: 12px 14px; border-radius: 10px; background: #F4F9F6; border: 1px solid #DFEAE4; }
    .bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 10px; font-weight: 700; font-size: 14px; color: #355143; }
    .bar-fill { width: 110px; border-radius: 12px 12px 4px 4px; transform-origin: bottom; }
    """

    scene_js = r"""
    const s1 = SEGS["filter-logs"].start;
    const s2 = SEGS["inspect-log"].start;
    const s3 = SEGS["open-reports"].start;
    const s4 = SEGS["apply-filters"].start;
    const s5 = SEGS["export-excel"].start;
    const s6 = SEGS["wrap"].start;

    // Step 1: Filter Logs
    moveCursor(tl, 125, 215, s1 + 0.2, 0.5);
    clickAt(tl, 125, 215, "#flt-entitas", s1 + 0.75);
    tl.call(() => { document.getElementById("txt-ent").textContent = "Entitas: Kejadian"; }, null, s1 + 0.82);

    moveCursor(tl, 310, 215, s1 + 1.25, 0.4);
    clickAt(tl, 310, 215, "#flt-aksi", s1 + 1.7);
    tl.call(() => { document.getElementById("txt-aksi").textContent = "Aksi: Ubah Status"; }, null, s1 + 1.78);
    tl.to("#log-row-2", { opacity: 0.16, duration: 0.35 }, s1 + 1.85);

    // Step 2: Click row -> slide open Audit Detail Drawer
    moveCursor(tl, 540, 325, s2 + 0.2, 0.5);
    clickAt(tl, 540, 325, "#log-row-1", s2 + 0.78);
    tl.to("#log-drawer", { right: 0, duration: 0.45, ease: "power3.out" }, s2 + 0.85);

    // Step 3: Switch to Laporan Kejadian
    tl.to("#log-drawer", { right: -520, duration: 0.3 }, s3 + 0.05);
    tl.to("#view-logs", { opacity: 0, x: -30, duration: 0.35 }, s3 + 0.2);
    tl.to("#view-reports", { opacity: 1, x: 0, duration: 0.45, ease: "power2.out" }, s3 + 0.35);

    // Step 4: Apply Kecamatan & Kategori filters -> bars & KPIs animate smoothly
    moveCursor(tl, 315, 215, s4 + 0.25, 0.45);
    clickAt(tl, 315, 215, "#r-kec", s4 + 0.78);
    tl.call(() => { document.getElementById("txt-rkec").textContent = "Dumai Selatan"; }, null, s4 + 0.84);

    moveCursor(tl, 505, 215, s4 + 1.25, 0.4);
    clickAt(tl, 505, 215, "#r-kat", s4 + 1.72);
    tl.call(() => {
      document.getElementById("txt-rkat").textContent = "Banjir";
      document.getElementById("kpi-total").textContent = "7";
      document.getElementById("kpi-warga").textContent = "64";
      document.getElementById("kpi-done").textContent = "5";
    }, null, s4 + 1.8);
    tl.to("#bar-1", { height: 250, duration: 0.55, ease: "power2.out" }, s4 + 1.82);
    tl.to("#bar-2", { height: 24, opacity: 0.25, duration: 0.55 }, s4 + 1.82);
    tl.to("#bar-3", { height: 18, opacity: 0.25, duration: 0.55 }, s4 + 1.82);
    tl.to("#bar-4", { height: 14, opacity: 0.25, duration: 0.55 }, s4 + 1.82);

    // Step 5: Click Ekspor Excel
    moveCursor(tl, 1790, 128, s5 + 0.25, 0.55);
    camTo(tl, 1.14, -220, -10, s5 + 0.3, 0.6);
    clickAt(tl, 1790, 128, "#btn-export-xls", s5 + 0.92);
    camTo(tl, 1.0, 0, 0, s5 + 1.25, 0.6);
    showToast(tl, "#toast-xls", s5 + 1.3, 3.4);
    """
    return stage_html, extra_css, scene_js
