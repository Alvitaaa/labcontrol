import { prisma } from "./src/lib/prisma.js";

async function main() {
  try {
    const usuarios = await prisma.user.findMany();
    const equipos = await prisma.equipment.findMany();
    
    console.log("=== VERIFICACIÓN DE LA BASE DE DATOS (LABCONTROL) ===");
    console.log(`Total de usuarios: ${usuarios.length}`);
    usuarios.forEach((u) => {
      console.log(` - Rol: ${u.rol} | Nombre: ${u.nombre} | Email: ${u.email} | Activo: ${u.activo}`);
    });

    console.log(`\nTotal de equipos: ${equipos.length}`);
    equipos.forEach((e) => {
      console.log(` - Estado: ${e.estado} | Nombre: ${e.nombre} | Categoría: ${e.categoria}`);
    });
    console.log("=====================================================");
  } catch (error) {
    console.error("Error al consultar la base de datos:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
