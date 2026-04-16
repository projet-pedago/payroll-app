import { useEffect, useState } from 'react';
import type { AxiosResponse } from 'axios';
import api from '../services/api';
import type { Employee } from '../types';

interface FullEmployee extends Employee {
  email?: string;
  department?: string;
  status?: 'Active' | 'On Leave' | 'Terminated';
  joinDate?: string;
}

const MOCK: FullEmployee[] = [
  { id: 1, name: 'Sarah Jenkins',  email: 'sarah.j@company.com',   department: 'Engineering', position: 'Senior Developer',  salary: '$125 000', status: 'Active',     joinDate: 'Mar 15, 2022' },
  { id: 2, name: 'Michael Chen',   email: 'm.chen@company.com',    department: 'Sales',       position: 'Account Executive',  salary: '$85 000',  status: 'Active',     joinDate: 'Jan 10, 2023' },
  { id: 3, name: 'Emily Rodriguez',email: 'emily.r@company.com',   department: 'Marketing',   position: 'Marketing Manager',  salary: '$95 000',  status: 'On Leave',   joinDate: 'Nov 5, 2021'  },
  { id: 4, name: 'David Kim',      email: 'david.k@company.com',   department: 'Engineering', position: 'Frontend Engineer',  salary: '$105 000', status: 'Active',     joinDate: 'Feb 20, 2024' },
  { id: 5, name: 'Jessica Taylor', email: 'j.taylor@company.com',  department: 'Support',     position: 'Customer Success',   salary: '$65 000',  status: 'Active',     joinDate: 'Aug 12, 2023' },
  { id: 6, name: 'Robert Wilson',  email: 'r.wilson@company.com',  department: 'Sales',       position: 'Sales Director',     salary: '$145 000', status: 'Terminated', joinDate: 'May 1, 2020'  },
];

const STATUS_STYLE: Record<string, React.CSSProperties> = {
  Active:     { background: '#dcfce7', color: '#16a34a', border: '1px solid #bbf7d0' },
  'On Leave': { background: '#fef9c3', color: '#ca8a04', border: '1px solid #fef08a' },
  Terminated: { background: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca' },
};

const DEPT_COLORS: Record<string, string> = {
  Engineering: '#3b4fd8', Sales: '#48c78e', Marketing: '#f59e0b', Support: '#8b5cf6',
};

const Avatar = ({ name, i }: { name: string; i: number }) => {
  const colors = ['#3b4fd8','#48c78e','#f59e0b','#8b5cf6','#ef4444','#06b6d4'];
  return (
    <div style={{
      width: 34, height: 34, borderRadius: '50%', background: colors[i % colors.length],
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', fontWeight: 700, fontSize: 13, flexShrink: 0,
    }}>{name[0]}</div>
  );
};

export default function Employees() {
  const [employees, setEmployees] = useState<FullEmployee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All Departments');
  const [statusFilter, setStatusFilter] = useState('All Status');

  useEffect(() => {
    api.get<Employee[]>('/employees')
      .then((res: AxiosResponse<Employee[]>) => { setEmployees(res.data as FullEmployee[]); setLoading(false); })
      .catch(() => { setEmployees(MOCK); setLoading(false); });
  }, []);

  const filtered = employees.filter(e => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase()) ||
      (e.department ?? '').toLowerCase().includes(search.toLowerCase());
    const matchDept   = deptFilter === 'All Departments' || e.department === deptFilter;
    const matchStatus = statusFilter === 'All Status' || e.status === statusFilter;
    return matchSearch && matchDept && matchStatus;
  });

  const TH = ({ children, right = false }: { children: React.ReactNode; right?: boolean }) => (
    <th style={{
      padding: '12px 16px', textAlign: right ? 'right' : 'left',
      fontSize: 11, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '.6px',
      background: '#f9fafb', borderBottom: '1px solid #e8ecf0', whiteSpace: 'nowrap',
    }}>{children}</th>
  );

  return (
    <div style={{ padding: '28px 28px' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>Employee Management</h1>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>Manage employee information and payroll data</p>
        </div>
        <button style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '10px 20px', borderRadius: 8, border: 'none',
          background: 'linear-gradient(135deg,#48c78e,#3aba7c)',
          color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(72,199,142,.4)',
        }}>+ Add Employee</button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 340 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: 14 }}>🔍</span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search employees..."
            style={{
              width: '100%', padding: '9px 14px 9px 36px', borderRadius: 8,
              border: '1px solid #e2e8f0', fontSize: 13, outline: 'none', background: '#fff',
            }}
          />
        </div>
        {['All Departments', 'Engineering', 'Sales', 'Marketing', 'Support'].map(d => (
          <button key={d} onClick={() => setDeptFilter(d)} style={{
            padding: '8px 14px', borderRadius: 8, fontSize: 12, fontWeight: 500, cursor: 'pointer',
            background: deptFilter === d ? '#1a237e' : '#fff',
            color: deptFilter === d ? '#fff' : '#6b7280',
            border: deptFilter === d ? 'none' : '1px solid #e2e8f0',
          }}>{d}</button>
        ))}
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          style={{
            padding: '9px 14px', borderRadius: 8, border: '1px solid #e2e8f0',
            fontSize: 13, background: '#fff', color: '#374151', cursor: 'pointer', outline: 'none',
          }}
        >
          {['All Status', 'Active', 'On Leave', 'Terminated'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e8ecf0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <TH>Name</TH>
              <TH>Department</TH>
              <TH>Position</TH>
              <TH>Status</TH>
              <TH>Join Date</TH>
              <TH right>Salary</TH>
              <TH right>Actions</TH>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: '#9ca3af', fontSize: 14 }}>Chargement…</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: '#9ca3af', fontSize: 14 }}>Aucun résultat.</td></tr>
            ) : filtered.map((emp, i) => (
              <tr key={emp.id}
                style={{ borderBottom: '1px solid #f3f4f6', transition: 'background .1s' }}
                onMouseEnter={e => (e.currentTarget.style.background = '#fafbfc')}
                onMouseLeave={e => (e.currentTarget.style.background = '')}
              >
                {/* Name */}
                <td style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar name={emp.name} i={i} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13, color: '#111827' }}>{emp.name}</div>
                      <div style={{ fontSize: 11, color: '#9ca3af' }}>{emp.email ?? ''}</div>
                    </div>
                  </div>
                </td>
                {/* Dept */}
                <td style={{ padding: '14px 16px' }}>
                  <span style={{
                    fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 20,
                    background: (DEPT_COLORS[emp.department ?? ''] ?? '#6b7280') + '18',
                    color: DEPT_COLORS[emp.department ?? ''] ?? '#6b7280',
                  }}>{emp.department ?? '—'}</span>
                </td>
                {/* Position */}
                <td style={{ padding: '14px 16px', fontSize: 13, color: '#374151' }}>{emp.position}</td>
                {/* Status */}
                <td style={{ padding: '14px 16px' }}>
                  <span style={{
                    fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 20,
                    ...(STATUS_STYLE[emp.status ?? 'Active']),
                  }}>{emp.status ?? 'Active'}</span>
                </td>
                {/* Join */}
                <td style={{ padding: '14px 16px', fontSize: 13, color: '#6b7280' }}>{emp.joinDate ?? '—'}</td>
                {/* Salary */}
                <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 700, fontSize: 13, color: '#111827', fontVariantNumeric: 'tabular-nums' }}>{emp.salary}</td>
                {/* Actions */}
                <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                    {['📄','✏️','🗑️'].map((icon, j) => (
                      <button key={j} style={{
                        width: 30, height: 30, borderRadius: 6, border: '1px solid #e8ecf0',
                        background: '#f9fafb', cursor: 'pointer', fontSize: 13,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>{icon}</button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}