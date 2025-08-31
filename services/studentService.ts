import AsyncStorage from '@react-native-async-storage/async-storage';
import { Student, StudentListResponse } from '../types/student';

// 存储键名
const STORAGE_KEY = 'students';

// 初始化默认数据
const DEFAULT_STUDENTS: Student[] = [
  {
    id: '1',
    name: '张三',
    isPresent: true,
    hasLunch: true,
    date: '2023-09-01',
    chineseScore: true,
    mathScore: true,
    englishScore: true,
    daoScore: true,
    bioScore: false,
    geoScore: true,
    otherScore: true,
    bioNotSubmitReason: '病假'
  },
  {
    id: '2',
    name: '李四',
    isPresent: true,
    hasLunch: false,
    date: '2023-09-01',
    chineseScore: true,
    mathScore: true,
    englishScore: false,
    daoScore: true,
    bioScore: true,
    geoScore: true,
    otherScore: true,
    englishNotSubmitReason: '忘记带'
  },
  {
    id: '3',
    name: '王五',
    isPresent: false,
    hasLunch: false,
    date: '2023-09-01',
    notPresentReason: '事假',
    chineseScore: false,
    mathScore: false,
    englishScore: false,
    daoScore: false,
    bioScore: false,
    geoScore: false,
    otherScore: false
  },
];

/**
 * 获取学生列表
 */
export const getStudentList = async (): Promise<StudentListResponse> => {
  try {
    // 模拟API请求延迟
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // 从AsyncStorage获取数据
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    const students = jsonValue ? JSON.parse(jsonValue) : DEFAULT_STUDENTS;
    
    // 如果是首次加载，保存默认数据到存储
    if (!jsonValue) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_STUDENTS));
    }
    
    return {
      data: students,
      total: students.length,
    };
  } catch (e) {
    console.error('Error getting student list:', e);
    return {
      data: [],
      total: 0
    };
  }
};

/**
 * 添加学生
 */
export const addStudent = async (student: Omit<Student, 'id'>): Promise<Student> => {
  try {
    // 模拟API请求延迟
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // 获取现有数据
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    const students = jsonValue ? JSON.parse(jsonValue) : [];
    
    // 创建新学生
    const newStudent: Student = {
      ...student,
      id: Date.now().toString(),
    };
    
    // 添加到数组并保存
    students.push(newStudent);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    
    return newStudent;
  } catch (e) {
    console.error('Error adding student:', e);
    throw e;
  }
};

/**
 * 更新学生信息
 */
export const updateStudent = async (id: string, student: Partial<Student>): Promise<Student | null> => {
  console.log('id', id);
  try {
    // 模拟API请求延迟
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // 获取现有数据
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    if (!jsonValue) return null;
    
    const students = JSON.parse(jsonValue);
    const index = students.findIndex((s: Student) => s.id === id);
    
    if (index === -1) {
      return null;
    }
    
    // 更新学生数据
    students[index] = { ...students[index], ...student };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    
    return students[index];
  } catch (e) {
    console.error('Error updating student:', e);
    throw e;
  }
};

/**
 * 删除学生
 */
/**
 * 按日期获取学生统计信息
 */
export const getStudentsByDate = async (date?: string): Promise<{
  date: string;
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  lunchCount: number;
  // 各科提交情况统计
  subjectStats: {
    name: string;
    submitted: number;
    notSubmitted: number;
  }[];
}> => {
  // 模拟API请求延迟
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // 如果没有指定日期，使用今天的日期
  const targetDate = date || new Date().toISOString().split('T')[0];
  
  // 过滤出指定日期的学生
  // 获取所有学生数据
const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
const allStudents = jsonValue ? JSON.parse(jsonValue) : [];
const students = date 
    ? allStudents.filter(student => student.date === date)
    : allStudents;
  
  // 统计到校人数和午餐人数
  const presentCount = students.filter(s => s.isPresent).length;
  const lunchCount = students.filter(s => s.hasLunch).length;
  
  // 统计各科目的提交情况
  const subjects = [
    { name: '语文', scoreField: 'chineseScore' },
    { name: '数学', scoreField: 'mathScore' },
    { name: '英语', scoreField: 'englishScore' },
    { name: '道法', scoreField: 'daoScore' },
    { name: '生物', scoreField: 'bioScore' },
    { name: '地理', scoreField: 'geoScore' },
    { name: '其他', scoreField: 'otherScore' }
  ];
  
  const subjectStats = subjects.map(subject => {
    const submitted = students.filter(s => s[subject.scoreField as keyof Student] === true).length;
    const notSubmitted = students.filter(s => s[subject.scoreField as keyof Student] === false).length;
    return {
      name: subject.name,
      submitted,
      notSubmitted
    };
  });
  
  return {
    date: targetDate,
    totalStudents: students.length,
    presentCount,
    absentCount: students.length - presentCount,
    lunchCount,
    subjectStats
  };
};

/**
 * 获取所有日期的统计摘要
 */
export const getAttendanceSummary = async (): Promise<{
  date: string;
  presentRate: number;
  lunchRate: number;
  avgSubmissionRate: number;
}[]> => {
  // 模拟API请求延迟
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // 获取所有学生数据
const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
const allStudents = jsonValue ? JSON.parse(jsonValue) : [];

// 按日期分组
const dateMap = new Map<string, Student[]>();
allStudents.forEach(student => {
    if (!dateMap.has(student.date)) {
      dateMap.set(student.date, []);
    }
    dateMap.get(student.date)?.push(student);
  });
  
  // 计算每天的统计指标
  return Array.from(dateMap.entries()).map(([date, students]) => {
    const presentRate = (students.filter(s => s.isPresent).length / students.length) * 100;
    const lunchRate = (students.filter(s => s.hasLunch).length / students.length) * 100;
    
    // 计算平均提交率
    const subjectFields: (keyof Student)[] = ['chineseScore', 'mathScore', 'englishScore', 'daoScore', 'bioScore', 'geoScore', 'otherScore'];
    const submissionRates = subjectFields.map(field => {
      const submitted = students.filter(s => s[field] === true).length;
      return (submitted / students.length) * 100;
    });
    const avgSubmissionRate = submissionRates.reduce((sum, rate) => sum + rate, 0) / submissionRates.length;
    
    return {
      date,
      presentRate: Math.round(presentRate * 10) / 10,
      lunchRate: Math.round(lunchRate * 10) / 10,
      avgSubmissionRate: Math.round(avgSubmissionRate * 10) / 10
    };
  }).sort((a, b) => a.date.localeCompare(b.date));
};