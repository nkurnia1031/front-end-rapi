"""Shared RAPI Mock UI HTML/CSS/GSAP shell and motion helpers for guide videos."""

from __future__ import annotations

import html
import json


SHARED_CSS = r"""
* { box-sizing: border-box; }
html, body {
  margin: 0; padding: 0;
  width: 1920px; height: 1080px;
  overflow: hidden;
  background: #0A291E;
  font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
  color: #132A20;
  -webkit-font-smoothing: antialiased;
}
#root {
  position: relative;
  width: 1920px; height: 1080px;
  overflow: hidden;
  background: #F7FAF8;
}

/* Viewport for UI (top 930px — completely clear of bottom caption dock) */
#stage-viewport {
  position: absolute;
  left: 0; top: 0;
  width: 1920px; height: 930px;
  overflow: hidden;
  background: #F7FAF8;
}
#camera-stage {
  position: absolute;
  left: 0; top: 0;
  width: 1920px; height: 930px;
  transform-origin: 0 0;
  will-change: transform;
}

/* RAPI Top Navbar */
.rapi-nav {
  position: relative;
  height: 68px;
  background: #FFFFFF;
  border-bottom: 1px solid #E2EBE6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 36px;
  z-index: 20;
}
.rapi-brand {
  display: flex; align-items: center; gap: 12px;
}
.rapi-logo {
  width: 38px; height: 38px;
  border-radius: 50%;
  background: linear-gradient(135deg, #0B4F32 0%, #15803D 100%);
  display: flex; align-items: center; justify-content: center;
  color: #FFFFFF; font-weight: 800; font-size: 13px; letter-spacing: 0.02em;
  box-shadow: 0 2px 6px rgba(11,79,50,0.22);
}
.rapi-brand-title { font-weight: 800; font-size: 15px; color: #0B4F32; line-height: 1.15; }
.rapi-brand-sub { font-size: 11px; color: #5B7065; font-weight: 600; }
.rapi-brand-sep { width: 1px; height: 24px; background: #DDE6E1; margin: 0 6px; }
.rapi-brand-sys { font-size: 14px; color: #4A6356; font-weight: 500; }

.rapi-nav-links {
  display: flex; align-items: center; gap: 8px;
}
.nav-item {
  position: relative;
  padding: 9px 16px;
  border-radius: 10px;
  font-size: 14px; font-weight: 600; color: #365043;
  display: flex; align-items: center; gap: 7px;
  transition: background 0.15s;
}
.nav-item.active {
  background: #E6F4EC; color: #0B4F32;
}
.nav-dropdown {
  position: absolute;
  top: 52px; left: 0;
  width: 220px;
  background: #FFFFFF;
  border: 1px solid #D9E5DF;
  border-radius: 14px;
  padding: 6px;
  box-shadow: 0 16px 36px rgba(10,36,24,0.16);
  opacity: 0; pointer-events: none;
  transform: translateY(-6px) scale(0.97);
  z-index: 60;
}
.nav-dd-item {
  padding: 10px 12px;
  border-radius: 9px;
  font-size: 13.5px; font-weight: 600; color: #243C31;
  display: flex; align-items: center; gap: 9px;
}
.nav-dd-item.hover { background: #E9F6EF; color: #0B4F32; }

.rapi-nav-right {
  display: flex; align-items: center; gap: 14px;
}
.live-pill {
  display: inline-flex; align-items: center; gap: 7px;
  padding: 6px 13px; border-radius: 999px;
  background: #E6F7EE; color: #0E7A45;
  font-size: 12px; font-weight: 800; letter-spacing: 0.04em;
}
.live-dot {
  width: 8px; height: 8px; border-radius: 50%; background: #16A34A;
}
.avatar-chip {
  display: flex; align-items: center; gap: 10px;
}
.avatar-circle {
  width: 36px; height: 36px; border-radius: 50%;
  background: #0B4F32; color: #FFFFFF;
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 14px;
}
.avatar-name { font-size: 13.5px; font-weight: 700; color: #132A20; line-height: 1.15; }
.avatar-role { font-size: 11.5px; color: #5C7267; }

/* Main Page Body */
.page-body {
  padding: 28px 40px;
  height: 862px;
  position: relative;
}
.page-header {
  display: flex; align-items: flex-start; justify-content: space-between;
  margin-bottom: 20px;
}
.page-title { font-size: 26px; font-weight: 800; color: #11261C; margin: 0 0 4px 0; letter-spacing: -0.02em; }
.page-sub { font-size: 14.5px; color: #556C60; margin: 0; }
.header-actions { display: flex; align-items: center; gap: 12px; }

/* Buttons */
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  padding: 11px 20px;
  border-radius: 11px;
  font-size: 14.5px; font-weight: 700;
  border: 1px solid transparent;
  cursor: default;
  transform-origin: center;
}
.btn-primary { background: #0B4F32; color: #FFFFFF; box-shadow: 0 2px 8px rgba(11,79,50,0.22); }
.btn-outline { background: #FFFFFF; color: #1E3A2C; border-color: #D2E0D9; }
.btn-danger { background: #DC2626; color: #FFFFFF; box-shadow: 0 2px 8px rgba(220,38,38,0.25); }
.btn-soft { background: #E9F5EE; color: #0B4F32; border-color: #CBE5D6; }
.btn-sm { padding: 7px 14px; font-size: 13px; border-radius: 9px; }

/* Toolbar & Filters */
.toolbar {
  display: flex; align-items: center; gap: 12px;
  margin-bottom: 18px;
}
.search-input {
  flex: 1;
  height: 44px;
  background: #FFFFFF;
  border: 1.5px solid #D5E2DB;
  border-radius: 11px;
  padding: 0 16px;
  display: flex; align-items: center; gap: 10px;
  font-size: 14.5px; color: #183024;
}
.filter-select {
  position: relative;
  height: 44px;
  min-width: 170px;
  background: #FFFFFF;
  border: 1.5px solid #D5E2DB;
  border-radius: 11px;
  padding: 0 14px;
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  font-size: 14px; font-weight: 600; color: #243C31;
}

/* Tables & Cards */
.card {
  background: #FFFFFF;
  border: 1px solid #DFEAE4;
  border-radius: 16px;
  box-shadow: 0 2px 10px rgba(12,42,28,0.04);
}
.table-wrap { overflow: hidden; }
.tbl-head, .tbl-row {
  display: grid;
  align-items: center;
  padding: 15px 22px;
  border-bottom: 1px solid #EDF3EF;
}
.tbl-head {
  background: #F4F9F6;
  font-size: 12px; font-weight: 800; color: #5C7367;
  letter-spacing: 0.05em; text-transform: uppercase;
}
.tbl-row {
  background: #FFFFFF;
  font-size: 14.5px; color: #162E22;
}
.tbl-row.highlight { background: #ECFDF5; }
.tbl-title { font-weight: 700; color: #0F291E; font-size: 15px; }
.tbl-meta { font-size: 12.5px; color: #647B6F; margin-top: 2px; }

/* Badges */
.badge {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 4px 12px; border-radius: 999px;
  font-size: 12.5px; font-weight: 700;
  white-space: nowrap;
}
.badge-blue { background: #E0F2FE; color: #0369A1; }
.badge-amber { background: #FEF3C7; color: #B45309; }
.badge-green { background: #DCFCE7; color: #15803D; }
.badge-red { background: #FEE2E2; color: #B91C1C; }
.badge-slate { background: #EEF2F0; color: #475D52; }
.badge-emerald { background: #D1FAE5; color: #065F46; }

/* Tabs */
.tabs {
  display: inline-flex; align-items: center; gap: 6px;
  background: #EBF3EE;
  padding: 5px;
  border-radius: 12px;
}
.tab {
  padding: 9px 18px;
  border-radius: 9px;
  font-size: 14px; font-weight: 700; color: #4A6457;
}
.tab.active {
  background: #FFFFFF; color: #0B4F32;
  box-shadow: 0 2px 6px rgba(10,36,24,0.08);
}

/* Modal */
.modal-backdrop {
  position: absolute; inset: 0;
  background: rgba(10, 30, 20, 0.56);
  display: flex; align-items: center; justify-content: center;
  opacity: 0; pointer-events: none;
  z-index: 40;
}
.modal-card {
  width: 760px;
  max-height: 820px;
  background: #FFFFFF;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 28px 70px rgba(8,28,18,0.32);
  transform: scale(0.92) translateY(18px);
  opacity: 0;
  display: flex; flex-direction: column;
}
.modal-header {
  background: #0B4F32;
  color: #FFFFFF;
  padding: 20px 26px;
  display: flex; align-items: center; justify-content: space-between;
}
.modal-header-title { font-size: 19px; font-weight: 800; }
.modal-header-sub { font-size: 12.5px; color: #A7DEC2; margin-top: 2px; }
.modal-body {
  padding: 22px 26px;
  overflow: hidden;
  position: relative;
}
.modal-footer {
  padding: 16px 26px;
  border-top: 1px solid #E5EFEA;
  background: #FAFDFB;
  display: flex; align-items: center; justify-content: flex-end; gap: 12px;
}

/* Form Elements */
.field-label {
  font-size: 13px; font-weight: 700; color: #243D30;
  margin-bottom: 6px; display: block;
}
.field-req { color: #DC2626; }
.input-box {
  height: 44px;
  background: #FFFFFF;
  border: 1.5px solid #CFE0D7;
  border-radius: 10px;
  padding: 0 14px;
  display: flex; align-items: center;
  font-size: 14.5px; color: #12281E;
  position: relative;
}
.textarea-box {
  min-height: 76px;
  background: #FFFFFF;
  border: 1.5px solid #CFE0D7;
  border-radius: 10px;
  padding: 11px 14px;
  font-size: 14px; line-height: 1.45; color: #12281E;
}
.input-box.focused, .textarea-box.focused, .search-input.focused, .filter-select.focused {
  border-color: #0B4F32;
  box-shadow: 0 0 0 4px rgba(11, 79, 50, 0.16);
}
.placeholder { color: #8BA095; }
.caret {
  display: inline-block; width: 2px; height: 18px;
  background: #0B4F32; margin-left: 2px; vertical-align: middle;
  opacity: 0;
}

/* Inline Dropdown inside Modal/Form */
.dd-popup {
  position: absolute;
  left: 0; right: 0; top: 48px;
  background: #FFFFFF;
  border: 1px solid #CFE0D7;
  border-radius: 12px;
  padding: 6px;
  box-shadow: 0 14px 32px rgba(10,36,24,0.18);
  opacity: 0; transform: translateY(-6px);
  z-index: 70;
}
.dd-opt {
  padding: 9px 12px; border-radius: 8px;
  font-size: 14px; font-weight: 600; color: #223A2E;
  display: flex; align-items: center; justify-content: space-between;
}
.dd-opt.hover { background: #E6F5ED; color: #0B4F32; }

/* Checkbox & Toggle */
.check-chip {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 8px 13px; border-radius: 10px;
  border: 1.5px solid #D3E2DA; background: #FFFFFF;
  font-size: 13.5px; font-weight: 600; color: #264033;
}
.check-chip.checked {
  border-color: #0B4F32; background: #EAF7F0; color: #0B4F32;
}
.check-box {
  width: 18px; height: 18px; border-radius: 5px;
  border: 1.5px solid #9CB4A7; display: flex; align-items: center; justify-content: center;
  font-size: 12px; color: #FFFFFF; background: #FFFFFF;
}
.check-chip.checked .check-box { background: #0B4F32; border-color: #0B4F32; }

.toggle {
  width: 48px; height: 26px; border-radius: 999px;
  background: #CBD8D1; position: relative; padding: 3px;
}
.toggle.on { background: #16A34A; }
.toggle-knob {
  width: 20px; height: 20px; border-radius: 50%; background: #FFFFFF;
  box-shadow: 0 1px 4px rgba(0,0,0,0.2);
}
.toggle.on .toggle-knob { transform: translateX(22px); }

/* Toast */
.toast {
  position: absolute;
  top: 86px; right: 36px;
  padding: 14px 22px;
  border-radius: 14px;
  background: #0B4F32; color: #FFFFFF;
  font-size: 14.5px; font-weight: 700;
  display: flex; align-items: center; gap: 10px;
  box-shadow: 0 14px 36px rgba(8,36,22,0.28);
  opacity: 0; transform: translateY(-16px) scale(0.95);
  z-index: 80;
}

/* Vector Map Canvas */
.map-box {
  position: relative;
  border-radius: 16px;
  overflow: hidden;
  border: 1.5px solid #CFE0D7;
  background: #E7F2EC;
}

/* Cursor Layer (never zoomed with camera) */
#cursor-layer {
  position: absolute; inset: 0;
  pointer-events: none;
  z-index: 100;
}
#cursor-el {
  position: absolute; left: 0; top: 0;
  width: 38px; height: 38px;
  transform-origin: 4px 4px;
  filter: drop-shadow(0 5px 10px rgba(0,0,0,0.32));
}
.click-ripple {
  position: absolute; left: 0; top: 0;
  width: 56px; height: 56px;
  margin-left: -28px; margin-top: -28px;
  border-radius: 50%;
  border: 4px solid #10B981;
  background: rgba(207, 255, 66, 0.24);
  opacity: 0; transform: scale(0.2);
}

/* Top HUD Step Pill */
#hud-layer {
  position: absolute; inset: 0;
  pointer-events: none;
  z-index: 120;
}
#step-pill {
  position: absolute;
  top: 912px; left: 36px;
  background: #0A291E;
  border: 1.5px solid rgba(207, 255, 66, 0.65);
  color: #F2FBF6;
  padding: 6px 16px;
  border-radius: 999px;
  font-size: 13px; font-weight: 700; letter-spacing: 0.01em;
  display: flex; align-items: center; gap: 8px;
  box-shadow: 0 6px 18px rgba(6,24,16,0.28);
}
#step-pill-dot {
  width: 8px; height: 8px; border-radius: 50%; background: #CFFF42;
}

/* Bottom Caption Dock (930px - 1080px, ZERO UI overlap) */
#caption-dock {
  position: absolute;
  left: 0; top: 930px;
  width: 1920px; height: 150px;
  background: linear-gradient(180deg, #0C2F23 0%, #082118 100%);
  border-top: 2px solid #184A38;
  display: flex; align-items: center; justify-content: center;
  padding: 0 120px;
}
#progress-track {
  position: absolute; left: 0; top: -2px;
  width: 1920px; height: 4px;
  background: rgba(255,255,255,0.12);
}
#progress-bar {
  width: 100%; height: 100%;
  background: linear-gradient(90deg, #34D399 0%, #CFFF42 100%);
  transform-origin: 0 50%;
  transform: scaleX(0);
}
.cap-line {
  position: absolute;
  left: 110px; right: 110px;
  text-align: center;
  font-size: 32px; font-weight: 700; line-height: 1.32;
  color: #CFE0D7;
  letter-spacing: -0.015em;
  opacity: 0;
  transform: translateY(8px);
}
.cap-w {
  display: inline-block;
  padding: 0 3px;
  color: #C7DBD1;
  transition: none;
}
"""


SHARED_JS_HELPERS = r"""
function moveCursor(tl, x, y, at, dur = 0.55) {
  tl.to("#cursor-el", { x, y, duration: dur, ease: "power2.inOut" }, at);
}

function clickAt(tl, x, y, targetSel, at) {
  tl.to("#cursor-el", { scale: 0.84, duration: 0.08, ease: "power2.in" }, at);
  tl.to("#cursor-el", { scale: 1, duration: 0.14, ease: "back.out(2)" }, at + 0.08);
  tl.set("#click-ripple", { x, y, scale: 0.25, opacity: 0.95 }, at);
  tl.to("#click-ripple", { scale: 1.65, opacity: 0, duration: 0.42, ease: "power2.out" }, at);
  if (targetSel) {
    tl.to(targetSel, { scale: 0.96, duration: 0.08, ease: "power2.in" }, at);
    tl.to(targetSel, { scale: 1, duration: 0.14, ease: "back.out(1.8)" }, at + 0.08);
  }
}

function camTo(tl, scale, x, y, at, dur = 0.75) {
  tl.to("#camera-stage", { scale, x, y, duration: dur, ease: "power2.inOut" }, at);
}

function typeText(tl, boxSel, textSel, caretSel, fullText, at, dur = 1.2) {
  const obj = { n: 0 };
  const el = document.querySelector(textSel);
  const box = boxSel ? document.querySelector(boxSel) : null;
  const caret = caretSel ? document.querySelector(caretSel) : null;
  const placeholder = el ? el.dataset.placeholder || "" : "";
  tl.call(() => {
    if (box) box.classList.add("focused");
    if (caret) caret.style.opacity = "1";
  }, null, at);
  tl.to(obj, {
    n: fullText.length,
    duration: dur,
    ease: "none",
    onUpdate: () => {
      const k = Math.round(obj.n);
      if (el) {
        if (k === 0 && placeholder) {
          el.textContent = placeholder;
          el.classList.add("placeholder");
        } else {
          el.textContent = fullText.slice(0, k);
          el.classList.remove("placeholder");
        }
      }
    }
  }, at);
  tl.call(() => {
    if (box) box.classList.remove("focused");
    if (caret) caret.style.opacity = "0";
  }, null, at + dur + 0.18);
}

function openModal(tl, backdropSel, cardSel, at) {
  tl.to(backdropSel, { opacity: 1, duration: 0.28, ease: "power2.out" }, at);
  tl.to(cardSel, { opacity: 1, scale: 1, y: 0, duration: 0.36, ease: "back.out(1.3)" }, at + 0.04);
}

function closeModal(tl, backdropSel, cardSel, at) {
  tl.to(cardSel, { opacity: 0, scale: 0.94, y: 14, duration: 0.24, ease: "power2.in" }, at);
  tl.to(backdropSel, { opacity: 0, duration: 0.24, ease: "power2.in" }, at + 0.04);
}

function showToast(tl, sel, at, hold = 2.6) {
  tl.to(sel, { opacity: 1, y: 0, scale: 1, duration: 0.32, ease: "back.out(1.5)" }, at);
  tl.to(sel, { opacity: 0, y: -12, duration: 0.28, ease: "power2.in" }, at + hold);
}

function setStepLabel(tl, label, at) {
  tl.call(() => {
    const el = document.getElementById("step-pill-text");
    if (el) el.textContent = label;
  }, null, at);
}
"""


def rapi_navbar_html(active_nav: str = "Kelola", show_live: bool = True, role_label: str = "Administrator") -> str:
    def cls(name: str) -> str:
        return "nav-item active" if name == active_nav else "nav-item"

    live_html = '<div class="live-pill" id="nav-live-pill"><span class="live-dot"></span>LIVE</div>' if show_live else ""
    return f"""
    <div class="rapi-nav">
      <div class="rapi-brand">
        <div class="rapi-logo">RAPI</div>
        <div>
          <div class="rapi-brand-title">RAPI KOTA DUMAI</div>
          <div class="rapi-brand-sub">Wilayah 04.06</div>
        </div>
        <div class="rapi-brand-sep"></div>
        <div class="rapi-brand-sys">Sistem Manajemen Bencana</div>
      </div>
      <div class="rapi-nav-links">
        <div class="{cls('Dashboard')}" id="nav-dashboard">Dashboard</div>
        <div class="{cls('Panduan')}" id="nav-panduan">Panduan</div>
        <div class="{cls('Tentang')}" id="nav-tentang">Tentang</div>
        <div class="{cls('Menu')}" id="nav-menu">Menu ▾</div>
        <div class="{cls('Kelola')}" id="nav-kelola">
          Kelola ▾
          <div class="nav-dropdown" id="kelola-dropdown">
            <div class="nav-dd-item" id="dd-kejadian">⚠️ Kejadian</div>
            <div class="nav-dd-item" id="dd-posko">🏕️ Posko</div>
            <div class="nav-dd-item" id="dd-evakuasi">📍 Titik Evakuasi</div>
            <div class="nav-dd-item" id="dd-marker">📌 Marker Kustom</div>
            <div class="nav-dd-item" id="dd-anggota">👥 Pengguna</div>
            <div class="nav-dd-item" id="dd-logs">📄 Log Sistem</div>
          </div>
        </div>
      </div>
      <div class="rapi-nav-right">
        {live_html}
        <div class="avatar-chip">
          <div class="avatar-circle">{html.escape(role_label[0])}</div>
          <div>
            <div class="avatar-name">{html.escape(role_label)}</div>
            <div class="avatar-role">{html.escape(role_label)}</div>
          </div>
        </div>
      </div>
    </div>
    """


def dumai_map_svg(width: int = 860, height: int = 560) -> str:
    """Clean stylized vector map of Kota Dumai (coastline, arterial roads, blocks)."""
    return f"""
    <svg viewBox="0 0 {width} {height}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style="display:block;">
      <rect width="{width}" height="{height}" fill="#E6F1EA"/>
      <!-- Water / Selat Rupat at top-right -->
      <path d="M {int(width*0.56)} 0 L {width} 0 L {width} {int(height*0.36)} Q {int(width*0.78)} {int(height*0.26)} {int(width*0.64)} {int(height*0.18)} Z" fill="#C7E4F6"/>
      <!-- City land blocks -->
      <rect x="40" y="55" width="170" height="110" rx="14" fill="#DCEAE1"/>
      <rect x="245" y="70" width="210" height="130" rx="14" fill="#DCEAE1"/>
      <rect x="60" y="210" width="185" height="145" rx="14" fill="#D8E8DE"/>
      <rect x="285" y="235" width="230" height="140" rx="14" fill="#D8E8DE"/>
      <rect x="560" y="245" width="210" height="145" rx="14" fill="#DCEAE1"/>
      <rect x="110" y="395" width="260" height="125" rx="14" fill="#D8E8DE"/>
      <rect x="420" y="410" width="290" height="115" rx="14" fill="#DCEAE1"/>
      <!-- Secondary roads -->
      <g stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round">
        <path d="M 0 190 L {width} 215"/>
        <path d="M 0 380 L {width} 395"/>
        <path d="M 230 0 L 265 {height}"/>
        <path d="M 535 120 L 545 {height}"/>
      </g>
      <!-- Arterial roads -->
      <g stroke="#F8FAFC" stroke-width="11" fill="none" stroke-linecap="round">
        <path d="M -20 305 Q 280 280 540 315 T {width+20} 260"/>
        <path d="M 380 -10 Q 395 260 410 {height+10}"/>
      </g>
      <g stroke="#CBDAD2" stroke-width="1.5" stroke-dasharray="8 8" fill="none">
        <path d="M -20 305 Q 280 280 540 315 T {width+20} 260"/>
      </g>
      <!-- District labels -->
      <g fill="#5B7869" font-family="Inter,sans-serif" font-size="13" font-weight="700" letter-spacing="0.06em">
        <text x="85" y="118">DUMAI BARAT</text>
        <text x="305" y="140">DUMAI KOTA</text>
        <text x="320" y="340">BUKIT DATUK</text>
        <text x="605" y="315">DUMAI TIMUR</text>
        <text x="160" y="465">DUMAI SELATAN</text>
      </g>
    </svg>
    """


def build_captions_html_and_js(segments: list[dict], total_duration: float) -> tuple[str, str]:
    cap_nodes = []
    js_lines = [
        f'tl.fromTo("#progress-bar", {{ scaleX: 0 }}, {{ scaleX: 1, duration: {total_duration:.3f}, ease: "none" }}, 0);'
    ]
    for idx, seg in enumerate(segments):
        cid = f"cap-{idx:02d}"
        start = float(seg["start"])
        end = float(seg["end"])
        words = seg.get("words") or []
        spans = []
        for wi, w in enumerate(words):
            wid = f"{cid}-w-{wi:02d}"
            spans.append(f'<span id="{wid}" class="cap-w">{html.escape(w["text"])}</span>')
            ws = float(w["start"])
            we = max(ws + 0.08, float(w["end"]))
            js_lines.append(
                f'tl.to("#{wid}", {{ color: "#D8FF4F", scale: 1.05, duration: 0.06 }}, {ws:.3f});'
                f'tl.to("#{wid}", {{ color: "#FFFFFF", scale: 1, duration: 0.1 }}, {we:.3f});'
            )
        if not spans:
            spans.append(html.escape(seg["text"]))
        cap_nodes.append(f'<div id="{cid}" class="cap-line">{" ".join(spans)}</div>')
        js_lines.append(
            f'tl.fromTo("#{cid}", {{ opacity: 0, y: 10 }}, {{ opacity: 1, y: 0, duration: 0.2, ease: "power2.out" }}, {max(0.0, start - 0.05):.3f});'
            f'tl.to("#{cid}", {{ opacity: 0, y: -6, duration: 0.18, ease: "power2.in" }}, {min(total_duration - 0.05, end + 0.22):.3f});'
        )
        if seg.get("stepLabel"):
            js_lines.append(f'setStepLabel(tl, {json.dumps(seg["stepLabel"], ensure_ascii=False)}, {max(0.0, start - 0.05):.3f});')
    return "\n".join(cap_nodes), "\n".join(js_lines)


def wrap_html_document(
    guide_id: str,
    title: str,
    duration: float,
    stage_html: str,
    extra_css: str,
    scene_js: str,
    segments: list[dict],
) -> str:
    cap_html, cap_js = build_captions_html_and_js(segments, duration)
    first_step = html.escape(segments[0].get("stepLabel", title) if segments else title)
    return f"""<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=1920,height=1080" />
  <title>Panduan RAPI — {html.escape(title)}</title>
  <script src="../../assets/vendor/gsap.min.js"></script>
  <style>
{SHARED_CSS}
{extra_css}
  </style>
</head>
<body>
  <div id="root" data-guide-id="{html.escape(guide_id)}" data-duration="{duration:.3f}">
    <div id="stage-viewport">
      <div id="camera-stage">
{stage_html}
      </div>
    </div>

    <div id="cursor-layer">
      <div id="click-ripple" class="click-ripple"></div>
      <div id="cursor-el">
        <svg viewBox="0 0 36 36" width="38" height="38" fill="none">
          <path d="M5 3L5 29L12.5 22L17.8 33L21.8 31.1L16.6 20.3L26.5 20.3L5 3Z" fill="#0B1F16" stroke="#FFFFFF" stroke-width="2.4" stroke-linejoin="round"/>
        </svg>
      </div>
    </div>

    <div id="hud-layer">
      <div id="step-pill"><span id="step-pill-dot"></span><span id="step-pill-text">{first_step}</span></div>
      <div id="caption-dock">
        <div id="progress-track"><div id="progress-bar"></div></div>
{cap_html}
      </div>
    </div>
  </div>

  <script>
{SHARED_JS_HELPERS}
    const tl = gsap.timeline({{ paused: true }});
    gsap.set("#cursor-el", {{ x: 960, y: 460 }});
    const SEGS = {json.dumps({s["id"]: {"start": s["start"], "end": s["end"], "duration": s["duration"]} for s in segments}, ensure_ascii=False)};

{cap_js}

{scene_js}

    // Pad timeline to exact duration
    tl.to({{}}, {{ duration: 0.01 }}, {duration:.3f});
    window.__tl = tl;
    window.__duration = {duration:.3f};
    tl.seek(0);
  </script>
</body>
</html>
"""
