// src/plugins/auth.ts
import { Elysia, t } from 'elysia'
import { jwt } from '@elysiajs/jwt'
import type { AuthUser, Role } from '../lib/types'

/**
 * Plugin สำหรับตรวจ JWT และดึงข้อมูล user
 * ใช้ .use(jwtPlugin) แล้วเข้าถึง currentUser ได้ใน handler
 */
export const jwtPlugin = new Elysia({ name: 'jwt-plugin' })
    .use(
        jwt({
            name: 'jwt',
            secret: process.env.JWT_SECRET || 'change-me-in-production'
        })
    )
    .derive({ as: 'global' }, async ({ headers, jwt }) => {
        const authHeader = headers.authorization
        if (!authHeader?.startsWith('Bearer ')) {
            return { currentUser: null as AuthUser | null }
        }

        const token = authHeader.slice(7)
        try {
            const payload = await jwt.verify(token) as
                | { userId: number; email: string; role: Role }
                | false

            if (!payload) return { currentUser: null as AuthUser | null }

            return {
                currentUser: {
                    userId: payload.userId,
                    email: payload.email,
                    role: payload.role
                } as AuthUser | null
            }
        } catch {
            return { currentUser: null as AuthUser | null }
        }
    })

/**
 * Plugin บังคับให้ต้องล็อกอิน
 * ใช้กับ route ที่ต้องการ authentication
 */
export const requireAuth = new Elysia({ name: 'require-auth' })
    .use(jwtPlugin)
    .onBeforeHandle({ as: 'global' }, ({ currentUser, set }) => {
        if (!currentUser) {
            set.status = 401
            return {
                status: 'error',
                code: 'UNAUTHORIZED',
                message: 'กรุณาเข้าสู่ระบบก่อน'
            }
        }
    })