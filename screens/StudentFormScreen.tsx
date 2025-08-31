import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Student } from "../types/student";
import { addStudent, updateStudent } from "../services/studentService";

interface StudentFormParams {
  student?: Student;
}

const StudentFormScreen: React.FC = () => {
  const route = useRoute<{ params?: StudentFormParams }>();
  const { student } = route.params || {};
  console.log("student", student);
  const navigation = useNavigation();
  const [name, setName] = useState<string>("");
  const [isPresent, setIsPresent] = useState<boolean>(true);
  const [hasLunch, setHasLunch] = useState<boolean>(true);
  const [date, setDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [notPresentReason, setNotPresentReason] = useState<string>("");

  // 成绩相关状态
  const [chineseScore, setChineseScore] = useState<boolean>(true);
  const [mathScore, setMathScore] = useState<boolean>(true);
  const [englishScore, setEnglishScore] = useState<boolean>(true);
  const [daoScore, setDaoScore] = useState<boolean>(true);
  const [bioScore, setBioScore] = useState<boolean>(true);
  const [geoScore, setGeoScore] = useState<boolean>(true);
  const [otherScore, setOtherScore] = useState<boolean>(true);

  // 未提交原因相关状态
  const [chineseNotSubmitReason, setChineseNotSubmitReason] =
    useState<string>("");
  const [mathNotSubmitReason, setMathNotSubmitReason] = useState<string>("");
  const [englishNotSubmitReason, setEnglishNotSubmitReason] =
    useState<string>("");
  const [daoNotSubmitReason, setDaoNotSubmitReason] = useState<string>("");
  const [bioNotSubmitReason, setBioNotSubmitReason] = useState<string>("");
  const [geoNotSubmitReason, setGeoNotSubmitReason] = useState<string>("");
  const [otherNotSubmitReason, setOtherNotSubmitReason] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(false);

  // 如果是编辑模式，加载学生数据
  useEffect(() => {
    console.log("student", student);
    if (student) {
      setName(student.name);
      setIsPresent(student.isPresent);
      setHasLunch(student.hasLunch);
      setDate(student.date);
      setNotPresentReason(student.notPresentReason || "");

      // 加载成绩数据
      setChineseScore(student.chineseScore || false);
      setMathScore(student.mathScore || false);
      setEnglishScore(student.englishScore || false);
      setDaoScore(student.daoScore || false);
      setBioScore(student.bioScore || false);
      setGeoScore(student.geoScore || false);
      setOtherScore(student.otherScore || false);

      // 加载未提交原因
      setChineseNotSubmitReason(student.chineseNotSubmitReason || "");
      setMathNotSubmitReason(student.mathNotSubmitReason || "");
      setEnglishNotSubmitReason(student.englishNotSubmitReason || "");
      setDaoNotSubmitReason(student.daoNotSubmitReason || "");
      setBioNotSubmitReason(student.bioNotSubmitReason || "");
      setGeoNotSubmitReason(student.geoNotSubmitReason || "");
      setOtherNotSubmitReason(student.otherNotSubmitReason || "");
    }
  }, [student]);

  // 表单验证
  const validateForm = (): boolean => {
    if (!name.trim()) {
      Alert.alert("提示", "请输入学生姓名");
      return false;
    }
    if (!date.trim()) {
      Alert.alert("提示", "请选择日期");
      return false;
    }
    if (!isPresent && !notPresentReason.trim()) {
      Alert.alert("提示", "未到校的学生请填写未到校原因");
      return false;
    }

    // 检查未提交作业的原因
    if (!chineseScore && !chineseNotSubmitReason.trim()) {
      Alert.alert("提示", "未提交语文作业的请填写原因");
      return false;
    }
    if (!mathScore && !mathNotSubmitReason.trim()) {
      Alert.alert("提示", "未提交数学作业的请填写原因");
      return false;
    }
    if (!englishScore && !englishNotSubmitReason.trim()) {
      Alert.alert("提示", "未提交英语作业的请填写原因");
      return false;
    }

    return true;
  };

  // 保存学生信息
  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      const studentData = {
        name,
        isPresent,
        hasLunch,
        date,
        notPresentReason: isPresent ? undefined : notPresentReason,

        // 成绩数据
        chineseScore,
        mathScore,
        englishScore,
        daoScore,
        bioScore,
        geoScore,
        otherScore,

        // 未提交原因
        chineseNotSubmitReason: chineseScore
          ? undefined
          : chineseNotSubmitReason,
        mathNotSubmitReason: mathScore ? undefined : mathNotSubmitReason,
        englishNotSubmitReason: englishScore
          ? undefined
          : englishNotSubmitReason,
        daoNotSubmitReason: daoScore ? undefined : daoNotSubmitReason,
        bioNotSubmitReason: bioScore ? undefined : bioNotSubmitReason,
        geoNotSubmitReason: geoScore ? undefined : geoNotSubmitReason,
        otherNotSubmitReason: otherScore ? undefined : otherNotSubmitReason,
      };

      if (student) {
        // 编辑模式
        await updateStudent(student.id, studentData);
        Alert.alert("成功", "学生信息已更新");
      } else {
        // 添加模式
        await addStudent(studentData);
        Alert.alert("成功", "学生信息已添加");
      }

      // 保存成功后返回学生列表页面
      navigation.goBack();
    } catch (error) {
      Alert.alert("保存失败", "无法保存学生信息，请稍后再试");
      console.error("Failed to save student:", error);
    } finally {
      setLoading(false);
    }
  };

  // 切换组件 - 用于显示开关状态
  const ToggleSwitch = ({
    label,
    value,
    onValueChange,
  }: {
    label: string;
    value: boolean;
    onValueChange: (value: boolean) => void;
  }) => (
    <View style={styles.toggleContainer}>
      <Text style={styles.toggleLabel}>{label}</Text>
      <TouchableOpacity
        style={[styles.toggle, value && styles.toggleActive]}
        onPress={() => onValueChange(!value)}
        activeOpacity={0.8}
      >
        <View style={[styles.toggleThumb, value && styles.toggleThumbActive]} />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            navigation.goBack();
          }}
        >
          <FontAwesome name='arrow-left' size={18} color='#fff' />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {student ? "编辑学生" : "添加学生"}
        </Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.formContainer}>
          {/* 姓名输入框 */}
          <View style={styles.formItem}>
            <Text style={styles.label}>姓名</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder='请输入学生姓名'
              placeholderTextColor='#999'
            />
          </View>

          {/* 日期选择 */}
          <View style={styles.formItem}>
            <Text style={styles.label}>日期</Text>
            <TextInput
              style={styles.input}
              value={date}
              onChangeText={setDate}
              placeholder='请输入日期 (YYYY-MM-DD)'
              placeholderTextColor='#999'
            />
          </View>

          {/* 到校状态 */}
          <View style={styles.formItem}>
            <ToggleSwitch
              label='到校状态'
              value={isPresent}
              onValueChange={setIsPresent}
            />
          </View>

          {/* 未到校原因 */}
          {!isPresent && (
            <View style={styles.formItem}>
              <Text style={styles.label}>未到校原因</Text>
              <TextInput
                value={notPresentReason}
                onChangeText={setNotPresentReason}
                placeholder='请输入未到校原因'
                placeholderTextColor='#999'
                multiline
                numberOfLines={3}
                style={[styles.input, styles.textArea]}
              />
            </View>
          )}

          {/* 午餐状态 */}
          <View style={styles.formItem}>
            <ToggleSwitch
              label='午餐状态'
              value={hasLunch}
              onValueChange={setHasLunch}
            />
          </View>

          {/* 作业提交情况 */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>作业提交情况</Text>
          </View>

          {/* 语文 */}
          <View style={styles.subjectContainer}>
            <View style={styles.subjectHeader}>
              <Text style={styles.subjectLabel}>语文</Text>
              <TouchableOpacity
                style={[
                  styles.submitToggle,
                  chineseScore && styles.submitToggleActive,
                ]}
                onPress={() => setChineseScore(!chineseScore)}
              >
                <Text
                  style={[
                    styles.submitToggleText,
                    chineseScore && styles.submitToggleTextActive,
                  ]}
                >
                  {chineseScore ? "已提交" : "未提交"}
                </Text>
              </TouchableOpacity>
            </View>
            {!chineseScore && (
              <View style={styles.reasonContainer}>
                <TextInput
                  style={styles.reasonInput}
                  value={chineseNotSubmitReason}
                  onChangeText={setChineseNotSubmitReason}
                  placeholder='请输入未提交原因'
                  placeholderTextColor='#999'
                  multiline
                  numberOfLines={2}
                />
              </View>
            )}
          </View>

          {/* 数学 */}
          <View style={styles.subjectContainer}>
            <View style={styles.subjectHeader}>
              <Text style={styles.subjectLabel}>数学</Text>
              <TouchableOpacity
                style={[
                  styles.submitToggle,
                  mathScore && styles.submitToggleActive,
                ]}
                onPress={() => setMathScore(!mathScore)}
              >
                <Text
                  style={[
                    styles.submitToggleText,
                    mathScore && styles.submitToggleTextActive,
                  ]}
                >
                  {mathScore ? "已提交" : "未提交"}
                </Text>
              </TouchableOpacity>
            </View>
            {!mathScore && (
              <View style={styles.reasonContainer}>
                <TextInput
                  style={styles.reasonInput}
                  value={mathNotSubmitReason}
                  onChangeText={setMathNotSubmitReason}
                  placeholder='请输入未提交原因'
                  placeholderTextColor='#999'
                  multiline
                  numberOfLines={2}
                />
              </View>
            )}
          </View>

          {/* 英语 */}
          <View style={styles.subjectContainer}>
            <View style={styles.subjectHeader}>
              <Text style={styles.subjectLabel}>英语</Text>
              <TouchableOpacity
                style={[
                  styles.submitToggle,
                  englishScore && styles.submitToggleActive,
                ]}
                onPress={() => setEnglishScore(!englishScore)}
              >
                <Text
                  style={[
                    styles.submitToggleText,
                    englishScore && styles.submitToggleTextActive,
                  ]}
                >
                  {englishScore ? "已提交" : "未提交"}
                </Text>
              </TouchableOpacity>
            </View>
            {!englishScore && (
              <View style={styles.reasonContainer}>
                <TextInput
                  style={styles.reasonInput}
                  value={englishNotSubmitReason}
                  onChangeText={setEnglishNotSubmitReason}
                  placeholder='请输入未提交原因'
                  placeholderTextColor='#999'
                  multiline
                  numberOfLines={2}
                />
              </View>
            )}
          </View>

          {/* 其他科目 */}
          <View style={styles.subjectContainer}>
            <View style={styles.subjectHeader}>
              <Text style={styles.subjectLabel}>道法</Text>
              <TouchableOpacity
                style={[
                  styles.submitToggle,
                  daoScore && styles.submitToggleActive,
                ]}
                onPress={() => setDaoScore(!daoScore)}
              >
                <Text
                  style={[
                    styles.submitToggleText,
                    daoScore && styles.submitToggleTextActive,
                  ]}
                >
                  {daoScore ? "已提交" : "未提交"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.subjectContainer}>
            <View style={styles.subjectHeader}>
              <Text style={styles.subjectLabel}>生物</Text>
              <TouchableOpacity
                style={[
                  styles.submitToggle,
                  bioScore && styles.submitToggleActive,
                ]}
                onPress={() => setBioScore(!bioScore)}
              >
                <Text
                  style={[
                    styles.submitToggleText,
                    bioScore && styles.submitToggleTextActive,
                  ]}
                >
                  {bioScore ? "已提交" : "未提交"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.subjectContainer}>
            <View style={styles.subjectHeader}>
              <Text style={styles.subjectLabel}>地理</Text>
              <TouchableOpacity
                style={[
                  styles.submitToggle,
                  geoScore && styles.submitToggleActive,
                ]}
                onPress={() => setGeoScore(!geoScore)}
              >
                <Text
                  style={[
                    styles.submitToggleText,
                    geoScore && styles.submitToggleTextActive,
                  ]}
                >
                  {geoScore ? "已提交" : "未提交"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.subjectContainer}>
            <View style={styles.subjectHeader}>
              <Text style={styles.subjectLabel}>其他</Text>
              <TouchableOpacity
                style={[
                  styles.submitToggle,
                  otherScore && styles.submitToggleActive,
                ]}
                onPress={() => setOtherScore(!otherScore)}
              >
                <Text
                  style={[
                    styles.submitToggleText,
                    otherScore && styles.submitToggleTextActive,
                  ]}
                >
                  {otherScore ? "已提交" : "未提交"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* 保存按钮 */}
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            disabled={loading}
          >
            <Text style={styles.saveButtonText}>
              {loading ? "保存中..." : "保存"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#1890ff",
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
  },
  headerRight: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  formContainer: {
    padding: 16,
    backgroundColor: "#fff",
  },
  formItem: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
    marginBottom: 8,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: "#d9d9d9",
    borderRadius: 6,
    paddingHorizontal: 12,
    fontSize: 14,
    color: "#333",
    backgroundColor: "#fff",
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
    paddingTop: 10,
  },
  saveButton: {
    height: 48,
    backgroundColor: "#1890ff",
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#fff",
  },
  // 切换开关样式
  toggleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
  toggle: {
    width: 48,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#d9d9d9",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  toggleActive: {
    backgroundColor: "#1890ff",
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#fff",
  },
  toggleThumbActive: {
    transform: [{ translateX: 22 }],
  },
  // 部分标题样式
  sectionHeader: {
    marginTop: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#333",
  },
  // 科目容器样式
  subjectContainer: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: "#fafafa",
    borderRadius: 6,
  },
  subjectHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  subjectLabel: {
    fontSize: 14,
    color: "#333",
  },
  // 提交状态切换样式
  submitToggle: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: "#f5f5f5",
  },
  submitToggleActive: {
    backgroundColor: "#e6f7ff",
  },
  submitToggleText: {
    fontSize: 12,
    color: "#666",
  },
  submitToggleTextActive: {
    color: "#1890ff",
  },
  // 原因输入样式
  reasonContainer: {
    marginTop: 8,
  },
  reasonInput: {
    height: 60,
    borderWidth: 1,
    borderColor: "#d9d9d9",
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingTop: 8,
    fontSize: 13,
    color: "#333",
    backgroundColor: "#fff",
    textAlignVertical: "top",
  },
});

export default StudentFormScreen;
