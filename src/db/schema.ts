// src/db/schema.ts
import {
    pgTable,
    serial,
    integer,
    text,
    varchar,
    boolean,
    timestamp,
    index,
    uniqueIndex,
    primaryKey,
    jsonb,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";  // ✅ เพิ่ม import นี้

// ======================
// Table: users
// ======================
export const users = pgTable("users", {
    id: serial("id").primaryKey(),
    email: varchar("email", { length: 100 }).notNull().unique(),
    password: varchar("password", { length: 255 }).notNull(),
    fullName: varchar("full_name", { length: 100 }).notNull(),  // ✅ camelCase ใน TS
    avatarUrl: varchar("avatar_url", { length: 255 })
        .notNull()
        .default("https://cdn-icons-png.flaticon.com/512/149/149071.png"),
    role: varchar("role", { length: 30 }).notNull().default("user"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
    roleIndex: index("users_role_index").on(table.role),
    // ✅ ลบ emailUnique ออก (ใช้ .unique() ใน column แทน)
}))

// ======================
// Table: rooms
// ======================
export const rooms = pgTable("rooms", {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 100 }).notNull(),
    description: text("description"),
    capacity: integer("capacity").notNull().default(0),
    sizeSqm: integer("size_sqm").notNull().default(0),
    location: varchar("location", { length: 255 }).notNull().default(""),
    imageUrl: varchar("image_url", { length: 255 })
        .notNull()
        .default("https://cdn-icons-png.flaticon.com/512/149/149071.png"),
    status: varchar("status", { length: 20 }).notNull().default("available"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
    statusIndex: index("rooms_status_index").on(table.status),
    nameIdx: index("idx_rooms_name").on(table.name),
}))

// ============================================================
// 3. EQUIPMENT
// ============================================================
export const equipment = pgTable('equipment', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 100 }).notNull(),
    description: text('description'),
    imageUrl: text('image_url'),
    quantity: integer('quantity').notNull().default(0),
    brokenQuantity: integer('broken_quantity').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, (table) => ({
    nameIdx: index('idx_equipment_name').on(table.name)
}))

// ============================================================
// 4. ROOM_EQUIPMENT (many-to-many)
// ============================================================
export const roomEquipment = pgTable('room_equipment', {
    roomId: integer('room_id')
        .notNull()
        .references(() => rooms.id, { onDelete: 'cascade' }),
    equipmentId: integer('equipment_id')
        .notNull()
        .references(() => equipment.id, { onDelete: 'cascade' }),
    quantity: integer('quantity').notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, (table) => ({
    pk: primaryKey({ columns: [table.roomId, table.equipmentId] })
}))

// ============================================================
// 5. BOOKINGS
// ============================================================
export const bookings = pgTable('bookings', {
    id: serial('id').primaryKey(),
    roomId: integer('room_id')
        .notNull()
        .references(() => rooms.id, { onDelete: 'restrict' }),
    userId: integer('user_id')
        .notNull()
        .references(() => users.id, { onDelete: 'set null' }),  // ⚠️ ดูหมายเหตุด้านล่าง
    title: varchar('title', { length: 200 }).notNull(),
    description: text('description'),
    bookingDate: varchar('booking_date', { length: 10 }).notNull(),
    startTime: varchar('start_time', { length: 5 }).notNull(),
    endTime: varchar('end_time', { length: 5 }).notNull(),
    attendees: integer('attendees').notNull().default(1),
    status: varchar('status', { length: 20 }).notNull().default('confirmed'),
    cancelledReason: text('cancelled_reason'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, (table) => ({
    roomDateIdx: index('idx_bookings_room_date').on(table.roomId, table.bookingDate),
    userIdx: index('idx_bookings_user').on(table.userId),
    statusIdx: index('idx_bookings_status').on(table.status)
}))

// ============================================================
// 6. MAINTENANCE_REQUESTS
// ============================================================
export const maintenanceRequests = pgTable('maintenance_requests', {
    id: serial('id').primaryKey(),
    requesterId: integer('requester_id')
        .references(() => users.id, { onDelete: 'set null' }),  // ✅ เอา notNull ออก
    targetType: varchar('target_type', { length: 20 }).notNull(),
    targetId: integer('target_id').notNull(),
    category: varchar('category', { length: 50 }).notNull(),
    priority: varchar('priority', { length: 20 }).notNull().default('medium'),
    title: varchar('title', { length: 200 }).notNull(),
    description: text('description').notNull(),
    images: text('images').array(),
    status: varchar('status', { length: 20 }).notNull().default('pending'),
    assigneeId: integer('assignee_id')
        .references(() => users.id, { onDelete: 'set null' }),
    resolutionNote: text('resolution_note'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    acknowledgedAt: timestamp('acknowledged_at', { withTimezone: true }),
    startedAt: timestamp('started_at', { withTimezone: true }),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    cancelledAt: timestamp('cancelled_at', { withTimezone: true })
}, (table) => ({
    statusIdx: index('idx_maint_status').on(table.status),
    requesterIdx: index('idx_maint_requester').on(table.requesterId),
    targetIdx: index('idx_maint_target').on(table.targetType, table.targetId),
    createdAtIdx: index('idx_maint_created').on(table.createdAt)
}))

// ============================================================
// 7. MAINTENANCE_COMMENTS
// ============================================================
export const maintenanceComments = pgTable('maintenance_comments', {
    id: serial('id').primaryKey(),
    requestId: integer('request_id')
        .notNull()
        .references(() => maintenanceRequests.id, { onDelete: 'cascade' }),
    userId: integer('user_id')
        .references(() => users.id, { onDelete: 'set null' }),
    message: text('message').notNull(),
    isInternal: boolean('is_internal').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, (table) => ({
    requestIdx: index('idx_comment_request').on(table.requestId)
}))

// ============================================================
// 8. AUDIT_LOGS
// ============================================================
export const auditLogs = pgTable('audit_logs', {
    id: serial('id').primaryKey(),
    type: varchar('type', { length: 20 }).notNull(),
    action: varchar('action', { length: 50 }).notNull(),
    userId: integer('user_id')
        .references(() => users.id, { onDelete: 'set null' }),  // ✅ เอา notNull ออก
    detail: jsonb('detail').$type<{
        targetType?: string
        targetId?: number
        targetName?: string
        before?: Record<string, any>
        after?: Record<string, any>
        description?: string
        ip?: string
        userAgent?: string
    }>(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, (table) => ({
    typeIdx: index('idx_audit_type').on(table.type),
    userIdx: index('idx_audit_user').on(table.userId),
    createdIdx: index('idx_audit_created').on(table.createdAt),
    userTypeDateIdx: index('idx_audit_user_type_date')
        .on(table.userId, table.type, table.createdAt)
}))

// ============================================================
// 9. SYSTEM_SETTINGS
// ============================================================
export const systemSettings = pgTable('system_settings', {
    key: varchar('key', { length: 100 }).primaryKey(),
    value: jsonb('value').notNull(),
    description: text('description'),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
})

// ============================================================
// RELATIONS
// ============================================================
export const usersRelations = relations(users, ({ many }) => ({
    bookings: many(bookings),
    auditLogs: many(auditLogs),
    maintenanceRequests: many(maintenanceRequests)
}))

export const roomsRelations = relations(rooms, ({ many }) => ({
    bookings: many(bookings),
    roomEquipment: many(roomEquipment)
}))

export const equipmentRelations = relations(equipment, ({ many }) => ({
    roomEquipment: many(roomEquipment)
}))

export const roomEquipmentRelations = relations(roomEquipment, ({ one }) => ({
    room: one(rooms, { fields: [roomEquipment.roomId], references: [rooms.id] }),
    equipment: one(equipment, { fields: [roomEquipment.equipmentId], references: [equipment.id] })
}))

export const bookingsRelations = relations(bookings, ({ one }) => ({
    room: one(rooms, { fields: [bookings.roomId], references: [rooms.id] }),
    user: one(users, { fields: [bookings.userId], references: [users.id] })
}))

export const maintenanceRequestsRelations = relations(maintenanceRequests, ({ one, many }) => ({
    requester: one(users, { fields: [maintenanceRequests.requesterId], references: [users.id] }),
    assignee: one(users, { fields: [maintenanceRequests.assigneeId], references: [users.id] }),
    comments: many(maintenanceComments)
}))

export const maintenanceCommentsRelations = relations(maintenanceComments, ({ one }) => ({
    request: one(maintenanceRequests, {
        fields: [maintenanceComments.requestId],
        references: [maintenanceRequests.id]
    }),
    user: one(users, { fields: [maintenanceComments.userId], references: [users.id] })
}))

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
    user: one(users, { fields: [auditLogs.userId], references: [users.id] })
}))