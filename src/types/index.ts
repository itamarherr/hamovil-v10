export type TaskStatus = "פתוח" | "בתהליך" | "הושלם";

export type TaskCategory =
  | "DIY"
  | "שדרוגים"
  | "ארגון"
  | "קניות"
  | "תיקונים"
  | "ניקיון"
  | "כללי";

export type ApprovalStatus = "טרם הוגש" | "ממתין" | "אושר" | "נדחה";

export type Priority = "נמוך" | "רגיל" | "גבוה" | "דחוף";

export type Assignee = "" | "אני" | "אשתי" | "שנינו";

export type PhotoCategory = "before" | "after" | "inspiration";

export interface Task {
  name: string;
  status: TaskStatus;
  date: string;
  approval: boolean;
  decision: ApprovalStatus;
  category?: TaskCategory;
  cost?: number | string;
  assignee?: Assignee;
  notes?: string;
  ideaId?: number;
}

export interface ShoppingItem {
  name: string;
  price: number | string;
  url: string;
  bought: boolean;
}

export interface Room {
  name: string;
  vision: string;
  notes: string;
  dimensions: string;
  priority: Priority;
  budget: number;
  spent: number;
  tasks: Task[];
  shopping: ShoppingItem[];
  before: string[];
  after: string[];
  inspiration: string[];
  history: string[];
}

export interface Idea {
  id: number;
  room: string;
  title: string;
  minCost: number;
  maxCost: number;
  category: TaskCategory;
  instructions: string;
}

export interface CloudHead {
  rev: string;
  count: number;
}
