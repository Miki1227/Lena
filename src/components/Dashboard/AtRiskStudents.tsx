import React, { useEffect, useState } from 'react';
import { googleSheetsService } from '../../services/googleSheetsService';
import type { Student } from '../../types';
import { AlertTriangle, UserX } from 'lucide-react';
import toast from 'react-hot-toast';

interface AtRiskInfo {
  student: Student;
  reasons: { reason: string; value: string }[];
}

const AtRiskStudents: React.FC = () => {
  const [atRiskStudents, setAtRiskStudents] = useState<AtRiskInfo[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const data = await googleSheetsService.getAtRiskStudents();
      setAtRiskStudents(data);
    } catch (error) {
      toast.error('Не удалось загрузить список студентов в зоне риска.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Подписываемся на обновления студентов, успеваемости и посещаемости
    const unsubscribes = [
      googleSheetsService.subscribe('students', loadData),
      googleSheetsService.subscribe('performance', loadData),
      googleSheetsService.subscribe('attendance', loadData),
    ];

    return () => unsubscribes.forEach(unsub => unsub());
  }, []);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center space-x-2">
          <AlertTriangle className="h-5 w-5 text-red-500" />
          <span>Студенты в зоне риска</span>
        </h3>
        {atRiskStudents.length > 0 && (
          <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            {atRiskStudents.length}
          </span>
        )}
      </div>
      <div className="space-y-4 min-h-[200px] relative">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : atRiskStudents.length > 0 ? (
          atRiskStudents.map(({ student, reasons }) => (
            <div key={student.id} className="flex items-center space-x-4 p-3 bg-red-50/50 rounded-lg border border-red-100">
              <div className="h-10 w-10 bg-gradient-to-br from-red-400 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white font-semibold text-sm">{student.fullName.split(" ").map(s => s[0]).join("").slice(0,2)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">{student.fullName}</p>
                <div className="flex flex-wrap gap-x-2 gap-y-1 mt-1">
                  {reasons.map((r, i) =>
                    <span key={i} className="text-xs text-red-700 bg-red-100 px-2 py-0.5 rounded-full">{r.reason}: {r.value}</span>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-10 text-gray-500 flex flex-col items-center">
            <UserX className="h-12 w-12 text-gray-300 mb-2" />
            <p>Студентов в зоне риска нет</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AtRiskStudents;