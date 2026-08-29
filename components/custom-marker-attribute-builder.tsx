"use client"

import { useState } from "react"
import { Trash2, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import type { CustomMarkerAttribute, CustomMarkerAttributeType } from "@/types/entities"
import { CUSTOM_MARKER_ATTRIBUTE_TYPES } from "@/types/entities"
import { cn } from "@/lib/utils"

interface CustomMarkerAttributeBuilderProps {
  attributes: CustomMarkerAttribute[]
  onChange: (attributes: CustomMarkerAttribute[]) => void
}

export function CustomMarkerAttributeBuilder({
  attributes,
  onChange,
}: CustomMarkerAttributeBuilderProps) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null)

  const addAttribute = () => {
    const newAttribute: CustomMarkerAttribute = {
      key: `attr_${Date.now()}`,
      label: "",
      type: "text",
      required: false,
    }
    onChange([...attributes, newAttribute])
    setEditingIndex(attributes.length)
  }

  const updateAttribute = (index: number, updates: Partial<CustomMarkerAttribute>) => {
    const updated = [...attributes]
    updated[index] = { ...updated[index], ...updates }
    onChange(updated)
  }

  const removeAttribute = (index: number) => {
    onChange(attributes.filter((_, i) => i !== index))
    if (editingIndex === index) setEditingIndex(null)
  }

  const isValidKey = (key: string) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(key)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Atribut Kustom</Label>
        <Button
          type="button"
          onClick={addAttribute}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Tambah atribut
        </Button>
      </div>

      <div className="space-y-3">
        {attributes.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            Belum ada atribut. Klik &quot;Tambah atribut&quot; untuk mulai.
          </p>
        ) : (
          attributes.map((attr, index) => (
            <div
              key={index}
              className="space-y-3 p-4 border border-border rounded-lg bg-card hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-3">
                  {/* Key Input */}
                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Kunci atribut (identifier)</Label>
                    <Input
                      placeholder="e.g., capacity, phone_number"
                      value={attr.key}
                      onChange={(e) => updateAttribute(index, { key: e.target.value })}
                      className={cn(
                        !isValidKey(attr.key) && attr.key && "border-red-500"
                      )}
                    />
                    {attr.key && !isValidKey(attr.key) && (
                      <p className="text-xs text-red-500">
                        Kunci harus diawali huruf atau garis bawah, lalu hanya berisi huruf, angka, dan garis bawah.
                      </p>
                    )}
                  </div>

                  {/* Label Input */}
                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Label tampilan</Label>
                    <Input
                      placeholder="e.g., Kapasitas Distribusi"
                      value={attr.label}
                      onChange={(e) => updateAttribute(index, { label: e.target.value })}
                    />
                  </div>

                  {/* Type Selector */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs font-medium">Tipe</Label>
                      <Select
                        value={attr.type}
                        onValueChange={(value) =>
                          updateAttribute(index, { type: value as CustomMarkerAttributeType })
                        }
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CUSTOM_MARKER_ATTRIBUTE_TYPES.map((t) => (
                            <SelectItem key={t} value={t}>
                              {t.charAt(0).toUpperCase() + t.slice(1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-end gap-2">
                      <div className="flex-1 space-y-1">
                        <Label className="text-xs font-medium">Nilai default</Label>
                        <Input
                          placeholder="Opsional"
                          value={attr.defaultValue ?? ""}
                          onChange={(e) => updateAttribute(index, { defaultValue: e.target.value })}
                          size={1}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Placeholder Input */}
                  <div className="space-y-1">
                    <Label className="text-xs font-medium">Teks petunjuk</Label>
                    <Input
                      placeholder="Optional placeholder"
                      value={attr.placeholder ?? ""}
                      onChange={(e) => updateAttribute(index, { placeholder: e.target.value })}
                    />
                  </div>

                  {/* Options for Select Type */}
                  {attr.type === "select" && (
                    <div className="space-y-1">
                      <Label className="text-xs font-medium">
                          Opsi (pisahkan dengan koma)
                      </Label>
                      <Input
                        placeholder="e.g., operational, limited, closed"
                        value={(attr.options ?? []).join(", ")}
                        onChange={(e) =>
                          updateAttribute(index, {
                            options: e.target.value.split(",").map((s) => s.trim()),
                          })
                        }
                      />
                    </div>
                  )}

                  {/* Required Checkbox */}
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id={`required-${index}`}
                      checked={attr.required}
                      onCheckedChange={(checked) =>
                        updateAttribute(index, { required: !!checked })
                      }
                    />
                    <Label htmlFor={`required-${index}`} className="text-sm font-medium cursor-pointer">
                      Wajib diisi
                    </Label>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={() => removeAttribute(index)}
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  title="Hapus atribut"
                  aria-label="Hapus atribut"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
