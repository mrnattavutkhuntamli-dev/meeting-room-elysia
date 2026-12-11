import { app } from "./app"
app.listen(process.env.PORT || 3000)
console.log(
  `🦊 Elysia is running at http://${app.server?.hostname}:${app.server?.port}`
)
console.log(`📚 API Docs: http://localhost:${app.server?.port}/api/v1/docs`)