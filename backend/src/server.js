const express  = require('express');
const cors     = require('cors');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const app    = express();
const prisma = new PrismaClient();
const SECRET = process.env.JWT_SECRET || 'payroll_dev_secret';

app.use(cors());
app.use(express.json());

// ── Middleware JWT ────────────────────────────
const auth = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: 'Token manquant' });
  try {
    req.user = jwt.verify(header.split(' ')[1], SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Token invalide' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin' && req.user?.role !== 'hr')
    return res.status(403).json({ message: 'Accès refusé' });
  next();
};

// ── AUTH ──────────────────────────────────────
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: 'Identifiants incorrects' });
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      SECRET, { expiresIn: '8h' }
    );
    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur', error: e.message });
  }
});

// ── EMPLOYEES ─────────────────────────────────
app.get('/api/employees', auth, async (req, res) => {
  try {
    const { department, status, search } = req.query;
    const where = {};
    if (department) where.department = department;
    if (status)     where.status     = status;
    if (search)     where.OR = [
      { name:     { contains: search, mode: 'insensitive' } },
      { position: { contains: search, mode: 'insensitive' } },
      { email:    { contains: search, mode: 'insensitive' } },
    ];
    const employees = await prisma.employee.findMany({
      where, orderBy: { createdAt: 'desc' },
      include: { payslips: { orderBy: { month: 'desc' }, take: 1 } },
    });
    res.json(employees);
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur', error: e.message });
  }
});

app.get('/api/employees/:id', auth, async (req, res) => {
  try {
    const emp = await prisma.employee.findUnique({
      where: { id: Number(req.params.id) }, include: { payslips: true },
    });
    if (!emp) return res.status(404).json({ message: 'Introuvable' });
    res.json(emp);
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur', error: e.message });
  }
});

app.post('/api/employees', auth, adminOnly, async (req, res) => {
  try {
    const { name, email, position, department, salary, status } = req.body;
    const emp = await prisma.employee.create({
      data: { name, email, position, department, salary: Number(salary), status: status || 'Active' },
    });
    res.status(201).json(emp);
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur', error: e.message });
  }
});

app.put('/api/employees/:id', auth, adminOnly, async (req, res) => {
  try {
    const { name, email, position, department, salary, status } = req.body;
    const emp = await prisma.employee.update({
      where: { id: Number(req.params.id) },
      data:  { name, email, position, department, salary: Number(salary), status },
    });
    res.json(emp);
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur', error: e.message });
  }
});

app.delete('/api/employees/:id', auth, adminOnly, async (req, res) => {
  try {
    await prisma.payslip.deleteMany({ where: { employeeId: Number(req.params.id) } });
    await prisma.employee.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: 'Supprimé' });
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur', error: e.message });
  }
});

// ── PAYSLIPS ──────────────────────────────────
app.get('/api/payslips', auth, adminOnly, async (req, res) => {
  try {
    const payslips = await prisma.payslip.findMany({
      include: { employee: { select: { name: true, department: true } } },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });
    res.json(payslips);
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur', error: e.message });
  }
});

app.get('/api/employees/:id/payslips', auth, async (req, res) => {
  try {
    const payslips = await prisma.payslip.findMany({
      where:   { employeeId: Number(req.params.id) },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });
    res.json(payslips);
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur', error: e.message });
  }
});

app.post('/api/payslips/generate', auth, adminOnly, async (req, res) => {
  try {
    const { employeeId, month, year, bonus = 0 } = req.body;
    const emp = await prisma.employee.findUnique({ where: { id: Number(employeeId) } });
    if (!emp) return res.status(404).json({ message: 'Employé introuvable' });
    const gross = Math.round(emp.salary / 12);
    const taxes = Math.round(gross * 0.22);
    const net   = gross - taxes + Number(bonus);
    const payslip = await prisma.payslip.create({
      data: { month: Number(month), year: Number(year), grossSalary: gross, netSalary: Math.round(net), taxes, bonus: Number(bonus), status: 'generated', employeeId: Number(employeeId) },
    });
    res.status(201).json(payslip);
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur', error: e.message });
  }
});

// ── STATS ─────────────────────────────────────
app.get('/api/stats', auth, async (req, res) => {
  try {
    const month = new Date().getMonth() + 1;
    const year  = new Date().getFullYear();
    const [totalEmployees, activeEmployees, payslipsThisMonth, deptBreakdown] = await Promise.all([
      prisma.employee.count(),
      prisma.employee.count({ where: { status: 'Active' } }),
      prisma.payslip.findMany({ where: { month, year } }),
      prisma.employee.groupBy({ by: ['department'], _count: { id: true } }),
    ]);
    res.json({
      totalEmployees,
      activeEmployees,
      monthlyPayroll:     payslipsThisMonth.reduce((s, p) => s + p.grossSalary, 0),
      processedThisMonth: payslipsThisMonth.length,
      pendingApprovals:   totalEmployees - payslipsThisMonth.length,
      deptBreakdown:      deptBreakdown.map(d => ({ department: d.department, count: d._count.id })),
    });
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur', error: e.message });
  }
});

// ── HEALTH CHECK ──────────────────────────────
app.get('/api/health', async (_, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', db: 'postgresql' });
  } catch {
    res.status(503).json({ status: 'error', db: 'unreachable' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Backend sur http://localhost:${PORT}`));