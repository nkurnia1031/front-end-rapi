import assert from "node:assert/strict"
import { test } from "node:test"
import {
  defaultCustomMarkerAttributeValues,
  hasCustomMarkerAttributeValue,
  isValidCustomMarkerAttributeKey,
  normalizeCustomMarkerAttributes,
  validateCustomMarkerAttributes,
} from "../lib/custom-marker-validation.ts"

test("custom marker attribute keys use a stable identifier contract", () => {
  assert.equal(isValidCustomMarkerAttributeKey("capacity"), true)
  assert.equal(isValidCustomMarkerAttributeKey("_phone_number2"), true)
  assert.equal(isValidCustomMarkerAttributeKey("2capacity"), false)
  assert.equal(isValidCustomMarkerAttributeKey("phone-number"), false)
})

test("custom marker attributes reject blank, invalid, duplicate, and empty select values", () => {
  const errors = validateCustomMarkerAttributes([
    { key: "invalid-key", label: "", type: "text", required: false },
    { key: "INVALID-KEY", label: "Status", type: "select", required: false, options: ["", "Aktif", "aktif"] },
  ])

  assert.deepEqual(errors, [
    "Atribut 1: format kunci tidak valid",
    "Atribut 1: label wajib diisi",
    "Atribut 2: format kunci tidak valid",
    "Atribut 2: kunci duplikat",
    "Atribut 2: opsi pilihan duplikat",
  ])
})

test("custom marker attributes normalize labels and options without changing value semantics", () => {
  const attributes = normalizeCustomMarkerAttributes([
    {
      key: " status ",
      label: " Status Lapangan ",
      type: "select",
      required: true,
      options: [" aktif ", "", "selesai"],
      placeholder: " Pilih status ",
    },
  ])

  assert.deepEqual(attributes[0], {
    key: "status",
    label: "Status Lapangan",
    type: "select",
    required: true,
    options: ["aktif", "selesai"],
    placeholder: "Pilih status",
  })
})

test("custom marker defaults preserve false and zero values and required fields trim text", () => {
  assert.deepEqual(defaultCustomMarkerAttributeValues([
    { key: "capacity", label: "Kapasitas", type: "number", required: false, defaultValue: 0 },
    { key: "open", label: "Terbuka", type: "boolean", required: false, defaultValue: false },
  ]), { capacity: 0, open: false })
  assert.equal(hasCustomMarkerAttributeValue(0), true)
  assert.equal(hasCustomMarkerAttributeValue(false), true)
  assert.equal(hasCustomMarkerAttributeValue("   "), false)
  assert.equal(hasCustomMarkerAttributeValue(null), false)
})
