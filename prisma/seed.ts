import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3"
import { PrismaClient } from "../src/generated/prisma/client"

const adapter = new PrismaBetterSqlite3({ url: "file:./dev.db" })
const prisma = new PrismaClient({ adapter })

async function main() {
  // 建立預設使用者（single-user MVP）
  const user = await prisma.user.upsert({
    where: { id: "default-user" },
    update: {},
    create: {
      id: "default-user",
      name: "我",
      hourlyRate: 300,
      currency: "TWD",
      roundPoints: true,
      pointsBalance: 0,
      totalPointsEarned: 0,
      totalPointsSpent: 0,
    },
  })

  console.log("✓ 建立使用者：", user.name)

  // 建立範例任務
  const tasks = await Promise.all([
    prisma.task.upsert({
      where: { id: "task-001" },
      update: {},
      create: {
        id: "task-001",
        name: "整理房間",
        description: "整理、打掃、歸位",
        weight: 1.0,
        isActive: true,
      },
    }),
    prisma.task.upsert({
      where: { id: "task-002" },
      update: {},
      create: {
        id: "task-002",
        name: "唸英文",
        description: "練習閱讀、聽力或單字",
        weight: 1.5,
        isActive: true,
      },
    }),
    prisma.task.upsert({
      where: { id: "task-003" },
      update: {},
      create: {
        id: "task-003",
        name: "運動",
        description: "跑步、重訓或任何運動",
        weight: 1.2,
        isActive: true,
      },
    }),
    prisma.task.upsert({
      where: { id: "task-004" },
      update: {},
      create: {
        id: "task-004",
        name: "閱讀",
        description: "讀書或文章",
        weight: 1.1,
        isActive: true,
      },
    }),
  ])

  console.log(`✓ 建立任務：${tasks.map((t) => t.name).join("、")}`)

  // 建立範例商品
  const rewards = await Promise.all([
    prisma.reward.upsert({
      where: { id: "reward-001" },
      update: {},
      create: {
        id: "reward-001",
        name: "珍珠奶茶",
        price: 65,
        requiredPoints: 200,
        status: "ACTIVE",
        note: "犒賞自己一杯",
      },
    }),
    prisma.reward.upsert({
      where: { id: "reward-002" },
      update: {},
      create: {
        id: "reward-002",
        name: "一本新書",
        price: 400,
        requiredPoints: 1200,
        status: "ACTIVE",
        note: "讀完上一本再買",
      },
    }),
    prisma.reward.upsert({
      where: { id: "reward-003" },
      update: {},
      create: {
        id: "reward-003",
        name: "Netflix 月費",
        price: 270,
        requiredPoints: 800,
        status: "ACTIVE",
      },
    }),
  ])

  console.log(`✓ 建立商品：${rewards.map((r) => r.name).join("、")}`)
  console.log("\n🎉 Seed 完成！")
}

main()
  .catch((e) => {
    console.error("Seed 失敗：", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
