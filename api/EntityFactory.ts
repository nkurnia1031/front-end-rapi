import type {
  Incident,
  Victim,
  Need,
  IncidentPhoto,
  ActivityLog,
  Member,
  Shelter,
  EvacuationPoint,
  IncidentCategory,
  IncidentStatus,
  SeverityLevel,
  DamagedFacility,
  ImpactedLivelihood,
  ConditionUpdate,
  Gender,
  ConditionStatus,
  NeedCategory,
  NeedPriority,
  ActivityLogType,
  BloodType,
  MaritalStatus,
  MemberPosition,
  RadioDeviceType,
  MemberAvailability,
  MemberSpecialSkill,
  UserRole,
} from "@/types/entities"

// =============================================
// FACTORY PATTERN - Entity creation
// =============================================

/**
 * A draft key is only a client-side React/form key. The API must replace it
 * with a server-owned primary key before persistence.
 */
export function createEntityDraftId(prefix: string): string {
  const entropy = globalThis.crypto?.randomUUID?.().replaceAll("-", "").slice(0, 10)
    || Math.random().toString(36).slice(2, 12)
  return `${prefix}-${Date.now().toString(36)}-${entropy}`
}

export class EntityFactory {
  static createIncident(params: {
    title: string
    category: IncidentCategory
    description: string
    province?: string
    city?: string
    district?: string
    fullAddress: string
    latitude: number
    longitude: number
    dateOccurred: string
    status?: IncidentStatus
    severityLevel: SeverityLevel
    totalAffected?: number
    totalEvacuated?: number
    totalInjured?: number
    totalDeceased?: number
    reporterCallsign: string
    reporterName: string
    reporterMemberId?: string
    reporterManualName?: string
    reporterManualCallsign?: string
    reporterManualPhone?: string
    photoUrl?: string
    createdBy?: string
    createdRole?: UserRole
    taggedMemberIds?: string[]
    damagedFacilities?: DamagedFacility[]
    impactedLivelihoods?: ImpactedLivelihood[]
    conditionUpdates?: ConditionUpdate[]
  }): Incident {
    const now = new Date().toISOString()
    return {
      id: createEntityDraftId("INC"),
      title: params.title,
      category: params.category,
      description: params.description,
      location: {
        province: params.province || "Riau",
        city: params.city || "Dumai",
        district: params.district || "",
        fullAddress: params.fullAddress,
        latitude: params.latitude,
        longitude: params.longitude,
      },
      dateOccurred: params.dateOccurred,
      status: params.status || "reported",
      severityLevel: params.severityLevel,
      victimsSummary: {
        totalAffected: params.totalAffected || 0,
        totalEvacuated: params.totalEvacuated || 0,
        totalInjured: params.totalInjured || 0,
        totalDeceased: params.totalDeceased || 0,
      },
      reporterMemberId: params.reporterMemberId,
      reporterManualName: params.reporterManualName,
      reporterManualCallsign: params.reporterManualCallsign,
      reporterManualPhone: params.reporterManualPhone,
      reporterCallsign: params.reporterCallsign,
      reporterName: params.reporterName,
      photoUrl: params.photoUrl,
      damagedFacilities: params.damagedFacilities || [],
      impactedLivelihoods: params.impactedLivelihoods || [],
      conditionUpdates: params.conditionUpdates || [],
      createdBy: params.createdBy,
      createdRole: params.createdRole,
      taggedMemberIds: params.taggedMemberIds || [],
      createdAt: now,
      updatedAt: now,
    }
  }

  static createVictim(params: {
    incidentId: string
    fullName: string
    groupedIdentifier?: string
    ageRange?: string
    gender: Gender
    conditionStatus: ConditionStatus
    evacuationLocation?: string
    notes?: string
    createdBy?: string
  }): Victim {
    const now = new Date().toISOString()
    return {
      id: createEntityDraftId("VIC"),
      incidentId: params.incidentId,
      fullName: params.fullName,
      groupedIdentifier: params.groupedIdentifier,
      ageRange: params.ageRange,
      gender: params.gender,
      conditionStatus: params.conditionStatus,
      evacuationLocation: params.evacuationLocation,
      notes: params.notes,
      createdBy: params.createdBy,
      createdAt: now,
      updatedAt: now,
    }
  }

  static createNeed(params: {
    incidentId: string
    category: NeedCategory
    itemName: string
    quantityRequired: number
    unit: string
    quantityFulfilled?: number
    priorityLevel: NeedPriority
    notes?: string
    createdBy?: string
  }): Need {
    const now = new Date().toISOString()
    return {
      id: createEntityDraftId("NEED"),
      incidentId: params.incidentId,
      category: params.category,
      itemName: params.itemName,
      quantityRequired: params.quantityRequired,
      unit: params.unit,
      quantityFulfilled: params.quantityFulfilled || 0,
      priorityLevel: params.priorityLevel,
      notes: params.notes,
      createdBy: params.createdBy,
      createdAt: now,
      updatedAt: now,
    }
  }

  static createPhoto(params: {
    incidentId: string
    url: string
    caption?: string
    uploadedBy: string
    mediaType?: "photo" | "video"
    mimeType?: string
    durationSeconds?: number
    thumbnailUrl?: string
    uploadState?: "pending" | "ready" | "failed" | "deleted"
  }): IncidentPhoto {
    const now = new Date().toISOString()
    return {
      id: createEntityDraftId("PHT"),
      incidentId: params.incidentId,
      url: params.url,
      caption: params.caption,
      uploadedAt: now,
      uploadedBy: params.uploadedBy,
      mediaType: params.mediaType || "photo",
      mimeType: params.mimeType,
      durationSeconds: params.durationSeconds,
      thumbnailUrl: params.thumbnailUrl,
      uploadState: params.uploadState || "ready",
      createdAt: now,
      updatedAt: now,
    }
  }

  static createActivityLog(params: {
    incidentId: string
    type: ActivityLogType
    referenceId?: string
    title: string
    description: string
    createdBy: string
  }): ActivityLog {
    const now = new Date().toISOString()
    return {
      id: createEntityDraftId("LOG"),
      incidentId: params.incidentId,
      type: params.type,
      referenceId: params.referenceId,
      title: params.title,
      description: params.description,
      createdBy: params.createdBy,
    createdAt: now,
    updatedAt: now,
    }
  }

  static createMember(params: {
    fullName: string
    onAirName: string
    nik: string
    birthPlace: string
    birthDate: string
    gender: Gender
    bloodType: BloodType
    maritalStatus: MaritalStatus
    contact: {
      phone: string
      whatsapp: string
      email: string
      address: string
      kecamatan: string
      kelurahan: string
      postalCode: string
    }
    membership: {
      callsign: string
      ktaNumber: string
      wilayah: string
      lokal: string
      joinDate: string
      position: MemberPosition
    }
    radioEquipment: {
      ownsRadio: boolean
      deviceType?: RadioDeviceType
      radioBrand?: string
      radioModel?: string
      antennaType?: string
      mobileStationVehicle?: string
    }
    competency: {
      organizationExperience: string
      hasRapiTraining: boolean
      hasCertification: boolean
      certificates: string[]
      specialSkills: MemberSpecialSkill[]
      otherSkillDescription?: string
    }
    engagement: {
      socialInvolvement: boolean
      disasterStandby: boolean
      availability: MemberAvailability[]
    }
    occupation: {
      mainJob: string
      company: string
      jobPosition: string
      supportingSkills: string
      workAddress: string
    }
    emergencyContact: {
      name: string
      phone: string
      relationship: string
      address: string
    }
    administration: {
      ktpFile: string
      photoFile: string
      oldKtaFile?: string
      adArtAgreement: boolean
      dataConsent: boolean
      registrationSource: "form_a" | "form_b"
      paymentReceiptFile?: string
    }
  }): Member {
    const now = new Date().toISOString()
    return {
      id: createEntityDraftId("MBR"),
      fullName: params.fullName,
      onAirName: params.onAirName,
      nik: params.nik,
      birthPlace: params.birthPlace,
      birthDate: params.birthDate,
      gender: params.gender,
      bloodType: params.bloodType,
      maritalStatus: params.maritalStatus,
      contact: params.contact,
      membership: params.membership,
      radioEquipment: params.radioEquipment,
      competency: params.competency,
      engagement: params.engagement,
      occupation: params.occupation,
      emergencyContact: params.emergencyContact,
      administration: {
        ...params.administration,
        verificationStatus: params.administration.registrationSource === "form_b" ? "waiting_payment" : "pending",
        internalRegNumber: "",
        adminNotes: "",
      },
      createdAt: now,
      updatedAt: now,
    }
  }

  static createShelter(params: Partial<Shelter>): Shelter {
    const now = new Date().toISOString()
    return {
      id: createEntityDraftId("SHL"),
      name: params.name || "Posko Baru",
      type: params.type || "primary",
      description: params.description || "",
      location: params.location || {
        province: "Riau",
        city: "Dumai",
        district: "",
        fullAddress: "",
        latitude: 1.6667,
        longitude: 101.45,
      },
      status: params.status || "active",
      capacity: params.capacity || {
        total: 0,
        occupied: 0,
        available: 0,
      },
      facilities: params.facilities || {
        hasWater: false,
        hasElectricity: false,
        hasMedical: false,
        hasKitchen: false,
        hasToilet: false,
        hasGenerator: false,
        hasRadio: false,
      },
      contact: params.contact || {
        coordinatorName: "",
        phone: "",
      },
      coordinatorMemberId: params.coordinatorMemberId,
      taggedMemberIds: params.taggedMemberIds || [],
      activeSince: params.activeSince,
      closedAt: params.closedAt,
      notes: params.notes,
      createdBy: params.createdBy,
      createdAt: now,
      updatedAt: now,
    }
  }

  static createEvacuationPoint(params: Partial<EvacuationPoint>): EvacuationPoint {
    const now = new Date().toISOString()
    return {
      id: createEntityDraftId("EVP"),
      name: params.name || "Titik Evakuasi Baru",
      type: params.type || "permanent",
      description: params.description || "",
      location: params.location || {
        province: "Riau",
        city: "Dumai",
        district: "",
        fullAddress: "",
        latitude: 1.6667,
        longitude: 101.45,
      },
      status: params.status || "operational",
      capacity: params.capacity || {
        estimatedCapacity: 0,
        currentOccupancy: 0,
      },
      accessibility: params.accessibility || {
        vehicleAccess: false,
        wheelchairAccessible: false,
        floodProof: false,
        earthquakeResistant: false,
      },
      assembly: params.assembly || false,
      facilities: params.facilities || [],
      coordinatorMemberId: params.coordinatorMemberId,
      contactPerson: params.contactPerson,
      contactCallsign: params.contactCallsign,
      contactPhone: params.contactPhone,
      taggedMemberIds: params.taggedMemberIds || [],
      notes: params.notes,
      createdBy: params.createdBy,
      createdAt: now,
      updatedAt: now,
    }
  }
}
