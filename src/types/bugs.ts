export type BugAppTarget = 'Personal Site' | 'Castale' | 'Snakebyte';
export type BugSeverity = 'Low' | 'Medium' | 'High';
export type BugStatus = 'Open' | 'Resolved';

export interface BugReport {
  id: string;
  appTarget: BugAppTarget;
  title: string;
  description: string;
  severity: BugSeverity;
  status: BugStatus;
  reporterName: string;
  pageUrl: string;
  createdAt: string;
}

export interface CreateBugReportInput {
  appTarget: BugAppTarget;
  title: string;
  description: string;
  severity: BugSeverity;
  reporterName: string;
  pageUrl: string;
}

export const BUG_APP_TARGETS: BugAppTarget[] = [
  'Personal Site',
  'Castale',
  'Snakebyte',
];

export const BUG_SEVERITIES: BugSeverity[] = ['Low', 'Medium', 'High'];
