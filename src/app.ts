import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { swagger } from "@elysiajs/swagger";
import { sql } from "drizzle-orm";  // ✅ เพิ่ม import sql
import { db } from "./db";

export const app = new Elysia({ prefix: "/api/v1" })
    .use(cors())
    .use(swagger({
        path: "/docs",
        documentation: {
            info: {
                title: "Meeting Room API",
                description: "ระบบจองห้องประชุม",
                version: "1.0.0"
            },
            tags: [
                {
                    name: "Health Check",
                    description: "Health check endpoints"
                }
            ]
        }
    }))

    .get("/", () => ({
        status: "ok",
        message: "Meeting Room API is running",
        timestamp: new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })
    }))

    .get('/health/db', async () => {
        try {
            await db.execute(sql`SELECT 1`)  // ✅ ใช้ sql template
            return { database: 'connected', status: 'ok' }
        } catch (error) {
            return {
                database: 'disconnected',
                status: 'error',
                error: error instanceof Error ? error.message : 'Unknown'
            }
        }
    }, {
        detail: { tags: ["Health Check"], summary: "Database health check" }
    })

    // เปิดการใช้งาน error handler ของ Elysia เพื่อให้สามารถจัดการ error ได้เอง
    .onError(({ code, error, set }) => {
        const message = error instanceof Error ? error.message : String(error);
        console.error(`Error occurred: ${code} - ${message}`);

        // ✅ map code (string) → HTTP status (number)
        switch (code) {
            case "NOT_FOUND":
                set.status = 404;
                break;
            case "VALIDATION":
            case "PARSE":
                set.status = 400;
                break;
            case "INTERNAL_SERVER_ERROR":
            case "UNKNOWN":
            default:
                set.status = 500;
        }

        return {
            status: "error",
            code,  // ✅ ส่ง code กลับให้ client รู้
            message,
            timestamp: new Date().toLocaleString("th-TH", { timeZone: "Asia/Bangkok" })
        };
    })