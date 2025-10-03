import OpenAI from 'openai';
import type { ChatMessage } from '../types';
import { moodleService } from './moodleService';
import { activityService } from './activityService';

// Загружаем ключи из переменных окружения
const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY;
const groqApiKey = import.meta.env.VITE_GROQ_API_KEY;
// Используем прокси, настроенный в vite.config.ts
const GEMINI_API_URL = `/api/gemini/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${geminiApiKey}`;

// Инициализируем клиент Groq
const groq = new OpenAI({
  baseURL: 'https://api.groq.com/openai/v1',
  apiKey: groqApiKey,
  maxRetries: 0, // Groq быстрый, повторные попытки не так важны
  dangerouslyAllowBrowser: true, // Необходимо для работы в браузере
});

class AIChatService {
  private messages: ChatMessage[] = [];

  private async callGemini(
    systemInstruction: string,
    messages: ChatMessage[],
  ): Promise<any> {
    const contents = messages.slice(1).map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    try {
      const response = await fetch(GEMINI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: contents,
          systemInstruction: { parts: [{ text: systemInstruction }] }
        })
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error('Gemini API Error:', response.status, errorBody);
        throw new Error(`Gemini API failed: ${response.statusText}`);
      }

      const data = await response.json();
      if (!data.candidates || data.candidates.length === 0) {
        if (data.promptFeedback && data.promptFeedback.blockReason) {
          throw new Error(`Запрос заблокирован по причине безопасности: ${data.promptFeedback.blockReason}`);
        } else {
          throw new Error('Gemini API не вернул кандидатов для ответа. Проверьте настройки безопасности в Google AI Studio.');
        }
      }
      return data;
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      throw error;
    }
  }

  private async getContextData() {
    try {
      const [students, courses, teachers] = await Promise.all([
        moodleService.getStudents(),
        moodleService.getCourses(),
        moodleService.getTeachers(),
        // TODO: В будущем добавить получение успеваемости, посещаемости и связей из Moodle
      ]);

      // Возвращаем только те данные, которые мы реально получаем
      return { students, courses, teachers, performance: [], attendance: [], connections: [] };
    } catch (error) {
      console.error('Error loading context data for AI:', error);
      return { students: [], courses: [], teachers: [], performance: [], attendance: [], connections: [] };
    }
  }

  private calculateStats(students: any[], courses: any[], teachers: any[], performance: any[], attendance: any[]) {
    const totalStudents = students.length;
    const activeStudents = students.filter(s => s.status === 'Активный').length;
    const averageGrade = performance.length > 0 ? performance.reduce((sum, p) => sum + p.grade, 0) / performance.length : 0;
    const attendanceRate = attendance.length > 0 ? (attendance.filter(a => a.status === 'Присутствовал').length / attendance.length) * 100 : 0;

    return {
      totalStudents, activeStudents, totalCourses: courses.length, totalTeachers: teachers.length,
      averageGrade: averageGrade.toFixed(1), attendanceRate: attendanceRate.toFixed(1)
    };
  }

  async sendMessage(
    content: string,
    mode: 'crm' | 'general',
  ): Promise<ChatMessage> {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content,
      sender: 'user',
      timestamp: new Date()
    };
    this.messages.push(userMessage);
  
    try {
      const contextData = await this.getContextData();
      const systemPrompt = this.buildSystemPrompt(mode, contextData);
      const chatHistory = this.messages.filter(m => m.id !== 'welcome');
  
      let aiResponse: string;
  
      if (!groqApiKey) {
        throw new Error('Ключ API для Groq не найден. Проверьте файл .env (VITE_GROQ_API_KEY).');
      }

      const tools: OpenAI.Chat.Completions.ChatCompletionTool[] = [
        {
          type: 'function',
          function: {
            name: 'add_student',
            description: 'Добавить нового студента в CRM систему.',
            parameters: {
              type: 'object',
              properties: {
                fullName: { type: 'string', description: 'Полное имя студента, например, "Иванов Иван Иванович"' },
                email: { type: 'string', description: 'Email студента' },
                group: { type: 'string', description: 'Номер группы, например, "ИС-21-1"' },
                phone: { type: 'string', description: 'Номер телефона' },
              },
              required: ['fullName', 'email', 'group'],
            },
          },
        },
        {
          type: 'function',
          function: {
            name: 'add_teacher',
            description: 'Добавить нового преподавателя в CRM систему.',
            parameters: {
              type: 'object',
              properties: {
                fullName: { type: 'string', description: 'Полное имя преподавателя, например, "Кокошина Анна Сергеевна"' },
                email: { type: 'string', description: 'Email преподавателя' },
                department: { type: 'string', description: 'Кафедра, например, "Информатика"' },
                position: { type: 'string', description: 'Должность, например, "профессор"' },
              },
              required: ['fullName', 'email', 'department', 'position'],
            },
          },
        },
        {
          type: 'function',
          function: {
            name: 'add_course',
            description: 'Добавить новый курс в CRM систему.',
            parameters: {
              type: 'object',
              properties: {
                name: { type: 'string', description: 'Название курса, например, "Веб-разработка"' },
                code: { type: 'string', description: 'Код курса, например, "WD-301"' },
                teacherId: { type: 'string', description: 'ID преподавателя, который ведет курс' },
                semester: { type: 'string', description: 'Номер семестра, в котором читается курс' },
                startDate: { type: 'string', description: 'Дата начала курса в формате YYYY-MM-DD' },
                endDate: { type: 'string', description: 'Дата окончания курса в формате YYYY-MM-DD' },
              },
              required: ['name', 'code', 'teacherId', 'semester', 'startDate', 'endDate'],
            },
          },
        },
        {
          type: 'function',
          function: {
            name: 'update_student',
            description: 'Обновить данные существующего студента в CRM системе по его ID.',
            parameters: {
              type: 'object',
              properties: {
                studentId: { type: 'string', description: 'ID студента, которого нужно обновить.' },
                fullName: { type: 'string', description: 'Новое полное имя студента (опционально).' },
                email: { type: 'string', description: 'Новый email студента (опционально).' },
                group: { type: 'string', description: 'Новая группа студента (опционально).' },
                phone: { type: 'string', description: 'Новый номер телефона студента (опционально).' },
                status: { type: 'string', description: 'Новый статус студента (например, "Активный", "Отчислен") (опционально).' },
              },
              required: ['studentId'],
            },
          },
        },
        {
          type: 'function',
          function: {
            name: 'get_student_analytics',
            description: 'Получить подробную аналитику по успеваемости и посещаемости для конкретного студента по его имени.',
            parameters: {
              type: 'object',
              properties: {
                studentName: { 
                  type: 'string', 
                  description: 'Полное имя студента для поиска, например, "Иванов Иван Иванович"' 
                },
              },
              required: ['studentName'],
            },
          },
        },
        // Здесь можно добавить другие инструменты, например, update_student_status
      ];

      const currentMessages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
        { role: "system", content: systemPrompt },
        ...chatHistory.map(m => ({ role: (m.sender === 'user' ? 'user' : 'assistant') as 'user' | 'assistant', content: m.content }))
      ];

      const response = await groq.chat.completions.create({
          model: "openai/gpt-oss-20b",
          messages: currentMessages,
          tools: tools,
          tool_choice: "auto",
          temperature: 0.8,
      });

      const responseMessage = response.choices[0].message;
      const toolCalls = responseMessage.tool_calls;

      if (toolCalls) {
        currentMessages.push(responseMessage); // Добавляем ответ ассистента с вызовами инструментов

        for (const toolCall of toolCalls) {
          const functionName = toolCall.function.name;
          if (functionName === 'add_student') {
            const functionArgs = JSON.parse(toolCall.function.arguments);
            // Прямой вызов moodleService
            const newStudent = await moodleService.createStudent({ 
              fullName: functionArgs.fullName, 
              email: functionArgs.email,
              group: functionArgs.group,
              phone: functionArgs.phone || '',
            });
            
            let functionResponse;
            if (newStudent) {
              activityService.addActivity(
                'student', 'add', 
                `Новый студент ${functionArgs.fullName} был добавлен в группу ${functionArgs.group}.`
              );
              functionResponse = `Студент ${functionArgs.fullName} успешно добавлен с ID ${newStudent.id}.`;
              this.refreshContext(); // Обновляем контекст
            } else {
              functionResponse = 'Не удалось добавить студента.';
            }

            currentMessages.push({ tool_call_id: toolCall.id, role: "tool", content: functionResponse });
          } else if (functionName === 'update_student') {
            const functionArgs = JSON.parse(toolCall.function.arguments);
            const studentToUpdate = contextData.students.find((s: any) => s.id === functionArgs.studentId || s.moodleId.toString() === functionArgs.studentId);

            let functionResponse;
            if (studentToUpdate) {
              // Создаем объект с обновленными данными, сохраняя старые, если новые не предоставлены
              const updatedData = {
                ...studentToUpdate,
                fullName: functionArgs.fullName || studentToUpdate.fullName,
                email: functionArgs.email || studentToUpdate.email,
                group: functionArgs.group || studentToUpdate.group,
                phone: functionArgs.phone || studentToUpdate.phone,
                status: functionArgs.status || studentToUpdate.status,
              };

              const result = await moodleService.updateStudent(updatedData);
              if (result) {
                activityService.addActivity(
                  'student', 'edit',
                  `Данные студента ${result.fullName} были обновлены.`
                );
                functionResponse = `Данные студента ${result.fullName} успешно обновлены.`;
                this.refreshContext(); // Обновляем контекст
              } else {
                functionResponse = `Не удалось обновить данные студента ${studentToUpdate.fullName}.`;
              }
            } else {
              functionResponse = `Студент с ID ${functionArgs.studentId} не найден.`;
            }
            currentMessages.push({ tool_call_id: toolCall.id, role: "tool", content: functionResponse });
          } else if (functionName === 'add_teacher') {
            const functionArgs = JSON.parse(toolCall.function.arguments);
            // Прямой вызов moodleService
            const newTeacher = await moodleService.createTeacher({
              fullName: functionArgs.fullName,
              email: functionArgs.email,
              department: functionArgs.department,
              position: functionArgs.position,
            });

            let functionResponse;
            if (newTeacher) {
              activityService.addActivity(
                'teacher', 'add',
                `Новый преподаватель ${functionArgs.fullName} добавлен на кафедру ${functionArgs.department}.`
              );
              functionResponse = `Преподаватель ${functionArgs.fullName} успешно добавлен с ID ${newTeacher.id}.`;
              this.refreshContext(); // Обновляем контекст
            } else {
              functionResponse = 'Не удалось добавить преподавателя.';
            }

            currentMessages.push({ tool_call_id: toolCall.id, role: "tool", content: functionResponse });
          } else if (functionName === 'add_course') {
            const functionArgs = JSON.parse(toolCall.function.arguments);
            // Прямой вызов moodleService
            const newCourse = await moodleService.createCourse({
              name: functionArgs.name,
              code: functionArgs.code,
            });

            let functionResponse;
            if (newCourse) {
              activityService.addActivity(
                'course', 'add',
                `Новый курс "${functionArgs.name}" был добавлен в систему.`
              );
              functionResponse = `Курс "${newCourse.name}" успешно добавлен с ID ${newCourse.id}.`;
              this.refreshContext(); // Обновляем контекст
            } else {
              functionResponse = 'Не удалось добавить курс.';
            }

            currentMessages.push({ tool_call_id: toolCall.id, role: "tool", content: functionResponse });
          } else if (functionName === 'get_student_analytics') {
            const functionArgs = JSON.parse(toolCall.function.arguments);
            const studentName = functionArgs.studentName;
            const student = contextData.students.find((s: any) => s.fullName.toLowerCase() === studentName.toLowerCase());

            let functionResponse;
            if (student) {
              const studentPerformance = contextData.performance.filter((p: any) => p.studentId === student.id);
              const studentAttendance = contextData.attendance.filter((a: any) => a.studentId === student.id);
              
              const avgGrade = studentPerformance.length > 0 
                ? (studentPerformance.reduce((sum: number, p: any) => sum + p.grade, 0) / studentPerformance.length).toFixed(1)
                : 'N/A';

              const attendanceRate = studentAttendance.length > 0
                ? ((studentAttendance.filter((a: any) => a.status === 'Присутствовал').length / studentAttendance.length) * 100).toFixed(1)
                : 'N/A';

              const courses = contextData.connections
                .filter((c: any) => c.studentId === student.id)
                .map((c: any) => contextData.courses.find((course: any) => course.id === c.courseId)?.name)
                .filter(Boolean)
                .join(', ');

              functionResponse = `
Аналитика по студенту: ${student.fullName} (ID: ${student.id}, Группа: ${student.group})
- Средний балл: ${avgGrade}
- Посещаемость: ${attendanceRate}%
- Записан на курсы: ${courses || 'Нет данных'}
              `;
            } else {
              functionResponse = `Студент с именем "${studentName}" не найден в системе.`;
            }
            currentMessages.push({ tool_call_id: toolCall.id, role: "tool", content: functionResponse });
          }
        }

        const secondResponse = await groq.chat.completions.create({ model: "openai/gpt-oss-20b", messages: currentMessages });
        aiResponse = secondResponse.choices[0].message.content || "Действие выполнено. Что-нибудь еще?";
      } else {
        aiResponse = responseMessage.content || "Не могу обработать этот запрос.";
      }
  
      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: aiResponse,
        sender: 'bot',
        timestamp: new Date()
      };
      this.messages.push(botMessage);
      return botMessage;
    } catch (error) {
      console.error('Error in sendMessage with tools:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: `Извините, произошла ошибка при обращении к AI.

**Возможные причины:**
1.  Неправильный или неактивный API-ключ для Groq.
2.  Проблемы с сетевым подключением.
3.  Вы не перезапустили сервер разработки после добавления ключа в \`.env\`.

**Ошибка:**
\`\`\`
${error instanceof Error ? error.message : String(error)}
\`\`\``,
        sender: 'bot',
        timestamp: new Date()
      };
      this.messages.push(errorMessage);
      throw error; // Пробрасываем ошибку, чтобы ChatPage мог ее обработать
    }
  }

  private buildSystemPrompt(mode: 'crm' | 'general', contextData: any): string {
    if (mode === 'general') {
      return 'Ты — полезный и дружелюбный AI-ассистент. Отвечай на вопросы пользователя развернуто и информативно на русском языке. Не упоминай CRM-систему и ее функционал, если тебя об этом явно не спросят. Твоя задача - быть универсальным помощником.';
    }

    const { students, courses, teachers, performance, attendance } = contextData;
    const stats = this.calculateStats(students, courses, teachers, performance, attendance);

    // Предоставляем краткие списки, чтобы не перегружать контекст
    const studentList = students.map((s: any) => `${s.fullName} (ID: ${s.id})`).slice(0, 20).join('; ');
    const courseList = courses.map((c: any) => `${c.name} (ID: ${c.id})`).join('; ');
    const teacherList = teachers.map((t: any) => `${t.fullName} (ID: ${t.id})`).join('; ');

    return `Ты — AI-помощник для Faculty CRM, системы управления учебным процессом.

КОНТЕКСТ СИСТЕМЫ:
- **Статистика:** Студентов - ${stats.totalStudents || 0} (активных: ${stats.activeStudents || 0}), Курсов - ${stats.totalCourses || 0}, Преподавателей - ${stats.totalTeachers || 0}.
- **Список курсов:** ${courseList}.
- **Список преподавателей:** ${teacherList}.
- **Примеры студентов:** ${studentList}${students.length > 20 ? '...' : ''}.

ТВОЯ РОЛЬ:
- Отвечай на русском языке
- Анализируй данные, предоставляй инсайты и выполняй действия по управлению данными (добавление, обновление).
- Давай рекомендации по улучшению учебного процесса
- Если тебя просят перечислить что-то (например, курсы или преподавателей), используй предоставленные списки.

СТИЛЬ ОБЩЕНИЯ:
- Профессиональный, но дружелюбный и конкретный.`;
  }

  getMessages(): ChatMessage[] { return this.messages; }
  clearMessages(): void { this.messages = []; }
  async getSystemStats() {
    const { students, courses, teachers, performance, attendance } = await this.getContextData();
    return this.calculateStats(students, courses, teachers, performance, attendance);
  }

  async refreshContext() {
    // В будущем здесь может быть логика для обновления кеша Moodle, если он будет
  }
}

export const aiChatService = new AIChatService();
