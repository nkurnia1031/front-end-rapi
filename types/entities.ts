// =============================================
// BASE ENTITY
// =============================================
export interface BaseEntity {
  id: string
  createdAt: string
  updatedAt: string
}

// =============================================
// ENUMS
// =============================================
export type IncidentCategory =
  | "flood"
  | "fire"
  | "earthquake"
  | "landslide"
  | "accident"
  | "medical"
  | "other"

export type IncidentStatus = "reported" | "verified" | "on_progress" | "completed" | "urgent"

export type SeverityLevel = "low" | "medium" | "high"

export type Gender = "male" | "female" | "unknown"

export type ConditionStatus = "safe" | "injured" | "missing" | "deceased"

export type NeedCategory = "food" | "water" | "medical" | "shelter" | "logistics" | "others"

export type NeedPriority = "low" | "medium" | "high"

export type ActivityLogType =
  | "status_change"
  | "incident_update"
  | "victim_update"
  | "distribution"
  | "reception"
  | "note"
  | "photo_added"

export type TrackingUnitType =
  | "fire_truck"
  | "fire_personnel"
  | "ambulance"
  | "sar"
  | "rapi"
  | "police"
  | "other"

export type TrackingUnitStatus =
  | "available"
  | "dispatched"
  | "responding"
  | "on_scene"
  | "returning"
  | "offline"

export type TrackingDispatchStatus =
  | "requested"
  | "acknowledged"
  | "responding"
  | "on_scene"
  | "completed"
  | "cancelled"

export type TrackingSosStatus = "active" | "acknowledged" | "resolved"

export const TRACKING_UNIT_TYPE_LABELS: Record<TrackingUnitType, string> = {
  fire_truck: "Mobil pemadam",
  fire_personnel: "Personel pemadam",
  ambulance: "Ambulans",
  sar: "Tim SAR",
  rapi: "RAPI / komunikasi",
  police: "Kepolisian",
  other: "Unit operasional lain",
}

export const TRACKING_UNIT_STATUS_LABELS: Record<TrackingUnitStatus, string> = {
  available: "Siap",
  dispatched: "Ditugaskan",
  responding: "Menuju lokasi",
  on_scene: "Di lokasi",
  returning: "Kembali",
  offline: "Offline",
}

export const TRACKING_DISPATCH_STATUS_LABELS: Record<TrackingDispatchStatus, string> = {
  requested: "Diminta",
  acknowledged: "Dikonfirmasi",
  responding: "Menuju lokasi",
  on_scene: "Di lokasi",
  completed: "Selesai",
  cancelled: "Dibatalkan",
}

export const TRACKING_SOS_STATUS_LABELS: Record<TrackingSosStatus, string> = {
  active: "SOS aktif",
  acknowledged: "SOS diterima",
  resolved: "SOS selesai",
}

export const TRACKING_UNIT_TYPES: TrackingUnitType[] = [
  "fire_truck",
  "fire_personnel",
  "ambulance",
  "sar",
  "rapi",
  "police",
  "other",
]

export const TRACKING_UNIT_STATUSES: TrackingUnitStatus[] = [
  "available",
  "dispatched",
  "responding",
  "on_scene",
  "returning",
  "offline",
]

export const TRACKING_DISPATCH_STATUSES: TrackingDispatchStatus[] = [
  "requested",
  "acknowledged",
  "responding",
  "on_scene",
  "completed",
  "cancelled",
]

// =============================================
// INCIDENT
// =============================================
export interface IncidentLocation {
  province: string
  city: string
  district: string
  fullAddress: string
  latitude: number
  longitude: number
}

export interface TrackingPosition {
  id: string
  unitId: string
  trackerUserId: string
  sessionId: string
  latitude: number
  longitude: number
  accuracyM?: number | null
  altitudeM?: number | null
  speedKph?: number | null
  headingDeg?: number | null
  capturedAt: string
  receivedAt: string
  source: "browser_geolocation" | string
}

export const TRACKING_ASSIGNMENT_ROLE_PRESETS = [
  { value: "Komandan Regu", label: "Komandan Regu (Leader)" },
  { value: "Pengemudi", label: "Pengemudi (Driver)" },
  { value: "Medis / Paramedis", label: "Medis / Paramedis" },
  { value: "Operator Radio", label: "Operator Radio / Komunikasi" },
  { value: "Tim SAR", label: "Tim SAR / Evakuasi" },
  { value: "Personel", label: "Personel Lapangan" },
] as const

export interface TrackingNearestUnit {
  unitId: string
  code: string
  name: string
  type: TrackingUnitType
  status: TrackingUnitStatus
  distanceM: number
  lastSeenAt?: string | null
}

export interface TrackingUnitAssignment {
  id: string
  unitId: string
  unitCode?: string | null
  unitName?: string | null
  userId: string
  userLabel?: string
  userEmail?: string | null
  assignmentRole: string
  isActive: boolean
  startsAt: string
  endsAt?: string | null
  createdBy?: string
  updatedBy?: string
  createdAt: string
  updatedAt: string
}

export interface TrackingUnit extends BaseEntity {
  code: string
  name: string
  type: TrackingUnitType
  status: TrackingUnitStatus
  configuredStatus?: TrackingUnitStatus
  isActive: boolean
  isOnline: boolean
  lastSeenAt?: string | null
  description?: string | null
  rosterCount?: number
  latestPosition?: Omit<TrackingPosition, "id" | "unitId" | "trackerUserId"> | null
}

export interface TrackingSession {
  id: string
  unitId: string
  userId: string
  status: "active" | "stopped"
  startedAt: string
  lastHeartbeatAt: string
  endedAt?: string | null
  createdAt: string
  updatedAt: string
}

export interface TrackingDispatch {
  id: string
  incidentId: string
  unitId: string
  unitCode?: string | null
  unitName?: string | null
  incidentTitle?: string | null
  status: TrackingDispatchStatus
  distanceM?: number | null
  etaSeconds?: number | null
  routeProvider?: string | null
  notes?: string | null
  requestedBy: string
  acknowledgedBy?: string | null
  requestedAt: string
  acknowledgedAt?: string | null
  arrivedAt?: string | null
  completedAt?: string | null
  cancelledAt?: string | null
  createdAt: string
  updatedAt: string
}

export interface TrackingSosAlert {
  id: string
  unitId: string
  unitCode?: string | null
  unitName?: string | null
  userId: string
  latitude: number
  longitude: number
  accuracyM?: number | null
  status: TrackingSosStatus
  triggeredAt: string
  acknowledgedBy?: string | null
  acknowledgedAt?: string | null
  resolvedBy?: string | null
  resolvedAt?: string | null
  note?: string | null
  createdAt: string
  updatedAt: string
}

export interface TrackingLivePayload {
  units: TrackingUnit[]
  dispatches: TrackingDispatch[]
  sosAlerts: TrackingSosAlert[]
  serverTime: string
  pollIntervalMs: number
  offlineAfterMs: number
}

export interface VictimsSummary {
  totalAffected: number
  totalEvacuated: number
  totalInjured: number
  totalDeceased: number
}

export type FacilityCategory =
  | "road"
  | "bridge"
  | "drainage"
  | "electricity"
  | "clean_water"
  | "school"
  | "health_facility"
  | "place_of_worship"
  | "market"
  | "other"

export type FacilityDamageLevel = "light" | "medium" | "heavy" | "destroyed"
export type FacilityOperationalStatus = "operational" | "limited" | "not_operational"
export type ImpactRecoveryStatus = "not_started" | "in_progress" | "recovering" | "recovered"

export type LivelihoodCategory =
  | "trade"
  | "fishing"
  | "agriculture"
  | "plantation"
  | "livestock"
  | "services"
  | "transport"
  | "daily_worker"
  | "other"

export type LivelihoodImpactLevel = "low" | "medium" | "high" | "stopped"

export interface IncidentActor {
  id: string
  label: string
  callsign?: string
}

export interface DamagedFacility {
  id?: string
  category: FacilityCategory | string
  name: string
  damageLevel?: FacilityDamageLevel | string
  quantity?: number
  operationalStatus?: FacilityOperationalStatus | string
  recoveryStatus?: ImpactRecoveryStatus | string
  notes?: string
  createdAt?: string
  createdBy?: string
}

export interface ImpactedLivelihood {
  id?: string
  category: LivelihoodCategory | string
  name: string
  impactLevel?: LivelihoodImpactLevel | string
  affectedPeople?: number
  recoveryStatus?: ImpactRecoveryStatus | string
  notes?: string
  createdAt?: string
  createdBy?: string
}

export interface ConditionUpdate {
  id?: string
  status: IncidentStatus
  occurredAt: string
  actor?: IncidentActor
  // Legacy clients may still send the former display-only actor string.
  updatedBy?: string
  notes?: string
  mediaIds?: string[]
}

export interface Incident extends BaseEntity {
  title: string
  category: IncidentCategory
  description: string
  location: IncidentLocation
  dateOccurred: string
  status: IncidentStatus
  severityLevel: SeverityLevel
  victimsSummary: VictimsSummary
  reporterMemberId?: string
  reporterManualName?: string
  reporterManualCallsign?: string
  reporterManualPhone?: string
  reporterCallsign: string
  reporterName: string
  photoUrl?: string
  damagedFacilities?: DamagedFacility[]
  impactedLivelihoods?: ImpactedLivelihood[]
  conditionUpdates?: ConditionUpdate[]
  createdBy?: string
  createdRole?: UserRole
  taggedMemberIds?: string[]
}

// =============================================
// VICTIM
// =============================================
export interface Victim extends BaseEntity {
  incidentId: string
  fullName: string
  groupedIdentifier?: string
  ageRange?: string
  gender: Gender
  conditionStatus: ConditionStatus
  evacuationLocation?: string
  notes?: string
  createdBy?: string
}

// =============================================
// NEED
// =============================================
export interface Need extends BaseEntity {
  incidentId: string
  category: NeedCategory
  itemName: string
  quantityRequired: number
  unit: string
  quantityFulfilled: number
  priorityLevel: NeedPriority
  notes?: string
  createdBy?: string
}

// =============================================
// NEED DISTRIBUTION HISTORY
// =============================================
export interface NeedDistributionHistory extends BaseEntity {
  needId: string
  changedAt: string
  previousQuantityRequired: number
  newQuantityRequired: number
  previousQuantityFulfilled: number
  newQuantityFulfilled: number
  updatedBy: string
  notes?: string
}

// =============================================
// PHOTO
// =============================================
export type IncidentMediaType = "photo" | "video"
export type IncidentMediaUploadState = "pending" | "ready" | "failed" | "deleted"

export interface IncidentPhoto extends BaseEntity {
  incidentId: string
  url: string
  caption?: string
  uploadedAt: string
  uploadedBy: string
  mediaType?: IncidentMediaType
  mimeType?: string
  durationSeconds?: number
  thumbnailUrl?: string
  uploadState?: IncidentMediaUploadState
}

// =============================================
// ACTIVITY LOG
// =============================================
export interface ActivityLog extends BaseEntity {
  incidentId: string
  type: ActivityLogType
  referenceId?: string
  title: string
  description: string
  createdBy: string
}

// =============================================
// SYSTEM LOG
// =============================================
export interface SystemLog {
  idLog: number
  tipe?: string
  entitas?: string
  aksi?: string
  tambahan?: string
  idAnggota?: string
  created_at?: string
}

// =============================================
// DISPLAY HELPERS (label maps)
// =============================================
export const INCIDENT_CATEGORY_LABELS: Record<IncidentCategory, string> = {
  flood: "Banjir",
  fire: "Kebakaran",
  earthquake: "Gempa Bumi",
  landslide: "Tanah Longsor",
  accident: "Kecelakaan",
  medical: "Medis",
  other: "Lainnya",
}

export const INCIDENT_STATUS_LABELS: Record<IncidentStatus, string> = {
  reported: "Dilaporkan",
  urgent: "Urgent",
  verified: "Terverifikasi",
  on_progress: "Penanganan",
  completed: "Selesai",
}

export const SEVERITY_LABELS: Record<SeverityLevel, string> = {
  low: "Rendah",
  medium: "Sedang",
  high: "Tinggi",
}

export const FACILITY_CATEGORY_LABELS: Record<FacilityCategory, string> = {
  road: "Jalan",
  bridge: "Jembatan",
  drainage: "Drainase",
  electricity: "Listrik",
  clean_water: "Air bersih",
  school: "Sekolah",
  health_facility: "Fasilitas kesehatan",
  place_of_worship: "Rumah ibadah",
  market: "Pasar",
  other: "Lainnya",
}

export const FACILITY_CATEGORIES: FacilityCategory[] = Object.keys(FACILITY_CATEGORY_LABELS) as FacilityCategory[]

export const FACILITY_DAMAGE_LEVEL_LABELS: Record<FacilityDamageLevel, string> = {
  light: "Ringan",
  medium: "Sedang",
  heavy: "Berat",
  destroyed: "Hancur",
}

export const FACILITY_DAMAGE_LEVELS: FacilityDamageLevel[] = ["light", "medium", "heavy", "destroyed"]

export const FACILITY_OPERATIONAL_STATUS_LABELS: Record<FacilityOperationalStatus, string> = {
  operational: "Beroperasi",
  limited: "Terbatas",
  not_operational: "Tidak beroperasi",
}

export const FACILITY_OPERATIONAL_STATUSES: FacilityOperationalStatus[] = ["operational", "limited", "not_operational"]

export const LIVELIHOOD_CATEGORY_LABELS: Record<LivelihoodCategory, string> = {
  trade: "Perdagangan",
  fishing: "Nelayan",
  agriculture: "Pertanian",
  plantation: "Perkebunan",
  livestock: "Peternakan",
  services: "Jasa",
  transport: "Transportasi",
  daily_worker: "Pekerja harian",
  other: "Lainnya",
}

export const LIVELIHOOD_CATEGORIES: LivelihoodCategory[] = Object.keys(LIVELIHOOD_CATEGORY_LABELS) as LivelihoodCategory[]

export const LIVELIHOOD_IMPACT_LEVEL_LABELS: Record<LivelihoodImpactLevel, string> = {
  low: "Rendah",
  medium: "Sedang",
  high: "Tinggi",
  stopped: "Terhenti",
}

export const LIVELIHOOD_IMPACT_LEVELS: LivelihoodImpactLevel[] = ["low", "medium", "high", "stopped"]

export const IMPACT_RECOVERY_STATUS_LABELS: Record<ImpactRecoveryStatus, string> = {
  not_started: "Belum dimulai",
  in_progress: "Berjalan",
  recovering: "Pemulihan",
  recovered: "Pulih",
}

export const IMPACT_RECOVERY_STATUSES: ImpactRecoveryStatus[] = ["not_started", "in_progress", "recovering", "recovered"]

export const GENDER_LABELS: Record<Gender, string> = {
  male: "Laki-laki",
  female: "Perempuan",
  unknown: "Tidak Diketahui",
}

export const CONDITION_STATUS_LABELS: Record<ConditionStatus, string> = {
  safe: "Aman",
  injured: "Luka-luka",
  missing: "Hilang",
  deceased: "Meninggal",
}

export const NEED_CATEGORY_LABELS: Record<NeedCategory, string> = {
  food: "Makanan",
  water: "Air",
  medical: "Medis",
  shelter: "Hunian",
  logistics: "Logistik",
  others: "Lainnya",
}

export const NEED_PRIORITY_LABELS: Record<NeedPriority, string> = {
  low: "Rendah",
  medium: "Sedang",
  high: "Tinggi",
}

export const ACTIVITY_LOG_TYPE_LABELS: Record<ActivityLogType, string> = {
  status_change: "Perubahan Status",
  incident_update: "Update Informasi Kejadian",
  victim_update: "Update Korban",
  distribution: "Distribusi Bantuan",
  reception: "Penerimaan Bantuan",
  note: "Catatan Lapangan",
  photo_added: "Foto Ditambahkan",
}

export const ACTIVITY_LOG_TYPES: ActivityLogType[] = [
  "status_change",
  "incident_update",
  "victim_update",
  "distribution",
  "reception",
  "note",
  "photo_added",
]

export const INCIDENT_CATEGORIES: IncidentCategory[] = [
  "flood", "fire", "earthquake", "landslide", "accident", "medical", "other",
]

export const INCIDENT_STATUSES: IncidentStatus[] = [
  "reported", "urgent", "verified", "on_progress", "completed",
]

export const SEVERITY_LEVELS: SeverityLevel[] = ["low", "medium", "high"]

// =============================================
// SHELTER (POSKO)
// =============================================
export type ShelterStatus = "active" | "inactive" | "full"
export type ShelterType = "primary" | "secondary" | "temporary"

export interface ShelterCapacity {
  total: number
  occupied: number
  available: number
}

export interface ShelterFacilities {
  hasWater: boolean
  hasElectricity: boolean
  hasMedical: boolean
  hasKitchen: boolean
  hasToilet: boolean
  hasGenerator: boolean
  hasRadio: boolean
}

export interface ShelterContact {
  coordinatorName: string
  coordinatorCallsign?: string
  phone: string
  alternatePhone?: string
}

export interface Shelter extends BaseEntity {
  name: string
  type: ShelterType
  description: string
  location: IncidentLocation
  status: ShelterStatus
  capacity: ShelterCapacity
  facilities: ShelterFacilities
  contact: ShelterContact
  coordinatorMemberId?: string
  taggedMemberIds?: string[]
  activeSince?: string
  closedAt?: string
  notes?: string
  createdBy?: string
}

export const SHELTER_TYPE_LABELS: Record<ShelterType, string> = {
  primary: "Posko Utama",
  secondary: "Posko Pendukung",
  temporary: "Posko Sementara",
}

export const SHELTER_STATUS_LABELS: Record<ShelterStatus, string> = {
  active: "Aktif",
  inactive: "Tidak Aktif",
  full: "Penuh",
}

export const SHELTER_TYPES: ShelterType[] = ["primary", "secondary", "temporary"]
export const SHELTER_STATUSES: ShelterStatus[] = ["active", "inactive", "full"]

// =============================================
// EVACUATION POINT (TITIK EVAKUASI)
// =============================================
export type EvacuationPointStatus = "operational" | "closed" | "under_construction"
export type EvacuationPointType = "permanent" | "temporary"

export interface EvacuationPointCapacity {
  estimatedCapacity: number
  currentOccupancy: number
}

export interface EvacuationPointAccessibility {
  vehicleAccess: boolean
  wheelchairAccessible: boolean
  floodProof: boolean
  earthquakeResistant: boolean
}

export interface EvacuationPoint extends BaseEntity {
  name: string
  type: EvacuationPointType
  description: string
  location: IncidentLocation
  status: EvacuationPointStatus
  capacity: EvacuationPointCapacity
  accessibility: EvacuationPointAccessibility
  assembly: boolean
  facilities: string[]
  coordinatorMemberId?: string
  contactPerson?: string
  contactCallsign?: string
  contactPhone?: string
  taggedMemberIds?: string[]
  notes?: string
  createdBy?: string
}

export const EVACUATION_POINT_TYPE_LABELS: Record<EvacuationPointType, string> = {
  permanent: "Permanen",
  temporary: "Sementara",
}

export const EVACUATION_POINT_STATUS_LABELS: Record<EvacuationPointStatus, string> = {
  operational: "Operasional",
  closed: "Tutup",
  under_construction: "Dalam Pembangunan",
}

export const EVACUATION_POINT_TYPES: EvacuationPointType[] = ["permanent", "temporary"]
export const EVACUATION_POINT_STATUSES: EvacuationPointStatus[] = [
  "operational",
  "closed",
  "under_construction",
]

export const GENDERS: Gender[] = ["male", "female", "unknown"]

export const CONDITION_STATUSES: ConditionStatus[] = ["safe", "injured", "missing", "deceased"]

export const NEED_CATEGORIES: NeedCategory[] = [
  "food", "water", "medical", "shelter", "logistics", "others",
]

export const NEED_PRIORITIES: NeedPriority[] = ["low", "medium", "high"]

export const UNIT_OPTIONS: string[] = [
  "pcs", "box", "liter", "kg", "pack", "unit", "set", "roll", "buah", "karung",
]

// =============================================
// MEMBER ENTITY
// =============================================

export type MemberPosition = "ketua" | "sekretaris" | "bendahara" | "koordinator" | "anggota"
export type BloodType = "A" | "B" | "AB" | "O" | "unknown"
export type MaritalStatus = "single" | "married" | "divorced" | "widowed"
export type RadioDeviceType = "ht" | "mobile_rig" | "base_station"
export type VerificationStatus = "waiting_payment" | "pending" | "processing_callsign" | "approved" | "rejected" | "revision_requested"
export type RegistrationSource = "form_a" | "form_b"
export type MemberAvailability = "daytime" | "night" | "24hours"
export type MemberSpecialSkill =
  | "emergency_communication"
  | "fire_extinguisher"
  | "sar"
  | "medical_first_aid"
  | "it_networking"
  | "other"

export interface MemberContact {
  phone: string
  whatsapp: string
  email: string
  address: string
  kecamatan: string
  kelurahan: string
  postalCode: string
}

export interface MemberMembership {
  callsign: string
  ktaNumber: string
  wilayah: string
  lokal: string
  joinDate: string
  position: MemberPosition
}

export interface MemberRadioEquipment {
  ownsRadio: boolean
  deviceType?: RadioDeviceType
  radioBrand?: string
  radioModel?: string
  antennaType?: string
  mobileStationVehicle?: string
}

export interface MemberCompetency {
  organizationExperience: string
  hasRapiTraining: boolean
  hasCertification: boolean
  certificates: string[]
  specialSkills: MemberSpecialSkill[]
  otherSkillDescription?: string
}

export interface MemberEngagement {
  socialInvolvement: boolean
  disasterStandby: boolean
  availability: MemberAvailability[]
}

export interface MemberOccupation {
  mainJob: string
  company: string
  jobPosition: string
  supportingSkills: string
  workAddress: string
}

export interface MemberEmergencyContact {
  name: string
  phone: string
  relationship: string
  address: string
}

export interface MemberAdministration {
  ktpFile: string
  photoFile: string
  oldKtaFile?: string
  adArtAgreement: boolean
  dataConsent: boolean
  verificationStatus: VerificationStatus
  registrationSource: RegistrationSource
  internalRegNumber?: string
  adminNotes?: string
  eKtaFile?: string
  paymentReceiptFile?: string
  paymentApprovedAt?: string
  callsignAssignedAt?: string
}

export interface Member extends BaseEntity {
  fullName: string
  onAirName: string
  nik: string
  birthPlace: string
  birthDate: string
  gender: Gender
  bloodType: BloodType
  maritalStatus: MaritalStatus
  contact: MemberContact
  membership: MemberMembership
  radioEquipment: MemberRadioEquipment
  competency: MemberCompetency
  engagement: MemberEngagement
  occupation: MemberOccupation
  emergencyContact: MemberEmergencyContact
  administration: MemberAdministration
}

// =============================================
// MEMBER DISPLAY HELPERS
// =============================================

export const MEMBER_POSITION_LABELS: Record<MemberPosition, string> = {
  ketua: "Ketua",
  sekretaris: "Sekretaris",
  bendahara: "Bendahara",
  koordinator: "Koordinator",
  anggota: "Anggota",
}

export const BLOOD_TYPE_LABELS: Record<BloodType, string> = {
  A: "A",
  B: "B",
  AB: "AB",
  O: "O",
  unknown: "Tidak Diketahui",
}

export const MARITAL_STATUS_LABELS: Record<MaritalStatus, string> = {
  single: "Belum Menikah",
  married: "Menikah",
  divorced: "Cerai",
  widowed: "Janda/Duda",
}

export const RADIO_DEVICE_TYPE_LABELS: Record<RadioDeviceType, string> = {
  ht: "HT (Handy Talky)",
  mobile_rig: "Mobile Rig",
  base_station: "Base Station",
}

export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  waiting_payment: "Menunggu Pembayaran",
  pending: "Menunggu Verifikasi",
  processing_callsign: "Proses Callsign",
  approved: "Aktif",
  rejected: "Ditolak",
  revision_requested: "Perlu Revisi",
}

export const REGISTRATION_SOURCE_LABELS: Record<RegistrationSource, string> = {
  form_a: "Anggota Lama (Form A)",
  form_b: "Anggota Baru (Form B)",
}

export const MEMBER_AVAILABILITY_LABELS: Record<MemberAvailability, string> = {
  daytime: "Siang Hari",
  night: "Malam Hari",
  "24hours": "24 Jam",
}

export const MEMBER_SPECIAL_SKILL_LABELS: Record<MemberSpecialSkill, string> = {
  emergency_communication: "Komunikasi Darurat",
  fire_extinguisher: "Pemadam Api / APAR",
  sar: "SAR (Search and Rescue)",
  medical_first_aid: "P3K / Medis Dasar",
  it_networking: "IT / Jaringan",
  other: "Lainnya",
}

export const MEMBER_POSITIONS: MemberPosition[] = ["ketua", "sekretaris", "bendahara", "koordinator", "anggota"]
export const BLOOD_TYPES: BloodType[] = ["A", "B", "AB", "O", "unknown"]
export const MARITAL_STATUSES: MaritalStatus[] = ["single", "married", "divorced", "widowed"]
export const RADIO_DEVICE_TYPES: RadioDeviceType[] = ["ht", "mobile_rig", "base_station"]
export const VERIFICATION_STATUSES: VerificationStatus[] = ["waiting_payment", "pending", "processing_callsign", "approved", "rejected", "revision_requested"]
export const REGISTRATION_SOURCES: RegistrationSource[] = ["form_a", "form_b"]
export const MEMBER_AVAILABILITIES: MemberAvailability[] = ["daytime", "night", "24hours"]
export const MEMBER_SPECIAL_SKILLS: MemberSpecialSkill[] = [
  "emergency_communication", "fire_extinguisher", "sar", "medical_first_aid", "it_networking", "other",
]

// =============================================
// USER / AUTH ENTITY
// =============================================

export type UserRole = "admin" | "member" | "viewer"

export function normalizeUserRole(value: unknown): UserRole {
  const role = String(value || "").trim().toLowerCase()
  if (role === "admin") return "admin"
  if (role === "viewer") return "viewer"
  return "member"
}

export interface User extends BaseEntity {
  email: string
  password: string
  role: UserRole
  name?: string
  avatar?: string | null
  display_label?: string
  displayLabel?: string
  memberId?: string
  isActive: boolean
  lastLogin?: string
}

export interface AuthSession {
  user: User
  member?: Member
}

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrator",
  member: "Anggota",
  viewer: "Viewer",
}

// =============================================
// CUSTOM MARKER ENTITY
// =============================================

export type CustomMarkerAttributeType = "text" | "number" | "select" | "boolean" | "date"
export type CustomMarkerShape = "circle" | "square" | "teardrop"
export type CustomMarkerIconType = "emoji" | "color" | "svg"
export type CustomMarkerStatus = "active" | "inactive" | "archived"

export interface CustomMarkerAttribute {
  key: string                       // Unique identifier for attribute (alphanumeric + underscore)
  label: string                     // Display label in forms
  type: CustomMarkerAttributeType   // Data type of the attribute
  required: boolean                 // Whether this attribute is mandatory
  options?: string[]                // For select type: list of valid options
  defaultValue?: any                // Default value when creating new marker
  placeholder?: string              // Placeholder text for input fields
}

export interface CustomMarkerType extends BaseEntity {
  name: string                      // Unique name: "Supply Distribution Points"
  description: string               // Purpose of this marker type
  iconType: CustomMarkerIconType    // How to render the icon
  icon: string                      // Emoji (e.g., "📦"), hex color, or SVG path
  color: string                     // Base color for the marker (hex code)
  markerShape: CustomMarkerShape    // Visual shape of the marker
  attributes: CustomMarkerAttribute[]  // Custom attributes for instances
  isActive: boolean                 // Soft delete support
  createdBy: string                 // Admin user ID who created this type
  organization?: string             // Optional: for multi-org support
}

export interface CustomMarker extends BaseEntity {
  markerTypeId: string              // Reference to CustomMarkerType
  title: string                     // Name/title of this specific marker
  location: IncidentLocation        // Geographic location
  description?: string              // Additional description
  attributeValues: Record<string, any>  // Dynamic attribute values matching the type
  status: CustomMarkerStatus        // Visibility status
  createdBy: string                 // User who created this marker
  updatedBy: string                 // Last user to modify this marker
  notes?: string                    // Admin notes
}

// =============================================
// CUSTOM MARKER DISPLAY HELPERS
// =============================================

export const CUSTOM_MARKER_ATTRIBUTE_TYPE_LABELS: Record<CustomMarkerAttributeType, string> = {
  text: "Teks",
  number: "Angka",
  select: "Pilihan",
  boolean: "Ya/Tidak",
  date: "Tanggal",
}

export const CUSTOM_MARKER_SHAPE_LABELS: Record<CustomMarkerShape, string> = {
  circle: "Lingkaran",
  square: "Persegi",
  teardrop: "Tetes Air",
}

export const CUSTOM_MARKER_ICON_TYPE_LABELS: Record<CustomMarkerIconType, string> = {
  emoji: "Emoji",
  color: "Warna",
  svg: "SVG",
}

export const CUSTOM_MARKER_STATUS_LABELS: Record<CustomMarkerStatus, string> = {
  active: "Aktif",
  inactive: "Tidak Aktif",
  archived: "Diarsipkan",
}

export const CUSTOM_MARKER_ATTRIBUTE_TYPES: CustomMarkerAttributeType[] = [
  "text",
  "number",
  "select",
  "boolean",
  "date",
]

export const CUSTOM_MARKER_SHAPES: CustomMarkerShape[] = ["circle", "square", "teardrop"]
export const CUSTOM_MARKER_ICON_TYPES: CustomMarkerIconType[] = ["emoji", "color", "svg"]
export const CUSTOM_MARKER_STATUSES: CustomMarkerStatus[] = ["active", "inactive", "archived"]
