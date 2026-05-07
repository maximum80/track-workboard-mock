export type ProjectStatus = 'active' | 'planning' | 'completed' | 'on_hold'
export type Priority = 'high' | 'medium' | 'low'
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done'
export type SkillSource = 'task' | 'assessment' | 'badge'
export type IntegrationType = 'github' | 'jira' | 'google_drive' | 'sharepoint' | 'slack' | 'track'

export interface Project {
  id: string
  name: string
  description: string
  status: ProjectStatus
  progress: number
  startDate: string
  endDate: string
  team: string[]
  tags: string[]
  priority: Priority
}

export interface SubTask {
  id: string
  taskId: string
  title: string
  completed: boolean
}

export interface Comment {
  id: string
  taskId: string
  authorName: string
  content: string
  createdAt: string
}

export interface ActivityLog {
  id: string
  taskId: string
  authorName: string
  action: string
  createdAt: string
}

export interface Task {
  id: string
  projectId: string
  title: string
  status: TaskStatus
  assignee: string
  dueDate: string
  priority: Priority
  skillTags: string[]
  description: string
  githubPR?: string
  estimatedHours?: number
  actualHours?: number
  subtasks?: SubTask[]
  comments?: Comment[]
  activityLog?: ActivityLog[]
  sprintId?: string
  storyPoints?: number
  progress?: number
}

export interface WBSItem {
  id: string
  projectId: string
  parentId?: string
  title: string
  status: TaskStatus
  assignee: string
  startDate: string
  endDate: string
  progress: number
  children?: WBSItem[]
}

export interface DailyReport {
  id: string
  date: string
  authorId: string
  projectId: string
  accomplishments: string[]
  plans: string[]
  issues: string[]
  hoursLogged: number
  skillsUsed: string[]
}

export interface SkillActivity {
  id: string
  skillName: string
  skillLevel: number
  date: string
  source: SkillSource
  taskId?: string
  projectId?: string
}

export interface Integration {
  type: IntegrationType
  connected: boolean
  data?: Record<string, unknown>
}

export interface ExternalLink {
  title: string
  url: string
  type: 'google_drive' | 'sharepoint'
}

export interface Document {
  id: string
  projectId: string
  title: string
  content: string
  parentId?: string
  createdAt: string
  updatedAt: string
  updatedBy: string
  externalLinks?: ExternalLink[]
}

export interface Sprint {
  id: string
  projectId: string
  name: string
  startDate: string
  endDate: string
  goal: string
  status: 'planning' | 'active' | 'completed'
}

export interface BurndownPoint {
  date: string
  ideal: number
  actual: number | null
}
