const MOODLE_PROXY_URL = '/api/moodle'; // Используем прокси, настроенный в vite.config.ts и на хостинге
const MOODLE_TOKEN = import.meta.env.VITE_MOODLE_TOKEN;

class MoodleService {
  private async makeRequest(functionName: string, params: Record<string, any> = {}) {
    const url = `${MOODLE_PROXY_URL}/webservice/rest/server.php`;
    const body = new URLSearchParams();
    body.append('wstoken', MOODLE_TOKEN);
    body.append('wsfunction', functionName);
    body.append('moodlewsrestformat', 'json');

    const buildFormData = (prefix: string, data: any) => {
      if (Array.isArray(data)) {
        data.forEach((item, index) => buildFormData(`${prefix}[${index}]`, item));
      } else if (typeof data === 'object' && data !== null) {
        Object.keys(data).forEach(key => buildFormData(prefix ? `${prefix}[${key}]` : key, data[key]));
      } else {
        body.append(prefix, data);
      }
    };
    buildFormData('', params);

    try {
      const response = await fetch(url, {
        method: 'POST',
        body: body,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });

      if (!response.ok) {
        throw new Error(`Moodle API request failed: ${response.statusText}`);
      }

      const responseText = await response.text();
      // Некоторые функции Moodle (например, enrol_manual_enrol_users) возвращают пустой ответ при успехе.
      if (!responseText) {
        return null; // Возвращаем null, чтобы показать, что операция успешна, но данных нет.
      }

      const data = JSON.parse(responseText); // Парсим текст, так как response.text() уже был вызван

      if (data && data.exception) {
        throw new Error(`Moodle API Error: ${data.message}`);
      }

      return data;
    } catch (error) {
      console.error('Error making Moodle request:', error);
      throw error;
    }
  }

  /**
   * Тестовая функция для проверки соединения с Moodle.
   * Получает основную информацию о сайте.
   */
  async getSiteInfo() {
    try {
      const info = await this.makeRequest('core_webservice_get_site_info');
      console.log('Successfully connected to Moodle:', info);
      return info;
    } catch (error) {
      console.error('Failed to connect to Moodle:', error);
      return null;
    }
  }

  private transliterate(text: string): string {
    const a = {"Ё":"YO","Й":"I","Ц":"TS","У":"U","К":"K","Е":"E","Н":"N","Г":"G","Ш":"SH","Щ":"SCH","З":"Z","Х":"H","Ъ":"","ё":"yo","й":"i","ц":"ts","у":"u","к":"k","е":"e","н":"n","г":"g","ш":"sh","щ":"sch","з":"z","х":"h","ъ":"","Ф":"F","Ы":"I","В":"V","А":"a","П":"P","Р":"R","О":"O","Л":"L","Д":"D","Ж":"ZH","Э":"E","ф":"f","ы":"i","в":"v","а":"a","п":"p","р":"r","о":"o","л":"l","д":"d","ж":"zh","э":"e","Я":"Ya","Ч":"CH","С":"S","М":"M","И":"I","Т":"T","Ь":"","Б":"B","Ю":"YU","я":"ya","ч":"ch","с":"s","м":"m","и":"i","т":"t","ь":"","б":"b","ю":"yu"};
    return text.split('').map(char => a[char] || char).join("");
  }

  /**
   * Создает нового пользователя в Moodle.
   * @param student - объект студента из нашей CRM.
   * @returns - информация о созданном пользователе Moodle.
   */
  async createStudent(student: { fullName: string; email: string; group: string; phone: string; }) {
    try {
      const nameParts = student.fullName.split(' ');
      const firstname = nameParts[0];
      const lastname = nameParts.slice(1).join(' ') || firstname; // Фамилия обязательна

      // Генерируем безопасный username с транслитерацией
      const transliteratedFirst = this.transliterate(firstname);
      const transliteratedLast = this.transliterate(lastname);
      const baseUsername = (transliteratedFirst[0] + transliteratedLast).replace(/[^a-zA-Z]/g, '').toLowerCase();
      const safeUsername = baseUsername + Math.floor(100 + Math.random() * 900);

      // Генерируем простой временный пароль. В будущем лучше использовать SSO.
      // Пароль должен соответствовать политике Moodle (по умолчанию: 1 цифра, 1 строчная, 1 заглавная, 1 не-буквенно-цифровой)
      const password = `Pass${Date.now().toString().slice(-4)}!`;

      const newUser = {
        username: safeUsername,
        password: password,
        firstname: firstname,
        lastname: lastname,
        email: student.email.toLowerCase(),
        department: student.group,
        phone1: student.phone,
        auth: 'manual', // Указываем, что это ручное создание
      };

      const result = await this.makeRequest('core_user_create_users', { users: [newUser] });
      
      if (result && result.length > 0) {
        console.log(`Successfully created Moodle user for ${student.email}`, result[0]);
        const newUserId = result[0].id;
        // Сразу назначаем системную роль "Студент" (ID 5)
        await this.makeRequest('core_role_assign_roles', {
          assignments: [{
            roleid: 5, // ID роли "Студент"
            userid: newUserId,
            contextid: 1 // ID системного контекста
          }]
        });
        console.log(`Assigned "Student" role to user ${newUserId}`);
        return result[0];
      }
      return null;
    } catch (error) {
      console.error(`Failed to create Moodle user for ${student.email}:`, error);
      throw error; // Пробрасываем ошибку, чтобы ее можно было обработать выше
    }
  }

  /**
   * Обновляет данные пользователя (студента) в Moodle.
   * @param student - объект студента из нашей CRM.
   * @returns - информация об обновленном пользователе Moodle.
   */
  async updateStudent(student: Student) {
    try {
      const nameParts = student.fullName.split(' ');
      const firstname = nameParts[0];
      const lastname = nameParts.slice(1).join(' ') || firstname;

      const userToUpdate = {
        id: student.moodleId,
        firstname,
        lastname,
        email: student.email.toLowerCase(),
        department: student.group,
        phone1: student.phone,
      };

      await this.makeRequest('core_user_update_users', { users: [userToUpdate] });
      console.log(`Successfully updated Moodle user for student ${student.email}`);
      return student; // Возвращаем обновленного студента для консистентности UI
    } catch (error) {
      console.error(`Failed to update Moodle user for student ${student.email}:`, error);
      throw error;
    }
  }

  /**
   * Удаляет пользователя (студента) из Moodle.
   * @param studentId - Moodle ID студента для удаления.
   */
  async deleteStudent(studentId: number | string): Promise<boolean> {
    await this.makeRequest('core_user_delete_users', { userids: [studentId] });
    return true;
  }

  /**
   * Создает новый курс в Moodle.
   * @param course - объект курса из нашей CRM.
   * @returns - информация о созданном курсе Moodle.
   */
  async createCourse(course: { name: string; code: string }) {
    try {
      const newCourse = {
        fullname: course.name, // Moodle API хорошо обрабатывает UTF-8 в этом поле
        shortname: course.code, // Код курса должен быть уникальным в Moodle
        categoryid: 1, // ID категории "Miscellaneous" по умолчанию. Убедитесь, что она существует.
      };

      const result = await this.makeRequest('core_course_create_courses', { courses: [newCourse] });

      if (result && result.length > 0) {
        console.log(`Successfully created Moodle course "${course.name}"`, result[0]);
        return result[0];
      }
      return null;
    } catch (error) {
      console.error(`Failed to create Moodle course "${course.name}":`, error);
      throw error;
    }
  }

  /**
   * Получает список всех курсов из Moodle.
   */
  async getMoodleCourses() {
    try {
      const courses = await this.makeRequest('core_course_get_courses', {});
      return courses || [];
    } catch (error) {
      console.error('Failed to fetch Moodle courses:', error);
      return [];
    }
  }

  /**
   * Обновляет данные курса в Moodle.
   * @param course - объект курса из нашей CRM.
   * @returns - информация об обновленном курсе.
   */
  async updateCourse(course: Course) {
    try {
      if (!course.moodleId) {
        throw new Error('Moodle ID is missing for the course to be updated.');
      }
      const courseToUpdate = {
        id: course.moodleId,
        fullname: course.name,
        shortname: course.code,
        // Moodle ожидает timestamp в секундах
        startdate: course.startDate ? Math.floor(new Date(course.startDate).getTime() / 1000) : undefined,
        enddate: course.endDate ? Math.floor(new Date(course.endDate).getTime() / 1000) : undefined,
      };

      await this.makeRequest('core_course_update_courses', { courses: [courseToUpdate] });
      console.log(`Successfully updated Moodle course "${course.name}"`);
      return course; // Возвращаем обновленный курс для консистентности UI
    } catch (error) {
      console.error(`Failed to update Moodle course "${course.name}":`, error);
      throw error;
    }
  }

  /**
   * Удаляет курс из Moodle.
   * @param courseId - Moodle ID курса для удаления.
   * @returns - true в случае успеха.
   */
  async deleteCourse(courseId: number | string): Promise<boolean> {
    await this.makeRequest('core_course_delete_courses', { courseids: [courseId] });
    console.log(`Successfully deleted Moodle course with id ${courseId}`);
    return true;
  }

  /**
   * Записывает студента на курс в Moodle.
   * @param userId - ID пользователя (студента) в Moodle.
   * @param courseId - ID курса в Moodle.
   */
  async enrolStudent(userId: number, courseId: number) {
    try {
      const STUDENT_ROLE_ID = 5; // Стандартный ID роли студента в Moodle
      const enrolment = {
        roleid: STUDENT_ROLE_ID,
        userid: userId,
        courseid: courseId,
      };

      await this.makeRequest('enrol_manual_enrol_users', { enrolments: [enrolment] });
      console.log(`Successfully enrolled user ${userId} in course ${courseId}`);
      return true;
    } catch (error) {
      console.error(`Failed to enrol user ${userId} in course ${courseId}:`, error);
      throw error;
    }
  }

  /**
   * Назначает преподавателя на курс в Moodle.
   * @param userId - ID пользователя (преподавателя) в Moodle.
   * @param courseId - ID курса в Moodle.
   */
  async assignTeacherToCourse(userId: number, courseId: number) {
    try {
      // ID роли "Teacher" (преподаватель с правом редактирования) в Moodle по умолчанию - 3
      // ID роли "Non-editing teacher" - 4
      const TEACHER_ROLE_ID = 3; 
      const enrolment = {
        roleid: TEACHER_ROLE_ID,
        userid: userId,
        courseid: courseId,
      };

      await this.makeRequest('enrol_manual_enrol_users', { enrolments: [enrolment] });
      console.log(`Successfully assigned teacher ${userId} to course ${courseId}`);
      return true;
    } catch (error) {
      console.error(`Failed to assign teacher ${userId} to course ${courseId}:`, error);
      throw error;
    }
  }

  /**
   * Получает список пользователей, записанных на курс.
   * @param courseId - ID курса в Moodle.
   */
  async getEnrolledUsers(courseId: number): Promise<any[]> {
    try {
      const enrolledUsers = await this.makeRequest('core_enrol_get_enrolled_users', { courseid: courseId });
      return enrolledUsers || [];
    } catch (error) {
      console.error(`Failed to get enrolled users for course ${courseId}:`, error);
      return [];
    }
  }

  /**
   * Создает нового пользователя (преподавателя) в Moodle.
   * @param teacher - объект преподавателя из нашей CRM.
   * @returns - информация о созданном пользователе Moodle.
   */
  async createTeacher(teacher: { fullName: string; email: string; department: string; position: string; }) {
    try {
      const nameParts = teacher.fullName.split(' ');
      const firstname = nameParts[0];
      const lastname = nameParts.slice(1).join(' ') || firstname;

      const transliteratedFirst = this.transliterate(firstname);
      const transliteratedLast = this.transliterate(lastname);
      const baseUsername = (transliteratedFirst[0] + transliteratedLast).replace(/[^a-zA-Z]/g, '').toLowerCase();
      const safeUsername = `t_${baseUsername}` + Math.floor(100 + Math.random() * 900); // Добавляем префикс для преподавателей

      const password = `Pass${Date.now().toString().slice(-4)}!`;

      const newUser = {
        username: safeUsername,
        password: password,
        firstname: firstname,
        lastname: lastname,
        email: teacher.email.toLowerCase(),
        department: teacher.department,
        institution: teacher.position,
        auth: 'manual',
      };

      const result = await this.makeRequest('core_user_create_users', { users: [newUser] });
      
      if (result && result.length > 0) {
        console.log(`Successfully created Moodle user for teacher ${teacher.email}`, result[0]);
        const newUserId = result[0].id;
        // Сразу назначаем системную роль "Учитель" (ID 3)
        await this.makeRequest('core_role_assign_roles', {
          assignments: [{
            roleid: 3, // ID роли "Учитель"
            userid: newUserId,
            contextid: 1 // ID системного контекста
          }]
        });
        console.log(`Assigned "Teacher" role to user ${newUserId}`);
        return { ...result[0], fullName: teacher.fullName }; // Возвращаем fullName
      }
      return null;
    } catch (error) {
      console.error(`Failed to create Moodle user for teacher ${teacher.email}:`, error);
      throw error;
    }
  }

  /**
   * Обновляет данные пользователя (преподавателя) в Moodle.
   * @param teacher - объект преподавателя из нашей CRM.
   * @returns - информация об обновленном пользователе Moodle.
   */
  async updateTeacher(teacher: Teacher) {
    try {
      const nameParts = teacher.fullName.split(' ');
      const firstname = nameParts[0];
      const lastname = nameParts.slice(1).join(' ') || firstname;

      const userToUpdate = {
        id: teacher.moodleId,
        firstname,
        lastname,
        email: teacher.email.toLowerCase(),
        department: teacher.department,
        institution: teacher.position,
      };

      await this.makeRequest('core_user_update_users', { users: [userToUpdate] });
      console.log(`Successfully updated Moodle user for teacher ${teacher.email}`);
      return teacher; // Возвращаем обновленного преподавателя
    } catch (error) {
      console.error(`Failed to update Moodle user for teacher ${teacher.email}:`, error);
      throw error;
    }
  }

  async deleteTeacher(teacherId: string | number): Promise<boolean> {
    await this.makeRequest('core_user_delete_users', { userids: [teacherId] });
    return true;
  }

  /**
   * Получает список всех пользователей из Moodle и преобразует их в наш формат Student.
   */
  async getStudents(): Promise<Student[]> {
    try {
      const allUsersResponse = await this.makeRequest('core_user_get_users', { criteria: [{ key: 'email', value: '%%' }] });
      if (!allUsersResponse?.users) return [];

      // Студентами считаем всех, у кого НЕ заполнена должность (institution)
      const studentUsers = allUsersResponse.users.filter((user: any) => 
        user.id > 2 && !user.institution
      );

      const students: Student[] = studentUsers.map((user: any) => ({
        id: user.id.toString(),
        moodleId: user.id,
        fullName: user.fullname,
        email: user.email,
        phone: user.phone1 || '',
        group: user.department || '',
        status: user.suspended ? 'Неактивный' : 'Активный',
        enrollmentDate: user.timecreated ? new Date(user.timecreated * 1000).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      }));

      console.log('Fetched students from Moodle:', students);
      return students;
    } catch (error) {
      console.error('Failed to fetch students from Moodle:', error);
      return [];
    }
  }

  /**
   * Получает список всех пользователей из Moodle и преобразует их в наш формат Teacher.
   */
  async getTeachers(): Promise<Teacher[]> {
    try {
      const allUsersResponse = await this.makeRequest('core_user_get_users', { criteria: [{ key: 'email', value: '%%' }] });
      if (!allUsersResponse?.users) return [];

      // Преподавателями считаем всех, у кого заполнена должность (institution)
      const teacherUsers = allUsersResponse.users.filter((user: any) => 
        user.id > 2 && user.institution
      );

      const teachers: Teacher[] = teacherUsers.map((user: any) => ({
        id: user.id.toString(),
        moodleId: user.id,
        fullName: user.fullname,
        email: user.email,
        department: user.department || 'Не указана',
        position: user.institution || 'Не указана',
      }));

      console.log('Fetched teachers from Moodle:', teachers);
      return teachers;
    } catch (error) {
      console.error('Failed to fetch teachers from Moodle:', error);
      return [];
    }
  }

  /**
   * Получает все оценки всех студентов по всем курсам.
   */
  async getPerformance(): Promise<Performance[]> {
    try {
      const courses = await this.getCourses();
      const allPerformance: Performance[] = [];

      for (const course of courses) {
        if (!course.moodleId) continue;

        try {
          const gradeData = await this.makeRequest('gradereport_user_get_grade_items', {
            courseid: course.moodleId,
          });

          if (gradeData && gradeData.usergrades) {
            for (const userGrade of gradeData.usergrades) {
              const studentId = userGrade.userid.toString();
              if (userGrade.gradeitems) {
                for (const item of userGrade.gradeitems) {
                  if (item.graderaw != null) {
                    allPerformance.push({
                      id: `${studentId}-${course.id}-${item.id}`,
                      studentId: studentId,
                      courseId: course.id,
                      workType: item.itemname || 'Работа',
                      grade: item.graderaw,
                      activityId: item.cmid, // Сохраняем ID модуля курса
                      date: item.gradedate ? new Date(item.gradedate * 1000).toISOString().split('T')[0] : '',
                    });
                  }
                }
              }
            }
          }
        } catch (e) { /* Игнорируем ошибки для курсов, где нет оценок */ }
      }
      return allPerformance;
    } catch (error) {
      console.error('Failed to fetch performance data from Moodle:', error);
      return [];
    }
  }

  /**
   * Обновляет оценку для конкретного студента по конкретному элементу курса.
   * @param studentId Moodle ID студента
   * @param courseId Moodle ID курса
   * @param gradeItemId ID элемента оценки
   * @param newGrade Новая оценка
   */
  async updateGrade(studentId: number, courseId: number, gradeItemId: number, newGrade: number): Promise<boolean> {
    try {
      // Используем более универсальную функцию core_grades_update_grades
      await this.makeRequest('core_grades_update_grades', {
        source: 'CRM', // Источник изменения
        courseid: courseId,
        component: 'mod_assign', // Указываем, что это, скорее всего, задание
        activityid: gradeItemId, // ID элемента оценки
        itemnumber: 0, // Индекс элемента, обычно 0
        grades: [{ studentid: studentId, grade: newGrade }]
      });
      return true;
    } catch (error) {
      console.error(`Failed to update grade for student ${studentId} in course ${courseId}:`, error);
      throw error;
    }
  }

  /**
   * Получает список всех заданий (элементов для оценки) для конкретного курса.
   */
  async getCourseAssignments(courseId: number): Promise<{ id: number; name: string }[]> {
    try {
      const response = await this.makeRequest('mod_assign_get_assignments', {
        courseids: [courseId],
        includenotenrolledcourses: 1, // Очень важный параметр!
      });
      if (response && response.courses && response.courses.length > 0) {
        return response.courses[0].assignments.map((assign: any) => ({
          id: assign.id,
          name: assign.name,
        }));
      }
      return [];
    } catch (error) {
      console.error(`Failed to fetch assignments for course ${courseId}:`, error);
      return [];
    }
  }

  /**
   * Выставляет оценку студенту за конкретное задание (элемент оценки).
   * @param courseId Moodle ID курса
   * @param studentId Moodle ID студента
   * @param assignmentId ID Задания (элемента оценки)
   * @param grade Оценка
   */
  async addGrade(studentId: number, assignmentId: number, grade: number): Promise<boolean> {
    try {
      await this.makeRequest('mod_assign_save_grade', {
        assignmentid: assignmentId,
        userid: studentId,
        grade: grade,
        attemptnumber: -1,
        addattempt: 0,
        workflowstate: 'graded',
        applytoall: 0,
      });
      console.log(`Successfully added grade for student ${studentId} for assignment ${assignmentId}`);
      return true;
    } catch (error) {
      console.error(`Failed to add grade for student ${studentId}:`, error);
      throw error;
    }
  }

  /**
   * Получает список всех курсов из Moodle и преобразует их в наш формат Course.
   */
  async getCourses(): Promise<Course[]> {
    try {
      const moodleCourses = await this.getMoodleCourses();
      const courses: Course[] = moodleCourses.map((course: any) => {
        return {
          id: course.id.toString(),
          moodleId: course.id,
          name: course.fullname,
          code: course.shortname,
          teacherId: '', // Это поле будет заполнено на уровне UI, если необходимо
          semester: course.coursecategory || '1', // Используем категорию как семестр для примера
          startDate: course.startdate ? new Date(course.startdate * 1000).toISOString().split('T')[0] : '',
          endDate: course.enddate ? new Date(course.enddate * 1000).toISOString().split('T')[0] : '',
        };
      });

      console.log('Fetched courses from Moodle:', courses);
      return courses;

    } catch (error) {
      console.error('Failed to fetch courses from Moodle:', error);
      return [];
    }
  }
}

export const moodleService = new MoodleService();