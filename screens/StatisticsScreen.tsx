import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome } from "@expo/vector-icons";
import { getAttendanceSummary } from "../services/studentService";

interface AttendanceSummary {
  date: string;
  presentCount: number;
  absentCount: number;
  lunchCount: number;
  submissionRates: {
    chinese: number;
    math: number;
    english: number;
    average: number;
  };
}

const StatisticsScreen: React.FC = () => {
  const [attendanceSummaries, setAttendanceSummaries] = useState<
    AttendanceSummary[]
  >([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [overallPresentRate, setOverallPresentRate] = useState<number>(0);
  const [overallLunchRate, setOverallLunchRate] = useState<number>(0);
  const [overallSubmissionRate, setOverallSubmissionRate] = useState<number>(0);

  // 加载统计数据
  const loadStatistics = async () => {
    try {
      setLoading(true);
      const data = await getAttendanceSummary();
      setAttendanceSummaries(data);

      // 计算总体统计数据
      if (data.length > 0) {
        // 计算总体出勤率
        const totalDays = data.length;
        const totalPresent = data.reduce(
          (sum, item) => sum + item.presentCount,
          0
        );
        const totalStudentsPerDay = data.reduce(
          (sum, item) => sum + (item.presentCount + item.absentCount),
          0
        );
        const totalLunch = data.reduce((sum, item) => sum + item.lunchCount, 0);
        const totalSubmission = data.reduce(
          (sum, item) => sum + item.submissionRates.average,
          0
        );

        // 计算百分比并保留一位小数，添加除以零检查
        const presentRate =
          totalStudentsPerDay > 0
            ? Math.round((totalPresent / totalStudentsPerDay) * 1000) / 10
            : 0;
        const lunchRate =
          totalPresent > 0
            ? Math.round((totalLunch / totalPresent) * 1000) / 10
            : 0;
        const submissionRate =
          totalDays > 0
            ? Math.round((totalSubmission / totalDays) * 10) / 10
            : 0;

        setOverallPresentRate(presentRate);
        setOverallLunchRate(lunchRate);
        setOverallSubmissionRate(submissionRate);
      }
    } catch (error) {
      Alert.alert("加载失败", "无法加载统计数据，请稍后再试");
      console.error("Failed to load statistics:", error);
    } finally {
      setLoading(false);
    }
  };

  // 初始加载
  useEffect(() => {
    loadStatistics();
  }, []);

  // 渲染统计项
  const renderStatItem = ({ item }: { item: AttendanceSummary }) => (
    <View style={styles.statItem}>
      <View style={styles.statInfo}>
        <Text style={styles.dateText}>{item.date}</Text>
        <View style={styles.statDetails}>
          <View style={styles.statDetailRow}>
            <View style={styles.statDetailItem}>
              <Text style={styles.statLabel}>出勤:</Text>
              <Text style={styles.statValue}>{item.presentCount}人</Text>
            </View>
            <View style={styles.statDetailItem}>
              <Text style={styles.statLabel}>缺勤:</Text>
              <Text style={styles.statValue}>{item.absentCount}人</Text>
            </View>
            <View style={styles.statDetailItem}>
              <Text style={styles.statLabel}>午餐:</Text>
              <Text style={styles.statValue}>{item.lunchCount}人</Text>
            </View>
          </View>
          <View style={styles.subjectSubmission}>
            <Text style={styles.submissionLabel}>作业提交率:</Text>
            <View style={styles.subjectScores}>
              <Text style={styles.subjectScore}>
                语文: {item.submissionRates?.chinese}%
              </Text>
              <Text style={styles.subjectScore}>
                数学: {item.submissionRates?.math}%
              </Text>
              <Text style={styles.subjectScore}>
                英语: {item.submissionRates?.english}%
              </Text>
            </View>
          </View>
        </View>
      </View>
      <View style={styles.averageBadge}>
        <Text style={styles.averageText}>{item.submissionRates?.average}%</Text>
        <Text style={styles.averageLabel}>平均提交率</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>考勤统计</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={loadStatistics}
          disabled={loading}
        >
          <FontAwesome
            name={loading ? "spinner" : "refresh"}
            size={20}
            color='#fff'
            solid={loading}
          />
        </TouchableOpacity>
      </View>

      {/* 总体统计 */}
      <View style={styles.overallStats}>
        <View style={styles.overallStatItem}>
          <Text style={styles.overallStatLabel}>出勤率</Text>
          <Text style={styles.overallStatValue}>{overallPresentRate}%</Text>
        </View>
        <View style={styles.overallStatItem}>
          <Text style={styles.overallStatLabel}>午餐率</Text>
          <Text style={styles.overallStatValue}>{overallLunchRate}%</Text>
        </View>
        <View style={styles.overallStatItem}>
          <Text style={styles.overallStatLabel}>提交率</Text>
          <Text style={styles.overallStatValue}>{overallSubmissionRate}%</Text>
        </View>
      </View>

      {/* 每日统计 */}
      <View style={styles.dailyStatsContainer}>
        <Text style={styles.sectionTitle}>每日统计</Text>

        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>加载中...</Text>
          </View>
        ) : attendanceSummaries.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>暂无统计数据</Text>
          </View>
        ) : (
          <FlatList
            data={attendanceSummaries}
            renderItem={renderStatItem}
            keyExtractor={(item) => item.date}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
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
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  overallStats: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: "#fff",
    marginBottom: 12,
  },
  overallStatItem: {
    flex: 1,
    alignItems: "center",
    padding: 12,
    backgroundColor: "#f0f9ff",
    borderRadius: 8,
  },
  overallStatLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  overallStatValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1890ff",
  },
  classStatsContainer: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  listContent: {
    gap: 12,
  },
  statItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fafafa",
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#1890ff",
  },
  statInfo: {
    flex: 1,
  },
  className: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  statDetails: {
    flexDirection: "row",
    gap: 24,
  },
  statDetailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statLabel: {
    fontSize: 14,
    color: "#666",
  },
  statValue: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
  scoreBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#1890ff",
    justifyContent: "center",
    alignItems: "center",
  },
  scoreText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
  },
});

export default StatisticsScreen;
