const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding PostgreSQL...');

  // ── Admin ────────────────────────────────────
  const adminHash = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where:  { username: 'admin' },
    update: { password: adminHash, role: 'admin' },
    create: { username: 'admin', password: adminHash, role: 'admin' },
  });
  console.log('✅ Admin créé — admin / admin123');

  // ── Employees ────────────────────────────────
  const employees = [
    {
      name: 'Sarah Jenkins',   email: 'sarah.j@company.com',
      position: 'Senior Developer',  department: 'Engineering',
      salary: 125000, status: 'Active',     joinDate: '2022-03-15',
      username: 'sarah.j',
    },
    {
      name: 'Michael Chen',    email: 'm.chen@company.com',
      position: 'Account Executive',  department: 'Sales',
      salary: 85000,  status: 'Active',     joinDate: '2023-01-10',
      username: 'm.chen',
    },
    {
      name: 'Emily Rodriguez', email: 'emily.r@company.com',
      position: 'Marketing Manager',  department: 'Marketing',
      salary: 95000,  status: 'On Leave',   joinDate: '2021-11-05',
      username: 'emily.r',
    },
    {
      name: 'David Kim',       email: 'david.k@company.com',
      position: 'Frontend Engineer',  department: 'Engineering',
      salary: 105000, status: 'Active',     joinDate: '2024-02-20',
      username: 'david.k',
    },
    {
      name: 'Jessica Taylor',  email: 'j.taylor@company.com',
      position: 'Customer Success',   department: 'Support',
      salary: 65000,  status: 'Active',     joinDate: '2023-08-12',
      username: 'j.taylor',
    },
    {
      name: 'Robert Wilson',   email: 'r.wilson@company.com',
      position: 'Sales Director',     department: 'Sales',
      salary: 145000, status: 'Terminated', joinDate: '2020-05-01',
      username: 'r.wilson',
    },
  ];

  for (const emp of employees) {
    const hash = await bcrypt.hash('password123', 10);

    // Crée ou met à jour le compte utilisateur
    const user = await prisma.user.upsert({
      where:  { username: emp.username },
      update: { password: hash },
      create: { username: emp.username, password: hash, role: 'employee' },
    });

    // Crée ou met à jour l'employé
    const employee = await prisma.employee.upsert({
      where:  { email: emp.email },
      update: {
        name:       emp.name,
        position:   emp.position,
        department: emp.department,
        salary:     emp.salary,
        status:     emp.status,
      },
      create: {
        name:       emp.name,
        email:      emp.email,
        position:   emp.position,
        department: emp.department,
        salary:     emp.salary,
        status:     emp.status,
        joinDate:   new Date(emp.joinDate),
        userId:     user.id,
      },
    });

    // Supprime les anciens bulletins puis recrée (évite les doublons)
    await prisma.payslip.deleteMany({
      where: { employeeId: employee.id },
    });

    // Crée 4 mois de bulletins (jan → avril 2026)
    for (let month = 1; month <= 4; month++) {
      const gross = Math.round(emp.salary / 12);
      const taxes = Math.round(gross * 0.22);
      const net   = gross - taxes;
      await prisma.payslip.create({
        data: {
          month,
          year:        2026,
          grossSalary: gross,
          netSalary:   net,
          taxes,
          bonus:       0,
          status:      'generated',
          employeeId:  employee.id,
        },
      });
    }

    console.log(`✅ ${emp.name} (${emp.department}) — ${emp.status}`);
  }

  // ── Résumé final ─────────────────────────────
  const totalEmployees = await prisma.employee.count();
  const totalPayslips  = await prisma.payslip.count();
  const totalUsers     = await prisma.user.count();

  console.log('\n─────────────────────────────────');
  console.log(`🎉 Seed terminé avec succès !`);
  console.log(`   👤 ${totalUsers} utilisateurs`);
  console.log(`   👥 ${totalEmployees} employés`);
  console.log(`   📄 ${totalPayslips} bulletins de paie`);
  console.log('─────────────────────────────────');
  console.log('🔑 Connexion admin : admin / admin123');
}

main()
  .catch((e) => {
    console.error('❌ Erreur seed :', e.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });