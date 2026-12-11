// src/plugins/roleGuard.ts
import { Elysia } from 'elysia'
import { ROLE_HIERARCHY, type Role } from '../lib/types'
import { requireAuth } from './auth'

/**
 * Plugin ตรวจสอบ role ขั้นต่ำ
 * ใช้กับ route ที่ต้องการสิทธิ์ เช่น roleGuard('admin')
 */
export function roleGuard(requiredRole: Role) {
    return new Elysia({ name: `role-guard-${requiredRole}` })
        .use(requireAuth)
        .onBeforeHandle({ as: 'global' }, ({ currentUser, set }) => {
            if (!currentUser) return // requireAuth จัดการแล้ว

            const userLevel = ROLE_HIERARCHY[currentUser.role]
            const requiredLevel = ROLE_HIERARCHY[requiredRole]

            if (userLevel < requiredLevel) {
                set.status = 403
                return {
                    status: 'error',
                    code: 'FORBIDDEN',
                    message: `ต้องมีสิทธิ์ระดับ ${requiredRole} ขึ้นไป`
                }
            }
        })
}