
export const ROLES = {
    USER: "user",
    ADMIN: "admin",
    SUPER_ADMIN: "super_admin"
} as const

export type Role = typeof ROLES[keyof typeof ROLES]


//  ลำดับความสำคัญของสิทธิ์การเข้าถึง (Role Hierarchy) โดยใช้ตัวเลขเพื่อกำหนดลำดับ
export const ROLE_HIERARCHY: Record<Role, number> = {
    [ROLES.USER]: 1,
    [ROLES.ADMIN]: 2,
    [ROLES.SUPER_ADMIN]: 3
}

export interface AuthUser  {
    userId: number
    email: string
    role: Role
}