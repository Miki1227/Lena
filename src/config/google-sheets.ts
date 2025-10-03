// src/config/google-sheets.ts

// Пытаемся безопасно распарсить учетные данные из .env
let serviceAccount;
try {
  if (import.meta.env.VITE_GOOGLE_CREDENTIALS_JSON) {
    serviceAccount = JSON.parse(import.meta.env.VITE_GOOGLE_CREDENTIALS_JSON);
  } else {
    throw new Error("Переменная окружения VITE_GOOGLE_CREDENTIALS_JSON не найдена.");
  }
} catch (e) {
  console.error("Ошибка при парсинге VITE_GOOGLE_CREDENTIALS_JSON:", e);
  // Заглушка, чтобы приложение не падало
  serviceAccount = { client_email: '', private_key: '' };
}

export const GOOGLE_SERVICE_ACCOUNT = serviceAccount;
export const SHEET_ID = '1g_Gz1kEtF6L17eYy0pA5b9sYyTzW8d9c0XlJkHqGf7Y';
export const SHEETS = {
  STUDENTS: 'students',
  COURSES: 'courses',
  TEACHERS: 'teachers',
  PERFORMANCE: 'performance',
  ATTENDANCE: 'attendance',
  CONNECTIONS: 'connections',
  NOTIFICATIONS: 'notifications',
  DEPARTMENTS: 'departments',
};
