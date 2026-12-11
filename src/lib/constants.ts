
export const BOOKING_STATUS = {
    CONFIRMED: "confirmed",
    PENDING: "pending",
    CANCELLED: "cancelled",
    COMPLETED: "completed"
} as const

export const ROOM_STATUS = {
    AVAILABLE: "available",
    MAINTENANCE: "maintenance",
    INACTIVE: "inactive"
} as const

export const MAINTENANCE_STATUS = {
    PENDING: 'pending',
    ACKNOWLEDGED: 'acknowledged',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled'
} as const

export const MAINTENANCE_PRIORITY = {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    CRITICAL: 'critical'
} as const

export const AUDIT_TYPE = {
    AUTH: 'auth',
    USER: 'user',
    ROOM: 'room',
    EQUIPMENT: 'equipment',
    BOOKING: 'booking',
    MAINTENANCE: 'maintenance',
    SYSTEM: 'system'
} as const