import { db } from '../db'
import { auditLogs } from '../db/schema'
import { AUDIT_TYPE } from './constants'

type AuditType = typeof AUDIT_TYPE[keyof typeof AUDIT_TYPE]

interface LogDetail {
    targetType?: string
    targetId?: number
    targetName?: string
    before?: Record<string, any>
    after?: Record<string, any>
    description?: string
    ip?: string
    userAgent?: string
}

interface LogParams {
    type: AuditType
    action: string
    userId?: number | null
    detail?: LogDetail
}

/**
 * บันทึก Audit Log — ไม่ throw error แม้ insert fail
 * เพื่อไม่ให้กระทบ business logic หลัก
 */

export async function writeLog(params: LogParams): Promise<void> {
    try {
        await db.insert(auditLogs).values({
            type: params.type,
            action: params.action,
            userId: params.userId ?? null,
            detail: params.detail ?? null
        })
    } catch (err) {
        // ไม่ให้ log error ทำให้ request ล้มเหลว
        console.error('[AuditLog] Failed to write log:', err)
    }
}

/**
 * ดึง IP จาก request headers
 */

export function getClientIp(request: Request): string {
    return (
        request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
        request.headers.get('x-real-ip') ??
        'unknown'
    )
}

/**
 * ดึง User-Agent จาก request headers
 */
export function getUserAgent(request: Request): string | undefined {
    return request.headers.get('user-agent') ?? undefined
}