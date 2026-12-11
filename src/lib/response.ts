// src/lib/response.ts
export function success<T>(data: T, message = 'สำเร็จ') {
    return {
        status: 'success' as const,
        message,
        data,
        timestamp: new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })
    }
}

export function paginated<T>(
    data: T[],
    total: number,
    page: number,
    limit: number
) {
    return {
        status: 'success' as const,
        data,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        },
        timestamp: new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })
    }
}