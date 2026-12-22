export type Lang = 'uk' | 'en';

export type TaskGroupsKey =
  | 'title'
  | 'newGroup'
  | 'emptyHint'
  | 'startAll'
  | 'stopAll'
  | 'doneAll'
  | 'restoreAll'
  | 'settings'
  | 'running'
  | 'removeFromGroup'
  | 'startTimer'
  | 'stopTimer'
  | 'allDone'
  | 'emptyGroup'
  | 'editorNew'
  | 'syncHint'
  | 'name'
  | 'namePlaceholder'
  | 'nameRequired'
  | 'color'
  | 'behaviour'
  | 'stopOthers'
  | 'stopOthersHint'
  | 'hideDone'
  | 'tasks'
  | 'fromPeriod'
  | 'selectedCount'
  | 'search'
  | 'nothingFound'
  | 'noFree'
  | 'create'
  | 'save'
  | 'delete'
  | 'deleteTitle'
  | 'deleteBody'
  | 'toGroup'
  | 'pickGroup'
  | 'allInGroups'
  | 'skipped'
  | 'expand'
  | 'collapse'
  | 'manage'
  | 'manageTitle'
  | 'manageSub'
  | 'noneInPeriod'
  | 'outsidePeriod'
  | 'hideOutside'
  | 'menu'
  | 'doneAllShort'
  | 'restoreAllShort'
  | 'addTasks'
  | 'copy'
  | 'settingsShort'
  | 'copied'
  | 'toGroupSingle'
  | 'deleteNamed'
  | 'inGroup'
  | 'stopAllShort'
  | 'progressA11y';

export type IntegrationsHubKey =
  | 'title'
  | 'cardWorksection'
  | 'cardGoogle'
  | 'cardImtechhub'
  | 'otherServices'
  | 'wsKeyHost'
  | 'wsKeyKey'
  | 'wsConnect'
  | 'wsConnectOwn'
  | 'wsReenableFixed'
  | 'wsProjects'
  | 'wsEnable'
  | 'wsDisable'
  | 'wsTargetNew'
  | 'wsTargetExisting'
  | 'wsPreviewCount'
  | 'wsLocalTasksKept'
  | 'wsConfirm'
  | 'wsPeople'
  | 'wsPeopleAuto'
  | 'wsPeopleManual'
  | 'wsPeopleUnmatched'
  | 'wsPeopleRefresh'
  | 'wsDisplay'
  | 'wsFilterAll'
  | 'wsFilterMine'
  | 'wsDefaultView'
  | 'wsViewList'
  | 'wsViewKanban'
  | 'wsViewTimeline'
  | 'wsShowInTasks'
  | 'wsShowInHome'
  | 'wsShowInCalendar'
  | 'wsCardFields'
  | 'wsWebhookActive'
  | 'wsWebhookUnavailable'
  | 'wsWebhookFailed'
  | 'wsOutboxDead'
  | 'wsRetry'
  | 'wsBadge'
  | 'wsOpenInWs'
  | 'wsLockedHint'
  | 'wsTimeLocalHint'
  | 'wsPriorityRaw'
  | 'wsReadOnlyUnmapped'
  | 'wsLocalOnly'
  | 'wsLocalOnlyFixed'
  | 'wsSending'
  | 'wsAddSubtaskWs'
  | 'wsChecklistAsComment'
  | 'wsComplete'
  | 'wsUnlink'
  | 'wsUnlinkConfirm'
  | 'wsDeletedBadge'
  | 'wsBulkSkipped'
  | 'wsConflict'
  | 'wsConflictLocal'
  | 'wsConflictRemote'
  | 'ihStatus'
  | 'ihProject'
  | 'ihProjectAuthorNote'
  | 'ihWebhookUrl'
  | 'ihCopy'
  | 'ihApiKey'
  | 'ihRecentEvents'
  | 'ihRejections'
  | 'ihOutbox'
  | 'ihRotate'
  | 'ihRotateHint'
  | 'ihRotateWindow'
  | 'ihRotateFinish'
  | 'ihRotateCancel'
  | 'ihFromEnv'
  | 'ihOldLinks'
  | 'gcalSetupGuide'
  | 'subtitle'
  | 'wsLabel'
  | 'wsKeyHint'
  | 'wsReadOnlyCard'
  | 'wsMirroredProjects'
  | 'wsNoProjects'
  | 'wsCounts'
  | 'wsPreview'
  | 'wsPreviewTruncated'
  | 'wsUnmatchedPeople'
  | 'wsPickProject'
  | 'wsNoOwnedProjects'
  | 'wsEnabledNotice'
  | 'wsDisableConfirm'
  | 'wsReconnect'
  | 'wsDisconnect'
  | 'wsDisconnectConfirm'
  | 'wsPersonNone'
  | 'wsOwnerNotMapped'
  | 'wsConflictsTitle'
  | 'wsConflictApply'
  | 'wsFieldTitle'
  | 'wsFieldDeadline'
  | 'wsFieldPriority'
  | 'wsFieldAssignee'
  | 'wsFieldStatus'
  | 'wsFieldExternalPriority'
  | 'wsFieldWsLink'
  | 'wsChecklist'
  | 'wsChecklistPlaceholder'
  | 'wsChecklistSent'
  | 'wsUnlinked'
  | 'wsCompleteHint'
  | 'wsShortcut'
  | 'wsCreateToWs'
  | 'wsCreateLocalForced'
  | 'wsMoveToWs'
  | 'wsDeleteBlocked'
  | 'wsStartLocked'
  | 'ihUnavailable'
  | 'ihConfigured'
  | 'ihNotConfigured'
  | 'ihApiUrl'
  | 'ihSave'
  | 'ihNextSecret'
  | 'ihNone'
  | 'ihOutboxCounts'
  | 'ihCopied'
  | 'ihKeySet';

export interface Translations {
  integrations: string;
  // Tabs
  tabTasks: string;
  tabFinance: string;
  tabHealth: string;
  tabOptions: string;
  tabToday: string;
  todayOverdue: string;
  todayActive: string;
  todayTracked: string;
  todayFocus: string;
  syncPushAll: string;
  syncPushAllMsg: string;
  syncPullAll: string;
  syncPullAllMsg: string;
  syncNeedsOnlineAuth: string;
  enableOnlineAfterLoginMsg: string;
  todayGreetMorning: string;
  todayGreetDay: string;
  todayGreetEvening: string;
  todayGreetNight: string;

  // Common
  cancel: string;
  delete: string;
  save: string;
  add: string;
  edit: string;
  close: string;
  create: string;
  all: string;
  yes: string;
  no: string;

  // Dates
  today: string;
  yesterday: string;
  tomorrow: string;
  months: string[];
  monthsShort: string[];
  monthsGenitive: string[];
  weekdays: string[];
  weekdaysFull: string[];

  // Priority
  priorityHigh: string;
  priorityMedium: string;
  priorityLow: string;

  // Settings
  settings: string;
  sectionSupport: string;
  sectionDev: string;
  sectionAppearance: string;
  sectionNotifications: string;
  sectionData: string;
  sectionAbout: string;
  donate: string;
  developer: string;
  bugList: string;
  // ── Ідеї та баги (app/feedback.tsx, feedback-inbox.md §10) ──
  fbTitle: string;
  fbTypeIdea: string;
  fbTypeBug: string;
  fbTabIdeas: string;
  fbTabBugs: string;
  fbNewIdea: string;
  fbNewBug: string;
  fbEditIdea: string;
  fbEditBug: string;
  fbFieldTitle: string;
  fbTitlePhIdea: string;
  fbTitlePhBug: string;
  fbFieldModule: string;
  fbFieldPlatforms: string;
  fbFieldPlatformsHint: string;
  fbAffectsMobile: string;
  fbAffectsTablet: string;
  fbAffectsWeb: string;
  fbModuleNone: string;
  fbModuleOther: string;
  fbModuleSync: string;
  fbModuleAuth: string;
  fbFieldPriority: string;
  fbFieldSeverity: string;
  fbPrioHigh: string;
  fbPrioMedium: string;
  fbPrioLow: string;
  fbSevCritical: string;
  fbSevMajor: string;
  fbSevMinor: string;
  fbFieldDescription: string;
  fbOptional: string;
  fbDescPhIdea: string;
  fbDescPhBug: string;
  fbFieldSteps: string;
  fbStepsPh: string;
  fbFieldExpected: string;
  fbExpectedPh: string;
  fbFieldActual: string;
  fbActualPh: string;
  fbFieldAttachments: string;
  fbAttachHint: string;
  fbAttachLocked: string;
  fbAddAttachment: string;
  fbRemoveAttachment: string;
  fbAttachTooMany: string;
  fbAttachBadType: string;
  fbAttachTooBig: string;
  fbAttachTotal: string;
  fbAttachCacheEvicted: string;
  fbAttachLocal: string;
  fbAttachUploaded: string;
  fbAttachFailed: string;
  fbAttachElsewhere: string;
  fbUnitMb: string;
  fbUnitKb: string;
  fbContext: string;
  fbContextHint: string;
  fbCtxPlatform: string;
  fbCtxDevice: string;
  fbCtxVersion: string;
  fbCtxOs: string;
  fbCtxScreen: string;
  fbCtxWorkspace: string;
  fbPlatformMobile: string;
  fbPlatformWeb: string;
  fbDevicePhone: string;
  fbDeviceTablet: string;
  fbDeviceDesktop: string;
  fbSave: string;
  fbSaveDraft: string;
  fbSaveAndSend: string;
  fbSend: string;
  fbRetry: string;
  fbEditAfterSent: string;
  fbRequiredMissing: string;
  fbSaveFailed: string;
  fbSendError: string;
  fbStateDraft: string;
  fbStateQueued: string;
  fbQueuedHint: string;
  fbStateSent: string;
  fbStateSentNew: string;
  fbStateInProgress: string;
  fbStateDone: string;
  fbStateRejected: string;
  fbStateFailed: string;
  fbStateUndelivered: string;
  fbStateLocalOnly: string;
  fbStateLegacy: string;
  fbStateDuplicate: string;
  fbOwnerComment: string;
  fbTaskLinked: string;
  fbForwardingOff: string;
  fbFilterAll: string;
  fbFilterOpen: string;
  fbFilterDone: string;
  fbFilterSent: string;
  fbSortNewest: string;
  fbSortOldest: string;
  fbStatOpen: string;
  fbStatDone: string;
  fbStatSent: string;
  fbEmptyIdeas: string;
  fbEmptyBugs: string;
  fbEmptyHint: string;
  fbLoadFailed: string;
  fbSelectHint: string;
  fbDoneIdea: string;
  fbDoneBug: string;
  fbMarkImplemented: string;
  fbMarkFixed: string;
  fbReopen: string;
  fbDeleteTitle: string;
  fbDeleteBody: string;
  fbCopied: string;
  bugsValue: string;
  ideas: string;
  features: string;
  theme: string;
  language: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  langUk: string;
  langEn: string;
  taskReminders: string;
  financeAlerts: string;
  sync: string;
  dataManagement: string;
  version: string;
  rateApp: string;
  sendFeedback: string;
  inDevelopment: string;
  inDevelopmentMsg: string;
  notifications: string;

  // Tasks screen
  tasks: string;
  resetAll: string;
  subtasksToday: string;
  noTasksToday: string;
  noTasksTodayHint: string;
  showAllTasks: string;
  meetings: string;
  addMeeting: string;
  active: string;
  done: string;
  noTasksForDay: string;
  noTasksAndMeetings: string;
  efficiency: string;
  calendarMode: string;
  listMode: string;
  list: string;
  calendar: string;
  filters: string;
  notes: string;
  archive: string;
  timeRecords: string;
  sortStatus: string;
  sortDeadline: string;
  sortPriority: string;
  sortNewest: string;
  sortOldest: string;
  sortAZ: string;
  dateToday: string;
  dateTomorrow: string;
  datePlus2: string;
  datePlus3: string;
  datePlus7: string;
  filtersAndSort: string;
  creationDate: string;
  status: string;
  project: string;
  allProjects: string;
  sorting: string;
  resetAllFilters: string;
  resetFilter: string;
  newTask: string;
  priority: string;
  priorityNone: string;         // "Без пріоритету"
  priorityA11y: string;         // "Пріоритет {level}"
  priorityFilterReset: string;  // "Скинути"
  noProject: string;
  timeEstimate: string;
  deadline: string;
  select: string;
  editTask: string;
  sessions: string;
  reminderDate: string;
  timeLabel: string;
  setReminder: string;
  subtasks: string;
  restore: string;
  completed: string;
  details: string;
  tracker: string;
  history: string;
  trackedTime: string;
  currentSession: string;
  timerWorkflowMissingTitle: string;
  timerWorkflowMissingMessage: string;
  startTimer: string;
  stopTimer: string;
  nothingFound: string;
  noTasks: string;
  overdueSection: string;
  voiceNote: string;
  applyFilters: string;
  addTask: string;
  addNote: string;
  tryAnotherQuery: string;
  pressToAdd: string;
  searchPlaceholder: string;
  /** Пошук усередині списку вибору (статус, проєкт). */
  pickerSearch: string;
  pickerNothingFound: string;
  taskNamePlaceholder: string;
  taskDescPlaceholder: string;
  hoursPlaceholder: string;
  minutesPlaceholder: string;
  addSubtask: string;
  deleteMeeting: string;
  cannotUndo: string;
  meetingTitle: string;
  meetingTitlePlaceholder: string;
  date: string;
  customDuration: string;
  locationPlaceholder: string;
  linkPlaceholder: string;
  meetingNotesPlaceholder: string;
  addMeetingForDay: string;
  allCompleted: string;
  allActive: string;
  allTasks: string;
  min: string;
  week: string;
  month: string;
  quarter: string;
  year: string;
  noDeadline: string;
  withoutDeadline: string;

  // Finance
  finance: string;
  balance: string;
  savings: string;
  noTransactions: string;
  income: string;
  expense: string;
  statistics: string;
  categories: string;
  piggyBanks: string;
  amountUAH: string;
  category: string;
  note: string;
  notePlaceholder: string;
  defaultCategory: string;
  icon: string;
  newCategory: string;
  /** Назва не влізла в id запису — перевіряє форма, бо сховище мовчки відкидає. */
  categoryNameTooLong: string;
  incomes: string;
  expenses: string;
  catSalary: string;
  catFreelance: string;
  catInvestments: string;
  catGift: string;
  catOther: string;
  catFood: string;
  catTransport: string;
  catEntertainment: string;
  catHealth: string;
  catUtilities: string;
  catClothing: string;
  carryover: string;
  currency: string;
  newCurrency: string;
  currencyTicker: string;
  currencySymbol: string;
  // Finance — primary currency picker
  primaryCurrency: string;
  primaryCurrencyDesc: string;
  primaryBadge: string;
  cryptoBadge: string;
  cryptoKind: string;
  fiatKind: string;
  // Finance — balance split
  balanceSplit: string;
  balanceSplitDesc: string;
  fromTransactions: string;
  addCrypto: string;
  removeCurrencyTitle: string;
  removeCurrencyMsg: string;
  remove: string;
  // Finance — others
  otherCurrencies: string;
  showAllCount: string;          // "Показати всі ({count})"
  allCurrencies: string;
  // Finance — рахунки та перекази
  account: string;
  accounts: string;
  accountCash: string;
  accountCard: string;
  accountSavings: string;
  accountDefaultName: string;      // назва рахунку, створеного міграцією
  newAccount: string;
  openingBalance: string;
  tasksScopeWeek: string;
  tasksNoDeadlineA11y: string;
  noTasksWeekTitle: string;
  noDatedTasksHint: string;
  statusLinkAskPersonalTitle: string;
  statusLinkAskPersonalBody: string;
  statusLinkAskProjectTitle: string;
  statusLinkAskProjectBody: string;
  statusLinkKeepAsIs: string;
  monthNet: string;
  totalOnAccounts: string;
  balanceBreakdown: string;
  breakdownOpening: string;
  breakdownIncome: string;
  breakdownExpense: string;
  breakdownTransfersIn: string;
  breakdownTransfersOut: string;
  breakdownFuture: string;
  breakdownBalance: string;
  openingBalanceHint: string;
  balanceWillBe: string;
  reconcileBalance: string;
  reconcileActualLabel: string;
  reconcileDelta: string;
  unassignedTxWarning: string;
  markTransferPairTitle: string;
  markTransferPairHint: string;
  markTransferPairDelete: string;
  markTransferPairKeep: string;
  selectAccount: string;
  noAccounts: string;
  noAccountsHint: string;
  accountArchived: string;
  archiveAccount: string;
  unarchiveAccount: string;
  accountCurrencyLocked: string;
  transfer: string;
  transferFrom: string;
  transferTo: string;
  transferReceived: string;        // сума, що дійшла на рахунок призначення
  transferRate: string;
  transfersNotCounted: string;
  markAsTransfer: string;
  markTransferSameCurrency: string;
  // Shared
  noGroups: string;
  noGroupsHint: string;
  createGroup: string;
  joinByCode: string;
  searchGroups: string;
  searchSections: string;
  noListsFound: string;
  noLists: string;
  pressPlusToAdd: string;
  syncingShort: string;
  participants: string;        // pluralized helper handles UA forms
  notifyMembers: string;
  notifyMembersDesc: string;
  notifyButton: string;
  notifyMessagePh: string;
  notifyThrottleMsg: string;
  notifyForegroundHint: string;
  leaveGroupTitle: string;
  leaveGroupMsg: string;
  leave: string;
  refreshCodeNow: string;
  shareCode: string;
  shareCodeDesc: string;
  joinTitle: string;
  joinDesc: string;
  joinAction: string;
  newGroupTitle: string;
  newGroupDesc: string;
  groupNamePh: string;
  newListTitle: string;
  newListType: string;
  createList: string;
  deleteListTitle: string;
  deleteListMsg: string;
  rename: string;
  renamePh: string;
  emptyListTitle: string;
  emptyListHint: string;
  showCompleted: string;        // "Показати виконані ({n})"
  hideCompleted: string;
  clearCompleted: string;
  ofPurchased: string;          // "{done} з {total} куплено"
  priorities: { high: string; medium: string; low: string };
  addPlaceholder: string;
  notePlaceholderShort: string;
  errGeneric: string;
  errCreateGroup: string;
  errCreateList: string;
  errRename: string;
  errDelete: string;
  errInvalidCode: string;
  errNotifyFailed: string;
  offlineBanner: string;
  // Format helpers
  amountWithCurrency: string;   // "СУМА ({symbol})"
  // Filter dropdown
  compactView: string;
  filterTitle: string;
  sortTitle: string;
  filterActive: string;
  filterAll: string;
  filterDone: string;
  sortPriorityShort: string;
  // Misc Shared
  qtyShort: string;
  textLabel: string;
  inGroup: string;
  edit_: string;
  close_: string;
  newCodeAction: string;
  joinCodePh: string;
  noteFullPh: string;
  notifChangesInSection: string; // "Зміни у «{name}»"
  notifChangesInGroup: string;   // "У групі зʼявились зміни"

  // Archive
  archiveEmpty: string;
  completedTasksAppear: string;
  deletePermanently: string;
  taskWillBeDeleted: string;
  clearArchive: string;
  clear: string;

  // Notes
  noNotes: string;
  untitled: string;
  titlePlaceholder: string;
  noteTextPlaceholder: string;
  justNow: string;

  // Ideas
  ideasTitle: string;
  priorityImportant: string;
  priorityNormal: string;
  prioritySomeday: string;
  statusIdea: string;
  statusImplemented: string;
  filterSent: string;
  noIdeas: string;
  pressToAddIdea: string;
  newIdea: string;
  editIdea: string;
  nameLabel: string;
  ideaPlaceholder: string;
  detailsOptional: string;
  detailsPlaceholder: string;
  priorityLabel: string;
  addIdea: string;
  deleteIdea: string;
  editAction: string;
  copyText: string;
  sendToDev: string;
  copied: string;
  copiedMsg: string;
  // Копіювання завдання як Markdown (utils/taskMarkdown.ts) і підзавдання
  copyTask: string;
  copySubtask: string;
  taskCopied: string;
  subtaskCopied: string;
  copyMdProject: string;
  copyMdSprint: string;
  copyMdStatus: string;
  copyMdDeadline: string;
  copyMdSubtasks: string;
  subtaskDuplicate: string;
  subtaskCopySuffix: string;
  // Ліміт 15 у групі списку й екран «Всі (N)»
  groupShowAll: string;          // "Всі ({count})"
  groupShowAllA11y: string;      // "Показати всі завдання групи «{name}»: {count}"
  groupEmpty: string;
  sentToDev: string;
  sendToDevLabel: string;
  ideaCount: string;
  doneCount: string;
  sentCount: string;

  // Bugs
  bugsTitle: string;
  severityCritical: string;
  severityMajor: string;
  severityMinor: string;
  sortSeverity: string;
  deleteBug: string;
  openBugs: string;
  fixedBugs: string;
  sentBugs: string;
  noFixed: string;
  noOpen: string;
  listEmpty: string;
  fixed: string;
  reopenBug: string;
  markFixed: string;
  openCount: string;
  fixedCount: string;
  totalCount: string;
  bugDescPlaceholder: string;
  bugDetailsPlaceholder: string;

  // Projects
  projects: string;
  deleteProject: string;
  projectTasksRemain: string;
  noProjects: string;
  noTasksInProject: string;
  editProject: string;
  newProject: string;
  /** Дія в пікері проєктів: така назва вже є в архіві, тож повертаємо її. */
  unarchiveProject: string;
  projectName: string;

  // Meetings screen
  meetingsTitle: string;
  meetingPickHint: string;
  noMeetings: string;
  addMeetingBtn: string;
  meetingCount: string;
  totalTimeLabel: string;
  day: string;
  spanWeek: string;
  spanMonth: string;
  spanQuarter: string;

  // Time records
  timeRecordsTitle: string;
  periodToday: string;
  periodWeek: string;
  periodMonth: string;
  periodAll: string;
  totalTime: string;
  sessionsCount: string;
  tasksCount: string;
  byHours: string;
  byDays: string;
  byWeeks: string;
  byMonths: string;
  noRecords: string;
  reset: string;

  // Time tracker
  tracking: string;
  start: string;
  stop: string;
  totalLabel: string;
  avgLabel: string;
  noRecordsYet: string;
  taskNamePlaceholder2: string;
  duration: string;
  repeat: string;
  morning: string;
  daytime: string;
  evening: string;
  night: string;

  // Health
  health: string;
  water: string;
  calories: string;
  weight: string;
  steps: string;
  pulse: string;
  sleep: string;
  mood: string;
  moodBad: string;
  moodSoSo: string;
  moodOk: string;
  moodGood: string;
  moodGreat: string;
  connected: string;
  connectTap: string;
  todayLabel: string;
  target: string;
  days7: string;
  recordedToday: string;
  lastRecord: string;
  recordWeight: string;
  goodSleep: string;
  littleLess: string;
  notEnough: string;
  recordSleep: string;
  recordPulse: string;
  noEntriesYet: string;
  bradycardia: string;
  normal: string;
  tachycardia: string;
  addWater: string;
  hrs: string;
  mins: string;
  // Health profile & personalized goals
  healthProfile: string;
  profileSub: string;
  profileHint: string;
  sexLabel: string;
  male: string;
  female: string;
  ageLabel: string;
  heightLabel: string;
  activityLabel: string;
  actSedentary: string;
  actLight: string;
  actModerate: string;
  actActive: string;
  actVeryActive: string;
  goalLabel: string;
  goalLose: string;
  goalMaintain: string;
  goalGain: string;
  saveProfile: string;
  yearsShort: string;
  // Calories balance & macros
  consumed: string;
  burned: string;
  deficit: string;
  surplus: string;
  dailyLimit: string;
  overLimit: string;
  withinLimit: string;
  protein: string;
  fats: string;
  carbs: string;
  proteinShort: string;
  macrosOptional: string;
  // BMI
  bmi: string;
  bmiUnderweight: string;
  bmiNormal: string;
  bmiOverweight: string;
  bmiObese: string;
  // Reminders
  reminders: string;
  waterReminder: string;
  sleepReminder: string;
  remindersSub: string;
  // Health hub & modules
  summary: string;
  sections: string;
  workoutsLabel: string;
  workoutsSub: string;
  nutrition: string;
  activity: string;
  sleepRecovery: string;
  bodyMetrics: string;
  prevention: string;
  dueToday: string;
  restingPulse: string;
  insights: string;
  thisWeek: string;
  back: string;
  // Body measurements
  bodyMeasurements: string;
  bodyMeasurementsSub: string;
  addBodyEntry: string;
  bodyEntryTitle: string;
  mWaist: string;
  mHips: string;
  mChest: string;
  mThigh: string;
  mBiceps: string;
  mNeck: string;
  mCalf: string;
  mBodyfat: string;
  whtr: string;
  whr: string;
  leanMass: string;
  bodyfatEst: string;
  whtrHealthy: string;
  whtrIncreased: string;
  whtrHigh: string;
  weightReminder: string;
  weightReminderBody: string;
  measurementsReminder: string;
  measurementsReminderBody: string;
  noMeasurements: string;
  perMonth: string;
  // Periods + summary page
  pDay: string;
  pWeek: string;
  pMonth: string;
  pQuarter: string;
  pYear: string;
  healthSummary: string;
  total: string;
  average: string;
  dynamics: string;
  noDataPeriod: string;
  chartBar: string;
  chartLine: string;
  chartDots: string;
  // Online / offline mode
  workMode: string;
  modeOnline: string;
  modeOffline: string;
  offlineDesc: string;
  onlineDesc: string;
  unavailableOffline: string;
  enableOnline: string;
  offlineBadge: string;
  onlineBadge: string;
  sendUnavailableOffline: string;
  // Today screen — new sections
  quickAddTask: string;
  quickAddExpense: string;
  quickAddWater: string;
  quickTimer: string;
  todayTasks: string;
  todayMeetings: string;
  todayHabits: string;
  // Prevention sub-modules
  meds: string;
  medsSub: string;
  checkups: string;
  checkupsSub: string;
  vaccines: string;
  vaccinesSub: string;
  habits: string;
  habitsSub: string;
  // Meds
  addMed: string;
  medName: string;
  medDose: string;
  medTimes: string;
  taken: string;
  takeNow: string;
  medActive: string;
  finished: string;
  adherence: string;
  // Checkups / vaccines
  addCheckup: string;
  addVaccine: string;
  title: string;
  result: string;
  nextDate: string;
  kindAnalysis: string;
  kindVisit: string;
  kindProcedure: string;
  doseNo: string;
  upcoming: string;
  past: string;
  // Habits
  addHabit: string;
  streak: string;
  daysStreak: string;
  // Report export
  exportReport: string;
  reportSub: string;

  // Data screen
  autoBackup: string;
  lastBackup: string;
  backupNow: string;
  openLastBackup: string;
  exportData: string;
  importData: string;
  clearAllData: string;
  clearAllDataSub: string;
  saving: string;
  opening: string;
  preparing: string;
  loading: string;

  // Sync
  syncTitle: string;
  waitingConnection: string;
  fetchingData: string;
  mergingData: string;
  postingData: string;
  synced: string;
  error: string;
  startSync: string;
  myDevice: string;
  otherDevice: string;
  keepMine: string;
  acceptOther: string;

  // Notifications
  notifDisabled: string;
  notifDisabledSub: string;
  pushNotifications: string;
  totalNotif: string;
  activeNotif: string;
  pastNotif: string;
  subtaskNotif: string;
  taskNotif: string;
  noNotifications: string;
  noNotifSub: string;
  deleteReminder: string;
  deleteAllReminders: string;
  deleteAll: string;
  notifGroupDaily: string;
  notifDisableConfirm: string;
  notifReenableHint: string;
  notifRecurring: string;

  // Banks
  noPiggyBanks: string;
  donePiggy: string;
  deposit: string;
  editPiggyBank: string;
  newPiggyBank: string;
  goalUAH: string;
  piggyPlaceholder: string;
  depositSign: string;
  withdrawSign: string;
  depositBtn: string;
  withdrawBtn: string;
  bankCreateTx: string;
  bankCreateTxHint: string;

  // Finance stats
  balanceTrend: string;
  currentBalance: string;
  noData: string;
  statsPeriod3Months: string;
  statsPeriodAll: string;
  statsRangeStart: string;
  statsRangeEnd: string;
  statsNow: string;
  statsByDaysWeek: string;
  statsByMonths3: string;
  statsByMonthsYear: string;
  statsCurrentMonth: string;
  statsIncomeVsExpense: string;
  statsSaved: string;
  statsQuick: string;
  statsTxCount: string;
  statsAvgPerDay: string;
  statsLargestExpense: string;
  statsByWeekday: string;
  statsByCategory: string;
  statsNoExpenses: string;
  statsNoIncome: string;
  statsOthers: string;
  statsPickRangeEnd: string;
  statsThousandsSuffix: string;
  piggyOfTotalGoal: string;
  piggySaved: string;
  piggyGoal: string;
  piggyEmptyHint: string;
  piggyRemaining: string;

  // Apple Health
  grantAccess: string;

  // Containers
  tabContainers: string;
  containers: string;
  newContainer: string;
  containerName: string;
  containerNamePlaceholder: string;
  containerLocation: string;
  containerLocationPlaceholder: string;
  noContainers: string;
  searchItems: string;
  addItem: string;
  itemName: string;
  itemNamePlaceholder: string;
  noItems: string;
  foundIn: string;
  editContainer: string;
  deleteContainer: string;
  containerItems: string;
  itemTags: string;
  itemNote: string;
  containerPickHint: string;
  // Containers v2 (ctr* — flowi-web-app/docs/specs/containers.md)
  ctrViewGrid: string;
  ctrViewPlaces: string;
  ctrAllBoxes: string;
  ctrNoPlace: string;
  ctrPlaces: string;
  ctrPlaceNew: string;
  ctrPlaceEdit: string;
  ctrPlaceName: string;
  ctrPlaceNamePlaceholder: string;
  ctrPlaceKind: string;
  ctrPlaceKindRoom: string;
  ctrPlaceKindFurniture: string;
  ctrPlaceKindShelf: string;
  ctrPlaceKindOther: string;
  ctrPlaceParent: string;
  ctrPlaceTopLevel: string;
  ctrPlaceDelete: string;
  ctrPlaceDeleteMsg: string;
  ctrPlaceTooDeep: string;
  ctrPlaceCreateHere: string;
  ctrPlacesEmpty: string;
  ctrLegacyLocation: string;
  ctrItemQty: string;
  ctrItemStatus: string;
  ctrStatusInBox: string;
  ctrStatusLent: string;
  ctrStatusDiscarded: string;
  ctrLentTo: string;
  ctrLentToPlaceholder: string;
  ctrLentAt: string;
  ctrLentCount: string;
  ctrLend: string;
  ctrReturned: string;
  ctrDiscard: string;
  ctrRestore: string;
  ctrShowDiscarded: string;
  ctrHideDiscarded: string;
  ctrEditItem: string;
  ctrNewItem: string;
  ctrLentNeedsName: string;
  ctrQtyLess: string;
  ctrQtyMore: string;
  ctrUnits: string;
  ctrItemsOne: string;
  ctrItemsFew: string;
  ctrItemsMany: string;
  ctrEmptyBox: string;
  ctrAddItemHint: string;
  ctrNewItemPlaceholder: string;
  ctrTagsPlaceholder: string;
  ctrNotePlaceholder: string;
  ctrDeleteItem: string;
  ctrDeleteItemMsg: string;
  ctrColor: string;
  ctrEmptyHint: string;
  ctrFound: string;
  ctrNothingFound: string;
  ctrNoBoxesHere: string;
  ctrReadFailed: string;
  ctrRetry: string;
  ctrPhotos: string;
  ctrPhotoAdd: string;
  ctrPhotoCamera: string;
  ctrPhotoLibrary: string;
  ctrPhotoRemove: string;
  ctrPhotoCover: string;
  ctrPhotoCoverBadge: string;
  ctrPhotoLimit: string;
  ctrPhotoPending: string;
  ctrPhotoFailed: string;
  ctrPhotoPermission: string;
  ctrPhotoUnavailable: string;
  ctrPhotoQueued: string;
  ctrScan: string;
  ctrScanHint: string;
  ctrScanTorch: string;
  ctrScanManual: string;
  ctrScanManualPlaceholder: string;
  ctrScanManualGo: string;
  ctrScanInvalidCode: string;
  ctrScanOtherWorkspace: string;
  ctrScanNotFoundOffline: string;
  ctrScanNotFound: string;
  ctrScanChecking: string;
  ctrScanForeign: string;
  ctrScanSearchAs: string;
  ctrScanPermission: string;
  ctrScanGrant: string;
  ctrScanNoCamera: string;
  ctrPrint: string;
  ctrPrintPreset: string;
  ctrPrintSmall: string;
  ctrPrintSmallHint: string;
  ctrPrintMedium: string;
  ctrPrintMediumHint: string;
  ctrPrintLarge: string;
  ctrPrintLargeHint: string;
  ctrPrintSelect: string;
  ctrPrintSelectAll: string;
  ctrPrintSelectNone: string;
  ctrPrintGo: string;
  ctrPrintNoCode: string;
  ctrPrintNoWorkspace: string;
  ctrPrintFailed: string;
  ctrPrintUnavailable: string;
  ctrQr: string;
  ctrQrCreate: string;
  ctrQrNone: string;
  ctrQrHint: string;
  ctrQrPrintOne: string;
  ctrQuickSearchPlaceholder: string;
  ctrQuickSearchOpen: string;

  // Undo toast
  undo: string;
  taskMarkedDone: string;
  taskDeleted: string;
  noteDeleted: string;
  transactionDeleted: string;
  amount: string;
  transactionEdited: string;
  editTransaction: string;

  // Auth & Account
  sectionAccount: string;
  authLogin: string;
  authRegister: string;
  authLogout: string;
  logoutConfirm: string;
  authEmail: string;
  authPassword: string;
  authPasswordRepeat: string;
  authName: string;
  authInvalidEmail: string;
  authInvalidCreds: string;
  authEmailTaken: string;
  authWeakPassword: string;
  authPasswordsMismatch: string;
  authNoAccount: string;
  authHaveAccount: string;
  authOfflineError: string;
  authNetworkError: string;
  authServerError: string;
  /** 429 від throttle, коли сервер сказав, коли повторити. {n} — хвилини. */
  authTooManyAttemptsIn: string;
  authShowPassword: string;
  authHidePassword: string;
  budgetOtherCurrenciesHint: string;
  // пункт 1: вкладка «Бюджет» — кілька місяців, збій запису/читання, валюта фільтра
  budgetShowMonth: string;
  budgetMultiMonthHint: string;
  budgetSaveFailed: string;
  budgetReadOnlyTitle: string;
  budgetReadOnlyBody: string;
  budgetPrimaryCurrencyNote: string;
  welcomeSubtitle: string;
  onlineNeedsAccount: string;
  onlineNeedsAccountMsg: string;
  sessionExpired: string;
  sessionExpiredMsg: string;

  // Workspace (§2 плану WORKSPACE_PROJECTS_PLAN.md)
  workspaceScreenTitle: string;
  workspaceSubtitle: string;
  workspaceAddressLabel: string;
  workspaceAddressPlaceholder: string;
  workspaceCheckButton: string;
  workspaceContinueButton: string;
  workspaceChecking: string;
  workspaceFirstAccountHint: string;
  workspaceErrorInvalidUrl: string;
  workspaceErrorInsecureUrl: string;
  workspaceErrorNetwork: string;
  workspaceErrorNetworkScheme: string;
  workspaceErrorServerUnavailable: string;
  workspaceErrorNotWorkspace: string;
  workspaceErrorUpdateApp: string;
  workspaceErrorUpdateServer: string;
  workspaceErrorUpdateAppTo: string;
  // rc1: екран «Оновіть застосунок» (app/update-required.tsx) і згода на аналітику
  updateRequiredTitle: string;
  updateRequiredTitleNewApp: string;
  updateRequiredBody: string;
  updateRequiredBodyNewApp: string;
  updateRequiredOpenAppStore: string;
  updateRequiredOpenPlay: string;
  updateRequiredNoStore: string;
  updateRequiredRetry: string;
  updateRequiredChecking: string;
  updateRequiredStillOutdated: string;
  updateRequiredChangeWorkspace: string;
  settingsShareStats: string;
  settingsShareStatsHint: string;
  workspaceErrorChanged: string;
  workspaceChangeLink: string;
  workspaceSwitchConfirmTitle: string;
  workspaceSwitchConfirmMsg: string;
  workspaceSwitchOutboxWarning: string;
  workspaceSwitchButton: string;
  workspaceSwitchSyncFailedTitle: string;
  workspaceSwitchSyncFailedMsg: string;
  workspaceSwitchProceedAnyway: string;
  workspaceIncompatibleTitle: string;
  workspaceCurrentLabel: string;
  authRegistrationPending: string;
  authRegistrationRejected: string;

  // Реєстрація в режимі "за погодженням"
  registrationPendingTitle: string;
  registrationPendingMsg: string;
  registrationPendingChecking: string;
  registrationPendingRejectedTitle: string;
  registrationPendingRejectedMsg: string;
  registrationPendingBack: string;
  registrationPendingCancel: string;
  registrationPendingCancelConfirm: string;

  // Адміністрування workspace
  adminWorkspaceTitle: string;
  settingsAdminWorkspace: string;
  adminRequestsSection: string;
  adminUsersSection: string;
  adminSettingsSection: string;
  adminNoRequests: string;
  adminApprove: string;
  adminReject: string;
  adminRejectReasonPrompt: string;
  adminRegistrationModeLabel: string;
  adminRegistrationModeOpen: string;
  adminRegistrationModeApproval: string;
  adminMakeAdmin: string;
  adminRevokeAdmin: string;
  adminDeactivateUser: string;
  adminActivateUser: string;
  /**
   * Мінор із ревʼю: обидві дії руйнівні й НЕ мають зворотної кнопки «Скасувати»
   * дію заднім числом (адмін втрачає доступ до цього ж екрана; деактивований
   * втрачає сесію) — підтвердження перед викликом, а не одразу після тапу.
   */
  adminConfirmRevokeAdminMsg: string;
  adminConfirmDeactivateMsg: string;
  adminYouLabel: string;
  adminInvitedByLabel: string;
  adminLastAdminError: string;
  adminCannotDeactivateSelfError: string;
  adminAlreadyDecidedError: string;
  adminEmailTakenError: string;
  adminAdminBadge: string;
  adminOffBadge: string;
  adminLoadError: string;
  adminRetry: string;
  adminActionFailedTitle: string;

  // Об'єднання локальних даних з акаунтом при вході
  mergeDataTitle: string;
  mergeDataMsg: string;
  mergeDataMerge: string;
  mergeDataUseAccount: string;

  // Sync — cloud
  later: string;
  cloudSync: string;
  syncNow: string;
  lastSyncAt: string;
  syncPending: string;
  syncError: string;
  syncConflictsCount: string;
  syncGuestHint: string;
  syncOfflineHint: string;
  syncLocalOnlyTitle: string;
  syncLocalOnlyHint: string;
  syncLocalOnlyAction: string;
  localDesktopSync: string;

  // Offline banner (read-only mode)
  offlineReadOnly: string;

  // Accessibility labels (icon-only buttons)
  a11yOptions: string;
  a11yViewMode: string;
  // RC1 a11y (S3-09): назви іконок-кнопок для VoiceOver/TalkBack
  a11yPrevMonth: string;
  a11yNextMonth: string;
  a11yClearDate: string;
  a11ySubtaskActions: string;
  a11ySaveSubtask: string;

  // Forgot / Reset password
  authForgotPassword: string;
  authForgotPasswordTitle: string;
  authSendCode: string;
  authCodeSentHint: string;
  authEnterCode: string;
  authNewPassword: string;
  authChangePasswordBtn: string;
  authCodeInvalid: string;
  authCodeExpired: string;
  authTooManyAttempts: string;

  // Account management
  accountManage: string;
  accountDisplayName: string;
  accountSaveName: string;
  accountNameSaved: string;
  accountOldPassword: string;
  accountChangePassword: string;
  accountPasswordChanged: string;
  accountDangerZone: string;
  accountDeleteAccount: string;
  accountDeleteConfirmTitle: string;
  accountDeleteConfirmMsg: string;
  accountDeletedMsg: string;
  accountDeleteConfirmPwd: string;
  accountDeleteOwnsProjectsError: string;
  accountDeleteLastAdminError: string;

  // Shared screen — invite deeplink
  shareInviteBtn: string;
  shareInviteText: string;
  // Sidebar (широкий екран) — групи й пункти повторюють веб (NAV_GROUPS)
  navGroupMain: string;
  navGroupTools: string;
  navGroupMore: string;
  navGroupWork: string;
  navGroupPersonal: string;
  navGroupDev: string;
  navTimeTracker: string;
  navBudget: string;
  navMeetings: string;
  navTime: string;
  navHealthSummary: string;

  // Порожня колонка деталі (master-detail)
  detailEmptyTitle: string;
  detailEmptyHint: string;
  noTasksMatchFilters: string;
  noTasksMatchFiltersHint: string;
  /** Готові підписи кварталів. Не шаблон: українська нумерує їх
   *  римськими, англійська арабськими, і підстановка «{n}» дала б
   *  в одній із мов беззмістовне «QIII». */
  quarters: string[];

  // Історія завдання
  historyEmpty: string;
  historyCreated: string;
  historyEdited: string;
  historyDone: string;
  historyRestored: string;
  historyTimerStart: string;
  historyTimerStop: string;
  historySubtaskAdd: string;
  historySubtaskDone: string;
  historySubtaskUndone: string;

  // Таймер завдання
  startedAtLabel: string;
  timerHint: string;
  statusLabel: string;
  reminderAtLabel: string;
  hoursShort: string;
  minutesShort: string;
  viewAllSubtasks: string;

  // Активні таймери (спільний реєстр active_timers)
  activeTimers: string;
  newTimer: string;
  noActiveTimers: string;
  noActiveTimersHint: string;
  fullscreenTimers: string;
  focusMode: string;
  exitFullscreen: string;
  startTimerAction: string;
  stopTimerAction: string;
  timerLabel: string;
  parallelTimers: string;
  /** Деталь зустрічі (components/meetings/MeetingDetail.tsx). */
  meetingNotTracked: string;
  meetingTrackedBefore: string;
  meetingTimerStart: string;
  meetingTimerStop: string;
  meetingTimerStartA11y: string;
  meetingTimerStopA11y: string;
  meetingRecordings: string;
  meetingRecordingItem: string;
  meetingRecord: string;
  meetingDaysAgo: string;
  meetingOpenLink: string;
  /** Згорнути розгорнутий список («Показати всі (N)» ↔ «Згорнути»). */
  collapseList: string;
  /** Підтвердження: тап по зустрічі, поки редагується завдання. */
  discardTaskEditTitle: string;
  discardTaskEditMsg: string;
  discardChanges: string;

  /** Витрати, що не потрапили в ліміт через іншу валюту. */
  budgetUncounted: string;

  /** Деталь проєкту. Див. utils/projectStats. */
  projectDeadline: string;
  /** Підказка формату текстового поля дати (Таймлайн проєкту — редагування дат). */
  dateInputFormatHint: string;
  /** Alert, коли текст у полі дати не парситься/поза календарними межами. */
  invalidDateInput: string;
  projectDescription: string;
  projectTasks: string;
  projectTracked: string;
  projectOverdueTasks: string;
  projectNearest: string;
  projectAddTask: string;
  projectNoTasks: string;
  projectNoTasksHint: string;
  projectGroupByLabel: string;
  projectGroupByNone: string;
  projectPickHint: string;
  projectDone: string;
  projectTimelineSpread: string;
  projectTimelineEmpty: string;

  /**
   * Спринти — іменовані пачки задач усередині проєкту (utils/sprintUtils.ts).
   * Дати (startDate/endDate) — необовʼязкові; їхні підписи — у блоці
   * статистики проєктів нижче.
   */
  sprints: string;
  sprintNew: string;
  sprintNamePlaceholder: string;
  sprintRename: string;
  sprintClose: string;
  sprintReopen: string;
  sprintClosedLabel: string;
  sprintBacklog: string;
  sprintNoSprints: string;
  sprintNoSprintsHint: string;
  sprintEmpty: string;
  sprintMoveTitle: string;
  sprintMoveHint: string;
  sprintMoveToBacklog: string;
  sprintPick: string;
  sprintNoProject: string;
  /** Поле «Спринт» у формі задачі (CONTRACT §D.3). */
  sprintField: string;
  sprintClosedSuffix: string;
  sprintForeignProject: string;
  /** Плейсхолдер рядка додавання задачі у конкретний спринт; {name} — назва спринта. */
  sprintAddTaskIn: string;
  sprintAddTaskA11y: string;
  /**
   * Статистика проєктів і спринтів (docs/specs/projects-analytics.md §8.1):
   * лічильники картки, портфель, дати спринтів, велосіті, burndown. Числа рахує
   * utils/projectStatsMetrics.ts; число завжди ПІСЛЯ двокрапки чи в {n} —
   * без форм множини.
   */
  projectInProgress: string;
  projectAssigned: string;
  projectUnassigned: string;
  projectBacklog: string;
  // пункт 6: сортування й фільтр списку проєктів
  projectSortLabel: string;
  projectSortSmart: string;
  projectSortStatus: string;
  projectSortProgress: string;
  projectSortUpdated: string;
  projectSortName: string;
  projectListFilterLabel: string;
  projectListStatusOverdue: string;
  projectListStatusActive: string;
  projectListStatusEmpty: string;
  projectListStatusDone: string;
  projectListFilterNoMatch: string;
  projectListFilterReset: string;
  projectFunnelA11y: string;
  projectFlagA11y: string;
  sprintCurrent: string;
  sprintDaysLeft: string;
  sprintLastDay: string;
  sprintOverdue: string;
  sprintOverdueDays: string;
  sprintUndated: string;
  sprintProgressA11y: string;
  sprintStartDate: string;
  sprintEndDate: string;
  sprintDatesHint: string;
  sprintDatesPartial: string;
  sprintDatesInvalid: string;
  sprintDatesOrder: string;
  sprintDatesOverlap: string;
  sprintNotDated: string;
  velocityTitle: string;
  velocityNotEnough: string;
  velocityAverage: string;
  velocityDays: string;
  velocityTasks: string;
  velocityForecast: string;
  velocitySample: string;
  velocityUndated: string;
  velocityEmpty: string;
  burndownTitle: string;
  burndownIdeal: string;
  burndownActual: string;
  burndownScope: string;
  burndownNoDoneDate: string;
  burndownCarriedIn: string;
  burndownInsufficient: string;
  burndownShow: string;
  burndownHide: string;
  portfolioKpi: string;
  portfolioProjects: string;
  portfolioTasks: string;
  portfolioCollapse: string;
  portfolioExpand: string;
  doneByWeekTitle: string;
  portfolioWeeksTotal: string;
  portfolioAvgWeekly: string;
  portfolioEarlier: string;
  openFullTaskForm: string;
  /** Секція «Зустрічі» деталі проєкту. */
  projectMeetingsPast: string;      // "Минулі ({count})"
  projectMeetingsEmpty: string;
  projectMeetingsNoUpcoming: string;

  /**
   * Аналітика проєктів: чотири графіки й Гантт. Числа рахує
   * utils/projectCharts.ts — тут лише підписи.
   *
   * Підписи навмисно не мають форм множини: українська вимагає три
   * («1 задача», «2 задачі», «5 задач»), англійська дві, і копія цього правила
   * в кожному з чотирьох графіків розійшлася б швидше, ніж хтось її помітив.
   * Тому число завжди стоїть ПІСЛЯ двокрапки — так рядок правильний для
   * будь-якого значення обома мовами.
   */
  projectAnalytics: string;
  projectAnalyticsHint: string;
  chartColumns: string;
  chartDoneWeeks: string;
  chartDeadlinesAhead: string;
  chartTimeSpent: string;
  chartWeeksSpan: string;
  chartTimerSessions: string;
  chartNoTasksInScope: string;
  chartNoSessions: string;
  chartDoneEarlier: string;
  chartDoneUndated: string;
  chartOverdueDebt: string;
  chartBeyondHorizon: string;
  chartNoDeadline: string;
  ganttLegendReal: string;
  ganttLegendEstimated: string;
  ganttLegendColor: string;
  ganttToday: string;
  ganttNothingToDraw: string;
  ganttNoStartDate: string;
  ganttHidden: string;
  ganttStartFromCreated: string;
  ganttStartExact: string;
  ganttEndDeadline: string;
  ganttEndDone: string;
  ganttEndOpen: string;
  ganttDaysShort: string;

  /** Циферблати таймера. Див. utils/timerDials. */
  dialPicker: string;
  dialDigits: string;
  dialRings: string;
  dialChrono: string;
  dialFlip: string;
  dialDots: string;
  dialArc: string;
  dialHourglass: string;
  dialOrbit: string;
  dialSegment: string;
  dialTape: string;
  /** Синхронізований типовий циферблат (timer_dial_prefs.defaultDial). */
  dialMakeDefault: string;      // "Зробити типовим"
  dialIsDefault: string;        // "Типовий"
  dialMakeDefaultHint: string;  // a11y: довге натискання робить типовим
  /** Глобальна панель активних таймерів (components/time/ActiveTimersBar). */
  timersCountOne: string;       // "{n} таймер"
  timersCountFew: string;       // "{n} таймери"
  timersCountMany: string;      // "{n} таймерів"
  activeTimersExpandA11y: string;
  timerKindTask: string;
  timerKindMeeting: string;
  timerKindAdhoc: string;
  // пункт 5: мітка таймера — проєкт замість частини доби
  timerProjectPersonal: string;

  /** Прикріплення завдання до таймера на вкладці Час. */
  attachTask: string;
  detachTask: string;
  pickTaskTitle: string;
  freeTimerHint: string;

  /** Одиниці тривалості. Див. utils/durationFormat. */
  unitHour: string;
  unitHourLong: string;
  unitMinute: string;
  txEmptyTitle: string;
  txEmptyHint: string;
  unitKcal: string;
  unitKg: string;
  unitGram: string;

  /** Підписки (регулярні платежі). Див. utils/subscriptions.ts. */
  navSubscriptions: string;
  subNew: string;
  subEditTitle: string;
  subName: string;
  subNamePlaceholder: string;
  subAmountPerCycle: string;
  subPeriod: string;
  subEvery: string;
  subNextPayment: string;
  subEndDate: string;
  subIndefinite: string;
  subSetEndDate: string;
  subReminder: string;
  subReminderDayOf: string;
  subReminder1: string;
  subReminder3: string;
  subReminder7: string;
  subColor: string;
  subNoCategory: string;
  subNoAccount: string;
  subAccountHint: string;
  subUrl: string;
  subRenew: string;
  subRenewConfirm: string;
  subRenewHint: string;
  subRenewAmount: string;
  subRenewStale: string;
  subOverdue: string;
  subArchiveAction: string;
  subArchivedChip: string;
  subEnded: string;
  subArchiveCount: string;
  subDeleteTitle: string;
  subDeleteMsg: string;
  subHistory: string;
  subHistoryEmpty: string;
  subPerMonth: string;
  subPerYear: string;
  subTotals: string;
  subEmptyTitle: string;
  subEmptyHint: string;
  subSelectHint: string;
  subInDays: string;
  subOverdueDays: string;
  subUpcoming: string;
  subUpcomingWithin: string;
  subFormInvalid: string;
  subEndBeforeNext: string;
  subProjectEmpty: string;
  subNoProjectFilter: string;
  subSaveError: string;
  subNotifBeforeTitle: string;
  subNotifBeforeBody: string;
  subNotifDueTitle: string;
  subNotifDueBody: string;
  subNotifOverdueTitle: string;
  subNotifOverdueBody: string;
  subNotifEndTitle: string;
  subNotifEndBody: string;
  // Локальні нагадування (store/notifications.ts)
  notifChannelReminders: string;
  notifTaskTitle: string;
  notifSubtaskTitle: string;
  notifMeetingTitle: string;

  // Простір проєкту (WORKSPACE_PROJECTS_PLAN.md §3)
  projectMyWork: string;
  projectBacklogNav: string;
  projectArchive: string;
  projectDiscussions: string;
  projectTeam: string;
  projectWorkload: string;
  projectNavOverview: string;
  projectNotFound: string;
  overviewHoursThisWeek: string;
  overviewUpcomingMeetings: string;
  overviewBudgetSpent: string;
  notesSortTitle: string;
  notesSearch: string;
  notesPersonal: string;
  notesSelectHint: string;
  notesNoResults: string;
  notesReadOnly: string;
  notesUnsavedTitle: string;
  notesUnsavedBody: string;
  notesEmptyError: string;
  notesSaveError: string;
  notesReadError: string;
  notesRetry: string;
  notesDeleteConfirm: string;
  noteBodyPlaceholder: string;
  timeNoEntries: string;
  projectModuleDisabled: string;
  projectBudgetOwnerOnly: string;
  projectBudgetLimit: string;
  projectBudgetTransactions: string;
  projectBudgetNoTransactions: string;
  projectSettingsInfo: string;
  projectNamePlaceholder: string;
  projectDescriptionPlaceholder: string;
  projectTemplateLabel: string;
  projectTemplateSimple: string;
  projectTemplateWork: string;
  projectSettingsModules: string;
  projectSettingsStatuses: string;
  projectStatusAdd: string;
  projectStatusSeed: string;
  projectStatusNew: string;
  statusTypeTodo: string;
  statusTypeInProgress: string;
  statusTypeDone: string;
  projectExitToPersonal: string;
  twInviteHint: string;
  twInvite: string;
  twSkipInvite: string;
  twMilestones: string;
  twMilestoneTitle: string;
  twMilestoneDate: string;
  twMilestoneTasks: string;
  twAddMilestone: string;
  twNoDeadline: string;
  twNoTasks: string;
  twSaveAvailability: string;
  projectOpeningA11y: string;
  projectReassignTitle: string;
  projectLeaveUnassigned: string;
  twTeamProgress: string;
  twCounts: string;
  twQueueReviews: string;
  twQueueBlockers: string;
  twQueueAssigned: string;
  twQueueAvailable: string;
  twAllActive: string;
  twWorkloadHint: string;
  twMyAvailability: string;
  twActiveCount: string;
  twAvgTime: string;
  twForecast: string;
  twMinutesShort: string;
  twHoursShort: string;
  twMemberAvailability: string;
  twSaveMemberAvailability: string;
  projectBackToProjects: string;
  projectBackToProjectsA11y: string;
  projectSidebarCollapse: string;
  projectSidebarExpand: string;
  projectNavGroupTasks: string;
  projectNavGroupWork: string;
  projectNavGroupTeam: string;
  projectSwitchProjectA11y: string;
  projectThemeToLight: string;
  projectThemeToDark: string;
  sprintArchive: string;
  sprintUnarchive: string;
  sprintArchivedBadge: string;
  sprintArchiveHint: string;
  sprintShowArchived: string;
  sprintArchivedCount: string;
  sprintListMenu: string;
  sprintSortStartDesc: string;
  sprintSortStartAsc: string;
  sprintSortName: string;
  sprintSortProgress: string;
  sprintStatusFilterA11y: string;
  sprintStatusAll: string;
  sprintStatusPlanned: string;
  sprintStatusActive: string;
  sprintStatusCompleted: string;
  sprintExpandAll: string;
  sprintCollapseAll: string;
  sprintNoMatch: string;
  sprintResetFilters: string;
  pbSection: string;
  pbIdeas: string;
  pbBugs: string;
  pbIdea: string;
  pbBug: string;
  pbSearch: string;
  pbAssignedToMe: string;
  pbSprint: string;
  pbAllSprints: string;
  pbNoSprint: string;
  pbAssignee: string;
  pbAll: string;
  pbUnassigned: string;
  pbPriority: string;
  pbNoPriority: string;
  pbSort: string;
  pbNewest: string;
  pbOldest: string;
  pbName: string;
  pbDoneFrom: string;
  pbDoneTo: string;
  pbResetFilters: string;
  pbNewIdea: string;
  pbNewBug: string;
  pbMoveToSprint: string;
  pbToTask: string;
  pbStartWork: string;
  pbEmpty: string;
  pbIdeaTitle: string;
  pbBugTitle: string;
  pbIdeaBody: string;
  pbBugBody: string;
  pbBugSteps: string;
  pbBugExpected: string;
  pbBugActual: string;
  pbSeverity: string;
  pbSeverityLow: string;
  pbSeverityNormal: string;
  pbSeverityHigh: string;
  pbSeverityCritical: string;
  pbStepsPrefix: string;
  pbExpectedPrefix: string;
  pbActualPrefix: string;
  pbFilters: string;
  pdSearch: string;
  pdAll: string;
  pdTopics: string;
  pdChats: string;
  pdArchive: string;
  pdTopic: string;
  pdChat: string;
  pdNew: string;
  pdEdit: string;
  pdArchiveAction: string;
  pdRestore: string;
  pdCreateTask: string;
  pdLinkedTasks: string;
  pdTitle: string;
  pdBody: string;
  pdTaskFallback: string;
  projectSwitcherTitle: string;
  projectSwitcherRecent: string;
  projectSwitcherAll: string;
  projectSwitcherEmpty: string;

  // Команда проєкту (WORKSPACE_PROJECTS_PLAN.md §4, контракт §4.2–4.3)
  projectMembersTitle: string;
  workTeams: string;
  workTeam: string;
  workTeamMembers: string;
  workTeamProjects: string;
  workTeamAudit: string;
  workTeamsEmptyTitle: string;
  workTeamsEmptyBody: string;
  workTeamCreate: string;
  workTeamNameLabel: string;
  workTeamNamePlaceholder: string;
  workTeamMembersCount: string;
  workTeamProjectsCount: string;
  workTeamArchived: string;
  workTeamOnlineOnly: string;
  workTeamLoadError: string;
  workTeamOpenA11y: string;
  workTeamRoleAdmin: string;
  workTeamRoleMember: string;
  workTeamRoleViewer: string;
  workTeamRoleHint: string;
  workTeamRoleLabel: string;
  workTeamStatusPending: string;
  workTeamPendingInvite: string;
  workTeamAccept: string;
  workTeamDecline: string;
  workTeamAccepted: string;
  workTeamRename: string;
  workTeamArchive: string;
  workTeamArchiveConfirm: string;
  workTeamDelete: string;
  workTeamDeleteConfirm: string;
  workTeamActions: string;
  workTeamInviteByEmail: string;
  workTeamInviteHint: string;
  workTeamInviteSend: string;
  workTeamInvited: string;
  workTeamEmailPlaceholder: string;
  workTeamChangeRole: string;
  workTeamRemoveMember: string;
  workTeamCancelInvite: string;
  workTeamLeave: string;
  workTeamMemberActionsA11y: string;
  workTeamRemoveConfirm: string;
  workTeamRemoveConfirmNone: string;
  workTeamLeaveConfirm: string;
  workTeamLeaveConfirmNone: string;
  workTeamKeepDirectHint: string;
  workTeamLinkProject: string;
  workTeamLinkHint: string;
  workTeamLinkNoProjects: string;
  workTeamLinkPrivateBadge: string;
  workTeamMaxRole: string;
  workTeamUnlink: string;
  workTeamUnlinkConfirm: string;
  workTeamLinked: string;
  workTeamProjectsEmpty: string;
  workTeamMyRoleInProject: string;
  workTeamAuditEmpty: string;
  workTeamAuditMore: string;
  workTeamAuditHiddenProject: string;
  workTeamAuditSomeone: string;
  workTeamAuditAffected: string;
  workTeamAuditTeamCreated: string;
  workTeamAuditTeamRenamed: string;
  workTeamAuditTeamArchived: string;
  workTeamAuditMemberInvited: string;
  workTeamAuditMemberJoined: string;
  workTeamAuditMemberDeclined: string;
  workTeamAuditMemberRoleChanged: string;
  workTeamAuditMemberRemoved: string;
  workTeamAuditMemberLeft: string;
  workTeamAuditProjectLinked: string;
  workTeamAuditProjectUnlinked: string;
  workTeamAuditLinkRoleChanged: string;
  workTeamAuditUnknown: string;
  workTeamErrNotFound: string;
  workTeamErrProjectNotFound: string;
  workTeamErrUserNotFound: string;
  workTeamErrForbidden: string;
  workTeamErrInvalidName: string;
  workTeamErrInvalidRole: string;
  workTeamErrLastAdmin: string;
  workTeamErrHasProjects: string;
  workTeamErrAlreadyMember: string;
  workTeamErrAlreadyLinked: string;
  workTeamErrProjectPrivate: string;
  workTeamErrLimit: string;
  workTeamErrOwnerCannotLeave: string;
  workTeamErrOffline: string;
  workTeamErrNetwork: string;
  workTeamErrGeneric: string;
  projectMemberSourceDirect: string;
  projectMemberSourceWorkTeam: string;
  projectMemberSourceOwner: string;
  projectMemberViaWorkTeams: string;
  projectMemberOverridden: string;
  projectMemberInherit: string;
  projectMemberInheritConfirm: string;
  projectMemberInheritGone: string;
  projectPrivacyTitle: string;
  projectPrivateOn: string;
  projectPrivateOff: string;
  projectMakePrivate: string;
  projectMakeNonPrivate: string;
  projectMakePrivateConfirm: string;
  projectMakeNonPrivateConfirm: string;
  projectPrivacyChanged: string;
  myAvailability: string;
  myAvailabilityHint: string;
  myAvailabilityWeeklyHours: string;
  myAvailabilityWorkdays: string;
  myAvailabilitySave: string;
  myAvailabilitySaved: string;
  myAvailabilityInvalidHours: string;
  myAvailabilityInvalidWorkdays: string;
  myAvailabilityNotSet: string;
  myAvailabilityTimezone: string;
  absencesTitle: string;
  absencesHint: string;
  absencesEmpty: string;
  absenceStart: string;
  absenceEnd: string;
  absenceNote: string;
  absenceAdd: string;
  absenceDelete: string;
  absenceDeleteConfirm: string;
  absenceInvalidDate: string;
  absenceInvalidRange: string;
  availabilityOnlineOnly: string;
  availabilityLoadError: string;
  availabilityErrGeneric: string;
  availStatusOk: string;
  availStatusNear: string;
  availStatusOver: string;
  availStatusUnknown: string;
  availCapacity: string;
  availAvailable: string;
  availCommitted: string;
  availPlanned: string;
  availElsewhere: string;
  availAbsent: string;
  availUnestimated: string;
  availDecimalSep: string;
  recordMoveAction: string;
  recordMoveTitle: string;
  recordMoveModeMove: string;
  recordMoveModeCopy: string;
  recordMoveModeHint: string;
  recordMoveDestination: string;
  recordMovePersonal: string;
  recordMoveNoDestinations: string;
  recordMovePreview: string;
  recordMoveLoadingPreview: string;
  recordMoveTo: string;
  recordMoveGained: string;
  recordMoveLost: string;
  recordMoveAudienceSame: string;
  recordMoveUnchanged: string;
  recordMoveFieldChanges: string;
  recordMoveCarried: string;
  recordMoveBlockers: string;
  recordMoveWarnings: string;
  recordMoveConfirmMove: string;
  recordMoveConfirmCopy: string;
  recordMoveRetry: string;
  recordMoveBack: string;
  recordMoveDoneMove: string;
  recordMoveDoneCopy: string;
  recordMoveNeedsConnection: string;
  recordMovePendingSync: string;
  recordMoveUnknownOutcome: string;
  recordMoveRevisionConflict: string;
  recordMoveError: string;
  recordMoveErrNotFound: string;
  recordMoveErrNotMovable: string;
  recordMoveErrInvalid: string;
  recordMoveBlockerNoSourceDelete: string;
  recordMoveBlockerNoDestCreate: string;
  recordMoveBlockerIntegration: string;
  recordMoveBlockerResultFiles: string;
  recordMoveBlockerOthersComments: string;
  recordMoveBlockerDestConflict: string;
  recordMoveBlockerQuota: string;
  recordMoveBlockerSameSpace: string;
  recordMoveBlockerUnknown: string;
  recordMoveWarnCommentAuthors: string;
  recordMoveWarnUnknown: string;
  recordMoveReasonNotMember: string;
  recordMoveReasonOtherSpace: string;
  recordMoveReasonRemapped: string;
  recordMoveReasonUnknown: string;
  recordMoveFieldCleared: string;
  recordMoveFieldChanged: string;
  recordMoveFieldAssignee: string;
  recordMoveFieldReviewer: string;
  recordMoveFieldBlockedBy: string;
  recordMoveFieldReviewState: string;
  recordMoveFieldDependencies: string;
  recordMoveFieldColumn: string;
  recordMoveFieldSprint: string;
  recordMoveFieldMilestone: string;
  recordMoveFieldClient: string;
  recordMoveFieldProject: string;
  recordMoveFieldResultFiles: string;
  twProjectPlanHours: string;
  twAvailabilityTitle: string;
  projectMembersYou: string;
  projectMembersCount: string;
  roleOwner: string;
  roleMember: string;
  roleViewer: string;
  projectMembersChangeRole: string;
  projectMembersRemove: string;
  projectMembersRemoveConfirm: string;
  projectMembersLeave: string;
  projectMembersLeaveConfirm: string;
  projectMembersLeaveUnsyncedWarning: string;
  projectMembersOwnerCannotLeave: string;
  projectMembersTransferOwnership: string;
  projectMembersTransferOwnershipHint: string;
  projectMembersTransferOwnershipConfirm: string;
  projectMembersTransferOwnershipNoMembers: string;
  projectMembersInviteMaxUses: string;
  projectMembersInviteMaxUsesUnlimited: string;
  projectMembersInvitedBy: string;
  projectMembersInviteSection: string;
  projectMembersCreateLink: string;
  projectMembersLinkRole: string;
  projectMembersLinkExpiry: string;
  projectMembersExpiry24h: string;
  projectMembersExpiry7d: string;
  projectMembersExpiry30d: string;
  projectMembersLinkCreated: string;
  projectMembersShareLink: string;
  projectMembersCopyLink: string;
  projectMembersLinkCopied: string;
  projectMembersActiveLinks: string;
  projectMembersRevokeLink: string;
  projectMembersRevokeConfirm: string;
  projectMembersInviteByEmail: string;
  projectMembersEmailPlaceholder: string;
  projectMembersSendInvite: string;
  projectMembersEmailInviteSent: string;
  projectMembersEmailUserNotFound: string;
  projectMembersEmailAlreadyMember: string;
  projectSettingsMembersRow: string;
  projectMembersError: string;
  projectMembersOfflineHint: string;

  // Коментарі та @згадки (§4.4)
  commentsTitle: string;
  commentsEmpty: string;
  commentsPlaceholder: string;
  commentsSend: string;
  commentsEdited: string;
  commentsEditAction: string;
  commentsDeleteAction: string;
  commentsDeleteConfirm: string;
  commentsSaveEdit: string;
  commentsCancelEdit: string;
  // Модерація коментарів (App Review 1.2): скарга й блокування автора
  commentsReportAction: string;
  commentsBlockAction: string;
  commentsReportTitle: string;
  commentsReportMessage: string;
  commentsReportReasonSpam: string;
  commentsReportReasonAbuse: string;
  commentsReportReasonInappropriate: string;
  commentsReportReasonOther: string;
  commentsReportSent: string;
  commentsReportFailed: string;
  commentsReportBugTitle: string;
  commentsBlockTitle: string;
  commentsBlockMessage: string;
  commentsBlockOwnerHint: string;
  commentsBlockDone: string;
  commentsHiddenBlocked: string;
  commentsShowHidden: string;
  commentsHideHidden: string;
  commentsUnblockAction: string;
  blockedUsersTitle: string;
  blockedUsersEmpty: string;
  blockedUsersPick: string;
  blockedUsersUnblockConfirm: string;
  blockedUsersUnblockMessage: string;

  // Стрічка активності проєкту (§4.6)
  projectActivityTitle: string;
  projectActivityEmpty: string;
  projectActivityError: string;
  projectActivityShowAll: string;
  projectActivityLoadMore: string;
  projectActivityCreated: string;      // "{actor} створив(ла) «{title}»"
  projectActivityUpdated: string;      // "{actor} оновив(ла) «{title}»"
  projectActivityDeleted: string;      // "{actor} видалив(ла) «{title}»"
  projectActivityStatusChanged: string; // "{actor} змінив(ла) статус «{title}»: {from} → {to}"
  projectActivityAssigned: string;     // "{actor} призначив(ла) виконавця у «{title}»"
  projectActivityCommented: string;    // "{actor} прокоментував(ла) «{title}»"
  projectActivityMemberJoined: string; // "{actor} приєднався(лася) до проєкту"
  projectActivityMemberLeft: string;   // "{actor} покинув(ла) проєкт"
  projectActivityRoleChanged: string;  // "{actor} змінив(ла) роль"
  projectActivityUnknownActor: string;

  // Запрошення — deep link ftrackingapp://invite (контракт §4.3)
  inviteScreenTitle: string;
  inviteLoading: string;
  inviteCheckingWorkspace: string;
  inviteSwitchWorkspaceTitle: string;
  inviteSwitchWorkspaceMsg: string;
  inviteSwitchWorkspaceConfirm: string;
  // rc1 deep links (docs/release-rc1/deeplinks.md)
  deepLinkOpening: string;
  deepLinkSwitchTitle: string;
  deepLinkSwitchBody: string;
  deepLinkSwitchConfirm: string;
  noAccessTitle: string;
  noAccessBody: string;
  noAccessHome: string;
  inviteWorkspaceUnreachable: string;
  inviteInvalid: string;
  inviteExpired: string;
  inviteInvitedByLabel: string;
  inviteExpiresLabel: string;
  inviteJoinButton: string;
  inviteJoining: string;
  inviteAlreadyMember: string;
  inviteJoinedTitle: string;
  inviteJoinedOpenProject: string;
  inviteLoginButton: string;
  inviteRegisterButton: string;
  inviteGuestHint: string;
  inviteNetworkError: string;
  inviteConfirmWorkspaceTitle: string;
  inviteConfirmWorkspaceMsg: string;
  inviteConfirmWorkspaceButton: string;
  registerInvitedTitle: string;
  registerInvitedMsg: string;
  /**
   * Контракт §2.4: `400 invite_invalid` / `410 invite_expired` на
   * `POST /auth/register/` — сервер не зареєстрував акаунт узагалі (не лише
   * «запрошення не додалось»), клієнт пропонує продовжити реєстрацію БЕЗ
   * `invite_token`, повторивши запит без цього поля (мінор із ревʼю).
   */
  registerInviteBrokenTitle: string;
  registerInviteInvalidMsg: string;
  registerInviteExpiredMsg: string;
  registerContinueWithoutInvite: string;

  // Виконавець завдання (§4.5)
  taskAssignee: string;
  taskAssigneeUnassigned: string;
  taskAssigneeMe: string;

  // Роль-обмежений режим перегляду (viewer, контракт §4.1)
  viewerReadOnlyNotice: string;

  // ─── Бюджет (було utils/budgetStrings.ts) ────────────────────────────────────
  budgetSpentCaps: string;
  budgetBudgetCaps: string;
  budgetLeft: string;
  budgetOutsideLimits: string;
  budgetScopeAll: string;
  budgetScopePersonal: string;
  budgetScopeProject: string;
  budgetScopeLabel: string;
  budgetEmptyTitle: string;
  budgetEmptyBody: string;
  budgetAddManually: string;
  budgetTapHint: string;
  budgetTapRowHint: string;
  budgetMonthlyForecast: string;
  budgetActuallySpent: string;
  budgetPlannedFor: string;
  budgetNewCategory: string;
  budgetName: string;
  budgetNamePlaceholder: string;
  budgetIcon: string;
  budgetAddCategory: string;
  budgetDeleteTitle: string;
  budgetDeleteMsg: string;
  budgetDeleteAction: string;
  budgetErrorExists: string;
  /** `{max}` — MAX_BUDGET_ID_LENGTH; підставляє екран, щоб словник не залежав від utils. */
  budgetErrorTooLong: string;
  budgetUnsyncableRow: string;

  // ─── Нотатки (було utils/notesStrings.ts) ────────────────────────────────────
  notesPreview: string;
  notesEditText: string;
  notesPin: string;
  notesUnpin: string;
  notesPinned: string;
  notesTagsLabel: string;
  notesTagsPlaceholder: string;
  notesTagsAll: string;
  notesLinkTask: string;
  notesLinkMeeting: string;
  notesLinkNone: string;
  notesLinkLost: string;
  notesCreateTask: string;
  notesTaskCreated: string;
  notesTaskCreateError: string;
  notesChecklist: string;
  notesEmptyBody: string;
  notesMarkdownHint: string;
  // ─── Нотатки: доробка (швидкий запис, перетворення, архів, вкладення) ───
  notesViewList: string;
  notesViewGrid: string;
  notesArchiveFilter: string;
  notesArchive: string;
  notesUnarchive: string;
  notesArchived: string;
  notesNoArchived: string;
  notesMove: string;
  notesMoveTitle: string;
  notesMoveError: string;
  notesMore: string;
  notesToTask: string;
  notesToMeeting: string;
  notesExpand: string;
  notesCaptureTitle: string;
  notesCapturePlaceholder: string;
  notesSaving: string;
  notesSaved: string;
  notesSaveFailed: string;
  notesFormatChecklist: string;
  notesFormatBullet: string;
  notesFormatHeading: string;
  notesFormatBold: string;
  notesFormatTag: string;
  notesFormatDone: string;
  notesAttach: string;
  notesAttachments: string;
  notesAttachPhoto: string;
  notesAttachCamera: string;
  notesAttachFile: string;
  notesAttachError: string;
  notesAttachTooLarge: string;
  notesAttachQuota: string;
  notesAttachOffline: string;
  notesAttachNotSynced: string;
  notesAttachOpenError: string;
  notesAttachDeleteConfirm: string;
  notesAttachUploading: string;
  notesConvertTaskTitle: string;
  notesConvertMeetingTitle: string;
  notesConvertCreateTask: string;
  notesConvertCreateMeeting: string;
  notesConvertSubtasks: string;
  notesConvertAgenda: string;
  notesConvertDescription: string;
  notesConvertMeetingNotes: string;
  notesConvertNoDeadline: string;
  notesConvertNextWeek: string;
  notesConvertNoPriority: string;
  notesConvertDate: string;
  notesConvertTime: string;
  notesConvertDuration: string;
  notesConvertInvalidDate: string;
  notesConvertTitleRequired: string;
  notesConvertError: string;
  notesConvertTaskDone: string;
  notesConvertMeetingDone: string;
  notesConvertProject: string;
  notesConvertNoteStays: string;
  notesDetails: string;
  notesOpenLinked: string;
  /** Секція «Нотатки» в деталі задачі/зустрічі (повʼязані нотатки). */
  notesLinkedTitle: string;
  notesAddLinked: string;
  notesLinkedEmpty: string;
  notesLinkedOpenA11y: string;
  notesFilterLabel: string;

  // ─── Оплата підписки (було PAY_LABELS в UpcomingPaymentsCard) ────────────────
  payAction: string;
  payTitle: string;
  payAmount: string;
  payHint: string;
  payNoAccount: string;
  payConfirm: string;
  payStale: string;
  payTxFailed: string;
  payAccountLabel: string;
  payPrice: string;
  payCharged: string;
  payChargedHint: string;
  payChargedInvalid: string;
  paySummary: string;
  paySummaryNoAccount: string;
  payNoAccounts: string;
  subHistoryCharged: string;

  // ─── Модулі інтерфейсу (було moduleText() в store/ui-preferences.ts) ─────────
  modulesTitle: string;
  modulesSubtitle: string;
  integrationsModuleHint: string;
  modulesSystemNote: string;
  modulesDisabledTitle: string;
  modulesDisabledBody: string;
  modulesOpenSettings: string;
  modulesSettingsRow: string;
  modulesDashboardEmptyTitle: string;
  modulesDashboardEmptyBody: string;

  // ─── «Дані не прочитались» (було TEXT в components/finance/LoadErrorNotice) ──
  loadErrorTitle: string;
  loadErrorBody: string;
  loadErrorRetry: string;
  healthReminderOff: string;
  healthReminderOffSub: string;
  healthNoticeSettings: string;
  hkSyncing: string;
  hkManual: string;
  hkDenied: string;
  hkGrant: string;
  hkFailed: string;

  // ─── Екран «Час» ─────────────────────────────────────────────────────────────
  timeAverageTask: string;
  timeProjectBreakdown: string;
  timeMoreProjects: string;
  timePeriodGroup: string;
  timeModeGroup: string;
  timeGroupingList: string;
  timeGroupingProject: string;
  timeSortDateDesc: string;
  timeSortDateAsc: string;
  timeSortDurationDesc: string;
  timeSortDurationAsc: string;
  timeByProjectSuffix: string;
  timeEmptyHint: string;
  timeAddEntry: string;
  timeEditEntry: string;
  timeNewEntry: string;
  timeEntryTaskLabel: string;
  timeEntryTaskPlaceholder: string;
  timeEntryDateLabel: string;
  timeEntryDatePlaceholder: string;
  timeEntryNotePlaceholder: string;
  timeEntryErrorTask: string;
  timeEntryErrorDuration: string;
  timeEntryErrorDate: string;
  timeDeleteEntryA11y: string;

  // ─── Черга «Перевір N записів» (було ANOMALY_LABEL в utils/timeAnomalies.ts) ─
  anomalyLong: string;
  anomalyMidnight: string;
  anomalyOutlier: string;
  anomalyShort: string;
  anomalyCheckTitle: string;
  anomalyRecordOne: string;
  anomalyRecordFew: string;
  anomalyRecordMany: string;
  anomalyTrimTo: string;
  anomalyMarkNormal: string;
  anomalyShowMore: string;
  // пункт 4: облік часу — звичайна сесія, виділення аномалій у списку, швидка правка
  timeTypicalSession: string;
  timeRowOutlier: string;
  timeRowAnomalyA11y: string;
  timeEntryStartLabel: string;
  timeEntryEndLabel: string;
  timeEntryNextDay: string;
  timeEntryClockPlaceholder: string;
  timeEntryErrorStart: string;
  timeEntryErrorEnd: string;
  timeEntryProjectLabel: string;
  timeEntryPersonal: string;
  timeEntryProjectLocked: string;
  timeEntryNoTask: string;
  timeEntrySearchTask: string;
  timeEntryPickTask: string;
  timeEntryNoTasksFound: string;

  // ─── Вкладки розділу «Здоровʼя» ──────────────────────────────────────────────
  healthTabOverview: string;
  healthTabActivity: string;
  healthTabBody: string;
  healthReadFailed: string;
  healthUpdatedAt: string;
  /** Третя метрика калорій — той самий підпис, що у вебі (не «дефіцит/профіцит»). */
  calRemaining: string;
  // ─── Центр сповіщень (app/notifications.tsx, app/settings-notifications.tsx) ─
  ncTabInbox: string;
  ncTabReminders: string;
  ncFilterAll: string;
  ncFilterUnread: string;
  ncMarkAllRead: string;
  ncMarkRead: string;
  ncArchive: string;
  ncOpenSettings: string;
  ncEmptyTitle: string;
  ncEmptySub: string;
  ncEmptyUnreadTitle: string;
  ncOffline: string;
  ncUnavailable: string;
  ncLoadFailed: string;
  ncRetry: string;
  ncLoadMore: string;
  ncUnreadCount: string;
  ncBadgeA11y: string;
  ncUnreadA11y: string;
  ncJustNow: string;
  ncMinutesAgo: string;
  ncHoursAgo: string;
  ncYesterday: string;
  ncCollapsedMore: string;
  ncHiddenByModules: string;
  ncLocalRemindersToggle: string;
  ncLocalRemindersHint: string;
  ncServerRemindersHint: string;
  ncSettingsTitle: string;
  ncSettingsIntro: string;
  ncMaster: string;
  ncMasterSub: string;
  ncPushMaster: string;
  ncPushMasterSub: string;
  ncEmailMaster: string;
  ncChannelInApp: string;
  ncChannelPush: string;
  ncChannelEmail: string;
  ncMatrixTitle: string;
  ncShowEvents: string;
  ncHideEvents: string;
  ncCustomized: string;
  ncResetEvent: string;
  ncChannelA11y: string;
  ncQuietHours: string;
  ncQuietHoursSub: string;
  ncQuietFrom: string;
  ncQuietTo: string;
  ncEarlier: string;
  ncLater: string;
  ncTimezone: string;
  ncMeetingLead: string;
  ncMinutesBefore: string;
  ncSaveFailed: string;
  ncSettingsOffline: string;
  ncNoEvents: string;
  ncCatTasksProjects: string;
  ncCatMeetingsFinance: string;
  ncCatTrainingHealth: string;
  ncCatSystem: string;
  ncEvTaskAssigned: string;
  ncEvTaskStatusChanged: string;
  ncEvTaskMentioned: string;
  ncEvTaskCommented: string;
  ncEvTaskDeadlineSoon: string;
  ncEvTaskOverdue: string;
  ncEvTaskReminder: string;
  ncEvSprintStarted: string;
  ncEvSprintClosed: string;
  ncEvProjectInvite: string;
  ncEvMeetingReminder: string;
  ncEvSubscriptionDue: string;
  ncEvBudgetExceeded: string;
  ncEvBalanceForecast: string;
  ncEvWorkoutAssigned: string;
  ncEvWorkoutToday: string;
  ncEvQuestClosed: string;
  ncEvStreakAtRisk: string;
  ncEvMeasurement: string;
  ncEvFeedback: string;
  ncEvRegistration: string;
  // ── Групи тренувань (training-module.md, мобільний клієнт) — префікс tg ──
  menuInviteLabel: string;
  menuUpdatedLabel: string;
  menuFeedbackLabel: string;
  menuReviewedLabel: string;
  menuNavLabel: string;
  projectMembersEmailDeliveryFailed: string;
  // ── Групи тренувань (training-module.md, мобільний клієнт) — префікс tg ──
  tgNavLabel: string;
  tgTitle: string;
  tgGroupsButton: string;
  tgPersonalProgramsTab: string;
  tgEmptyTitle: string;
  tgEmptyBody: string;
  tgCreateGroup: string;
  tgJoinGroup: string;
  tgRoleCoach: string;
  tgRoleMember: string;
  tgMembersCount: string;
  tgGroupName: string;
  tgGroupNamePlaceholder: string;
  tgGroupDescription: string;
  tgGroupDescriptionPlaceholder: string;
  tgColor: string;
  tgTimezone: string;
  tgWeekStart: string;
  tgWeekStartMon: string;
  tgWeekStartSun: string;
  tgCreate: string;
  tgOfflineNotice: string;
  tgOnlineOnly: string;
  tgErrorGeneric: string;
  tgGroupGone: string;
  tgInviteCodeLabel: string;
  tgInviteCodePlaceholder: string;
  tgInviteCheck: string;
  tgInviteJoin: string;
  tgInviteInvalid: string;
  tgInviteExpired: string;
  tgInviteTo: string;
  tgInviteAs: string;
  tgInviteFrom: string;
  tgAlreadyMember: string;
  tgInviteOtherWorkspace: string;
  tgJoined: string;
  tgOpenGroup: string;
  tgTodaySession: string;
  tgRestDay: string;
  tgNextSession: string;
  tgNoPlan: string;
  tgNoPlanCoach: string;
  tgStart: string;
  tgContinue: string;
  tgView: string;
  tgExercisesCount: string;
  tgStatusPlanned: string;
  tgStatusCompleted: string;
  tgStatusPartial: string;
  tgStatusSkipped: string;
  tgStatusMissed: string;
  tgThisWeek: string;
  tgStreak: string;
  tgStreakDays: string;
  tgXpTotal: string;
  tgMultiplier: string;
  tgLeaderboard: string;
  tgSeeAll: string;
  tgQuests: string;
  tgActiveQuests: string;
  tgNoQuests: string;
  tgPrograms: string;
  tgMembers: string;
  tgExercises: string;
  tgInvite: string;
  tgLeaveGroup: string;
  tgLeaveConfirm: string;
  tgDeleteGroup: string;
  tgDeleteGroupConfirm: string;
  tgLastCoach: string;
  tgSyncPending: string;
  tgRejected: string;
  tgNewProgram: string;
  tgNoPrograms: string;
  tgNoProgramsMember: string;
  tgImportProgram: string;
  tgImportExercises: string;
  tgImportedExercises: string;
  tgNothingToImport: string;
  tgWeeks: string;
  tgDaysPerWeek: string;
  tgProgramName: string;
  tgWeekCount: string;
  tgNotes: string;
  tgWeekTemplate: string;
  tgRestDayShort: string;
  tgDayTitle: string;
  tgDayTitlePlaceholder: string;
  tgEstimatedMin: string;
  tgAddExercise: string;
  tgSets: string;
  tgReps: string;
  tgWeightKg: string;
  tgRestSec: string;
  tgRpe: string;
  tgProgression: string;
  tgProgNone: string;
  tgProgLinearWeight: string;
  tgProgLinearReps: string;
  tgProgPercent: string;
  tgStepKg: string;
  tgStepReps: string;
  tgPercent: string;
  tgEveryWeeks: string;
  tgCapKg: string;
  tgCapReps: string;
  tgPreview: string;
  tgWeekN: string;
  tgRemoveDay: string;
  tgMoveUp: string;
  tgMoveDown: string;
  tgRemove: string;
  tgProgramInvalidName: string;
  tgProgramInvalidDays: string;
  tgAssign: string;
  tgAssignTitle: string;
  tgStartDate: string;
  tgSelectMembers: string;
  tgSelectAll: string;
  tgAssignDone: string;
  tgAssignAlready: string;
  tgAssignSessions: string;
  tgAssignments: string;
  tgRevoke: string;
  tgRevokeConfirm: string;
  tgReexpand: string;
  tgReexpandHint: string;
  tgSaveFirst: string;
  tgDeleteProgram: string;
  tgDeleteProgramConfirm: string;
  tgExerciseName: string;
  tgMuscleGroup: string;
  tgNewExercise: string;
  tgNoExercises: string;
  tgPickExercise: string;
  tgDateInvalid: string;
  tgSetN: string;
  tgRestTimer: string;
  tgSkipRest: string;
  tgAddRest: string;
  tgFinish: string;
  tgSkipSession: string;
  tgSkipConfirm: string;
  tgFinishTitle: string;
  tgDurationMin: string;
  tgCalories: string;
  tgMemberNote: string;
  tgFinishPartial: string;
  tgXpEstimate: string;
  tgSessionNotFound: string;
  tgSetDone: string;
  tgSetNotDone: string;
  tgVolume: string;
  tgElapsed: string;
  tgCoachNote: string;
  tgNewQuest: string;
  tgQuestTitle: string;
  tgQuestMeasurable: string;
  tgQuestCheckbox: string;
  tgMetric: string;
  tgTarget: string;
  tgDueDate: string;
  tgXpReward: string;
  tgPhotoRequired: string;
  tgHealthMetricHint: string;
  tgMarkDone: string;
  tgUndo: string;
  tgAddPhoto: string;
  tgPhotoAttached: string;
  tgPhotoLocalHint: string;
  tgPhotoUnavailable: string;
  tgRecompute: string;
  tgAllMembers: string;
  tgQuestAuto: string;
  tgArchive: string;
  tgMetricSessionCount: string;
  tgMetricWorkoutMinutes: string;
  tgMetricDistance: string;
  tgMetricVolume: string;
  tgMetricSteps: string;
  tgMetricSleep: string;
  tgMetricWeightDelta: string;
  tgUnitSessions: string;
  tgUnitMinutes: string;
  tgUnitKm: string;
  tgUnitKg: string;
  tgUnitSteps: string;
  tgUnitHours: string;
  tgQuestInvalid: string;
  tgDoneCount: string;
  tgPeriodWeek: string;
  tgPeriodAll: string;
  tgYou: string;
  tgYourPlace: string;
  tgSessionsShort: string;
  tgNoLeaderboard: string;
  tgPrevWeek: string;
  tgNextWeek: string;
  tgInviteLink: string;
  tgInviteByEmail: string;
  tgEmail: string;
  tgCreateLink: string;
  tgLinkCreated: string;
  tgShare: string;
  tgCopy: string;
  tgCopied: string;
  tgExpiresIn: string;
  tgHours24: string;
  tgDays7: string;
  tgDays30: string;
  tgActiveInvites: string;
  tgInviteUses: string;
  tgUserNotFound: string;
  tgMemberAdded: string;
  tgAlreadyInGroup: string;
  tgMakeCoach: string;
  tgMakeMember: string;
  tgRemoveMember: string;
  tgRemoveMemberConfirm: string;
  tgWeekXp: string;
  tgNoMembers: string;
  tgMemberHistory: string;
  tgNoLogs: string;
  tgQuestProgress: string;
  tgSaveNote: string;
  tgNotePlaceholder: string;
  tgPrivacyNote: string;
  tgSelectMember: string;
  tgMemberNoteLabel: string;
  tgMinutesShort: string;
  tgOpenSession: string;
  tgGroupBadge: string;
  // ── Фінанси: розділ із вкладками (finance-revamp.md) — префікс fin ──
  finTabOverview: string;
  finTabTransactions: string;
  finTabReports: string;
  finTabBudget: string;
  finTabSubscriptions: string;
  finTabAccounts: string;
  finTabsLabel: string;
  finFilterPeriod: string;
  finFilterCurrency: string;
  finFilterButton: string;
  finPeriodPrev: string;
  finPeriodNext: string;
  finPresetMonth: string;
  finPresetPrevMonth: string;
  finPresetQuarter: string;
  finPresetYear: string;
  finPresetCustom: string;
  finCustomFrom: string;
  finCustomTo: string;
  finApply: string;
  finFactTitle: string;
  finInflow: string;
  finOutflow: string;
  finOpening: string;
  finClosing: string;
  finBalanceAllScopes: string;
  finForecastTitle: string;
  finForecast30: string;
  finForecast90: string;
  finForecastOn: string;
  finAvgVariable: string;
  finForecastThin: string;
  finForecastAllScope: string;
  finForecastEvents: string;
  finSourceSubscription: string;
  finSourceIncome: string;
  finSourcePlanned: string;
  finEventVariable: string;
  finOverdue: string;
  finShortfallTitle: string;
  finShortfallBiggest: string;
  finViewForecast: string;
  finEditSubscriptions: string;
  finOnAccounts: string;
  finNoAccountsInCurrency: string;
  finUnassignedHint: string;
  finPlannedHint: string;
  finNoData: string;
  finPnlTitle: string;
  finIncome: string;
  finFixed: string;
  finVariable: string;
  finNet: string;
  finSavingsRate: string;
  finPp: string;
  finVsPrev: string;
  finVsAvg: string;
  finTransfersExcluded: string;
  finOtherCurrencies: string;
  finStructure: string;
  finCostAll: string;
  finCostFixed: string;
  finCostVariable: string;
  finNoCategory: string;
  finUnclassified: string;
  finAssign: string;
  finGroupHousing: string;
  finGroupFood: string;
  finGroupTransport: string;
  finGroupHealth: string;
  finGroupEntertainment: string;
  finGroupServices: string;
  finGroupEducation: string;
  finGroupClothing: string;
  finGroupPets: string;
  finGroupTaxes: string;
  finGroupDebt: string;
  finGroupSalary: string;
  finGroupBusiness: string;
  finGroupInvestments: string;
  finGroupGifts: string;
  finGroupOther: string;
  finCatGroup: string;
  finCatCost: string;
  finCatMetaHint: string;
  finArchivedAccounts: string;
  finOpenBanks: string;
  finRecurringPayments: string;
  finRecurringIncomes: string;
  finRiNew: string;
  finRiEdit: string;
  finRiEmpty: string;
  finRiName: string;
  finRiNamePlaceholder: string;
  finRiEvery: string;
  finRiNext: string;
  finRiNoAccount: string;
  finRiInvalid: string;
  finRiArchive: string;
  finRiRestore: string;
  finRiDelete: string;
  finRiDeleteConfirm: string;
  finRiSaveFailed: string;
  finRiReceived: string;
  finRiReceiveTitle: string;
  finRiReceiveHint: string;
  finRiDefaultCategory: string;
  finRiStale: string;
  finBudgetByMonth: string;
  finBudgetMonthsHint: string;
  finProjectAddTx: string;
  finProjectTxTitle: string;
  finProjectIncomeTitle: string;
  finProjectNoIncome: string;
  finProjectNet: string;
  finProjectNeedAccount: string;
  finProjectSaveFailed: string;
  finProjectUncounted: string;
  finProjectInvalid: string;
  // ─── hauto*: автоматичні дані здоровʼя (HealthKit / Health Connect) ───
  hautoPulseRest: string;
  hautoPulseRestNote: string;
  hautoPulseRestNoteManual: string;
  hautoPulseRestEmpty: string;
  hautoPulseAvg: string;
  hautoPulseAvgNote: string;
  hautoSleepQuality: string;
  hautoSleepQualityByDuration: string;
  hautoSleepQualityByPhases: string;
  hautoSleepNoPhases: string;
  hautoSleepPhases: string;
  hautoSleepDeep: string;
  hautoSleepRem: string;
  hautoSleepLight: string;
  hautoSleepAwake: string;
  hautoSpo2: string;
  hautoDistance: string;
  hautoBpm: string;
  hautoKm: string;
  hautoKg: string;
  hautoKcal: string;
  hautoMin: string;
  hautoActiveKcal: string;
  hautoActiveCalories: string;
  hautoFlights: string;
  hautoHrAvgShort: string;
  hautoHrMin: string;
  hautoHrMax: string;
  hautoHrRest: string;
  hautoLast24h: string;
  hautoWeek: string;
  hautoWorkouts30: string;
  hautoWeightMeasuredAt: string;
  hautoWeightCleanup: string;
  hautoReadFailedBody: string;
  hautoNotAvailable: string;
  hautoNotAvailableIos: string;
  hautoNotAvailableAndroid: string;
  hautoNotAvailableOther: string;
  hautoInstallHc: string;
  hautoConnectTitle: string;
  hautoConnectBody: string;
  hautoOpenSettings: string;
  hautoWip: string;
  hautoSyncing: string;
  hautoDenied: string;
  hautoFailed: string;
  // ── Хвости хвиль: події сповіщень тренувань/звернень, історія здоров'я, нагадування тренувань (tl*) ──
  tlEvTrainingInvite: string;
  tlEvTrainingProgramAssigned: string;
  tlEvTrainingSessionCompleted: string;
  tlEvTrainingQuestAssigned: string;
  tlEvTrainingQuestCompleted: string;
  tlEvTrainingComment: string;
  tlEvTrainingLeaderboardWeekly: string;
  tlEvFeedbackIncoming: string;
  tlHealthDeleteEntryTitle: string;
  tlHealthDeleteEntryMsg: string;
  tlTrainingStreakTitle: string;
  tlTrainingStreakBody: string;
  // invite-clients
  roleManager: string;
  inviteAccept: string;
  inviteDecline: string;
  inviteDeclineConfirmTitle: string;
  inviteDeclineConfirmMsg: string;
  inviteAcceptedShort: string;
  inviteDeclinedShort: string;
  inviteForEmail: string;
  inviteUnavailableTitle: string;
  inviteInvalidTitle: string;
  inviteWrongAccountTitle: string;
  inviteWrongAccount: string;
  inviteReasonExpired: string;
  inviteReasonUsedUp: string;
  inviteReasonRevoked: string;
  inviteReasonCancelled: string;
  inviteReasonAccepted: string;
  inviteReasonDeclined: string;
  inviteReasonProjectDeleted: string;
  invitesTitle: string;
  invitesLoadError: string;
  invitesEmptyTitle: string;
  invitesEmptySub: string;
  projectMembersEmailInvalid: string;
  projectMembersInviteAlreadyPending: string;
  projectMembersInviteNotified: string;
  projectMembersInvitePendingCreated: string;
  projectMembersInviteNoAccount: string;
  projectMembersInviteEmailSent: string;
  projectMembersInviteEmailFailed: string;
  projectMembersInviteEmailNotConfigured: string;
  projectMembersInviteEmailHint: string;
  projectMembersInviteEmailHintNoSmtp: string;
  projectMembersPendingSection: string;
  projectMembersInviteSentAt: string;
  projectMembersInviteExpiredShort: string;
  projectMembersInviteNoAccountShort: string;
  projectMembersInviteResend: string;
  projectMembersInviteResent: string;
  projectMembersInviteResendTooSoon: string;
  projectMembersInviteResendLimit: string;
  projectMembersInviteDeliveryFailed: string;
  projectMembersInviteDeliverySkipped: string;
  projectMembersInviteNotPending: string;
  projectMembersInviteCancel: string;
  projectMembersInviteCancelConfirm: string;
  // m-calendar
  calViewMonth: string;
  calViewWeek: string;
  calViewDay: string;
  calPrevPeriod: string;
  calNextPeriod: string;
  calFilterAll: string;
  calFilterPersonal: string;
  calFilterDone: string;
  calFilterMine: string;
  calAllDay: string;
  calMore: string;
  calCreateAt: string;
  calCreateTitle: string;
  calCreateMeeting: string;
  calCreateMeetingHint: string;
  calCreateTask: string;
  calCreateTaskHint: string;
  calAddToDay: string;
  calNothingPlanned: string;
  calNothingPlannedHint: string;
  calSectionSprints: string;
  calSectionDeadlines: string;
  calSectionMeetings: string;
  calSprintA11y: string;
  calA11yTask: string;
  calA11yTasks: string;
  calA11yMeetings: string;
  calA11ySprints: string;
  calRecordAudio: string;
  calUndatedSprints: string;
  calUndatedSprintsHint: string;
  calDeleteMeetingTitle: string;
  calDeleteMeetingBody: string;
  // calendar: recording + Google Calendar (moved from meetings)
  calRecPkgTitle: string;
  calRecPkgBody: string;
  calRecNoPermTitle: string;
  calRecNoPermBody: string;
  calRecErrorTitle: string;
  calRecDeleteTitle: string;
  calRecRecording: string;
  calRecAudio: string;
  calRecStop: string;
  calRecStart: string;
  gcalSyncErrorTitle: string;
  gcalOfflineTitle: string;
  gcalOfflineBody: string;
  gcalConnectErrorTitle: string;
  gcalDisconnectTitle: string;
  gcalDisconnectBody: string;
  gcalDisconnect: string;
  gcalConnected: string;
  gcalConnectHint: string;
  gcalConnectGoogle: string;
  gcalLastSync: string;
  gcalSyncNow: string;
  gcalNotConfigured: string;
  gcalTwoWayHint: string;
  gcalChecking: string;
  gcalGoogleAccount: string;
  gcalStateDraft: string;
  gcalStateActive: string;
  gcalStateRetry: string;
  gcalStateAttention: string;
  gcalStateDisconnected: string;
  gcalNeverSynced: string;
  gcalImportFrom: string;
  gcalExportTo: string;
  gcalNoExport: string;
  gcalCalendars: string;
  gcalChooseCalendars: string;
  gcalCalendarsHint: string;
  gcalNoCalendars: string;
  gcalPrimary: string;
  gcalReadOnly: string;
  gcalExportHere: string;
  gcalDontExport: string;
  gcalSaveSelection: string;
  gcalSavedCalendars: string;
  gcalSyncQueued: string;
  gcalSyncFresh: string;
  gcalConflicts: string;
  gcalConflictsTitle: string;
  gcalConflictsHint: string;
  gcalNoConflicts: string;
  gcalKeepFlowi: string;
  gcalTakeGoogle: string;
  gcalFieldTitle: string;
  gcalFieldTime: string;
  gcalFieldDescription: string;
  gcalFieldLocation: string;
  gcalFieldRecurrence: string;
  gcalFieldCancelled: string;
  gcalYes: string;
  gcalNo: string;
  gcalAllDay: string;
  gcalMinutes: string;
  gcalTrash: string;
  gcalTrashHint: string;
  gcalDeletedInGoogle: string;
  gcalDeletedDuplicate: string;
  gcalDeletedInFlowi: string;
  gcalRestore: string;
  gcalRestored: string;
  gcalConnectedNotice: string;
  gcalCancelledNotice: string;
  gcalDisconnectedNotice: string;
  gcalUntitled: string;
  gcalCardTitle: string;
  // m-card
  cardTabMain: string;
  cardTabDetails: string;
  cardTabTeam: string;
  cardTabActivity: string;
  cardRenameHint: string;
  cardDescPlaceholder: string;
  cardNotSet: string;
  cardDone: string;
  cardSelectedCount: string;
  cardClearDate: string;
  /** Рядок «Час» у редакторі дедлайну (utils/taskDeadline.ts). */
  cardDeadlineTime: string;
  cardDeadlineAddTime: string;
  cardDeadlineNoTime: string;
  cardDeadlineApplyTime: string;
  cardDeadlineNoTimeHint: string;
  cardDeadlineTimeHint: string;
  cardPriorityHint: string;
  cardHourShort: string;
  cardMinShort: string;
  cardStartDate: string;
  cardCreated: string;
  cardRepeat: string;
  cardRepeatNone: string;
  cardRepeatOff: string;
  cardRepeatDaily: string;
  cardRepeatWeekly: string;
  cardRepeatMonthly: string;
  cardRepeatYearly: string;
  cardRepeatEvery: string;
  cardRepeatEnds: string;
  cardRepeatNever: string;
  cardRepeatUntil: string;
  cardRepeatNeedsDeadline: string;
  cardUnitDays: string;
  cardUnitWeeks: string;
  cardUnitMonths: string;
  cardUnitYears: string;
  cardQuickPlaceholder: string;
  cardTitleRequired: string;
  cardMore: string;
  cardMoreHint: string;
  cardTeamResponsibility: string;
  cardTeamReview: string;
  cardTeamReviewRequired: string;
  cardTeamReviewer: string;
  cardTeamObstacles: string;
  cardTeamBlocked: string;
  cardTeamBlockReason: string;
  cardTeamBlockedBy: string;
  cardTeamDependencies: string;
  cardTeamDepWarn: string;
  cardTeamResult: string;
  cardTeamRequiredResult: string;
  cardTeamReqSummary: string;
  cardTeamReqLink: string;
  cardTeamReqFile: string;
  cardTeamResultSummary: string;
  cardTeamResultLinks: string;
  cardTeamTake: string;
  cardTeamStart: string;
  cardTeamSubmitReview: string;
  cardTeamComplete: string;
  cardTeamRecall: string;
  cardTeamApprove: string;
  cardTeamReturn: string;
  cardTeamReopen: string;
  cardTeamFeedback: string;
  cardTeamNeedsReviewer: string;
  cardTeamPending: string;
  cardTeamApproved: string;
  cardTeamChangesRequested: string;
  cardTeamRemarks: string;
  cardTeamErrBlockReason: string;
  cardTeamErrFeedback: string;
  cardTeamLoadUnknown: string;
  cardTeamLoadLeft: string;
  cardTeamOverload: string;
  // m-scaffold
  navSidebarExpand: string;
  navSidebarCollapse: string;
  // m-screens-b
  discussionsSelectHint: string;
  // m-tasks
  tasksOpenCalendarHint: string;
  projectNoTasksInGroup: string;
  todayPaneActivity: string;
  todayPaneTracked: string;
  todayPaneNoTracked: string;
  dayActEditTitle: string;
  dayActStart: string;
  dayActEnd: string;
  dayActDateLabel: string;
  dayActTimeLabel: string;
  dayActDuration: string;
  dayActDelete: string;
  dayActDeleteConfirm: string;
  dayActDeleteYes: string;
  dayActErrInvalid: string;
  dayActErrOrder: string;
  dayActErrFuture: string;
  dayActErrSave: string;
  dayActRunningTitle: string;
  dayActRunningHint: string;
  dayActStopTimer: string;
  dayActClear: string;
  dayActClearHint: string;
  dayActClearFrom: string;
  dayActClearTo: string;
  dayActClearPreset8: string;
  dayActClearPresetNow: string;
  dayActClearSummary: string;
  dayActClearNone: string;
  dayActClearErrRange: string;
  dayActClearApply: string;
  dayActBlockEditable: string;
  dayActBlockRunning: string;
  todayPaneNow: string;
  todayPaneMeetings: string;
  todayPaneNoMeetings: string;
  todayPaneOpenCalendar: string;
  // time
  timeStartTimerTitle: string;
  timeStartTimerSearch: string;
  timeStartTimerA11y: string;
  timeStartTimerNothingFound: string;
  timeStartTimerNoTasks: string;
  timeStartTimerMore: string;
  timeStartTimerMeetingHint: string;
  timeStartTimerFailed: string;
  timeNothingRunning: string;
  timeMoreFilters: string;
  // ── area: m-finance ──
  finTabMore: string;
  finMoreSections: string;
  finTodayDue: string;
  finShowOperations: string;
  finAccountFilterChip: string;
  finPeriodFlow: string;
  finBalances: string;
  finOpenAccounts: string;
  // ── end area: m-finance ──
  // ── area: m-calendar ──
  calSearch: string;
  calSearchPlaceholder: string;
  calSearchHint: string;
  calSearchEmpty: string;
  calSearchClear: string;
  calSearchUpcoming: string;
  calSearchPast: string;
  calJoin: string;
  mtgReschedule: string;
  mtgReschedulePlus30: string;
  mtgReschedulePlus60: string;
  mtgRescheduleTomorrow: string;
  mtgRescheduleNextWeek: string;
  mtgRescheduleOther: string;
  mtgRescheduleOnlyThis: string;
  mtgRescheduledTo: string;
  mtgTime: string;
  mtgNoTime: string;
  mtgDuration: string;
  mtgDurationCustom: string;
  calDragHint: string;
  calProjectAdd: string;
  // ── end area: m-calendar ──
  // ── area: m-tasks ──
  taskToggleDoneA11y: string;
  subtaskMoveUp: string;
  subtaskMoveDown: string;
  subtaskRemoveReminder: string;
  taskWatch: string;
  taskUnwatch: string;
  taskCardDiscussions: string;
  taskMovedToProject: string;
  projectViewList: string;
  projectViewBoard: string;
  projectTasksMine: string;
  projectTasksMenu: string;
  projectTasksSearch: string;
  projectBoardShowAll: string;
  projectBoardChangeStatusA11y: string;
  projectHomePage: string;
  projectHomeMyWork: string;
  projectHomeOverview: string;
  projectAllTasks: string;
  projectWorkMenu: string;
  // ── end area: m-tasks ──
  // ── area: m-misc ──
  inviteAlreadyMemberTitle: string;
  inviteAlreadyMemberMsg: string;
  inviteAlreadyMemberRole: string;
  projectMembersUsesLeftOne: string;
  projectMembersUsesLeftFew: string;
  projectMembersUsesLeftMany: string;
  projectMembersUsedOne: string;
  projectMembersUsedFew: string;
  projectMembersUsedMany: string;
  // ── end area: m-misc ──
  // ── area: m-audit-p2 ──
  finTxTypeLabel: string;
  taskToggleUndoneA11y: string;
  subPayNow: string;
  subNotifOverdueBodyPay: string;
  // ── end area: m-audit-p2 ──
  // ── area: m-clients ──
  navClients: string;
  clientsUi: {
    title: string;
    newClient: string;
    editClient: string;
    searchPlaceholder: string;
    empty: string;
    emptyCaption: string;
    noMatch: string;
    loadFailed: string;
    filterAll: string;
    filterActive: string;
    filterPotential: string;
    filterArchived: string;
    statusActive: string;
    statusPotential: string;
    statusArchived: string;
    name: string;
    namePlaceholder: string;
    color: string;
    status: string;
    website: string;
    address: string;
    links: string;
    linksHint: string;
    tags: string;
    tagsHint: string;
    contacts: string;
    addContact: string;
    removeContact: string;
    contactName: string;
    contactRole: string;
    phone: string;
    email: string;
    telegram: string;
    call: string;
    writeEmail: string;
    openTelegram: string;
    openLink: string;
    requisites: string;
    legalName: string;
    edrpou: string;
    ipn: string;
    iban: string;
    bank: string;
    legalAddress: string;
    copyAll: string;
    copied: string;
    projects: string;
    meetings: string;
    finances: string;
    income: string;
    expense: string;
    openTasks: string;
    notes: string;
    addNote: string;
    noteTitle: string;
    noteBody: string;
    noProjects: string;
    noMeetings: string;
    noFinances: string;
    noTasks: string;
    noNotes: string;
    showMore: string;
    archive: string;
    unarchive: string;
    delete: string;
    deleteTitle: string;
    deleteBody: string;
    notFound: string;
    field: string;
    none: string;
    fromProject: string;
    projectClientHint: string;
    nameRequired: string;
    saveFailed: string;
    noContacts: string;
    noRequisites: string;
    details: string;
  };
  // ── end area: m-clients ──
  // ── area: wf-1007 ──
  healthTabBodyShort: string;
  menu: {
    tabsLabel: string;
    switchSpace: string;
    spacesTitle: string;
    dayDishes: string;
    dayEmpty: string;
  };
  settingsHub: {
    sectionLookNotify: string;
    serverTransfer: string;
    profileGuest: string;
  };
  // ── end area: wf-1007 ──
  // ── area: project-team-ui ──
  projectAppearance: {
    title: string; colorA11y: string; hexSuffix: string; spectrumSuffix: string; markLabel: string;
    lightTheme: string; darkTheme: string; background: string; surface: string; accent: string;
    reset: string; save: string; invalidColor: string; saved: string;
  };
  teamResultFiles: { title: string; open: string; remove: string; add: string; tooBig: string };
  teamOffline: {
    pending: string; conflict: string; recordFallback: string;
    fieldTitle: string; fieldDescription: string; fieldComment: string; fieldResult: string;
    fieldDeadline: string; fieldPriority: string; rejected: string; rejectedFallback: string;
    rejectedTitle: string; rejectedMore: string; rejectedDismiss: string;
  };
  // ── end area: project-team-ui ──
  // ── area: integrations-errors ──
  integrationErrors: {
    invalid_request_body: string;
    invalid_provider: string;
    invalid_credentials: string;
    missing_credentials: string;
    invalid_provider_host: string;
    provider_host_unavailable: string;
    access_denied: string;
    provider_rejected: string;
    provider_unavailable: string;
    rate_limited: string;
    invalid_provider_response: string;
    encryption_not_configured: string;
    oauth_not_configured: string;
    credentials_unavailable: string;
    different_source_host: string;
    use_google_oauth: string;
    invalid_connection: string;
    invalid_source: string;
    calendar_read_only: string;
    calendar_already_connected: string;
    status_mapping_required: string;
    external_user_required: string;
    invalid_status_target: string;
    invalid_field_target: string;
    unknown_project_member: string;
    invalid_configuration: string;
    invalid_mapping: string;
    invalid_scope: string;
    invalid_exports: string;
    invalid_period: string;
    invalid_timezone: string;
    preview_required: string;
    preview_expired: string;
    disconnected: string;
    connection_owner_access_lost: string;
    transition_unavailable: string;
    calendar_scheduling_requires_provider: string;
    conflict_changed: string;
    task_deadline_authoritative: string;
    invalid_resolution: string;
    conflicts_pending: string;
    invalid_oauth_state: string;
    not_connected: string;
    calendars_required: string;
    reauth_required: string;
    invalid_return_to: string;
    invalid_selection: string;
    too_many_calendars: string;
    not_linked: string;
    integration_metadata_read_only: string;
    integration_internal_error: string;
    generic: string;
    attention: string;
    ws_user_not_mapped: string;
    ws_owner_not_mapped: string;
    ws_assignee_not_mapped: string;
    ws_person_taken: string;
    ws_project_already_bound: string;
    ws_parent_not_linked: string;
    ws_local_only_immutable: string;
    ws_comment_add_only: string;
    ws_create_ambiguous: string;
    ws_payload_too_large: string;
    ws_webhook_unavailable: string;
    ws_webhook_failed: string;
    imtechhub_rotation_pending: string;
    imtechhub_project_forbidden: string;
    ws_binding_project_fixed: string;
    ws_task_already_linked: string;
    access_lost: string;
    not_configured: string;
    ws_project_owner_required: string;
    sync_busy: string;
    source_too_large: string;
    imtechhub_api_key_required: string;
    invalid_api_key: string;
    invalid_api_url: string;
    imtechhub_not_rotating: string;
    not_ws_task: string;
    ws_mirror_account_personal: string;
    use_worksection_projects: string;
    invalid_display: string;
    invalid_target: string;
    unknown_ws_person: string;
    not_ws_mirror: string;
    invalid_state: string;
    outbox_delivered: string;
    invalid_people: string;
    unknown_project: string;
    forbidden: string;
    not_found: string;
    gone: string;
    remote_conflict: string;
    response_too_large: string;
    pagination_incomplete: string;
    invalid_outbox_op: string;
  };
  integrationForm: { connectionLabel: string; connectionLabelPlaceholder: string };
  // ── end area: integrations-errors ──
  // ── area: integrations-hub (worksection-2way §13) ──
  /** Групи задач на екрані «Завдання» (utils/taskGroups.ts). */
  taskGroups: Record<TaskGroupsKey, string>;
  integrationsHub: Record<IntegrationsHubKey, string>;
  // ── end area: integrations-hub ──
  // ── area: watch-devices (docs/specs/watch-lockscreen-v1.md §13.1) ──
  devicesTitle: string;
  devicesRow: string;
  devicesThisDevice: string;
  devicesKindMobile: string;
  devicesKindWeb: string;
  devicesKindWatch: string;
  devicesKindOther: string;
  devicesLastSeen: string;
  devicesRevoke: string;
  devicesRevokeConfirmTitle: string;
  devicesRevokeConfirmBody: string;
  devicesLegacyNote: string;
  devicesEmpty: string;
  devicesLoadError: string;
  devicesRevokeError: string;
  /** session_not_found при «Завершити» — те саме повідомлення, що на вебі. */
  devicesSessionGone: string;
  watchSectionTitle: string;
  watchConnect: string;
  watchReconnect: string;
  watchConnected: string;
  watchNotPaired: string;
  watchAppNotInstalled: string;
  watchDisconnected: string;
  watchConnectError: string;
  timerNotifChannel: string;
  timerNotifStop: string;
  timerNotifMore: string;
  timerNotifTitle: string;
  // ── end area: watch-devices ──
  // ── area: ux-heuristic-audit ──
  uxDayActSessionSaved: string;
  uxDayActSessionDeleted: string;
  uxDayActRangeCleared: string;
  uxTasksDeleteTitle: string;
  uxTasksDeleteUndoHint: string;
  uxTasksBulkDeleteBody: string;
  uxTasksSubtaskDeleted: string;
  uxTasksScopeSwitched: string;
  uxTasksMeetingDeleteRecurringBody: string;
  uxTasksMeetingDeleteOnlyThis: string;
  uxTasksMeetingDeleteSeries: string;
  uxTasksTaskNotFound: string;
  uxTasksTaskNotFoundHint: string;
  uxTasksMoreCount: string;
  uxCalScopeEditTitle: string;
  uxCalScopeDeleteTitle: string;
  uxCalScopeOnlyThis: string;
  uxCalScopeAll: string;
  uxCalMeetingDeleted: string;
  uxCalOccurrenceDeleted: string;
  uxClientsArchivedMatches: string;
  uxClientDiscardTitle: string;
  uxClientDiscardMsg: string;
  uxNotesLineTaskHint: string;
  uxFinNewTransaction: string;
  uxFinPickCategory: string;
  uxFinEnterAmount: string;
  uxFinEnterReceived: string;
  uxFinPickTransferTarget: string;
  uxFinSameAccounts: string;
  uxFinDiscardTitle: string;
  uxFinDiscardBody: string;
  uxFinKeepEditing: string;
  uxFinDraftRestored: string;
  uxFinCategoryDeleted: string;
  uxFinAccountArchived: string;
  uxFinSelectOps: string;
  uxFinSelectHint: string;
  uxFinBankDeposited: string;
  uxFinBankWithdrawn: string;
  uxFinBankOverBalance: string;
  uxFinSubRenewOnly: string;
  uxFinSubRenewShort: string;
  uxFinSubPayFromAccount: string;
  uxFinSubActionsHint: string;
  uxFinSubAccountHint: string;
  uxFinSubPaidToast: string;
  uxHealthQuickAdded: string;
  uxHealthNoDataBody: string;
  uxKeyboardDone: string;
  uxTimeEntryDeleted: string;
  uxTimeEntryTrimmed: string;
  uxTimeEntryMarkedNormal: string;
  uxWorkoutLogTitle: string;
  uxWorkoutEditTitle: string;
  uxWorkoutType: string;
  uxWorkoutDurationMin: string;
  uxWorkoutCaloriesKcal: string;
  uxWorkoutDeleteTitle: string;
  uxWorkoutEmptyHint: string;
  uxWorkoutProgramEmpty: string;
  uxTrainDiscardTitle: string;
  uxTrainDiscardMsg: string;
  uxTrainProgramSaved: string;
  uxTrainExerciseEmptyPlaceholder: string;
  uxTrainExerciseEmptyHint: string;
  uxTrainColorRed: string;
  uxTrainColorOrange: string;
  uxTrainColorYellow: string;
  uxTrainColorGreen: string;
  uxTrainColorBlue: string;
  uxTrainColorIndigo: string;
  uxTrainColorViolet: string;
  uxTrainColorPink: string;
  tgUnitSec: string;
  authEmailRequired: string;
  authPasswordRequired: string;
  uxAuthCodeSentTo: string;
  uxAuthResendCode: string;
  uxAuthChangeEmail: string;
  uxInviteNotNow: string;
  uxDataClearTitle: string;
  uxDataClearMsg: string;
  uxDataClearGuestMsg: string;
  uxDataClearPendingMsg: string;
  uxDataClearContinue: string;
  uxDataClearConfirmTitle: string;
  uxDataClearConfirmMsg: string;
  uxDataClearAction: string;
  uxDataClearDoneTitle: string;
  uxDataClearDoneMsg: string;
  uxDataClearDoneGuestMsg: string;
  uxDataClearHint: string;
  uxDataClearRow: string;
  uxDataClearRowSub: string;
  uxDataClearGuestRowSub: string;
  uxSyncOtherRecords: string;
  uxSyncUntitledRecord: string;
  uxSyncReleaseTitle: string;
  uxSyncReleaseMsg: string;
  uxSyncReleaseAction: string;
  uxSyncDraftDeleteTitle: string;
  uxSyncDraftDeleteMsg: string;
  uxSyncNeutralTitle: string;
  uxSyncNeutralSummary: string;
  uxUpdPendingHint: string;
  uxUpdExportJson: string;
  uxUpdExportSavedTitle: string;
  uxUpdExportSavedMsg: string;
  uxUpdExportFailed: string;
  uxLogoutRejected: string;
  uxLogoutLocalOnly: string;
  uxLogoutTimers: string;
  uxLogoutOpenSync: string;
  uxFbDiscardTitle: string;
  uxFbDiscardMsg: string;
  uxFbKeepEditing: string;
  uxFbDiscard: string;
  uxMenuApproveWeek: string;
  // ── end area: ux-heuristic-audit ──
}

const uk: Translations = {
  integrations: 'Інтеграції',
  navGroupMain: 'Головне',
  navGroupTools: 'Інструменти',
  navGroupMore: 'Ще',
  navGroupWork: 'Робота',
  navGroupPersonal: 'Особисте',
  navGroupDev: 'Розробка',
  navTimeTracker: 'Трекер часу',
  navBudget: 'Бюджет',
  navMeetings: 'Наради',
  navTime: 'Час',
  navHealthSummary: "Зведення здоров'я",
  detailEmptyTitle: 'Оберіть завдання',
  detailEmptyHint: 'Деталі, підзавдання й таймер зʼявляться тут',
  noTasksMatchFilters: 'Під фільтри нічого не підходить',
  noTasksMatchFiltersHint: 'Завдання є, але їх приховано вибраними фільтрами',
  quarters: ['I квартал', 'II квартал', 'III квартал', 'IV квартал'],
  historyEmpty: 'Немає записів в історії',
  historyCreated: 'Завдання створено',
  historyEdited: 'Завдання відредаговано',
  historyDone: 'Завдання виконано',
  historyRestored: 'Завдання відновлено',
  historyTimerStart: 'Таймер запущено',
  historyTimerStop: 'Таймер зупинено',
  historySubtaskAdd: 'Підзавдання додано',
  historySubtaskDone: 'Підзавдання виконано',
  historySubtaskUndone: 'Підзавдання відновлено',
  startedAtLabel: 'Почато о',
  timerHint: 'Натисніть «Запустити», щоб почати відстежувати час',
  statusLabel: 'Статус',
  reminderAtLabel: 'Нагадування',
  hoursShort: 'ГГ',
  minutesShort: 'ХХ',
  viewAllSubtasks: 'Переглянути всі',
  unitHour: 'г',
  unitHourLong: 'год',
  unitMinute: 'хв',
  txEmptyTitle: 'Оберіть транзакцію',
  txEmptyHint: 'Деталі та історія змін зʼявляться тут',
  unitKcal: 'ккал',
  unitKg: 'кг',
  unitGram: 'г',
  tabTasks: 'Завдання',
  tabFinance: 'Фінанси',
  tabHealth: "Здоров'я",
  tabOptions: 'Опції',
  tabToday: 'Сьогодні',
  todayOverdue: 'прострочено',
  todayActive: 'активних',
  todayTracked: 'відстежено',
  todayFocus: 'У фокусі',
  syncPushAll: 'Відвантажити все на сервер',
  syncPushAllMsg: 'Дані цього пристрою перезапишуть серверні — навіть там, де на сервері новіша версія з іншого пристрою. Продовжити?',
  syncPullAll: 'Завантажити все з сервера',
  syncPullAllMsg: 'Серверні дані замінять локальні. Зміни, які ще не встигли відправитись, буде втрачено безповоротно. Продовжити?',
  syncNeedsOnlineAuth: 'Потрібен онлайн-режим і вхід в акаунт',
  enableOnlineAfterLoginMsg: 'Увімкнути онлайн-режим і синхронізувати дані з сервером?',
  todayGreetMorning: 'Доброго ранку',
  todayGreetDay: 'Доброго дня',
  todayGreetEvening: 'Доброго вечора',
  todayGreetNight: 'Доброї ночі',

  cancel: 'Скасувати',
  delete: 'Видалити',
  save: 'Зберегти',
  add: 'Додати',
  edit: 'Редагувати',
  close: 'Закрити',
  create: 'Створити',
  all: 'Всі',
  yes: 'Так',
  no: 'Ні',

  today: 'Сьогодні',
  yesterday: 'Вчора',
  tomorrow: 'Завтра',
  months: ['Січень','Лютий','Березень','Квітень','Травень','Червень','Липень','Серпень','Вересень','Жовтень','Листопад','Грудень'],
  monthsShort: ['Січ','Лют','Бер','Кві','Тра','Чер','Лип','Сер','Вер','Жов','Лис','Гру'],
  monthsGenitive: ['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'],
  weekdays: ['Пн','Вт','Ср','Чт','Пт','Сб','Нд'],
  weekdaysFull: ['Понеділок','Вівторок','Середа','Четвер',"П'ятниця",'Субота','Неділя'],

  priorityHigh: 'Високий',
  priorityMedium: 'Середній',
  priorityLow: 'Низький',

  settings: 'Налаштування',
  sectionSupport: 'Підтримка',
  sectionDev: 'Розробка',
  sectionAppearance: 'Зовнішній вигляд',
  sectionNotifications: 'Сповіщення',
  sectionData: 'Дані',
  sectionAbout: 'Про додаток',
  donate: 'Задонатити',
  developer: 'Розробник',
  bugList: 'Список багів',
  // ── Ідеї та баги (app/feedback.tsx) ──
  fbTitle: 'Ідеї та баги',
  fbTypeIdea: 'Ідея',
  fbTypeBug: 'Баг',
  fbTabIdeas: 'Ідеї',
  fbTabBugs: 'Баги',
  fbNewIdea: 'Нова ідея',
  fbNewBug: 'Новий баг',
  fbEditIdea: 'Редагувати ідею',
  fbEditBug: 'Редагувати баг',
  fbFieldTitle: 'Назва',
  fbTitlePhIdea: 'Ідея або функція',
  fbTitlePhBug: 'Що не так?',
  fbFieldModule: 'Модуль',
  fbFieldPlatforms: 'Стосується платформ',
  fbFieldPlatformsHint: 'можна кілька, необовʼязково',
  fbAffectsMobile: 'Мобільний',
  fbAffectsTablet: 'Планшет',
  fbAffectsWeb: 'Веб',
  fbModuleNone: 'Не вказано',
  fbModuleOther: 'Інше',
  fbModuleSync: 'Синхронізація',
  fbModuleAuth: 'Вхід і акаунт',
  fbFieldPriority: 'Пріоритет',
  fbFieldSeverity: 'Критичність',
  fbPrioHigh: 'Важлива',
  fbPrioMedium: 'Звичайна',
  fbPrioLow: 'Колись',
  fbSevCritical: 'Критичний',
  fbSevMajor: 'Важливий',
  fbSevMinor: 'Незначний',
  fbFieldDescription: 'Опис',
  fbOptional: 'необовʼязково',
  fbDescPhIdea: 'Опис, мотивація, приклади',
  fbDescPhBug: 'Будь-які додаткові деталі',
  fbFieldSteps: 'Кроки відтворення',
  fbStepsPh: '1. Відкрити…\n2. Натиснути…',
  fbFieldExpected: 'Очікувалось',
  fbExpectedPh: 'Що мало статися',
  fbFieldActual: 'Сталось',
  fbActualPh: 'Що сталося насправді',
  fbFieldAttachments: 'Скріншоти й відео',
  fbAttachHint: 'До {max} файлів: зображення до 10 МБ, відео до 50 МБ, разом до 60 МБ',
  fbAttachLocked: 'Звернення вже надіслане — вкладення змінити не можна.',
  fbAddAttachment: 'Додати файл',
  fbRemoveAttachment: 'Прибрати вкладення',
  fbAttachTooMany: 'Не більше {max} вкладень.',
  fbAttachBadType: 'Цей тип файлу не приймається: {name}',
  fbAttachTooBig: 'Файл завеликий: {name}',
  fbAttachTotal: 'Разом вкладення перевищують 60 МБ.',
  fbAttachCacheEvicted: 'Памʼять для ненадісланих вкладень переповнена — найстаріші файли видалено з пристрою.',
  fbAttachLocal: 'на пристрої',
  fbAttachUploaded: 'завантажено',
  fbAttachFailed: 'не прийнято',
  fbAttachElsewhere: 'на іншому пристрої',
  fbUnitMb: '{n} МБ',
  fbUnitKb: '{n} КБ',
  fbContext: 'Автоматичний контекст',
  fbContextHint: 'Додається під час надсилання. Лише технічні параметри — жодних ваших даних.',
  fbCtxPlatform: 'Платформа',
  fbCtxDevice: 'Пристрій',
  fbCtxVersion: 'Версія',
  fbCtxOs: 'Система',
  fbCtxScreen: 'Екран',
  fbCtxWorkspace: 'Воркспейс',
  fbPlatformMobile: 'Мобільний застосунок',
  fbPlatformWeb: 'Веб',
  fbDevicePhone: 'Телефон',
  fbDeviceTablet: 'Планшет',
  fbDeviceDesktop: 'Компʼютер',
  fbSave: 'Зберегти',
  fbSaveDraft: 'Зберегти чернетку',
  fbSaveAndSend: 'Зберегти й надіслати',
  fbSend: 'Надіслати розробнику',
  fbRetry: 'Спробувати ще',
  fbEditAfterSent: 'Зміни лишаються у вашому списку — надіслане звернення не оновлюється.',
  fbRequiredMissing: 'Щоб надіслати, заповніть: {fields}',
  fbSaveFailed: 'Не вдалося зберегти. Спробуйте ще раз.',
  fbSendError: 'Не вдалося надіслати: {reason}',
  fbStateDraft: 'Не надіслано',
  fbStateQueued: 'Очікує мережі',
  fbQueuedHint: 'Буде надіслано, коли зʼявиться мережа',
  fbStateSent: 'Надіслано',
  fbStateSentNew: 'Надіслано · Нове',
  fbStateInProgress: 'В роботі',
  fbStateDone: 'Виконано',
  fbStateRejected: 'Відхилено',
  fbStateFailed: 'Сервер не прийняв',
  fbStateUndelivered: 'Не доставлено',
  fbStateLocalOnly: 'Надсилання не налаштоване',
  fbStateLegacy: 'Надіслано старим способом, статус недоступний',
  fbStateDuplicate: 'Позначено як дублікат іншого звернення.',
  fbOwnerComment: 'Коментар розробника',
  fbTaskLinked: 'Для звернення створено задачу розробки.',
  fbForwardingOff: 'Надсилання розробнику не налаштоване на цьому сервері — звернення зберігаються тут.',
  fbFilterAll: 'Усі',
  fbFilterOpen: 'Відкриті',
  fbFilterDone: 'Готові',
  fbFilterSent: 'Надіслані',
  fbSortNewest: 'Нові',
  fbSortOldest: 'Старі',
  fbStatOpen: 'Відкриті',
  fbStatDone: 'Готово',
  fbStatSent: 'Надіслано',
  fbEmptyIdeas: 'Поки немає ідей',
  fbEmptyBugs: 'Багів немає',
  fbEmptyHint: 'Натисніть +, щоб додати',
  fbLoadFailed: 'Не вдалося прочитати ідеї та баги з памʼяті пристрою.',
  fbSelectHint: 'Виберіть звернення, щоб побачити деталі',
  fbDoneIdea: 'Реалізовано',
  fbDoneBug: 'Виправлено',
  fbMarkImplemented: 'Позначити реалізованою',
  fbMarkFixed: 'Позначити виправленим',
  fbReopen: 'Відкрити знову',
  fbDeleteTitle: 'Видалити звернення?',
  fbDeleteBody: 'Цю дію не можна скасувати.',
  fbCopied: 'Скопійовано',
  bugsValue: 'Помилки',
  ideas: 'Ідеї',
  features: 'Функції',
  theme: 'Тема',
  language: 'Мова',
  themeSystem: 'Системна',
  themeLight: 'Світла',
  themeDark: 'Темна',
  langUk: 'Українська',
  langEn: 'English',
  taskReminders: 'Нагадування по завданнях',
  financeAlerts: 'Фінансові сповіщення',
  sync: 'Синхронізація',
  dataManagement: 'Управління даними',
  version: 'Версія',
  rateApp: 'Оцінити додаток',
  sendFeedback: 'Надіслати відгук',
  inDevelopment: 'У розробці',
  inDevelopmentMsg: 'Ця функція ще в розробці.',
  notifications: 'Сповіщення',

  tasks: 'Завдання',
  resetAll: 'Скинути все',
  subtasksToday: 'Підзавдання на сьогодні',
  noTasksToday: 'Немає завдань на сьогодні',
  noTasksTodayHint: 'Решта роботи нікуди не зникла — вона в режимах «Тиждень» і «Всі»',
  showAllTasks: 'Показати всі',
  meetings: 'Зустрічі',
  addMeeting: 'Додати зустріч',
  active: 'активних',
  done: 'виконано',
  noTasksForDay: 'Немає завдань на цей день',
  noTasksAndMeetings: 'Немає завдань і зустрічей',
  efficiency: 'ефективність',
  calendarMode: 'Режим календаря',
  listMode: 'Режим списку',
  list: 'Список',
  calendar: 'Календар',
  filters: 'Фільтри',
  notes: 'Нотатки',
  archive: 'Архів',
  timeRecords: 'Записи часу',
  sortStatus: 'Статус',
  sortDeadline: 'Дедлайн',
  sortPriority: 'Пріоритет',
  sortNewest: 'Нові',
  sortOldest: 'Старі',
  sortAZ: 'А–Я',
  dateToday: 'Сьогодні',
  dateTomorrow: 'Завтра',
  datePlus2: '+2 дні',
  datePlus3: '+3 дні',
  datePlus7: '+7 днів',
  filtersAndSort: 'Фільтри та сортування',
  creationDate: 'Дата створення',
  status: 'Статус',
  project: 'Проект',
  allProjects: 'Всі проекти',
  sorting: 'Сортування',
  resetAllFilters: 'Скинути всі фільтри',
  resetFilter: 'Скинути фільтр',
  newTask: 'Нове завдання',
  priority: 'Пріоритет',
  priorityNone: 'Без пріоритету',
  priorityA11y: 'Пріоритет {level}',
  priorityFilterReset: 'Скинути',
  noProject: 'Без проекту',
  timeEstimate: 'Оцінка часу',
  deadline: 'Дедлайн',
  select: 'Вибрати',
  editTask: 'Редагувати завдання',
  sessions: 'Сесії',
  reminderDate: 'Дата нагадування',
  timeLabel: 'Час',
  setReminder: 'Встановити',
  subtasks: 'Підзавдання',
  restore: 'Відновити',
  completed: 'Виконано',
  details: 'Деталі',
  tracker: 'Трекер',
  history: 'Історія',
  trackedTime: 'Відстежений час',
  currentSession: 'Поточна сесія',
  timerWorkflowMissingTitle: 'Налаштуйте статуси проєкту',
  timerWorkflowMissingMessage: 'Власник проєкту має додати статуси «У процесі» та «На перевірці». Поточний статус завдання збережено.',
  startTimer: 'Запустити',
  stopTimer: 'Зупинити',
  nothingFound: 'Нічого не знайдено',
  noTasks: 'Немає завдань',
  overdueSection: 'Прострочені',
  voiceNote: 'Голосова нотатка',
  applyFilters: 'Застосувати',
  addTask: 'Додати завдання',
  addNote: 'Створити нотатку',
  tryAnotherQuery: 'Спробуйте інший запит',
  pressToAdd: 'Натисніть +, щоб додати',
  searchPlaceholder: 'Пошук завдань',
  pickerSearch: 'Пошук',
  pickerNothingFound: 'Нічого не знайдено',
  taskNamePlaceholder: 'Назва',
  taskDescPlaceholder: "Опис (необов'язково)",
  hoursPlaceholder: 'Год',
  minutesPlaceholder: 'Хвил',
  addSubtask: 'Додати підзавдання',
  deleteMeeting: 'Видалити зустріч?',
  cannotUndo: 'Цю дію не можна скасувати.',
  meetingTitle: 'Назва зустрічі',
  meetingTitlePlaceholder: 'Назва зустрічі',
  date: 'Дата',
  customDuration: 'Своя тривалість',
  locationPlaceholder: 'Місце',
  linkPlaceholder: 'Zoom / Meet посилання',
  meetingNotesPlaceholder: 'Нотатки',
  addMeetingForDay: 'Додати зустріч на цей день',
  allCompleted: 'Виконані',
  allActive: 'Активні',
  allTasks: 'Всі',
  min: 'хв',
  week: 'Тиж',
  month: 'Місяць',
  quarter: 'Квартал',
  year: 'Рік',
  noDeadline: 'Без дедлайну',
  withoutDeadline: 'Без дедлайну',

  finance: 'Фінанси',
  balance: 'Баланс',
  savings: 'Заощадження',
  noTransactions: 'Немає транзакцій',
  income: 'Дохід',
  expense: 'Витрата',
  statistics: 'Статистика',
  categories: 'Категорії',
  piggyBanks: 'Скарбнички',
  amountUAH: 'Сума (₴)',
  category: 'Категорія',
  note: 'Нотатка',
  notePlaceholder: "Необов'язково...",
  defaultCategory: 'стандартна',
  icon: 'Іконка',
  newCategory: 'Нова категорія',
  categoryNameTooLong: 'Назва задовга — спробуйте коротшу',
  incomes: 'Доходи',
  expenses: 'Витрати',
  catSalary: 'Зарплата',
  catFreelance: 'Фріланс',
  catInvestments: 'Інвестиції',
  catGift: 'Подарунок',
  catOther: 'Інше',
  catFood: 'Їжа',
  catTransport: 'Транспорт',
  catEntertainment: 'Розваги',
  catHealth: "Здоров'я",
  catUtilities: 'Комунальні',
  catClothing: 'Одяг',
  carryover: 'Перенесено з минулого',
  currency: 'Валюта',
  newCurrency: 'Нова валюта',
  currencyTicker: 'Тікер (BTC, ETH, USDT...)',
  currencySymbol: 'Символ (необовʼязково)',
  primaryCurrency: 'Основна валюта',
  primaryCurrencyDesc: 'Валюта, що відображається у верхній картці балансу. Інші валюти показуються нижче дрібніше.',
  primaryBadge: 'Основна',
  cryptoBadge: 'Crypto',
  cryptoKind: 'Криптовалюта',
  fiatKind: 'Фіат',
  balanceSplit: 'Розподіл балансу',
  balanceSplitDesc: 'Вкажіть, скільки накопиченого залишку у кожній валюті. Корисно, якщо частина гривневих заощаджень фактично у доларах чи криптовалюті. Місячні доходи та витрати не змінюються.',
  fromTransactions: 'З транзакцій',
  addCrypto: 'Додати криптовалюту',
  removeCurrencyTitle: 'Видалити {code}?',
  removeCurrencyMsg: 'Транзакції залишаться, але валюта зникне з фільтрів.',
  remove: 'Видалити',
  otherCurrencies: 'Інші валюти',
  showAllCount: 'Показати всі ({count})',
  allCurrencies: 'Всі валюти',
  account: 'Рахунок',
  accounts: 'Рахунки',
  accountCash: 'Готівка',
  accountCard: 'Картка',
  accountSavings: 'Заощадження',
  accountDefaultName: 'Основний',
  newAccount: 'Новий рахунок',
  openingBalance: 'Початковий залишок',
  tasksScopeWeek: 'Тиждень',
  tasksNoDeadlineA11y: 'Показати завдання без дедлайну',
  noTasksWeekTitle: 'На тиждень завдань немає',
  noDatedTasksHint: 'Завдання без дедлайну — під кнопкою «Без дедлайну»',
  statusLinkAskPersonalTitle: 'Статус в особистому',
  statusLinkAskPersonalBody: 'В особистому просторі немає статусу «{name}» (проєкт «{project}»). Куди переносити такі задачі в особистому?',
  statusLinkAskProjectTitle: 'Статус у проєкті',
  statusLinkAskProjectBody: 'У проєкті «{project}» немає статусу «{name}». Куди перенести задачу в проєкті?',
  statusLinkKeepAsIs: 'Залишити як є',
  monthNet: 'Сальдо місяця',
  totalOnAccounts: 'На рахунках',
  balanceBreakdown: 'Звідки ця сума',
  breakdownOpening: 'Початковий залишок',
  breakdownIncome: 'Доходи',
  breakdownExpense: 'Витрати',
  breakdownTransfersIn: 'Перекази на рахунок',
  breakdownTransfersOut: 'Перекази з рахунку',
  breakdownFuture: 'Майбутні операції (не враховано): {n}',
  breakdownBalance: 'Баланс',
  openingBalanceHint: 'Сума ДО першої записаної операції цього рахунку — не поточний залишок. Щоб баланс збігся з реальним, скористайтесь «Звірити з реальним залишком».',
  balanceWillBe: 'Баланс стане: {amount}',
  reconcileBalance: 'Звірити з реальним залишком',
  reconcileActualLabel: 'Реальний залишок зараз',
  reconcileDelta: 'Початковий залишок зміниться на {delta}. Збережіть рахунок, щоб застосувати.',
  unassignedTxWarning: 'Операцій без рахунку чи на архівних рахунках: {n} — у баланс не входять',
  markTransferPairTitle: 'Друга половина переказу?',
  markTransferPairHint: 'Знайдено операцію на ту саму суму на рахунку «{account}» ({date}). Якщо це друга половина старого переказу, її треба видалити — інакше гроші порахуються двічі.',
  markTransferPairDelete: 'Видалити другу половину',
  markTransferPairKeep: 'Залишити',
  selectAccount: 'Оберіть рахунок',
  noAccounts: 'Немає рахунків',
  noAccountsHint: 'Заведіть гаманець, картку чи заощадження — операції мусять звідкись іти',
  accountArchived: 'В архіві',
  archiveAccount: 'Архівувати',
  unarchiveAccount: 'Повернути з архіву',
  accountCurrencyLocked: 'Валюту рахунку не змінити після створення',
  transfer: 'Переказ',
  transferFrom: 'Звідки',
  transferTo: 'Куди',
  transferReceived: 'Отримано',
  transferRate: 'Курс',
  transfersNotCounted: 'Перекази не входять у доходи й витрати',
  markAsTransfer: 'Позначити як переказ',
  markTransferSameCurrency: 'Лише рахунки в тій самій валюті — курс минулого переказу невідомий',
  noGroups: 'Немає груп',
  noGroupsHint: 'Створіть групу або приєднайтесь за кодом',
  createGroup: 'Створити',
  joinByCode: 'Ввести код',
  searchGroups: 'Пошук груп',
  searchSections: 'Пошук списків',
  noListsFound: 'Нічого не знайдено',
  noLists: 'Немає списків',
  pressPlusToAdd: 'Натисніть +, щоб додати',
  syncingShort: 'синхр...',
  participants: 'учасників',
  notifyMembers: 'Сповістити учасників',
  notifyMembersDesc: 'Всі учасники з відкритим додатком отримають push-сповіщення.',
  notifyButton: 'Сповістити',
  notifyMessagePh: 'Повідомлення (необовʼязково)',
  notifyThrottleMsg: 'Сповіщення можна надсилати раз на 10 секунд.',
  notifyForegroundHint: 'Сповіщення доходять учасникам з відкритим додатком.',
  leaveGroupTitle: 'Вийти з групи',
  leaveGroupMsg: 'Покинути «{name}»?',
  leave: 'Вийти',
  refreshCodeNow: 'Оновити код зараз',
  shareCode: 'Код для приєднання',
  shareCodeDesc: 'Поділіться кодом — «{name}»',
  joinTitle: 'Приєднатись до групи',
  joinDesc: 'Введіть секретний код (ABCD-1234). Дійсний 24 год.',
  joinAction: 'Приєднатись',
  newGroupTitle: 'Нова спільна група',
  newGroupDesc: 'Після створення отримаєте код (дійсний 24 год).',
  groupNamePh: 'Назва групи',
  newListTitle: 'Новий список',
  newListType: 'Тип: {type}',
  createList: 'Створити список',
  deleteListTitle: 'Видалити список',
  deleteListMsg: 'Видалити «{name}» та всі елементи?',
  rename: 'Перейменувати',
  renamePh: 'Нова назва',
  emptyListTitle: 'Список порожній',
  emptyListHint: 'Додайте перший елемент нижче',
  showCompleted: 'Показати виконані ({n})',
  hideCompleted: 'Сховати виконані',
  clearCompleted: 'Очистити',
  ofPurchased: '{done} з {total} куплено',
  priorities: { high: 'Висока', medium: 'Середня', low: 'Низька' },
  addPlaceholder: 'Додати',
  notePlaceholderShort: 'Нотатка...',
  errGeneric: 'Помилка',
  errCreateGroup: 'Не вдалося створити групу.',
  errCreateList: 'Не вдалося створити список.',
  errRename: 'Не вдалося перейменувати.',
  errDelete: 'Не вдалося видалити.',
  errInvalidCode: 'Невірний або застарілий код.',
  errNotifyFailed: 'Не вдалося надіслати сповіщення.',
  offlineBanner: 'Офлайн — зміни синхронізуються після відновлення мережі.',
  amountWithCurrency: 'Сума ({symbol})',
  compactView: 'Компактний вигляд',
  filterTitle: 'Фільтр',
  sortTitle: 'Сортування',
  filterActive: 'Активні',
  filterAll: 'Всі',
  filterDone: 'Виконані',
  sortPriorityShort: 'Пріор.',
  qtyShort: 'К-сть',
  textLabel: 'Текст',
  inGroup: 'у групі',
  edit_: 'Редагувати',
  close_: 'Закрити',
  newCodeAction: 'Оновити код зараз',
  joinCodePh: 'XXXX-0000',
  noteFullPh: 'Нотатка (необовʼязково)',
  notifChangesInSection: 'Зміни у «{name}»',
  notifChangesInGroup: 'У групі зʼявились зміни',

  archiveEmpty: 'Архів порожній',
  completedTasksAppear: "Виконані завдання з'являться тут",
  deletePermanently: 'Видалити назавжди?',
  taskWillBeDeleted: 'Завдання буде видалено без можливості відновлення.',
  clearArchive: 'Очистити архів?',
  clear: 'Очистити',

  noNotes: 'Немає нотаток',
  untitled: 'Без назви',
  titlePlaceholder: 'Заголовок',
  noteTextPlaceholder: 'Текст нотатки',
  justNow: 'щойно',

  ideasTitle: 'Ідеї',
  priorityImportant: 'Важлива',
  priorityNormal: 'Звичайна',
  prioritySomeday: 'Колись',
  statusIdea: 'Ідея',
  statusImplemented: 'Реалізовано',
  filterSent: 'Надіслані',
  noIdeas: 'Поки немає ідей',
  pressToAddIdea: 'Натисніть +, щоб додати ідею',
  newIdea: 'Нова ідея',
  editIdea: 'Редагувати ідею',
  nameLabel: 'Назва',
  ideaPlaceholder: 'Ідея або функція',
  detailsOptional: "ДЕТАЛІ (необов'язково)",
  detailsPlaceholder: 'Опис, мотивація, приклади',
  priorityLabel: 'Пріоритет',
  addIdea: 'Додати ідею',
  deleteIdea: 'Видалити ідею?',
  editAction: 'Редагувати',
  copyText: 'Копіювати текст',
  sendToDev: 'Надіслати розробнику',
  copied: 'Скопійовано',
  copiedMsg: 'Заголовок та опис скопійовано в буфер обміну.',
  copyTask: 'Копіювати',
  copySubtask: 'Копіювати підзавдання',
  taskCopied: 'Завдання скопійовано',
  subtaskCopied: 'Підзавдання скопійовано',
  copyMdProject: 'Проєкт',
  copyMdSprint: 'Спринт',
  copyMdStatus: 'Статус',
  copyMdDeadline: 'Дедлайн',
  copyMdSubtasks: 'Підзавдання',
  subtaskDuplicate: 'Дублювати',
  subtaskCopySuffix: ' (копія)',
  groupShowAll: 'Всі ({count})',
  groupShowAllA11y: 'Показати всі завдання групи «{name}»: {count}',
  groupEmpty: 'У цій групі немає завдань',
  sentToDev: 'Надіслано розробнику',
  sendToDevLabel: 'Надіслати розробнику',
  ideaCount: 'Ідей',
  doneCount: 'Готово',
  sentCount: 'Надіслано',

  bugsTitle: 'Список багів',
  severityCritical: 'Критичний',
  severityMajor: 'Важливий',
  severityMinor: 'Незначний',
  sortSeverity: 'Критичність',
  deleteBug: 'Видалити баг?',
  openBugs: 'Відкриті',
  fixedBugs: 'Виправлені',
  sentBugs: 'Надіслані',
  noFixed: 'Немає виправлених',
  noOpen: 'Немає відкритих багів',
  listEmpty: 'Список порожній',
  fixed: 'Виправлено',
  reopenBug: 'Відкрити знову',
  markFixed: 'Позначити виправленим',
  openCount: 'Відкритих',
  fixedCount: 'Виправлених',
  totalCount: 'Всього',
  bugDescPlaceholder: 'Опис помилки',
  bugDetailsPlaceholder: 'Де виникає, як відтворити',

  projects: 'Проєкти',
  deleteProject: 'Видалити проект?',
  // review finding (minor): текст обіцяв лише «завдання без прив'язки», але
  // wipeLocalProject (§9.4) прибирає з пристрою ще й наради/нотатки/записи
  // часу/фінанси проекту — власник має бачити це ПЕРЕД підтвердженням.
  projectTasksRemain: "Завдання проекту залишаться без прив'язки, але наради, нотатки, записи часу та фінансові дані проекту буде видалено з пристрою назавжди.",
  noProjects: 'Немає проектів',
  noTasksInProject: 'Немає завдань',
  editProject: 'Редагувати проект',
  newProject: 'Новий проект',
  unarchiveProject: 'Повернути з архіву',
  projectName: 'Назва проекту',

  meetingsTitle: 'Зустрічі',
  meetingPickHint: 'Оберіть зустріч, щоб побачити деталі',
  noMeetings: 'Немає зустрічей',
  addMeetingBtn: 'Додати зустріч',
  meetingCount: 'зустрічей',
  totalTimeLabel: 'загальний час',
  day: 'День',
  spanWeek: 'Тиждень',
  spanMonth: 'Місяць',
  spanQuarter: 'Квартал',

  timeRecordsTitle: 'Записи часу',
  periodToday: 'Сьогодні',
  periodWeek: 'Тиждень',
  periodMonth: 'Місяць',
  periodAll: 'Весь час',
  totalTime: 'Загальний час',
  sessionsCount: 'Сесій',
  tasksCount: 'Завдань',
  byHours: 'По годинах',
  byDays: 'По днях',
  byWeeks: 'По тижнях',
  byMonths: 'По місяцях',
  noRecords: 'Немає записів',
  reset: 'Скинути',

  tracking: 'Відстеження...',
  start: 'Почати',
  stop: 'Зупинити',
  totalLabel: 'Всього',
  avgLabel: 'Середнє',
  noRecordsYet: 'Ще немає записів',
  taskNamePlaceholder2: 'Назва завдання',
  duration: 'Тривалість',
  repeat: 'Повторювати',
  morning: 'Ранок',
  daytime: 'День',
  evening: 'Вечір',
  night: 'Ніч',

  health: "Здоров'я",
  water: 'Вода',
  calories: 'Калорії',
  weight: 'Вага',
  steps: 'Кроки',
  pulse: 'Пульс',
  sleep: 'Сон',
  mood: 'Настрій',
  moodBad: 'Погано',
  moodSoSo: 'Так собі',
  moodOk: 'Нормально',
  moodGood: 'Добре',
  moodGreat: 'Чудово',
  connected: 'Підключено',
  connectTap: 'Натисни, щоб підключити',
  todayLabel: 'Сьогодні',
  target: 'Ціль досягнуто',
  days7: '7 днів',
  recordedToday: 'Записано сьогодні',
  lastRecord: 'Останній запис',
  recordWeight: 'Записати вагу',
  goodSleep: 'Добра норма',
  littleLess: 'Трохи мало, норма 7–9 год',
  notEnough: 'Замало для відновлення',
  recordSleep: 'Записати сон',
  recordPulse: 'Записати пульс',
  noEntriesYet: 'Ще немає записів',
  bradycardia: 'Брадикардія',
  normal: 'Норма',
  tachycardia: 'Тахікардія',
  addWater: 'Додати воду',
  hrs: 'год',
  mins: 'хвил',
  healthProfile: 'Профіль здоров\'я',
  profileSub: 'Стать, вік, зріст і ціль для персональних норм',
  profileHint: 'Заповніть профіль для персональних цілей',
  sexLabel: 'Стать',
  male: 'Чоловіча',
  female: 'Жіноча',
  ageLabel: 'Вік',
  heightLabel: 'Зріст (см)',
  activityLabel: 'Рівень активності',
  actSedentary: 'Сидячий',
  actLight: 'Легкий',
  actModerate: 'Помірний',
  actActive: 'Активний',
  actVeryActive: 'Дуже активний',
  goalLabel: 'Ціль',
  goalLose: 'Схуднути',
  goalMaintain: 'Підтримка',
  goalGain: 'Набрати',
  saveProfile: 'Зберегти профіль',
  yearsShort: 'р.',
  consumed: 'Спожито',
  burned: 'Спалено',
  deficit: 'дефіцит',
  surplus: 'профіцит',
  dailyLimit: 'Денний ліміт',
  overLimit: 'Перевищено',
  withinLimit: 'У межах норми',
  protein: 'Білки',
  fats: 'Жири',
  carbs: 'Вуглеводи',
  proteinShort: 'б',
  macrosOptional: 'БЖВ (г, необов\'язково)',
  bmi: 'ІМТ',
  bmiUnderweight: 'Недостатня',
  bmiNormal: 'Норма',
  bmiOverweight: 'Надмірна',
  bmiObese: 'Ожиріння',
  reminders: 'Нагадування',
  waterReminder: 'Нагадувати пити воду',
  sleepReminder: 'Нагадувати про сон',
  remindersSub: 'Щоденні нагадування про звички',
  summary: 'Зведена статистика',
  sections: 'Розділи',
  workoutsLabel: 'Тренування',
  workoutsSub: 'Переглянути та додати',
  nutrition: 'Харчування',
  activity: 'Активність',
  sleepRecovery: 'Сон і відновлення',
  bodyMetrics: 'Показники тіла',
  prevention: 'Профілактика',
  dueToday: 'сьогодні',
  restingPulse: 'Пульс спокою',
  insights: 'Інсайти',
  thisWeek: 'цього тижня',
  back: 'Назад',
  bodyMeasurements: 'Заміри тіла',
  bodyMeasurementsSub: 'Вага та обводи',
  addBodyEntry: 'Запис тіла',
  bodyEntryTitle: 'Новий запис',
  mWaist: 'Талія',
  mHips: 'Стегна',
  mChest: 'Груди',
  mThigh: 'Стегно',
  mBiceps: 'Біцепс',
  mNeck: 'Шия',
  mCalf: 'Литка',
  mBodyfat: '% жиру',
  whtr: 'Талія/зріст',
  whr: 'Талія/стегна',
  leanMass: 'Суха маса',
  bodyfatEst: '% жиру (оцінка)',
  whtrHealthy: 'Норма',
  whtrIncreased: 'Підвищений',
  whtrHigh: 'Високий',
  weightReminder: 'Нагадувати зважуватись',
  weightReminderBody: 'Час зважитись',
  measurementsReminder: 'Нагадувати про заміри',
  measurementsReminderBody: 'Час зробити заміри тіла',
  noMeasurements: 'Ще немає вимірів',
  perMonth: 'за міс',
  pDay: 'День',
  pWeek: 'Тиж',
  pMonth: 'Міс',
  pQuarter: '3 міс',
  pYear: 'Рік',
  healthSummary: 'Зведена статистика',
  total: 'Усього',
  average: 'Середнє',
  dynamics: 'Динаміка',
  noDataPeriod: 'Немає даних за період',
  chartBar: 'Стовпці',
  chartLine: 'Лінія',
  chartDots: 'Крапки',
  workMode: 'Режим роботи',
  modeOnline: 'Онлайн',
  modeOffline: 'Офлайн',
  offlineDesc: 'Дані лише на пристрої. Онлайн-функції (синхронізація, команда, AI, інтеграції) вимкнено.',
  onlineDesc: 'Дані синхронізуються з workspace і доступні на всіх ваших пристроях',
  unavailableOffline: 'Недоступно в офлайн-режимі',
  enableOnline: 'Увімкнути онлайн',
  offlineBadge: 'Офлайн',
  onlineBadge: 'Онлайн',
  sendUnavailableOffline: 'Надсилання недоступне в офлайн-режимі',
  quickAddTask: '+ Завдання',
  quickAddExpense: '+ Витрата',
  quickAddWater: '+ Вода',
  quickTimer: 'Таймер',
  todayTasks: 'Завдання на сьогодні',
  todayMeetings: 'Зустрічі сьогодні',
  todayHabits: 'Звички',
  meds: 'Ліки та добавки',
  medsSub: 'Нагадування про прийом',
  checkups: 'Медогляди',
  checkupsSub: 'Аналізи та візити',
  vaccines: 'Щеплення',
  vaccinesSub: 'Календар вакцинації',
  habits: 'Звички',
  habitsSub: 'Щоденні чек-лісти',
  addMed: 'Додати ліки',
  medName: 'Назва',
  medDose: 'Доза',
  medTimes: 'Час прийому',
  taken: 'Прийнято',
  takeNow: 'Прийняти',
  medActive: 'Активні',
  finished: 'Завершені',
  adherence: 'Дотримання',
  addCheckup: 'Додати огляд',
  addVaccine: 'Додати щеплення',
  title: 'Назва',
  result: 'Результат',
  nextDate: 'Наступна дата',
  kindAnalysis: 'Аналіз',
  kindVisit: 'Візит',
  kindProcedure: 'Процедура',
  doseNo: 'Доза №',
  upcoming: 'Майбутні',
  past: 'Минулі',
  addHabit: 'Додати звичку',
  streak: 'Серія',
  daysStreak: 'дн.',
  exportReport: 'Експорт звіту для лікаря',
  reportSub: 'Поділитися зведенням здоров\'я',

  autoBackup: 'Авто-резервування',
  lastBackup: 'Остання копія',
  backupNow: 'Зробити копію зараз',
  openLastBackup: 'Відкрити останню копію',
  exportData: 'Вивантажити дані',
  importData: 'Завантажити дані',
  clearAllData: 'Очистити всі дані',
  clearAllDataSub: 'Видалити всі записи без можливості відновлення',
  saving: 'Збереження...',
  opening: 'Відкриття...',
  preparing: 'Підготовка...',
  loading: 'Завантаження...',

  syncTitle: 'Синхронізація',
  waitingConnection: 'Очікує підключення',
  fetchingData: 'Отримання даних…',
  mergingData: "Об'єднання даних…",
  postingData: 'Відправка назад…',
  synced: 'Синхронізовано',
  error: 'Помилка',
  startSync: 'Почати синхронізацію',
  myDevice: 'Мій пристрій',
  otherDevice: 'Інший пристрій',
  keepMine: 'Залишити моє',
  acceptOther: 'Прийняти інше',

  notifDisabled: 'Сповіщення вимкнено',
  notifDisabledSub: 'Натисніть, щоб надати дозвіл',
  pushNotifications: 'Push-сповіщення',
  totalNotif: 'Всього',
  activeNotif: 'Активних',
  pastNotif: 'Минулих',
  subtaskNotif: 'Підзавдання',
  taskNotif: 'Завдання',
  noNotifications: 'Немає сповіщень',
  noNotifSub: 'Відкрийте завдання або підзавдання\nщоб встановити нагадування',
  deleteReminder: 'Видалити нагадування?',
  deleteAllReminders: 'Видалити всі нагадування?',
  deleteAll: 'Видалити всі',
  notifGroupDaily: 'Щоденні',
  notifDisableConfirm: 'Усі заплановані нагадування буде скасовано',
  notifReenableHint: 'Нагадування потрібно налаштувати заново у відповідних розділах',
  notifRecurring: 'Регулярне',

  noPiggyBanks: 'Немає скарбничок',
  donePiggy: '✓ Виконано',
  deposit: 'Поповнити',
  editPiggyBank: 'Редагувати скарбничку',
  newPiggyBank: 'Нова скарбничка',
  goalUAH: 'Ціль (₴)',
  piggyPlaceholder: 'напр. На відпустку, Новий ноутбук',
  depositSign: 'Поповнення',
  withdrawSign: 'Зняття',
  depositBtn: 'Поповнити',
  withdrawBtn: 'Зняти',
  bankCreateTx: 'Створювати транзакцію',
  bankCreateTxHint: 'Депозит → витрата • зняття → дохід',

  balanceTrend: 'Тренд балансу',
  currentBalance: 'Поточний баланс',
  noData: 'Немає даних',
  statsPeriod3Months: '3 Міс',
  statsPeriodAll: 'Все',
  statsRangeStart: 'Початок',
  statsRangeEnd: 'Кінець',
  statsNow: 'Зараз',
  statsByDaysWeek: 'По днях (тиждень)',
  statsByMonths3: 'По місяцях (3 міс)',
  statsByMonthsYear: 'По місяцях (рік)',
  statsCurrentMonth: 'Поточний місяць',
  statsIncomeVsExpense: 'Доходи / Витрати',
  statsSaved: 'Заощаджено',
  statsQuick: 'Швидка статистика',
  statsTxCount: 'Транзакцій',
  statsAvgPerDay: 'Сер/день',
  statsLargestExpense: 'Найбільша витрата',
  statsByWeekday: 'Витрати по днях тижня',
  statsByCategory: 'За категоріями',
  statsNoExpenses: 'Витрат немає',
  statsNoIncome: 'Доходів немає',
  statsOthers: 'інших',
  statsPickRangeEnd: 'Оберіть кінець діапазону',
  statsThousandsSuffix: 'к',
  piggyOfTotalGoal: 'від загальної мети',
  piggySaved: 'Накопичено',
  piggyGoal: 'Мета',
  piggyEmptyHint: 'Натисніть +, щоб створити ціль',
  piggyRemaining: 'Залишилось',

  grantAccess: 'Надати доступ',

  tabContainers: 'Ящики',
  containers: 'Контейнери',
  newContainer: 'Новий контейнер',
  containerName: 'Назва',
  containerNamePlaceholder: 'напр. Коробка на антресолях',
  containerLocation: 'Місцезнаходження',
  containerLocationPlaceholder: 'напр. Коридор, верхня полиця',
  noContainers: 'Немає контейнерів',
  searchItems: 'Пошук речей',
  addItem: 'Додати річ',
  itemName: 'Назва речі',
  itemNamePlaceholder: 'напр. Зимові рукавиці',
  noItems: 'Контейнер порожній',
  foundIn: 'Знаходиться в',
  editContainer: 'Редагувати контейнер',
  deleteContainer: 'Видалити контейнер',
  containerItems: 'Речі',
  itemTags: 'Теги (через кому)',
  itemNote: 'Нотатка (необов\'язково)',
  containerPickHint: 'Оберіть коробку, щоб побачити її вміст',
  // Containers v2 (ctr*)
  ctrViewGrid: 'Сітка',
  ctrViewPlaces: 'За місцями',
  ctrAllBoxes: 'Усі коробки',
  ctrNoPlace: 'Без місця',
  ctrPlaces: 'Місця',
  ctrPlaceNew: 'Нове місце',
  ctrPlaceEdit: 'Редагувати місце',
  ctrPlaceName: 'Назва місця',
  ctrPlaceNamePlaceholder: 'Наприклад, Спальня',
  ctrPlaceKind: 'Тип',
  ctrPlaceKindRoom: 'Кімната',
  ctrPlaceKindFurniture: 'Меблі',
  ctrPlaceKindShelf: 'Полиця',
  ctrPlaceKindOther: 'Інше',
  ctrPlaceParent: 'Усередині',
  ctrPlaceTopLevel: 'Верхній рівень',
  ctrPlaceDelete: 'Видалити місце?',
  ctrPlaceDeleteMsg: 'Вкладені місця й коробки перейдуть на рівень вище. Самі коробки не видаляються.',
  ctrPlaceTooDeep: 'Не більше 4 рівнів і не всередину самого себе',
  ctrPlaceCreateHere: 'Нове місце тут',
  ctrPlacesEmpty: 'Місць ще немає. Кімната → шафа → полиця — і коробки по місцях.',
  ctrLegacyLocation: 'Зараз записано рядком: «{loc}»',
  ctrItemQty: 'Кількість',
  ctrItemStatus: 'Статус',
  ctrStatusInBox: 'У коробці',
  ctrStatusLent: 'Позичено',
  ctrStatusDiscarded: 'Викинуто',
  ctrLentTo: 'Кому позичено',
  ctrLentToPlaceholder: 'Наприклад, Петро',
  ctrLentAt: 'У {name}',
  ctrLentCount: '{n} позичено',
  ctrLend: 'Позичити',
  ctrReturned: 'Повернули',
  ctrDiscard: 'Викинути',
  ctrRestore: 'Повернути в коробку',
  ctrShowDiscarded: 'Показати викинуті ({n})',
  ctrHideDiscarded: 'Сховати викинуті',
  ctrEditItem: 'Редагувати річ',
  ctrNewItem: 'Нова річ',
  ctrLentNeedsName: 'Вкажіть, кому позичено',
  ctrQtyLess: 'Менше',
  ctrQtyMore: 'Більше',
  ctrUnits: '{n} шт.',
  ctrItemsOne: 'річ',
  ctrItemsFew: 'речі',
  ctrItemsMany: 'речей',
  ctrEmptyBox: 'Порожньо',
  ctrAddItemHint: 'Введи назву вище і натисни ↑',
  ctrNewItemPlaceholder: 'Нова річ',
  ctrTagsPlaceholder: 'Теги через кому: зима, одяг',
  ctrNotePlaceholder: 'Нотатка: де лежить, стан, розмір',
  ctrDeleteItem: 'Видалити річ?',
  ctrDeleteItemMsg: 'Якщо її просто немає — краще позначити «Викинуто».',
  ctrColor: 'Колір',
  ctrEmptyHint: 'Додай коробку, шафу або місце зберігання',
  ctrFound: 'Знайдено: {n}',
  ctrNothingFound: 'Нічого не знайдено',
  ctrNoBoxesHere: 'Тут коробок немає',
  ctrReadFailed: 'Не вдалося прочитати контейнери. Дані не змінено.',
  ctrRetry: 'Спробувати ще',
  ctrPhotos: 'Фото',
  ctrPhotoAdd: 'Додати фото',
  ctrPhotoCamera: 'Зняти',
  ctrPhotoLibrary: 'З галереї',
  ctrPhotoRemove: 'Прибрати фото',
  ctrPhotoCover: 'Зробити обкладинкою',
  ctrPhotoCoverBadge: 'Обкладинка',
  ctrPhotoLimit: 'Не більше 3 фото',
  ctrPhotoPending: 'Фото ще вивантажується',
  ctrPhotoFailed: 'Не вдалося додати фото',
  ctrPhotoPermission: 'Немає доступу до камери чи галереї. Дозвольте його в налаштуваннях.',
  ctrPhotoUnavailable: 'Ця збірка ще не вміє знімати фото — оновіть застосунок.',
  ctrPhotoQueued: 'Фото збережено на пристрої й вивантажиться, щойно буде мережа',
  ctrScan: 'Сканувати QR',
  ctrScanHint: 'Наведіть камеру на наліпку коробки',
  ctrScanTorch: 'Ліхтарик',
  ctrScanManual: 'Ввести код',
  ctrScanManualPlaceholder: 'Код з наліпки, 10 символів',
  ctrScanManualGo: 'Відкрити',
  ctrScanInvalidCode: 'Код має 10 символів — цифри й латинські літери',
  ctrScanOtherWorkspace: 'Ця наліпка з іншого робочого простору',
  ctrScanNotFoundOffline: 'Коробка не знайдена локально. Підключіться до мережі, щоб перевірити.',
  ctrScanNotFound: 'Коробки з цим кодом немає в цьому просторі.',
  ctrScanChecking: 'Перевіряємо на сервері…',
  ctrScanForeign: 'Це не наліпка Flowi',
  ctrScanSearchAs: 'Шукати як запит',
  ctrScanPermission: 'Щоб сканувати, дозвольте доступ до камери.',
  ctrScanGrant: 'Дозволити',
  ctrScanNoCamera: 'Камера недоступна в цій збірці — введіть код руками.',
  ctrPrint: 'Друк наліпок',
  ctrPrintPreset: 'Формат',
  ctrPrintSmall: 'Мала · 38×21 мм',
  ctrPrintSmallHint: '65 на аркуш; QR і код',
  ctrPrintMedium: 'Середня · 63×34 мм',
  ctrPrintMediumHint: '24 на аркуш; QR, назва, місце',
  ctrPrintLarge: 'Велика · 99×67 мм',
  ctrPrintLargeHint: '8 на аркуш; ще й кількість речей',
  ctrPrintSelect: 'Коробки · обрано {n}',
  ctrPrintSelectAll: 'Обрати всі',
  ctrPrintSelectNone: 'Зняти вибір',
  ctrPrintGo: 'Створити PDF',
  ctrPrintNoCode: 'без коду',
  ctrPrintNoWorkspace: 'Невідомий робочий простір — перезайдіть, щоб друкувати наліпки.',
  ctrPrintFailed: 'Не вдалося створити PDF',
  ctrPrintUnavailable: 'Друк недоступний у цій збірці — оновіть застосунок.',
  ctrQr: 'QR-наліпка',
  ctrQrCreate: 'Створити QR-код',
  ctrQrNone: 'У коробки ще немає наліпки. Код створюється один раз і більше не змінюється.',
  ctrQrHint: 'Скан відкриває вміст лише тим, хто увійшов у цей простір',
  ctrQrPrintOne: 'Друкувати наліпку',
  ctrQuickSearchPlaceholder: 'Пошук речей',
  ctrQuickSearchOpen: 'Відкрити в контейнерах',

  undo: 'Скасувати',
  taskMarkedDone: 'Завдання виконано',
  taskDeleted: 'Завдання видалено',
  noteDeleted: 'Нотатку видалено',
  transactionDeleted: 'Транзакцію видалено',
  amount: 'Сума',
  transactionEdited: 'Транзакцію відредаговано',
  editTransaction: 'Редагувати транзакцію',

  sectionAccount: 'Акаунт',
  authLogin: 'Увійти',
  authRegister: 'Зареєструватись',
  authLogout: 'Вийти',
  logoutConfirm: 'Вийти з акаунта? Синхронізовані дані буде видалено з пристрою (на сервері вони лишаться).',
  authEmail: 'Email',
  authPassword: 'Пароль',
  authPasswordRepeat: 'Повторіть пароль',
  authName: "Ім'я (необов'язково)",
  authInvalidEmail: 'Невірний формат email',
  authInvalidCreds: 'Невірний email або пароль',
  authEmailTaken: 'Цей email вже зайнятий',
  authWeakPassword: 'Пароль занадто слабкий (мін 8 символів)',
  authPasswordsMismatch: 'Паролі не збігаються',
  authNoAccount: 'Немає акаунта? Зареєструватись',
  authHaveAccount: 'Вже є акаунт? Увійти',
  authOfflineError: 'Увімкніть онлайн-режим для входу',
  authNetworkError: 'Перевірте підключення до мережі',
  authServerError: 'Помилка сервера. Спробуйте пізніше',
  authTooManyAttemptsIn: 'Забагато спроб. Спробуйте за {n} хв',
  authShowPassword: 'Показати пароль',
  authHidePassword: 'Сховати пароль',
  budgetOtherCurrenciesHint: 'Транзакції в інших валютах ({n}) не враховано',
  // пункт 1: вкладка «Бюджет» — кілька місяців, збій запису/читання, валюта фільтра
  budgetShowMonth: 'Показати місяць',
  budgetMultiMonthHint: 'Ліміти задаються на місяць. Щоб змінити їх, відкрийте поточний місяць.',
  budgetSaveFailed: 'Ліміт не збережено — зміну скасовано. Спробуйте ще раз.',
  budgetReadOnlyTitle: 'Ліміти зараз лише для перегляду',
  budgetReadOnlyBody: 'Збережені ліміти не прочитались, тож редагування вимкнене, щоб їх не перезаписати. Натисніть «Повторити» вище.',
  budgetPrimaryCurrencyNote: 'Бюджет завжди в основній валюті ({primary}) — ліміти не конвертуються',
  welcomeSubtitle: 'Завдання, фінанси, здоров\'я — приватно і офлайн-first',
  onlineNeedsAccount: 'Для онлайн-функцій потрібен акаунт',
  onlineNeedsAccountMsg: 'Увійдіть або зареєструйтесь, щоб увімкнути онлайн-режим.',
  sessionExpired: 'Сесію завершено. Увійдіть знову.',
  sessionExpiredMsg: 'Увійдіть знову, щоб продовжити синхронізацію. Локальні дані збережено.',

  workspaceScreenTitle: 'Адреса workspace',
  workspaceSubtitle: 'Введіть адресу сервера Flowi, з яким працюватиме застосунок',
  workspaceAddressLabel: 'Адреса сервера',
  workspaceAddressPlaceholder: 'api.flowi.com.ua',
  workspaceCheckButton: 'Перевірити',
  workspaceContinueButton: 'Продовжити',
  workspaceChecking: 'Перевіряємо…',
  workspaceFirstAccountHint: 'Ви створюєте перший акаунт — він стане адміном workspace.',
  workspaceErrorInvalidUrl: 'Некоректна адреса',
  workspaceErrorInsecureUrl: 'http:// дозволено лише для локальної мережі',
  workspaceErrorNetwork: 'Не вдалося з\'єднатися з workspace',
  workspaceErrorNetworkScheme: 'Не вдалося з\'єднатися з workspace. Вкажіть схему явно — https:// або http:// для локального сервера',
  workspaceErrorServerUnavailable: 'Сервер workspace тимчасово недоступний. Спробуйте ще раз',
  workspaceErrorNotWorkspace: 'Це не Flowi workspace або сервер застарів — оновіть сервер',
  workspaceErrorUpdateApp: 'Оновіть застосунок до останньої версії',
  workspaceErrorUpdateServer: 'Оновіть сервер workspace',
  workspaceErrorUpdateAppTo: 'Оновіть застосунок до версії {v}',
  updateRequiredTitle: 'Оновіть застосунок',
  updateRequiredTitleNewApp: 'Встановіть новий Flowi',
  updateRequiredBody: 'Ця версія ({current}) більше не підтримується вашим workspace. Потрібна {v} або новіша — оновіть Flowi, щоб продовжити. Дані на сервері збережені.',
  updateRequiredBodyNewApp: 'Flowi переїхав у новий застосунок. Встановіть його зі стору та увійдіть тим самим акаунтом — усі дані на сервері збережені.',
  updateRequiredOpenAppStore: 'Відкрити App Store',
  updateRequiredOpenPlay: 'Відкрити Google Play',
  updateRequiredNoStore: 'Знайдіть «Flowi» у магазині застосунків.',
  updateRequiredRetry: 'Перевірити ще раз',
  updateRequiredChecking: 'Перевіряємо…',
  updateRequiredStillOutdated: 'Версія все ще застаріла. Оновіть застосунок і спробуйте знову.',
  updateRequiredChangeWorkspace: 'Змінити адресу workspace',
  settingsShareStats: 'Ділитися анонімною статистикою',
  settingsShareStatsHint: 'Лише факти на кшталт «запрошення прийнято» — без тексту задач, імен і email. Допомагає покращувати Flowi.',
  workspaceErrorChanged: 'Ця адреса тепер веде на інший workspace. Перевірте адресу ще раз і продовжіть — це вийде з поточного акаунта.',
  workspaceChangeLink: 'Змінити workspace',
  workspaceSwitchConfirmTitle: 'Змінити workspace?',
  workspaceSwitchConfirmMsg: 'Це вихід із поточного акаунта. Локальні дані цього workspace буде видалено з пристрою (на сервері вони лишаться).',
  workspaceSwitchOutboxWarning: 'Є незбережені зміни — намагаємось синхронізувати перед виходом…',
  workspaceSwitchButton: 'Змінити workspace',
  workspaceSwitchSyncFailedTitle: 'Не вдалося синхронізувати',
  workspaceSwitchSyncFailedMsg: 'Частина незбережених змін не дійшла до сервера. Продовжити зміну workspace все одно? Ці зміни буде втрачено.',
  workspaceSwitchProceedAnyway: 'Продовжити (втратити зміни)',
  workspaceIncompatibleTitle: 'Workspace недоступний',
  workspaceCurrentLabel: 'Поточний workspace',
  authRegistrationPending: 'Заявку на реєстрацію ще розглядають',
  authRegistrationRejected: 'Заявку відхилено',

  registrationPendingTitle: 'Заявку надіслано',
  registrationPendingMsg: 'Адміністратор workspace розгляне заявку. Ви дізнаєтесь про рішення тут і через сповіщення.',
  registrationPendingChecking: 'Перевіряємо статус…',
  registrationPendingRejectedTitle: 'Заявку відхилено',
  registrationPendingRejectedMsg: 'Адміністратор workspace відхилив заявку.',
  registrationPendingBack: 'До входу',
  registrationPendingCancel: 'Скасувати заявку',
  registrationPendingCancelConfirm: 'Скасувати заявку на реєстрацію?',

  adminWorkspaceTitle: 'Адміністрування workspace',
  settingsAdminWorkspace: 'Адміністрування workspace',
  adminRequestsSection: 'Заявки на реєстрацію',
  adminUsersSection: 'Користувачі',
  adminSettingsSection: 'Налаштування workspace',
  adminNoRequests: 'Немає заявок',
  adminApprove: 'Погодити',
  adminReject: 'Відхилити',
  adminRejectReasonPrompt: 'Причина відмови (необовʼязково)',
  adminRegistrationModeLabel: 'Режим реєстрації',
  adminRegistrationModeOpen: 'Відкрита',
  adminRegistrationModeApproval: 'За погодженням',
  adminMakeAdmin: 'Зробити адміном',
  adminRevokeAdmin: 'Забрати права адміна',
  adminDeactivateUser: 'Деактивувати',
  adminActivateUser: 'Активувати',
  adminConfirmRevokeAdminMsg: 'Забрати права адміністратора у «{name}»? Ця дія оборотна лише іншим адміном.',
  adminConfirmDeactivateMsg: 'Деактивувати «{name}»? Користувач втратить доступ до workspace, доки ви не активуєте його знову.',
  adminYouLabel: '(ви)',
  adminInvitedByLabel: 'Запросив(ла)',
  adminLastAdminError: 'Це останній активний адмін workspace',
  adminCannotDeactivateSelfError: 'Не можна деактивувати самого себе',
  adminAlreadyDecidedError: 'Заявку вже розглянуто',
  adminEmailTakenError: 'Хтось із такою поштою вже зареєструвався інакше',
  adminAdminBadge: ' · адмін',
  adminOffBadge: ' · вимкнено',
  adminLoadError: 'Не вдалося завантажити дані адміністрування',
  adminRetry: 'Повторити',
  adminActionFailedTitle: 'Дія не виконана',

  mergeDataTitle: 'Знайдено дані в акаунті',
  mergeDataMsg: 'В акаунті вже є дані. Об\'єднати їх із локальними, чи використати дані акаунта (локальні буде стерто)?',
  mergeDataMerge: 'Об\'єднати',
  mergeDataUseAccount: 'Використати дані акаунта',

  later: 'Пізніше',
  cloudSync: 'Хмарна синхронізація',
  syncNow: 'Синхронізувати зараз',
  lastSyncAt: 'Синхронізовано',
  syncPending: 'очікує',
  syncError: 'Помилка синхронізації',
  syncConflictsCount: 'конфліктів',
  syncGuestHint: 'Увійдіть або зареєструйтесь для синхронізації',
  syncOfflineHint: 'Увімкніть онлайн-режим для синхронізації',
  syncLocalOnlyTitle: 'Є лише на цьому пристрої',
  syncLocalOnlyHint: 'Ці записи жодного разу не доїхали до сервера, тож на інших пристроях їх немає. Звичайна синхронізація їх не відправить — вона працює з чергою, а вони до неї не потрапили.',
  syncLocalOnlyAction: 'Відвантажити все на сервер',
  localDesktopSync: 'Локальна синхронізація з десктопом',
  offlineReadOnly: 'Офлайн: лише перегляд',
  a11yOptions: 'Опції',
  a11yViewMode: 'Режим перегляду',
  a11yPrevMonth: 'Попередній місяць',
  a11yNextMonth: 'Наступний місяць',
  a11yClearDate: 'Скинути дату',
  a11ySubtaskActions: 'Дії з підзавданням',
  a11ySaveSubtask: 'Зберегти підзавдання',

  authForgotPassword: 'Забули пароль?',
  authForgotPasswordTitle: 'Відновлення пароля',
  authSendCode: 'Надіслати код',
  authCodeSentHint: 'Введіть 6-значний код із листа та новий пароль',
  authEnterCode: 'Код підтвердження',
  authNewPassword: 'Новий пароль',
  authChangePasswordBtn: 'Змінити пароль',
  authCodeInvalid: 'Невірний код підтвердження',
  authCodeExpired: 'Код протермінований. Запросіть новий',
  authTooManyAttempts: 'Забагато спроб. Спробуйте пізніше',

  accountManage: 'Керування акаунтом',
  accountDisplayName: "Ім'я",
  accountSaveName: "Зберегти ім'я",
  accountNameSaved: "Ім'я збережено",
  accountOldPassword: 'Старий пароль',
  accountChangePassword: 'Зміна пароля',
  accountPasswordChanged: 'Пароль успішно змінено',
  accountDangerZone: 'Небезпечна зона',
  accountDeleteAccount: 'Видалити акаунт',
  accountDeleteConfirmTitle: 'Видалити акаунт?',
  accountDeleteConfirmMsg: 'Ця дія незворотна. Синхронізовані дані буде видалено з сервера.',
  accountDeletedMsg: 'Акаунт видалено. Локальні дані залишились на пристрої.',
  accountDeleteConfirmPwd: 'Введіть пароль для підтвердження',
  accountDeleteOwnsProjectsError: 'Ви власник проєктів з іншими учасниками — спершу передайте власність над ними.',
  accountDeleteLastAdminError: 'Ви єдиний активний адмін workspace — спершу призначте іншого адміна.',

  shareInviteBtn: 'Поділитись запрошенням',
  shareInviteText: '{name} запрошує тебе у спільну групу\nКод: {code}\n{link}',

  activeTimers: 'Активні таймери',
  newTimer: 'Новий таймер',
  noActiveTimers: 'Немає активних таймерів',
  noActiveTimersHint: 'Запустіть таймер із завдання або створіть вільний',
  fullscreenTimers: 'На весь екран',
  focusMode: 'Зосередження',
  exitFullscreen: 'Вийти',
  startTimerAction: 'Запустити таймер',
  stopTimerAction: 'Зупинити таймер',
  budgetUncounted: 'не враховано — немає курсу',
  projectDeadline: 'Термін проєкту',
  dateInputFormatHint: 'РРРР-ММ-ДД',
  invalidDateInput: 'Невірна дата. Формат: РРРР-ММ-ДД, напр. 2026-09-19.',
  projectDescription: 'Опис',
  projectTasks: 'Задачі',
  projectTracked: 'Відпрацьовано',
  projectOverdueTasks: 'прострочено',
  projectNearest: 'Найближча задача',
  projectAddTask: 'Додати задачу',
  projectNoTasks: 'Задач ще немає',
  projectNoTasksHint: 'Додайте першу — вона одразу потрапить у цей проєкт',
  projectGroupByLabel: 'Групувати:',
  projectGroupByNone: 'Без групування',
  projectPickHint: 'Оберіть проєкт, щоб побачити його задачі',
  projectDone: 'виконано',
  projectTimelineSpread: 'розкид дедлайнів',
  projectTimelineEmpty: 'дедлайнів немає',
  sprints: 'Спринти',
  sprintNew: 'Новий спринт',
  sprintNamePlaceholder: 'Назва спринта',
  sprintRename: 'Перейменувати спринт',
  sprintClose: 'Закрити спринт',
  sprintReopen: 'Відкрити знову',
  sprintClosedLabel: 'закритий',
  sprintBacklog: 'Беклог',
  sprintNoSprints: 'Спринтів ще немає',
  sprintNoSprintsHint: 'Спринт — іменована пачка задач проєкту. Дати в нього необовʼязкові й потрібні лише для статистики: у «Сьогодні» задачу тягне її власний дедлайн',
  sprintEmpty: 'Порожній',
  sprintMoveTitle: 'Куди перенести незавершені?',
  sprintMoveHint: 'Завершені лишаються в закритому спринті як є',
  sprintMoveToBacklog: 'У беклог проєкту',
  sprintPick: 'Спринт',
  sprintNoProject: 'Спочатку оберіть проєкт — задача без проєкту у спринт не потрапляє',
  sprintField: 'Спринт',
  sprintClosedSuffix: '(закритий)',
  sprintForeignProject: 'Інший проєкт',
  sprintAddTaskIn: 'Нова задача у «{name}»',
  sprintAddTaskA11y: 'Додати задачу',
  // ── Статистика проєктів і спринтів (projects-analytics §8.1) ──
  projectInProgress: 'в роботі',
  projectAssigned: 'призначено',
  projectUnassigned: 'без виконавця',
  projectBacklog: 'без спринту',
  // пункт 6: сортування й фільтр списку проєктів
  projectSortLabel: 'Сортування',
  projectSortSmart: 'Розумне',
  projectSortStatus: 'Статус',
  projectSortProgress: 'Прогрес',
  projectSortUpdated: 'Оновлено',
  projectSortName: 'А–Я',
  projectListFilterLabel: 'Фільтр за статусом',
  projectListStatusOverdue: 'Прострочені',
  projectListStatusActive: 'У процесі',
  projectListStatusEmpty: 'Порожні',
  projectListStatusDone: 'Завершені',
  projectListFilterNoMatch: 'Жоден проєкт не підходить під фільтр',
  projectListFilterReset: 'Скинути фільтр',
  projectFunnelA11y: '{n} із {total} задач: {label}',
  projectFlagA11y: '{n} із {open} відкритих задач: {label}',
  sprintCurrent: 'Поточний спринт',
  sprintDaysLeft: 'лишилось днів: {n}',
  sprintLastDay: 'останній день',
  sprintOverdue: 'термін спринта минув',
  sprintOverdueDays: 'термін минув, днів тому: {n}',
  sprintUndated: 'без дат',
  sprintProgressA11y: 'Прогрес спринта «{name}»: {done} із {total}',
  sprintStartDate: 'З (РРРР-ММ-ДД)',
  sprintEndDate: 'По, включно (РРРР-ММ-ДД)',
  sprintDatesHint: 'Дати необовʼязкові: обидві або жодної. Потрібні для велосіті й згоряння спринта',
  sprintDatesPartial: 'Вкажіть обидві дати або очистьте обидві',
  sprintDatesInvalid: 'Дата має бути у форматі РРРР-ММ-ДД',
  sprintDatesOrder: 'Кінець не може бути раніше за початок',
  sprintDatesOverlap: 'Перетинається зі спринтами: {names}',
  sprintNotDated: 'Дати не вказано — велосіті й згоряння для цього спринта недоступні',
  velocityTitle: 'Велосіті',
  velocityNotEnough: 'Замало даних для прогнозу',
  velocityAverage: 'середня: {n} (≈{w} за тиждень)',
  velocityDays: 'днів: {n}',
  velocityTasks: 'задач: {n}',
  velocityForecast: 'Прогноз: ≈{weeks} тиж. · відкритих задач: {open} · спринтів у вибірці: {n}',
  velocitySample: 'спринтів у вибірці: {n}',
  velocityUndated: 'Закритих спринтів без дат: {n} — у велосіті не враховані',
  velocityEmpty: 'Ще немає закритих спринтів із датами',
  burndownTitle: 'Згоряння спринта',
  burndownIdeal: 'ідеал',
  burndownActual: 'факт',
  burndownScope: 'обсяг (поточний): {n}',
  burndownNoDoneDate: 'без дати завершення: {n}',
  burndownCarriedIn: 'закрито до старту: {n}',
  burndownInsufficient: 'Недостатньо історії для згоряння: {n} із {total} задач без дати завершення',
  burndownShow: 'Показати згоряння спринта',
  burndownHide: 'Сховати згоряння спринта',
  portfolioKpi: 'Портфель',
  portfolioProjects: 'проєктів',
  portfolioTasks: 'задач',
  portfolioCollapse: 'Згорнути портфель',
  portfolioExpand: 'Розгорнути портфель',
  doneByWeekTitle: 'Виконано за тиждень',
  portfolioWeeksTotal: 'усього за {n} тиж.: {count}',
  portfolioAvgWeekly: 'в середньому за календарний тиждень: {n}',
  portfolioEarlier: 'раніше: {n}',
  openFullTaskForm: 'Відкрити повну форму',
  projectMeetingsPast: 'Минулі ({count})',
  projectMeetingsEmpty: 'Зустрічей у проєкті немає',
  projectMeetingsNoUpcoming: 'Найближчих зустрічей немає',
  projectAnalytics: 'Аналітика',
  projectAnalyticsHint: 'Графіки йдуть за вибраним проєктом; «Витрачений час» лишається по всьому списку — одна смуга ні з чим не порівнюється',
  chartColumns: 'Де стоять задачі',
  chartDoneWeeks: 'Виконано по тижнях',
  chartDeadlinesAhead: 'Дедлайни попереду',
  chartTimeSpent: 'Витрачений час',
  chartWeeksSpan: 'тижнів',
  chartTimerSessions: 'сесії таймера',
  chartNoTasksInScope: 'У цих проєктах немає задач',
  chartNoSessions: 'Жодної завершеної сесії таймера',
  chartDoneEarlier: 'Закрито раніше за це вікно',
  chartDoneUndated: 'Завершених без дати завершення в журналі — у графік не потрапили',
  chartOverdueDebt: 'Прострочено — це борг, а не план',
  chartBeyondHorizon: 'З дедлайном далі за горизонт',
  chartNoDeadline: 'Незавершених без дедлайну',
  ganttLegendReal: 'Справжня дата початку',
  ganttLegendEstimated: 'Початок узято з дати створення — тривалість завищена',
  ganttLegendColor: 'Колір смуги — колір проєкту',
  ganttToday: 'Сьогодні',
  ganttNothingToDraw: 'Немає задач, які можна покласти на шкалу',
  ganttNoStartDate: 'Немає жодної смуги — задач без дати початку й без дати створення',
  ganttHidden: 'Не вмістилось у шкалу',
  ganttStartFromCreated: 'початок із дати створення',
  ganttStartExact: 'точний початок',
  ganttEndDeadline: 'до дедлайну',
  ganttEndDone: 'фактично завершено',
  ganttEndOpen: 'досі йде',
  ganttDaysShort: 'дн.',
  dialPicker: 'Циферблат',
  dialDigits: 'Цифри',
  dialRings: 'Кільця',
  dialChrono: 'Хронограф',
  dialFlip: 'Табло',
  dialDots: 'Сітка секунд',
  dialArc: 'Дуга',
  dialHourglass: 'Пісочний годинник',
  dialOrbit: 'Орбіта',
  dialSegment: 'Семисегментний',
  dialTape: 'Лінійка',
  dialMakeDefault: 'Зробити типовим',
  dialIsDefault: 'Типовий',
  dialMakeDefaultHint: 'Довге натискання — зробити типовим',
  timersCountOne: '{n} таймер',
  timersCountFew: '{n} таймери',
  timersCountMany: '{n} таймерів',
  activeTimersExpandA11y: 'Показати всі активні таймери',
  timerKindTask: 'Завдання',
  timerKindMeeting: 'Зустріч',
  timerKindAdhoc: 'Вільний таймер',
  // пункт 5: мітка таймера — проєкт замість частини доби
  timerProjectPersonal: 'Особисте',
  attachTask: 'Прикріпити завдання',
  detachTask: 'Відкріпити',
  pickTaskTitle: 'Яке завдання відлічуємо?',
  freeTimerHint: 'Без завдання час запишеться лише в історію трекера',
  timerLabel: 'Таймер',
  parallelTimers: 'Паралельно',
  meetingNotTracked: 'Час не трекався',
  meetingTrackedBefore: 'Разом до цього: {time}',
  meetingTimerStart: 'Старт',
  meetingTimerStop: 'Стоп',
  meetingTimerStartA11y: 'Почати таймер зустрічі',
  meetingTimerStopA11y: 'Зупинити таймер зустрічі',
  meetingRecordings: 'Записи ({n})',
  meetingRecordingItem: 'Запис {n}',
  meetingRecord: 'Записати',
  meetingDaysAgo: '{n} дн тому',
  meetingOpenLink: 'Відкрити посилання',
  collapseList: 'Згорнути',
  discardTaskEditTitle: 'Скасувати редагування?',
  discardTaskEditMsg: 'Незбережені зміни завдання буде втрачено.',
  discardChanges: 'Не зберігати',
  navSubscriptions: 'Підписки',
  subNew: 'Нова підписка',
  subEditTitle: 'Редагувати підписку',
  subName: 'Назва',
  subNamePlaceholder: 'Напр. Netflix',
  subAmountPerCycle: 'Сума за період',
  subPeriod: 'Період',
  subEvery: 'Кожні',
  subNextPayment: 'Наступна оплата',
  subEndDate: 'Дата завершення',
  subIndefinite: 'Безстроково',
  subSetEndDate: 'Вказати дату',
  subReminder: 'Нагадати',
  subReminderDayOf: 'У день оплати',
  subReminder1: 'За 1 день',
  subReminder3: 'За 3 дні',
  subReminder7: 'За 7 днів',
  subColor: 'Колір',
  subNoCategory: 'Без категорії',
  subNoAccount: 'Без рахунку',
  subAccountHint: 'Типовий рахунок для «Оплачено». «Продовжено» баланс не змінює',
  subUrl: 'Посилання',
  subRenew: 'Продовжено',
  subRenewConfirm: 'Підтвердити',
  subRenewHint: 'Наступна оплата переїде на {date}. Операцію у фінансах не буде створено.',
  subRenewAmount: 'Сума за цей період',
  subRenewStale: 'Цю підписку вже продовжено на іншому пристрої. Перевірте дату наступної оплати.',
  subOverdue: 'Прострочено',
  subArchiveAction: 'В архів',
  subArchivedChip: 'В архіві',
  subEnded: 'Завершилась {date}',
  subArchiveCount: 'Архів ({count})',
  subDeleteTitle: 'Видалити підписку?',
  subDeleteMsg: '«{name}» і її історію продовжень буде видалено на всіх пристроях.',
  subHistory: 'Історія продовжень',
  subHistoryEmpty: 'Ще не продовжували',
  subPerMonth: '/міс',
  subPerYear: '/рік',
  subTotals: 'Разом',
  subEmptyTitle: 'Підписок ще немає',
  subEmptyHint: 'Додайте регулярні платежі — нагадаємо перед оплатою',
  subSelectHint: 'Оберіть підписку, щоб побачити деталі',
  subInDays: 'через {n} дн.',
  subOverdueDays: 'прострочено {n} дн.',
  subUpcoming: 'Найближчі оплати',
  subUpcomingWithin: 'Найближчі {n} днів',
  subFormInvalid: 'Вкажіть назву, суму більше 0 і коректну дату оплати.',
  subEndBeforeNext: 'Дата завершення раніша за наступну оплату.',
  subProjectEmpty: 'Немає підписок',
  subNoProjectFilter: 'Без проєкту',
  subSaveError: 'Не вдалося зберегти підписку. Спробуйте ще раз.',
  subNotifBeforeTitle: 'Скоро оплата підписки',
  subNotifBeforeBody: '{name}: {amount} — {date}',
  subNotifDueTitle: 'Сьогодні оплата підписки',
  subNotifDueBody: '{name}: {amount}',
  subNotifOverdueTitle: 'Прострочена оплата підписки',
  subNotifOverdueBody: '{name}: {amount}. Позначте «Продовжено», коли оплатите.',
  subNotifEndTitle: 'Підписка скоро завершиться',
  subNotifEndBody: '{name} — {date}',

  // Локальні нагадування (store/notifications.ts)
  notifChannelReminders: 'Нагадування',
  notifTaskTitle: 'Завдання',
  notifSubtaskTitle: 'Підзавдання',
  notifMeetingTitle: 'Зустріч через 15 хв',

  // Простір проєкту (WORKSPACE_PROJECTS_PLAN.md §3)
  projectMyWork: 'Моя робота',
    projectBacklogNav: 'Беклог', projectArchive: 'Архів',
  projectDiscussions: 'Обговорення',
  projectTeam: 'Команда',
  projectWorkload: 'Навантаження',
  projectNavOverview: 'Огляд',
  projectNotFound: 'Проєкт не знайдено',
  overviewHoursThisWeek: 'Годин за тиждень',
  overviewUpcomingMeetings: 'Найближчі наради',
  overviewBudgetSpent: 'Витрачено',
  notesSortTitle: 'За назвою',
  notesSearch: 'Пошук у нотатках',
  notesPersonal: 'Особисті',
  notesSelectHint: 'Виберіть нотатку або створіть нову',
  notesNoResults: 'Нічого не знайдено. Змініть запит або фільтр.',
  notesReadOnly: 'Лише перегляд',
  notesUnsavedTitle: 'Незбережена нотатка',
  notesUnsavedBody: 'Залишитися в редакторі чи відкинути зміни?',
  notesEmptyError: 'Додайте заголовок або текст нотатки.',
  notesSaveError: 'Не вдалося зберегти. Текст залишився в редакторі — спробуйте ще раз.',
  notesReadError: 'Не вдалося прочитати нотатки. Повторіть спробу.',
  notesRetry: 'Повторити',
  notesDeleteConfirm: 'Видалити цю нотатку з усіх синхронізованих пристроїв?',
  noteBodyPlaceholder: 'Текст нотатки',
  timeNoEntries: 'Ще немає записів часу',
  projectModuleDisabled: 'Цей розділ вимкнено в налаштуваннях проєкту',
  projectBudgetOwnerOnly: 'Бюджет бачить лише власник проєкту',
  projectBudgetLimit: 'Бюджет на місяць',
  projectBudgetTransactions: 'Витрати проєкту',
  projectBudgetNoTransactions: 'Ще немає витрат',
  projectSettingsInfo: 'Проєкт',
  projectNamePlaceholder: 'Назва проєкту',
  projectDescriptionPlaceholder: 'Опис',
  projectTemplateLabel: 'Шаблон',
  projectTemplateSimple: 'Простий',
  projectTemplateWork: 'Робочий',
  projectSettingsModules: 'Розділи',
  projectSettingsStatuses: 'Статуси завдань',
  projectStatusAdd: 'Додати статус',
  projectStatusSeed: 'Скопіювати типові статуси',
  projectStatusNew: 'Новий статус',
  statusTypeTodo: 'До роботи',
  statusTypeInProgress: 'У процесі',
  statusTypeDone: 'Готово',
  projectExitToPersonal: 'Особисте',
  twInviteHint: 'Проєкт створено. Запросіть команду або пропустіть цей крок.',
  twInvite: 'Запросити учасників',
  twSkipInvite: 'Пропустити',
  twMilestones: 'Контрольні точки',
  twMilestoneTitle: 'Назва контрольної точки',
  twMilestoneDate: 'Дата (РРРР-ММ-ДД)',
  twMilestoneTasks: 'Завдання контрольної точки',
  twAddMilestone: 'Додати контрольну точку',
  twNoDeadline: 'Без строку',
  twNoTasks: 'Немає завдань',
  twSaveAvailability: 'Зберегти доступність',
  projectOpeningA11y: 'Відкриваємо проєкт',
  projectReassignTitle: 'Кому передати незавершені завдання й перевірки?',
  projectLeaveUnassigned: 'Залишити непризначеними',
  twTeamProgress: 'Командний прогрес',
  twCounts: 'Готово {done}/{total} · На перевірці {pending} · Перешкоди {blocked} · Прострочено {overdue}',
  twQueueReviews: 'Потрібна моя перевірка',
  twQueueBlockers: 'Від мене очікується дія',
  twQueueAssigned: 'Мої завдання',
  twQueueAvailable: 'Можна взяти в роботу',
  twAllActive: 'Усі активні завдання',
  twWorkloadHint: 'Поточний тиждень і прострочена робота. Безстрокові завдання показані окремо.',
  twMyAvailability: 'Моя доступність, годин на тиждень',
  twActiveCount: 'Активних завдань: {n}',
  twAvgTime: 'Середній час: {avg} · Вибірка: {n}',
  twForecast: 'Прогноз: {value}',
  twMinutesShort: '{n} хв',
  twHoursShort: '{n} год',
  twMemberAvailability: 'Доступність, год/тиждень',
  twSaveMemberAvailability: 'Зберегти доступність учасника',
  projectBackToProjects: 'Усі проєкти',
  projectBackToProjectsA11y: 'Назад до списку проєктів',
  projectSidebarCollapse: 'Згорнути сайдбар',
  projectSidebarExpand: 'Розгорнути сайдбар',
  projectNavGroupTasks: 'Завдання',
  projectNavGroupWork: 'Робота',
  projectNavGroupTeam: 'Команда',
  projectSwitchProjectA11y: 'Проєкт {name}. Змінити проєкт',
  projectThemeToLight: 'Світла тема',
  projectThemeToDark: 'Темна тема',
  sprintArchive: 'Архівувати спринт',
  sprintUnarchive: 'Повернути з архіву',
  sprintArchivedBadge: 'Архів',
  sprintArchiveHint: 'Архівувати можна лише закритий спринт',
  sprintShowArchived: 'Показати архівні',
  sprintArchivedCount: 'Архівні · {n}',
  sprintListMenu: 'Сортування й фільтр спринтів',
  sprintSortStartDesc: 'Спочатку новіші',
  sprintSortStartAsc: 'Спочатку старіші',
  sprintSortName: 'За назвою',
  sprintSortProgress: 'За статусом і прогресом',
  sprintStatusFilterA11y: 'Фільтр спринтів за статусом',
  sprintStatusAll: 'Усі',
  sprintStatusPlanned: 'Заплановані',
  sprintStatusActive: 'Активні',
  sprintStatusCompleted: 'Завершені',
  sprintExpandAll: 'Розгорнути всі',
  sprintCollapseAll: 'Згорнути всі',
  sprintNoMatch: 'Немає спринтів за цим фільтром',
  sprintResetFilters: 'Скинути фільтр',
  pbSection: 'Розділ',
  pbIdeas: 'Ідеї',
  pbBugs: 'Баги',
  pbIdea: 'Ідея',
  pbBug: 'Баг',
  pbSearch: 'Пошук',
  pbAssignedToMe: 'Призначені мені',
  pbSprint: 'Спринт',
  pbAllSprints: 'Усі спринти',
  pbNoSprint: 'Без спринта',
  pbAssignee: 'Виконавець',
  pbAll: 'Усі',
  pbUnassigned: 'Не призначено',
  pbPriority: 'Пріоритет',
  pbNoPriority: 'Без пріоритету',
  pbSort: 'Сортування',
  pbNewest: 'Новіші',
  pbOldest: 'Старіші',
  pbName: 'Назва',
  pbDoneFrom: 'Завершено від (РРРР-ММ-ДД)',
  pbDoneTo: 'Завершено до (РРРР-ММ-ДД)',
  pbResetFilters: 'Скинути фільтри',
  pbNewIdea: 'Нова ідея',
  pbNewBug: 'Новий баг',
  pbMoveToSprint: 'Перенести у спринт',
  pbToTask: 'Перетворити на завдання',
  pbStartWork: 'В роботу',
  pbEmpty: 'Немає записів',
  pbIdeaTitle: 'Назва ідеї',
  pbBugTitle: 'Назва багу',
  pbIdeaBody: 'Ідея та очікувана користь',
  pbBugBody: 'Опис проблеми',
  pbBugSteps: 'Кроки відтворення',
  pbBugExpected: 'Очікуваний результат',
  pbBugActual: 'Фактичний результат',
  pbSeverity: 'Важливість',
  pbSeverityLow: 'Низька',
  pbSeverityNormal: 'Звичайна',
  pbSeverityHigh: 'Висока',
  pbSeverityCritical: 'Критична',
  pbStepsPrefix: 'Кроки',
  pbExpectedPrefix: 'Очікувано',
  pbActualPrefix: 'Фактично',
  pbFilters: 'Фільтри',
  pdSearch: 'Пошук обговорень',
  pdAll: 'Усі',
  pdTopics: 'Топіки',
  pdChats: 'Чати',
  pdArchive: 'Архів',
  pdTopic: 'Топік',
  pdChat: 'Чат',
  pdNew: 'Нове обговорення',
  pdEdit: 'Редагувати',
  pdArchiveAction: 'Архівувати',
  pdRestore: 'Відновити',
  pdCreateTask: 'Створити завдання з теми',
  pdLinkedTasks: 'Пов’язані завдання',
  pdTitle: 'Назва обговорення',
  pdBody: 'Опис',
  pdTaskFallback: 'Завдання',
  projectSwitcherTitle: 'Проєкти',
  projectSwitcherRecent: 'Нещодавні',
  projectSwitcherAll: 'Усі проєкти',
  projectSwitcherEmpty: 'Проєктів ще немає',

  projectMembersTitle: 'Учасники',
  workTeams: 'Робочі команди',
  workTeam: 'Робоча команда',
  workTeamMembers: 'Учасники команди',
  workTeamProjects: 'Проєкти команди',
  workTeamAudit: 'Журнал змін',
  workTeamsEmptyTitle: 'Робочих команд ще немає',
  workTeamsEmptyBody: 'Робоча команда — постійна група людей. Привʼяжіть її до проєкту, і її учасники отримають доступ без окремих запрошень.',
  workTeamCreate: 'Створити команду',
  workTeamNameLabel: 'Назва',
  workTeamNamePlaceholder: 'Напр., Дизайн',
  workTeamMembersCount: 'Учасників: {n}',
  workTeamProjectsCount: 'Проєктів: {n}',
  workTeamArchived: 'В архіві',
  workTeamOnlineOnly: 'Робочі команди доступні лише онлайн.',
  workTeamLoadError: 'Не вдалося завантажити робочі команди.',
  workTeamOpenA11y: 'Відкрити робочу команду {name}',
  workTeamRoleAdmin: 'Адміністратор',
  workTeamRoleMember: 'Учасник',
  workTeamRoleViewer: 'Глядач',
  workTeamRoleHint: 'Роль у команді не є роллю в проєкті: адміністратор і учасник отримують у проєктах роль «Учасник», глядач — «Глядач».',
  workTeamRoleLabel: 'Роль',
  workTeamStatusPending: 'Запрошено',
  workTeamPendingInvite: 'Вас запрошено до цієї робочої команди. Після прийняття ви отримаєте доступ до її проєктів.',
  workTeamAccept: 'Прийняти',
  workTeamDecline: 'Відхилити',
  workTeamAccepted: 'Ви в команді. Відкрито проєктів: {n}.',
  workTeamRename: 'Перейменувати',
  workTeamArchive: 'Архівувати команду',
  workTeamArchiveConfirm: 'Архівна команда більше не дає доступу. Учасники втратять доступ до привʼязаних проєктів, якщо не мають там прямого членства.',
  workTeamDelete: 'Видалити команду',
  workTeamDeleteConfirm: 'Видалити «{name}»? Цю дію не можна скасувати.',
  workTeamActions: 'Дії з командою',
  workTeamInviteByEmail: 'Запросити за email',
  workTeamInviteHint: 'Людина мусить мати акаунт у цьому workspace. Доступ до проєктів команди зʼявиться лише після того, як вона прийме запрошення.',
  workTeamInviteSend: 'Запросити',
  workTeamInvited: 'Запрошення надіслано: {email}',
  workTeamEmailPlaceholder: 'email@example.com',
  workTeamChangeRole: 'Змінити роль',
  workTeamRemoveMember: 'Видалити з команди',
  workTeamCancelInvite: 'Скасувати запрошення',
  workTeamLeave: 'Вийти з команди',
  workTeamMemberActionsA11y: 'Дії з учасником {name}',
  workTeamRemoveConfirm: '{name} втратить доступ через цю команду до проєктів ({n}): {projects}. Проєкти, де людина має пряме членство, лишаться.',
  workTeamRemoveConfirmNone: '{name} буде видалено з команди. Привʼязаних проєктів, які бачите ви, немає.',
  workTeamLeaveConfirm: 'Ви втратите доступ до проєктів ({n}): {projects}.',
  workTeamLeaveConfirmNone: 'Ви вийдете з команди. Доступ до проєктів, які ви бачите, не зміниться.',
  workTeamKeepDirectHint: 'Проєкти, де є пряме членство або доступ через іншу команду, лишаться. Показано лише проєкти, які бачите ви.',
  workTeamLinkProject: 'Привʼязати проєкт',
  workTeamLinkHint: 'Привʼязати можна лише власний неприватний проєкт. Максимальна роль обмежує, що учасники команди можуть робити в ньому.',
  workTeamLinkNoProjects: 'Немає проєктів для привʼязки. Зробіть свій проєкт неприватним на екрані «Учасники» проєкту.',
  workTeamLinkPrivateBadge: 'Приватний',
  workTeamMaxRole: 'Максимальна роль',
  workTeamUnlink: 'Відвʼязати',
  workTeamUnlinkConfirm: 'Учасники команди втратять доступ до «{name}», якщо не мають там прямого членства.',
  workTeamLinked: 'Привʼязано. Доступ змінився для: {n}.',
  workTeamProjectsEmpty: 'Привʼязаних проєктів, які бачите ви, немає.',
  workTeamMyRoleInProject: 'Моя роль: {role}',
  workTeamAuditEmpty: 'Подій ще немає.',
  workTeamAuditMore: 'Показати ще',
  workTeamAuditHiddenProject: 'прихований проєкт',
  workTeamAuditSomeone: 'Хтось',
  workTeamAuditAffected: 'проєктів: {n}',
  workTeamAuditTeamCreated: 'створює команду',
  workTeamAuditTeamRenamed: 'перейменовує команду',
  workTeamAuditTeamArchived: 'архівує команду',
  workTeamAuditMemberInvited: 'запрошує',
  workTeamAuditMemberJoined: 'приєднується',
  workTeamAuditMemberDeclined: 'відхиляє запрошення',
  workTeamAuditMemberRoleChanged: 'змінює роль',
  workTeamAuditMemberRemoved: 'видаляє з команди',
  workTeamAuditMemberLeft: 'виходить з команди',
  workTeamAuditProjectLinked: 'привʼязує проєкт',
  workTeamAuditProjectUnlinked: 'відвʼязує проєкт',
  workTeamAuditLinkRoleChanged: 'змінює максимальну роль',
  workTeamAuditUnknown: 'змінює команду',
  workTeamErrNotFound: 'Робочу команду не знайдено або ви вже не її учасник.',
  workTeamErrProjectNotFound: 'Проєкт не знайдено або ви не його учасник.',
  workTeamErrUserNotFound: 'Акаунта з таким email немає. Запросити можна лише зареєстрованого користувача.',
  workTeamErrForbidden: 'Недостатньо прав для цієї дії.',
  workTeamErrInvalidName: 'Назва має бути від 1 до 120 символів.',
  workTeamErrInvalidRole: 'Недопустима роль.',
  workTeamErrLastAdmin: 'У команді має лишитися хоча б один адміністратор. Спершу призначте іншого.',
  workTeamErrHasProjects: 'Спершу відвʼяжіть усі проєкти або архівуйте команду.',
  workTeamErrAlreadyMember: 'Ця людина вже в команді або вже запрошена.',
  workTeamErrAlreadyLinked: 'Цей проєкт уже привʼязано до команди.',
  workTeamErrProjectPrivate: 'Проєкт приватний. Зробіть його неприватним на екрані «Учасники» проєкту.',
  workTeamErrLimit: 'Досягнуто ліміту: до 50 учасників і 50 проєктів у команді.',
  workTeamErrOwnerCannotLeave: 'Власник не може вийти з проєкту — спершу передайте власність.',
  workTeamErrOffline: 'Немає зʼєднання. Робочі команди змінюються лише онлайн.',
  workTeamErrNetwork: 'Сервер не відповідає. Спробуйте ще раз.',
  workTeamErrGeneric: 'Не вдалося виконати дію. Спробуйте ще раз.',
  projectMemberSourceDirect: 'Пряме',
  projectMemberSourceWorkTeam: 'Через команду',
  projectMemberSourceOwner: 'Власник',
  projectMemberViaWorkTeams: 'Робочі команди: {names}',
  projectMemberOverridden: 'Пряма роль перекриває командну',
  projectMemberInherit: 'Повернути до успадкування',
  projectMemberInheritConfirm: 'Пряму роль {name} буде прибрано, і роль визначатиме робоча команда ({workTeams}). Вона може стати вищою або нижчою.',
  projectMemberInheritGone: '{name} більше не має доступу до проєкту.',
  projectPrivacyTitle: 'Доступ робочих команд',
  projectPrivateOn: 'Приватний: робочі команди не дають доступу.',
  projectPrivateOff: 'Неприватний: проєкт можна привʼязати до робочої команди.',
  projectMakePrivate: 'Зробити приватним',
  projectMakeNonPrivate: 'Дозволити робочі команди',
  projectMakePrivateConfirm: 'Усі робочі команди буде відвʼязано від проєкту{workTeams}. Учасники, що мали доступ лише через команду, втратять його.',
  projectMakeNonPrivateConfirm: 'Проєкт можна буде привʼязати до робочої команди. Доступ нікому не відкриється, доки ви явно не привʼяжете команду.',
  projectPrivacyChanged: 'Збережено. Доступ змінився для: {n}.',
  myAvailability: 'Моя доступність',
  myAvailabilityHint: 'Скільки ви працюєте на тиждень у всіх проєктах разом. Бачите й змінюєте лише ви; ліди бачать лише підсумок навантаження.',
  myAvailabilityWeeklyHours: 'Годин на тиждень',
  myAvailabilityWorkdays: 'Робочі дні',
  myAvailabilitySave: 'Зберегти',
  myAvailabilitySaved: 'Збережено.',
  myAvailabilityInvalidHours: 'Вкажіть від 0 до 168 годин.',
  myAvailabilityInvalidWorkdays: 'Оберіть хоча б один робочий день.',
  myAvailabilityNotSet: 'Доступність не вказана',
  myAvailabilityTimezone: 'Часовий пояс тижня: {tz}',
  absencesTitle: 'Відсутності',
  absencesHint: 'Відпустка чи вихідні зменшують доступний час. Причину не вказуємо — її бачите лише ви в нотатці.',
  absencesEmpty: 'Відсутностей не заплановано.',
  absenceStart: 'Початок (РРРР-ММ-ДД)',
  absenceEnd: 'Кінець (РРРР-ММ-ДД)',
  absenceNote: 'Нотатка (бачите лише ви)',
  absenceAdd: 'Додати відсутність',
  absenceDelete: 'Видалити відсутність',
  absenceDeleteConfirm: 'Видалити відсутність {range}?',
  absenceInvalidDate: 'Дата у форматі РРРР-ММ-ДД.',
  absenceInvalidRange: 'Кінець не може бути раніше початку, а відсутність — довшою за 366 днів.',
  availabilityOnlineOnly: 'Доступність редагується лише з підключенням до сервера.',
  availabilityLoadError: 'Не вдалося завантажити доступність.',
  availabilityErrGeneric: 'Не вдалося зберегти. Спробуйте ще раз.',
  availStatusOk: 'У межах доступності',
  availStatusNear: 'Майже повне навантаження',
  availStatusOver: 'Перевантаження: +{value}',
  availStatusUnknown: 'Доступність не вказана',
  availCapacity: 'Ємність: {value}',
  availAvailable: 'Доступно цього тижня: {value}',
  availCommitted: 'Зобовʼязання: {value}',
  availPlanned: 'У цьому проєкті: {value}',
  availElsewhere: 'Зайнятість поза цим проєктом: {value}',
  availAbsent: 'Відсутність: {n} дн.',
  availUnestimated: 'Без оцінки: {n}',
  availDecimalSep: ',',
  recordMoveAction: 'Перенести / Копіювати в…',
  recordMoveTitle: 'Перенести або копіювати',
  recordMoveModeMove: 'Перенести',
  recordMoveModeCopy: 'Копіювати',
  recordMoveModeHint: 'Перенесення забирає запис із поточного простору. Копія лишає оригінал на місці.',
  recordMoveDestination: 'Куди',
  recordMovePersonal: 'Особисте',
  recordMoveNoDestinations: 'Немає просторів, куди можна перенести цей запис.',
  recordMovePreview: 'Переглянути зміни',
  recordMoveLoadingPreview: 'Перевіряємо, що зміниться…',
  recordMoveTo: 'Ціль: {name}',
  recordMoveGained: 'Отримають доступ: {names}',
  recordMoveLost: 'Втратять доступ: {names}',
  recordMoveAudienceSame: 'Аудиторія не зміниться.',
  recordMoveUnchanged: 'Без змін для ще {n}',
  recordMoveFieldChanges: 'Буде змінено',
  recordMoveCarried: 'Переїде: коментарів {comments}, вкладень {files}, версій історії {revisions}',
  recordMoveBlockers: 'Не можна виконати',
  recordMoveWarnings: 'Зверніть увагу',
  recordMoveConfirmMove: 'Перенести',
  recordMoveConfirmCopy: 'Копіювати',
  recordMoveRetry: 'Повторити',
  recordMoveBack: 'Назад',
  recordMoveDoneMove: 'Перенесено.',
  recordMoveDoneCopy: 'Скопійовано.',
  recordMoveNeedsConnection: 'Перенесення потребує зʼєднання.',
  recordMovePendingSync: 'У запису є незбережені на сервері зміни. Дочекайтеся синхронізації й спробуйте ще раз.',
  recordMoveUnknownOutcome: 'Не вдалося підтвердити результат. Повторіть — запит буде тим самим і не створить дубля.',
  recordMoveRevisionConflict: 'Запис змінився після перевірки. Ми оновили перелік змін — перегляньте ще раз.',
  recordMoveError: 'Не вдалося перенести запис.',
  recordMoveErrNotFound: 'Простір або запис не знайдено, або доступу вже немає.',
  recordMoveErrNotMovable: 'Цей тип запису не можна переносити.',
  recordMoveErrInvalid: 'Сервер відхилив запит на перенесення.',
  recordMoveBlockerNoSourceDelete: 'Ви не можете прибрати цей запис із поточного простору.',
  recordMoveBlockerNoDestCreate: 'У цьому просторі ви не можете створювати записи.',
  recordMoveBlockerIntegration: 'Запис повʼязаний з Google Calendar / Worksection. Спершу відвʼяжіть його.',
  recordMoveBlockerResultFiles: 'Файли результату не можна перенести в особистий простір.',
  recordMoveBlockerOthersComments: 'Тут є коментарі інших людей — їх не можна забрати в особистий простір.',
  recordMoveBlockerDestConflict: 'У цьому просторі вже є такий запис.',
  recordMoveBlockerQuota: 'У цілі не вистачає місця для вкладень.',
  recordMoveBlockerSameSpace: 'Запис уже в цьому просторі.',
  recordMoveBlockerUnknown: 'Перенесення заблоковано ({code}).',
  recordMoveWarnCommentAuthors: 'Деякі автори коментарів не є учасниками цілі — їх буде показано як колишніх учасників.',
  recordMoveWarnUnknown: 'Попередження: {code}',
  recordMoveReasonNotMember: 'не учасник цілі',
  recordMoveReasonOtherSpace: 'іншого простору',
  recordMoveReasonRemapped: 'інший статус',
  recordMoveReasonUnknown: 'змінюється',
  recordMoveFieldCleared: '{field}: буде очищено ({reason})',
  recordMoveFieldChanged: '{field}: зміниться ({reason})',
  recordMoveFieldAssignee: 'Виконавець',
  recordMoveFieldReviewer: 'Перевіряльник',
  recordMoveFieldBlockedBy: 'Хто блокує',
  recordMoveFieldReviewState: 'Стан перевірки',
  recordMoveFieldDependencies: 'Залежності',
  recordMoveFieldColumn: 'Колонка дошки',
  recordMoveFieldSprint: 'Спринт',
  recordMoveFieldMilestone: 'Віха',
  recordMoveFieldClient: 'Клієнт',
  recordMoveFieldProject: 'Простір',
  recordMoveFieldResultFiles: 'Файли результату',
  twProjectPlanHours: 'План на цей проєкт, год/тиждень',
  twAvailabilityTitle: 'Доступність',
  projectMembersYou: 'Ви',
  projectMembersCount: 'учасників',
  roleOwner: 'Власник',
  roleMember: 'Учасник',
  roleViewer: 'Глядач',
  projectMembersChangeRole: 'Змінити роль',
  projectMembersRemove: 'Видалити з проєкту',
  projectMembersRemoveConfirm: 'Видалити цього учасника з проєкту?',
  projectMembersLeave: 'Вийти з проєкту',
  projectMembersLeaveConfirm: 'Вийти з цього проєкту? Доступ до нього буде втрачено.',
  projectMembersLeaveUnsyncedWarning: 'Тут є незбережені зміни, які ще не дійшли до сервера. Вийти зараз — і втратити їх назавжди?',
  projectMembersOwnerCannotLeave: 'Власник не може вийти — спершу передайте власність іншому учаснику.',
  projectMembersTransferOwnership: 'Передати власність',
  projectMembersTransferOwnershipHint: 'Оберіть, кому передати проєкт',
  projectMembersTransferOwnershipConfirm: 'Передати власність цим проєктом учаснику {name}?',
  projectMembersTransferOwnershipNoMembers: 'У проєкті немає інших учасників, кому можна передати власність.',
  projectMembersInviteMaxUses: 'Ліміт використань',
  projectMembersInviteMaxUsesUnlimited: 'Без обмежень',
  projectMembersInvitedBy: 'Запросив(ла)',
  projectMembersInviteSection: 'Запросити',
  projectMembersCreateLink: 'Створити посилання',
  projectMembersLinkRole: 'Роль запрошеного',
  projectMembersLinkExpiry: 'Термін дії',
  projectMembersExpiry24h: '24 години',
  projectMembersExpiry7d: '7 днів',
  projectMembersExpiry30d: '30 днів',
  projectMembersLinkCreated: 'Посилання створено',
  projectMembersShareLink: 'Поділитися',
  projectMembersCopyLink: 'Скопіювати посилання',
  projectMembersLinkCopied: 'Посилання скопійовано',
  projectMembersActiveLinks: 'Активні посилання',
  projectMembersRevokeLink: 'Відкликати',
  projectMembersRevokeConfirm: 'Відкликати це запрошення? Ним більше не можна буде скористатись.',
  projectMembersInviteByEmail: 'Запросити за email',
  projectMembersEmailPlaceholder: 'email@example.com',
  projectMembersSendInvite: 'Запросити',
  projectMembersEmailInviteSent: 'Учасника додано до проєкту',
  projectMembersEmailUserNotFound: 'Користувача з таким email не знайдено',
  projectMembersEmailAlreadyMember: 'Ця людина вже в проєкті',
  projectSettingsMembersRow: 'Учасники',
  projectMembersError: 'Не вдалося завантажити учасників',
  projectMembersOfflineHint: 'Команда доступна лише онлайн',

  commentsTitle: 'Коментарі',
  commentsEmpty: 'Поки що немає коментарів',
  commentsPlaceholder: 'Написати коментар… (@ — згадати учасника)',
  commentsSend: 'Надіслати',
  commentsEdited: '(редаговано)',
  commentsEditAction: 'Редагувати',
  commentsDeleteAction: 'Видалити',
  commentsDeleteConfirm: 'Видалити цей коментар?',
  commentsSaveEdit: 'Зберегти',
  commentsCancelEdit: 'Скасувати',
  commentsReportAction: 'Поскаржитися',
  commentsBlockAction: 'Заблокувати',
  commentsReportTitle: 'Поскаржитися на коментар',
  commentsReportMessage: 'Оберіть причину скарги',
  commentsReportReasonSpam: 'Спам',
  commentsReportReasonAbuse: 'Образи чи цькування',
  commentsReportReasonInappropriate: 'Неприйнятний вміст',
  commentsReportReasonOther: 'Інше',
  commentsReportSent: 'Дякуємо, скаргу надіслано. Ми розглянемо її протягом 24 годин.',
  commentsReportFailed: 'Не вдалося надіслати скаргу. Спробуйте ще раз.',
  commentsReportBugTitle: 'Скарга на коментар',
  commentsBlockTitle: 'Заблокувати {name}?',
  commentsBlockMessage: 'Ви більше не бачитимете коментарів цього користувача, а ми отримаємо скаргу на його вміст. Розблокувати можна в Налаштуваннях → Акаунт → Заблоковані користувачі.',
  commentsBlockOwnerHint: 'Як власник проєкту, ви також можете видалити цього учасника з проєкту: Налаштування проєкту → Учасники.',
  commentsBlockDone: 'Користувача заблоковано. Його коментарі приховано.',
  commentsHiddenBlocked: 'Приховано коментарів від заблокованих користувачів: {count}',
  commentsShowHidden: 'Показати',
  commentsHideHidden: 'Сховати',
  commentsUnblockAction: 'Розблокувати',
  blockedUsersTitle: 'Заблоковані користувачі',
  blockedUsersEmpty: 'Ви нікого не заблокували.',
  blockedUsersPick: 'Оберіть користувача, щоб розблокувати його.',
  blockedUsersUnblockConfirm: 'Розблокувати {name}?',
  blockedUsersUnblockMessage: 'Ви знову бачитимете коментарі цього користувача.',

  projectActivityTitle: 'Активність',
  projectActivityEmpty: 'Поки що немає активності',
  projectActivityError: 'Не вдалося завантажити активність',
  projectActivityShowAll: 'Уся активність',
  projectActivityLoadMore: 'Показати ще',
  projectActivityCreated: '{actor} створив(ла) «{title}»',
  projectActivityUpdated: '{actor} оновив(ла) «{title}»',
  projectActivityDeleted: '{actor} видалив(ла) «{title}»',
  projectActivityStatusChanged: '{actor} змінив(ла) статус «{title}»: {from} → {to}',
  projectActivityAssigned: '{actor} призначив(ла) виконавця у «{title}»',
  projectActivityCommented: '{actor} прокоментував(ла) «{title}»',
  projectActivityMemberJoined: '{actor} приєднався(лася) до проєкту',
  projectActivityMemberLeft: '{actor} покинув(ла) проєкт',
  projectActivityRoleChanged: '{actor} змінив(ла) роль {target}',
  projectActivityUnknownActor: 'Хтось',

  inviteScreenTitle: 'Запрошення',
  inviteLoading: 'Перевіряємо запрошення…',
  inviteCheckingWorkspace: 'Перевіряємо workspace…',
  inviteSwitchWorkspaceTitle: 'Перейти в інший workspace?',
  inviteSwitchWorkspaceMsg: 'Це запрошення — з іншого workspace. Перехід вийде з поточного акаунта; дані лишаться на сервері.',
  inviteSwitchWorkspaceConfirm: 'Перейти',
  deepLinkOpening: 'Відкриваємо посилання…',
  deepLinkSwitchTitle: 'Відкрити в просторі «{name}»?',
  deepLinkSwitchBody: 'Посилання веде в інший проєкт. Ви вийдете з поточного простору — нічого не загубиться.',
  deepLinkSwitchConfirm: 'Відкрити',
  noAccessTitle: 'Немає доступу',
  noAccessBody: 'Цей запис недоступний у вашому акаунті. Якщо він потрібен, попросіть власника проєкту надіслати вам запрошення.',
  noAccessHome: 'На головну',
  inviteWorkspaceUnreachable: 'Не вдалося з\'єднатися з workspace цього запрошення',
  inviteInvalid: 'Це запрошення недійсне',
  inviteExpired: 'Термін дії запрошення сплив або його відкликано',
  inviteInvitedByLabel: 'Запросив(ла)',
  inviteExpiresLabel: 'Діє до',
  inviteJoinButton: 'Приєднатися',
  inviteJoining: 'Приєднання…',
  inviteAlreadyMember: 'Ви вже учасник цього проєкту',
  inviteJoinedTitle: 'Готово',
  inviteJoinedOpenProject: 'Відкрити проєкт',
  inviteLoginButton: 'Увійти',
  inviteRegisterButton: 'Зареєструватися',
  inviteGuestHint: 'Увійдіть або зареєструйтесь, щоб приєднатись до проєкту',
  inviteNetworkError: 'Немає з\'єднання — спробуйте пізніше',
  inviteConfirmWorkspaceTitle: 'Використати workspace цього запрошення?',
  inviteConfirmWorkspaceMsg: 'Посилання веде на інший workspace ({name}). Застосунок підставить його адресу.',
  inviteConfirmWorkspaceButton: 'Продовжити',
  registerInvitedTitle: 'Запрошення в проєкт',
  registerInvitedMsg: 'Після реєстрації ви приєднаєтесь до проєкту «{project}» ({role})',
  registerInviteBrokenTitle: 'Проблема із запрошенням',
  registerInviteInvalidMsg: 'Це запрошення недійсне. Зареєструватися без нього?',
  registerInviteExpiredMsg: 'Термін дії запрошення сплив або його відкликано. Зареєструватися без нього?',
  registerContinueWithoutInvite: 'Зареєструватися без запрошення',

  taskAssignee: 'Виконавець',
  taskAssigneeUnassigned: 'Без виконавця',
  taskAssigneeMe: 'Я',

  viewerReadOnlyNotice: 'Лише перегляд — роль «Глядач»',

  // Бюджет (було utils/budgetStrings.ts)
  budgetSpentCaps: 'Витрачено',
  budgetBudgetCaps: 'Бюджет',
  budgetLeft: 'Залишилось',
  budgetOutsideLimits: 'Поза лімітами',
  budgetScopeAll: 'Всі',
  budgetScopePersonal: 'Особисті',
  budgetScopeProject: 'Проєктні',
  budgetScopeLabel: 'Чиї гроші показувати',
  budgetEmptyTitle: 'Бюджет не налаштовано',
  budgetEmptyBody: 'Категорії зʼявляться автоматично\nпісля додавання витрат у Фінансах',
  budgetAddManually: 'Додати вручну',
  budgetTapHint: 'Натисніть на категорію, щоб встановити прогноз витрат',
  budgetTapRowHint: 'Натисніть, щоб встановити прогноз',
  budgetMonthlyForecast: 'Прогноз витрат на місяць',
  budgetActuallySpent: 'Фактично витрачено:',
  budgetPlannedFor: 'Заплановано на місяць ({currency})',
  budgetNewCategory: 'Нова категорія бюджету',
  budgetName: 'Назва',
  budgetNamePlaceholder: 'Назва категорії',
  budgetIcon: 'Іконка',
  budgetAddCategory: 'Додати категорію',
  budgetDeleteTitle: 'Видалити категорію?',
  budgetDeleteMsg: '«{name}» буде видалено з бюджету.',
  budgetDeleteAction: 'Видалити категорію',
  budgetErrorExists: 'Така категорія вже є',
  budgetErrorTooLong: 'Назва задовга: максимум {max} символи — вона ж є ключем запису',
  budgetUnsyncableRow: 'Не синхронізується: назва довша за межу сервера',

  // Нотатки (було utils/notesStrings.ts)
  notesPreview: 'Перегляд',
  notesEditText: 'Текст',
  notesPin: 'Закріпити',
  notesUnpin: 'Відкріпити',
  notesPinned: 'Закріплено',
  notesTagsLabel: 'Теги',
  notesTagsPlaceholder: 'Теги через кому',
  notesTagsAll: 'Усі теги',
  notesLinkTask: 'Задача',
  notesLinkMeeting: 'Зустріч',
  notesLinkNone: 'Без звʼязку',
  notesLinkLost: 'Звʼязок втрачено',
  notesCreateTask: 'Створити задачу з рядка',
  notesTaskCreated: 'Задачу створено',
  notesTaskCreateError: 'Не вдалося створити задачу. Спробуйте ще раз.',
  notesChecklist: 'Чек-лист',
  notesEmptyBody: 'Без тексту',
  notesMarkdownHint: 'Markdown: # заголовок, - пункт, - [ ] чек-лист, #тег',
  notesViewList: 'Список',
  notesViewGrid: 'Сітка',
  notesArchiveFilter: 'Архів',
  notesArchive: 'Архівувати',
  notesUnarchive: 'Повернути з архіву',
  notesArchived: 'В архіві',
  notesNoArchived: 'В архіві порожньо',
  notesMove: 'Перемістити',
  notesMoveTitle: 'Куди перемістити нотатку?',
  notesMoveError: 'Не вдалося перемістити нотатку. Спробуйте ще раз.',
  notesMore: 'Ще дії',
  notesToTask: '→ Задача',
  notesToMeeting: '→ Зустріч',
  notesExpand: 'Розгорнути',
  notesCaptureTitle: 'Нова нотатка',
  notesCapturePlaceholder: 'Перший рядок — назва',
  notesSaving: 'Зберігаю…',
  notesSaved: 'Збережено',
  notesSaveFailed: 'Не збережено · повторити',
  notesFormatChecklist: 'Чек-бокс',
  notesFormatBullet: 'Пункт списку',
  notesFormatHeading: 'Заголовок',
  notesFormatBold: 'Жирний',
  notesFormatTag: 'Тег',
  notesFormatDone: 'Готово',
  notesAttach: 'Вкласти файл',
  notesAttachments: 'Вкладення',
  notesAttachPhoto: 'Фото з галереї',
  notesAttachCamera: 'Зняти фото',
  notesAttachFile: 'Файл',
  notesAttachError: 'Не вдалося вкласти файл. Спробуйте ще раз.',
  notesAttachTooLarge: 'Файл більший за 25 МБ',
  notesAttachQuota: 'Місце для файлів закінчилось: видаліть старі вкладення.',
  notesAttachOffline: 'Вкладення доступні лише в онлайн-режимі',
  notesAttachNotSynced: 'Нотатка ще синхронізується — спробуйте за хвилину.',
  notesAttachOpenError: 'Не вдалося відкрити файл',
  notesAttachDeleteConfirm: 'Видалити вкладення з нотатки?',
  notesAttachUploading: 'Вивантажую…',
  notesConvertTaskTitle: 'Нотатка → задача',
  notesConvertMeetingTitle: 'Нотатка → зустріч',
  notesConvertCreateTask: 'Створити задачу',
  notesConvertCreateMeeting: 'Створити зустріч',
  notesConvertSubtasks: 'Підзадачі',
  notesConvertAgenda: 'Порядок денний',
  notesConvertDescription: 'Опис',
  notesConvertMeetingNotes: 'Нотатки зустрічі',
  notesConvertNoDeadline: 'Без дедлайну',
  notesConvertNextWeek: 'За тиждень',
  notesConvertNoPriority: 'Без пріоритету',
  notesConvertDate: 'Дата (РРРР-ММ-ДД)',
  notesConvertTime: 'Час (ГГ:ХХ)',
  notesConvertDuration: 'Тривалість',
  notesConvertInvalidDate: 'Перевірте дату й час',
  notesConvertTitleRequired: 'Додайте назву',
  notesConvertError: 'Не вдалося створити. Спробуйте ще раз.',
  notesConvertTaskDone: 'Задачу створено, нотатку привʼязано',
  notesConvertMeetingDone: 'Зустріч створено, нотатку привʼязано',
  notesConvertProject: 'Де створити',
  notesConvertNoteStays: 'Нотатка лишиться на місці й отримає посилання',
  notesDetails: 'Звʼязки й теги',
  notesOpenLinked: 'Відкрити',
  notesLinkedTitle: 'Нотатки',
  notesAddLinked: '+ Нотатка',
  notesLinkedEmpty: 'Повʼязаних нотаток ще немає',
  notesLinkedOpenA11y: 'Відкрити нотатку «{title}»',
  notesFilterLabel: 'Фільтри нотаток',

  // Оплата підписки (було PAY_LABELS)
  payAction: 'Оплачено',
  payTitle: 'Оплата підписки',
  payAmount: 'Сплачено',
  payHint: 'Створимо витрату «{category}» і перенесемо оплату на {date}',
  payNoAccount: 'без рахунку',
  payConfirm: 'Створити витрату',
  payStale: 'Цей цикл уже оплачено на іншому пристрої. Перевірте дату наступної оплати.',
  payTxFailed: 'Оплату зараховано, але витрату у Фінансах не створено. Додайте її вручну.',
  payAccountLabel: 'Списати з рахунку',
  payPrice: 'Ціна підписки',
  payCharged: 'Списано з рахунку',
  payChargedHint: 'Валюта рахунку відрізняється від валюти підписки — вкажіть, скільки фактично списано.',
  payChargedInvalid: 'Вкажіть списану суму більшу за нуль',
  paySummary: 'З рахунку «{account}» буде списано {amount}',
  paySummaryNoAccount: 'Витрату {amount} буде записано без рахунку',
  payNoAccounts: 'Рахунків ще немає — витрату буде записано без рахунку',
  subHistoryCharged: 'списано {amount}',

  // Модулі інтерфейсу (було moduleText())
  modulesTitle: 'Модулі',
  integrationsModuleHint: 'Показувати розділ. Налаштована синхронізація продовжує працювати.',
  modulesSubtitle: 'Вимкнені модулі зникають із меню, дашборда і сповіщень. Дані лишаються на місці — увімкніть назад, і все повернеться.',
  // пункт 10: базові розділи, що не вимикаються (ALWAYS_ON у store/ui-preferences.ts)
  modulesSystemNote: '«Сьогодні», «Налаштування» з профілем та «Ідеї та баги» вимкнути не можна: звідси модулі вмикають назад і повідомляють про проблеми.',
  modulesDisabledTitle: 'Ви вимкнули цю функцію',
  modulesDisabledBody: 'Дані нікуди не зникли. Увімкніть модуль у налаштуваннях — і розділ повернеться таким, яким був.',
  modulesOpenSettings: 'Відкрити налаштування',
  modulesSettingsRow: 'Модулі інтерфейсу',
  modulesDashboardEmptyTitle: 'Усі модулі вимкнено',
  modulesDashboardEmptyBody: 'Дані нікуди не зникли. Увімкніть потрібні модулі — і «Сьогодні» повернеться таким, яким було.',

  // «Дані не прочитались» (було LoadErrorNotice)
  loadErrorTitle: 'Дані не прочитались',
  loadErrorBody: 'Сховище повернуло помилку. Це НЕ порожній список — щоб не втратити записи, зміни поки не зберігаються.',
  loadErrorRetry: 'Повторити',
  healthReminderOff: 'Нагадування не увімкнено',
  healthReminderOffSub: 'Система не дала дозволу на сповіщення (або їх вимкнено в налаштуваннях застосунку). Запис збережено без нагадування.',
  healthNoticeSettings: 'Налаштування',
  hkSyncing: 'Синхронізується з HealthKit',
  hkManual: 'Додавайте активність вручну або через тренування',
  hkDenied: 'Немає доступу до HealthKit — показані числа введені вручну',
  hkGrant: 'Надати доступ',
  hkFailed: 'HealthKit не відповів: це не «нуль», а відсутність даних',

  // Екран «Час»
  timeAverageTask: 'Середнє на задачу',
  timeProjectBreakdown: 'Розподіл за проєктами',
  timeMoreProjects: '+ ще {count}',
  timePeriodGroup: 'Період',
  timeModeGroup: 'Режим',
  timeGroupingList: 'Список',
  timeGroupingProject: 'Групи за проєктом',
  timeSortDateDesc: 'Спершу нові',
  timeSortDateAsc: 'Спершу старі',
  timeSortDurationDesc: 'Спершу довгі',
  timeSortDurationAsc: 'Спершу короткі',
  timeByProjectSuffix: ' · за проєктами',
  timeEmptyHint: 'Запустіть таймер із задачі або додайте запис кнопкою +',
  timeAddEntry: 'Додати запис',
  timeEditEntry: 'Редагувати запис',
  timeNewEntry: 'Новий запис',
  timeEntryTaskLabel: 'Завдання',
  timeEntryTaskPlaceholder: 'Назва завдання',
  timeEntryDateLabel: 'Дата',
  timeEntryDatePlaceholder: 'РРРР-ММ-ДД',
  timeEntryNotePlaceholder: 'Необовʼязково',
  timeEntryErrorTask: 'Вкажіть назву завдання',
  timeEntryErrorDuration: 'Вкажіть тривалість',
  timeEntryErrorDate: 'Дата у форматі РРРР-ММ-ДД',
  timeDeleteEntryA11y: 'Видалити запис: {task}',

  // Черга «Перевір N записів» (було ANOMALY_LABEL)
  anomalyLong: 'Довше за 8 год',
  anomalyMidnight: 'Перетинає північ',
  anomalyOutlier: 'Набагато довше за звичне',
  anomalyShort: 'Коротше за 1 хв',
  anomalyCheckTitle: 'Перевір {count} {noun}',
  anomalyRecordOne: 'запис',
  anomalyRecordFew: 'записи',
  anomalyRecordMany: 'записів',
  anomalyTrimTo: 'Обрізати до {duration}',
  anomalyMarkNormal: 'Нормально',
  anomalyShowMore: 'Показати ще {count}',
  // пункт 4: облік часу — звичайна сесія, виділення аномалій у списку, швидка правка
  timeTypicalSession: 'Звичайна сесія',
  timeRowOutlier: '×{factor} від звичного · зазвичай {typical}',
  timeRowAnomalyA11y: 'Перевір: {kinds}',
  timeEntryStartLabel: 'Початок',
  timeEntryEndLabel: 'Кінець',
  timeEntryNextDay: 'наступної доби',
  timeEntryClockPlaceholder: 'ГГ:ХХ',
  timeEntryErrorStart: 'Початок у форматі ГГ:ХХ',
  timeEntryErrorEnd: 'Кінець у форматі ГГ:ХХ',
  timeEntryProjectLabel: 'Проєкт',
  timeEntryPersonal: 'Особисте',
  timeEntryProjectLocked: 'Проєкт задає задача',
  timeEntryNoTask: 'Без задачі',
  timeEntrySearchTask: 'Знайти задачу',
  timeEntryPickTask: 'Обрати задачу',
  timeEntryNoTasksFound: 'Задач не знайдено',

  // Вкладки розділу «Здоровʼя»
  healthTabOverview: 'Огляд',
  healthTabActivity: 'Активність і тренування',
  healthTabBody: 'Тіло і вітальні',
  healthReadFailed: 'Дані не вдалося прочитати',
  healthUpdatedAt: 'Оновлено {time}',
  calRemaining: 'Залишок',
  // Центр сповіщень
  ncTabInbox: 'Сповіщення',
  ncTabReminders: 'Нагадування',
  ncFilterAll: 'Усі',
  ncFilterUnread: 'Непрочитані',
  ncMarkAllRead: 'Прочитати всі',
  ncMarkRead: 'Позначити прочитаним',
  ncArchive: 'Прибрати зі списку',
  ncOpenSettings: 'Налаштування сповіщень',
  ncEmptyTitle: 'Поки що тихо',
  ncEmptySub: 'Тут з’являться призначення, згадки, нагадування про дедлайни, зустрічі й оплати',
  ncEmptyUnreadTitle: 'Усе прочитано',
  ncOffline: 'Сповіщення з сервера доступні в онлайн-режимі з акаунтом.',
  ncUnavailable: 'Цей сервер ще не підтримує центр сповіщень.',
  ncLoadFailed: 'Не вдалося оновити сповіщення.',
  ncRetry: 'Повторити',
  ncLoadMore: 'Показати ще',
  ncUnreadCount: 'Непрочитаних: {count}',
  ncBadgeA11y: 'Непрочитаних сповіщень: {count}',
  ncUnreadA11y: 'непрочитане',
  ncJustNow: 'щойно',
  ncMinutesAgo: '{n} хв тому',
  ncHoursAgo: '{n} год тому',
  ncYesterday: 'вчора',
  ncCollapsedMore: '+{count} схожих',
  ncHiddenByModules: 'Сповіщення вимкнених розділів сховано',
  ncLocalRemindersToggle: 'Нагадування на цьому пристрої',
  ncLocalRemindersHint: 'Ліки, звички та здоров’я нагадують без інтернету — ці нагадування плануються на самому телефоні.',
  ncServerRemindersHint: 'Нагадування про завдання, зустрічі й дні оплати тепер надсилає сервер — вони у вкладці «Сповіщення».',
  ncSettingsTitle: 'Налаштування сповіщень',
  ncSettingsIntro: 'Налаштування спільні для всіх ваших пристроїв і вебу',
  ncMaster: 'Надсилати сповіщення',
  ncMasterSub: 'Вимкнене — нічого не надходить назовні, список у застосунку лишається',
  ncPushMaster: 'Push на пристрої',
  ncPushMasterSub: 'Телефони, планшети й браузери, де ви увійшли',
  ncEmailMaster: 'Email-дайджест',
  ncChannelInApp: 'У застосунку',
  ncChannelPush: 'Push',
  ncChannelEmail: 'Email',
  ncMatrixTitle: 'Що й куди надсилати',
  ncShowEvents: 'Окремі події',
  ncHideEvents: 'Згорнути',
  ncCustomized: 'змінено',
  ncResetEvent: 'Як у категорії',
  ncChannelA11y: '{event} — {channel}',
  ncQuietHours: 'Тихі години',
  ncQuietHoursSub: 'Push відкладаються до кінця тихих годин; у застосунку сповіщення з’являються одразу',
  ncQuietFrom: 'З',
  ncQuietTo: 'До',
  ncEarlier: 'Раніше',
  ncLater: 'Пізніше',
  ncTimezone: 'Часовий пояс: {tz}',
  ncMeetingLead: 'Нагадування про зустріч',
  ncMinutesBefore: 'за {n} хв',
  ncSaveFailed: 'Не вдалося зберегти. Спробуйте ще раз.',
  ncSettingsOffline: 'Налаштування сповіщень доступні в онлайн-режимі з акаунтом.',
  ncNoEvents: 'Для цього розділу подій поки немає.',
  ncCatTasksProjects: 'Задачі та проєкти',
  ncCatMeetingsFinance: 'Зустрічі та фінанси',
  ncCatTrainingHealth: 'Тренування та здоров’я',
  ncCatSystem: 'Ідеї/баги та системні',
  ncEvTaskAssigned: 'Призначення завдання',
  ncEvTaskStatusChanged: 'Зміна статусу',
  ncEvTaskMentioned: 'Згадка в коментарі',
  ncEvTaskCommented: 'Новий коментар',
  ncEvTaskDeadlineSoon: 'Дедлайн наближається',
  ncEvTaskOverdue: 'Прострочені завдання',
  ncEvTaskReminder: 'Нагадування про завдання',
  ncEvSprintStarted: 'Спринт розпочато',
  ncEvSprintClosed: 'Спринт закрито',
  ncEvProjectInvite: 'Додано до проєкту',
  ncEvMeetingReminder: 'Нагадування про зустріч',
  ncEvSubscriptionDue: 'Оплата підписки',
  ncEvBudgetExceeded: 'Перевищення бюджету',
  ncEvBalanceForecast: 'Прогноз балансу',
  ncEvWorkoutAssigned: 'Призначена програма',
  ncEvWorkoutToday: 'Тренування сьогодні',
  ncEvQuestClosed: 'Квест закрито',
  ncEvStreakAtRisk: 'Серія під загрозою',
  ncEvMeasurement: 'Нагадування про заміри',
  ncEvFeedback: 'Статус звернення',
  ncEvRegistration: 'Нова заявка на реєстрацію',
  // ── Групи тренувань (training-module.md, мобільний клієнт) — префікс tg ──
  menuInviteLabel: "Додано до меню",
  menuUpdatedLabel: "Меню оновлено",
  menuFeedbackLabel: "Пропозиції та скарги меню",
  menuReviewedLabel: "Звернення опрацьовано",
  menuNavLabel: "Меню",
  projectMembersEmailDeliveryFailed:
    "Учасника додано, але лист не надіслано. Перевірте налаштування пошти сервера.",
  // ── Групи тренувань (training-module.md, мобільний клієнт) — префікс tg ──
  tgNavLabel: 'Тренування (групи)',
  tgTitle: 'Групи тренувань',
  tgGroupsButton: 'Групи тренувань',
  tgPersonalProgramsTab: 'Мої програми',
  tgEmptyTitle: 'Ще немає груп',
  tgEmptyBody: 'Створіть групу як тренер або приєднайтесь за запрошенням',
  tgCreateGroup: 'Створити групу',
  tgJoinGroup: 'Приєднатись за запрошенням',
  tgRoleCoach: 'Тренер',
  tgRoleMember: 'Учасник',
  tgMembersCount: 'Учасників: {n}',
  tgGroupName: 'Назва групи',
  tgGroupNamePlaceholder: 'Напр. Ранкова група',
  tgGroupDescription: 'Опис',
  tgGroupDescriptionPlaceholder: 'Пн/Ср/Пт 07:00',
  tgColor: 'Колір',
  tgTimezone: 'Часовий пояс',
  tgWeekStart: 'Початок тижня',
  tgWeekStartMon: 'Понеділок',
  tgWeekStartSun: 'Неділя',
  tgCreate: 'Створити',
  tgOfflineNotice: 'Немає звʼязку з сервером — показано збережене на пристрої.',
  tgOnlineOnly: 'Групи тренувань працюють лише з акаунтом в онлайн-режимі.',
  tgErrorGeneric: 'Не вдалося виконати дію. Спробуйте ще раз.',
  tgGroupGone: 'Групу видалено або вас у ній більше немає.',
  tgInviteCodeLabel: 'Посилання або код запрошення',
  tgInviteCodePlaceholder: 'Вставте посилання-запрошення',
  tgInviteCheck: 'Перевірити',
  tgInviteJoin: 'Приєднатись',
  tgInviteInvalid: 'Запрошення недійсне.',
  tgInviteExpired: 'Термін дії запрошення сплив.',
  tgInviteTo: 'Вас запрошують до групи',
  tgInviteAs: 'Роль: {role}',
  tgInviteFrom: 'Запрошує: {name}',
  tgAlreadyMember: 'Ви вже в цій групі.',
  tgInviteOtherWorkspace: 'Це запрошення з іншого сервера ({ws}). Перейдіть на нього в налаштуваннях акаунта й відкрийте посилання ще раз.',
  tgJoined: 'Ви приєднались до групи.',
  tgOpenGroup: 'Відкрити групу',
  tgTodaySession: 'Тренування на сьогодні',
  tgRestDay: 'Сьогодні відпочинок',
  tgNextSession: 'Наступне: {date}',
  tgNoPlan: 'Програму ще не призначено',
  tgNoPlanCoach: 'Створіть програму й призначте її учасникам.',
  tgStart: 'Почати',
  tgContinue: 'Продовжити',
  tgView: 'Переглянути',
  tgExercisesCount: 'Вправ: {n}',
  tgStatusPlanned: 'Заплановано',
  tgStatusCompleted: 'Виконано',
  tgStatusPartial: 'Частково',
  tgStatusSkipped: 'Пропущено',
  tgStatusMissed: 'Не виконано',
  tgThisWeek: 'Цей тиждень',
  tgStreak: 'Стрік',
  tgStreakDays: '{n} дн.',
  tgXpTotal: 'XP загалом',
  tgMultiplier: 'Множник ×{x}',
  tgLeaderboard: 'Лідерборд',
  tgSeeAll: 'Усі',
  tgQuests: 'Квести',
  tgActiveQuests: 'Активні квести',
  tgNoQuests: 'Активних квестів немає',
  tgPrograms: 'Програми',
  tgMembers: 'Учасники',
  tgExercises: 'Вправи групи',
  tgInvite: 'Запросити',
  tgLeaveGroup: 'Вийти з групи',
  tgLeaveConfirm: 'Вийти з групи «{name}»? Виконані тренування лишаться у вашому журналі.',
  tgDeleteGroup: 'Видалити групу',
  tgDeleteGroupConfirm: 'Видалити групу «{name}» для всіх учасників?',
  tgLastCoach: 'У групі має лишитися хоча б один тренер.',
  tgSyncPending: 'Очікує синхронізації',
  tgRejected: 'Сервер не прийняв зміну ({reason}).',
  tgNewProgram: 'Нова програма',
  tgNoPrograms: 'Програм ще немає',
  tgNoProgramsMember: 'Тренер ще не створив програм.',
  tgImportProgram: 'Імпортувати мою програму',
  tgImportExercises: 'Імпортувати мої вправи',
  tgImportedExercises: 'Імпортовано вправ: {n}',
  tgNothingToImport: 'Немає нових особистих вправ для імпорту.',
  tgWeeks: '{n} тиж.',
  tgDaysPerWeek: '{n} дн./тиж.',
  tgProgramName: 'Назва програми',
  tgWeekCount: 'Тижнів',
  tgNotes: 'Нотатки',
  tgWeekTemplate: 'Тижневий шаблон',
  tgRestDayShort: 'Відпочинок',
  tgDayTitle: 'Назва дня',
  tgDayTitlePlaceholder: 'День A — верх',
  tgEstimatedMin: 'Тривалість, хв',
  tgAddExercise: 'Додати вправу',
  tgSets: 'Підходи',
  tgReps: 'Повтори',
  tgWeightKg: 'Вага, кг',
  tgRestSec: 'Відпочинок, с',
  tgRpe: 'RPE',
  tgProgression: 'Прогресія',
  tgProgNone: 'Без прогресії',
  tgProgLinearWeight: '+ вага',
  tgProgLinearReps: '+ повтори',
  tgProgPercent: '+ %',
  tgStepKg: 'Крок, кг',
  tgStepReps: 'Крок, повторів',
  tgPercent: 'Відсоток',
  tgEveryWeeks: 'Кожні N тижнів',
  tgCapKg: 'Стеля, кг',
  tgCapReps: 'Стеля повторів',
  tgPreview: 'Прев\'ю навантаження',
  tgWeekN: 'Тиждень {n}',
  tgRemoveDay: 'Зробити днем відпочинку',
  tgMoveUp: 'Вище',
  tgMoveDown: 'Нижче',
  tgRemove: 'Прибрати',
  tgProgramInvalidName: 'Вкажіть назву програми.',
  tgProgramInvalidDays: 'Додайте хоча б один день із вправами.',
  tgAssign: 'Призначити',
  tgAssignTitle: 'Призначити програму',
  tgStartDate: 'Дата старту (РРРР-ММ-ДД)',
  tgSelectMembers: 'Учасники',
  tgSelectAll: 'Усі',
  tgAssignDone: 'Призначено учасникам: {n}',
  tgAssignAlready: 'вже призначено',
  tgAssignSessions: 'Буде створено {n} сесій на учасника.',
  tgAssignments: 'Призначення',
  tgRevoke: 'Відкликати',
  tgRevokeConfirm: 'Відкликати призначення? Майбутні заплановані сесії зникнуть в учасника, виконані лишаться.',
  tgReexpand: 'Оновити в учасників',
  tgReexpandHint: 'Програму змінено після призначення.',
  tgSaveFirst: 'Спершу збережіть програму — сервер має її побачити.',
  tgDeleteProgram: 'Видалити програму',
  tgDeleteProgramConfirm: 'Видалити програму «{name}»? Уже розгорнуті сесії лишаться в учасників.',
  tgExerciseName: 'Назва вправи',
  tgMuscleGroup: 'Група мʼязів',
  tgNewExercise: 'Нова вправа',
  tgNoExercises: 'Бібліотека вправ групи порожня',
  tgPickExercise: 'Оберіть вправу',
  tgDateInvalid: 'Дата у форматі РРРР-ММ-ДД, не раніше ніж 14 днів тому.',
  tgSetN: 'Підхід {n}',
  tgRestTimer: 'Відпочинок',
  tgSkipRest: 'Пропустити',
  tgAddRest: '+30 с',
  tgFinish: 'Завершити',
  tgSkipSession: 'Пропустити тренування',
  tgSkipConfirm: 'Позначити тренування як пропущене?',
  tgFinishTitle: 'Завершити тренування',
  tgDurationMin: 'Тривалість, хв',
  tgCalories: 'Калорії (необовʼязково)',
  tgMemberNote: 'Нотатка для тренера',
  tgFinishPartial: 'Виконано {done} з {total} підходів — буде зараховано як «частково», без XP.',
  tgXpEstimate: '≈ +{n} XP',
  tgSessionNotFound: 'Сесію не знайдено. Можливо, призначення відкликано.',
  tgSetDone: 'Підхід {n} виконано',
  tgSetNotDone: 'Позначити підхід {n} виконаним',
  tgVolume: 'Обʼєм: {kg} кг',
  tgElapsed: 'Минуло',
  tgCoachNote: 'Нотатка тренера',
  tgNewQuest: 'Новий квест',
  tgQuestTitle: 'Назва',
  tgQuestMeasurable: 'Вимірювана ціль',
  tgQuestCheckbox: 'Чек-завдання',
  tgMetric: 'Метрика',
  tgTarget: 'Ціль',
  tgDueDate: 'Дедлайн (РРРР-ММ-ДД)',
  tgXpReward: 'Нагорода XP',
  tgPhotoRequired: 'Потрібне фото',
  tgHealthMetricHint: 'Рахується з даних здоровʼя учасника. Тренер бачить лише підсумок.',
  tgMarkDone: 'Відмітити виконаним',
  tgUndo: 'Скасувати відмітку',
  tgAddPhoto: 'Додати фото',
  tgPhotoAttached: 'Фото додано',
  tgPhotoLocalHint: 'Фото лишається лише на вашому пристрої',
  tgPhotoUnavailable: 'Вибір фото недоступний у цій збірці.',
  tgRecompute: 'Перерахувати',
  tgAllMembers: 'Усім учасникам',
  tgQuestAuto: 'Прогрес рахується автоматично',
  tgArchive: 'В архів',
  tgMetricSessionCount: 'Кількість тренувань',
  tgMetricWorkoutMinutes: 'Хвилини тренувань',
  tgMetricDistance: 'Дистанція',
  tgMetricVolume: 'Обʼєм',
  tgMetricSteps: 'Кроки',
  tgMetricSleep: 'Сон',
  tgMetricWeightDelta: 'Зміна ваги',
  tgUnitSessions: 'трен.',
  tgUnitMinutes: 'хв',
  tgUnitKm: 'км',
  tgUnitKg: 'кг',
  tgUnitSteps: 'кроків',
  tgUnitHours: 'год',
  tgQuestInvalid: 'Заповніть назву, метрику й ціль; дедлайн не раніше старту.',
  tgDoneCount: 'Виконали: {n}',
  tgPeriodWeek: 'Тиждень',
  tgPeriodAll: 'За весь час',
  tgYou: 'Ви',
  tgYourPlace: 'Ваше місце: {rank} · {xp} XP',
  tgSessionsShort: '{n} трен.',
  tgNoLeaderboard: 'Поки ніхто не набрав XP',
  tgPrevWeek: 'Попередній тиждень',
  tgNextWeek: 'Наступний тиждень',
  tgInviteLink: 'Посилання',
  tgInviteByEmail: 'За email',
  tgEmail: 'Email',
  tgCreateLink: 'Створити посилання',
  tgLinkCreated: 'Посилання готове. Поділіться ним зараз — повторно його не показати.',
  tgShare: 'Поділитись',
  tgCopy: 'Копіювати',
  tgCopied: 'Скопійовано',
  tgExpiresIn: 'Діє',
  tgHours24: '24 год',
  tgDays7: '7 днів',
  tgDays30: '30 днів',
  tgActiveInvites: 'Активні запрошення',
  tgInviteUses: 'Використано: {uses}',
  tgUserNotFound: 'Користувача з таким email не знайдено.',
  tgMemberAdded: 'Учасника додано.',
  tgAlreadyInGroup: 'Цей користувач уже в групі.',
  tgMakeCoach: 'Зробити тренером',
  tgMakeMember: 'Зробити учасником',
  tgRemoveMember: 'Прибрати з групи',
  tgRemoveMemberConfirm: 'Прибрати {name} з групи?',
  tgWeekXp: 'XP тижня',
  tgNoMembers: 'Учасників ще немає',
  tgMemberHistory: 'Історія виконання',
  tgNoLogs: 'Ще немає виконаних тренувань',
  tgQuestProgress: 'Прогрес квестів',
  tgSaveNote: 'Зберегти нотатку',
  tgNotePlaceholder: 'Коментар до тренування',
  tgPrivacyNote: 'Дані здоровʼя учасника (вага, сон, харчування) приватні й тут не показуються.',
  tgSelectMember: 'Оберіть учасника зі списку',
  tgMemberNoteLabel: 'Нотатка учасника',
  tgMinutesShort: '{n} хв',
  tgOpenSession: 'Відкрити тренування',
  tgGroupBadge: 'Група',
  // ── Фінанси: розділ із вкладками (finance-revamp.md) — префікс fin ──
  finTabOverview: 'Огляд',
  finTabTransactions: 'Операції',
  finTabReports: 'Звіти',
  finTabBudget: 'Бюджет',
  finTabSubscriptions: 'Підписки',
  finTabAccounts: 'Рахунки',
  finTabsLabel: 'Розділи фінансів',
  finFilterPeriod: 'Період',
  finFilterCurrency: 'Валюта',
  finFilterButton: 'Валюта і ракурс',
  finPeriodPrev: 'Попередній період',
  finPeriodNext: 'Наступний період',
  finPresetMonth: 'Цей місяць',
  finPresetPrevMonth: 'Минулий місяць',
  finPresetQuarter: 'Цей квартал',
  finPresetYear: 'Цей рік',
  finPresetCustom: 'Свій період',
  finCustomFrom: 'Початок періоду, РРРР-ММ-ДД',
  finCustomTo: 'Кінець періоду, РРРР-ММ-ДД',
  finApply: 'Застосувати',
  finFactTitle: 'Cash Flow — факт',
  finInflow: 'Приплив',
  finOutflow: 'Відплив',
  finOpening: 'На початок',
  finClosing: 'На кінець',
  finBalanceAllScopes: 'Баланс рахується з усіх операцій: ракурс звужує лише приплив і відплив',
  finForecastTitle: 'Прогноз',
  finForecast30: '30 днів',
  finForecast90: '90 днів',
  finForecastOn: 'На {date}: {amount}',
  finAvgVariable: 'Середні змінні витрати: {amount} на день',
  finForecastThin: 'Мало даних: історії менше 30 днів, оцінка приблизна',
  finForecastAllScope: 'Прогноз рахується з усіх грошей, ракурс на нього не впливає',
  finForecastEvents: 'Події прогнозу',
  finSourceSubscription: 'підписка',
  finSourceIncome: 'регулярний дохід',
  finSourcePlanned: 'запланована операція',
  finEventVariable: 'змінні витрати (оцінка)',
  finOverdue: 'прострочено',
  finShortfallTitle: 'Баланс іде в мінус {date}: {amount}',
  finShortfallBiggest: 'Найбільші списання до того дня: {list}',
  finViewForecast: 'Переглянути прогноз',
  finEditSubscriptions: 'Змінити підписки',
  finOnAccounts: 'На рахунках · {currency}',
  finNoAccountsInCurrency: 'Немає рахунків у {currency}',
  finUnassignedHint: 'Операцій без рахунку: {n} — призначити',
  finPlannedHint: 'Заплановано операцій: {n}, {amount}',
  finNoData: 'Немає операцій за період',
  finPnlTitle: 'P&L',
  finIncome: 'Доходи',
  finFixed: 'Фіксовані витрати',
  finVariable: 'Змінні витрати',
  finNet: 'Чистий результат',
  finSavingsRate: 'Норма заощаджень',
  finPp: 'п.п.',
  finVsPrev: 'до попереднього ({period})',
  finVsAvg: 'до середнього за {n} попер. пер.',
  finTransfersExcluded: 'Перекази між своїми рахунками не враховано',
  finOtherCurrencies: 'Не враховано (інші валюти): {list}',
  finStructure: 'Структура витрат',
  finCostAll: 'Усі',
  finCostFixed: 'Фіксовані',
  finCostVariable: 'Змінні',
  finNoCategory: 'Без категорії',
  finUnclassified: 'Операцій без ознаки фікс/змінна: {n} — пораховані як змінні',
  finAssign: 'Розставити',
  finGroupHousing: 'Житло',
  finGroupFood: 'Їжа',
  finGroupTransport: 'Транспорт',
  finGroupHealth: 'Здоров\'я',
  finGroupEntertainment: 'Розваги',
  finGroupServices: 'Сервіси й зв\'язок',
  finGroupEducation: 'Навчання',
  finGroupClothing: 'Одяг',
  finGroupPets: 'Тварини',
  finGroupTaxes: 'Податки',
  finGroupDebt: 'Борги й кредити',
  finGroupSalary: 'Зарплата',
  finGroupBusiness: 'Бізнес і фріланс',
  finGroupInvestments: 'Інвестиції',
  finGroupGifts: 'Подарунки',
  finGroupOther: 'Інше',
  finCatGroup: 'Група',
  finCatCost: 'Ознака',
  finCatMetaHint: 'Група й ознака фікс/змінна потрібні звітам і прогнозу',
  finArchivedAccounts: 'Архівні рахунки',
  finOpenBanks: 'Скарбнички',
  finRecurringPayments: 'Регулярні платежі',
  finRecurringIncomes: 'Регулярні доходи',
  finRiNew: 'Новий регулярний дохід',
  finRiEdit: 'Регулярний дохід',
  finRiEmpty: 'Регулярних доходів ще немає',
  finRiName: 'Назва',
  finRiNamePlaceholder: 'Зарплата',
  finRiEvery: 'Кожні',
  finRiNext: 'Наступне надходження, РРРР-ММ-ДД',
  finRiNoAccount: 'без рахунку',
  finRiInvalid: 'Перевірте назву, суму й дату',
  finRiArchive: 'В архів',
  finRiRestore: 'Відновити',
  finRiDelete: 'Видалити дохід',
  finRiDeleteConfirm: 'Видалити регулярний дохід «{name}»? Отримані операції лишаться у Фінансах.',
  finRiSaveFailed: 'Не вдалося зберегти. Спробуйте ще раз.',
  finRiReceived: 'Отримано',
  finRiReceiveTitle: 'Надходження',
  finRiReceiveHint: 'Буде створено дохід «{category}» на {account}. Наступне надходження — {date}.',
  finRiDefaultCategory: 'Інше',
  finRiStale: 'Цей цикл уже отримано на іншому пристрої',
  finBudgetByMonth: 'Ліміти по місяцях',
  finBudgetMonthsHint: 'Місячні ліміти не складаються: кожен місяць — окремо',
  finProjectAddTx: 'Додати операцію',
  finProjectTxTitle: 'Операція проєкту',
  finProjectIncomeTitle: 'Доходи проєкту',
  finProjectNoIncome: 'Ще немає доходів',
  finProjectNet: 'Доходи − витрати',
  finProjectNeedAccount: 'Спершу створіть рахунок у «Фінансах»: операція без рахунку не входить у жоден баланс',
  finProjectSaveFailed: 'Не вдалося зберегти операцію',
  finProjectUncounted: 'Не враховано (інші валюти): {list}',
  finProjectInvalid: 'Вкажіть суму більше нуля',
  // ─── hauto*: автоматичні дані здоровʼя (HealthKit / Health Connect) ───
  hautoPulseRest: 'Пульс спокою',
  hautoPulseRestNote: 'Пульс спокою за добу — з {source} або ручного запису',
  hautoPulseRestNoteManual: 'Пульс спокою за добу — з ручного запису',
  hautoPulseRestEmpty: 'Пульсу спокою за сьогодні ще немає',
  hautoPulseAvg: 'Середній пульс',
  hautoPulseAvgNote: 'Середній за добу — це не пульс спокою',
  hautoSleepQuality: 'Якість сну',
  hautoSleepQualityByDuration: 'за тривалістю',
  hautoSleepQualityByPhases: 'за фазами',
  hautoSleepNoPhases: 'Джерело не дало фаз сну — оцінка лише за тривалістю',
  hautoSleepPhases: 'Фази сну',
  hautoSleepDeep: 'Глибокий',
  hautoSleepRem: 'REM',
  hautoSleepLight: 'Поверхневий',
  hautoSleepAwake: 'Пробудження',
  hautoSpo2: 'Сатурація (SpO₂)',
  hautoDistance: 'Дистанція',
  hautoBpm: 'уд/хв',
  hautoKm: 'км',
  hautoKg: 'кг',
  hautoKcal: 'ккал',
  hautoMin: 'хв',
  hautoActiveKcal: 'Активні ккал',
  hautoActiveCalories: 'Активні калорії',
  hautoFlights: 'Поверхи',
  hautoHrAvgShort: 'Середній',
  hautoHrMin: 'Мін',
  hautoHrMax: 'Макс',
  hautoHrRest: 'Спокій',
  hautoLast24h: 'За останні 24 год ({n} вимірів)',
  hautoWeek: '7 днів',
  hautoWorkouts30: 'Тренування (30 днів)',
  hautoWeightMeasuredAt: 'замір {date}',
  hautoWeightCleanup: 'Прибрано {n} повторів ваги — історія стала точнішою',
  hautoReadFailedBody: 'Запити до {source} не вдались. Показані числа — не ваші дані; перевірте доступ.',
  hautoNotAvailable: 'Недоступно',
  hautoNotAvailableIos: 'Apple Health доступний лише на iPhone',
  hautoNotAvailableAndroid: 'Health Connect не встановлено або він застарів. Встановіть його з Google Play, щоб Flowi міг читати дані.',
  hautoNotAvailableOther: 'Автоматичні дані здоровʼя доступні лише в застосунку на телефоні',
  hautoInstallHc: 'Встановити Health Connect',
  hautoConnectTitle: 'Підключити {source}',
  hautoConnectBody: 'Flowi лише читає дані: кроки, пульс, сон, вагу, SpO₂. Нічого не записує.',
  hautoOpenSettings: 'Відкрити налаштування',
  hautoWip: 'Цей функціонал наразі знаходиться в розробці',
  hautoSyncing: 'Синхронізується з {source}',
  hautoDenied: 'Немає доступу до {source} — показані числа введені вручну',
  hautoFailed: '{source} не відповів: це не «нуль», а відсутність даних',
  // ── Хвости хвиль (tl*) ──
  tlEvTrainingInvite: 'Запрошення до групи тренувань',
  tlEvTrainingProgramAssigned: 'Призначено програму тренувань',
  tlEvTrainingSessionCompleted: 'Учасник виконав тренування',
  tlEvTrainingQuestAssigned: 'Новий квест',
  tlEvTrainingQuestCompleted: 'Квест виконано',
  tlEvTrainingComment: 'Коментар тренера',
  tlEvTrainingLeaderboardWeekly: 'Підсумки тижня в лідерборді',
  tlEvFeedbackIncoming: 'Нове звернення у вхідних',
  tlHealthDeleteEntryTitle: 'Видалити запис?',
  tlHealthDeleteEntryMsg: 'Запис зникне з історії на всіх пристроях. Автоматичний запис із Health більше не повернеться синком.',
  tlTrainingStreakTitle: 'Тренування ще попереду',
  tlTrainingStreakBody: '{title} заплановано на сьогодні — ще встигаєте, щоб не перервати серію.',
  // invite-clients
  roleManager: 'Менеджер',
  inviteAccept: 'Прийняти',
  inviteDecline: 'Відхилити',
  inviteDeclineConfirmTitle: 'Відхилити запрошення?',
  inviteDeclineConfirmMsg: 'Власник проєкту дізнається, що ви відхилили запрошення. Приєднатися пізніше можна лише за новим запрошенням.',
  inviteAcceptedShort: 'Ви приєдналися до проєкту',
  inviteDeclinedShort: 'Запрошення відхилено',
  inviteForEmail: 'Запрошення для {email}',
  inviteUnavailableTitle: 'Запрошення більше не діє',
  inviteInvalidTitle: 'Посилання недійсне',
  inviteWrongAccountTitle: 'Запрошення для іншого акаунта',
  inviteWrongAccount: 'Це запрошення надіслано на іншу пошту. Увійдіть в акаунт з тією поштою, на яку прийшло запрошення.',
  inviteReasonExpired: 'Термін дії запрошення сплив. Попросіть власника проєкту надіслати нове.',
  inviteReasonUsedUp: 'Посиланням уже скористалися максимальну кількість разів. Попросіть нове посилання.',
  inviteReasonRevoked: 'Власник проєкту відкликав це посилання.',
  inviteReasonCancelled: 'Власник проєкту скасував це запрошення.',
  inviteReasonAccepted: 'Це запрошення вже прийнято.',
  inviteReasonDeclined: 'Це запрошення вже відхилено.',
  inviteReasonProjectDeleted: 'Проєкт, до якого вас запросили, видалено.',
  invitesTitle: 'Запрошення',
  invitesLoadError: 'Не вдалося завантажити запрошення.',
  invitesEmptyTitle: 'Немає запрошень',
  invitesEmptySub: 'Коли вас запросять до проєкту, запрошення з\'явиться тут і в сповіщеннях.',
  projectMembersEmailInvalid: 'Перевірте адресу пошти.',
  projectMembersInviteAlreadyPending: 'Запрошення на цю пошту вже очікувало — оновили роль і надіслали ще раз.',
  projectMembersInviteNotified: 'Запрошення надіслано {email}. Людина побачить його в сповіщеннях і зможе прийняти або відхилити.',
  projectMembersInvitePendingCreated: 'Запрошення для {email} створено й чекає відповіді.',
  projectMembersInviteNoAccount: 'Акаунта з поштою {email} поки немає. Запрошення чекатиме: щойно людина зареєструється чи увійде з цією поштою, вона його побачить.',
  projectMembersInviteEmailSent: 'Лист із запрошенням надіслано.',
  projectMembersInviteEmailFailed: 'Лист не вдалося надіслати — людина побачить запрошення в застосунку.',
  projectMembersInviteEmailNotConfigured: 'Лист не надіслано: на сервері не налаштовано пошту. Людина побачить запрошення в застосунку після входу з цією поштою.',
  projectMembersInviteEmailHint: 'Людина отримає запрошення з кнопками «Прийняти» / «Відхилити». Акаунт можна створити й пізніше.',
  projectMembersInviteEmailHintNoSmtp: 'Людина отримає запрошення в застосунку (сповіщення й push) з кнопками «Прийняти» / «Відхилити». Лист на пошту не надсилається — пошту на сервері не налаштовано.',
  projectMembersPendingSection: 'Очікують',
  projectMembersInviteSentAt: 'надіслано {date}',
  projectMembersInviteExpiredShort: 'термін сплив — надішліть ще раз',
  projectMembersInviteNoAccountShort: 'Акаунта ще немає — побачить після реєстрації',
  projectMembersInviteResend: 'Надіслати ще раз',
  projectMembersInviteResent: 'Запрошення надіслано ще раз',
  projectMembersInviteResendTooSoon: 'Щойно надсилали. Спробуйте ще раз за хвилину.',
  projectMembersInviteResendLimit: 'Ліміт повторних надсилань вичерпано. Скасуйте запрошення й створіть нове.',
  projectMembersInviteDeliveryFailed: 'Лист не доставлено — надішліть ще раз',
  projectMembersInviteDeliverySkipped: 'Лист не надсилався, поділіться посиланням',
  projectMembersInviteNotPending: 'Людина вже відповіла на це запрошення.',
  projectMembersInviteCancel: 'Скасувати запрошення',
  projectMembersInviteCancelConfirm: 'Скасувати запрошення для {email}? Воно зникне зі сповіщень запрошеної людини.',
  // m-calendar
  calViewMonth: 'Місяць',
  calViewWeek: 'Тиждень',
  calViewDay: 'День',
  calPrevPeriod: 'Попередній період',
  calNextPeriod: 'Наступний період',
  calFilterAll: 'Усі',
  calFilterPersonal: 'Особисте',
  calFilterDone: 'Виконані',
  calFilterMine: 'Лише мої',
  calAllDay: 'Весь день',
  calMore: 'Ще',
  calCreateAt: 'Створити о',
  calCreateTitle: 'Створити',
  calCreateMeeting: 'Зустріч',
  calCreateMeetingHint: 'Нарада з часом і тривалістю',
  calCreateTask: 'Завдання',
  calCreateTaskHint: 'З дедлайном на цей день',
  calAddToDay: 'Додати на цей день',
  calNothingPlanned: 'Нічого не заплановано',
  calNothingPlannedHint: 'Натисніть «+», щоб додати зустріч або завдання',
  calSectionSprints: 'Спринти',
  calSectionDeadlines: 'Дедлайни',
  calSectionMeetings: 'Зустрічі',
  calSprintA11y: 'Спринт №',
  calA11yTask: 'Завдання',
  calA11yTasks: 'завдань',
  calA11yMeetings: 'зустрічей',
  calA11ySprints: 'ще спринтів',
  calRecordAudio: 'Аудіозапис зустрічі',
  calUndatedSprints: 'Спринти без дат:',
  calUndatedSprintsHint: 'вкажіть дати спринту, щоб побачити його в календарі',
  calDeleteMeetingTitle: 'Видалити зустріч?',
  calDeleteMeetingBody: 'Цю дію не можна скасувати.',
  calRecPkgTitle: 'Потрібен пакет',
  calRecPkgBody: 'Встановіть: npx expo install expo-av',
  calRecNoPermTitle: 'Немає дозволу',
  calRecNoPermBody: 'Дозвольте доступ до мікрофону в налаштуваннях.',
  calRecErrorTitle: 'Помилка запису',
  calRecDeleteTitle: 'Видалити запис?',
  calRecRecording: 'Запис...',
  calRecAudio: 'Аудіозапис',
  calRecStop: 'Зупинити',
  calRecStart: 'Почати запис',
  gcalSyncErrorTitle: 'Помилка синхронізації',
  gcalOfflineTitle: 'Офлайн',
  gcalOfflineBody: 'Недоступно в офлайн-режимі',
  gcalConnectErrorTitle: 'Помилка підключення',
  gcalDisconnectTitle: 'Відключити Google Calendar?',
  gcalDisconnectBody: 'Зустрічі залишаться у Flowi, доступ до Google буде відкликано.',
  gcalDisconnect: 'Відключити',
  gcalConnected: 'Підключено',
  gcalConnectHint: 'Підключіть Google, щоб зустрічі синхронізувались в обидва боки: зміни у Flowi одразу йдуть у Google, а з Google підтягуються щочверть години.',
  gcalConnectGoogle: 'Підключити Google',
  gcalLastSync: 'Остання синхронізація',
  gcalSyncNow: 'Синхронізувати зараз',
  gcalNotConfigured: 'Підключення ще не налаштоване адміністратором',
  gcalTwoWayHint: 'Зустрічі синхронізуються в обидва боки',
  gcalChecking: 'Перевіряємо підключення…',
  gcalGoogleAccount: 'Акаунт Google',
  gcalStateDraft: 'Оберіть календарі',
  gcalStateActive: 'Синхронізується',
  gcalStateRetry: 'Повторюємо синхронізацію',
  gcalStateAttention: 'Потрібна увага',
  gcalStateDisconnected: 'Відключено',
  gcalNeverSynced: 'ще не було',
  gcalImportFrom: 'Імпорт',
  gcalExportTo: 'Експорт',
  gcalNoExport: 'не експортується',
  gcalCalendars: 'Календарі',
  gcalChooseCalendars: 'Обрати календарі',
  gcalCalendarsHint: 'Зустрічі імпортуються з усіх позначених календарів. Нові зустрічі Flowi потрапляють в один календар експорту.',
  gcalNoCalendars: 'У цьому акаунті немає календарів.',
  gcalPrimary: 'Основний',
  gcalReadOnly: 'Лише читання',
  gcalExportHere: 'Експорт сюди',
  gcalDontExport: 'Не експортувати зустрічі Flowi в Google',
  gcalSaveSelection: 'Зберегти вибір',
  gcalSavedCalendars: 'Календарі збережено. Перша синхронізація вже йде у фоні.',
  gcalSyncQueued: 'Синхронізацію запущено.',
  gcalSyncFresh: 'Щойно синхронізовано.',
  gcalConflicts: 'Конфлікти · {n}',
  gcalConflictsTitle: 'Конфлікти синхронізації',
  gcalConflictsHint: 'Зустріч змінено і у Flowi, і в Google. Оберіть, яку версію залишити.',
  gcalNoConflicts: 'Конфліктів немає.',
  gcalKeepFlowi: 'Залишити версію Flowi',
  gcalTakeGoogle: 'Взяти версію Google',
  gcalFieldTitle: 'Назва',
  gcalFieldTime: 'Час',
  gcalFieldDescription: 'Опис',
  gcalFieldLocation: 'Місце',
  gcalFieldRecurrence: 'Повторення',
  gcalFieldCancelled: 'Видалення',
  gcalYes: 'Так',
  gcalNo: 'Ні',
  gcalAllDay: 'увесь день',
  gcalMinutes: '{n} хв',
  gcalTrash: 'Кошик · {n}',
  gcalTrashHint: 'Видалені зустрічі. Відновлення повертає й подію в Google.',
  gcalDeletedInGoogle: 'Видалено в Google',
  gcalDeletedDuplicate: 'Дублікат',
  gcalDeletedInFlowi: 'Видалено у Flowi',
  gcalRestore: 'Відновити',
  gcalRestored: 'Зустріч відновлено.',
  gcalConnectedNotice: 'Google Calendar підключено.',
  gcalCancelledNotice: 'Підключення Google скасовано.',
  gcalDisconnectedNotice: 'Google Calendar відключено. Зустрічі залишились у Flowi.',
  gcalUntitled: 'Без назви',
  gcalCardTitle: 'Google Calendar · зустрічі',
  // m-card
  cardTabMain: 'Основне',
  cardTabDetails: 'Деталі',
  cardTabTeam: 'Команда',
  cardTabActivity: 'Активність',
  cardRenameHint: 'Торкніться, щоб перейменувати',
  cardDescPlaceholder: 'Додати опис',
  cardNotSet: 'Не вказано',
  cardDone: 'Готово',
  cardSelectedCount: 'Обрано: {n}',
  cardClearDate: 'Прибрати дату',
  cardDeadlineTime: 'Час',
  cardDeadlineAddTime: 'Додати час',
  cardDeadlineNoTime: 'Без часу',
  cardDeadlineApplyTime: 'Застосувати',
  cardDeadlineNoTimeHint: 'Без часу — нагадаємо про прострочення о 9:00 наступного дня',
  cardDeadlineTimeHint: 'Нагадаємо за добу до дедлайну і в момент дедлайну',
  cardPriorityHint: 'P0 — найвищий, P5 — найнижчий',
  cardHourShort: 'год',
  cardMinShort: 'хв',
  cardStartDate: 'Дата початку',
  cardCreated: 'Створено',
  cardRepeat: 'Повторення',
  cardRepeatNone: 'Не повторюється',
  cardRepeatOff: 'Вимкнути',
  cardRepeatDaily: 'Щодня',
  cardRepeatWeekly: 'Щотижня',
  cardRepeatMonthly: 'Щомісяця',
  cardRepeatYearly: 'Щороку',
  cardRepeatEvery: 'Кожні',
  cardRepeatEnds: 'Закінчення',
  cardRepeatNever: 'Ніколи',
  cardRepeatUntil: 'До дати',
  cardRepeatNeedsDeadline: 'Повторення спрацює, коли в завдання буде дедлайн',
  cardUnitDays: 'дн.',
  cardUnitWeeks: 'тиж.',
  cardUnitMonths: 'міс.',
  cardUnitYears: 'р.',
  cardQuickPlaceholder: 'Що потрібно зробити?',
  cardTitleRequired: 'Вкажіть назву завдання',
  cardMore: 'Детальніше',
  cardMoreHint: 'Створює завдання й відкриває повну картку',
  cardTeamResponsibility: 'Відповідальність',
  cardTeamReview: 'Перевірка',
  cardTeamReviewRequired: 'Потрібна перевірка',
  cardTeamReviewer: 'Перевіряльник',
  cardTeamObstacles: 'Перешкоди й залежності',
  cardTeamBlocked: 'Заблоковано',
  cardTeamBlockReason: 'Причина перешкоди',
  cardTeamBlockedBy: 'Від кого очікується дія',
  cardTeamDependencies: 'Залежить від',
  cardTeamDepWarn: 'Ще не завершено: {title}. Починати роботу можна.',
  cardTeamResult: 'Результат',
  cardTeamRequiredResult: 'Обовʼязковий результат',
  cardTeamReqSummary: 'Опис',
  cardTeamReqLink: 'Посилання',
  cardTeamReqFile: 'Файл',
  cardTeamResultSummary: 'Опишіть результат роботи…',
  cardTeamResultLinks: 'Посилання на результат (кожне з нового рядка)',
  cardTeamTake: 'Взяти собі',
  cardTeamStart: 'Почати роботу',
  cardTeamSubmitReview: 'Передати на перевірку',
  cardTeamComplete: 'Завершити завдання',
  cardTeamRecall: 'Відкликати з перевірки',
  cardTeamApprove: 'Прийняти результат',
  cardTeamReturn: 'Повернути на доопрацювання',
  cardTeamReopen: 'Повернути в роботу',
  cardTeamFeedback: 'Що потрібно доопрацювати',
  cardTeamNeedsReviewer: 'Перевіряльник більше недоступний. Результат збережено — керівник має обрати заміну.',
  cardTeamPending: 'Очікує перевірки',
  cardTeamApproved: 'Результат прийнято',
  cardTeamChangesRequested: 'Повернуто на доопрацювання',
  cardTeamRemarks: 'Зауваження',
  cardTeamErrBlockReason: 'Поясніть перешкоду — без причини блокування не зберігається.',
  cardTeamErrFeedback: 'Поясніть, що доопрацювати.',
  cardTeamLoadUnknown: 'Доступність виконавця не вказана',
  cardTeamLoadLeft: 'Вільно цього тижня: {h} год',
  cardTeamOverload: 'Перевантаження — перевірте строки',
  // m-scaffold
  navSidebarExpand: 'Розгорнути бічне меню',
  navSidebarCollapse: 'Згорнути бічне меню',
  // m-screens-b
  discussionsSelectHint: 'Оберіть обговорення ліворуч, щоб відкрити його тут',
  // m-tasks
  tasksOpenCalendarHint: 'Відкриває календар з дедлайнами, зустрічами й спринтами',
  projectNoTasksInGroup: 'Тут поки порожньо',
  todayPaneActivity: 'Активність дня',
  todayPaneTracked: 'Відстежено',
  todayPaneNoTracked: 'Відстеженого часу сьогодні ще немає — запустіть таймер завдання чи зустрічі',
  dayActEditTitle: 'Сесія',
  dayActStart: 'Початок',
  dayActEnd: 'Кінець',
  dayActDateLabel: 'Дата (РРРР-ММ-ДД)',
  dayActTimeLabel: 'Час (ГГ:ХХ)',
  dayActDuration: 'Тривалість',
  dayActDelete: 'Видалити сесію',
  dayActDeleteConfirm: 'Видалити цю сесію? Час зникне з графіка й екранів «Час».',
  dayActDeleteYes: 'Так, видалити',
  dayActErrInvalid: 'Перевірте дату й час',
  dayActErrOrder: 'Кінець має бути пізніше за початок',
  dayActErrFuture: 'Кінець не може бути в майбутньому',
  dayActErrSave: 'Не вдалося зберегти. Спробуйте ще раз.',
  dayActRunningTitle: 'Таймер іде',
  dayActRunningHint: 'Сесію, що триває, тут змінити не можна — спершу зупиніть таймер.',
  dayActStopTimer: 'Зупинити таймер',
  dayActClear: 'Очистити проміжок',
  dayActClearHint: 'Прибирає відстежений час у проміжку цього дня: сесії всередині видаляються, на краях — обрізаються.',
  dayActClearFrom: 'Від (ГГ:ХХ)',
  dayActClearTo: 'До (ГГ:ХХ)',
  dayActClearPreset8: 'до 08:00',
  dayActClearPresetNow: 'до зараз',
  dayActClearSummary: 'Буде змінено сесій: {n}, прибрано {time}',
  dayActClearNone: 'У цьому проміжку немає завершених сесій',
  dayActClearErrRange: 'Початок проміжку має бути раніше за кінець',
  dayActClearApply: 'Очистити',
  dayActBlockEditable: 'торкніться, щоб змінити',
  dayActBlockRunning: 'таймер іде, спершу зупиніть',
  todayPaneNow: 'Зараз',
  todayPaneMeetings: 'Зустрічі сьогодні',
  todayPaneNoMeetings: 'Зустрічей на сьогодні немає',
  todayPaneOpenCalendar: 'Відкрити календар',
  // time
  timeStartTimerTitle: 'Почати таймер',
  timeStartTimerSearch: 'Знайти задачу',
  timeStartTimerA11y: 'Почати таймер: {task}',
  timeStartTimerNothingFound: 'Нічого не знайдено',
  timeStartTimerNoTasks: 'Немає незавершених задач',
  timeStartTimerMore: 'Ще {count} — уточніть пошук',
  timeStartTimerMeetingHint: 'Таймер зустрічі — з картки зустрічі в календарі.',
  timeStartTimerFailed: 'Не вдалося запустити таймер. Спробуйте ще раз.',
  timeNothingRunning: 'Зараз нічого не йде',
  timeMoreFilters: 'Ще фільтри',
  // ── area: m-finance ──
  finTabMore: 'Ще',
  finMoreSections: 'Інші розділи фінансів',
  finTodayDue: 'Сьогодні до оплати',
  finShowOperations: 'Показати операції',
  finAccountFilterChip: 'Рахунок: {name}',
  finPeriodFlow: 'Оборот за період',
  finBalances: 'Залишки',
  finOpenAccounts: 'Усі рахунки',
  // ── end area: m-finance ──
  // ── area: m-calendar ──
  calSearch: 'Пошук у календарі',
  calSearchPlaceholder: 'Зустрічі й завдання',
  calSearchHint: 'Шукайте зустрічі (і минулі теж) та завдання з дедлайном за назвою, нотатками чи місцем',
  calSearchEmpty: 'Нічого не знайдено',
  calSearchClear: 'Очистити пошук',
  calSearchUpcoming: 'Найближчі',
  calSearchPast: 'Історія',
  calJoin: 'Приєднатися',
  mtgReschedule: 'Перенести',
  mtgReschedulePlus30: '+30 хв',
  mtgReschedulePlus60: '+1 год',
  mtgRescheduleTomorrow: 'Завтра в той самий час',
  mtgRescheduleNextWeek: 'Наступного тижня',
  mtgRescheduleOther: 'Інша дата…',
  mtgRescheduleOnlyThis: 'Переноситься лише ця зустріч серії',
  mtgRescheduledTo: 'Перенесено: {when}',
  mtgTime: 'Час',
  mtgNoTime: 'Без часу',
  mtgDuration: 'Тривалість',
  mtgDurationCustom: 'Своя',
  calDragHint: 'Утримуйте й тягніть, щоб перенести',
  calProjectAdd: 'Додати в календар проєкту',
  // ── end area: m-calendar ──
  // ── area: m-tasks ──
  taskToggleDoneA11y: 'Позначити виконаним: {title}',
  subtaskMoveUp: 'Перемістити вгору',
  subtaskMoveDown: 'Перемістити вниз',
  subtaskRemoveReminder: 'Видалити нагадування',
  taskWatch: 'Стежити',
  taskUnwatch: 'Не стежити',
  taskCardDiscussions: 'Обговорення',
  taskMovedToProject: 'Завдання перенесено в «{project}»',
  projectViewList: 'Вигляд: список',
  projectViewBoard: 'Вигляд: дошка',
  projectTasksMine: 'Лише призначені мені',
  projectTasksMenu: 'Дії із завданнями',
  projectTasksSearch: 'Пошук завдань',
  projectBoardShowAll: 'Усі завдання колонки — у списку',
  projectBoardChangeStatusA11y: 'Змінити статус',
  projectHomePage: 'Стартовий екран',
  projectHomeMyWork: 'Відкривати з «Моєї роботи»',
  projectHomeOverview: 'Відкривати з «Огляду»',
  projectAllTasks: 'Усі завдання проєкту',
  projectWorkMenu: 'Дії',
  // ── end area: m-tasks ──
  // ── area: m-misc ──
  inviteAlreadyMemberTitle: 'Ви вже в цьому проєкті',
  inviteAlreadyMemberMsg: 'Приєднуватися вдруге не потрібно — проєкт уже є у вашому списку.',
  inviteAlreadyMemberRole: 'Ваша роль: {role}',
  projectMembersUsesLeftOne: 'Лишилось {n} використання',
  projectMembersUsesLeftFew: 'Лишилось {n} використання',
  projectMembersUsesLeftMany: 'Лишилось {n} використань',
  projectMembersUsedOne: 'Використано {n} раз',
  projectMembersUsedFew: 'Використано {n} рази',
  projectMembersUsedMany: 'Використано {n} разів',
  // ── end area: m-misc ──
  // ── area: m-audit-p2 ──
  finTxTypeLabel: 'Тип операцій',
  taskToggleUndoneA11y: 'Позначити невиконаним: {title}',
  subPayNow: 'Оплатити',
  subNotifOverdueBodyPay: '{name}: {amount}. Натисніть «Оплатити», коли оплатите.',
  // ── end area: m-audit-p2 ──
  // ── area: m-clients ──
  navClients: 'Клієнти',
  clientsUi: {
    title: 'Клієнти',
    newClient: 'Новий клієнт',
    editClient: 'Редагувати клієнта',
    searchPlaceholder: 'Пошук клієнтів',
    empty: 'Клієнтів ще немає',
    emptyCaption: 'Тримайте контакти, реквізити, проєкти й зустрічі клієнта в одному місці.',
    noMatch: 'Нічого не знайдено',
    loadFailed: 'Не вдалося прочитати клієнтів',
    filterAll: 'Усі',
    filterActive: 'Активні',
    filterPotential: 'Потенційні',
    filterArchived: 'Архів',
    statusActive: 'Активний',
    statusPotential: 'Потенційний',
    statusArchived: 'В архіві',
    name: 'Назва',
    namePlaceholder: 'Назва клієнта або компанії',
    color: 'Колір',
    status: 'Статус',
    website: 'Сайт',
    address: 'Адреса',
    links: 'Посилання',
    linksHint: 'По одному на рядок',
    tags: 'Теги',
    tagsHint: 'Через кому',
    contacts: 'Контакти',
    addContact: 'Додати контакт',
    removeContact: 'Прибрати контакт',
    contactName: 'Ім\'я',
    contactRole: 'Посада / роль',
    phone: 'Телефон',
    email: 'Email',
    telegram: 'Telegram',
    call: 'Подзвонити',
    writeEmail: 'Написати листа',
    openTelegram: 'Відкрити Telegram',
    openLink: 'Відкрити посилання',
    requisites: 'Реквізити',
    legalName: 'Юридична назва',
    edrpou: 'ЄДРПОУ',
    ipn: 'ІПН',
    iban: 'IBAN',
    bank: 'Банк',
    legalAddress: 'Юридична адреса',
    copyAll: 'Скопіювати все',
    copied: 'Скопійовано',
    projects: 'Проєкти',
    meetings: 'Зустрічі',
    finances: 'Фінанси',
    income: 'Доходи',
    expense: 'Витрати',
    openTasks: 'Відкриті завдання',
    notes: 'Нотатки',
    addNote: 'Нова нотатка',
    noteTitle: 'Заголовок',
    noteBody: 'Текст нотатки',
    noProjects: 'Проєктів ще немає — привʼяжіть клієнта в налаштуваннях проєкту',
    noMeetings: 'Зустрічей немає',
    noFinances: 'Операцій немає',
    noTasks: 'Відкритих завдань немає',
    noNotes: 'Нотаток немає',
    showMore: 'Показати ще {n}',
    archive: 'В архів',
    unarchive: 'Повернути з архіву',
    delete: 'Видалити клієнта',
    deleteTitle: 'Видалити клієнта?',
    deleteBody: 'Проєкти, зустрічі, операції й нотатки лишаться, але більше не показуватимуться в картці клієнта.',
    notFound: 'Клієнта не знайдено',
    field: 'Клієнт',
    none: 'Без клієнта',
    fromProject: 'Клієнт береться з проєкту',
    projectClientHint: 'Клієнта бачите лише ви — учасники проєкту його не бачать.',
    nameRequired: 'Вкажіть назву',
    saveFailed: 'Не вдалося зберегти',
    noContacts: 'Контактів немає',
    noRequisites: 'Реквізитів немає',
    details: 'Дані',
  },
  // ── end area: m-clients ──
  // ── area: wf-1007 ──
  healthTabBodyShort: 'Тіло',
  menu: {
    tabsLabel: 'Розділи меню',
    switchSpace: 'Обрати групу меню',
    spacesTitle: 'Групи меню',
    dayDishes: 'Страв: {n}',
    dayEmpty: 'Нічого не заплановано',
  },
  settingsHub: {
    sectionLookNotify: 'Вигляд і сповіщення',
    serverTransfer: 'Обмін із сервером',
    profileGuest: 'Ви не увійшли',
  },
  // ── end area: wf-1007 ──
  // ── area: project-team-ui ──
  projectAppearance: {
    title: 'Вигляд проєкту', colorA11y: 'Колір {hex}', hexSuffix: 'HEX', spectrumSuffix: 'спектр', markLabel: 'Позначка проєкту',
    lightTheme: 'Світла тема', darkTheme: 'Темна тема', background: 'Фон', surface: 'Поверхні', accent: 'Акцент',
    reset: 'Відновити палітри Flowi', save: 'Зберегти вигляд', invalidColor: 'Введіть колір у форматі #RRGGBB', saved: 'Вигляд збережено',
  },
  teamResultFiles: {
    title: 'Файли результату', open: 'Відкрити файл {n}', remove: 'Прибрати файл', add: 'Додати файл до 1 МБ',
    tooBig: 'Максимум 1 МБ. Для більшого файлу додайте посилання.',
  },
  teamOffline: {
    pending: 'Є зміни, що очікують синхронізації.', conflict: 'Колега змінив «{title}». Показано серверну версію.', recordFallback: 'запис',
    fieldTitle: 'Назва', fieldDescription: 'Опис', fieldComment: 'Коментар', fieldResult: 'Результат',
    fieldDeadline: 'Дедлайн', fieldPriority: 'Пріоритет', rejected: 'Зміну не застосовано: {detail}', rejectedFallback: 'перевірте права та стан завдання',
    rejectedTitle: 'Не застосовано змін: {n}', rejectedMore: 'і ще {n}', rejectedDismiss: 'Сховати',
  },
  // ── end area: project-team-ui ──
  // ── area: integrations-errors ──
  integrationErrors: {
    invalid_request_body: 'Некоректний запит. Оновіть сторінку й спробуйте ще раз.',
    invalid_provider: 'Оберіть сервіс зі списку.',
    invalid_credentials: 'Дані доступу мають неправильний формат.',
    missing_credentials: 'Заповніть усі поля доступу.',
    invalid_provider_host: 'Невірна адреса сервісу. Вкажіть адресу вашого простору, наприклад {example}.',
    provider_host_unavailable: 'Адресу сервісу не знайдено. Перевірте написання.',
    access_denied: 'Сервіс відхилив доступ. Перевірте ключ або токен.',
    provider_rejected: 'Сервіс відхилив запит. Перевірте адресу й ключ API.',
    provider_unavailable: 'Сервіс тимчасово недоступний. Спробуйте пізніше.',
    rate_limited: 'Забагато запитів до сервісу. Спробуйте за кілька хвилин.',
    invalid_provider_response: 'Сервіс повернув неочікувану відповідь. Спробуйте пізніше.',
    encryption_not_configured: 'Захищене сховище ще не налаштоване адміністратором.',
    oauth_not_configured: 'Підключення Google Calendar ще не налаштоване адміністратором.',
    credentials_unavailable: 'Дані доступу недоступні. Відновіть доступ.',
    different_source_host: 'Відновити доступ можна лише для того самого простору сервісу.',
    use_google_oauth: 'Google Calendar відновлюється через вхід у Google.',
    invalid_connection: 'Підключення не знайдено. Оновіть сторінку.',
    invalid_source: 'Джерело недоступне. Оновіть список джерел.',
    calendar_read_only: 'Цей календар доступний лише для читання.',
    calendar_already_connected: 'Цей календар уже пов’язаний з іншим підключенням. Спочатку відключіть його.',
    status_mapping_required: 'Зіставте всі статуси перед попереднім переглядом.',
    external_user_required: 'Для режиму «Лише мої» вкажіть ваш ідентифікатор у вихідному сервісі.',
    invalid_status_target: 'Обрано статус, якого немає в джерелі.',
    invalid_field_target: 'Обрано поле, якого немає в джерелі.',
    unknown_project_member: 'Виконавця зіставлено з людиною поза проєктом.',
    invalid_configuration: 'Перевірте правила синхронізації.',
    invalid_mapping: 'Перевірте правила синхронізації.',
    invalid_scope: 'Перевірте правила синхронізації.',
    invalid_exports: 'Перевірте правила синхронізації.',
    invalid_period: 'Період має бути від 0 до 3650 днів.',
    invalid_timezone: 'Невідомий часовий пояс.',
    preview_required: 'Спершу підтвердьте попередній перегляд джерела.',
    preview_expired: 'Попередній перегляд застарів. Оновіть його.',
    disconnected: 'Підключення відключене. Відновіть доступ.',
    connection_owner_access_lost: 'Відповідальний втратив доступ до проєкту. Потрібне нове підключення.',
    transition_unavailable: 'Зовнішній сервіс не дозволяє цей перехід статусу.',
    calendar_scheduling_requires_provider: 'Цю подію з учасниками потрібно редагувати у вихідному календарі.',
    conflict_changed: 'Зовнішні дані знову змінилися. Оновіть синхронізацію.',
    task_deadline_authoritative: 'Дедлайн визначається завданням. Відновіть дату календарної події.',
    invalid_resolution: 'Оберіть варіант розв’язання конфлікту.',
    conflicts_pending: 'Спершу синхронізуйте зміни, що очікують',
    invalid_oauth_state: 'Сеанс авторизації застарів — спробуйте ще раз',
    not_connected: 'Google Calendar не підключено.',
    calendars_required: 'Оберіть календарі для синхронізації.',
    reauth_required: 'Доступ до Google завершився. Підключіть Google повторно.',
    invalid_return_to: 'Не вдалося почати вхід у Google. Оновіть сторінку й спробуйте ще раз.',
    invalid_selection: 'Перевірте вибір календарів.',
    too_many_calendars: 'Можна обрати не більше 20 календарів.',
    not_linked: 'Ця зустріч не пов’язана з Google Calendar.',
    integration_metadata_read_only: 'Дані зв’язку з Google змінює лише сервер. Оновіть дані й спробуйте ще раз.',
    integration_internal_error: 'Внутрішня помилка сервера інтеграцій. Спробуйте пізніше.',
    generic: 'Не вдалося виконати дію інтеграції. Спробуйте ще раз.',
    attention: 'Потрібно перевірити підключення.',
    ws_user_not_mapped: 'Ваш профіль не зіставлено з Worksection — зверніться до власника інтеграції.',
    ws_owner_not_mapped: 'Оберіть себе в списку людей Worksection, щоб увімкнути проєкти.',
    ws_assignee_not_mapped: 'Цього виконавця не зіставлено з Worksection.',
    ws_person_taken: 'Цей користувач Flowi уже зіставлений з іншою людиною у WS.',
    ws_project_already_bound: 'Цей проєкт уже повʼязаний з іншим джерелом.',
    ws_parent_not_linked: 'Батьківська задача ще не повʼязана з Worksection.',
    ws_local_only_immutable: '«Лише в Flowi» не можна змінити після створення.',
    ws_comment_add_only: 'Коментарі до задач Worksection можна лише додавати.',
    ws_create_ambiguous: 'Не вдалося однозначно знайти створену задачу у WS. Перевірте її у Worksection.',
    ws_payload_too_large: 'Текст задовгий для WS-API.',
    ws_webhook_unavailable: 'Миттєві оновлення недоступні — працює опитування раз на 15 хв.',
    ws_webhook_failed: 'Не вдалося зареєструвати webhook у Worksection.',
    imtechhub_rotation_pending: 'Ротацію секрету ще не завершено.',
    imtechhub_project_forbidden: 'Змінити проєкт може лише власник обох проєктів.',
    ws_binding_project_fixed: 'Повторно увімкнути можна лише в той самий проєкт Flowi.',
    ws_task_already_linked: 'Ця задача Worksection уже повʼязана з іншою задачею Flowi.',
    access_lost: 'Доступ до Google втрачено. Підключіть акаунт знову.',
    not_configured: 'Інтеграцію ще не налаштовано.',
    ws_project_owner_required: 'Привʼязати можна лише проєкт, де ви власник.',
    sync_busy: 'Синхронізація вже триває. Спробуйте за хвилину.',
    source_too_large: 'Проєкт Worksection завеликий для імпорту.',
    imtechhub_api_key_required: 'Нова адреса хаба — лише разом із власним ключем ihk_.',
    invalid_api_key: 'Ключ хаба має починатися з ihk_.',
    invalid_api_url: 'Потрібна https-адреса хаба без логіна й параметрів.',
    imtechhub_not_rotating: 'Ротація секрету зараз не триває.',
    not_ws_task: 'Задача не повʼязана з Worksection.',
    ws_mirror_account_personal: 'Акаунт Worksection підключається без проєкту — проєкти вмикаються окремо на картці Worksection.',
    use_worksection_projects: 'Проєкти Worksection вмикаються на картці Worksection у розділі «Інтеграції».',
    invalid_display: 'Недійсні налаштування відображення — оновіть сторінку й спробуйте ще раз.',
    invalid_target: 'Оберіть, куди привʼязати: новий проєкт чи існуючий проєкт Flowi.',
    unknown_ws_person: 'Цієї людини вже немає у Worksection — оновіть список людей.',
    not_ws_mirror: 'Це підключення не є дзеркалом Worksection.',
    invalid_state: 'Невідомий фільтр черги Worksection.',
    outbox_delivered: 'Запис уже доставлено у Worksection.',
    invalid_people: 'Недійсна мапа людей — оновіть список і спробуйте ще раз.',
    unknown_project: 'Проєкт не знайдено.',
    forbidden: 'Недостатньо прав для цієї дії.',
    not_found: 'Не знайдено — можливо, запис уже видалено.',
    gone: 'Запис видалено у зовнішньому сервісі.',
    remote_conflict: 'Зовнішній сервіс відхилив зміну через конфлікт — спробуйте ще раз.',
    response_too_large: 'Відповідь зовнішнього сервісу завелика.',
    pagination_incomplete: 'Не вдалося дочитати список із зовнішнього сервісу — повторимо пізніше.',
    invalid_outbox_op: 'Невідома операція черги — зверніться до підтримки.',
  },
  integrationForm: { connectionLabel: 'Назва підключення', connectionLabelPlaceholder: 'Наприклад, команда продукту' },
  // ── end area: integrations-errors ──
  taskGroups: {
    title: 'Групи задач',
    newGroup: 'Нова група',
    emptyHint: 'Обʼєднуйте задачі в групи, щоб запускати таймер і відмічати їх разом. Задачі можна додати й зі списку: довгий тап → «До групи».',
    startAll: 'Запустити таймер для всіх задач групи',
    stopAll: 'Зупинити таймери групи',
    doneAll: 'Відмітити всі задачі групи виконаними',
    restoreAll: 'Повернути всі задачі групи в роботу',
    settings: 'Налаштування групи',
    running: '{n} йде',
    removeFromGroup: 'Прибрати «{title}» з групи',
    startTimer: 'Запустити таймер «{title}»',
    stopTimer: 'Зупинити таймер «{title}»',
    allDone: 'Усі задачі виконано',
    emptyGroup: 'У групі ще немає задач — додайте їх у налаштуваннях',
    editorNew: 'Нова група задач',
    syncHint: 'Групи синхронізуються між вашими пристроями',
    name: 'Назва',
    namePlaceholder: 'Напр. «Ранкова рутина» чи «Клієнт А»',
    nameRequired: 'Вкажіть назву групи',
    color: 'Колір',
    behaviour: 'Поведінка',
    stopOthers: '«Запустити всі» зупиняє таймери інших задач',
    stopOthersHint: 'Щоб час не рахувався паралельно на роботу поза групою',
    hideDone: 'Ховати виконані задачі в розгорнутій групі',
    tasks: 'Задачі групи',
    fromPeriod: 'з періоду «{period}»',
    selectedCount: 'Обрано: {n}',
    search: 'Пошук задачі',
    nothingFound: 'Нічого не знайдено',
    noFree: 'Немає вільних задач у періоді «{period}»',
    create: 'Створити',
    save: 'Зберегти',
    delete: 'Видалити групу',
    deleteTitle: 'Видалити групу «{name}»?',
    deleteBody: 'Самі задачі лишаться — зникне лише група.',
    toGroup: 'До групи',
    pickGroup: 'Додати в групу',
    allInGroups: 'Усі задачі цього періоду — у групах вище',
    skipped: '«{name}»: пропущено {n} — немає прав на задачу',
    expand: 'Розгорнути групу «{name}»',
    collapse: 'Згорнути групу «{name}»',
    manage: 'Групи ({n})',
    manageTitle: 'Усі групи',
    manageSub: 'Задач: {n} · у періоді: {p}',
    noneInPeriod: 'Немає груп із задачами на «{period}» — усі групи в «Групи»',
    outsidePeriod: 'ще {n} поза періодом',
    hideOutside: 'Сховати задачі поза періодом',
    menu: 'Дії групи «{name}»',
    doneAllShort: 'Виконати всі',
    restoreAllShort: 'Повернути',
    addTasks: 'Додати задачі',
    copy: 'Копіювати',
    settingsShort: 'Налаштування',
    copied: 'Групу скопійовано',
    toGroupSingle: 'До групи…',
    deleteNamed: 'Видалити групу «{name}»',
    inGroup: 'Зараз у цій групі',
    stopAllShort: 'Зупинити всі',
    progressA11y: 'виконано {done} з {total}',
  },
  // ── area: integrations-hub (worksection-2way §13) ──
  integrationsHub: {
    title: 'Інтеграції',
    cardWorksection: 'Worksection',
    cardGoogle: 'Google Calendar',
    cardImtechhub: 'IMtechHub',
    otherServices: 'Інші сервіси',
    wsKeyHost: 'Адреса Worksection',
    wsKeyKey: 'Адмін-ключ API',
    wsConnect: 'Підключити',
    wsConnectOwn: 'Підключити свій акаунт Worksection',
    wsReenableFixed: 'Повторне ввімкнення — у той самий проєкт Flowi: {name}',
    wsProjects: 'Проєкти Worksection',
    wsEnable: 'Увімкнути',
    wsDisable: 'Вимкнути',
    wsTargetNew: 'Новий проєкт (назва з WS)',
    wsTargetExisting: 'Існуючий проєкт',
    wsPreviewCount: 'Буде імпортовано задач: {count}',
    wsLocalTasksKept: '{count} локальних задач лишаються лише у Flowi',
    wsConfirm: 'Підтвердити',
    wsPeople: 'Люди',
    wsPeopleAuto: 'авто',
    wsPeopleManual: 'вручну',
    wsPeopleUnmatched: 'не знайдено',
    wsPeopleRefresh: 'Оновити список людей',
    wsDisplay: 'Відображення',
    wsFilterAll: 'Усі задачі',
    wsFilterMine: 'Лише мої',
    wsDefaultView: 'Вид за замовчуванням',
    wsViewList: 'Список',
    wsViewKanban: 'Дошка',
    wsViewTimeline: 'Таймлайн',
    wsShowInTasks: 'Показувати в Завданнях',
    wsShowInHome: 'Показувати на Головній',
    wsShowInCalendar: 'Показувати в Календарі',
    wsCardFields: 'Поля картки',
    wsWebhookActive: 'Миттєві оновлення увімкнено',
    wsWebhookUnavailable: 'Миттєві оновлення недоступні — синхронізація раз на 15 хв',
    wsWebhookFailed: 'Не вдалося увімкнути миттєві оновлення — синхронізація раз на 15 хв',
    wsOutboxDead: 'Не надіслано у WS',
    wsRetry: 'Повторити',
    wsBadge: 'WS',
    wsOpenInWs: 'Відкрити в WS',
    wsLockedHint: 'Редагується у Worksection',
    wsTimeLocalHint: 'Час лише у Flowi',
    wsPriorityRaw: 'WS: {value}',
    wsReadOnlyUnmapped: 'Лише перегляд — профіль не зіставлено з WS',
    wsLocalOnly: 'Лише в Flowi',
    wsLocalOnlyFixed: 'Задачу не буде надіслано у Worksection. Змінити після створення не можна.',
    wsSending: 'Надсилається у WS…',
    wsAddSubtaskWs: 'Додати підзадачу у WS',
    wsChecklistAsComment: 'Новий пункт піде у WS коментарем із чеклістом',
    wsComplete: 'Завершити',
    wsUnlink: 'Відвʼязати від WS',
    wsUnlinkConfirm: 'Задача стане звичайною задачею Flowi й більше не синхронізуватиметься. У Worksection вона залишиться.',
    wsDeletedBadge: 'Видалено у WS',
    wsBulkSkipped: 'Задач з WS пропущено: {count}',
    wsConflict: 'Конфлікт з WS',
    wsConflictLocal: 'У Flowi: {value}',
    wsConflictRemote: 'У WS: {value}',
    ihStatus: 'Стан',
    ihProject: 'Проєкт Flowi',
    ihProjectAuthorNote: 'Автор записів хаба — власник обраного проєкту.',
    ihWebhookUrl: 'URL webhook',
    ihCopy: 'Копіювати',
    ihApiKey: 'Новий ключ ihk_…',
    ihRecentEvents: 'Останні події',
    ihRejections: 'Відхилені запити',
    ihOutbox: 'Черга',
    ihRotate: 'Ротація секрету',
    ihRotateHint: 'Скопіюйте новий секрет і вставте його в WebhookEndpoint хаба. Він показується лише один раз.',
    ihRotateWindow: 'Обидва секрети діють до {date}',
    ihRotateFinish: 'Завершити ротацію',
    ihRotateCancel: 'Скасувати ротацію',
    ihFromEnv: 'з env',
    ihOldLinks: 'Звʼязків зі старим проєктом: {count}. Події для них не застосовуються.',
    gcalSetupGuide: 'Інструкція з налаштування Google Calendar',
    subtitle: 'Worksection, Google Calendar та IMtechHub в одному місці',
    wsLabel: 'Назва підключення',
    wsKeyHint: 'Ключ зберігається зашифрованим на сервері.',
    wsReadOnlyCard: 'Підключенням керує власник облікового запису Worksection.',
    wsMirroredProjects: 'Ваші проєкти з Worksection',
    wsNoProjects: 'У Worksection немає доступних проєктів.',
    wsCounts: 'Задач: {linked} · конфліктів: {conflicts} · у черзі: {pending} · помилок: {dead}',
    wsPreview: 'Попередній перегляд',
    wsPreviewTruncated: 'Показано перші 100.',
    wsUnmatchedPeople: 'Не зіставлені люди: {names}',
    wsPickProject: 'Оберіть проєкт, де ви власник',
    wsNoOwnedProjects: 'Немає вільних проєктів, де ви власник.',
    wsEnabledNotice: 'Проєкт увімкнено. Створено задач: {count}.',
    wsDisableConfirm: 'Вимкнути синхронізацію проєкту? Задачі залишаться у Flowi.',
    wsReconnect: 'Замінити ключ',
    wsDisconnect: 'Відключити обліковий запис',
    wsDisconnectConfirm: 'Синхронізацію всіх проєктів буде вимкнено. Задачі залишаться у Flowi.',
    wsPersonNone: 'Не зіставлено',
    wsOwnerNotMapped: 'Оберіть себе в списку людей, щоб увімкнути проєкти.',
    wsConflictsTitle: 'Конфлікти',
    wsConflictApply: 'Застосувати',
    wsFieldTitle: 'Назва',
    wsFieldDeadline: 'Дедлайн',
    wsFieldPriority: 'Пріоритет',
    wsFieldAssignee: 'Виконавець',
    wsFieldStatus: 'Статус',
    wsFieldExternalPriority: 'WS-пріоритет',
    wsFieldWsLink: 'Посилання на WS',
    wsChecklist: 'Чекліст Worksection',
    wsChecklistPlaceholder: 'Новий пункт чекліста',
    wsChecklistSent: 'Пункт надіслано коментарем у WS',
    wsUnlinked: 'Задачу відвʼязано від WS',
    wsCompleteHint: 'Задачу буде завершено і у Worksection.',
    wsShortcut: 'Інтеграція Worksection',
    wsCreateToWs: 'Задачу буде створено і у Worksection.',
    wsCreateLocalForced: 'Задача лишиться лише у Flowi — ваш профіль не зіставлено з WS.',
    wsMoveToWs: 'Перенесену задачу буде надіслано у Worksection, якщо її створено після підключення проєкту; давніші лишаються лише у Flowi.',
    wsDeleteBlocked: 'Задачі з Worksection не видаляються з Flowi. Завершіть або відвʼяжіть її.',
    wsStartLocked: 'Дату початку задачі з WS змінюйте у Worksection.',
    ihUnavailable: 'Налаштування IMtechHub доступні учасникам налаштованого проєкту.',
    ihConfigured: 'Налаштовано',
    ihNotConfigured: 'Не налаштовано',
    ihApiUrl: 'URL API хаба',
    ihSave: 'Зберегти',
    ihNextSecret: 'Новий секрет',
    ihNone: 'Поки немає',
    ihOutboxCounts: 'У черзі: {pending} · помилок: {dead}',
    ihCopied: 'Скопійовано',
    ihKeySet: 'Ключ збережено',
  },
  // ── end area: integrations-hub ──
  // ── area: watch-devices ──
  devicesTitle: 'Пристрої та сесії',
  devicesRow: 'Пристрої та сесії',
  devicesThisDevice: 'Цей пристрій',
  devicesKindMobile: 'Телефон',
  devicesKindWeb: 'Браузер',
  devicesKindWatch: 'Apple Watch',
  devicesKindOther: 'Інший пристрій',
  devicesLastSeen: 'Активність: {when}',
  devicesRevoke: 'Завершити сесію',
  devicesRevokeConfirmTitle: 'Завершити сесію?',
  devicesRevokeConfirmBody: 'Пристрій «{name}» вийде з акаунта.',
  devicesLegacyNote: 'Старіші входи тут не показані — для них є «Вийти з усіх пристроїв».',
  devicesEmpty: 'Активних сесій немає',
  devicesLoadError: 'Не вдалося завантажити сесії',
  devicesRevokeError: 'Не вдалося завершити сесію. Повторіть спробу.',
  devicesSessionGone: 'Цю сесію вже завершено.',
  watchSectionTitle: 'Apple Watch',
  watchConnect: 'Підключити Apple Watch',
  watchReconnect: 'Підключити знову',
  watchConnected: 'Підключено',
  watchNotPaired: 'Годинник не спарено',
  watchAppNotInstalled: 'Встановіть Flowi на годиннику',
  watchDisconnected: 'Сесію годинника завершено',
  watchConnectError: 'Не вдалося підключити годинник',
  timerNotifChannel: 'Таймер',
  timerNotifStop: 'Зупинити',
  timerNotifMore: '+{n} ще',
  timerNotifTitle: 'Таймер іде',
  // ── end area: watch-devices ──
  // ── area: ux-heuristic-audit ──
  uxDayActSessionSaved: 'Сесію змінено',
  uxDayActSessionDeleted: 'Сесію видалено',
  uxDayActRangeCleared: 'Проміжок очищено',
  uxTasksDeleteTitle: 'Видалити завдання?',
  uxTasksDeleteUndoHint: 'Одразу після видалення можна натиснути «Скасувати».',
  uxTasksBulkDeleteBody: 'Буде видалено завдань: {n}.',
  uxTasksSubtaskDeleted: 'Підзавдання видалено',
  uxTasksScopeSwitched: 'Завдання поза обраним періодом — показано «{scope}»',
  uxTasksMeetingDeleteRecurringBody: 'Це зустріч із серії. Видалити лише цю чи всю серію?',
  uxTasksMeetingDeleteOnlyThis: 'Лише цю',
  uxTasksMeetingDeleteSeries: 'Усю серію',
  uxTasksTaskNotFound: 'Завдання не знайдено',
  uxTasksTaskNotFoundHint: 'Його видалили або воно ще не синхронізувалось.',
  uxTasksMoreCount: 'Ще {n}',
  uxCalScopeEditTitle: 'Змінити повторювану зустріч',
  uxCalScopeDeleteTitle: 'Видалити повторювану зустріч?',
  uxCalScopeOnlyThis: 'Лише цю',
  uxCalScopeAll: 'Усі в серії',
  uxCalMeetingDeleted: 'Зустріч видалено',
  uxCalOccurrenceDeleted: 'Зустріч серії видалено',
  uxClientsArchivedMatches: 'В архіві знайдено: {n}',
  uxClientDiscardTitle: 'Закрити без збереження?',
  uxClientDiscardMsg: 'Незбережені зміни клієнта буде втрачено.',
  uxNotesLineTaskHint: '«+» біля рядка створює з нього завдання',
  uxFinNewTransaction: 'Нова операція',
  uxFinPickCategory: 'Оберіть категорію',
  uxFinEnterAmount: 'Введіть суму',
  uxFinEnterReceived: 'Введіть зараховану суму',
  uxFinPickTransferTarget: 'Оберіть рахунок, куди переказати',
  uxFinSameAccounts: 'Рахунки мають відрізнятися',
  uxFinDiscardTitle: 'Відкинути зміни?',
  uxFinDiscardBody: 'Введені дані операції буде втрачено.',
  uxFinKeepEditing: 'Продовжити редагування',
  uxFinDraftRestored: 'Відновлено незбережену чернетку',
  uxFinCategoryDeleted: 'Категорію «{name}» видалено',
  uxFinAccountArchived: 'Рахунок «{name}» архівовано',
  uxFinSelectOps: 'Вибрати операції',
  uxFinSelectHint: 'Торкніться операцій, щоб вибрати',
  uxFinBankDeposited: 'Поповнено: «{name}»',
  uxFinBankWithdrawn: 'Знято: «{name}»',
  uxFinBankOverBalance: 'Сума більша за залишок у скарбничці ({amount})',
  uxFinSubRenewOnly: 'Лише продовжити',
  uxFinSubRenewShort: 'Продовжити',
  uxFinSubPayFromAccount: 'Сплатити з рахунку',
  uxFinSubActionsHint: '«Лише продовжити» зсуне дату без операції; «Сплатити з рахунку» запише витрату',
  uxFinSubAccountHint: 'З цього рахунку списує «Сплатити з рахунку». «Лише продовжити» баланс не змінює',
  uxFinSubPaidToast: 'Оплату «{name}» записано',
  uxHealthQuickAdded: 'додано',
  uxHealthNoDataBody: '{source} не віддає даних за сьогодні. Якщо доступ вимкнено, увімкніть його в налаштуваннях.',
  uxKeyboardDone: 'Готово',
  uxTimeEntryDeleted: 'Запис видалено',
  uxTimeEntryTrimmed: 'Запис обрізано',
  uxTimeEntryMarkedNormal: 'Позначено як звичайний',
  uxWorkoutLogTitle: 'Записати тренування',
  uxWorkoutEditTitle: 'Редагувати тренування',
  uxWorkoutType: 'Тип',
  uxWorkoutDurationMin: 'Тривалість, хв',
  uxWorkoutCaloriesKcal: 'Калорії, ккал',
  uxWorkoutDeleteTitle: 'Видалити тренування?',
  uxWorkoutEmptyHint: 'Запиши тренування вручну або почни з програми',
  uxWorkoutProgramEmpty: 'Додай вправи в програму, щоб почати',
  uxTrainDiscardTitle: 'Відкинути зміни?',
  uxTrainDiscardMsg: 'Незбережені зміни програми буде втрачено.',
  uxTrainProgramSaved: 'Програму збережено',
  uxTrainExerciseEmptyPlaceholder: 'Назва нової вправи',
  uxTrainExerciseEmptyHint: 'Бібліотека порожня — введіть назву, щоб створити першу вправу.',
  uxTrainColorRed: 'червоний',
  uxTrainColorOrange: 'помаранчевий',
  uxTrainColorYellow: 'жовтий',
  uxTrainColorGreen: 'зелений',
  uxTrainColorBlue: 'блакитний',
  uxTrainColorIndigo: 'індиго',
  uxTrainColorViolet: 'фіолетовий',
  uxTrainColorPink: 'рожевий',
  tgUnitSec: 'с',
  authEmailRequired: 'Введіть email',
  authPasswordRequired: 'Введіть пароль',
  uxAuthCodeSentTo: 'Код надіслано на {email}. Якщо листа немає, перевірте «Спам».',
  uxAuthResendCode: 'Надіслати код ще раз',
  uxAuthChangeEmail: 'Змінити email',
  uxInviteNotNow: 'Не зараз',
  uxDataClearTitle: 'Очистити дані на цьому пристрої?',
  uxDataClearMsg: 'Записи буде видалено лише з цього пристрою. У workspace вони лишаються й повернуться з наступною синхронізацією. Акаунт і налаштування не зміняться.',
  uxDataClearGuestMsg: 'Ви не ввійшли в акаунт, тож копії на сервері немає: записи буде видалено назавжди. Спочатку зробіть вивантаження.',
  uxDataClearPendingMsg: '{count} змін ще не дійшли до сервера. Після очищення їх буде втрачено. Спочатку синхронізуйте або зробіть вивантаження.',
  uxDataClearContinue: 'Продовжити',
  uxDataClearConfirmTitle: 'Останнє підтвердження',
  uxDataClearConfirmMsg: 'Очистити дані на цьому пристрої? Записи повернуться з workspace під час синхронізації.',
  uxDataClearAction: 'Очистити пристрій',
  uxDataClearDoneTitle: 'Готово',
  uxDataClearDoneMsg: 'Дані на цьому пристрої очищено. Записи з workspace повернуться з наступною синхронізацією.',
  uxDataClearDoneGuestMsg: 'Дані на цьому пристрої видалено. Акаунт і налаштування збережено.',
  uxDataClearHint: 'Очищення стосується лише цього пристрою. Незасинхронізовані зміни буде втрачено, тож спочатку синхронізуйте або зробіть вивантаження.',
  uxDataClearRow: 'Очистити дані на пристрої',
  uxDataClearRowSub: 'Лише цей пристрій, дані workspace лишаються',
  uxDataClearGuestRowSub: 'Видалити всі записи з цього пристрою без можливості відновлення',
  uxSyncOtherRecords: 'Інші записи',
  uxSyncUntitledRecord: 'Запис без назви',
  uxSyncReleaseTitle: 'Прибрати зі списку?',
  uxSyncReleaseMsg: 'Запис лишиться на цьому пристрої, але на сервер не поїде, доки ви його знову не зміните.',
  uxSyncReleaseAction: 'Прибрати зі списку',
  uxSyncDraftDeleteTitle: 'Видалити чернетку?',
  uxSyncDraftDeleteMsg: 'Відновлений текст буде втрачено. Скопіюйте його, якщо він ще потрібен.',
  uxSyncNeutralTitle: 'Обмін завершено',
  uxSyncNeutralSummary: 'У черзі: {pending} · не прийнято: {rejected} · лише на пристрої: {local}',
  uxUpdPendingHint: '{count} змін ще не синхронізовано. Поки застосунок не оновлено, вони лишаються лише на цьому пристрої. Збережіть їх у файл.',
  uxUpdExportJson: 'Експорт даних (JSON)',
  uxUpdExportSavedTitle: 'Готово',
  uxUpdExportSavedMsg: 'Файл збережено у Documents.',
  uxUpdExportFailed: 'Не вдалося експортувати дані.',
  uxLogoutRejected: '{count} записів сервер не прийняв: після виходу їх буде втрачено.',
  uxLogoutLocalOnly: '{count} записів є лише на цьому пристрої й ще не потрапили на сервер.',
  uxLogoutTimers: 'Зараз іде таймерів: {count}. Після виходу їх буде зупинено без запису.',
  uxLogoutOpenSync: 'Відкрити синхронізацію',
  uxFbDiscardTitle: 'Закрити форму?',
  uxFbDiscardMsg: 'Незбережений текст буде втрачено.',
  uxFbKeepEditing: 'Продовжити редагування',
  uxFbDiscard: 'Відкинути',
  uxMenuApproveWeek: 'Затвердити',
  // ── end area: ux-heuristic-audit ──
};

const en: Translations = {
  integrations: 'Integrations',
  navGroupMain: 'Main',
  navGroupTools: 'Tools',
  navGroupMore: 'More',
  navGroupWork: 'Work',
  navGroupPersonal: 'Personal',
  navGroupDev: 'Development',
  navTimeTracker: 'Time Tracker',
  navBudget: 'Budget',
  navMeetings: 'Meetings',
  navTime: 'Time',
  navHealthSummary: 'Health summary',
  detailEmptyTitle: 'Select a task',
  detailEmptyHint: 'Details, subtasks and timer will appear here',
  noTasksMatchFilters: 'Nothing matches the filters',
  noTasksMatchFiltersHint: 'You have tasks, but the selected filters hide them',
  quarters: ['Q1', 'Q2', 'Q3', 'Q4'],
  historyEmpty: 'No history records',
  historyCreated: 'Task created',
  historyEdited: 'Task edited',
  historyDone: 'Task completed',
  historyRestored: 'Task restored',
  historyTimerStart: 'Timer started',
  historyTimerStop: 'Timer stopped',
  historySubtaskAdd: 'Subtask added',
  historySubtaskDone: 'Subtask completed',
  historySubtaskUndone: 'Subtask restored',
  startedAtLabel: "Started at",
  timerHint: "Press 'Start' to begin tracking time",
  statusLabel: 'Status',
  reminderAtLabel: 'Reminder',
  hoursShort: 'HH',
  minutesShort: 'MM',
  viewAllSubtasks: 'View all',
  unitHour: 'h',
  unitHourLong: 'hr',
  unitMinute: 'min',
  txEmptyTitle: 'Select a transaction',
  txEmptyHint: 'Details and change history will appear here',
  unitKcal: 'kcal',
  unitKg: 'kg',
  unitGram: 'g',
  tabTasks: 'Tasks',
  tabToday: 'Today',
  todayOverdue: 'overdue',
  todayActive: 'active',
  todayTracked: 'tracked',
  todayFocus: 'In focus',
  syncPushAll: 'Upload everything to server',
  syncPushAllMsg: 'This device\'s data will overwrite the server — including records the server has a newer version of from another device. Continue?',
  syncPullAll: 'Download everything from server',
  syncPullAllMsg: 'Server data will replace local data. Changes that have not been uploaded yet will be lost permanently. Continue?',
  syncNeedsOnlineAuth: 'Online mode and a signed-in account are required',
  enableOnlineAfterLoginMsg: 'Enable online mode and sync data with the server?',
  todayGreetMorning: 'Good morning',
  todayGreetDay: 'Good afternoon',
  todayGreetEvening: 'Good evening',
  todayGreetNight: 'Good night',
  tabFinance: 'Finance',
  tabHealth: 'Health',
  tabOptions: 'Options',

  cancel: 'Cancel',
  delete: 'Delete',
  save: 'Save',
  add: 'Add',
  edit: 'Edit',
  close: 'Close',
  create: 'Create',
  all: 'All',
  yes: 'Yes',
  no: 'No',

  today: 'Today',
  yesterday: 'Yesterday',
  tomorrow: 'Tomorrow',
  months: ['January','February','March','April','May','June','July','August','September','October','November','December'],
  monthsShort: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
  monthsGenitive: ['January','February','March','April','May','June','July','August','September','October','November','December'],
  weekdays: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
  weekdaysFull: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],

  priorityHigh: 'High',
  priorityMedium: 'Medium',
  priorityLow: 'Low',

  settings: 'Settings',
  sectionSupport: 'Support',
  sectionDev: 'Development',
  sectionAppearance: 'Appearance',
  sectionNotifications: 'Notifications',
  sectionData: 'Data',
  sectionAbout: 'About',
  donate: 'Donate',
  developer: 'Developer',
  bugList: 'Bug List',
  // ── Ideas & bugs (app/feedback.tsx) ──
  fbTitle: 'Ideas & bugs',
  fbTypeIdea: 'Idea',
  fbTypeBug: 'Bug',
  fbTabIdeas: 'Ideas',
  fbTabBugs: 'Bugs',
  fbNewIdea: 'New idea',
  fbNewBug: 'New bug',
  fbEditIdea: 'Edit idea',
  fbEditBug: 'Edit bug',
  fbFieldTitle: 'Title',
  fbTitlePhIdea: 'Idea or feature',
  fbTitlePhBug: 'What went wrong?',
  fbFieldModule: 'Module',
  fbFieldPlatforms: 'Affects platforms',
  fbFieldPlatformsHint: 'pick any, optional',
  fbAffectsMobile: 'Mobile',
  fbAffectsTablet: 'Tablet',
  fbAffectsWeb: 'Web',
  fbModuleNone: 'Not set',
  fbModuleOther: 'Other',
  fbModuleSync: 'Sync',
  fbModuleAuth: 'Sign-in & account',
  fbFieldPriority: 'Priority',
  fbFieldSeverity: 'Severity',
  fbPrioHigh: 'Important',
  fbPrioMedium: 'Normal',
  fbPrioLow: 'Someday',
  fbSevCritical: 'Critical',
  fbSevMajor: 'Major',
  fbSevMinor: 'Minor',
  fbFieldDescription: 'Description',
  fbOptional: 'optional',
  fbDescPhIdea: 'Description, motivation, examples',
  fbDescPhBug: 'Any extra details',
  fbFieldSteps: 'Steps to reproduce',
  fbStepsPh: '1. Open…\n2. Tap…',
  fbFieldExpected: 'Expected',
  fbExpectedPh: 'What should have happened',
  fbFieldActual: 'Actual',
  fbActualPh: 'What actually happened',
  fbFieldAttachments: 'Screenshots & videos',
  fbAttachHint: 'Up to {max} files: images up to 10 MB, videos up to 50 MB, 60 MB in total',
  fbAttachLocked: 'Already sent — attachments can no longer be changed.',
  fbAddAttachment: 'Add file',
  fbRemoveAttachment: 'Remove attachment',
  fbAttachTooMany: 'No more than {max} attachments.',
  fbAttachBadType: 'This file type is not accepted: {name}',
  fbAttachTooBig: 'File is too large: {name}',
  fbAttachTotal: 'Attachments exceed 60 MB in total.',
  fbAttachCacheEvicted: 'Storage for unsent attachments is full — the oldest files were removed from the device.',
  fbAttachLocal: 'on this device',
  fbAttachUploaded: 'uploaded',
  fbAttachFailed: 'not accepted',
  fbAttachElsewhere: 'on another device',
  fbUnitMb: '{n} MB',
  fbUnitKb: '{n} KB',
  fbContext: 'Automatic context',
  fbContextHint: 'Added when you send. Technical details only — none of your data.',
  fbCtxPlatform: 'Platform',
  fbCtxDevice: 'Device',
  fbCtxVersion: 'Version',
  fbCtxOs: 'System',
  fbCtxScreen: 'Screen',
  fbCtxWorkspace: 'Workspace',
  fbPlatformMobile: 'Mobile app',
  fbPlatformWeb: 'Web',
  fbDevicePhone: 'Phone',
  fbDeviceTablet: 'Tablet',
  fbDeviceDesktop: 'Desktop',
  fbSave: 'Save',
  fbSaveDraft: 'Save draft',
  fbSaveAndSend: 'Save and send',
  fbSend: 'Send to developer',
  fbRetry: 'Try again',
  fbEditAfterSent: 'Changes stay in your list — the submitted report is not updated.',
  fbRequiredMissing: 'To send, fill in: {fields}',
  fbSaveFailed: 'Could not save. Please try again.',
  fbSendError: 'Could not send: {reason}',
  fbStateDraft: 'Not sent',
  fbStateQueued: 'Waiting for network',
  fbQueuedHint: 'Will be sent when the network is available',
  fbStateSent: 'Sent',
  fbStateSentNew: 'Sent · New',
  fbStateInProgress: 'In progress',
  fbStateDone: 'Done',
  fbStateRejected: 'Rejected',
  fbStateFailed: 'Not accepted by server',
  fbStateUndelivered: 'Not delivered',
  fbStateLocalOnly: 'Sending not configured',
  fbStateLegacy: 'Sent the old way, status unavailable',
  fbStateDuplicate: 'Marked as a duplicate of another report.',
  fbOwnerComment: 'Developer comment',
  fbTaskLinked: 'A development task was created for this report.',
  fbForwardingOff: 'Sending to the developer is not configured on this server — reports are kept here.',
  fbFilterAll: 'All',
  fbFilterOpen: 'Open',
  fbFilterDone: 'Done',
  fbFilterSent: 'Sent',
  fbSortNewest: 'Newest',
  fbSortOldest: 'Oldest',
  fbStatOpen: 'Open',
  fbStatDone: 'Done',
  fbStatSent: 'Sent',
  fbEmptyIdeas: 'No ideas yet',
  fbEmptyBugs: 'No bugs',
  fbEmptyHint: 'Tap + to add one',
  fbLoadFailed: 'Could not read ideas and bugs from device storage.',
  fbSelectHint: 'Select a report to see details',
  fbDoneIdea: 'Implemented',
  fbDoneBug: 'Fixed',
  fbMarkImplemented: 'Mark implemented',
  fbMarkFixed: 'Mark fixed',
  fbReopen: 'Reopen',
  fbDeleteTitle: 'Delete this report?',
  fbDeleteBody: 'This cannot be undone.',
  fbCopied: 'Copied',
  bugsValue: 'Errors',
  ideas: 'Ideas',
  features: 'Features',
  theme: 'Theme',
  language: 'Language',
  themeSystem: 'System',
  themeLight: 'Light',
  themeDark: 'Dark',
  langUk: 'Ukrainian',
  langEn: 'English',
  taskReminders: 'Task Reminders',
  financeAlerts: 'Finance Alerts',
  sync: 'Synchronization',
  dataManagement: 'Data Management',
  version: 'Version',
  rateApp: 'Rate App',
  sendFeedback: 'Send Feedback',
  inDevelopment: 'In Development',
  inDevelopmentMsg: 'This feature is still in development.',
  notifications: 'Notifications',

  tasks: 'Tasks',
  resetAll: 'Reset All',
  subtasksToday: 'Subtasks today',
  noTasksToday: 'No tasks today',
  noTasksTodayHint: 'The rest of your work is still there — under “Week” and “All”',
  showAllTasks: 'Show all',
  meetings: 'Meetings',
  addMeeting: 'Add Meeting',
  active: 'active',
  done: 'done',
  noTasksForDay: 'No tasks for this day',
  noTasksAndMeetings: 'No tasks and meetings',
  efficiency: 'efficiency',
  calendarMode: 'Calendar Mode',
  listMode: 'List Mode',
  list: 'List',
  calendar: 'Calendar',
  filters: 'Filters',
  notes: 'Notes',
  archive: 'Archive',
  timeRecords: 'Time Records',
  sortStatus: 'Status',
  sortDeadline: 'Deadline',
  sortPriority: 'Priority',
  sortNewest: 'Newest',
  sortOldest: 'Oldest',
  sortAZ: 'A–Z',
  dateToday: 'Today',
  dateTomorrow: 'Tomorrow',
  datePlus2: '+2 days',
  datePlus3: '+3 days',
  datePlus7: '+7 days',
  filtersAndSort: 'Filters & Sorting',
  creationDate: 'Creation Date',
  status: 'Status',
  project: 'Project',
  allProjects: 'All Projects',
  sorting: 'Sorting',
  resetAllFilters: 'Reset All Filters',
  resetFilter: 'Reset Filter',
  newTask: 'New Task',
  priority: 'Priority',
  priorityNone: 'No priority',
  priorityA11y: 'Priority {level}',
  priorityFilterReset: 'Reset',
  noProject: 'No Project',
  timeEstimate: 'Time Estimate',
  deadline: 'Deadline',
  select: 'Select',
  editTask: 'Edit Task',
  sessions: 'Sessions',
  reminderDate: 'Reminder date',
  timeLabel: 'Time',
  setReminder: 'Set',
  subtasks: 'Subtasks',
  restore: 'Restore',
  completed: 'Done',
  details: 'Details',
  tracker: 'Tracker',
  history: 'History',
  trackedTime: 'Tracked Time',
  currentSession: 'Current Session',
  timerWorkflowMissingTitle: 'Configure project statuses',
  timerWorkflowMissingMessage: 'The project owner needs to add In progress and In review statuses. The current task status was preserved.',
  startTimer: 'Start',
  stopTimer: 'Stop',
  nothingFound: 'Nothing found',
  noTasks: 'No tasks',
  overdueSection: 'Overdue',
  voiceNote: 'Voice note',
  applyFilters: 'Apply',
  addTask: 'Add task',
  addNote: 'Create note',
  tryAnotherQuery: 'Try another query',
  pressToAdd: 'Press + to add',
  searchPlaceholder: 'Search tasks',
  pickerSearch: 'Search',
  pickerNothingFound: 'Nothing found',
  taskNamePlaceholder: 'Title',
  taskDescPlaceholder: 'Description (optional)',
  hoursPlaceholder: 'Hrs',
  minutesPlaceholder: 'Min',
  addSubtask: 'Add subtask',
  deleteMeeting: 'Delete meeting?',
  cannotUndo: 'This action cannot be undone.',
  meetingTitle: 'Meeting title',
  meetingTitlePlaceholder: 'Meeting title',
  date: 'Date',
  customDuration: 'Custom duration',
  locationPlaceholder: 'Location',
  linkPlaceholder: 'Zoom / Meet link',
  meetingNotesPlaceholder: 'Notes',
  addMeetingForDay: 'Add meeting for this day',
  allCompleted: 'Completed',
  allActive: 'Active',
  allTasks: 'All',
  min: 'min',
  week: 'Week',
  month: 'Month',
  quarter: 'Quarter',
  year: 'Year',
  noDeadline: 'No deadline',
  withoutDeadline: 'No deadline',

  finance: 'Finance',
  balance: 'Balance',
  savings: 'Savings',
  noTransactions: 'No transactions',
  income: 'Income',
  expense: 'Expense',
  statistics: 'Statistics',
  categories: 'Categories',
  piggyBanks: 'Piggy Banks',
  amountUAH: 'Amount (₴)',
  category: 'Category',
  note: 'Note',
  notePlaceholder: 'Optional',
  defaultCategory: 'default',
  icon: 'Icon',
  newCategory: 'New Category',
  categoryNameTooLong: 'Name is too long — try a shorter one',
  incomes: 'Income',
  expenses: 'Expenses',
  catSalary: 'Salary',
  catFreelance: 'Freelance',
  catInvestments: 'Investments',
  catGift: 'Gift',
  catOther: 'Other',
  catFood: 'Food',
  catTransport: 'Transport',
  catEntertainment: 'Entertainment',
  catHealth: 'Health',
  catUtilities: 'Utilities',
  catClothing: 'Clothing',
  carryover: 'Carried over',
  currency: 'Currency',
  newCurrency: 'New currency',
  currencyTicker: 'Ticker (BTC, ETH, USDT...)',
  currencySymbol: 'Symbol (optional)',
  primaryCurrency: 'Primary currency',
  primaryCurrencyDesc: 'Currency shown in the main balance card. Others appear smaller below.',
  primaryBadge: 'Primary',
  cryptoBadge: 'Crypto',
  cryptoKind: 'Cryptocurrency',
  fiatKind: 'Fiat',
  balanceSplit: 'Balance split',
  balanceSplitDesc: 'Specify how much of the carried-over savings is in each currency. Useful when part of your hryvnia savings is actually in USD or crypto. Monthly income and expenses are not affected.',
  fromTransactions: 'From transactions',
  addCrypto: 'Add cryptocurrency',
  removeCurrencyTitle: 'Remove {code}?',
  removeCurrencyMsg: 'Existing transactions remain, but the currency disappears from filters.',
  remove: 'Remove',
  otherCurrencies: 'Other currencies',
  showAllCount: 'Show all ({count})',
  allCurrencies: 'All currencies',
  account: 'Account',
  accounts: 'Accounts',
  accountCash: 'Cash',
  accountCard: 'Card',
  accountSavings: 'Savings',
  accountDefaultName: 'Main',
  newAccount: 'New account',
  openingBalance: 'Opening balance',
  tasksScopeWeek: 'Week',
  tasksNoDeadlineA11y: 'Show tasks without a deadline',
  noTasksWeekTitle: 'No tasks this week',
  noDatedTasksHint: 'Tasks without a deadline are under “No deadline”',
  statusLinkAskPersonalTitle: 'Status in personal space',
  statusLinkAskPersonalBody: 'Your personal space has no “{name}” status (project “{project}”). Where should such tasks go in your personal space?',
  statusLinkAskProjectTitle: 'Status in project',
  statusLinkAskProjectBody: 'Project “{project}” has no “{name}” status. Where should the task go in the project?',
  statusLinkKeepAsIs: 'Keep as is',
  monthNet: 'Month net',
  totalOnAccounts: 'On accounts',
  balanceBreakdown: 'Where this amount comes from',
  breakdownOpening: 'Opening balance',
  breakdownIncome: 'Income',
  breakdownExpense: 'Expenses',
  breakdownTransfersIn: 'Transfers in',
  breakdownTransfersOut: 'Transfers out',
  breakdownFuture: 'Future transactions (not counted): {n}',
  breakdownBalance: 'Balance',
  openingBalanceHint: 'The amount BEFORE this account’s first recorded transaction — not the current balance. To match your real balance, use “Reconcile with actual balance”.',
  balanceWillBe: 'Balance will be: {amount}',
  reconcileBalance: 'Reconcile with actual balance',
  reconcileActualLabel: 'Actual balance now',
  reconcileDelta: 'Opening balance changes by {delta}. Save the account to apply.',
  unassignedTxWarning: 'Transactions without an account or on archived accounts: {n} — not in the balance',
  markTransferPairTitle: 'Other half of the transfer?',
  markTransferPairHint: 'Found a transaction for the same amount on “{account}” ({date}). If it is the other half of an old transfer, delete it — otherwise the money is counted twice.',
  markTransferPairDelete: 'Delete the other half',
  markTransferPairKeep: 'Keep',
  selectAccount: 'Select an account',
  noAccounts: 'No accounts',
  noAccountsHint: 'Add a wallet, a card or savings — every operation needs a place to come from',
  accountArchived: 'Archived',
  archiveAccount: 'Archive',
  unarchiveAccount: 'Restore from archive',
  accountCurrencyLocked: 'An account currency cannot be changed after creation',
  transfer: 'Transfer',
  transferFrom: 'From',
  transferTo: 'To',
  transferReceived: 'Received',
  transferRate: 'Rate',
  transfersNotCounted: 'Transfers are not counted as income or expenses',
  markAsTransfer: 'Mark as transfer',
  markTransferSameCurrency: 'Same-currency accounts only — the rate of a past transfer is unknown',
  noGroups: 'No groups',
  noGroupsHint: 'Create a group or join with a code',
  createGroup: 'Create',
  joinByCode: 'Enter code',
  searchGroups: 'Search groups',
  searchSections: 'Search lists',
  noListsFound: 'Nothing found',
  noLists: 'No lists',
  pressPlusToAdd: 'Press + to add',
  syncingShort: 'syncing…',
  participants: 'members',
  notifyMembers: 'Notify members',
  notifyMembersDesc: 'All members with the app open will receive a push notification.',
  notifyButton: 'Notify',
  notifyMessagePh: 'Message (optional)',
  notifyThrottleMsg: 'You can send a notification once per 10 seconds.',
  notifyForegroundHint: 'Notifications reach members with the app open.',
  leaveGroupTitle: 'Leave group',
  leaveGroupMsg: 'Leave «{name}»?',
  leave: 'Leave',
  refreshCodeNow: 'Refresh code now',
  shareCode: 'Join code',
  shareCodeDesc: 'Share the code — «{name}»',
  joinTitle: 'Join group',
  joinDesc: 'Enter secret code (ABCD-1234). Valid 24h.',
  joinAction: 'Join',
  newGroupTitle: 'New shared group',
  newGroupDesc: 'After creation you receive a code (valid 24h).',
  groupNamePh: 'Group name',
  newListTitle: 'New list',
  newListType: 'Type: {type}',
  createList: 'Create list',
  deleteListTitle: 'Delete list',
  deleteListMsg: 'Delete «{name}» and all items?',
  rename: 'Rename',
  renamePh: 'New name',
  emptyListTitle: 'Empty list',
  emptyListHint: 'Add the first item below',
  showCompleted: 'Show completed ({n})',
  hideCompleted: 'Hide completed',
  clearCompleted: 'Clear',
  ofPurchased: '{done} of {total} bought',
  priorities: { high: 'High', medium: 'Medium', low: 'Low' },
  addPlaceholder: 'Add',
  notePlaceholderShort: 'Note...',
  errGeneric: 'Error',
  errCreateGroup: 'Failed to create group.',
  errCreateList: 'Failed to create list.',
  errRename: 'Failed to rename.',
  errDelete: 'Failed to delete.',
  errInvalidCode: 'Invalid or expired code.',
  errNotifyFailed: 'Failed to send notification.',
  offlineBanner: 'Offline — changes will sync once back online.',
  amountWithCurrency: 'Amount ({symbol})',
  compactView: 'Compact view',
  filterTitle: 'Filter',
  sortTitle: 'Sort',
  filterActive: 'Active',
  filterAll: 'All',
  filterDone: 'Completed',
  sortPriorityShort: 'Prio.',
  qtyShort: 'Qty',
  textLabel: 'Text',
  inGroup: 'in group',
  edit_: 'Edit',
  close_: 'Close',
  newCodeAction: 'Refresh code now',
  joinCodePh: 'XXXX-0000',
  noteFullPh: 'Note (optional)',
  notifChangesInSection: 'Changes in «{name}»',
  notifChangesInGroup: 'New changes in the group',

  archiveEmpty: 'Archive is empty',
  completedTasksAppear: 'Completed tasks will appear here',
  deletePermanently: 'Delete permanently?',
  taskWillBeDeleted: 'Task will be deleted without possibility of recovery.',
  clearArchive: 'Clear archive?',
  clear: 'Clear',

  noNotes: 'No notes',
  untitled: 'Untitled',
  titlePlaceholder: 'Title',
  noteTextPlaceholder: 'Note text',
  justNow: 'just now',

  ideasTitle: 'Ideas',
  priorityImportant: 'Important',
  priorityNormal: 'Normal',
  prioritySomeday: 'Someday',
  statusIdea: 'Idea',
  statusImplemented: 'Implemented',
  filterSent: 'Sent',
  noIdeas: 'No ideas yet',
  pressToAddIdea: 'Press + to add an idea',
  newIdea: 'New Idea',
  editIdea: 'Edit Idea',
  nameLabel: 'Name',
  ideaPlaceholder: 'Idea or feature',
  detailsOptional: 'DETAILS (optional)',
  detailsPlaceholder: 'Description, motivation, examples',
  priorityLabel: 'Priority',
  addIdea: 'Add Idea',
  deleteIdea: 'Delete idea?',
  editAction: 'Edit',
  copyText: 'Copy text',
  sendToDev: 'Send to developer',
  copied: 'Copied',
  copiedMsg: 'Title and description copied to clipboard.',
  copyTask: 'Copy',
  copySubtask: 'Copy subtask',
  taskCopied: 'Task copied',
  subtaskCopied: 'Subtask copied',
  copyMdProject: 'Project',
  copyMdSprint: 'Sprint',
  copyMdStatus: 'Status',
  copyMdDeadline: 'Deadline',
  copyMdSubtasks: 'Subtasks',
  subtaskDuplicate: 'Duplicate',
  subtaskCopySuffix: ' (copy)',
  groupShowAll: 'All ({count})',
  groupShowAllA11y: 'Show all tasks in “{name}”: {count}',
  groupEmpty: 'No tasks in this group',
  sentToDev: 'Sent to developer',
  sendToDevLabel: 'Send to developer',
  ideaCount: 'Ideas',
  doneCount: 'Done',
  sentCount: 'Sent',

  bugsTitle: 'Bug List',
  severityCritical: 'Critical',
  severityMajor: 'Major',
  severityMinor: 'Minor',
  sortSeverity: 'Severity',
  deleteBug: 'Delete bug?',
  openBugs: 'Open',
  fixedBugs: 'Fixed',
  sentBugs: 'Sent',
  noFixed: 'No fixed bugs',
  noOpen: 'No open bugs',
  listEmpty: 'List is empty',
  fixed: 'Fixed',
  reopenBug: 'Reopen',
  markFixed: 'Mark as fixed',
  openCount: 'Open',
  fixedCount: 'Fixed',
  totalCount: 'Total',
  bugDescPlaceholder: 'Bug description',
  bugDetailsPlaceholder: 'Where it occurs, how to reproduce',

  projects: 'Projects',
  deleteProject: 'Delete project?',
  projectTasksRemain: "Project tasks will remain unlinked, but the project's meetings, notes, time entries and financial records will be permanently removed from this device.",
  noProjects: 'No projects',
  noTasksInProject: 'No tasks',
  editProject: 'Edit project',
  newProject: 'New project',
  unarchiveProject: 'Restore from archive',
  projectName: 'Project name',

  meetingsTitle: 'Meetings',
  meetingPickHint: 'Pick a meeting to see its details',
  noMeetings: 'No meetings',
  addMeetingBtn: 'Add meeting',
  meetingCount: 'meetings',
  totalTimeLabel: 'total time',
  day: 'Day',
  spanWeek: 'Week',
  spanMonth: 'Month',
  spanQuarter: 'Quarter',

  timeRecordsTitle: 'Time Records',
  periodToday: 'Today',
  periodWeek: 'Week',
  periodMonth: 'Month',
  periodAll: 'All Time',
  totalTime: 'Total Time',
  sessionsCount: 'Sessions',
  tasksCount: 'Tasks',
  byHours: 'By Hours',
  byDays: 'By Days',
  byWeeks: 'By Weeks',
  byMonths: 'By Months',
  noRecords: 'No records',
  reset: 'Reset',

  tracking: 'Tracking...',
  start: 'Start',
  stop: 'Stop',
  totalLabel: 'Total',
  avgLabel: 'Average',
  noRecordsYet: 'No records yet',
  taskNamePlaceholder2: 'Task name',
  duration: 'Duration',
  repeat: 'Repeat',
  morning: 'Morning',
  daytime: 'Day',
  evening: 'Evening',
  night: 'Night',

  health: 'Health',
  water: 'Water',
  calories: 'Calories',
  weight: 'Weight',
  steps: 'Steps',
  pulse: 'Pulse',
  sleep: 'Sleep',
  mood: 'Mood',
  moodBad: 'Bad',
  moodSoSo: 'So-so',
  moodOk: 'Okay',
  moodGood: 'Good',
  moodGreat: 'Great',
  connected: 'Connected',
  connectTap: 'Tap to connect',
  todayLabel: 'Today',
  target: 'Goal reached',
  days7: '7 days',
  recordedToday: 'Recorded today',
  lastRecord: 'Last record',
  recordWeight: 'Record weight',
  goodSleep: 'Good norm',
  littleLess: 'A bit low, norm is 7–9 hrs',
  notEnough: 'Not enough for recovery',
  recordSleep: 'Record sleep',
  recordPulse: 'Record pulse',
  noEntriesYet: 'No entries yet',
  bradycardia: 'Bradycardia',
  normal: 'Normal',
  tachycardia: 'Tachycardia',
  addWater: 'Add water',
  hrs: 'hrs',
  mins: 'min',
  healthProfile: 'Health profile',
  profileSub: 'Sex, age, height & goal for personal targets',
  profileHint: 'Set up your profile for personalized goals',
  sexLabel: 'Sex',
  male: 'Male',
  female: 'Female',
  ageLabel: 'Age',
  heightLabel: 'Height (cm)',
  activityLabel: 'Activity level',
  actSedentary: 'Sedentary',
  actLight: 'Light',
  actModerate: 'Moderate',
  actActive: 'Active',
  actVeryActive: 'Very active',
  goalLabel: 'Goal',
  goalLose: 'Lose',
  goalMaintain: 'Maintain',
  goalGain: 'Gain',
  saveProfile: 'Save profile',
  yearsShort: 'y',
  consumed: 'Consumed',
  burned: 'Burned',
  deficit: 'deficit',
  surplus: 'surplus',
  dailyLimit: 'Daily limit',
  overLimit: 'Over limit',
  withinLimit: 'Within limit',
  protein: 'Protein',
  fats: 'Fats',
  carbs: 'Carbs',
  proteinShort: 'p',
  macrosOptional: 'Macros (g, optional)',
  bmi: 'BMI',
  bmiUnderweight: 'Underweight',
  bmiNormal: 'Normal',
  bmiOverweight: 'Overweight',
  bmiObese: 'Obese',
  reminders: 'Reminders',
  waterReminder: 'Water reminder',
  sleepReminder: 'Sleep reminder',
  remindersSub: 'Daily habit reminders',
  summary: 'Summary',
  sections: 'Sections',
  workoutsLabel: 'Workouts',
  workoutsSub: 'View and add',
  nutrition: 'Nutrition',
  activity: 'Activity',
  sleepRecovery: 'Sleep & recovery',
  bodyMetrics: 'Body metrics',
  prevention: 'Prevention',
  dueToday: 'today',
  restingPulse: 'Resting pulse',
  insights: 'Insights',
  thisWeek: 'this week',
  back: 'Back',
  bodyMeasurements: 'Body measurements',
  bodyMeasurementsSub: 'Weight & circumferences',
  addBodyEntry: 'Body entry',
  bodyEntryTitle: 'New entry',
  mWaist: 'Waist',
  mHips: 'Hips',
  mChest: 'Chest',
  mThigh: 'Thigh',
  mBiceps: 'Biceps',
  mNeck: 'Neck',
  mCalf: 'Calf',
  mBodyfat: 'Body fat %',
  whtr: 'Waist/height',
  whr: 'Waist/hips',
  leanMass: 'Lean mass',
  bodyfatEst: 'Body fat % (est.)',
  whtrHealthy: 'Healthy',
  whtrIncreased: 'Increased',
  whtrHigh: 'High',
  weightReminder: 'Weight reminder',
  weightReminderBody: 'Time to weigh in',
  measurementsReminder: 'Measurements reminder',
  measurementsReminderBody: 'Time to take body measurements',
  noMeasurements: 'No measurements yet',
  perMonth: '/mo',
  pDay: 'Day',
  pWeek: 'Week',
  pMonth: 'Month',
  pQuarter: '3 mo',
  pYear: 'Year',
  healthSummary: 'Summary',
  total: 'Total',
  average: 'Average',
  dynamics: 'Dynamics',
  noDataPeriod: 'No data for period',
  chartBar: 'Bars',
  chartLine: 'Line',
  chartDots: 'Dots',
  workMode: 'Mode',
  modeOnline: 'Online',
  modeOffline: 'Offline',
  offlineDesc: 'Data stays on device only. Online features (sync, team, AI, integrations) are off.',
  onlineDesc: 'Data syncs with your workspace and is available on all your devices',
  unavailableOffline: 'Unavailable in offline mode',
  enableOnline: 'Go online',
  offlineBadge: 'Offline',
  onlineBadge: 'Online',
  sendUnavailableOffline: 'Sending is unavailable offline',
  quickAddTask: '+ Task',
  quickAddExpense: '+ Expense',
  quickAddWater: '+ Water',
  quickTimer: 'Timer',
  todayTasks: "Today's tasks",
  todayMeetings: "Today's meetings",
  todayHabits: 'Habits',
  meds: 'Meds & supplements',
  medsSub: 'Intake reminders',
  checkups: 'Checkups',
  checkupsSub: 'Tests & visits',
  vaccines: 'Vaccines',
  vaccinesSub: 'Vaccination calendar',
  habits: 'Habits',
  habitsSub: 'Daily checklists',
  addMed: 'Add medication',
  medName: 'Name',
  medDose: 'Dose',
  medTimes: 'Intake times',
  taken: 'Taken',
  takeNow: 'Take',
  medActive: 'Active',
  finished: 'Finished',
  adherence: 'Adherence',
  addCheckup: 'Add checkup',
  addVaccine: 'Add vaccine',
  title: 'Title',
  result: 'Result',
  nextDate: 'Next date',
  kindAnalysis: 'Analysis',
  kindVisit: 'Visit',
  kindProcedure: 'Procedure',
  doseNo: 'DOSE No',
  upcoming: 'Upcoming',
  past: 'Past',
  addHabit: 'Add habit',
  streak: 'Streak',
  daysStreak: 'd',
  exportReport: 'Export report for doctor',
  reportSub: 'Share your health summary',

  autoBackup: 'Auto-backup',
  lastBackup: 'Last backup',
  backupNow: 'Backup now',
  openLastBackup: 'Open last backup',
  exportData: 'Export data',
  importData: 'Import data',
  clearAllData: 'Clear all data',
  clearAllDataSub: 'Delete all records without possibility of recovery',
  saving: 'Saving...',
  opening: 'Opening...',
  preparing: 'Preparing...',
  loading: 'Loading...',

  syncTitle: 'Synchronization',
  waitingConnection: 'Waiting for connection',
  fetchingData: 'Fetching data…',
  mergingData: 'Merging data…',
  postingData: 'Posting back…',
  synced: 'Synced',
  error: 'Error',
  startSync: 'Start synchronization',
  myDevice: 'My device',
  otherDevice: 'Other device',
  keepMine: 'Keep mine',
  acceptOther: 'Accept other',

  notifDisabled: 'Notifications disabled',
  notifDisabledSub: 'Tap to grant permission',
  pushNotifications: 'Push notifications',
  totalNotif: 'Total',
  activeNotif: 'Active',
  pastNotif: 'Past',
  subtaskNotif: 'Subtask',
  taskNotif: 'Task',
  noNotifications: 'No notifications',
  noNotifSub: 'Open a task or subtask\nto set a reminder',
  deleteReminder: 'Delete reminder?',
  deleteAllReminders: 'Delete all reminders?',
  deleteAll: 'Delete all',
  notifGroupDaily: 'Daily',
  notifDisableConfirm: 'All scheduled reminders will be cancelled',
  notifReenableHint: 'Reminders must be configured again in each section',
  notifRecurring: 'Recurring',

  noPiggyBanks: 'No piggy banks',
  donePiggy: '✓ Done',
  deposit: 'Deposit',
  editPiggyBank: 'Edit piggy bank',
  newPiggyBank: 'New piggy bank',
  goalUAH: 'Goal (₴)',
  piggyPlaceholder: 'e.g. Vacation, New laptop',
  depositSign: 'Deposit',
  withdrawSign: 'Withdraw',
  depositBtn: 'Deposit',
  withdrawBtn: 'Withdraw',
  bankCreateTx: 'Create transaction',
  bankCreateTxHint: 'Deposit → expense • withdrawal → income',

  balanceTrend: 'Balance Trend',
  currentBalance: 'Current balance',
  noData: 'No data',
  statsPeriod3Months: '3 mo',
  statsPeriodAll: 'All',
  statsRangeStart: 'Start',
  statsRangeEnd: 'End',
  statsNow: 'Now',
  statsByDaysWeek: 'By day (week)',
  statsByMonths3: 'By month (3 mo)',
  statsByMonthsYear: 'By month (year)',
  statsCurrentMonth: 'This month',
  statsIncomeVsExpense: 'Income / Expenses',
  statsSaved: 'Saved',
  statsQuick: 'Quick stats',
  statsTxCount: 'Transactions',
  statsAvgPerDay: 'Avg/day',
  statsLargestExpense: 'Largest expense',
  statsByWeekday: 'Expenses by weekday',
  statsByCategory: 'By category',
  statsNoExpenses: 'No expenses',
  statsNoIncome: 'No income',
  statsOthers: 'more',
  statsPickRangeEnd: 'Select end date',
  statsThousandsSuffix: 'k',
  piggyOfTotalGoal: 'of total goal',
  piggySaved: 'Saved',
  piggyGoal: 'Goal',
  piggyEmptyHint: 'Tap + to create a goal',
  piggyRemaining: 'Remaining',

  grantAccess: 'Grant Access',

  tabContainers: 'Storage',
  containers: 'Containers',
  newContainer: 'New Container',
  containerName: 'Name',
  containerNamePlaceholder: 'e.g. Box in the attic',
  containerLocation: 'Location',
  containerLocationPlaceholder: 'e.g. Hallway, top shelf',
  noContainers: 'No containers yet',
  searchItems: 'Search items',
  addItem: 'Add Item',
  itemName: 'Item name',
  itemNamePlaceholder: 'e.g. Winter gloves',
  noItems: 'Container is empty',
  foundIn: 'Found in',
  editContainer: 'Edit Container',
  deleteContainer: 'Delete Container',
  containerItems: 'Items',
  itemTags: 'Tags (comma separated)',
  itemNote: 'Note (optional)',
  containerPickHint: 'Pick a box to see what is inside',
  // Containers v2 (ctr*)
  ctrViewGrid: 'Grid',
  ctrViewPlaces: 'By place',
  ctrAllBoxes: 'All boxes',
  ctrNoPlace: 'No place',
  ctrPlaces: 'Places',
  ctrPlaceNew: 'New place',
  ctrPlaceEdit: 'Edit place',
  ctrPlaceName: 'Place name',
  ctrPlaceNamePlaceholder: 'e.g. Bedroom',
  ctrPlaceKind: 'Type',
  ctrPlaceKindRoom: 'Room',
  ctrPlaceKindFurniture: 'Furniture',
  ctrPlaceKindShelf: 'Shelf',
  ctrPlaceKindOther: 'Other',
  ctrPlaceParent: 'Inside',
  ctrPlaceTopLevel: 'Top level',
  ctrPlaceDelete: 'Delete place?',
  ctrPlaceDeleteMsg: 'Nested places and boxes move one level up. Boxes themselves are not deleted.',
  ctrPlaceTooDeep: 'At most 4 levels, and not inside itself',
  ctrPlaceCreateHere: 'New place here',
  ctrPlacesEmpty: 'No places yet. Room → wardrobe → shelf — and boxes in their places.',
  ctrLegacyLocation: 'Currently saved as text: “{loc}”',
  ctrItemQty: 'Quantity',
  ctrItemStatus: 'Status',
  ctrStatusInBox: 'In the box',
  ctrStatusLent: 'Lent',
  ctrStatusDiscarded: 'Discarded',
  ctrLentTo: 'Lent to',
  ctrLentToPlaceholder: 'e.g. Peter',
  ctrLentAt: 'With {name}',
  ctrLentCount: '{n} lent',
  ctrLend: 'Lend',
  ctrReturned: 'Returned',
  ctrDiscard: 'Discard',
  ctrRestore: 'Back in the box',
  ctrShowDiscarded: 'Show discarded ({n})',
  ctrHideDiscarded: 'Hide discarded',
  ctrEditItem: 'Edit item',
  ctrNewItem: 'New item',
  ctrLentNeedsName: 'Say who has it',
  ctrQtyLess: 'Less',
  ctrQtyMore: 'More',
  ctrUnits: '{n} pcs',
  ctrItemsOne: 'item',
  ctrItemsFew: 'items',
  ctrItemsMany: 'items',
  ctrEmptyBox: 'Empty',
  ctrAddItemHint: 'Type a name above and tap ↑',
  ctrNewItemPlaceholder: 'New item',
  ctrTagsPlaceholder: 'Tags, comma-separated: winter, clothes',
  ctrNotePlaceholder: 'Note: where exactly, condition, size',
  ctrDeleteItem: 'Delete item?',
  ctrDeleteItemMsg: 'If it is simply gone, mark it “Discarded” instead.',
  ctrColor: 'Color',
  ctrEmptyHint: 'Add a box, a wardrobe or any storage spot',
  ctrFound: 'Found: {n}',
  ctrNothingFound: 'Nothing found',
  ctrNoBoxesHere: 'No boxes here',
  ctrReadFailed: 'Could not read containers. Nothing was changed.',
  ctrRetry: 'Try again',
  ctrPhotos: 'Photos',
  ctrPhotoAdd: 'Add photo',
  ctrPhotoCamera: 'Take photo',
  ctrPhotoLibrary: 'From library',
  ctrPhotoRemove: 'Remove photo',
  ctrPhotoCover: 'Make cover',
  ctrPhotoCoverBadge: 'Cover',
  ctrPhotoLimit: 'Up to 3 photos',
  ctrPhotoPending: 'Photo is still uploading',
  ctrPhotoFailed: 'Could not add the photo',
  ctrPhotoPermission: 'No access to the camera or library. Allow it in Settings.',
  ctrPhotoUnavailable: 'This build cannot take photos yet — update the app.',
  ctrPhotoQueued: 'Photo saved on this device; it uploads as soon as you are online',
  ctrScan: 'Scan QR',
  ctrScanHint: 'Point the camera at a box label',
  ctrScanTorch: 'Torch',
  ctrScanManual: 'Enter code',
  ctrScanManualPlaceholder: 'Label code, 10 characters',
  ctrScanManualGo: 'Open',
  ctrScanInvalidCode: 'The code has 10 characters — digits and Latin letters',
  ctrScanOtherWorkspace: 'This label belongs to another workspace',
  ctrScanNotFoundOffline: 'Box not found on this device. Connect to the network to check.',
  ctrScanNotFound: 'No box with this code in this workspace.',
  ctrScanChecking: 'Checking with the server…',
  ctrScanForeign: 'This is not a Flowi label',
  ctrScanSearchAs: 'Search for it',
  ctrScanPermission: 'Allow camera access to scan.',
  ctrScanGrant: 'Allow',
  ctrScanNoCamera: 'Camera is not available in this build — enter the code by hand.',
  ctrPrint: 'Print labels',
  ctrPrintPreset: 'Format',
  ctrPrintSmall: 'Small · 38×21 mm',
  ctrPrintSmallHint: '65 per sheet; QR and code',
  ctrPrintMedium: 'Medium · 63×34 mm',
  ctrPrintMediumHint: '24 per sheet; QR, name, place',
  ctrPrintLarge: 'Large · 99×67 mm',
  ctrPrintLargeHint: '8 per sheet; plus item count',
  ctrPrintSelect: 'Boxes · {n} selected',
  ctrPrintSelectAll: 'Select all',
  ctrPrintSelectNone: 'Clear',
  ctrPrintGo: 'Create PDF',
  ctrPrintNoCode: 'no code',
  ctrPrintNoWorkspace: 'Unknown workspace — sign in again to print labels.',
  ctrPrintFailed: 'Could not create the PDF',
  ctrPrintUnavailable: 'Printing is not available in this build — update the app.',
  ctrQr: 'QR label',
  ctrQrCreate: 'Create QR code',
  ctrQrNone: 'This box has no label yet. The code is created once and never changes.',
  ctrQrHint: 'A scan shows the contents only to members of this workspace',
  ctrQrPrintOne: 'Print label',
  ctrQuickSearchPlaceholder: 'Search items',
  ctrQuickSearchOpen: 'Open in Containers',

  undo: 'Undo',
  taskMarkedDone: 'Task completed',
  taskDeleted: 'Task deleted',
  noteDeleted: 'Note deleted',
  transactionDeleted: 'Transaction deleted',
  amount: 'Amount',
  transactionEdited: 'Transaction edited',
  editTransaction: 'Edit transaction',

  sectionAccount: 'Account',
  authLogin: 'Sign In',
  authRegister: 'Register',
  authLogout: 'Sign Out',
  logoutConfirm: 'Sign out? Synced data will be removed from this device (it stays on the server).',
  authEmail: 'Email',
  authPassword: 'Password',
  authPasswordRepeat: 'Repeat password',
  authName: 'Name (optional)',
  authInvalidEmail: 'Invalid email format',
  authInvalidCreds: 'Invalid email or password',
  authEmailTaken: 'This email is already taken',
  authWeakPassword: 'Password too weak (min 8 characters)',
  authPasswordsMismatch: 'Passwords do not match',
  authNoAccount: 'No account? Register',
  authHaveAccount: 'Already have an account? Sign in',
  authOfflineError: 'Enable online mode to sign in',
  authNetworkError: 'Check your network connection',
  authServerError: 'Server error. Please try again later',
  authTooManyAttemptsIn: 'Too many attempts. Try again in {n} min',
  authShowPassword: 'Show password',
  authHidePassword: 'Hide password',
  budgetOtherCurrenciesHint: 'Transactions in other currencies ({n}) not included',
  // пункт 1: вкладка «Бюджет» — кілька місяців, збій запису/читання, валюта фільтра
  budgetShowMonth: 'Show month',
  budgetMultiMonthHint: 'Limits are set per month. To change them, open the current month.',
  budgetSaveFailed: 'Limit not saved — the change was undone. Please try again.',
  budgetReadOnlyTitle: 'Limits are read-only right now',
  budgetReadOnlyBody: 'Saved limits could not be read, so editing is off to avoid overwriting them. Tap “Try again” above.',
  budgetPrimaryCurrencyNote: 'Budget is always in the primary currency ({primary}) — limits are not converted',
  welcomeSubtitle: 'Tasks, finance, health — private and offline-first',
  onlineNeedsAccount: 'Online features require an account',
  onlineNeedsAccountMsg: 'Sign in or register to enable online mode.',
  sessionExpired: 'Session expired. Please sign in again.',
  sessionExpiredMsg: 'Sign in again to continue syncing. Your local data is preserved.',

  workspaceScreenTitle: 'Workspace address',
  workspaceSubtitle: 'Enter the address of the Flowi server this app will work with',
  workspaceAddressLabel: 'Server address',
  workspaceAddressPlaceholder: 'api.flowi.com.ua',
  workspaceCheckButton: 'Check',
  workspaceContinueButton: 'Continue',
  workspaceChecking: 'Checking…',
  workspaceFirstAccountHint: 'You are creating the first account — it will become the workspace admin.',
  workspaceErrorInvalidUrl: 'Invalid address',
  workspaceErrorInsecureUrl: 'http:// is only allowed for local networks',
  workspaceErrorNetwork: 'Could not connect to the workspace',
  workspaceErrorNetworkScheme: 'Could not connect to the workspace. Add the scheme explicitly — https://, or http:// for a local server',
  workspaceErrorServerUnavailable: 'The workspace server is temporarily unavailable. Please try again',
  workspaceErrorNotWorkspace: 'This is not a Flowi workspace, or the server is outdated — please update it',
  workspaceErrorUpdateApp: 'Update the app to the latest version',
  workspaceErrorUpdateServer: 'Update the workspace server',
  workspaceErrorUpdateAppTo: 'Update the app to version {v}',
  updateRequiredTitle: 'Update the app',
  updateRequiredTitleNewApp: 'Install the new Flowi',
  updateRequiredBody: 'This version ({current}) is no longer supported by your workspace. Version {v} or newer is required — update Flowi to continue. Your data on the server is safe.',
  updateRequiredBodyNewApp: 'Flowi has moved to a new app. Install it from the store and sign in with the same account — all your data on the server is safe.',
  updateRequiredOpenAppStore: 'Open App Store',
  updateRequiredOpenPlay: 'Open Google Play',
  updateRequiredNoStore: 'Search for “Flowi” in your app store.',
  updateRequiredRetry: 'Check again',
  updateRequiredChecking: 'Checking…',
  updateRequiredStillOutdated: 'This version is still outdated. Update the app and try again.',
  updateRequiredChangeWorkspace: 'Change workspace address',
  settingsShareStats: 'Share anonymous statistics',
  settingsShareStatsHint: 'Only facts like “invite accepted” — no task text, names or emails. Helps us improve Flowi.',
  workspaceErrorChanged: 'This address now points to a different workspace. Check the address again and continue — this will sign you out of the current account.',
  workspaceChangeLink: 'Change workspace',
  workspaceSwitchConfirmTitle: 'Change workspace?',
  workspaceSwitchConfirmMsg: 'This signs you out of the current account. Local data for this workspace will be removed from the device (it stays on the server).',
  workspaceSwitchOutboxWarning: 'There are unsaved changes — trying to sync before signing out…',
  workspaceSwitchButton: 'Change workspace',
  workspaceSwitchSyncFailedTitle: 'Sync failed',
  workspaceSwitchSyncFailedMsg: 'Some unsaved changes did not reach the server. Continue changing workspace anyway? Those changes will be lost.',
  workspaceSwitchProceedAnyway: 'Continue (lose changes)',
  workspaceIncompatibleTitle: 'Workspace unavailable',
  workspaceCurrentLabel: 'Current workspace',
  authRegistrationPending: 'Your registration request is still pending',
  authRegistrationRejected: 'Your registration request was rejected',

  registrationPendingTitle: 'Request sent',
  registrationPendingMsg: 'The workspace admin will review your request. You will see the decision here and via a notification.',
  registrationPendingChecking: 'Checking status…',
  registrationPendingRejectedTitle: 'Request rejected',
  registrationPendingRejectedMsg: 'The workspace admin rejected your request.',
  registrationPendingBack: 'Back to sign in',
  registrationPendingCancel: 'Cancel request',
  registrationPendingCancelConfirm: 'Cancel the registration request?',

  adminWorkspaceTitle: 'Workspace administration',
  settingsAdminWorkspace: 'Workspace administration',
  adminRequestsSection: 'Registration requests',
  adminUsersSection: 'Users',
  adminSettingsSection: 'Workspace settings',
  adminNoRequests: 'No requests',
  adminApprove: 'Approve',
  adminReject: 'Reject',
  adminRejectReasonPrompt: 'Rejection reason (optional)',
  adminRegistrationModeLabel: 'Registration mode',
  adminRegistrationModeOpen: 'Open',
  adminRegistrationModeApproval: 'By approval',
  adminMakeAdmin: 'Make admin',
  adminRevokeAdmin: 'Revoke admin',
  adminDeactivateUser: 'Deactivate',
  adminActivateUser: 'Activate',
  adminConfirmRevokeAdminMsg: 'Revoke admin rights from “{name}”? Only another admin can undo this.',
  adminConfirmDeactivateMsg: 'Deactivate “{name}”? The user will lose access to the workspace until you activate them again.',
  adminYouLabel: '(you)',
  adminInvitedByLabel: 'Invited by',
  adminLastAdminError: 'This is the last active workspace admin',
  adminCannotDeactivateSelfError: 'You cannot deactivate yourself',
  adminAlreadyDecidedError: 'This request was already decided',
  adminEmailTakenError: 'Someone with that email already registered a different way',
  adminAdminBadge: ' · admin',
  adminOffBadge: ' · off',
  adminLoadError: 'Failed to load administration data',
  adminRetry: 'Retry',
  adminActionFailedTitle: 'Action failed',

  mergeDataTitle: 'Account data found',
  mergeDataMsg: 'This account already has data. Merge it with your local data, or use the account data (local data will be erased)?',
  mergeDataMerge: 'Merge',
  mergeDataUseAccount: 'Use account data',

  later: 'Later',
  cloudSync: 'Cloud Sync',
  syncNow: 'Sync now',
  lastSyncAt: 'Synced',
  syncPending: 'pending',
  syncError: 'Sync error',
  syncConflictsCount: 'conflicts',
  syncGuestHint: 'Sign in or register to sync',
  syncOfflineHint: 'Enable online mode to sync',
  syncLocalOnlyTitle: 'Only on this device',
  syncLocalOnlyHint: 'These records have never reached the server, so other devices do not have them. A normal sync will not send them: it works from the queue, and they never entered it.',
  syncLocalOnlyAction: 'Upload everything to server',
  localDesktopSync: 'Local desktop sync',
  offlineReadOnly: 'Offline: read only',
  a11yOptions: 'Options',
  a11yViewMode: 'View mode',
  a11yPrevMonth: 'Previous month',
  a11yNextMonth: 'Next month',
  a11yClearDate: 'Clear date',
  a11ySubtaskActions: 'Subtask actions',
  a11ySaveSubtask: 'Save subtask',

  authForgotPassword: 'Forgot password?',
  authForgotPasswordTitle: 'Password recovery',
  authSendCode: 'Send code',
  authCodeSentHint: 'Enter the 6-digit code from the email and your new password',
  authEnterCode: 'Verification code',
  authNewPassword: 'New password',
  authChangePasswordBtn: 'Change password',
  authCodeInvalid: 'Invalid verification code',
  authCodeExpired: 'Code expired. Request a new one',
  authTooManyAttempts: 'Too many attempts. Please try again later',

  accountManage: 'Manage account',
  accountDisplayName: 'Display name',
  accountSaveName: 'Save name',
  accountNameSaved: 'Name saved',
  accountOldPassword: 'Current password',
  accountChangePassword: 'Change password',
  accountPasswordChanged: 'Password changed successfully',
  accountDangerZone: 'Danger zone',
  accountDeleteAccount: 'Delete account',
  accountDeleteConfirmTitle: 'Delete account?',
  accountDeleteConfirmMsg: 'This action is irreversible. Synced server data will be deleted.',
  accountDeletedMsg: 'Account deleted. Local data remains on this device.',
  accountDeleteConfirmPwd: 'Enter your password to confirm',
  accountDeleteOwnsProjectsError: 'You own projects with other members — transfer ownership first.',
  accountDeleteLastAdminError: 'You are the only active workspace admin — make someone else an admin first.',

  shareInviteBtn: 'Share invitation',
  shareInviteText: '{name} invites you to a shared group\nCode: {code}\n{link}',

  activeTimers: 'Active timers',
  newTimer: 'New timer',
  noActiveTimers: 'No active timers',
  noActiveTimersHint: 'Start a timer from a task or create a free one',
  fullscreenTimers: 'Fullscreen',
  focusMode: 'Focus',
  exitFullscreen: 'Exit',
  startTimerAction: 'Start timer',
  stopTimerAction: 'Stop timer',
  budgetUncounted: 'not counted — no exchange rate',
  projectDeadline: 'Project deadline',
  dateInputFormatHint: 'YYYY-MM-DD',
  invalidDateInput: 'Invalid date. Format: YYYY-MM-DD, e.g. 2026-09-19.',
  projectDescription: 'Description',
  projectTasks: 'Tasks',
  projectTracked: 'Tracked',
  projectOverdueTasks: 'overdue',
  projectNearest: 'Next task due',
  projectAddTask: 'Add a task',
  projectNoTasks: 'No tasks yet',
  projectNoTasksHint: 'Add the first one — it lands in this project',
  projectGroupByLabel: 'Group by:',
  projectGroupByNone: 'No grouping',
  projectPickHint: 'Pick a project to see its tasks',
  projectDone: 'done',
  projectTimelineSpread: 'deadline spread',
  projectTimelineEmpty: 'no deadlines',
  sprints: 'Sprints',
  sprintNew: 'New sprint',
  sprintNamePlaceholder: 'Sprint name',
  sprintRename: 'Rename sprint',
  sprintClose: 'Close sprint',
  sprintReopen: 'Reopen',
  sprintClosedLabel: 'closed',
  sprintBacklog: 'Backlog',
  sprintNoSprints: 'No sprints yet',
  sprintNoSprintsHint: 'A sprint is a named batch of the project tasks. Its dates are optional and only feed the analytics: Today still follows the task deadline alone',
  sprintEmpty: 'Empty',
  sprintMoveTitle: 'Where do the unfinished ones go?',
  sprintMoveHint: 'Finished tasks stay in the closed sprint as they are',
  sprintMoveToBacklog: 'To the project backlog',
  sprintPick: 'Sprint',
  sprintNoProject: 'Pick a project first — a task without one cannot join a sprint',
  sprintField: 'Sprint',
  sprintClosedSuffix: '(closed)',
  sprintForeignProject: 'Other project',
  sprintAddTaskIn: 'New task in “{name}”',
  sprintAddTaskA11y: 'Add task',
  // ── Project & sprint analytics (projects-analytics §8.1) ──
  projectInProgress: 'in progress',
  projectAssigned: 'assigned',
  projectUnassigned: 'unassigned',
  projectBacklog: 'no sprint',
  // пункт 6: сортування й фільтр списку проєктів
  projectSortLabel: 'Sort',
  projectSortSmart: 'Smart',
  projectSortStatus: 'Status',
  projectSortProgress: 'Progress',
  projectSortUpdated: 'Updated',
  projectSortName: 'A–Z',
  projectListFilterLabel: 'Filter by status',
  projectListStatusOverdue: 'Overdue',
  projectListStatusActive: 'In progress',
  projectListStatusEmpty: 'Empty',
  projectListStatusDone: 'Completed',
  projectListFilterNoMatch: 'No projects match the filter',
  projectListFilterReset: 'Reset filter',
  projectFunnelA11y: '{n} of {total} tasks: {label}',
  projectFlagA11y: '{n} of {open} open tasks: {label}',
  sprintCurrent: 'Current sprint',
  sprintDaysLeft: 'days left: {n}',
  sprintLastDay: 'last day',
  sprintOverdue: 'sprint end date passed',
  sprintOverdueDays: 'ended, days ago: {n}',
  sprintUndated: 'no dates',
  sprintProgressA11y: 'Sprint “{name}” progress: {done} of {total}',
  sprintStartDate: 'From (YYYY-MM-DD)',
  sprintEndDate: 'To, inclusive (YYYY-MM-DD)',
  sprintDatesHint: 'Dates are optional: both or none. They power velocity and the burndown',
  sprintDatesPartial: 'Enter both dates or clear both',
  sprintDatesInvalid: 'Dates must be YYYY-MM-DD',
  sprintDatesOrder: 'The end cannot be before the start',
  sprintDatesOverlap: 'Overlaps with sprints: {names}',
  sprintNotDated: 'No dates set — velocity and burndown are unavailable for this sprint',
  velocityTitle: 'Velocity',
  velocityNotEnough: 'Not enough data for a forecast',
  velocityAverage: 'average: {n} (≈{w} per week)',
  velocityDays: 'days: {n}',
  velocityTasks: 'tasks: {n}',
  velocityForecast: 'Forecast: ≈{weeks} wk · open tasks: {open} · sprints in sample: {n}',
  velocitySample: 'sprints in sample: {n}',
  velocityUndated: 'Closed sprints without dates: {n} — left out of velocity',
  velocityEmpty: 'No closed sprints with dates yet',
  burndownTitle: 'Sprint burndown',
  burndownIdeal: 'ideal',
  burndownActual: 'actual',
  burndownScope: 'scope (current): {n}',
  burndownNoDoneDate: 'no completion date: {n}',
  burndownCarriedIn: 'done before start: {n}',
  burndownInsufficient: 'Not enough history for a burndown: {n} of {total} tasks have no completion date',
  burndownShow: 'Show sprint burndown',
  burndownHide: 'Hide sprint burndown',
  portfolioKpi: 'Portfolio',
  portfolioProjects: 'projects',
  portfolioTasks: 'tasks',
  portfolioCollapse: 'Collapse portfolio',
  portfolioExpand: 'Expand portfolio',
  doneByWeekTitle: 'Done per week',
  portfolioWeeksTotal: 'total over {n} wk: {count}',
  portfolioAvgWeekly: 'average per calendar week: {n}',
  portfolioEarlier: 'earlier: {n}',
  openFullTaskForm: 'Open full form',
  projectMeetingsPast: 'Past ({count})',
  projectMeetingsEmpty: 'No meetings in this project',
  projectMeetingsNoUpcoming: 'No upcoming meetings',
  projectAnalytics: 'Analytics',
  projectAnalyticsHint: 'Charts follow the selected project; “Time spent” stays over the whole list — a single bar compares to nothing',
  chartColumns: 'Where tasks sit',
  chartDoneWeeks: 'Done by week',
  chartDeadlinesAhead: 'Deadlines ahead',
  chartTimeSpent: 'Time spent',
  chartWeeksSpan: 'weeks',
  chartTimerSessions: 'timer sessions',
  chartNoTasksInScope: 'These projects have no tasks',
  chartNoSessions: 'No finished timer sessions',
  chartDoneEarlier: 'Closed before this window',
  chartDoneUndated: 'Done without a completion date in the log — left out of the chart',
  chartOverdueDebt: 'Overdue — that is debt, not a plan',
  chartBeyondHorizon: 'Due beyond the horizon',
  chartNoDeadline: 'Unfinished with no deadline',
  ganttLegendReal: 'Real start date',
  ganttLegendEstimated: 'Start taken from the creation date — duration overstated',
  ganttLegendColor: 'Bar colour is the project colour',
  ganttToday: 'Today',
  ganttNothingToDraw: 'No tasks that can go on the scale',
  ganttNoStartDate: 'No bars at all — tasks with neither a start nor a creation date',
  ganttHidden: 'Did not fit on the scale',
  ganttStartFromCreated: 'start from the creation date',
  ganttStartExact: 'exact start',
  ganttEndDeadline: 'until the deadline',
  ganttEndDone: 'actually finished',
  ganttEndOpen: 'still running',
  ganttDaysShort: 'd',
  dialPicker: 'Dial',
  dialDigits: 'Digits',
  dialRings: 'Rings',
  dialChrono: 'Chronograph',
  dialFlip: 'Split-flap',
  dialDots: 'Second grid',
  dialArc: 'Arc',
  dialHourglass: 'Hourglass',
  dialOrbit: 'Orbit',
  dialSegment: 'Seven-segment',
  dialTape: 'Tape',
  dialMakeDefault: 'Make default',
  dialIsDefault: 'Default',
  dialMakeDefaultHint: 'Long press to make it the default',
  timersCountOne: '{n} timer',
  timersCountFew: '{n} timers',
  timersCountMany: '{n} timers',
  activeTimersExpandA11y: 'Show all active timers',
  timerKindTask: 'Task',
  timerKindMeeting: 'Meeting',
  timerKindAdhoc: 'Free timer',
  // пункт 5: мітка таймера — проєкт замість частини доби
  timerProjectPersonal: 'Personal',
  attachTask: 'Attach a task',
  detachTask: 'Detach',
  pickTaskTitle: 'Which task are you timing?',
  freeTimerHint: 'Without a task the time only lands in the tracker history',
  timerLabel: 'Timer',
  parallelTimers: 'In parallel',
  meetingNotTracked: 'No time tracked',
  meetingTrackedBefore: 'Total before: {time}',
  meetingTimerStart: 'Start',
  meetingTimerStop: 'Stop',
  meetingTimerStartA11y: 'Start meeting timer',
  meetingTimerStopA11y: 'Stop meeting timer',
  meetingRecordings: 'Recordings ({n})',
  meetingRecordingItem: 'Recording {n}',
  meetingRecord: 'Record',
  meetingDaysAgo: '{n} d ago',
  meetingOpenLink: 'Open link',
  collapseList: 'Collapse',
  discardTaskEditTitle: 'Discard edits?',
  discardTaskEditMsg: 'Unsaved task changes will be lost.',
  discardChanges: 'Discard',
  navSubscriptions: 'Subscriptions',
  subNew: 'New subscription',
  subEditTitle: 'Edit subscription',
  subName: 'Name',
  subNamePlaceholder: 'e.g. Netflix',
  subAmountPerCycle: 'Amount per period',
  subPeriod: 'Period',
  subEvery: 'Every',
  subNextPayment: 'Next payment',
  subEndDate: 'End date',
  subIndefinite: 'No end date',
  subSetEndDate: 'Set date',
  subReminder: 'Remind',
  subReminderDayOf: 'On payment day',
  subReminder1: '1 day before',
  subReminder3: '3 days before',
  subReminder7: '7 days before',
  subColor: 'Color',
  subNoCategory: 'No category',
  subNoAccount: 'No account',
  subAccountHint: 'Default account for “Paid”. “Renewed” does not change the balance',
  subUrl: 'Link',
  subRenew: 'Renewed',
  subRenewConfirm: 'Confirm',
  subRenewHint: 'The next payment moves to {date}. No finance transaction is created.',
  subRenewAmount: 'Amount for this period',
  subRenewStale: 'This subscription was already renewed on another device. Check the next payment date.',
  subOverdue: 'Overdue',
  subArchiveAction: 'Archive',
  subArchivedChip: 'Archived',
  subEnded: 'Ended {date}',
  subArchiveCount: 'Archive ({count})',
  subDeleteTitle: 'Delete subscription?',
  subDeleteMsg: '“{name}” and its renewal history will be deleted on all devices.',
  subHistory: 'Renewal history',
  subHistoryEmpty: 'Not renewed yet',
  subPerMonth: '/mo',
  subPerYear: '/yr',
  subTotals: 'Total',
  subEmptyTitle: 'No subscriptions yet',
  subEmptyHint: 'Add recurring payments — we will remind you before they are due',
  subSelectHint: 'Select a subscription to see details',
  subInDays: 'in {n} d',
  subOverdueDays: '{n} d overdue',
  subUpcoming: 'Upcoming payments',
  subUpcomingWithin: 'Next {n} days',
  subFormInvalid: 'Enter a name, an amount above 0 and a valid payment date.',
  subEndBeforeNext: 'The end date is earlier than the next payment.',
  subProjectEmpty: 'No subscriptions',
  subNoProjectFilter: 'No project',
  subSaveError: 'Could not save the subscription. Please try again.',
  subNotifBeforeTitle: 'Subscription payment soon',
  subNotifBeforeBody: '{name}: {amount} — {date}',
  subNotifDueTitle: 'Subscription payment today',
  subNotifDueBody: '{name}: {amount}',
  subNotifOverdueTitle: 'Subscription payment overdue',
  subNotifOverdueBody: '{name}: {amount}. Mark it “Renewed” once paid.',
  subNotifEndTitle: 'Subscription ends soon',
  subNotifEndBody: '{name} — {date}',

  // Local reminders (store/notifications.ts)
  notifChannelReminders: 'Reminders',
  notifTaskTitle: 'Task',
  notifSubtaskTitle: 'Subtask',
  notifMeetingTitle: 'Meeting in 15 min',

  // Project space (WORKSPACE_PROJECTS_PLAN.md §3)
  projectMyWork: 'My work',
    projectBacklogNav: 'Backlog', projectArchive: 'Archive',
  projectDiscussions: 'Discussions',
  projectTeam: 'Team',
  projectWorkload: 'Workload',
  projectNavOverview: 'Overview',
  projectNotFound: 'Project not found',
  overviewHoursThisWeek: 'Hours this week',
  overviewUpcomingMeetings: 'Upcoming meetings',
  overviewBudgetSpent: 'Spent',
  notesSortTitle: 'By title',
  notesSearch: 'Search notes',
  notesPersonal: 'Personal',
  notesSelectHint: 'Select a note or create a new one',
  notesNoResults: 'No matches. Change the search or filter.',
  notesReadOnly: 'Read only',
  notesUnsavedTitle: 'Unsaved note',
  notesUnsavedBody: 'Stay in the editor or discard your changes?',
  notesEmptyError: 'Add a title or note text.',
  notesSaveError: 'Could not save. Your text remains in the editor. Please retry.',
  notesReadError: 'Could not read notes. Please retry.',
  notesRetry: 'Retry',
  notesDeleteConfirm: 'Delete this note from all synced devices?',
  noteBodyPlaceholder: 'Note text',
  timeNoEntries: 'No time entries yet',
  projectModuleDisabled: 'This section is turned off in project settings',
  projectBudgetOwnerOnly: 'Only the project owner sees the budget',
  projectBudgetLimit: 'Monthly budget',
  projectBudgetTransactions: 'Project expenses',
  projectBudgetNoTransactions: 'No expenses yet',
  projectSettingsInfo: 'Project',
  projectNamePlaceholder: 'Project name',
  projectDescriptionPlaceholder: 'Description',
  projectTemplateLabel: 'Template',
  projectTemplateSimple: 'Simple',
  projectTemplateWork: 'Full',
  projectSettingsModules: 'Sections',
  projectSettingsStatuses: 'Task statuses',
  projectStatusAdd: 'Add status',
  projectStatusSeed: 'Copy default statuses',
  projectStatusNew: 'New status',
  statusTypeTodo: 'To do',
  statusTypeInProgress: 'In progress',
  statusTypeDone: 'Done',
  projectExitToPersonal: 'Personal',
  twInviteHint: 'Project created. Invite your team or skip this step.',
  twInvite: 'Invite members',
  twSkipInvite: 'Skip',
  twMilestones: 'Milestones',
  twMilestoneTitle: 'Milestone title',
  twMilestoneDate: 'Date (YYYY-MM-DD)',
  twMilestoneTasks: 'Milestone tasks',
  twAddMilestone: 'Add milestone',
  twNoDeadline: 'No deadline',
  twNoTasks: 'No tasks',
  twSaveAvailability: 'Save availability',
  projectOpeningA11y: 'Opening project',
  projectReassignTitle: 'Who should take over unfinished tasks and reviews?',
  projectLeaveUnassigned: 'Leave unassigned',
  twTeamProgress: 'Team progress',
  twCounts: 'Done {done}/{total} · In review {pending} · Blocked {blocked} · Overdue {overdue}',
  twQueueReviews: 'Waiting for my review',
  twQueueBlockers: 'Waiting on me',
  twQueueAssigned: 'My tasks',
  twQueueAvailable: 'Available to pick up',
  twAllActive: 'All active tasks',
  twWorkloadHint: 'Current week and overdue work. Tasks without a deadline are shown separately.',
  twMyAvailability: 'My availability, hours per week',
  twActiveCount: 'Active tasks: {n}',
  twAvgTime: 'Average time: {avg} · Sample: {n}',
  twForecast: 'Forecast: {value}',
  twMinutesShort: '{n} min',
  twHoursShort: '{n} h',
  twMemberAvailability: 'Availability, h/week',
  twSaveMemberAvailability: 'Save member availability',
  projectBackToProjects: 'All projects',
  projectBackToProjectsA11y: 'Back to the projects list',
  projectSidebarCollapse: 'Collapse sidebar',
  projectSidebarExpand: 'Expand sidebar',
  projectNavGroupTasks: 'Tasks',
  projectNavGroupWork: 'Work',
  projectNavGroupTeam: 'Team',
  projectSwitchProjectA11y: 'Project {name}. Switch project',
  projectThemeToLight: 'Light theme',
  projectThemeToDark: 'Dark theme',
  sprintArchive: 'Archive sprint',
  sprintUnarchive: 'Unarchive sprint',
  sprintArchivedBadge: 'Archived',
  sprintArchiveHint: 'Only a closed sprint can be archived',
  sprintShowArchived: 'Show archived',
  sprintArchivedCount: 'Archived · {n}',
  sprintListMenu: 'Sprint sorting and filters',
  sprintSortStartDesc: 'Newest first',
  sprintSortStartAsc: 'Oldest first',
  sprintSortName: 'By name',
  sprintSortProgress: 'By status and progress',
  sprintStatusFilterA11y: 'Filter sprints by status',
  sprintStatusAll: 'All',
  sprintStatusPlanned: 'Planned',
  sprintStatusActive: 'Active',
  sprintStatusCompleted: 'Completed',
  sprintExpandAll: 'Expand all',
  sprintCollapseAll: 'Collapse all',
  sprintNoMatch: 'No sprints match this filter',
  sprintResetFilters: 'Reset filter',
  pbSection: 'Section',
  pbIdeas: 'Ideas',
  pbBugs: 'Bugs',
  pbIdea: 'Idea',
  pbBug: 'Bug',
  pbSearch: 'Search',
  pbAssignedToMe: 'Assigned to me',
  pbSprint: 'Sprint',
  pbAllSprints: 'All sprints',
  pbNoSprint: 'No sprint',
  pbAssignee: 'Assignee',
  pbAll: 'All',
  pbUnassigned: 'Unassigned',
  pbPriority: 'Priority',
  pbNoPriority: 'No priority',
  pbSort: 'Sort',
  pbNewest: 'Newest',
  pbOldest: 'Oldest',
  pbName: 'Name',
  pbDoneFrom: 'Completed from (YYYY-MM-DD)',
  pbDoneTo: 'Completed to (YYYY-MM-DD)',
  pbResetFilters: 'Reset filters',
  pbNewIdea: 'New idea',
  pbNewBug: 'New bug',
  pbMoveToSprint: 'Move to sprint',
  pbToTask: 'Convert to task',
  pbStartWork: 'Start work',
  pbEmpty: 'Nothing here',
  pbIdeaTitle: 'Idea title',
  pbBugTitle: 'Bug title',
  pbIdeaBody: 'Idea and expected benefit',
  pbBugBody: 'Problem description',
  pbBugSteps: 'Steps to reproduce',
  pbBugExpected: 'Expected result',
  pbBugActual: 'Actual result',
  pbSeverity: 'Severity',
  pbSeverityLow: 'Low',
  pbSeverityNormal: 'Normal',
  pbSeverityHigh: 'High',
  pbSeverityCritical: 'Critical',
  pbStepsPrefix: 'Steps',
  pbExpectedPrefix: 'Expected',
  pbActualPrefix: 'Actual',
  pbFilters: 'Filters',
  pdSearch: 'Search discussions',
  pdAll: 'All',
  pdTopics: 'Topics',
  pdChats: 'Chats',
  pdArchive: 'Archive',
  pdTopic: 'Topic',
  pdChat: 'Chat',
  pdNew: 'New discussion',
  pdEdit: 'Edit',
  pdArchiveAction: 'Archive',
  pdRestore: 'Restore',
  pdCreateTask: 'Create a task from topic',
  pdLinkedTasks: 'Linked tasks',
  pdTitle: 'Discussion title',
  pdBody: 'Description',
  pdTaskFallback: 'Task',
  projectSwitcherTitle: 'Projects',
  projectSwitcherRecent: 'Recent',
  projectSwitcherAll: 'All projects',
  projectSwitcherEmpty: 'No projects yet',

  projectMembersTitle: 'Members',
  workTeams: 'Work teams',
  workTeam: 'Work team',
  workTeamMembers: 'Work team members',
  workTeamProjects: 'Work team projects',
  workTeamAudit: 'Change log',
  workTeamsEmptyTitle: 'No work teams yet',
  workTeamsEmptyBody: 'A work team is a standing group of people. Link it to a project and its members get access without separate invites.',
  workTeamCreate: 'Create work team',
  workTeamNameLabel: 'Name',
  workTeamNamePlaceholder: 'e.g. Design',
  workTeamMembersCount: 'Members: {n}',
  workTeamProjectsCount: 'Projects: {n}',
  workTeamArchived: 'Archived',
  workTeamOnlineOnly: 'Work teams are available online only.',
  workTeamLoadError: 'Could not load work teams.',
  workTeamOpenA11y: 'Open work team {name}',
  workTeamRoleAdmin: 'Admin',
  workTeamRoleMember: 'Member',
  workTeamRoleViewer: 'Viewer',
  workTeamRoleHint: 'A work team role is not a project role: admins and members get "Member" in projects, viewers get "Viewer".',
  workTeamRoleLabel: 'Role',
  workTeamStatusPending: 'Invited',
  workTeamPendingInvite: 'You are invited to this work team. Accepting gives you access to its projects.',
  workTeamAccept: 'Accept',
  workTeamDecline: 'Decline',
  workTeamAccepted: 'You joined the work team. Projects opened: {n}.',
  workTeamRename: 'Rename',
  workTeamArchive: 'Archive work team',
  workTeamArchiveConfirm: 'An archived work team no longer grants access. Members lose access to linked projects unless they are direct members there.',
  workTeamDelete: 'Delete work team',
  workTeamDeleteConfirm: 'Delete "{name}"? This cannot be undone.',
  workTeamActions: 'Work team actions',
  workTeamInviteByEmail: 'Invite by email',
  workTeamInviteHint: 'The person needs an account in this workspace. They get access to the work team projects only after accepting.',
  workTeamInviteSend: 'Invite',
  workTeamInvited: 'Invitation sent: {email}',
  workTeamEmailPlaceholder: 'email@example.com',
  workTeamChangeRole: 'Change role',
  workTeamRemoveMember: 'Remove from work team',
  workTeamCancelInvite: 'Cancel invitation',
  workTeamLeave: 'Leave work team',
  workTeamMemberActionsA11y: 'Actions for {name}',
  workTeamRemoveConfirm: '{name} will lose access granted by this work team to projects ({n}): {projects}. Projects where they are a direct member stay.',
  workTeamRemoveConfirmNone: '{name} will be removed from the work team. There are no linked projects visible to you.',
  workTeamLeaveConfirm: 'You will lose access to projects ({n}): {projects}.',
  workTeamLeaveConfirmNone: 'You will leave the work team. Your access to the projects you can see will not change.',
  workTeamKeepDirectHint: 'Projects with direct membership or access via another work team stay. Only projects visible to you are listed.',
  workTeamLinkProject: 'Link project',
  workTeamLinkHint: 'You can link only your own non-private project. The maximum role caps what work team members can do there.',
  workTeamLinkNoProjects: 'No projects to link. Make one of your projects non-private on its Members screen.',
  workTeamLinkPrivateBadge: 'Private',
  workTeamMaxRole: 'Maximum role',
  workTeamUnlink: 'Unlink',
  workTeamUnlinkConfirm: 'Work team members will lose access to "{name}" unless they are direct members there.',
  workTeamLinked: 'Linked. Access changed for: {n}.',
  workTeamProjectsEmpty: 'No linked projects visible to you.',
  workTeamMyRoleInProject: 'My role: {role}',
  workTeamAuditEmpty: 'No events yet.',
  workTeamAuditMore: 'Show more',
  workTeamAuditHiddenProject: 'hidden project',
  workTeamAuditSomeone: 'Someone',
  workTeamAuditAffected: 'projects: {n}',
  workTeamAuditTeamCreated: 'created the work team',
  workTeamAuditTeamRenamed: 'renamed the work team',
  workTeamAuditTeamArchived: 'archived the work team',
  workTeamAuditMemberInvited: 'invited',
  workTeamAuditMemberJoined: 'joined',
  workTeamAuditMemberDeclined: 'declined the invitation',
  workTeamAuditMemberRoleChanged: 'changed the role of',
  workTeamAuditMemberRemoved: 'removed',
  workTeamAuditMemberLeft: 'left the work team',
  workTeamAuditProjectLinked: 'linked project',
  workTeamAuditProjectUnlinked: 'unlinked project',
  workTeamAuditLinkRoleChanged: 'changed the maximum role of',
  workTeamAuditUnknown: 'changed the work team',
  workTeamErrNotFound: 'Work team not found or you are no longer a member.',
  workTeamErrProjectNotFound: 'Project not found or you are not a member.',
  workTeamErrUserNotFound: 'No account with this email. Only registered users can be invited.',
  workTeamErrForbidden: 'You do not have permission for this action.',
  workTeamErrInvalidName: 'The name must be 1 to 120 characters.',
  workTeamErrInvalidRole: 'Invalid role.',
  workTeamErrLastAdmin: 'The work team needs at least one admin. Assign another admin first.',
  workTeamErrHasProjects: 'Unlink all projects first, or archive the work team.',
  workTeamErrAlreadyMember: 'This person is already a member or already invited.',
  workTeamErrAlreadyLinked: 'This project is already linked to the work team.',
  workTeamErrProjectPrivate: 'The project is private. Make it non-private on its Members screen.',
  workTeamErrLimit: 'Limit reached: up to 50 members and 50 projects per work team.',
  workTeamErrOwnerCannotLeave: 'The owner cannot leave the project; transfer ownership first.',
  workTeamErrOffline: 'You are offline. Work teams can only be changed online.',
  workTeamErrNetwork: 'The server is not responding. Try again.',
  workTeamErrGeneric: 'Something went wrong. Try again.',
  projectMemberSourceDirect: 'Direct',
  projectMemberSourceWorkTeam: 'Via work team',
  projectMemberSourceOwner: 'Owner',
  projectMemberViaWorkTeams: 'Work teams: {names}',
  projectMemberOverridden: 'Direct role overrides the work team role',
  projectMemberInherit: 'Revert to inherited',
  projectMemberInheritConfirm: 'The direct role of {name} will be removed and the work team ({workTeams}) will define the role. It may go up or down.',
  projectMemberInheritGone: '{name} no longer has access to the project.',
  projectPrivacyTitle: 'Work team access',
  projectPrivateOn: 'Private: work teams do not grant access.',
  projectPrivateOff: 'Non-private: the project can be linked to a work team.',
  projectMakePrivate: 'Make private',
  projectMakeNonPrivate: 'Allow work teams',
  projectMakePrivateConfirm: 'All work teams will be unlinked from the project{workTeams}. Members with access only via a work team will lose it.',
  projectMakeNonPrivateConfirm: 'The project can then be linked to a work team. Nobody gets access until you explicitly link a work team.',
  projectPrivacyChanged: 'Saved. Access changed for: {n}.',
  myAvailability: 'My availability',
  myAvailabilityHint: 'How much you work per week across all projects. Only you can see and change it; leads see only the workload summary.',
  myAvailabilityWeeklyHours: 'Hours per week',
  myAvailabilityWorkdays: 'Workdays',
  myAvailabilitySave: 'Save',
  myAvailabilitySaved: 'Saved.',
  myAvailabilityInvalidHours: 'Enter 0 to 168 hours.',
  myAvailabilityInvalidWorkdays: 'Pick at least one workday.',
  myAvailabilityNotSet: 'Availability not set',
  myAvailabilityTimezone: 'Week time zone: {tz}',
  absencesTitle: 'Absences',
  absencesHint: 'Time off reduces available time. No reason is required; the note is visible only to you.',
  absencesEmpty: 'No absences planned.',
  absenceStart: 'Start (YYYY-MM-DD)',
  absenceEnd: 'End (YYYY-MM-DD)',
  absenceNote: 'Note (only you can see it)',
  absenceAdd: 'Add absence',
  absenceDelete: 'Delete absence',
  absenceDeleteConfirm: 'Delete absence {range}?',
  absenceInvalidDate: 'Use the YYYY-MM-DD date format.',
  absenceInvalidRange: 'The end cannot be before the start, and an absence cannot exceed 366 days.',
  availabilityOnlineOnly: 'Availability can only be edited while connected to the server.',
  availabilityLoadError: 'Could not load availability.',
  availabilityErrGeneric: 'Could not save. Try again.',
  availStatusOk: 'Within availability',
  availStatusNear: 'Almost fully loaded',
  availStatusOver: 'Overloaded: +{value}',
  availStatusUnknown: 'Availability not set',
  availCapacity: 'Capacity: {value}',
  availAvailable: 'Available this week: {value}',
  availCommitted: 'Committed: {value}',
  availPlanned: 'In this project: {value}',
  availElsewhere: 'Busy outside this project: {value}',
  availAbsent: 'Absent: {n} d',
  availUnestimated: 'Unestimated: {n}',
  availDecimalSep: '.',
  recordMoveAction: 'Move / Copy to…',
  recordMoveTitle: 'Move or copy',
  recordMoveModeMove: 'Move',
  recordMoveModeCopy: 'Copy',
  recordMoveModeHint: 'Moving takes the record out of its current space. Copying leaves the original in place.',
  recordMoveDestination: 'Destination',
  recordMovePersonal: 'Personal',
  recordMoveNoDestinations: 'There is no space this record can go to.',
  recordMovePreview: 'Review changes',
  recordMoveLoadingPreview: 'Checking what will change…',
  recordMoveTo: 'Destination: {name}',
  recordMoveGained: 'Will gain access: {names}',
  recordMoveLost: 'Will lose access: {names}',
  recordMoveAudienceSame: 'The audience will not change.',
  recordMoveUnchanged: 'No change for {n} more',
  recordMoveFieldChanges: 'Will change',
  recordMoveCarried: 'Carried over: {comments} comments, {files} attachments, {revisions} history versions',
  recordMoveBlockers: 'Cannot proceed',
  recordMoveWarnings: 'Heads up',
  recordMoveConfirmMove: 'Move',
  recordMoveConfirmCopy: 'Copy',
  recordMoveRetry: 'Retry',
  recordMoveBack: 'Back',
  recordMoveDoneMove: 'Moved.',
  recordMoveDoneCopy: 'Copied.',
  recordMoveNeedsConnection: 'Moving requires a connection.',
  recordMovePendingSync: 'This record has changes not yet saved to the server. Wait for sync and try again.',
  recordMoveUnknownOutcome: 'Could not confirm the result. Retry — the same request is sent again and will not create a duplicate.',
  recordMoveRevisionConflict: 'The record changed after the check. We refreshed the changes — please review again.',
  recordMoveError: 'Could not move the record.',
  recordMoveErrNotFound: 'The space or record was not found, or access is gone.',
  recordMoveErrNotMovable: 'This kind of record cannot be moved.',
  recordMoveErrInvalid: 'The server rejected the move request.',
  recordMoveBlockerNoSourceDelete: 'You cannot remove this record from its current space.',
  recordMoveBlockerNoDestCreate: 'You cannot create records in that space.',
  recordMoveBlockerIntegration: 'The record is linked to Google Calendar / Worksection. Unlink it first.',
  recordMoveBlockerResultFiles: 'Result files cannot be moved to the personal space.',
  recordMoveBlockerOthersComments: 'There are comments from other people — they cannot be taken into the personal space.',
  recordMoveBlockerDestConflict: 'That space already has this record.',
  recordMoveBlockerQuota: 'Not enough storage in the destination for attachments.',
  recordMoveBlockerSameSpace: 'The record is already in that space.',
  recordMoveBlockerUnknown: 'Move is blocked ({code}).',
  recordMoveWarnCommentAuthors: 'Some comment authors are not members of the destination — they will show as former members.',
  recordMoveWarnUnknown: 'Warning: {code}',
  recordMoveReasonNotMember: 'not a destination member',
  recordMoveReasonOtherSpace: 'from another space',
  recordMoveReasonRemapped: 'status remapped',
  recordMoveReasonUnknown: 'changes',
  recordMoveFieldCleared: '{field}: will be cleared ({reason})',
  recordMoveFieldChanged: '{field}: will change ({reason})',
  recordMoveFieldAssignee: 'Assignee',
  recordMoveFieldReviewer: 'Reviewer',
  recordMoveFieldBlockedBy: 'Blocked by',
  recordMoveFieldReviewState: 'Review state',
  recordMoveFieldDependencies: 'Dependencies',
  recordMoveFieldColumn: 'Board column',
  recordMoveFieldSprint: 'Sprint',
  recordMoveFieldMilestone: 'Milestone',
  recordMoveFieldClient: 'Client',
  recordMoveFieldProject: 'Space',
  recordMoveFieldResultFiles: 'Result files',
  twProjectPlanHours: 'Plan for this project, h/week',
  twAvailabilityTitle: 'Availability',
  projectMembersYou: 'You',
  projectMembersCount: 'members',
  roleOwner: 'Owner',
  roleMember: 'Member',
  roleViewer: 'Viewer',
  projectMembersChangeRole: 'Change role',
  projectMembersRemove: 'Remove from project',
  projectMembersRemoveConfirm: 'Remove this member from the project?',
  projectMembersLeave: 'Leave project',
  projectMembersLeaveConfirm: 'Leave this project? You will lose access to it.',
  projectMembersLeaveUnsyncedWarning: 'There are unsynced changes here that never reached the server. Leave now and lose them for good?',
  projectMembersOwnerCannotLeave: 'The owner cannot leave — transfer ownership to another member first.',
  projectMembersTransferOwnership: 'Transfer ownership',
  projectMembersTransferOwnershipHint: 'Choose who to transfer the project to',
  projectMembersTransferOwnershipConfirm: 'Transfer ownership of this project to {name}?',
  projectMembersTransferOwnershipNoMembers: 'There are no other members to transfer ownership to.',
  projectMembersInviteMaxUses: 'Use limit',
  projectMembersInviteMaxUsesUnlimited: 'Unlimited',
  projectMembersInvitedBy: 'Invited by',
  projectMembersInviteSection: 'Invite',
  projectMembersCreateLink: 'Create link',
  projectMembersLinkRole: 'Invitee role',
  projectMembersLinkExpiry: 'Expires in',
  projectMembersExpiry24h: '24 hours',
  projectMembersExpiry7d: '7 days',
  projectMembersExpiry30d: '30 days',
  projectMembersLinkCreated: 'Link created',
  projectMembersShareLink: 'Share',
  projectMembersCopyLink: 'Copy link',
  projectMembersLinkCopied: 'Link copied',
  projectMembersActiveLinks: 'Active links',
  projectMembersRevokeLink: 'Revoke',
  projectMembersRevokeConfirm: 'Revoke this invite? It can no longer be used.',
  projectMembersInviteByEmail: 'Invite by email',
  projectMembersEmailPlaceholder: 'email@example.com',
  projectMembersSendInvite: 'Invite',
  projectMembersEmailInviteSent: 'Member added to the project',
  projectMembersEmailUserNotFound: 'No account found with this email',
  projectMembersEmailAlreadyMember: 'This person is already in the project',
  projectSettingsMembersRow: 'Members',
  projectMembersError: 'Failed to load members',
  projectMembersOfflineHint: 'Team is available online only',

  commentsTitle: 'Comments',
  commentsEmpty: 'No comments yet',
  commentsPlaceholder: 'Write a comment… (@ to mention a member)',
  commentsSend: 'Send',
  commentsEdited: '(edited)',
  commentsEditAction: 'Edit',
  commentsDeleteAction: 'Delete',
  commentsDeleteConfirm: 'Delete this comment?',
  commentsSaveEdit: 'Save',
  commentsCancelEdit: 'Cancel',
  commentsReportAction: 'Report',
  commentsBlockAction: 'Block',
  commentsReportTitle: 'Report comment',
  commentsReportMessage: 'Why are you reporting this comment?',
  commentsReportReasonSpam: 'Spam',
  commentsReportReasonAbuse: 'Abuse or harassment',
  commentsReportReasonInappropriate: 'Inappropriate content',
  commentsReportReasonOther: 'Other',
  commentsReportSent: 'Thank you, your report has been sent. We will review it within 24 hours.',
  commentsReportFailed: 'Could not send the report. Please try again.',
  commentsReportBugTitle: 'Comment report',
  commentsBlockTitle: 'Block {name}?',
  commentsBlockMessage: 'You will no longer see comments from this user, and we will receive a report about their content. You can unblock them in Settings → Account → Blocked users.',
  commentsBlockOwnerHint: 'As the project owner, you can also remove this member from the project: Project settings → Members.',
  commentsBlockDone: 'User blocked. Their comments are now hidden.',
  commentsHiddenBlocked: 'Hidden comments from blocked users: {count}',
  commentsShowHidden: 'Show',
  commentsHideHidden: 'Hide',
  commentsUnblockAction: 'Unblock',
  blockedUsersTitle: 'Blocked users',
  blockedUsersEmpty: 'You have not blocked anyone.',
  blockedUsersPick: 'Choose a user to unblock.',
  blockedUsersUnblockConfirm: 'Unblock {name}?',
  blockedUsersUnblockMessage: 'You will see comments from this user again.',

  projectActivityTitle: 'Activity',
  projectActivityEmpty: 'No activity yet',
  projectActivityError: 'Failed to load activity',
  projectActivityShowAll: 'All activity',
  projectActivityLoadMore: 'Show more',
  projectActivityCreated: '{actor} created "{title}"',
  projectActivityUpdated: '{actor} updated "{title}"',
  projectActivityDeleted: '{actor} deleted "{title}"',
  projectActivityStatusChanged: '{actor} changed status of "{title}": {from} → {to}',
  projectActivityAssigned: '{actor} assigned "{title}"',
  projectActivityCommented: '{actor} commented on "{title}"',
  projectActivityMemberJoined: '{actor} joined the project',
  projectActivityMemberLeft: '{actor} left the project',
  projectActivityRoleChanged: '{actor} changed role {target}',
  projectActivityUnknownActor: 'Someone',

  inviteScreenTitle: 'Invitation',
  inviteLoading: 'Checking invitation…',
  inviteCheckingWorkspace: 'Checking workspace…',
  inviteSwitchWorkspaceTitle: 'Switch workspace?',
  inviteSwitchWorkspaceMsg: 'This invite is from a different workspace. Switching signs you out of the current account; your data stays on the server.',
  inviteSwitchWorkspaceConfirm: 'Switch',
  deepLinkOpening: 'Opening the link…',
  deepLinkSwitchTitle: 'Open in the “{name}” space?',
  deepLinkSwitchBody: 'This link leads to another project. You will leave the current space — nothing will be lost.',
  deepLinkSwitchConfirm: 'Open',
  noAccessTitle: 'No access',
  noAccessBody: 'This item is not available to your account. If you need it, ask the project owner to send you an invite.',
  noAccessHome: 'Go to home',
  inviteWorkspaceUnreachable: 'Could not reach this invitation\'s workspace',
  inviteInvalid: 'This invitation is invalid',
  inviteExpired: 'This invitation has expired or was revoked',
  inviteInvitedByLabel: 'Invited by',
  inviteExpiresLabel: 'Expires',
  inviteJoinButton: 'Join',
  inviteJoining: 'Joining…',
  inviteAlreadyMember: 'You are already a member of this project',
  inviteJoinedTitle: 'You\'re in',
  inviteJoinedOpenProject: 'Open project',
  inviteLoginButton: 'Log in',
  inviteRegisterButton: 'Sign up',
  inviteGuestHint: 'Log in or sign up to join the project',
  inviteNetworkError: 'No connection — try again later',
  inviteConfirmWorkspaceTitle: 'Use this invitation\'s workspace?',
  inviteConfirmWorkspaceMsg: 'This link points to a different workspace ({name}). The app will switch to its address.',
  inviteConfirmWorkspaceButton: 'Continue',
  registerInvitedTitle: 'Project invitation',
  registerInvitedMsg: 'After signing up you will join the project “{project}” ({role})',
  registerInviteBrokenTitle: 'Invitation problem',
  registerInviteInvalidMsg: 'This invitation is invalid. Sign up without it?',
  registerInviteExpiredMsg: 'This invitation has expired or was revoked. Sign up without it?',
  registerContinueWithoutInvite: 'Sign up without the invitation',

  taskAssignee: 'Assignee',
  taskAssigneeUnassigned: 'Unassigned',
  taskAssigneeMe: 'Me',

  viewerReadOnlyNotice: 'View only — Viewer role',

  // Budget (was utils/budgetStrings.ts)
  budgetSpentCaps: 'Spent',
  budgetBudgetCaps: 'Budget',
  budgetLeft: 'Left',
  budgetOutsideLimits: 'Outside limits',
  budgetScopeAll: 'All',
  budgetScopePersonal: 'Personal',
  budgetScopeProject: 'Project',
  budgetScopeLabel: 'Whose money to show',
  budgetEmptyTitle: 'No budget set up',
  budgetEmptyBody: 'Categories appear automatically\nonce you add expenses in Finance',
  budgetAddManually: 'Add manually',
  budgetTapHint: 'Tap a category to set a monthly forecast',
  budgetTapRowHint: 'Tap to set a forecast',
  budgetMonthlyForecast: 'Monthly spending forecast',
  budgetActuallySpent: 'Actually spent:',
  budgetPlannedFor: 'Planned for the month ({currency})',
  budgetNewCategory: 'New budget category',
  budgetName: 'Name',
  budgetNamePlaceholder: 'Category name',
  budgetIcon: 'Icon',
  budgetAddCategory: 'Add category',
  budgetDeleteTitle: 'Delete category?',
  budgetDeleteMsg: '"{name}" will be removed from the budget.',
  budgetDeleteAction: 'Delete category',
  budgetErrorExists: 'This category already exists',
  budgetErrorTooLong: 'Name too long: at most {max} characters — it is also the record key',
  budgetUnsyncableRow: 'Not syncing: the name is longer than the server limit',

  // Notes (was utils/notesStrings.ts)
  notesPreview: 'Preview',
  notesEditText: 'Text',
  notesPin: 'Pin',
  notesUnpin: 'Unpin',
  notesPinned: 'Pinned',
  notesTagsLabel: 'Tags',
  notesTagsPlaceholder: 'Comma-separated tags',
  notesTagsAll: 'All tags',
  notesLinkTask: 'Task',
  notesLinkMeeting: 'Meeting',
  notesLinkNone: 'No link',
  notesLinkLost: 'Link lost',
  notesCreateTask: 'Create task from line',
  notesTaskCreated: 'Task created',
  notesTaskCreateError: 'Could not create the task. Please retry.',
  notesChecklist: 'Checklist',
  notesEmptyBody: 'No text',
  notesMarkdownHint: 'Markdown: # heading, - item, - [ ] checklist, #tag',
  notesViewList: 'List',
  notesViewGrid: 'Grid',
  notesArchiveFilter: 'Archive',
  notesArchive: 'Archive',
  notesUnarchive: 'Restore from archive',
  notesArchived: 'Archived',
  notesNoArchived: 'The archive is empty',
  notesMove: 'Move',
  notesMoveTitle: 'Move the note to',
  notesMoveError: 'Could not move the note. Please retry.',
  notesMore: 'More actions',
  notesToTask: '→ Task',
  notesToMeeting: '→ Meeting',
  notesExpand: 'Expand',
  notesCaptureTitle: 'New note',
  notesCapturePlaceholder: 'First line is the title',
  notesSaving: 'Saving…',
  notesSaved: 'Saved',
  notesSaveFailed: 'Not saved · retry',
  notesFormatChecklist: 'Checkbox',
  notesFormatBullet: 'Bullet',
  notesFormatHeading: 'Heading',
  notesFormatBold: 'Bold',
  notesFormatTag: 'Tag',
  notesFormatDone: 'Done',
  notesAttach: 'Attach file',
  notesAttachments: 'Attachments',
  notesAttachPhoto: 'Photo from library',
  notesAttachCamera: 'Take a photo',
  notesAttachFile: 'File',
  notesAttachError: 'Could not attach the file. Please retry.',
  notesAttachTooLarge: 'The file is larger than 25 MB',
  notesAttachQuota: 'File storage is full: delete old attachments first.',
  notesAttachOffline: 'Attachments are available in online mode only',
  notesAttachNotSynced: 'The note is still syncing. Try again in a minute.',
  notesAttachOpenError: 'Could not open the file',
  notesAttachDeleteConfirm: 'Remove the attachment from the note?',
  notesAttachUploading: 'Uploading…',
  notesConvertTaskTitle: 'Note → task',
  notesConvertMeetingTitle: 'Note → meeting',
  notesConvertCreateTask: 'Create task',
  notesConvertCreateMeeting: 'Create meeting',
  notesConvertSubtasks: 'Subtasks',
  notesConvertAgenda: 'Agenda',
  notesConvertDescription: 'Description',
  notesConvertMeetingNotes: 'Meeting notes',
  notesConvertNoDeadline: 'No deadline',
  notesConvertNextWeek: 'In a week',
  notesConvertNoPriority: 'No priority',
  notesConvertDate: 'Date (YYYY-MM-DD)',
  notesConvertTime: 'Time (HH:MM)',
  notesConvertDuration: 'Duration',
  notesConvertInvalidDate: 'Check the date and time',
  notesConvertTitleRequired: 'Add a title',
  notesConvertError: 'Could not create it. Please retry.',
  notesConvertTaskDone: 'Task created and linked to the note',
  notesConvertMeetingDone: 'Meeting created and linked to the note',
  notesConvertProject: 'Create in',
  notesConvertNoteStays: 'The note stays where it is and gets a link',
  notesDetails: 'Links and tags',
  notesOpenLinked: 'Open',
  notesLinkedTitle: 'Notes',
  notesAddLinked: '+ Note',
  notesLinkedEmpty: 'No linked notes yet',
  notesLinkedOpenA11y: 'Open note “{title}”',
  notesFilterLabel: 'Note filters',

  // Subscription payment (was PAY_LABELS)
  payAction: 'Paid',
  payTitle: 'Subscription payment',
  payAmount: 'Paid amount',
  payHint: 'We will add a «{category}» expense and move the payment to {date}',
  payNoAccount: 'no account',
  payConfirm: 'Create expense',
  payStale: 'This cycle was already paid on another device. Check the next payment date.',
  payTxFailed: 'The payment was recorded, but the expense was not created. Add it manually.',
  payAccountLabel: 'Pay from account',
  payPrice: 'Subscription price',
  payCharged: 'Charged to account',
  payChargedHint: 'The account currency differs from the subscription currency — enter the amount actually charged.',
  payChargedInvalid: 'Enter a charged amount greater than zero',
  paySummary: '{amount} will be debited from «{account}»',
  paySummaryNoAccount: 'The {amount} expense will be recorded without an account',
  payNoAccounts: 'No accounts yet — the expense will be recorded without an account',
  subHistoryCharged: 'charged {amount}',

  // Interface modules (was moduleText())
  modulesTitle: 'Modules',
  integrationsModuleHint: 'Show this section. Configured synchronization keeps running.',
  modulesSubtitle: 'Disabled modules disappear from the menu, dashboard and notifications. The data stays — turn a module back on and everything returns.',
  // пункт 10: базові розділи, що не вимикаються (ALWAYS_ON у store/ui-preferences.ts)
  modulesSystemNote: 'Today, Settings with your profile, and Ideas & bugs cannot be turned off: this is where you turn modules back on and report problems.',
  modulesDisabledTitle: 'You turned this feature off',
  modulesDisabledBody: 'Nothing was deleted. Turn the module back on in settings and the section returns exactly as it was.',
  modulesOpenSettings: 'Open settings',
  modulesSettingsRow: 'Interface modules',
  modulesDashboardEmptyTitle: 'All modules are off',
  modulesDashboardEmptyBody: 'Nothing was deleted. Turn the modules you need back on and Today returns exactly as it was.',

  // Storage read failure (was LoadErrorNotice)
  loadErrorTitle: 'Could not read your data',
  loadErrorBody: 'Storage returned an error. This is NOT an empty list — changes are not being saved so nothing gets overwritten.',
  loadErrorRetry: 'Try again',
  healthReminderOff: 'Reminder is not set',
  healthReminderOffSub: 'The system did not grant notification permission (or notifications are off in app settings). The entry was saved without a reminder.',
  healthNoticeSettings: 'Settings',
  hkSyncing: 'Syncing with HealthKit',
  hkManual: 'Add activity manually or via workouts',
  hkDenied: 'No HealthKit access — the numbers below are your manual entries',
  hkGrant: 'Grant access',
  hkFailed: 'HealthKit did not answer: this is missing data, not a zero',

  // Time screen
  timeAverageTask: 'Average per task',
  timeProjectBreakdown: 'Breakdown by project',
  timeMoreProjects: '+ {count} more',
  timePeriodGroup: 'Period',
  timeModeGroup: 'View',
  timeGroupingList: 'List',
  timeGroupingProject: 'Grouped by project',
  timeSortDateDesc: 'Newest first',
  timeSortDateAsc: 'Oldest first',
  timeSortDurationDesc: 'Longest first',
  timeSortDurationAsc: 'Shortest first',
  timeByProjectSuffix: ' · by project',
  timeEmptyHint: 'Start a timer from a task or add a record with +',
  timeAddEntry: 'Add record',
  timeEditEntry: 'Edit record',
  timeNewEntry: 'New record',
  timeEntryTaskLabel: 'Task',
  timeEntryTaskPlaceholder: 'Task name',
  timeEntryDateLabel: 'Date',
  timeEntryDatePlaceholder: 'YYYY-MM-DD',
  timeEntryNotePlaceholder: 'Optional',
  timeEntryErrorTask: 'Enter a task name',
  timeEntryErrorDuration: 'Enter a duration',
  timeEntryErrorDate: 'Use the YYYY-MM-DD date format',
  timeDeleteEntryA11y: 'Delete record: {task}',

  // Review queue (was ANOMALY_LABEL)
  anomalyLong: 'Longer than 8 h',
  anomalyMidnight: 'Crosses midnight',
  anomalyOutlier: 'Much longer than usual',
  anomalyShort: 'Shorter than 1 min',
  anomalyCheckTitle: 'Check {count} {noun}',
  anomalyRecordOne: 'record',
  anomalyRecordFew: 'records',
  anomalyRecordMany: 'records',
  anomalyTrimTo: 'Trim to {duration}',
  anomalyMarkNormal: 'Normal',
  anomalyShowMore: 'Show {count} more',
  // пункт 4: облік часу — звичайна сесія, виділення аномалій у списку, швидка правка
  timeTypicalSession: 'Typical session',
  timeRowOutlier: '×{factor} the usual · usually {typical}',
  timeRowAnomalyA11y: 'Check: {kinds}',
  timeEntryStartLabel: 'Start',
  timeEntryEndLabel: 'End',
  timeEntryNextDay: 'next day',
  timeEntryClockPlaceholder: 'HH:MM',
  timeEntryErrorStart: 'Use HH:MM for the start',
  timeEntryErrorEnd: 'Use HH:MM for the end',
  timeEntryProjectLabel: 'Project',
  timeEntryPersonal: 'Personal',
  timeEntryProjectLocked: 'The task sets the project',
  timeEntryNoTask: 'No task',
  timeEntrySearchTask: 'Find a task',
  timeEntryPickTask: 'Pick a task',
  timeEntryNoTasksFound: 'No tasks found',

  // Health tabs
  healthTabOverview: 'Overview',
  healthTabActivity: 'Activity & workouts',
  healthTabBody: 'Body & vitals',
  healthReadFailed: 'Could not read the data',
  healthUpdatedAt: 'Updated {time}',
  calRemaining: 'Left',
  // Notification center
  ncTabInbox: 'Notifications',
  ncTabReminders: 'Reminders',
  ncFilterAll: 'All',
  ncFilterUnread: 'Unread',
  ncMarkAllRead: 'Mark all as read',
  ncMarkRead: 'Mark as read',
  ncArchive: 'Remove from list',
  ncOpenSettings: 'Notification settings',
  ncEmptyTitle: 'All quiet for now',
  ncEmptySub: 'Assignments, mentions and reminders about deadlines, meetings and payments will appear here',
  ncEmptyUnreadTitle: 'You are all caught up',
  ncOffline: 'Server notifications are available in online mode with an account.',
  ncUnavailable: 'This server does not support the notification center yet.',
  ncLoadFailed: 'Could not refresh notifications.',
  ncRetry: 'Retry',
  ncLoadMore: 'Show more',
  ncUnreadCount: 'Unread: {count}',
  ncBadgeA11y: 'Unread notifications: {count}',
  ncUnreadA11y: 'unread',
  ncJustNow: 'just now',
  ncMinutesAgo: '{n} min ago',
  ncHoursAgo: '{n} h ago',
  ncYesterday: 'yesterday',
  ncCollapsedMore: '+{count} similar',
  ncHiddenByModules: 'Notifications from disabled sections are hidden',
  ncLocalRemindersToggle: 'Reminders on this device',
  ncLocalRemindersHint: 'Medication, habit and health reminders work offline — they are scheduled on the phone itself.',
  ncServerRemindersHint: 'Task, meeting and payment-day reminders now come from the server — see the Notifications tab.',
  ncSettingsTitle: 'Notification settings',
  ncSettingsIntro: 'These settings are shared across all your devices and the web',
  ncMaster: 'Send notifications',
  ncMasterSub: 'When off, nothing is sent out; the in-app list stays',
  ncPushMaster: 'Push to devices',
  ncPushMasterSub: 'Phones, tablets and browsers where you are signed in',
  ncEmailMaster: 'Email digest',
  ncChannelInApp: 'In app',
  ncChannelPush: 'Push',
  ncChannelEmail: 'Email',
  ncMatrixTitle: 'What to send and where',
  ncShowEvents: 'Individual events',
  ncHideEvents: 'Collapse',
  ncCustomized: 'customized',
  ncResetEvent: 'Same as category',
  ncChannelA11y: '{event} — {channel}',
  ncQuietHours: 'Quiet hours',
  ncQuietHoursSub: 'Push is held until quiet hours end; in-app notifications still appear right away',
  ncQuietFrom: 'From',
  ncQuietTo: 'To',
  ncEarlier: 'Earlier',
  ncLater: 'Later',
  ncTimezone: 'Time zone: {tz}',
  ncMeetingLead: 'Meeting reminder',
  ncMinutesBefore: '{n} min before',
  ncSaveFailed: 'Could not save. Please try again.',
  ncSettingsOffline: 'Notification settings are available in online mode with an account.',
  ncNoEvents: 'No events for this section yet.',
  ncCatTasksProjects: 'Tasks and projects',
  ncCatMeetingsFinance: 'Meetings and finance',
  ncCatTrainingHealth: 'Training and health',
  ncCatSystem: 'Feedback and system',
  ncEvTaskAssigned: 'Task assigned',
  ncEvTaskStatusChanged: 'Status changed',
  ncEvTaskMentioned: 'Mentioned in a comment',
  ncEvTaskCommented: 'New comment',
  ncEvTaskDeadlineSoon: 'Deadline approaching',
  ncEvTaskOverdue: 'Overdue tasks',
  ncEvTaskReminder: 'Task reminder',
  ncEvSprintStarted: 'Sprint started',
  ncEvSprintClosed: 'Sprint closed',
  ncEvProjectInvite: 'Added to a project',
  ncEvMeetingReminder: 'Meeting reminder',
  ncEvSubscriptionDue: 'Subscription payment',
  ncEvBudgetExceeded: 'Budget exceeded',
  ncEvBalanceForecast: 'Balance forecast',
  ncEvWorkoutAssigned: 'Program assigned',
  ncEvWorkoutToday: 'Workout today',
  ncEvQuestClosed: 'Quest closed',
  ncEvStreakAtRisk: 'Streak at risk',
  ncEvMeasurement: 'Measurement reminder',
  ncEvFeedback: 'Feedback status',
  ncEvRegistration: 'New registration request',
  // ── Групи тренувань (training-module.md, мобільний клієнт) — префікс tg ──
  menuInviteLabel: "Added to a menu",
  menuUpdatedLabel: "Menu updated",
  menuFeedbackLabel: "Menu feedback",
  menuReviewedLabel: "Feedback reviewed",
  menuNavLabel: "Menu",
  projectMembersEmailDeliveryFailed:
    "Member added, but email was not sent. Check server email settings.",
  tgNavLabel: 'Training groups',
  tgTitle: 'Training groups',
  tgGroupsButton: 'Training groups',
  tgPersonalProgramsTab: 'My programs',
  tgEmptyTitle: 'No groups yet',
  tgEmptyBody: 'Create a group as a coach or join one with an invite',
  tgCreateGroup: 'Create group',
  tgJoinGroup: 'Join with invite',
  tgRoleCoach: 'Coach',
  tgRoleMember: 'Member',
  tgMembersCount: 'Members: {n}',
  tgGroupName: 'Group name',
  tgGroupNamePlaceholder: 'e.g. Morning group',
  tgGroupDescription: 'Description',
  tgGroupDescriptionPlaceholder: 'Mon/Wed/Fri 07:00',
  tgColor: 'Color',
  tgTimezone: 'Time zone',
  tgWeekStart: 'Week starts on',
  tgWeekStartMon: 'Monday',
  tgWeekStartSun: 'Sunday',
  tgCreate: 'Create',
  tgOfflineNotice: 'No connection to the server — showing what is saved on this device.',
  tgOnlineOnly: 'Training groups need an account in online mode.',
  tgErrorGeneric: 'Something went wrong. Please try again.',
  tgGroupGone: 'The group was deleted or you are no longer in it.',
  tgInviteCodeLabel: 'Invite link or code',
  tgInviteCodePlaceholder: 'Paste the invite link',
  tgInviteCheck: 'Check',
  tgInviteJoin: 'Join',
  tgInviteInvalid: 'This invite is not valid.',
  tgInviteExpired: 'This invite has expired.',
  tgInviteTo: 'You are invited to the group',
  tgInviteAs: 'Role: {role}',
  tgInviteFrom: 'Invited by: {name}',
  tgAlreadyMember: 'You are already in this group.',
  tgInviteOtherWorkspace: 'This invite is for another server ({ws}). Switch to it in account settings and open the link again.',
  tgJoined: 'You joined the group.',
  tgOpenGroup: 'Open group',
  tgTodaySession: 'Today\'s workout',
  tgRestDay: 'Rest day today',
  tgNextSession: 'Next: {date}',
  tgNoPlan: 'No program assigned yet',
  tgNoPlanCoach: 'Create a program and assign it to members.',
  tgStart: 'Start',
  tgContinue: 'Continue',
  tgView: 'View',
  tgExercisesCount: 'Exercises: {n}',
  tgStatusPlanned: 'Planned',
  tgStatusCompleted: 'Completed',
  tgStatusPartial: 'Partial',
  tgStatusSkipped: 'Skipped',
  tgStatusMissed: 'Missed',
  tgThisWeek: 'This week',
  tgStreak: 'Streak',
  tgStreakDays: '{n} d',
  tgXpTotal: 'Total XP',
  tgMultiplier: 'Multiplier ×{x}',
  tgLeaderboard: 'Leaderboard',
  tgSeeAll: 'See all',
  tgQuests: 'Quests',
  tgActiveQuests: 'Active quests',
  tgNoQuests: 'No active quests',
  tgPrograms: 'Programs',
  tgMembers: 'Members',
  tgExercises: 'Group exercises',
  tgInvite: 'Invite',
  tgLeaveGroup: 'Leave group',
  tgLeaveConfirm: 'Leave “{name}”? Completed workouts stay in your log.',
  tgDeleteGroup: 'Delete group',
  tgDeleteGroupConfirm: 'Delete “{name}” for all members?',
  tgLastCoach: 'The group must keep at least one coach.',
  tgSyncPending: 'Waiting to sync',
  tgRejected: 'The server did not accept a change ({reason}).',
  tgNewProgram: 'New program',
  tgNoPrograms: 'No programs yet',
  tgNoProgramsMember: 'The coach has not created programs yet.',
  tgImportProgram: 'Import my program',
  tgImportExercises: 'Import my exercises',
  tgImportedExercises: 'Exercises imported: {n}',
  tgNothingToImport: 'No new personal exercises to import.',
  tgWeeks: '{n} wk',
  tgDaysPerWeek: '{n} days/wk',
  tgProgramName: 'Program name',
  tgWeekCount: 'Weeks',
  tgNotes: 'Notes',
  tgWeekTemplate: 'Weekly template',
  tgRestDayShort: 'Rest',
  tgDayTitle: 'Day title',
  tgDayTitlePlaceholder: 'Day A — upper',
  tgEstimatedMin: 'Duration, min',
  tgAddExercise: 'Add exercise',
  tgSets: 'Sets',
  tgReps: 'Reps',
  tgWeightKg: 'Weight, kg',
  tgRestSec: 'Rest, s',
  tgRpe: 'RPE',
  tgProgression: 'Progression',
  tgProgNone: 'None',
  tgProgLinearWeight: '+ weight',
  tgProgLinearReps: '+ reps',
  tgProgPercent: '+ %',
  tgStepKg: 'Step, kg',
  tgStepReps: 'Step, reps',
  tgPercent: 'Percent',
  tgEveryWeeks: 'Every N weeks',
  tgCapKg: 'Cap, kg',
  tgCapReps: 'Cap, reps',
  tgPreview: 'Load preview',
  tgWeekN: 'Week {n}',
  tgRemoveDay: 'Make it a rest day',
  tgMoveUp: 'Move up',
  tgMoveDown: 'Move down',
  tgRemove: 'Remove',
  tgProgramInvalidName: 'Enter a program name.',
  tgProgramInvalidDays: 'Add at least one day with exercises.',
  tgAssign: 'Assign',
  tgAssignTitle: 'Assign program',
  tgStartDate: 'Start date (YYYY-MM-DD)',
  tgSelectMembers: 'Members',
  tgSelectAll: 'All',
  tgAssignDone: 'Assigned to members: {n}',
  tgAssignAlready: 'already assigned',
  tgAssignSessions: '{n} sessions will be created per member.',
  tgAssignments: 'Assignments',
  tgRevoke: 'Revoke',
  tgRevokeConfirm: 'Revoke this assignment? Future planned sessions disappear for the member; completed ones stay.',
  tgReexpand: 'Update for members',
  tgReexpandHint: 'The program changed after it was assigned.',
  tgSaveFirst: 'Save the program first so the server can see it.',
  tgDeleteProgram: 'Delete program',
  tgDeleteProgramConfirm: 'Delete “{name}”? Sessions already assigned stay with members.',
  tgExerciseName: 'Exercise name',
  tgMuscleGroup: 'Muscle group',
  tgNewExercise: 'New exercise',
  tgNoExercises: 'The group exercise library is empty',
  tgPickExercise: 'Pick an exercise',
  tgDateInvalid: 'Use YYYY-MM-DD, no earlier than 14 days ago.',
  tgSetN: 'Set {n}',
  tgRestTimer: 'Rest',
  tgSkipRest: 'Skip',
  tgAddRest: '+30 s',
  tgFinish: 'Finish',
  tgSkipSession: 'Skip workout',
  tgSkipConfirm: 'Mark this workout as skipped?',
  tgFinishTitle: 'Finish workout',
  tgDurationMin: 'Duration, min',
  tgCalories: 'Calories (optional)',
  tgMemberNote: 'Note for the coach',
  tgFinishPartial: '{done} of {total} sets done — it will count as partial, without XP.',
  tgXpEstimate: '≈ +{n} XP',
  tgSessionNotFound: 'Session not found. The assignment may have been revoked.',
  tgSetDone: 'Set {n} done',
  tgSetNotDone: 'Mark set {n} done',
  tgVolume: 'Volume: {kg} kg',
  tgElapsed: 'Elapsed',
  tgCoachNote: 'Coach note',
  tgNewQuest: 'New quest',
  tgQuestTitle: 'Title',
  tgQuestMeasurable: 'Measurable goal',
  tgQuestCheckbox: 'Checklist task',
  tgMetric: 'Metric',
  tgTarget: 'Target',
  tgDueDate: 'Due date (YYYY-MM-DD)',
  tgXpReward: 'XP reward',
  tgPhotoRequired: 'Photo required',
  tgHealthMetricHint: 'Calculated from the member\'s health data. The coach sees only the total.',
  tgMarkDone: 'Mark done',
  tgUndo: 'Undo',
  tgAddPhoto: 'Add photo',
  tgPhotoAttached: 'Photo attached',
  tgPhotoLocalHint: 'The photo stays on your device only',
  tgPhotoUnavailable: 'Photo picking is not available in this build.',
  tgRecompute: 'Recalculate',
  tgAllMembers: 'All members',
  tgQuestAuto: 'Progress is tracked automatically',
  tgArchive: 'Archive',
  tgMetricSessionCount: 'Workouts count',
  tgMetricWorkoutMinutes: 'Workout minutes',
  tgMetricDistance: 'Distance',
  tgMetricVolume: 'Volume',
  tgMetricSteps: 'Steps',
  tgMetricSleep: 'Sleep',
  tgMetricWeightDelta: 'Weight change',
  tgUnitSessions: 'workouts',
  tgUnitMinutes: 'min',
  tgUnitKm: 'km',
  tgUnitKg: 'kg',
  tgUnitSteps: 'steps',
  tgUnitHours: 'h',
  tgQuestInvalid: 'Fill in title, metric and target; the due date must not be before the start.',
  tgDoneCount: 'Completed: {n}',
  tgPeriodWeek: 'Week',
  tgPeriodAll: 'All time',
  tgYou: 'You',
  tgYourPlace: 'Your place: {rank} · {xp} XP',
  tgSessionsShort: '{n} workouts',
  tgNoLeaderboard: 'Nobody has earned XP yet',
  tgPrevWeek: 'Previous week',
  tgNextWeek: 'Next week',
  tgInviteLink: 'Link',
  tgInviteByEmail: 'By email',
  tgEmail: 'Email',
  tgCreateLink: 'Create link',
  tgLinkCreated: 'The link is ready. Share it now — it cannot be shown again.',
  tgShare: 'Share',
  tgCopy: 'Copy',
  tgCopied: 'Copied',
  tgExpiresIn: 'Valid for',
  tgHours24: '24 h',
  tgDays7: '7 days',
  tgDays30: '30 days',
  tgActiveInvites: 'Active invites',
  tgInviteUses: 'Used: {uses}',
  tgUserNotFound: 'No user with this email.',
  tgMemberAdded: 'Member added.',
  tgAlreadyInGroup: 'This user is already in the group.',
  tgMakeCoach: 'Make coach',
  tgMakeMember: 'Make member',
  tgRemoveMember: 'Remove from group',
  tgRemoveMemberConfirm: 'Remove {name} from the group?',
  tgWeekXp: 'Week XP',
  tgNoMembers: 'No members yet',
  tgMemberHistory: 'Workout history',
  tgNoLogs: 'No completed workouts yet',
  tgQuestProgress: 'Quest progress',
  tgSaveNote: 'Save note',
  tgNotePlaceholder: 'Comment on this workout',
  tgPrivacyNote: 'The member\'s health data (weight, sleep, nutrition) is private and not shown here.',
  tgSelectMember: 'Select a member from the list',
  tgMemberNoteLabel: 'Member note',
  tgMinutesShort: '{n} min',
  tgOpenSession: 'Open workout',
  tgGroupBadge: 'Group',
  // ── Finance: tabbed section (finance-revamp.md) — prefix fin ──
  finTabOverview: 'Overview',
  finTabTransactions: 'Transactions',
  finTabReports: 'Reports',
  finTabBudget: 'Budget',
  finTabSubscriptions: 'Subscriptions',
  finTabAccounts: 'Accounts',
  finTabsLabel: 'Finance sections',
  finFilterPeriod: 'Period',
  finFilterCurrency: 'Currency',
  finFilterButton: 'Currency and scope',
  finPeriodPrev: 'Previous period',
  finPeriodNext: 'Next period',
  finPresetMonth: 'This month',
  finPresetPrevMonth: 'Last month',
  finPresetQuarter: 'This quarter',
  finPresetYear: 'This year',
  finPresetCustom: 'Custom period',
  finCustomFrom: 'Period start, YYYY-MM-DD',
  finCustomTo: 'Period end, YYYY-MM-DD',
  finApply: 'Apply',
  finFactTitle: 'Cash flow — actual',
  finInflow: 'Inflow',
  finOutflow: 'Outflow',
  finOpening: 'Opening',
  finClosing: 'Closing',
  finBalanceAllScopes: 'Balance includes all transactions: the scope narrows inflow and outflow only',
  finForecastTitle: 'Forecast',
  finForecast30: '30 days',
  finForecast90: '90 days',
  finForecastOn: 'On {date}: {amount}',
  finAvgVariable: 'Average variable spending: {amount} per day',
  finForecastThin: 'Not much data: less than 30 days of history, the estimate is rough',
  finForecastAllScope: 'The forecast uses all money; the scope does not affect it',
  finForecastEvents: 'Forecast events',
  finSourceSubscription: 'subscription',
  finSourceIncome: 'recurring income',
  finSourcePlanned: 'planned transaction',
  finEventVariable: 'variable spending (estimate)',
  finOverdue: 'overdue',
  finShortfallTitle: 'Balance goes negative on {date}: {amount}',
  finShortfallBiggest: 'Largest payments before that day: {list}',
  finViewForecast: 'View forecast',
  finEditSubscriptions: 'Edit subscriptions',
  finOnAccounts: 'On accounts · {currency}',
  finNoAccountsInCurrency: 'No accounts in {currency}',
  finUnassignedHint: 'Transactions without an account: {n} — assign',
  finPlannedHint: 'Planned transactions: {n}, {amount}',
  finNoData: 'No transactions in this period',
  finPnlTitle: 'P&L',
  finIncome: 'Income',
  finFixed: 'Fixed expenses',
  finVariable: 'Variable expenses',
  finNet: 'Net result',
  finSavingsRate: 'Savings rate',
  finPp: 'pp',
  finVsPrev: 'vs previous ({period})',
  finVsAvg: 'vs {n}-period average',
  finTransfersExcluded: 'Transfers between your accounts are not counted',
  finOtherCurrencies: 'Not counted (other currencies): {list}',
  finStructure: 'Spending structure',
  finCostAll: 'All',
  finCostFixed: 'Fixed',
  finCostVariable: 'Variable',
  finNoCategory: 'No category',
  finUnclassified: 'Transactions without a fixed/variable mark: {n} — counted as variable',
  finAssign: 'Assign',
  finGroupHousing: 'Housing',
  finGroupFood: 'Food',
  finGroupTransport: 'Transport',
  finGroupHealth: 'Health',
  finGroupEntertainment: 'Entertainment',
  finGroupServices: 'Services',
  finGroupEducation: 'Education',
  finGroupClothing: 'Clothing',
  finGroupPets: 'Pets',
  finGroupTaxes: 'Taxes',
  finGroupDebt: 'Debt',
  finGroupSalary: 'Salary',
  finGroupBusiness: 'Business',
  finGroupInvestments: 'Investments',
  finGroupGifts: 'Gifts',
  finGroupOther: 'Other',
  finCatGroup: 'Group',
  finCatCost: 'Kind',
  finCatMetaHint: 'Group and fixed/variable kind feed reports and the forecast',
  finArchivedAccounts: 'Archived accounts',
  finOpenBanks: 'Savings jars',
  finRecurringPayments: 'Recurring payments',
  finRecurringIncomes: 'Recurring income',
  finRiNew: 'New recurring income',
  finRiEdit: 'Recurring income',
  finRiEmpty: 'No recurring income yet',
  finRiName: 'Name',
  finRiNamePlaceholder: 'Salary',
  finRiEvery: 'Every',
  finRiNext: 'Next payment, YYYY-MM-DD',
  finRiNoAccount: 'no account',
  finRiInvalid: 'Check the name, amount and date',
  finRiArchive: 'Archive',
  finRiRestore: 'Restore',
  finRiDelete: 'Delete income',
  finRiDeleteConfirm: 'Delete recurring income "{name}"? Received transactions stay in Finance.',
  finRiSaveFailed: 'Could not save. Please try again.',
  finRiReceived: 'Received',
  finRiReceiveTitle: 'Income received',
  finRiReceiveHint: 'An income "{category}" will be added to {account}. Next payment — {date}.',
  finRiDefaultCategory: 'Other',
  finRiStale: 'This cycle was already received on another device',
  finBudgetByMonth: 'Limits by month',
  finBudgetMonthsHint: 'Monthly limits are not added up: each month is shown separately',
  finProjectAddTx: 'Add transaction',
  finProjectTxTitle: 'Project transaction',
  finProjectIncomeTitle: 'Project income',
  finProjectNoIncome: 'No income yet',
  finProjectNet: 'Income − expenses',
  finProjectNeedAccount: 'Create an account in Finance first: a transaction without an account is not part of any balance',
  finProjectSaveFailed: 'Could not save the transaction',
  finProjectUncounted: 'Not counted (other currencies): {list}',
  finProjectInvalid: 'Enter an amount greater than zero',
  // ─── hauto*: automatic health data (HealthKit / Health Connect) ───
  hautoPulseRest: 'Resting heart rate',
  hautoPulseRestNote: 'Resting heart rate for the day — from {source} or a manual entry',
  hautoPulseRestNoteManual: 'Resting heart rate for the day — from a manual entry',
  hautoPulseRestEmpty: 'No resting heart rate for today yet',
  hautoPulseAvg: 'Average heart rate',
  hautoPulseAvgNote: 'Daily average — not the resting heart rate',
  hautoSleepQuality: 'Sleep quality',
  hautoSleepQualityByDuration: 'by duration',
  hautoSleepQualityByPhases: 'by stages',
  hautoSleepNoPhases: 'The source gave no sleep stages — the score reflects duration only',
  hautoSleepPhases: 'Sleep stages',
  hautoSleepDeep: 'Deep',
  hautoSleepRem: 'REM',
  hautoSleepLight: 'Light',
  hautoSleepAwake: 'Awake',
  hautoSpo2: 'Blood oxygen (SpO₂)',
  hautoDistance: 'Distance',
  hautoBpm: 'bpm',
  hautoKm: 'km',
  hautoKg: 'kg',
  hautoKcal: 'kcal',
  hautoMin: 'min',
  hautoActiveKcal: 'Active kcal',
  hautoActiveCalories: 'Active calories',
  hautoFlights: 'Floors',
  hautoHrAvgShort: 'Avg',
  hautoHrMin: 'Min',
  hautoHrMax: 'Max',
  hautoHrRest: 'Resting',
  hautoLast24h: 'Last 24 h ({n} readings)',
  hautoWeek: '7 days',
  hautoWorkouts30: 'Workouts (30 days)',
  hautoWeightMeasuredAt: 'measured {date}',
  hautoWeightCleanup: 'Removed {n} repeated weight entries — your history is now accurate',
  hautoReadFailedBody: 'Requests to {source} failed. These numbers are not your data; check the access settings.',
  hautoNotAvailable: 'Not available',
  hautoNotAvailableIos: 'Apple Health is only available on iPhone',
  hautoNotAvailableAndroid: 'Health Connect is not installed or is out of date. Install it from Google Play so Flowi can read your data.',
  hautoNotAvailableOther: 'Automatic health data is only available in the phone app',
  hautoInstallHc: 'Install Health Connect',
  hautoConnectTitle: 'Connect {source}',
  hautoConnectBody: 'Flowi only reads data: steps, heart rate, sleep, weight, SpO₂. It never writes anything.',
  hautoOpenSettings: 'Open settings',
  hautoWip: 'This feature is still in development',
  hautoSyncing: 'Syncing with {source}',
  hautoDenied: 'No {source} access — the numbers below are your manual entries',
  hautoFailed: '{source} did not answer: this is missing data, not a zero',
  // ── Wave tails (tl*) ──
  tlEvTrainingInvite: 'Training group invitation',
  tlEvTrainingProgramAssigned: 'Training program assigned',
  tlEvTrainingSessionCompleted: 'Member completed a workout',
  tlEvTrainingQuestAssigned: 'New quest',
  tlEvTrainingQuestCompleted: 'Quest completed',
  tlEvTrainingComment: 'Coach comment',
  tlEvTrainingLeaderboardWeekly: 'Weekly leaderboard summary',
  tlEvFeedbackIncoming: 'New report in the inbox',
  tlHealthDeleteEntryTitle: 'Delete entry?',
  tlHealthDeleteEntryMsg: 'The entry will disappear from history on all devices. An automatic Health entry will not come back through sync.',
  tlTrainingStreakTitle: 'Workout still ahead',
  tlTrainingStreakBody: '{title} is planned for today — there is still time to keep your streak.',
  // invite-clients
  roleManager: 'Manager',
  inviteAccept: 'Accept',
  inviteDecline: 'Decline',
  inviteDeclineConfirmTitle: 'Decline the invitation?',
  inviteDeclineConfirmMsg: 'The project owner will be told you declined. To join later you will need a new invitation.',
  inviteAcceptedShort: 'You joined the project',
  inviteDeclinedShort: 'Invitation declined',
  inviteForEmail: 'Invitation for {email}',
  inviteUnavailableTitle: 'This invitation is no longer valid',
  inviteInvalidTitle: 'Invalid link',
  inviteWrongAccountTitle: 'Invitation is for another account',
  inviteWrongAccount: 'This invitation was sent to a different email. Sign in with the account that received it.',
  inviteReasonExpired: 'The invitation has expired. Ask the project owner for a new one.',
  inviteReasonUsedUp: 'This link has reached its usage limit. Ask for a new link.',
  inviteReasonRevoked: 'The project owner revoked this link.',
  inviteReasonCancelled: 'The project owner cancelled this invitation.',
  inviteReasonAccepted: 'This invitation has already been accepted.',
  inviteReasonDeclined: 'This invitation has already been declined.',
  inviteReasonProjectDeleted: 'The project you were invited to was deleted.',
  invitesTitle: 'Invitations',
  invitesLoadError: 'Could not load invitations.',
  invitesEmptyTitle: 'No invitations',
  invitesEmptySub: 'When someone invites you to a project, it will appear here and in notifications.',
  projectMembersEmailInvalid: 'Check the email address.',
  projectMembersInviteAlreadyPending: 'An invitation to this email was already pending — role updated and sent again.',
  projectMembersInviteNotified: 'Invitation sent to {email}. They will see it in notifications and can accept or decline.',
  projectMembersInvitePendingCreated: 'Invitation for {email} created and waiting for a reply.',
  projectMembersInviteNoAccount: 'There is no account with {email} yet. The invitation will wait: once they sign up or sign in with this email, they will see it.',
  projectMembersInviteEmailSent: 'Invitation email sent.',
  projectMembersInviteEmailFailed: 'The email could not be sent — they will see the invitation in the app.',
  projectMembersInviteEmailNotConfigured: 'No email sent: mail is not configured on the server. They will see the invitation in the app after signing in with this email.',
  projectMembersInviteEmailHint: 'They get an invitation with Accept / Decline buttons. They can create an account later.',
  projectMembersInviteEmailHintNoSmtp: 'They get the invitation in the app (notification and push) with Accept / Decline. No email is sent — mail is not configured on the server.',
  projectMembersPendingSection: 'Pending',
  projectMembersInviteSentAt: 'sent {date}',
  projectMembersInviteExpiredShort: 'expired — send again',
  projectMembersInviteNoAccountShort: 'No account yet — will see it after signing up',
  projectMembersInviteResend: 'Send again',
  projectMembersInviteResent: 'Invitation sent again',
  projectMembersInviteResendTooSoon: 'Just sent. Try again in a minute.',
  projectMembersInviteResendLimit: 'Resend limit reached. Cancel the invitation and create a new one.',
  projectMembersInviteDeliveryFailed: 'Email not delivered — send it again',
  projectMembersInviteDeliverySkipped: 'No email was sent, share the link instead',
  projectMembersInviteNotPending: 'This invitation has already been answered.',
  projectMembersInviteCancel: 'Cancel invitation',
  projectMembersInviteCancelConfirm: 'Cancel the invitation for {email}? It will disappear from their notifications.',
  // m-calendar
  calViewMonth: 'Month',
  calViewWeek: 'Week',
  calViewDay: 'Day',
  calPrevPeriod: 'Previous period',
  calNextPeriod: 'Next period',
  calFilterAll: 'All',
  calFilterPersonal: 'Personal',
  calFilterDone: 'Completed',
  calFilterMine: 'Only mine',
  calAllDay: 'All day',
  calMore: 'More',
  calCreateAt: 'Create at',
  calCreateTitle: 'Create',
  calCreateMeeting: 'Meeting',
  calCreateMeetingHint: 'An event with a time and duration',
  calCreateTask: 'Task',
  calCreateTaskHint: 'Due on this day',
  calAddToDay: 'Add to this day',
  calNothingPlanned: 'Nothing planned',
  calNothingPlannedHint: 'Tap “+” to add a meeting or a task',
  calSectionSprints: 'Sprints',
  calSectionDeadlines: 'Deadlines',
  calSectionMeetings: 'Meetings',
  calSprintA11y: 'Sprint #',
  calA11yTask: 'Task',
  calA11yTasks: 'tasks',
  calA11yMeetings: 'meetings',
  calA11ySprints: 'more sprints',
  calRecordAudio: 'Record meeting audio',
  calUndatedSprints: 'Sprints without dates:',
  calUndatedSprintsHint: 'set the sprint dates to see it on the calendar',
  calDeleteMeetingTitle: 'Delete meeting?',
  calDeleteMeetingBody: 'This cannot be undone.',
  calRecPkgTitle: 'Package required',
  calRecPkgBody: 'Install it: npx expo install expo-av',
  calRecNoPermTitle: 'No permission',
  calRecNoPermBody: 'Allow microphone access in Settings.',
  calRecErrorTitle: 'Recording error',
  calRecDeleteTitle: 'Delete recording?',
  calRecRecording: 'Recording...',
  calRecAudio: 'Audio recording',
  calRecStop: 'Stop',
  calRecStart: 'Start recording',
  gcalSyncErrorTitle: 'Sync error',
  gcalOfflineTitle: 'Offline',
  gcalOfflineBody: 'Not available in offline mode',
  gcalConnectErrorTitle: 'Connection error',
  gcalDisconnectTitle: 'Disconnect Google Calendar?',
  gcalDisconnectBody: 'Meetings stay in Flowi; Google access will be revoked.',
  gcalDisconnect: 'Disconnect',
  gcalConnected: 'Connected',
  gcalConnectHint: 'Connect Google to sync meetings both ways: Flowi changes go to Google right away, Google changes come in every 15 minutes.',
  gcalConnectGoogle: 'Connect Google',
  gcalLastSync: 'Last sync',
  gcalSyncNow: 'Sync now',
  gcalNotConfigured: 'Not configured by the administrator yet',
  gcalTwoWayHint: 'Meetings sync both ways',
  gcalChecking: 'Checking connection…',
  gcalGoogleAccount: 'Google account',
  gcalStateDraft: 'Choose calendars',
  gcalStateActive: 'Syncing',
  gcalStateRetry: 'Retrying sync',
  gcalStateAttention: 'Needs attention',
  gcalStateDisconnected: 'Disconnected',
  gcalNeverSynced: 'not yet',
  gcalImportFrom: 'Import',
  gcalExportTo: 'Export',
  gcalNoExport: 'not exported',
  gcalCalendars: 'Calendars',
  gcalChooseCalendars: 'Choose calendars',
  gcalCalendarsHint: 'Meetings are imported from every checked calendar. New Flowi meetings go to one export calendar.',
  gcalNoCalendars: 'This account has no calendars.',
  gcalPrimary: 'Primary',
  gcalReadOnly: 'Read-only',
  gcalExportHere: 'Export here',
  gcalDontExport: 'Do not export Flowi meetings to Google',
  gcalSaveSelection: 'Save selection',
  gcalSavedCalendars: 'Calendars saved. The first sync is running in the background.',
  gcalSyncQueued: 'Sync started.',
  gcalSyncFresh: 'Just synced.',
  gcalConflicts: 'Conflicts · {n}',
  gcalConflictsTitle: 'Sync conflicts',
  gcalConflictsHint: 'The meeting changed both in Flowi and in Google. Choose which version to keep.',
  gcalNoConflicts: 'No conflicts.',
  gcalKeepFlowi: 'Keep Flowi version',
  gcalTakeGoogle: 'Take Google version',
  gcalFieldTitle: 'Title',
  gcalFieldTime: 'Time',
  gcalFieldDescription: 'Description',
  gcalFieldLocation: 'Location',
  gcalFieldRecurrence: 'Recurrence',
  gcalFieldCancelled: 'Deletion',
  gcalYes: 'Yes',
  gcalNo: 'No',
  gcalAllDay: 'all day',
  gcalMinutes: '{n} min',
  gcalTrash: 'Trash · {n}',
  gcalTrashHint: 'Deleted meetings. Restoring also brings the Google event back.',
  gcalDeletedInGoogle: 'Deleted in Google',
  gcalDeletedDuplicate: 'Duplicate',
  gcalDeletedInFlowi: 'Deleted in Flowi',
  gcalRestore: 'Restore',
  gcalRestored: 'Meeting restored.',
  gcalConnectedNotice: 'Google Calendar connected.',
  gcalCancelledNotice: 'Google connection cancelled.',
  gcalDisconnectedNotice: 'Google Calendar disconnected. Meetings stay in Flowi.',
  gcalUntitled: 'Untitled',
  gcalCardTitle: 'Google Calendar · meetings',
  // m-card
  cardTabMain: 'Main',
  cardTabDetails: 'Details',
  cardTabTeam: 'Team',
  cardTabActivity: 'Activity',
  cardRenameHint: 'Tap to rename',
  cardDescPlaceholder: 'Add a description',
  cardNotSet: 'Not set',
  cardDone: 'Done',
  cardSelectedCount: '{n} selected',
  cardClearDate: 'Clear date',
  cardDeadlineTime: 'Time',
  cardDeadlineAddTime: 'Add time',
  cardDeadlineNoTime: 'No time',
  cardDeadlineApplyTime: 'Apply',
  cardDeadlineNoTimeHint: 'No time set — we will remind you it is overdue at 9:00 the next day',
  cardDeadlineTimeHint: 'We will remind you a day before and at the deadline',
  cardPriorityHint: 'P0 is the highest, P5 the lowest',
  cardHourShort: 'h',
  cardMinShort: 'min',
  cardStartDate: 'Start date',
  cardCreated: 'Created',
  cardRepeat: 'Repeat',
  cardRepeatNone: 'Doesn\'t repeat',
  cardRepeatOff: 'Turn off',
  cardRepeatDaily: 'Daily',
  cardRepeatWeekly: 'Weekly',
  cardRepeatMonthly: 'Monthly',
  cardRepeatYearly: 'Yearly',
  cardRepeatEvery: 'Every',
  cardRepeatEnds: 'Ends',
  cardRepeatNever: 'Never',
  cardRepeatUntil: 'Until',
  cardRepeatNeedsDeadline: 'Repeating starts once the task has a deadline',
  cardUnitDays: 'days',
  cardUnitWeeks: 'weeks',
  cardUnitMonths: 'months',
  cardUnitYears: 'years',
  cardQuickPlaceholder: 'What needs to be done?',
  cardTitleRequired: 'Enter a task title',
  cardMore: 'More details',
  cardMoreHint: 'Creates the task and opens its full card',
  cardTeamResponsibility: 'Responsibility',
  cardTeamReview: 'Review',
  cardTeamReviewRequired: 'Review required',
  cardTeamReviewer: 'Reviewer',
  cardTeamObstacles: 'Blockers and dependencies',
  cardTeamBlocked: 'Blocked',
  cardTeamBlockReason: 'Reason for the blocker',
  cardTeamBlockedBy: 'Waiting on',
  cardTeamDependencies: 'Depends on',
  cardTeamDepWarn: 'Not finished yet: {title}. You can still start.',
  cardTeamResult: 'Result',
  cardTeamRequiredResult: 'Required result',
  cardTeamReqSummary: 'Summary',
  cardTeamReqLink: 'Link',
  cardTeamReqFile: 'File',
  cardTeamResultSummary: 'Describe the result…',
  cardTeamResultLinks: 'Result links (one per line)',
  cardTeamTake: 'Take it',
  cardTeamStart: 'Start work',
  cardTeamSubmitReview: 'Submit for review',
  cardTeamComplete: 'Complete task',
  cardTeamRecall: 'Withdraw from review',
  cardTeamApprove: 'Approve result',
  cardTeamReturn: 'Request changes',
  cardTeamReopen: 'Reopen',
  cardTeamFeedback: 'What needs to change',
  cardTeamNeedsReviewer: 'The reviewer is no longer available. Your result is saved; a project lead needs to assign a replacement.',
  cardTeamPending: 'Waiting for review',
  cardTeamApproved: 'Result approved',
  cardTeamChangesRequested: 'Changes requested',
  cardTeamRemarks: 'Remarks',
  cardTeamErrBlockReason: 'Explain the blocker — it isn\'t saved without a reason.',
  cardTeamErrFeedback: 'Explain what needs to change.',
  cardTeamLoadUnknown: 'Assignee availability not set',
  cardTeamLoadLeft: 'Free this week: {h} h',
  cardTeamOverload: 'Overloaded — check the deadlines',
  // m-scaffold
  navSidebarExpand: 'Expand sidebar',
  navSidebarCollapse: 'Collapse sidebar',
  // m-screens-b
  discussionsSelectHint: 'Select a discussion on the left to open it here',
  // m-tasks
  tasksOpenCalendarHint: 'Opens the calendar with deadlines, meetings and sprints',
  projectNoTasksInGroup: 'Nothing here yet',
  todayPaneActivity: 'Day activity',
  todayPaneTracked: 'Tracked',
  todayPaneNoTracked: 'No time tracked yet today — start a task or meeting timer',
  dayActEditTitle: 'Session',
  dayActStart: 'Start',
  dayActEnd: 'End',
  dayActDateLabel: 'Date (YYYY-MM-DD)',
  dayActTimeLabel: 'Time (HH:MM)',
  dayActDuration: 'Duration',
  dayActDelete: 'Delete session',
  dayActDeleteConfirm: 'Delete this session? The time disappears from the chart and Time screens.',
  dayActDeleteYes: 'Yes, delete',
  dayActErrInvalid: 'Check the date and time',
  dayActErrOrder: 'End must be after start',
  dayActErrFuture: 'End cannot be in the future',
  dayActErrSave: 'Could not save. Please try again.',
  dayActRunningTitle: 'Timer running',
  dayActRunningHint: 'A running session cannot be edited here — stop the timer first.',
  dayActStopTimer: 'Stop timer',
  dayActClear: 'Clear interval',
  dayActClearHint: 'Removes tracked time in this interval of the day: sessions inside are deleted, those on the edges are trimmed.',
  dayActClearFrom: 'From (HH:MM)',
  dayActClearTo: 'To (HH:MM)',
  dayActClearPreset8: 'until 08:00',
  dayActClearPresetNow: 'until now',
  dayActClearSummary: 'Sessions changed: {n}, removed {time}',
  dayActClearNone: 'No finished sessions in this interval',
  dayActClearErrRange: 'Interval start must be before its end',
  dayActClearApply: 'Clear',
  dayActBlockEditable: 'tap to edit',
  dayActBlockRunning: 'timer running, stop it first',
  todayPaneNow: 'Now',
  todayPaneMeetings: 'Today\'s meetings',
  todayPaneNoMeetings: 'No meetings today',
  todayPaneOpenCalendar: 'Open calendar',
  // time
  timeStartTimerTitle: 'Start a timer',
  timeStartTimerSearch: 'Find a task',
  timeStartTimerA11y: 'Start timer: {task}',
  timeStartTimerNothingFound: 'Nothing found',
  timeStartTimerNoTasks: 'No open tasks',
  timeStartTimerMore: '{count} more — refine the search',
  timeStartTimerMeetingHint: 'Meeting timers start from the meeting card in the calendar.',
  timeStartTimerFailed: 'Couldn\'t start the timer. Please try again.',
  timeNothingRunning: 'Nothing is running',
  timeMoreFilters: 'More filters',
  // ── area: m-finance ──
  finTabMore: 'More',
  finMoreSections: 'More finance sections',
  finTodayDue: 'Due today',
  finShowOperations: 'Show transactions',
  finAccountFilterChip: 'Account: {name}',
  finPeriodFlow: 'Period turnover',
  finBalances: 'Balances',
  finOpenAccounts: 'All accounts',
  // ── end area: m-finance ──
  // ── area: m-calendar ──
  calSearch: 'Search calendar',
  calSearchPlaceholder: 'Meetings and tasks',
  calSearchHint: 'Find meetings (past ones too) and tasks with a deadline by title, notes or location',
  calSearchEmpty: 'Nothing found',
  calSearchClear: 'Clear search',
  calSearchUpcoming: 'Upcoming',
  calSearchPast: 'History',
  calJoin: 'Join',
  mtgReschedule: 'Reschedule',
  mtgReschedulePlus30: '+30 min',
  mtgReschedulePlus60: '+1 hr',
  mtgRescheduleTomorrow: 'Tomorrow, same time',
  mtgRescheduleNextWeek: 'Next week',
  mtgRescheduleOther: 'Other date…',
  mtgRescheduleOnlyThis: 'Only this occurrence of the series moves',
  mtgRescheduledTo: 'Moved: {when}',
  mtgTime: 'Time',
  mtgNoTime: 'No time',
  mtgDuration: 'Duration',
  mtgDurationCustom: 'Custom',
  calDragHint: 'Long-press and drag to move',
  calProjectAdd: 'Add to project calendar',
  // ── end area: m-calendar ──
  // ── area: m-tasks ──
  taskToggleDoneA11y: 'Mark as done: {title}',
  subtaskMoveUp: 'Move up',
  subtaskMoveDown: 'Move down',
  subtaskRemoveReminder: 'Delete reminder',
  taskWatch: 'Watch',
  taskUnwatch: 'Unwatch',
  taskCardDiscussions: 'Discussions',
  taskMovedToProject: 'Task moved to “{project}”',
  projectViewList: 'View: list',
  projectViewBoard: 'View: board',
  projectTasksMine: 'Assigned to me only',
  projectTasksMenu: 'Task actions',
  projectTasksSearch: 'Search tasks',
  projectBoardShowAll: 'All column tasks — in the list',
  projectBoardChangeStatusA11y: 'Change status',
  projectHomePage: 'Start page',
  projectHomeMyWork: 'Open on “My work”',
  projectHomeOverview: 'Open on “Overview”',
  projectAllTasks: 'All project tasks',
  projectWorkMenu: 'Actions',
  // ── end area: m-tasks ──
  // ── area: m-misc ──
  inviteAlreadyMemberTitle: 'You are already in this project',
  inviteAlreadyMemberMsg: 'No need to join again — the project is already in your list.',
  inviteAlreadyMemberRole: 'Your role: {role}',
  projectMembersUsesLeftOne: '{n} use left',
  projectMembersUsesLeftFew: '{n} uses left',
  projectMembersUsesLeftMany: '{n} uses left',
  projectMembersUsedOne: 'Used {n} time',
  projectMembersUsedFew: 'Used {n} times',
  projectMembersUsedMany: 'Used {n} times',
  // ── end area: m-misc ──
  // ── area: m-audit-p2 ──
  finTxTypeLabel: 'Transaction type',
  taskToggleUndoneA11y: 'Mark as not done: {title}',
  subPayNow: 'Pay',
  subNotifOverdueBodyPay: '{name}: {amount}. Tap “Pay” once paid.',
  // ── end area: m-audit-p2 ──
  // ── area: m-clients ──
  navClients: 'Clients',
  clientsUi: {
    title: 'Clients',
    newClient: 'New client',
    editClient: 'Edit client',
    searchPlaceholder: 'Search clients',
    empty: 'No clients yet',
    emptyCaption: 'Keep a client\'s contacts, requisites, projects and meetings in one place.',
    noMatch: 'Nothing found',
    loadFailed: 'Couldn\'t read clients',
    filterAll: 'All',
    filterActive: 'Active',
    filterPotential: 'Potential',
    filterArchived: 'Archive',
    statusActive: 'Active',
    statusPotential: 'Potential',
    statusArchived: 'Archived',
    name: 'Name',
    namePlaceholder: 'Client or company name',
    color: 'Color',
    status: 'Status',
    website: 'Website',
    address: 'Address',
    links: 'Links',
    linksHint: 'One per line',
    tags: 'Tags',
    tagsHint: 'Comma-separated',
    contacts: 'Contacts',
    addContact: 'Add contact',
    removeContact: 'Remove contact',
    contactName: 'Name',
    contactRole: 'Role',
    phone: 'Phone',
    email: 'Email',
    telegram: 'Telegram',
    call: 'Call',
    writeEmail: 'Send email',
    openTelegram: 'Open Telegram',
    openLink: 'Open link',
    requisites: 'Requisites',
    legalName: 'Legal name',
    edrpou: 'EDRPOU',
    ipn: 'Tax ID',
    iban: 'IBAN',
    bank: 'Bank',
    legalAddress: 'Legal address',
    copyAll: 'Copy all',
    copied: 'Copied',
    projects: 'Projects',
    meetings: 'Meetings',
    finances: 'Finances',
    income: 'Income',
    expense: 'Expenses',
    openTasks: 'Open tasks',
    notes: 'Notes',
    addNote: 'New note',
    noteTitle: 'Title',
    noteBody: 'Note text',
    noProjects: 'No projects yet — link the client in project settings',
    noMeetings: 'No meetings',
    noFinances: 'No transactions',
    noTasks: 'No open tasks',
    noNotes: 'No notes',
    showMore: 'Show {n} more',
    archive: 'Archive',
    unarchive: 'Restore from archive',
    delete: 'Delete client',
    deleteTitle: 'Delete client?',
    deleteBody: 'Projects, meetings, transactions and notes stay, but no longer show in the client card.',
    notFound: 'Client not found',
    field: 'Client',
    none: 'No client',
    fromProject: 'Client comes from the project',
    projectClientHint: 'Only you see the client — project members don\'t.',
    nameRequired: 'Enter a name',
    saveFailed: 'Couldn\'t save',
    noContacts: 'No contacts',
    noRequisites: 'No requisites',
    details: 'Details',
  },
  // ── end area: m-clients ──
  // ── area: wf-1007 ──
  healthTabBodyShort: 'Body',
  menu: {
    tabsLabel: 'Menu sections',
    switchSpace: 'Switch menu group',
    spacesTitle: 'Menu groups',
    dayDishes: 'Dishes: {n}',
    dayEmpty: 'Nothing planned',
  },
  settingsHub: {
    sectionLookNotify: 'Appearance & notifications',
    serverTransfer: 'Server transfer',
    profileGuest: 'You\'re not signed in',
  },
  // ── end area: wf-1007 ──
  // ── area: project-team-ui ──
  projectAppearance: {
    title: 'Project appearance', colorA11y: 'Colour {hex}', hexSuffix: 'HEX', spectrumSuffix: 'spectrum', markLabel: 'Project marker',
    lightTheme: 'Light theme', darkTheme: 'Dark theme', background: 'Background', surface: 'Surfaces', accent: 'Accent',
    reset: 'Restore Flowi palettes', save: 'Save appearance', invalidColor: 'Enter a colour as #RRGGBB', saved: 'Appearance saved',
  },
  teamResultFiles: {
    title: 'Result files', open: 'Open file {n}', remove: 'Remove file', add: 'Add file up to 1 MB',
    tooBig: 'Maximum 1 MB. For a larger file, add a link.',
  },
  teamOffline: {
    pending: 'Some changes are waiting to sync.', conflict: 'A teammate changed “{title}”. Showing the server version.', recordFallback: 'record',
    fieldTitle: 'Title', fieldDescription: 'Description', fieldComment: 'Comment', fieldResult: 'Result',
    fieldDeadline: 'Deadline', fieldPriority: 'Priority', rejected: 'Change not applied: {detail}', rejectedFallback: 'check your permissions and the task state',
    rejectedTitle: 'Changes not applied: {n}', rejectedMore: 'and {n} more', rejectedDismiss: 'Dismiss',
  },
  // ── end area: project-team-ui ──
  // ── area: integrations-errors ──
  integrationErrors: {
    invalid_request_body: 'Invalid request. Refresh the page and try again.',
    invalid_provider: 'Choose a service from the list.',
    invalid_credentials: 'Access details have an invalid format.',
    missing_credentials: 'Fill in all access fields.',
    invalid_provider_host: 'Invalid service address. Enter your workspace address, e.g. {example}.',
    provider_host_unavailable: 'Service address not found. Check the spelling.',
    access_denied: 'The service denied access. Check the key or token.',
    provider_rejected: 'The service rejected the request. Check the address and API key.',
    provider_unavailable: 'The service is temporarily unavailable. Try again later.',
    rate_limited: 'Too many requests to the service. Try again in a few minutes.',
    invalid_provider_response: 'The service returned an unexpected response. Try again later.',
    encryption_not_configured: 'Secure credential storage is not configured by the administrator yet.',
    oauth_not_configured: 'Google Calendar connection is not configured by the administrator yet.',
    credentials_unavailable: 'Access details are unavailable. Reconnect the service.',
    different_source_host: 'You can only reconnect to the same service workspace.',
    use_google_oauth: 'Reconnect Google Calendar by signing in with Google.',
    invalid_connection: 'Connection not found. Refresh the page.',
    invalid_source: 'The source is unavailable. Refresh the source list.',
    calendar_read_only: 'This calendar is read-only.',
    calendar_already_connected: 'This calendar is already linked to another connection. Disconnect it first.',
    status_mapping_required: 'Map all statuses before previewing.',
    external_user_required: 'For “Only mine”, enter your user ID in the source service.',
    invalid_status_target: 'A selected status does not exist in the source.',
    invalid_field_target: 'A selected field does not exist in the source.',
    unknown_project_member: 'An assignee is mapped to someone outside the project.',
    invalid_configuration: 'Check the synchronization rules.',
    invalid_mapping: 'Check the synchronization rules.',
    invalid_scope: 'Check the synchronization rules.',
    invalid_exports: 'Check the synchronization rules.',
    invalid_period: 'The period must be between 0 and 3650 days.',
    invalid_timezone: 'Unknown time zone.',
    preview_required: 'Confirm a source preview first.',
    preview_expired: 'The preview is outdated. Refresh it.',
    disconnected: 'The connection is disconnected. Reconnect it.',
    connection_owner_access_lost: 'The responsible person lost project access. A new connection is required.',
    transition_unavailable: 'The external service does not allow this status transition.',
    calendar_scheduling_requires_provider: 'Edit this event with attendees in the source calendar.',
    conflict_changed: 'External data changed again. Refresh the sync.',
    task_deadline_authoritative: 'The task sets the deadline. Restore the calendar event date.',
    invalid_resolution: 'Choose how to resolve the conflict.',
    conflicts_pending: 'Sync pending changes first',
    invalid_oauth_state: 'Authorization session expired — try again',
    not_connected: 'Google Calendar is not connected.',
    calendars_required: 'Choose calendars to sync.',
    reauth_required: 'Google access expired. Connect Google again.',
    invalid_return_to: 'Could not start Google sign-in. Refresh the page and try again.',
    invalid_selection: 'Check the calendar selection.',
    too_many_calendars: 'You can choose up to 20 calendars.',
    not_linked: 'This meeting is not linked to Google Calendar.',
    integration_metadata_read_only: 'Only the server changes Google link data. Refresh and try again.',
    integration_internal_error: 'Integration server error. Try again later.',
    generic: 'The integration action failed. Try again.',
    attention: 'Check the connection.',
    ws_user_not_mapped: 'Your profile is not mapped to Worksection — contact the integration owner.',
    ws_owner_not_mapped: 'Pick yourself in the Worksection people list to enable projects.',
    ws_assignee_not_mapped: 'This assignee is not mapped to Worksection.',
    ws_person_taken: 'This Flowi user is already mapped to another WS person.',
    ws_project_already_bound: 'This project is already linked to another source.',
    ws_parent_not_linked: 'The parent task is not linked to Worksection yet.',
    ws_local_only_immutable: '“Flowi only” cannot be changed after creation.',
    ws_comment_add_only: 'Comments on Worksection tasks can only be added.',
    ws_create_ambiguous: 'Could not uniquely find the created task in WS. Check it in Worksection.',
    ws_payload_too_large: 'The text is too long for the WS API.',
    ws_webhook_unavailable: 'Instant updates unavailable — polling every 15 min.',
    ws_webhook_failed: 'Could not register the webhook in Worksection.',
    imtechhub_rotation_pending: 'Secret rotation is not finished yet.',
    imtechhub_project_forbidden: 'Only the owner of both projects can change the project.',
    ws_binding_project_fixed: 'It can be re-enabled only into the same Flowi project.',
    ws_task_already_linked: 'This Worksection task is already linked to another Flowi task.',
    access_lost: 'Google access was lost. Please reconnect the account.',
    not_configured: 'The integration is not configured yet.',
    ws_project_owner_required: 'You can bind only a project you own.',
    sync_busy: 'Sync is already running. Try again in a minute.',
    source_too_large: 'The Worksection project is too large to import.',
    imtechhub_api_key_required: 'A new hub address needs its own ihk_ key.',
    invalid_api_key: 'The hub key must start with ihk_.',
    invalid_api_url: 'Use an https hub address without login or parameters.',
    imtechhub_not_rotating: 'No secret rotation is in progress.',
    not_ws_task: 'The task is not linked to Worksection.',
    ws_mirror_account_personal: 'A Worksection account is connected without a project — enable projects separately on the Worksection card.',
    use_worksection_projects: 'Worksection projects are enabled on the Worksection card under Integrations.',
    invalid_display: 'Invalid display settings — reload and try again.',
    invalid_target: 'Choose where to bind: a new project or an existing Flowi project.',
    unknown_ws_person: 'This person is no longer in Worksection — refresh the people list.',
    not_ws_mirror: 'This connection is not a Worksection mirror.',
    invalid_state: 'Unknown Worksection queue filter.',
    outbox_delivered: 'Already delivered to Worksection.',
    invalid_people: 'Invalid people mapping — refresh the list and try again.',
    unknown_project: 'Project not found.',
    forbidden: 'You don’t have permission for this action.',
    not_found: 'Not found — it may have been deleted.',
    gone: 'The item was deleted in the external service.',
    remote_conflict: 'The external service rejected the change due to a conflict — try again.',
    response_too_large: 'The external service response is too large.',
    pagination_incomplete: 'Could not read the full list from the external service — will retry later.',
    invalid_outbox_op: 'Unknown queue operation — contact support.',
  },
  integrationForm: { connectionLabel: 'Connection name', connectionLabelPlaceholder: 'For example, product team' },
  // ── end area: integrations-errors ──
  taskGroups: {
    title: 'Task groups',
    newGroup: 'New group',
    emptyHint: 'Group tasks to start timers and complete them together. You can also add tasks from the list: long-press → “To group”.',
    startAll: 'Start timer for all tasks in the group',
    stopAll: 'Stop the group timers',
    doneAll: 'Mark all tasks in the group done',
    restoreAll: 'Return all tasks in the group to work',
    settings: 'Group settings',
    running: '{n} running',
    removeFromGroup: 'Remove “{title}” from the group',
    startTimer: 'Start timer “{title}”',
    stopTimer: 'Stop timer “{title}”',
    allDone: 'All tasks are done',
    emptyGroup: 'No tasks in this group yet — add them in settings',
    editorNew: 'New task group',
    syncHint: 'Groups sync across your devices',
    name: 'Name',
    namePlaceholder: 'E.g. “Morning routine” or “Client A”',
    nameRequired: 'Enter a group name',
    color: 'Color',
    behaviour: 'Behaviour',
    stopOthers: '“Start all” stops timers of other tasks',
    stopOthersHint: 'So time isn’t tracked in parallel on work outside the group',
    hideDone: 'Hide done tasks in the expanded group',
    tasks: 'Group tasks',
    fromPeriod: 'from “{period}”',
    selectedCount: 'Selected: {n}',
    search: 'Search tasks',
    nothingFound: 'Nothing found',
    noFree: 'No free tasks in “{period}”',
    create: 'Create',
    save: 'Save',
    delete: 'Delete group',
    deleteTitle: 'Delete group “{name}”?',
    deleteBody: 'The tasks stay — only the group is removed.',
    toGroup: 'To group',
    pickGroup: 'Add to group',
    allInGroups: 'All tasks of this period are in the groups above',
    skipped: '“{name}”: skipped {n} — no rights to the task',
    expand: 'Expand group “{name}”',
    collapse: 'Collapse group “{name}”',
    manage: 'Groups ({n})',
    manageTitle: 'All groups',
    manageSub: 'Tasks: {n} · in period: {p}',
    noneInPeriod: 'No groups with tasks for “{period}” — all groups are under “Groups”',
    outsidePeriod: '{n} more outside the period',
    hideOutside: 'Hide tasks outside the period',
    menu: 'Group “{name}” actions',
    doneAllShort: 'Complete all',
    restoreAllShort: 'Restore',
    addTasks: 'Add tasks',
    copy: 'Copy',
    settingsShort: 'Settings',
    copied: 'Group copied',
    toGroupSingle: 'To group…',
    deleteNamed: 'Delete group “{name}”',
    inGroup: 'Currently in this group',
    stopAllShort: 'Stop all',
    progressA11y: '{done} of {total} done',
  },
  // ── area: integrations-hub (worksection-2way §13) ──
  integrationsHub: {
    title: 'Integrations',
    cardWorksection: 'Worksection',
    cardGoogle: 'Google Calendar',
    cardImtechhub: 'IMtechHub',
    otherServices: 'Other services',
    wsKeyHost: 'Worksection address',
    wsKeyKey: 'Admin API key',
    wsConnect: 'Connect',
    wsConnectOwn: 'Connect your own Worksection account',
    wsReenableFixed: 'Re-enabling goes into the same Flowi project: {name}',
    wsProjects: 'Worksection projects',
    wsEnable: 'Enable',
    wsDisable: 'Disable',
    wsTargetNew: 'New project (name from WS)',
    wsTargetExisting: 'Existing project',
    wsPreviewCount: 'Tasks to import: {count}',
    wsLocalTasksKept: '{count} local tasks stay in Flowi only',
    wsConfirm: 'Confirm',
    wsPeople: 'People',
    wsPeopleAuto: 'auto',
    wsPeopleManual: 'manual',
    wsPeopleUnmatched: 'not found',
    wsPeopleRefresh: 'Refresh people',
    wsDisplay: 'Display',
    wsFilterAll: 'All tasks',
    wsFilterMine: 'Only mine',
    wsDefaultView: 'Default view',
    wsViewList: 'List',
    wsViewKanban: 'Board',
    wsViewTimeline: 'Timeline',
    wsShowInTasks: 'Show in Tasks',
    wsShowInHome: 'Show on Home',
    wsShowInCalendar: 'Show in Calendar',
    wsCardFields: 'Card fields',
    wsWebhookActive: 'Instant updates on',
    wsWebhookUnavailable: 'Instant updates unavailable — syncing every 15 min',
    wsWebhookFailed: 'Could not enable instant updates — syncing every 15 min',
    wsOutboxDead: 'Not sent to WS',
    wsRetry: 'Retry',
    wsBadge: 'WS',
    wsOpenInWs: 'Open in WS',
    wsLockedHint: 'Edited in Worksection',
    wsTimeLocalHint: 'Time is Flowi-only',
    wsPriorityRaw: 'WS: {value}',
    wsReadOnlyUnmapped: 'View only — profile not mapped to WS',
    wsLocalOnly: 'Flowi only',
    wsLocalOnlyFixed: 'The task will not be sent to Worksection. Cannot be changed after creation.',
    wsSending: 'Sending to WS…',
    wsAddSubtaskWs: 'Add subtask in WS',
    wsChecklistAsComment: 'The new item goes to WS as a checklist comment',
    wsComplete: 'Complete',
    wsUnlink: 'Unlink from WS',
    wsUnlinkConfirm: 'The task becomes a regular Flowi task and stops syncing. It stays in Worksection.',
    wsDeletedBadge: 'Deleted in WS',
    wsBulkSkipped: 'WS tasks skipped: {count}',
    wsConflict: 'Conflict with WS',
    wsConflictLocal: 'In Flowi: {value}',
    wsConflictRemote: 'In WS: {value}',
    ihStatus: 'Status',
    ihProject: 'Flowi project',
    ihProjectAuthorNote: 'Hub records are authored by the owner of the chosen project.',
    ihWebhookUrl: 'Webhook URL',
    ihCopy: 'Copy',
    ihApiKey: 'New ihk_… key',
    ihRecentEvents: 'Recent events',
    ihRejections: 'Rejected requests',
    ihOutbox: 'Queue',
    ihRotate: 'Rotate secret',
    ihRotateHint: 'Copy the new secret and paste it into the hub WebhookEndpoint. It is shown only once.',
    ihRotateWindow: 'Both secrets are valid until {date}',
    ihRotateFinish: 'Finish rotation',
    ihRotateCancel: 'Cancel rotation',
    ihFromEnv: 'from env',
    ihOldLinks: 'Links to the previous project: {count}. Their events are not applied.',
    gcalSetupGuide: 'Google Calendar setup guide',
    subtitle: 'Worksection, Google Calendar and IMtechHub in one place',
    wsLabel: 'Connection name',
    wsKeyHint: 'The key is stored encrypted on the server.',
    wsReadOnlyCard: 'The Worksection account owner manages this connection.',
    wsMirroredProjects: 'Your Worksection projects',
    wsNoProjects: 'No Worksection projects available.',
    wsCounts: 'Tasks: {linked} · conflicts: {conflicts} · queued: {pending} · failed: {dead}',
    wsPreview: 'Preview',
    wsPreviewTruncated: 'Showing the first 100.',
    wsUnmatchedPeople: 'Unmapped people: {names}',
    wsPickProject: 'Choose a project you own',
    wsNoOwnedProjects: 'No unbound projects you own.',
    wsEnabledNotice: 'Project enabled. Tasks created: {count}.',
    wsDisableConfirm: 'Disable syncing this project? Tasks stay in Flowi.',
    wsReconnect: 'Replace key',
    wsDisconnect: 'Disconnect account',
    wsDisconnectConfirm: 'Syncing of all projects will stop. Tasks stay in Flowi.',
    wsPersonNone: 'Not mapped',
    wsOwnerNotMapped: 'Pick yourself in the people list to enable projects.',
    wsConflictsTitle: 'Conflicts',
    wsConflictApply: 'Apply',
    wsFieldTitle: 'Title',
    wsFieldDeadline: 'Deadline',
    wsFieldPriority: 'Priority',
    wsFieldAssignee: 'Assignee',
    wsFieldStatus: 'Status',
    wsFieldExternalPriority: 'WS priority',
    wsFieldWsLink: 'WS link',
    wsChecklist: 'Worksection checklist',
    wsChecklistPlaceholder: 'New checklist item',
    wsChecklistSent: 'Item sent to WS as a comment',
    wsUnlinked: 'Task unlinked from WS',
    wsCompleteHint: 'The task will be completed in Worksection too.',
    wsShortcut: 'Worksection integration',
    wsCreateToWs: 'The task will also be created in Worksection.',
    wsCreateLocalForced: 'The task stays in Flowi only — your profile is not mapped to WS.',
    wsMoveToWs: 'The moved task is sent to Worksection if it was created after the project was connected; older tasks stay in Flowi only.',
    wsDeleteBlocked: 'Worksection tasks can’t be deleted from Flowi. Complete or unlink it.',
    wsStartLocked: 'Change the start date of a WS task in Worksection.',
    ihUnavailable: 'IMtechHub settings are available to members of the configured project.',
    ihConfigured: 'Configured',
    ihNotConfigured: 'Not configured',
    ihApiUrl: 'Hub API URL',
    ihSave: 'Save',
    ihNextSecret: 'New secret',
    ihNone: 'Nothing yet',
    ihOutboxCounts: 'Queued: {pending} · failed: {dead}',
    ihCopied: 'Copied',
    ihKeySet: 'Key saved',
  },
  // ── end area: integrations-hub ──
  // ── area: watch-devices ──
  devicesTitle: 'Devices & sessions',
  devicesRow: 'Devices & sessions',
  devicesThisDevice: 'This device',
  devicesKindMobile: 'Phone',
  devicesKindWeb: 'Browser',
  devicesKindWatch: 'Apple Watch',
  devicesKindOther: 'Other device',
  devicesLastSeen: 'Last active: {when}',
  devicesRevoke: 'End session',
  devicesRevokeConfirmTitle: 'End this session?',
  devicesRevokeConfirmBody: '“{name}” will be signed out.',
  devicesLegacyNote: 'Older sign-ins aren’t listed — use “Sign out of all devices”.',
  devicesEmpty: 'No active sessions',
  devicesLoadError: 'Couldn’t load sessions',
  devicesRevokeError: 'Couldn’t end the session. Please try again.',
  devicesSessionGone: 'This session has already ended.',
  watchSectionTitle: 'Apple Watch',
  watchConnect: 'Connect Apple Watch',
  watchReconnect: 'Reconnect',
  watchConnected: 'Connected',
  watchNotPaired: 'No paired watch',
  watchAppNotInstalled: 'Install Flowi on your watch',
  watchDisconnected: 'Watch session ended',
  watchConnectError: 'Couldn’t connect the watch',
  timerNotifChannel: 'Timer',
  timerNotifStop: 'Stop',
  timerNotifMore: '+{n} more',
  timerNotifTitle: 'Timer running',
  // ── end area: watch-devices ──
  // ── area: ux-heuristic-audit ──
  uxDayActSessionSaved: 'Session updated',
  uxDayActSessionDeleted: 'Session deleted',
  uxDayActRangeCleared: 'Interval cleared',
  uxTasksDeleteTitle: 'Delete tasks?',
  uxTasksDeleteUndoHint: 'You can tap Undo right after deleting.',
  uxTasksBulkDeleteBody: '{n} tasks will be deleted.',
  uxTasksSubtaskDeleted: 'Subtask deleted',
  uxTasksScopeSwitched: 'The task is outside the selected period — showing “{scope}”',
  uxTasksMeetingDeleteRecurringBody: 'This meeting is part of a series. Delete only this one or the whole series?',
  uxTasksMeetingDeleteOnlyThis: 'Only this one',
  uxTasksMeetingDeleteSeries: 'Whole series',
  uxTasksTaskNotFound: 'Task not found',
  uxTasksTaskNotFoundHint: 'It was deleted or has not synced yet.',
  uxTasksMoreCount: '{n} more',
  uxCalScopeEditTitle: 'Edit recurring meeting',
  uxCalScopeDeleteTitle: 'Delete recurring meeting?',
  uxCalScopeOnlyThis: 'Only this one',
  uxCalScopeAll: 'All in the series',
  uxCalMeetingDeleted: 'Meeting deleted',
  uxCalOccurrenceDeleted: 'Occurrence deleted',
  uxClientsArchivedMatches: 'Found in archive: {n}',
  uxClientDiscardTitle: 'Close without saving?',
  uxClientDiscardMsg: 'Unsaved client changes will be lost.',
  uxNotesLineTaskHint: 'Tap «+» next to a line to turn it into a task',
  uxFinNewTransaction: 'New transaction',
  uxFinPickCategory: 'Choose a category',
  uxFinEnterAmount: 'Enter an amount',
  uxFinEnterReceived: 'Enter the amount received',
  uxFinPickTransferTarget: 'Choose the account to transfer to',
  uxFinSameAccounts: 'Choose two different accounts',
  uxFinDiscardTitle: 'Discard changes?',
  uxFinDiscardBody: 'What you entered for this transaction will be lost.',
  uxFinKeepEditing: 'Keep editing',
  uxFinDraftRestored: 'Unsaved draft restored',
  uxFinCategoryDeleted: 'Category “{name}” deleted',
  uxFinAccountArchived: 'Account “{name}” archived',
  uxFinSelectOps: 'Select transactions',
  uxFinSelectHint: 'Tap transactions to select them',
  uxFinBankDeposited: 'Added to “{name}”',
  uxFinBankWithdrawn: 'Withdrawn from “{name}”',
  uxFinBankOverBalance: 'This is more than the piggy bank holds ({amount})',
  uxFinSubRenewOnly: 'Just renew',
  uxFinSubRenewShort: 'Renew',
  uxFinSubPayFromAccount: 'Pay from account',
  uxFinSubActionsHint: '“Just renew” moves the date with no transaction; “Pay from account” records an expense',
  uxFinSubAccountHint: '“Pay from account” charges this account. “Just renew” doesn’t change the balance',
  uxFinSubPaidToast: 'Payment for “{name}” recorded',
  uxHealthQuickAdded: 'added',
  uxHealthNoDataBody: '{source} returned no data for today. If access is turned off, turn it on in Settings.',
  uxKeyboardDone: 'Done',
  uxTimeEntryDeleted: 'Entry deleted',
  uxTimeEntryTrimmed: 'Entry trimmed',
  uxTimeEntryMarkedNormal: 'Marked as normal',
  uxWorkoutLogTitle: 'Log workout',
  uxWorkoutEditTitle: 'Edit workout',
  uxWorkoutType: 'Type',
  uxWorkoutDurationMin: 'Duration, min',
  uxWorkoutCaloriesKcal: 'Calories, kcal',
  uxWorkoutDeleteTitle: 'Delete workout?',
  uxWorkoutEmptyHint: 'Log a workout manually or start from a program',
  uxWorkoutProgramEmpty: 'Add exercises to the program to start',
  uxTrainDiscardTitle: 'Discard changes?',
  uxTrainDiscardMsg: 'Unsaved program changes will be lost.',
  uxTrainProgramSaved: 'Program saved',
  uxTrainExerciseEmptyPlaceholder: 'New exercise name',
  uxTrainExerciseEmptyHint: 'The library is empty. Type a name to create your first exercise.',
  uxTrainColorRed: 'red',
  uxTrainColorOrange: 'orange',
  uxTrainColorYellow: 'yellow',
  uxTrainColorGreen: 'green',
  uxTrainColorBlue: 'blue',
  uxTrainColorIndigo: 'indigo',
  uxTrainColorViolet: 'violet',
  uxTrainColorPink: 'pink',
  tgUnitSec: 's',
  authEmailRequired: 'Enter your email',
  authPasswordRequired: 'Enter your password',
  uxAuthCodeSentTo: 'We sent a code to {email}. If you don’t see it, check Spam.',
  uxAuthResendCode: 'Resend code',
  uxAuthChangeEmail: 'Change email',
  uxInviteNotNow: 'Not now',
  uxDataClearTitle: 'Clear data on this device?',
  uxDataClearMsg: 'Records will be removed from this device only. They stay in the workspace and will come back with the next sync. Your account and settings stay as they are.',
  uxDataClearGuestMsg: 'You’re not signed in, so there’s no copy on the server: records will be deleted permanently. Export your data first.',
  uxDataClearPendingMsg: '{count} changes haven’t reached the server yet. Clearing will lose them. Sync or export first.',
  uxDataClearContinue: 'Continue',
  uxDataClearConfirmTitle: 'Final confirmation',
  uxDataClearConfirmMsg: 'Clear data on this device? Records will come back from the workspace when it syncs.',
  uxDataClearAction: 'Clear device',
  uxDataClearDoneTitle: 'Done',
  uxDataClearDoneMsg: 'Data on this device has been cleared. Workspace records will come back with the next sync.',
  uxDataClearDoneGuestMsg: 'Data on this device has been deleted. Account and settings were kept.',
  uxDataClearHint: 'Clearing affects this device only. Unsynced changes will be lost, so sync or export first.',
  uxDataClearRow: 'Clear data on this device',
  uxDataClearRowSub: 'This device only; workspace data stays',
  uxDataClearGuestRowSub: 'Delete all records from this device permanently',
  uxSyncOtherRecords: 'Other records',
  uxSyncUntitledRecord: 'Untitled record',
  uxSyncReleaseTitle: 'Remove from the list?',
  uxSyncReleaseMsg: 'The record stays on this device but won’t be sent to the server until you edit it again.',
  uxSyncReleaseAction: 'Remove from list',
  uxSyncDraftDeleteTitle: 'Delete draft?',
  uxSyncDraftDeleteMsg: 'The recovered text will be lost. Copy it first if you still need it.',
  uxSyncNeutralTitle: 'Sync finished',
  uxSyncNeutralSummary: 'Queued: {pending} · rejected: {rejected} · on this device only: {local}',
  uxUpdPendingHint: '{count} changes haven’t synced yet. Until you update the app they stay on this device only. Save them to a file.',
  uxUpdExportJson: 'Export data (JSON)',
  uxUpdExportSavedTitle: 'Done',
  uxUpdExportSavedMsg: 'The file was saved to Documents.',
  uxUpdExportFailed: 'Couldn’t export the data.',
  uxLogoutRejected: '{count} records were rejected by the server and will be lost when you sign out.',
  uxLogoutLocalOnly: '{count} records exist only on this device and haven’t reached the server.',
  uxLogoutTimers: 'Timers running: {count}. Signing out stops them without saving.',
  uxLogoutOpenSync: 'Open sync',
  uxFbDiscardTitle: 'Close the form?',
  uxFbDiscardMsg: 'Unsaved text will be lost.',
  uxFbKeepEditing: 'Keep editing',
  uxFbDiscard: 'Discard',
  uxMenuApproveWeek: 'Approve',
  // ── end area: ux-heuristic-audit ──
};

export const allTranslations: Record<Lang, Translations> = { uk, en };
