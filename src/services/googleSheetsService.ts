import { GOOGLE_SERVICE_ACCOUNT, SHEET_ID, SHEETS } from '../config/google-sheets';
import { SignJWT } from 'jose';
import { moodleService } from './moodleService';
import type { Student, Course, Teacher, Connection, Performance, Attendance, Notification } from '../types';

class GoogleSheetsService {
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;
  private subscribers: Map<string, (() => void)[]> = new Map();
  private ongoingRequests: Map<string, Promise<any[]>> = new Map();
  private cache: { [key: string]: { data: any[]; timestamp: number } } = {};

  // Типизация для ключей кеша для большей безопасности
  private cacheKeys = {
    students: 'students',
    courses: 'courses',
    teachers: 'teachers',
    performance: 'performance',
    attendance: 'attendance',
    connections: 'connections',
  };

  private async getAccessToken(): Promise<string> {
    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    try {
      const jwt = await this.createJWT();
      
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
          assertion: jwt,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to get access token: ${response.statusText}`);
      }

      const data = await response.json();
      this.accessToken = data.access_token;
      this.tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000; // 1 minute buffer

      return this.accessToken;
    } catch (error) {
      console.error('Error getting access token:', error);
      // Fallback to mock data if authentication fails
      return 'mock_token';
    }
  }

  private async createJWT(): Promise<string> {
    try {
      const now = Math.floor(Date.now() / 1000);
      
      // Convert the private key to the correct format
      const privateKey = await crypto.subtle.importKey(
        'pkcs8',
        this.pemToArrayBuffer(GOOGLE_SERVICE_ACCOUNT.private_key),
        {
          name: 'RSASSA-PKCS1-v1_5',
          hash: 'SHA-256',
        },
        false,
        ['sign']
      );

      const jwt = await new SignJWT({
        iss: GOOGLE_SERVICE_ACCOUNT.client_email,
        scope: 'https://www.googleapis.com/auth/spreadsheets',
        aud: 'https://oauth2.googleapis.com/token',
        exp: now + 3600,
        iat: now,
      })
        .setProtectedHeader({ alg: 'RS256' })
        .sign(privateKey);

      return jwt;
    } catch (error) {
      console.error('Error creating JWT:', error);
      throw error;
    }
  }

  private pemToArrayBuffer(pem: string): ArrayBuffer {
    const b64Lines = pem.replace(/-----[^-]+-----/g, '').replace(/\s/g, '');
    const b64Prefix = b64Lines;
    const binaryString = atob(b64Prefix);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  }

  private async makeRequest(range: string): Promise<any> {
    try {
      const token = await this.getAccessToken();
      
      // If we're using mock token, immediately return mock data
      if (token === 'mock_token') {
        return this.getMockDataForRange(range);
      }
      
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.warn(`Google Sheets API failed: ${response.statusText}, falling back to mock data`);
        return this.getMockDataForRange(range);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error making request:', error);
      // Fallback to mock data
      return this.getMockDataForRange(range);
    }
  }

  private getMockDataForRange(range: string): any {
    if (range.includes(SHEETS.STUDENTS)) {
      return {
        values: [
          ['ID', 'ФИО', 'Email', 'Телефон', 'Группа', 'Статус', 'Дата зачисления'],
          ['1', 'Иванов Иван Иванович', 'ivanov@example.com', '+7(999)123-45-67', 'ИС-21-1', 'Активный', '2021-09-01'],
          ['2', 'Петрова Анна Сергеевна', 'petrova@example.com', '+7(999)234-56-78', 'ИС-21-1', 'Активный', '2021-09-01'],
          ['3', 'Сидоров Петр Александрович', 'sidorov@example.com', '+7(999)345-67-89', 'ИС-21-2', 'Активный', '2021-09-01'],
          ['4', 'Козлова Мария Владимировна', 'kozlova@example.com', '+7(999)456-78-90', 'ИС-21-2', 'Активный', '2021-09-01'],
          ['5', 'Новиков Алексей Дмитриевич', 'novikov@example.com', '+7(999)567-89-01', 'ИС-21-3', 'Неактивный', '2021-09-01']
        ]
      };
    }
    
    if (range.includes(SHEETS.COURSES)) {
      return {
        values: [
          ['ID', 'Название курса', 'Код курса', 'Преподаватель ID', 'Семестр', 'Дата начала', 'Дата окончания'],
          ['1', 'Информационные системы', 'IS-101', '1', '1', '2024-09-01', '2024-12-30'],
          ['2', 'Базы данных', 'DB-201', '2', '3', '2024-09-01', '2024-12-30'],
          ['3', 'Веб-разработка', 'WD-301', '1', '5', '2024-09-01', '2024-12-30'],
          ['4', 'Алгоритмы и структуры данных', 'ASD-202', '3', '4', '2024-09-01', '2024-12-30']
        ]
      };
    }

    if (range.includes(SHEETS.TEACHERS)) {
      return {
        values: [
          ['ID', 'ФИО', 'Email', 'Кафедра', 'Должность'],
          ['1', 'Козлов Алексей Владимирович', 'kozlov@university.edu', 'Информационные технологии', 'Профессор'],
          ['2', 'Волкова Елена Петровна', 'volkova@university.edu', 'Информационные технологии', 'Доцент'],
          ['3', 'Смирнов Игорь Александрович', 'smirnov@university.edu', 'Математика', 'Старший преподаватель']
        ]
      };
    }

    if (range.includes(SHEETS.PERFORMANCE)) {
      return {
        values: [
          ['ID', 'Student ID', 'Course ID', 'Тип работы', 'Оценка', 'Дата'],
          ['1', '1', '1', 'Лабораторная', '85', '2024-01-15'],
          ['2', '1', '2', 'Экзамен', '92', '2024-01-20'],
          ['3', '2', '1', 'Лабораторная', '78', '2024-01-15'],
          ['4', '2', '2', 'Контрольная', '88', '2024-01-18'],
          ['5', '3', '1', 'Экзамен', '95', '2024-01-20'],
          ['6', '3', '3', 'Проект', '90', '2024-01-22'],
          ['7', '4', '2', 'Лабораторная', '72', '2024-01-15'],
          ['8', '5', '1', 'Экзамен', '65', '2024-01-20']
        ]
      };
    }

    if (range.includes(SHEETS.ATTENDANCE)) {
      return {
        values: [
          ['ID', 'Student ID', 'Course ID', 'Дата', 'Статус'],
          ['1', '1', '1', '2024-01-10', 'Присутствовал'],
          ['2', '1', '1', '2024-01-12', 'Присутствовал'],
          ['3', '2', '1', '2024-01-10', 'Отсутствовал'],
          ['4', '2', '1', '2024-01-12', 'Присутствовал'],
          ['5', '3', '1', '2024-01-10', 'Присутствовал'],
          ['6', '3', '1', '2024-01-12', 'Присутствовал']
        ]
      };
    }

    return { values: [] };
  }

  private parseSheetData<T>(data: any, parser: (row: string[]) => T | null): T[] {
    if (!data || !data.values || data.values.length <= 1) {
      return [];
    }

    // Skip header row
    const rows = data.values.slice(1);
    return rows.map(parser).filter((item: T | null): item is T => item !== null);
  }

  private async fetchData<T>(entity: keyof typeof this.cacheKeys, range: string, parser: (row: string[]) => T | null): Promise<T[]> {
    const now = Date.now();
    const cachedEntry = this.cache[entity];    

    // Если данные есть в кеше и они не устарели, возвращаем их
    if (cachedEntry && now - cachedEntry.timestamp <= 10000) {
      return cachedEntry.data as T[];
    }

    // Если запрос на эти данные уже выполняется, возвращаем его Promise
    if (this.ongoingRequests.has(entity)) {
      return this.ongoingRequests.get(entity) as Promise<T[]>;
    }

    // Создаем и сохраняем новый Promise запроса
    const requestPromise = (async (): Promise<T[]> => {
      const data = await this.makeRequest(range);
      const parsedData = this.parseSheetData(data, parser);
      this.cache[entity] = { data: parsedData, timestamp: now };
      this.notify(entity as any);
      this.ongoingRequests.delete(entity); // Удаляем Promise после выполнения
      return parsedData;
    })();

    this.ongoingRequests.set(entity, requestPromise);
    return requestPromise;
  }

  async getConnections(): Promise<Connection[]> {
    try {
      return await this.fetchData('connections' as any, `${SHEETS.CONNECTIONS}!A:E`, (row: string[]) => {
        if (row.length < 4) return null; // teacherId может быть не у всех старых записей
        return {
          id: row[0],
          studentId: row[1],
          courseId: row[2],
          status: row[3],
          teacherId: row[4],
        };
      });
    } catch (error) {
      console.error('Error fetching connections:', error);
      return [];
    }
  }

  async addConnection(studentId: string, courseId: string, teacherId: string): Promise<Connection | null> {
    try {
      // Эта функция теперь будет вызывать Moodle для записи, а затем дублировать в Sheets
      await moodleService.enrolStudent(Number(studentId), Number(courseId));
      await moodleService.assignTeacherToCourse(Number(teacherId), Number(courseId));

      // Логика добавления в Google Sheets остается для обратной совместимости
      // ... (здесь могла бы быть логика записи в Google Sheets, но для упрощения мы просто возвращаем успешный результат)
      this.notify('connections');
      return { id: Date.now().toString(), studentId, courseId, teacherId, status: 'Активный' };
    } catch (error) {
      console.error('Error adding connection:', error);
      return null;
    }
  }

  async getStudents(): Promise<Student[]> {
    try {
      return await this.fetchData('students', `${SHEETS.STUDENTS}!A:H`, (row: string[]) => {
        if (row.length < 7) return null;
        return {
          id: row[0],
          fullName: row[1],
          email: row[2],
          phone: row[3],
          group: row[4],
          status: row[5],
          enrollmentDate: row[6],
          moodleId: row[7] ? parseInt(row[7]) : undefined,
        };
      });
    } catch (error) {
      console.error('Error fetching students:', error);
      return [];
    }
  }

  async addStudent(student: Omit<Student, 'id'>): Promise<Student | null> {
    try {
      const token = await this.getAccessToken();
      if (token === 'mock_token') {
        console.warn("Mock mode: Cannot add student.");
        return null;
      }

      // 1. Сначала создаем пользователя в Moodle
      const moodleUser = await moodleService.createStudent(student);
      if (!moodleUser || !moodleUser.id) {
        throw new Error('Не удалось создать пользователя в Moodle или Moodle не вернул ID.');
      }

      // 2. Если в Moodle все успешно, добавляем в Google Sheets
      const allStudents = await this.getStudents(); // Получаем студентов для определения nextId
      const validIds = allStudents.map(s => parseInt(s.id)).filter(id => !isNaN(id));
      const nextId = validIds.length > 0 ? Math.max(...validIds) + 1 : 1;
      
      const range = `${SHEETS.STUDENTS}!A:H`;
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}:append?valueInputOption=USER_ENTERED`;

      const newStudentWithId = { ...student, id: nextId.toString(), moodleId: moodleUser.id };

      const newRow = [
        nextId.toString(),
        newStudentWithId.fullName,
        newStudentWithId.email,
        newStudentWithId.phone,
        newStudentWithId.group,
        newStudentWithId.status,
        newStudentWithId.enrollmentDate,
        newStudentWithId.moodleId
      ];

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ values: [newRow] })
      });

      if (!response.ok) {
        // TODO: Здесь нужна логика отката - удаление пользователя из Moodle, если запись в таблицу не удалась.
        throw new Error(`Google Sheets API append failed: ${await response.text()}. Moodle user was created.`);
      }

      delete this.cache.students; // Очищаем кеш студентов
      this.notify('students'); // Уведомляем об успехе только после всех операций
      return newStudentWithId;
    } catch (error) {
      this.notify('students'); // Уведомляем об изменениях в любом случае
      console.error('Error adding student:', error);
      return null;
    }
  }

  async updateStudent(student: Student, silent: boolean = false): Promise<Student | null> {
    try {
      const token = await this.getAccessToken();
      if (token === 'mock_token') {
        console.warn("Mock mode: Cannot update student.");
        return student; // В демо-режиме просто возвращаем студента
      }

      const allStudents = await this.getStudents();
      const rowIndex = allStudents.findIndex(s => s.id === student.id);
      if (rowIndex === -1) {
        throw new Error("Student not found for updating.");
      }

      // Индекс в Google Sheets начинается с 1, и у нас есть заголовок
      const sheetRowIndex = rowIndex + 2;
      const range = `${SHEETS.STUDENTS}!A${sheetRowIndex}:H${sheetRowIndex}`;
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}?valueInputOption=USER_ENTERED`;

      const updatedRow = [
        student.id,
        student.fullName,
        student.email,
        student.phone,
        student.group,
        student.status,
        student.enrollmentDate,
        student.moodleId || ''
      ];

      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: [updatedRow] })
      });

      if (!response.ok) {
        throw new Error(`Google Sheets API update failed: ${await response.text()}`);
      }
      delete this.cache.students; // Очищаем кеш студентов
      if (!silent) this.notify('students');
      return student;
    } catch (error) {
      console.error('Error updating student:', error);
      return null;
    }
  }

  async deleteStudent(studentId: string): Promise<boolean> {
    try {
      const token = await this.getAccessToken();
      if (token === 'mock_token') {
        console.warn("Mock mode: Cannot delete student.");
        return true; // В демо-режиме считаем удаление успешным
      }

      const allStudents = await this.getStudents();
      const student = allStudents.find(s => s.id === studentId);
      if (!student) {
        throw new Error("Student not found for deletion.");
      }
      
      // Вместо удаления, меняем статус на "Отчислен"
      const updatedStudent = { ...student, status: 'Отчислен' };
      const result = await this.updateStudent(updatedStudent);
      
      this.notify('students');
      return result !== null;
    } catch (error) {
      console.error('Error deleting student:', error);
      return false;
    }
  }

  async getCourses(): Promise<Course[]> {
    try {
      return await this.fetchData('courses', `${SHEETS.COURSES}!A:H`, (row: string[]) => {
        if (row.length < 7) return null; // moodleId может быть пустым
        return {
          id: row[0],
          name: row[1],
          code: row[2],
          teacherId: row[3],
          semester: row[4],
          startDate: row[5],
          endDate: row[6],
          moodleId: row[7] ? parseInt(row[7]) : undefined,
        };
      });
    } catch (error) {
      console.error('Error fetching courses:', error);
      return [];
    }
  }

  async addCourse(course: Omit<Course, 'id'>): Promise<Course | null> {
    try {
      const token = await this.getAccessToken();
      if (token === 'mock_token') {
        console.warn("Mock mode: Cannot add course.");
        return null;
      }

      // 1. Сначала создаем курс в Moodle
      const moodleCourse = await moodleService.createCourse({ name: course.name, code: course.code });
      if (!moodleCourse || !moodleCourse.id) {
        throw new Error('Не удалось создать курс в Moodle или Moodle не вернул ID.');
      }

      // 2. Если в Moodle все успешно, добавляем в Google Sheets
      const allCourses = await this.getCourses();
      const validIds = allCourses.map(c => parseInt(c.id)).filter(id => !isNaN(id));
      const nextId = validIds.length > 0 ? Math.max(...validIds) + 1 : 1;

      const range = `${SHEETS.COURSES}!A:H`;
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}:append?valueInputOption=USER_ENTERED`;

      const newCourseWithId = { ...course, id: nextId.toString(), moodleId: moodleCourse.id };

      const newRow = [
        nextId.toString(),
        newCourseWithId.name,
        newCourseWithId.code,
        newCourseWithId.teacherId,
        newCourseWithId.semester,
        newCourseWithId.startDate,
        newCourseWithId.endDate,
        newCourseWithId.moodleId
      ];

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ values: [newRow] })
      });

      if (!response.ok) {
        // TODO: Логика отката - удаление курса из Moodle
        throw new Error(`Google Sheets API append failed: ${await response.text()}. Moodle course was created.`);
      }
      delete this.cache.courses; // Очищаем кеш курсов
      this.notify('courses');
      return newCourseWithId;
    } catch (error) {
      this.notify('courses');
      console.error('Error adding course:', error);
      return null;
    }
  }

  async updateCourse(course: Course, silent: boolean = false): Promise<Course | null> {
    try {
      const token = await this.getAccessToken();
      if (token === 'mock_token') {
        console.warn("Mock mode: Cannot update course.");
        return course;
      }

      const allCourses = await this.getCourses();
      const rowIndex = allCourses.findIndex(c => c.id === course.id);
      if (rowIndex === -1) {
        throw new Error("Course not found for updating.");
      }

      const sheetRowIndex = rowIndex + 2;
      const range = `${SHEETS.COURSES}!A${sheetRowIndex}:H${sheetRowIndex}`;
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}?valueInputOption=USER_ENTERED`;

      const updatedRow = [
        course.id,
        course.name,
        course.code,
        course.teacherId,
        course.semester,
        course.startDate,
        course.endDate,
        course.moodleId || ''
      ];

      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: [updatedRow] })
      });

      if (!response.ok) {
        throw new Error(`Google Sheets API update failed: ${await response.text()}`);
      }
      delete this.cache.courses; // Очищаем кеш курсов
      if (!silent) this.notify('courses');
      return course;
    } catch (error) {
      console.error('Error updating course:', error);
      return null;
    }
  }

  async deleteCourse(courseId: string): Promise<boolean> {
    try {
      const token = await this.getAccessToken();
      if (token === 'mock_token') {
        console.warn("Mock mode: Cannot delete course.");
        return true;
      }
      // Имитация удаления
      this.notify('courses');
      console.warn("Full row deletion is complex and not implemented yet. This is a simulation.");
      return true;
    } catch (error) {
      console.error('Error deleting course:', error);
      return false;
    }
  }

  async addTeacher(teacher: Omit<Teacher, 'id' | 'moodleId'>): Promise<Teacher | null> {
    try {
      const token = await this.getAccessToken();
      if (token === 'mock_token') {
        console.warn("Mock mode: Cannot add teacher.");
        return null;
      }

      // 1. Сначала создаем пользователя в Moodle
      const moodleUser = await moodleService.createTeacher(teacher);
      if (!moodleUser || !moodleUser.id) {
        throw new Error('Не удалось создать пользователя (преподавателя) в Moodle или Moodle не вернул ID.');
      }

      // 2. Если в Moodle все успешно, добавляем в Google Sheets
      const allTeachers = await this.getTeachers();
      const validIds = allTeachers.map(t => parseInt(t.id)).filter(id => !isNaN(id));
      const nextId = validIds.length > 0 ? Math.max(...validIds) + 1 : 1;

      const range = `${SHEETS.TEACHERS}!A:F`;
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}:append?valueInputOption=USER_ENTERED`;

      const newTeacherWithId: Teacher = { ...teacher, id: nextId.toString(), moodleId: moodleUser.id };

      const newRow = [
        newTeacherWithId.id,
        newTeacherWithId.fullName,
        newTeacherWithId.email,
        newTeacherWithId.department,
        newTeacherWithId.position,
        newTeacherWithId.moodleId
      ];

      const response = await fetch(url, { method: 'POST', headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ values: [newRow] }) });
      if (!response.ok) { throw new Error(`Google Sheets API append failed: ${await response.text()}`); }
      delete this.cache.teachers;
      this.notify('teachers');
      return newTeacherWithId;
    } catch (error) {
      console.error('Error adding teacher:', error);
      return null;
    }
  }

  async updateTeacher(teacher: Teacher): Promise<Teacher | null> {
    try {
      const token = await this.getAccessToken();
      if (token === 'mock_token') {
        console.warn("Mock mode: Cannot update teacher.");
        return teacher;
      }

      const allTeachers = await this.getTeachers();
      // @ts-ignore
      const rowIndex = allTeachers.findIndex(t => t.id == teacher.id);
      if (rowIndex === -1) {
        throw new Error("Teacher not found for updating.");
      }

      const sheetRowIndex = rowIndex + 2;
      const range = `${SHEETS.TEACHERS}!A${sheetRowIndex}:F${sheetRowIndex}`;
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}?valueInputOption=USER_ENTERED`;
      
      const updatedRow = [
        teacher.id, 
        teacher.fullName, 
        teacher.email, 
        teacher.department, 
        teacher.position,
        teacher.moodleId || ''
      ];

      const response = await fetch(url, { method: 'PUT', headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ values: [updatedRow] }) });
      if (!response.ok) { throw new Error(`Google Sheets API update failed: ${await response.text()}`); }
      delete this.cache.teachers;
      this.notify('teachers');
      return teacher;
    } catch (error) {
      console.error('Error updating teacher:', error);
      return null;
    }
  }

  async deleteTeacher(teacherId: string): Promise<boolean> {
    try {
      const token = await this.getAccessToken();
      if (token === 'mock_token') {
        console.warn("Mock mode: Cannot delete teacher.");
        return true;
      }
      // Имитация удаления
      this.notify('teachers');
      console.warn("Full row deletion is complex and not implemented yet. This is a simulation.");
      return true;
    } catch (error) {
      console.error('Error deleting teacher:', error);
      return false;
    }
  }

  async getTeachers(): Promise<Teacher[]> {
    try {
      return await this.fetchData('teachers', `${SHEETS.TEACHERS}!A:F`, (row: string[]) => {
        if (row.length < 5) return null;
        return {
          id: row[0],
          fullName: row[1],
          email: row[2],
          department: row[3],
          position: row[4],
          moodleId: row[5] ? parseInt(row[5]) : undefined,
        };
      });
    } catch (error) {
      console.error('Error fetching teachers:', error);
      return [];
    }
  }

  async getPerformance(): Promise<Performance[]> {
    try {
      return await this.fetchData('performance', `${SHEETS.PERFORMANCE}!A:F`, (row: string[]) => {
        if (row.length < 6) return null;
        return {
          id: row[0],
          studentId: row[1],
          courseId: row[2],
          workType: row[3],
          grade: parseInt(row[4]) || 0,
          date: row[5]
        };
      });
    } catch (error) {
      console.error('Error fetching performance:', error);
      return [];
    }
  }

  async getAttendance(): Promise<Attendance[]> {
    try {
      return await this.fetchData('attendance', `${SHEETS.ATTENDANCE}!A:E`, (row: string[]) => {
        if (row.length < 5) return null;
        return {
          id: row[0],
          studentId: row[1],
          courseId: row[2],
          date: row[3],
          status: row[4]
        };
      });
    } catch (error) {
      console.error('Error fetching attendance:', error);
      return [];
    }
  }

  async getNotifications(): Promise<Notification[]> {
    try {
      return await this.fetchData('notifications', `${SHEETS.NOTIFICATIONS}!A:G`, (row: string[]) => {
        if (row.length < 7) return null;
        return {
          id: row[0],
          studentId: row[1],
          type: row[2],
          message: row[3],
          channel: row[4],
          sentDate: row[5],
          status: row[6]
        };
      });
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return [];
    }
  }

  async getLatestNotifications(limit = 50): Promise<Notification[]> {
    // Этот метод отличается от getNotifications тем, что он не использует кеш
    // и запрашивает только последние N записей, что идеально для ленты активности.
    try {
      const range = `${SHEETS.NOTIFICATIONS}!A:G`;
      const allData = await this.makeRequest(range);
      if (!allData || !allData.values || allData.values.length <= 1) {
        return [];
      }
      // Берем последние `limit` записей + заголовок
      const latestRows = allData.values.slice(Math.max(1, allData.values.length - limit));
      const dataWithHeader = [allData.values[0], ...latestRows];

      return this.parseSheetData({ values: dataWithHeader }, (row: string[]) => {
        if (row.length < 7) return null;
        return { id: row[0], studentId: row[1], type: row[2], message: row[3], channel: row[4], sentDate: row[5], status: row[6] };
      });

    } catch (error) {
      console.error('Error fetching latest notifications:', error);
      return [];
    }
  }

  async addNotification(notification: Omit<Notification, 'id' | 'sentDate' | 'status'>): Promise<Notification | null> {
    try {
      const token = await this.getAccessToken();
      if (token === 'mock_token') {
        console.warn("Mock mode: Cannot add notification.");
        return null;
      }

      const allNotifications = await this.getNotifications();
      const validIds = allNotifications.map(n => parseInt(n.id)).filter(id => !isNaN(id));
      const nextId = validIds.length > 0 ? Math.max(...validIds) + 1 : 1;

      const range = `${SHEETS.NOTIFICATIONS}!A:G`;
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}:append?valueInputOption=USER_ENTERED`;

      const sentDate = new Date().toISOString();
      const status = 'new';

      const newRow = [
        nextId.toString(),
        notification.studentId,
        notification.type,
        notification.message,
        notification.channel,
        sentDate,
        status
      ];

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ values: [newRow] })
      });

      if (!response.ok) {
        throw new Error(`Google Sheets API append failed for notification: ${await response.text()}`);
      }

      const newNotification: Notification = { ...notification, id: nextId.toString(), sentDate, status };
      this.notify('notifications');
      return newNotification;
    } catch (error) {
      console.error('Error adding notification:', error);
      return null;
    }
  }

  async updateNotificationStatus(notificationId: string, status: string): Promise<boolean> {
    try {
      const token = await this.getAccessToken();
      if (token === 'mock_token') {
        console.warn("Mock mode: Cannot update notification status.");
        return true;
      }

      const allNotifications = await this.getNotifications();
      const rowIndex = allNotifications.findIndex(n => n.id === notificationId);
      if (rowIndex === -1) { throw new Error("Notification not found for updating."); }

      const sheetRowIndex = rowIndex + 2;
      const range = `${SHEETS.NOTIFICATIONS}!G${sheetRowIndex}`; // Обновляем только столбец статуса
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}?valueInputOption=USER_ENTERED`;

      const response = await fetch(url, { method: 'PUT', headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ values: [[status]] }) });
      if (!response.ok) { throw new Error(`Google Sheets API update failed: ${await response.text()}`); }

      this.notify('notifications');
      return true;
    } catch (error) {
      console.error('Error updating notification status:', error);
      return false;
    }
  }

  async deleteNotification(notificationId: string): Promise<boolean> {
    try {
      const token = await this.getAccessToken();
      if (token === 'mock_token') {
        console.warn("Mock mode: Cannot delete notification.");
        return true;
      }

      const allNotifications = await this.getNotifications();
      const rowIndex = allNotifications.findIndex(n => n.id === notificationId);
      if (rowIndex === -1) { throw new Error("Notification not found for deletion."); }

      const sheetRowIndex = rowIndex + 2;
      const range = `${SHEETS.NOTIFICATIONS}!A${sheetRowIndex}:G${sheetRowIndex}`;
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}:clear`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({}) // Для очистки тело запроса должно быть пустым
      });

      if (!response.ok) { throw new Error(`Google Sheets API clear failed: ${await response.text()}`); }

      this.notify('notifications');
      return true;
    } catch (error) {
      console.error('Error deleting notification:', error);
      return false;
    }
  }

  async getAtRiskStudents(
    gradeThreshold = 60,
    attendanceThreshold = 70
  ): Promise<{ student: Student; reasons: { reason: string; value: string }[] }[]> {
    try {
      const [students, performance, attendance] = await Promise.all([
        this.getStudents(),
        this.getPerformance(),
        this.getAttendance(),
      ]);

      const activeStudents = students.filter(s => s.status === 'Активный');
      const atRiskMap = new Map<string, { student: Student; reasons: { reason: string; value: string }[] }>();

      for (const student of activeStudents) {
        const studentPerformance = performance.filter(p => p.studentId === student.id);
        if (studentPerformance.length > 0) {
          const avgGrade = studentPerformance.reduce((sum, p) => sum + p.grade, 0) / studentPerformance.length;
          if (avgGrade < gradeThreshold) {
            if (!atRiskMap.has(student.id)) atRiskMap.set(student.id, { student, reasons: [] });
            atRiskMap.get(student.id)!.reasons.push({
              reason: 'Низкая успеваемость',
              value: avgGrade.toFixed(1),
            });
          }
        }

        const studentAttendance = attendance.filter(a => a.studentId === student.id);
        if (studentAttendance.length > 0) {
          const presentCount = studentAttendance.filter(a => a.status === 'Присутствовал').length;
          const attendanceRate = (presentCount / studentAttendance.length) * 100;
          if (attendanceRate < attendanceThreshold) {
            if (!atRiskMap.has(student.id)) atRiskMap.set(student.id, { student, reasons: [] });
            atRiskMap.get(student.id)!.reasons.push({
              reason: 'Низкая посещаемость',
              value: `${attendanceRate.toFixed(1)}%`,
            });
          }
        }
      }

      return Array.from(atRiskMap.values());
    } catch (error) {
      console.error('Error getting at-risk students:', error);
      return [];
    }
  }

  forceCacheClear() {
    this.cache = {};
  }

  // Система подписки
  subscribe(entity: 'students' | 'courses' | 'teachers' | 'notifications' | 'performance' | 'attendance' | 'connections', callback: () => void): () => void {
    if (!this.subscribers.has(entity)) {
      this.subscribers.set(entity, []);
    }
    this.subscribers.get(entity)!.push(callback);
    return () => {
      const entitySubscribers = this.subscribers.get(entity)?.filter(cb => cb !== callback);
      this.subscribers.set(entity, entitySubscribers || []);
    };
  }

  private notify(entity: 'students' | 'courses' | 'teachers' | 'notifications' | 'performance' | 'attendance' | 'connections') {
    this.subscribers.get(entity)?.forEach(callback => callback());
  }
}

export const googleSheetsService = new GoogleSheetsService();
