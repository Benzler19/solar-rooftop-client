// routes.jsx
import React from "react"
const routes = [
  { path: "/search", key: "ค้นหา", name: "ค้นหา",  component: React.lazy(() => import("./pages/search")) },
  { path: "/data", key: "ข้อมูล", name: "ข้อมูล",  component: React.lazy(() => import("./pages/data")) },
  { path: "/system", key: "ระบบ", name: "ระบบ",  component: React.lazy(() => import("./pages/system")) },
  { path: "/custom", key: "ปรับแต่ง", name: "ปรับแต่ง",  component: React.lazy(() => import("./pages/custom")) },
  { path: "/electric", key: "การใช้ไฟฟ้า", name: "การใช้ไฟฟ้า",  component: React.lazy(() => import("./pages/electric")) },
  { path: "/zone", key: "โซน", name: "โซน",  component: React.lazy(() => import("./pages/zone")) },
  { path: "/permission", key: "ประเภทการใช้งาน", name: "ประเภทการใช้งาน", component: React.lazy(() => import("./pages/permission")) },
  { path: "/history", key: "ปริมาณการใช้ไฟฟ้า", name: "ปริมาณการใช้ไฟฟ้า",  component: React.lazy(() => import("./pages/history")) },
  { path: "/solar", key: "เสาไฟอัจฉริยะ", name: "เสาไฟอัจฉริยะ",  component: React.lazy(() => import("./pages/solar")) },
  { path: "/", key: "หน้าหลัก", name: "หน้าหลัก", exact: true, component: React.lazy(() => import("./pages/home")) },
]
export default routes       