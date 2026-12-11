// src/plugins/errorHandler.ts
import { Elysia } from 'elysia'

export class AppError extends Error {
    constructor(
        public code: string,
        message: string,
        public statusCode: number = 400
    ) {
        super(message)
        this.name = 'AppError'
    }
}

// Error classes ที่ใช้บ่อย
export class NotFoundError extends AppError {
    constructor(message = 'ไม่พบข้อมูล') {
        super('NOT_FOUND', message, 404)
    }
}

export class UnauthorizedError extends AppError {
    constructor(message = 'กรุณาเข้าสู่ระบบ') {
        super('UNAUTHORIZED', message, 401)
    }
}

export class ForbiddenError extends AppError {
    constructor(message = 'ไม่มีสิทธิ์เข้าถึง') {
        super('FORBIDDEN', message, 403)
    }
}

export class ConflictError extends AppError {
    constructor(message = 'ข้อมูลขัดแย้ง') {
        super('CONFLICT', message, 409)
    }
}

export class ValidationError extends AppError {
    constructor(message = 'ข้อมูลไม่ถูกต้อง') {
        super('VALIDATION_ERROR', message, 422)
    }
}

/**
 * Global error handler plugin
 * แปลง error ทุกประเภทให้เป็น response รูปแบบเดียวกัน
 */
export const errorHandler = new Elysia({ name: 'error-handler' })
    .onError({ as: 'global' }, ({ code, error, set }) => {
        const timestamp = new Date().toLocaleString('th-TH', {
            timeZone: 'Asia/Bangkok'
        })

        // 1. AppError (custom)
        if (error instanceof AppError) {
            set.status = error.statusCode
            return {
                status: 'error',
                code: error.code,
                message: error.message,
                timestamp
            }
        }

        // 2. Elysia validation/parse error
        if (code === 'VALIDATION' || code === 'PARSE') {
            set.status = 400
            return {
                status: 'error',
                code: 'VALIDATION',
                message: 'ข้อมูลไม่ถูกต้อง',
                errors: 'all' in error ? error.all : undefined,
                timestamp
            }
        }

        // 3. Not found
        if (code === 'NOT_FOUND') {
            set.status = 404
            return {
                status: 'error',
                code: 'NOT_FOUND',
                message: 'ไม่พบ endpoint ที่เรียก',
                timestamp
            }
        }

        // 4. อื่นๆ → 500
        console.error('[Unhandled Error]', code, error)
        set.status = 500
        return {
            status: 'error',
            code: 'INTERNAL_SERVER_ERROR',
            message:
                process.env.NODE_ENV === 'production'
                    ? 'เกิดข้อผิดพลาดภายในระบบ'
                    : error instanceof Error
                        ? error.message
                        : 'Unknown error',
            timestamp
        }
    })