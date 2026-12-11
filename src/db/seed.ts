// src/db/seed.ts
import { db } from './index'
import { users, rooms, equipment, roomEquipment, systemSettings } from './schema'
import bcrypt from 'bcryptjs'

async function seed() {
    console.log('🌱 Starting seed...')

    // ============================================================
    // 1. สร้าง Super Admin คนแรก
    // ============================================================
    const passwordHash = await bcrypt.hash('admin1234', 10)
    const [superAdmin] = await db.insert(users).values({
        email: 'superadmin@example.com',      // ✅ ใช้ email (ไม่มี username แล้ว)
        password: passwordHash,                // ✅ field ชื่อ password
        fullName: 'Super Administrator',
        role: 'super_admin'
    }).onConflictDoNothing().returning()

    if (superAdmin) console.log('✅ Super Admin created:', superAdmin.email)
    else console.log('ℹ️  Super Admin already exists')

    // ============================================================
    // 2. สร้าง Admin และ User ตัวอย่าง
    // ============================================================
    const adminHash = await bcrypt.hash('admin1234', 10)
    const userHash = await bcrypt.hash('user1234', 10)
    await db.insert(users).values([
        {
            email: 'admin1@example.com',
            password: adminHash,
            fullName: 'ผู้ดูแลระบบ 1',
            role: 'admin'
        },
        {
            email: 'user1@example.com',
            password: userHash,
            fullName: 'พนักงาน 1',
            role: 'user'
        }
    ]).onConflictDoNothing()
    console.log('✅ Admin & User created')

    // ============================================================
    // 3. สร้างห้องตัวอย่าง
    // ============================================================
    const insertedRooms = await db.insert(rooms).values([
        {
            name: 'ห้องประชุมใหญ่ A',
            description: 'ห้องประชุมขนาดใหญ่ พร้อมโปรเจกเตอร์',
            capacity: 20,
            sizeSqm: 50,
            location: 'ชั้น 3 อาคาร A',
            imageUrl: '/images/room-a.jpg',
            status: 'available'
        },
        {
            name: 'ห้องประชุมเล็ก B',
            description: 'ห้องประชุมขนาดเล็ก เหมาะกับทีมเล็ก',
            capacity: 5,
            sizeSqm: 15,
            location: 'ชั้น 2 อาคาร A',
            imageUrl: '/images/room-b.jpg',
            status: 'available'
        }
    ]).onConflictDoNothing().returning()
    console.log('✅ Rooms created:', insertedRooms.length)

    // ============================================================
    // 4. สร้างอุปกรณ์ตัวอย่าง
    // ============================================================
    const insertedEquipment = await db.insert(equipment).values([
        { name: 'โปรเจกเตอร์', description: 'Epson EB-X51', quantity: 3, brokenQuantity: 0 },
        { name: 'ไวท์บอร์ด', description: 'ขนาด 120x240 cm', quantity: 5, brokenQuantity: 1 },
        { name: 'โทรทัศน์', description: 'Samsung 55 นิ้ว', quantity: 2, brokenQuantity: 0 }
    ]).onConflictDoNothing().returning()
    console.log('✅ Equipment created:', insertedEquipment.length)

    // ============================================================
    // 5. ผูกอุปกรณ์เข้ากับห้อง
    // ⚠️ ใช้ insertedRooms และ insertedEquipment ที่เพิ่ง insert
    // ถ้ามีอยู่แล้ว (length === 0) → ข้ามไป (หรือ query หา existing)
    // ============================================================
    if (insertedRooms.length >= 2 && insertedEquipment.length >= 3) {
        const [roomA, roomB] = insertedRooms
        const [projector, whiteboard, tv] = insertedEquipment

        await db.insert(roomEquipment).values([
            { roomId: roomA.id, equipmentId: projector.id, quantity: 1 },
            { roomId: roomA.id, equipmentId: whiteboard.id, quantity: 1 },
            { roomId: roomB.id, equipmentId: tv.id, quantity: 1 }
        ]).onConflictDoNothing()
        console.log('✅ Room equipment linked')
    } else {
        console.log('ℹ️  Skip room equipment linking (rooms/equipment already exist)')
    }

    // ============================================================
    // 6. สร้าง system settings
    // ============================================================
    await db.insert(systemSettings).values([
        {
            key: 'operating_hours',
            value: { start: '08:00', end: '18:00' },
            description: 'เวลาทำการของอาคาร'
        },
        {
            key: 'max_booking_days_ahead',
            value: 30,
            description: 'จองล่วงหน้าได้ไม่เกินกี่วัน'
        },
        {
            key: 'max_booking_duration_hours',
            value: 4,
            description: 'จองได้ครั้งละไม่เกินกี่ชั่วโมง'
        },
        {
            key: 'min_cancel_hours_before',
            value: 1,
            description: 'ยกเลิกการจองได้ก่อนเวลาอย่างน้อยกี่ชั่วโมง'
        }
    ]).onConflictDoNothing()
    console.log('✅ System settings created')

    console.log('🎉 Seed completed!')
    process.exit(0)
}

seed().catch((err) => {
    console.error('❌ Seed failed:', err)
    process.exit(1)
})