// 学生类型定义
export interface Student {
  id: string;
  name: string;
  // phone: string;
  isPresent: boolean; // 到校状态
  hasLunch: boolean; // 新增：吃午餐状态
  date: string;
  notPresentReason?: string;
  // 语文
  chineseScore?: boolean;
  // 未提交语文原因
  chineseNotSubmitReason?: string;
  // 未提交数学原因
  mathNotSubmitReason?: string;
  // 未提交英语原因
  englishNotSubmitReason?: string;
  // 未提交道法原因
  daoNotSubmitReason?: string;
  // 未提交生物原因
  bioNotSubmitReason?: string;
  // 未提交地理原因
  geoNotSubmitReason?: string;
  // 未提交其他原因
  otherNotSubmitReason?: string;
  // 数学
  mathScore?: boolean;
  // 英语
  englishScore?: boolean;
  // 道法
  daoScore?: boolean;
  // 生物
  bioScore?: boolean;
  // 地理
  geoScore?: boolean;
  // 其他
  otherScore?: boolean;
}

// 学生列表类型定义
export interface StudentListResponse {
  data: Student[];
  total: number;
}