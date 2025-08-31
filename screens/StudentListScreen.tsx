import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { Student } from "../types/student";
import { getStudentList } from "../services/studentService";

// 定义导航类型
type RootStackParamList = {
  StudentListScreen: undefined;
  StudentForm: { student?: Student };
};

type StudentListScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "StudentListScreen"
>;

const StudentListScreen: React.FC = () => {
  const navigation = useNavigation<StudentListScreenNavigationProp>();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  // 日期过滤状态
  // 设置默认日期为今天
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const endOfToday = new Date(today);
  endOfToday.setHours(23, 59, 59, 999);

  const [startDate, setStartDate] = useState<Date>(today);
  const [endDate, setEndDate] = useState<Date>(endOfToday);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  // 格式化日期显示
  const formatDate = (date: Date) => {
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
  };

  // 加载学生列表
  const loadStudents = async () => {
    try {
      setLoading(true);
      const response = await getStudentList();
      let filteredStudents = response.data;
      
      // 默认显示当天数据
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      // 根据日期范围过滤
      filteredStudents = filteredStudents.filter(student => {
        const studentDate = new Date(student.date);
        // 当未选择日期范围时默认显示当天数据
        if (!startDate || !endDate) {
          return studentDate >= today && studentDate < tomorrow;
        }
        return studentDate >= startDate && studentDate <= endDate;
      });
      
      setStudents(filteredStudents);
    } catch (error) {
      Alert.alert("加载失败", "无法加载学生列表，请稍后再试");
      console.error("Failed to load students:", error);
    } finally {
      setLoading(false);
    }
  };

  // 添加学生（导航到添加页面）
  const handleAddStudent = () => {
    // 导航到添加学生页面
    navigation.navigate("StudentForm");
  };

  // 查看/编辑学生详情
  const handleViewStudentDetail = (student: Student) => {
    console.log("student", student);
    navigation.navigate("StudentForm", { student });
  };

  // 渲染列表项
  const renderStudentItem = ({ item }: { item: Student }) => (
    <TouchableOpacity
      style={styles.studentItem}
      onPress={() => handleViewStudentDetail(item)}
    >
      <View style={styles.studentInfo}>
        <Text style={styles.studentName}>{item.name}</Text>
        <View style={styles.statusContainer}>
          <Text
            style={[
              styles.statusText,
              item.isPresent ? styles.present : styles.absent,
            ]}
          >
            {item.isPresent ? "已到校" : "未到校"}
          </Text>
          <Text
            style={[
              styles.statusText,
              item.hasLunch ? styles.hasLunch : styles.noLunch,
            ]}
          >
            {item.hasLunch ? "午餐" : "无午餐"}
          </Text>
        </View>
        {/* <Text style={styles.dateText}>日期：{item.date}</Text> */}
        {/* <View style={styles.subjectSummary}>
          <Text style={styles.summaryTitle}>作业提交情况：</Text>
          <Text style={styles.subjectScore}>
            语文: {item.chineseScore ? "已提交" : "未提交"}
          </Text>
          <Text style={styles.subjectScore}>
            数学: {item.mathScore ? "已提交" : "未提交"}
          </Text>
        </View> */}
      </View>
    </TouchableOpacity>
  );

  // 初始加载和焦点刷新
  useEffect(() => {
    loadStudents();

    // 添加导航焦点监听，当页面重新获得焦点时刷新数据
    const unsubscribe = navigation.addListener("focus", () => {
      loadStudents();
    });

    // 组件卸载时移除监听
    return unsubscribe;
  }, [navigation]);

  // 日期变化时重新加载数据
  useEffect(() => {
    loadStudents();
  }, [startDate, endDate]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>学生管理</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleAddStudent}>
          <FontAwesome name='plus' size={20} color='#fff' />
        </TouchableOpacity>
      </View>

    {/* 日期范围筛选 */}
    <View style={styles.dateFilterContainer}>
      <TouchableOpacity 
        style={styles.dateButton}
        onPress={() => setShowStartDatePicker(true)}
      >
        <Text style={styles.dateText}>开始日期: {formatDate(startDate)}</Text>
      </TouchableOpacity>
      <TouchableOpacity 
        style={styles.dateButton}
        onPress={() => setShowEndDatePicker(true)}
      >
        <Text style={styles.dateText}>结束日期: {formatDate(endDate)}</Text>
      </TouchableOpacity>
      {showStartDatePicker && (
        <DateTimePicker
          value={startDate}
          mode="date"
          display="default"
          onChange={(event, date) => {
            setShowStartDatePicker(Platform.OS === 'ios');
            if (date) setStartDate(date);
          }}
        />
      )}
      {showEndDatePicker && (
        <DateTimePicker
          value={endDate}
          mode="date"
          display="default"
          onChange={(event, date) => {
            setShowEndDatePicker(Platform.OS === 'ios');
            if (date) setEndDate(date);
          }}
        />
      )}
    </View>

    {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>加载中...</Text>
        </View>
      ) : students.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>暂无学生信息</Text>
        </View>
      ) : (
        <FlatList
          data={students}
          renderItem={renderStudentItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#1890ff",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#52c41a",
    justifyContent: "center",
    alignItems: "center",
  },
  dateFilterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  dateButton: {
    padding: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
  },
  dateText: {
    fontSize: 14,
    color: '#333',
  },
  listContent: {
    padding: 16,
  },
  studentItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  statusContainer: {
    flexDirection: "row",
    marginBottom: 6,
    gap: 12,
  },
  statusText: {
    fontSize: 13,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  present: {
    backgroundColor: "#e6f7ff",
    color: "#1890ff",
  },
  absent: {
    backgroundColor: "#fff1f0",
    color: "#ff4d4f",
  },
  hasLunch: {
    backgroundColor: "#f6ffed",
    color: "#52c41a",
  },
  noLunch: {
    backgroundColor: "#f5f5f5",
    color: "#666",
  },
  dateText: {
    fontSize: 13,
    color: "#666",
    marginBottom: 6,
  },
  subjectSummary: {
    gap: 2,
  },
  summaryTitle: {
    fontSize: 13,
    color: "#333",
    marginBottom: 4,
    fontWeight: "500",
  },
  subjectScore: {
    fontSize: 12,
    color: "#666",
  },
  deleteButton: {
    padding: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
  },
});

export default StudentListScreen;
