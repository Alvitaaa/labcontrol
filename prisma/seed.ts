import { PrismaClient, Role, EquipmentStatus } from "../generated/client/index.js";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import mariadb from "mariadb";
import bcrypt from "bcrypt";
import "dotenv/config";

const pool = mariadb.createPool({
  host: process.env.DATABASE_HOST || "localhost",
  user: process.env.DATABASE_USER || "root",
  password: process.env.DATABASE_PASSWORD || "",
  database: process.env.DATABASE_NAME || "labcontrol",
  connectionLimit: 5,
});

const adapter = new PrismaMariaDb(pool as any);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Iniciando seed de la base de datos...");

  const hashedPassword = await bcrypt.hash("Password123*", 10);

  // 1. Usuarios por cada rol
  const admin = await prisma.user.upsert({
    where: { email: "admin@labcontrol.com" },
    update: {},
    create: {
      nombre: "Administrador General",
      email: "admin@labcontrol.com",
      password: hashedPassword,
      rol: Role.ADMIN,
      activo: true,
    },
  });

  const encargado = await prisma.user.upsert({
    where: { email: "encargado@labcontrol.com" },
    update: {},
    create: {
      nombre: "Encargado de Laboratorio",
      email: "encargado@labcontrol.com",
      password: hashedPassword,
      rol: Role.ENCARGADO,
      activo: true,
    },
  });

  const docente = await prisma.user.upsert({
    where: { email: "docente@labcontrol.com" },
    update: {},
    create: {
      nombre: "Docente Titular",
      email: "docente@labcontrol.com",
      password: hashedPassword,
      rol: Role.DOCENTE,
      activo: true,
    },
  });

  const alumno = await prisma.user.upsert({
    where: { email: "alumno@labcontrol.com" },
    update: {},
    create: {
      nombre: "Alumno Estudiante",
      email: "alumno@labcontrol.com",
      password: hashedPassword,
      rol: Role.ALUMNO,
      activo: true,
    },
  });

  console.log("👤 Usuarios creados o actualizados:", {
    admin: admin.email,
    encargado: encargado.email,
    docente: docente.email,
    alumno: alumno.email,
  });

  // 2. Equipos de prueba
  const equiposData = [
    {
      nombre: "Osciloscopio Digital 100MHz",
      categoria: "Instrumentación",
      descripcion: "Osciloscopio de doble canal para prácticas de electrónica.",
      estado: EquipmentStatus.DISPONIBLE,
    },
    {
      nombre: "Multímetro Digital True RMS",
      categoria: "Medición",
      descripcion: "Multímetro de alta precisión.",
      estado: EquipmentStatus.DISPONIBLE,
    },
    {
      nombre: "Generador de Funciones 20MHz",
      categoria: "Generadores",
      descripcion: "Generador de señales senoidal, cuadrada y triangular.",
      estado: EquipmentStatus.DISPONIBLE,
    },
    {
      nombre: "Kit de Arduino Mega 2560",
      categoria: "Microcontroladores",
      descripcion: "Kit completo de desarrollo con sensores y actuadores.",
      estado: EquipmentStatus.DISPONIBLE,
    },
    {
      nombre: "Estación de Soldadura Air Hot",
      categoria: "Herramientas",
      descripcion: "Estación de soldadura y desoldadura por aire caliente.",
      estado: EquipmentStatus.MANTENIMIENTO,
    },
  ];

  for (const eq of equiposData) {
    // Buscamos si ya existe por nombre para hacer upsert lógico
    const existing = await prisma.equipment.findFirst({
      where: { nombre: eq.nombre },
    });

    if (!existing) {
      const createdEq = await prisma.equipment.create({
        data: eq,
      });
      // Registrar en historial
      await prisma.history.create({
        data: {
          equipmentId: createdEq.id,
          userId: admin.id,
          accion: "CREAR_EQUIPO",
          detalle: `Equipo registrado en el inventario inicial: ${createdEq.nombre}`,
        },
      });
    }
  }

  console.log("🛠️ Equipos de prueba inicializados correctamente.");
  console.log("✅ Seed completado con éxito.");
}

main()
  .catch((e) => {
    console.error("❌ Error en el seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
