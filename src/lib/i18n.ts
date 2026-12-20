import type { DifficultyLevel, Locale, PostCategory, PostStatus, PostType } from '../types';

export interface Dictionary {
  brand: string;
  brandSub: string;
  navHome: string;
  navLessons: string;
  navDocuments: string;
  navArticles: string;
  navGallery: string;
  navVideos: string;
  navCourses: string;
  publishBtn: string;
  signIn: string;
  signOut: string;
  mySpace: string;
  ownerVaultBtn: string;
  ownerConsoleTitle: string;
  ownerVerifiedLabel: string;
  searchPlaceholder: string;
  allCategories: string;
  catGeneral: string;
  catIt: string;
  catSchool: string;
  catCommunity: string;
  catCulture: string;
  typeLesson: string;
  typeDocument: string;
  typeArticle: string;
  typePhoto: string;
  typeVideo: string;
  diffNone: string;
  diffBeginner: string;
  diffIntermediate: string;
  diffAdvanced: string;
  minRead: string;
  commentsLabel: string;
  leadTag: string;
  featuredTitle: string;
  archiveTitle: string;
  viewAll: string;
  readMore: string;
  watchVideo: string;
  openDocument: string;
  downloadResource: string;
  viewGallery: string;
  bookmark: string;
  bookmarked: string;
  edit: string;
  delete: string;
  confirmDelete: string;
  cancel: string;
  save: string;
  back: string;
  publishedBy: string;
  publishedOn: string;
  fileFormat: string;
  fileSize: string;
  level: string;
  discussionTitle: string;
  commentPlaceholder: string;
  postComment: string;
  signInToComment: string;
  noComments: string;
  voiceStart: string;
  voiceStop: string;
  voiceUnsupported: string;
  voiceRecordStart: string;
  voiceRecordStop: string;
  voiceRecordingLabel: string;
  voiceTooShort: string;
  attachPhotoLabel: string;
  mediaUploading: string;
  mediaUploadError: string;
  videoTooLargeHint: string;
  quickReactions: string;
  replyBtn: string;
  replyingTo: string;
  repliesCount: string;
  topDiamondLabel: string;
  likeCommentLabel: string;
  emptyTitle: string;
  emptyDesc: string;
  seedSampleBtn: string;
  seeding: string;
  seedSuccess: string;
  noFilterResults: string;
  clearFilters: string;
  loading: string;
  loadingError: string;
  retry: string;
  modalCreateTitle: string;
  modalEditTitle: string;
  tabWrite: string;
  tabPreview: string;
  fieldType: string;
  fieldCategory: string;
  fieldTitleKm: string;
  fieldTitleEn: string;
  fieldSummaryKm: string;
  fieldSummaryEn: string;
  fieldBody: string;
  fieldBodyHint: string;
  fieldCoverUrl: string;
  fieldCoverHint: string;
  fieldVideoUrl: string;
  fieldVideoHint: string;
  fieldGalleryUrls: string;
  fieldAddGalleryUrl: string;
  fieldAttachmentUrl: string;
  fieldAttachmentName: string;
  fieldAttachmentType: string;
  fieldAttachmentSize: string;
  fieldDifficulty: string;
  fieldReadTime: string;
  fieldStatus: string;
  statusPublished: string;
  statusPending: string;
  statusRejected: string;
  statusDraft: string;
  publishSubmit: string;
  submitForReview: string;
  saveChanges: string;
  pendingNotice: string;
  approvedNotice: string;
  rejectedNoticeTitle: string;
  rejectedNoticeDesc: string;
  reviewNoteLabel: string;
  moreOptionsLabel: string;
  pickPhotosFromPhone: string;
  pickVideoFromPhone: string;
  galleryPermissionHint: string;
  captionPlaceholder: string;
  titleQuickPlaceholder: string;
  uploadPhotoBtn: string;
  addMorePhotosBtn: string;
  orPasteLinkLabel: string;
  errTitleRequired: string;
  errTitleTooLong: string;
  errSummaryTooLong: string;
  errBodyRequired: string;
  errBodyTooLong: string;
  errInvalidImageUrl: string;
  errInvalidVideoUrl: string;
  errInvalidAttachmentUrl: string;
  errGalleryLimit: string;
  errInvalidReadTime: string;
  errSaveFailed: string;
  errAuthRequired: string;
  errQuotaExceeded: string;
  errSignInPopup: string;
  toastPublished: string;
  toastSubmittedPending: string;
  toastApproved: string;
  toastRejected: string;
  toastUpdated: string;
  toastDeleted: string;
  toastBookmarkAdded: string;
  toastBookmarkRemoved: string;
  toastCommentAdded: string;
  toastCommentDeleted: string;
  myPostsTab: string;
  savedTab: string;
  mySpaceEmptyPosts: string;
  mySpaceEmptySaved: string;
  signInPromptTitle: string;
  signInPromptDesc: string;
  continueWithGoogle: string;
  figureLabel: string;
  galleryPhotosCount: string;
  heroEditorialNote: string;
  documentsColumnTitle: string;
  documentsColumnFormat: string;
  documentsColumnCategory: string;
  documentsColumnAction: string;
  footerAbout: string;
  footerContribute: string;
  footerRights: string;
  adminBadge: string;
  draftBadge: string;
  quickPresetImages: string;
  close: string;
  vaultSetupTitle: string;
  vaultSetupDesc: string;
  vaultUnlockTitle: string;
  vaultUnlockDesc: string;
  vaultPasscodeLabel: string;
  vaultConfirmLabel: string;
  vaultGenerateBtn: string;
  vaultCopyBtn: string;
  vaultCopied: string;
  vaultSaveAndUnlock: string;
  vaultUnlockBtn: string;
  vaultLockBtn: string;
  vaultRotateBtn: string;
  vaultRotateTitle: string;
  vaultErrShort: string;
  vaultErrMismatch: string;
  vaultErrWrong: string;
  vaultErrLocked: string;
  vaultPasscodeSaved: string;
  modPendingTab: string;
  modPublishedTab: string;
  modRejectedTab: string;
  modEmptyPending: string;
  modEmptyRejected: string;
  modApproveBtn: string;
  modRejectBtn: string;
  modRejectNotePlaceholder: string;
  modRejectReasonRequired: string;
  modConfirmReject: string;
  modDesc: string;
  modSecurityHint: string;
  openCommentsBtn: string;
  repostBtn: string;
  repostedBtn: string;
  repostsTab: string;
  commentsTab: string;
  editProfileBtn: string;
  profileAvatarLabel: string;
  profileCoverLabel: string;
  profileDisplayNameLabel: string;
  profileUsernameLabel: string;
  profileUsernameHint: string;
  profileUsernameInvalid: string;
  profileUsernameTaken: string;
  profileUsernameSaved: string;
  profileBioLabel: string;
  profileSavedToast: string;
  mySpaceEmptyReposts: string;
  mySpaceEmptyComments: string;
  toastRepostAdded: string;
  toastRepostRemoved: string;
  inboxTitle: string;
  inboxNav: string;
  profileNav: string;
  inboxEmpty: string;
  inboxMessagesTab: string;
  inboxUpdatesTab: string;
  inboxOwnerQueueTitle: string;
  inboxOwnerQueueDesc: string;
  inboxOpenQueueBtn: string;
  inboxYourUpdatesTitle: string;
  inboxSearchUsernamePlaceholder: string;
  inboxSearchBtn: string;
  inboxNoUserFound: string;
  inboxNeedUsernameTitle: string;
  inboxNeedUsernameDesc: string;
  inboxSetUsernameBtn: string;
  inboxNoConversations: string;
  inboxMessagePlaceholder: string;
  inboxSendBtn: string;
  viewProfileBtn: string;
  sendMessageBtn: string;
  userPostsTitle: string;
  userNoPublishedPosts: string;
  followersLabel: string;
  totalLikesLabel: string;
  followBtn: string;
  followingBtn: string;
  likeBtn: string;
  badgeOwnerLabel: string;
  badgeTeamLabel: string;
  badgeStaffLabel: string;
  badgeCreatorLabel: string;
  badgeNoneLabel: string;
  badgeOwnerDesc: string;
  badgeTeamDesc: string;
  badgeStaffDesc: string;
  badgeCreatorDesc: string;
  requestVerifyTitle: string;
  requestVerifyDesc: string;
  requestVerifyTierLabel: string;
  requestVerifyReasonLabel: string;
  requestVerifyReasonPlaceholder: string;
  requestVerifySubmitBtn: string;
  requestVerifyPending: string;
  requestVerifyApproved: string;
  requestVerifyRejected: string;
  ownerVerifyTab: string;
  ownerVerifyMembersTitle: string;
  ownerGrantBadgeLabel: string;
  ownerRevokeBadgeBtn: string;
  ownerSecurityTab: string;
  ownerSecurityTitle: string;
  ownerSecurityDesc: string;
  ownerSecurityShieldActive: string;
  ownerSecurityNoEvents: string;
  ownerSecurityClearBtn: string;
  ownerUpdatesTab: string;
  ownerUpdatesTitle: string;
  ownerUpdatesDesc: string;
  ownerUpdatesVersionLabel: string;
  ownerUpdatesNotesKmLabel: string;
  ownerUpdatesNotesEnLabel: string;
  ownerUpdatesPublishBtn: string;
  ownerUpdatesSentToast: string;
  appUpdateBannerTitle: string;
  appUpdateNowBtn: string;
  downloadAppBtn: string;
  installGuideTitle: string;
  installGuideIOS1: string;
  installGuideIOS2: string;
  installGuideBrowser: string;
  offlineBanner: string;
  profileMenuTitle: string;
  profileManagePosts: string;
  uploadDirectAvatarBtn: string;
  uploadDirectCoverBtn: string;
  avatarUpdatedToast: string;
  coverUpdatedToast: string;
  verifyRequestedToast: string;
  verifyUpdatedToast: string;
  followUpdatedToast: string;
  videoSwipeHint: string;
  videoDetailsBtn: string;
  videoEmpty: string;
  pasteRichHint: string;
  pickPresetLabel: string;
}

const km: Dictionary = {
  brand: 'Mindly',
  brandSub: 'បណ្ណាល័យ និងទស្សនាវដ្តីចំណេះដឹង',
  navHome: 'ទំព័រដើម',
  navLessons: 'មេរៀន',
  navDocuments: 'ឯកសារ',
  navArticles: 'ព័ត៌មាន',
  navVideos: 'វីដេអូ',
  navCourses: 'វគ្គសិក្សា',
  navGallery: 'រូបភាព',
  publishBtn: 'បង្ហោះ',
  signIn: 'ចូលគណនី',
  signOut: 'ចាកចេញ',
  mySpace: 'គណនីខ្ញុំ',
  ownerVaultBtn: 'បន្ទប់ត្រួតពិនិត្យ',
  ownerConsoleTitle: 'ផ្ទាំងត្រួតពិនិត្យម្ចាស់វេបសាយ',
  ownerVerifiedLabel: 'ម្ចាស់វេបសាយ · Verified Owner',
  searchPlaceholder: 'ស្វែងរកមេរៀន វីដេអូ ឯកសារ...',
  allCategories: 'ទាំងអស់',
  catGeneral: 'ចំណេះដឹងទូទៅ',
  catIt: 'បច្ចេកវិទ្យា (IT)',
  catSchool: 'មុខវិជ្ជាសាលា',
  catCulture: 'អារ្យធម៌ខ្មែរ',
  catCommunity: 'សហគមន៍',
  typeLesson: 'មេរៀន',
  typeDocument: 'ឯកសារ',
  typeArticle: 'ព័ត៌មាន',
  typePhoto: 'រូបភាព',
  typeVideo: 'វីដេអូ',
  diffNone: 'ទូទៅ',
  diffBeginner: 'កម្រិតដំបូង',
  diffIntermediate: 'កម្រិតមធ្យម',
  diffAdvanced: 'កម្រិតខ្ពស់',
  minRead: 'នាទីអាន',
  commentsLabel: 'មតិ',
  leadTag: 'អត្ថបទពិសេស',
  featuredTitle: 'ជម្រើសពិសេស',
  archiveTitle: 'បណ្ណសារថ្មីៗ',
  viewAll: 'មើលទាំងអស់',
  readMore: 'អានបន្ត',
  watchVideo: 'ទស្សនាវីដេអូ',
  openDocument: 'បើកឯកសារ',
  downloadResource: 'បើក / ទាញយក',
  viewGallery: 'មើលកម្រងរូបភាព',
  bookmark: 'រក្សាទុក',
  bookmarked: 'បានរក្សាទុក',
  edit: 'កែប្រែ',
  delete: 'លុប',
  confirmDelete: 'តើអ្នកពិតជាចង់លុបមាតិកានេះមែនទេ?',
  cancel: 'បោះបង់',
  save: 'រក្សាទុក',
  back: 'ត្រឡប់ក្រោយ',
  publishedBy: 'ចែករំលែកដោយ',
  publishedOn: 'កាលបរិច្ឆេទ',
  fileFormat: 'ប្រភេទឯកសារ',
  fileSize: 'ទំហំ',
  level: 'កម្រិតសិក្សា',
  discussionTitle: 'មតិពិភាក្សា',
  commentPlaceholder: 'សរសេរមតិ ឬសំណួររបស់អ្នក...',
  postComment: 'ផ្ញើមតិ',
  signInToComment: 'សូមចូលគណនី Google ដើម្បីបញ្ចេញមតិ',
  noComments: 'មិនទាន់មានមតិពិភាក្សាទេ។ ចាប់ផ្តើមមតិដំបូង!',
  voiceStart: 'និយាយដើម្បីវាយអក្សរ',
  voiceStop: 'បញ្ឈប់សំឡេង',
  voiceUnsupported: 'កម្មវិធីរុករកនេះមិនទាន់គាំទ្រការថតសំឡេងទេ។',
  voiceRecordStart: 'ថតសារសំឡេង',
  voiceRecordStop: 'បញ្ឈប់ការថតសំឡេង',
  voiceRecordingLabel: 'កំពុងថតសំឡេង...',
  voiceTooShort: 'សំឡេងខ្លីពេក សូមថតម្តងទៀត។',
  attachPhotoLabel: 'ភ្ជាប់រូបភាពពីទូរសព្ទ',
  mediaUploading: 'កំពុងបញ្ចូល...',
  mediaUploadError: 'មិនអាចបញ្ចូលឯកសារបានទេ។ សូមសាកល្បងម្ដងទៀត ឬពិនិត្យអ៊ីនធឺណិតរបស់អ្នក។',
  videoTooLargeHint: 'វីដេអូនេះធំជាង 120 MB — សូមបិទភ្ជាប់តំណ YouTube / Google Drive / MP4 ខាងក្រោមដើម្បីបង្ហោះបាន។',
  quickReactions: 'ឃ្លារហ័ស & ភ្ជាប់',
  replyBtn: 'ឆ្លើយតប',
  replyingTo: 'កំពុងឆ្លើយតបទៅ',
  repliesCount: 'ការឆ្លើយតប',
  topDiamondLabel: 'មតិពេញនិយមជាងគេ',
  likeCommentLabel: 'ចូលចិត្ត',
  emptyTitle: 'បណ្ណាល័យកំពុងរង់ចាំមាតិកាដំបូង',
  emptyDesc: 'អ្នកអាចបង្ហោះមេរៀន វីដេអូ ឯកសារ ព័ត៌មាន ឬកម្រងរូបភាពថ្មី ឬបញ្ចូលមាតិកាគំរូដើម្បីសាកល្បង។',
  seedSampleBtn: 'បញ្ចូលមាតិកាគំរូ (៧ អត្ថបទ)',
  seeding: 'កំពុងបញ្ចូល...',
  seedSuccess: 'បានបញ្ចូលមាតិកាគំរូរួចរាល់។',
  noFilterResults: 'រកមិនឃើញមាតិកាដែលត្រូវនឹងការស្វែងរកទេ។',
  clearFilters: 'សម្អាតតម្រង',
  loading: 'កំពុងផ្ទុកទិន្នន័យ...',
  loadingError: 'មានបញ្ហាក្នុងការផ្ទុកទិន្នន័យ។',
  retry: 'ព្យាយាមម្តងទៀត',
  modalCreateTitle: 'បង្ហោះមាតិកាថ្មី',
  modalEditTitle: 'កែប្រែមាតិកា',
  tabWrite: 'សរសេរ',
  tabPreview: 'មើលគំរូ',
  fieldType: 'ប្រភេទមាតិកា',
  fieldCategory: 'ប្រធានបទ',
  fieldTitleKm: 'ចំណងជើង (ខ្មែរ)',
  fieldTitleEn: 'ចំណងជើង (English)',
  fieldSummaryKm: 'សេចក្តីសង្ខេបខ្លី (ខ្មែរ)',
  fieldSummaryEn: 'សេចក្តីសង្ខេបខ្លី (English)',
  fieldBody: 'ខ្លឹមសារអត្ថបទ ឬមេរៀន',
  fieldBodyHint: 'ប្រើ ## សម្រាប់ចំណងជើងរង និងបន្ទាត់ទំនេរដើម្បីបែងចែកកថាខណ្ឌ។',
  fieldCoverUrl: 'រូបភាពក្រប (ជ្រើសពីទូរសព្ទ ឬតំណ HTTPS)',
  fieldCoverHint: 'ចុចជ្រើសរូបភាពពីទូរសព្ទរបស់អ្នក ឬជ្រើសរូបគំរូខាងក្រោម។',
  fieldVideoUrl: 'វីដេអូ (ជ្រើសពីទូរសព្ទ ឬតំណ YouTube / MP4)',
  fieldVideoHint: 'ជ្រើសវីដេអូខ្លីពីទូរសព្ទ ឬដាក់តំណ YouTube / Vimeo / Google Drive។',
  fieldGalleryUrls: 'កម្រងរូបភាពបន្ថែម (អតិបរមា ៨)',
  fieldAddGalleryUrl: 'បន្ថែមរូបភាព',
  fieldAttachmentUrl: 'តំណឯកសារភ្ជាប់ (PDF / Google Drive / Slides)',
  fieldAttachmentName: 'ឈ្មោះឯកសារ',
  fieldAttachmentType: 'ទម្រង់ឯកសារ',
  fieldAttachmentSize: 'ទំហំឯកសារ (ឧ. 2.4 MB)',
  fieldDifficulty: 'កម្រិតមេរៀន',
  fieldReadTime: 'រយៈពេលអាន (នាទី)',
  fieldStatus: 'ស្ថានភាពចុះផ្សាយ',
  statusPublished: 'បានអនុញ្ញាត',
  statusPending: 'កំពុងរង់ចាំការត្រួតពិនិត្យ',
  statusRejected: 'បដិសេធ',
  statusDraft: 'ព្រាង',
  publishSubmit: 'ចុះផ្សាយឥឡូវ',
  submitForReview: 'ផ្ញើស្នើសុំត្រួតពិនិត្យ',
  saveChanges: 'រក្សាទុកការកែប្រែ',
  pendingNotice: 'រាល់ការបង្ហោះរបស់អ្នក (រួមទាំងវីដេអូអារ្យធម៌ខ្មែរ) កំពុងរង់ចាំការត្រួតពិនិត្យពីម្ចាស់វេបសាយ។',
  approvedNotice: 'មាតិកានេះត្រូវបានត្រួតពិនិត្យ និងអនុញ្ញាតរួចរាល់ហើយ។',
  rejectedNoticeTitle: 'ត្រូវបានបដិសេធ',
  rejectedNoticeDesc: 'មាតិកានេះត្រូវបានបដិសេធដោយម្ចាស់វេបសាយ។ សូមមើលមូលហេតុខាងក្រោម ហើយអាចកែសម្រួលរួចផ្ញើម្តងទៀតបាន។',
  reviewNoteLabel: 'មូលហេតុពីម្ចាស់វេបសាយ',
  moreOptionsLabel: 'ជម្រើសបន្ថែម (English / ឯកសារ / តំណ)',
  pickPhotosFromPhone: 'ជ្រើសរូបថតពីទូរសព្ទ',
  pickVideoFromPhone: 'ជ្រើសវីដេអូពីទូរសព្ទ',
  galleryPermissionHint: 'គាំទ្ររូបភាព/Logo គ្រប់ប្រភេទ (PNG, JPG, WebP, GIF, SVG, HEIC...) និងវីដេអូរហូតដល់ 120 MB (MP4, MOV, WebM...)។',
  captionPlaceholder: 'សរសេរការពិពណ៌នា ឬខ្លឹមសារ... (អាច Paste អត្ថបទ ឬរូបមន្តពី AI បាន)',
  titleQuickPlaceholder: 'ដាក់ចំណងជើងខ្លី និងច្បាស់...',
  uploadPhotoBtn: 'អាប់ឡូតរូប',
  addMorePhotosBtn: 'ថែមរូបពីទូរសព្ទ',
  orPasteLinkLabel: 'ឬដាក់តំណ HTTPS (ស្រេចចិត្ត)',
  errTitleRequired: 'សូមបញ្ចូលចំណងជើងយ៉ាងតិចមួយភាសា (ខ្មែរ ឬអង់គ្លេស)។',
  errTitleTooLong: 'ចំណងជើងវែងពេក (អតិបរមា ២០០ តួអក្សរ)។',
  errSummaryTooLong: 'សេចក្តីសង្ខេបវែងពេក (អតិបរមា ៥០០ តួអក្សរ)។',
  errBodyRequired: 'សូមបញ្ចូលខ្លឹមសារអត្ថបទ ឬមេរៀន។',
  errBodyTooLong: 'ខ្លឹមសារវែងពេក (អតិបរមា ២០,០០០ តួអក្សរ)។',
  errInvalidImageUrl: 'តំណរូបភាពមិនត្រឹមត្រូវ។ សូមជ្រើសរូបភាពពីទូរសព្ទ ឬប្រើតំណ https://។',
  errInvalidVideoUrl: 'តំណវីដេអូត្រូវតែចាប់ផ្តើមដោយ https://។',
  errInvalidAttachmentUrl: 'តំណឯកសារត្រូវតែចាប់ផ្តើមដោយ https://។',
  errGalleryLimit: 'អាចបន្ថែមរូបភាពបានច្រើនបំផុត ៨ សន្លឹក។',
  errInvalidReadTime: 'រយៈពេលអានត្រូវនៅចន្លោះ ១ ដល់ ១៨០ នាទី។',
  errSaveFailed: 'មិនអាចរក្សាទុកបានទេ សូមពិនិត្យការភ្ជាប់អ៊ីនធឺណិត ឬសិទ្ធិគណនី។',
  errAuthRequired: 'សូមចូលគណនី Google ដែលបានបញ្ជាក់អ៊ីមែលជាមុនសិន។',
  errQuotaExceeded: 'បានប្រើអស់កូតាប្រចាំថ្ងៃរបស់ Firestore ហើយ។ សូមព្យាយាមម្តងទៀតនៅថ្ងៃស្អែក។',
  errSignInPopup: 'មិនអាចបើកផ្ទាំងចូលគណនី Google បានទេ សូមអនុញ្ញាត Pop-up ហើយព្យាយាមម្តងទៀត។',
  toastPublished: 'បានចុះផ្សាយដោយជោគជ័យ។',
  toastSubmittedPending: 'បានផ្ញើរួចរាល់! កំពុងរង់ចាំម្ចាស់វេបសាយត្រួតពិនិត្យ និងអនុញ្ញាត។',
  toastApproved: 'បានអនុញ្ញាតឱ្យចុះផ្សាយជាសាធារណៈភ្លាមៗ។',
  toastRejected: 'បានបដិសេធមាតិកា និងផ្ញើមូលហេតុទៅម្ចាស់ផុស។',
  toastUpdated: 'បានកែប្រែអត្ថបទដោយជោគជ័យ។',
  toastDeleted: 'បានលុបអត្ថបទរួចរាល់។',
  toastBookmarkAdded: 'បានរក្សាទុកក្នុងបញ្ជីរបស់អ្នក។',
  toastBookmarkRemoved: 'បានដកចេញពីបញ្ជីរក្សាទុក។',
  toastCommentAdded: 'បានផ្ញើមតិដោយជោគជ័យ។',
  toastCommentDeleted: 'បានលុបមតិរួចរាល់។',
  myPostsTab: 'ផុសរបស់ខ្ញុំ',
  savedTab: 'បានរក្សាទុក',
  mySpaceEmptyPosts: 'អ្នកមិនទាន់បានបង្ហោះមាតិកាណាមួយទេ។',
  mySpaceEmptySaved: 'អ្នកមិនទាន់បានរក្សាទុកអត្ថបទណាមួយទេ។',
  signInPromptTitle: 'ចូលរួមចែករំលែកចំណេះដឹង',
  signInPromptDesc: 'ចូលគណនី Google ដើម្បីបង្ហោះមេរៀន វីដេអូ ឯកសារ ព័ត៌មាន រូបភាព បញ្ចេញមតិ និងជជែកសិក្សា។',
  continueWithGoogle: 'បន្តជាមួយ Google',
  figureLabel: 'រូបភាព',
  galleryPhotosCount: 'សន្លឹក',
  heroEditorialNote: 'ទស្សនាវដ្តីសិក្សា និងបណ្ណសារចំណេះដឹងទំនើប',
  documentsColumnTitle: 'ចំណងជើងឯកសារ',
  documentsColumnFormat: 'ទម្រង់',
  documentsColumnCategory: 'ប្រធានបទ',
  documentsColumnAction: 'តំណភ្ជាប់',
  footerAbout: 'វេទិកាសិក្សា និងចែករំលែកមេរៀន វីដេអូ ឯកសារ ព័ត៌មាន និងរូបភាពពីសហគមន៍។',
  footerContribute: 'ចូលរួមបង្ហោះអត្ថបទ',
  footerRights: 'Mindly · បណ្ណាល័យចំណេះដឹងបើកទូលាយ',
  adminBadge: 'ម្ចាស់វេបសាយ',
  draftBadge: 'ព្រាង',
  quickPresetImages: 'រូបភាពគំរូ៖',
  close: 'បិទ',
  vaultSetupTitle: 'បង្កើតលេខកូដសម្ងាត់ម្ចាស់វេបសាយ',
  vaultSetupDesc: 'មានតែគណនី Gmail របស់អ្នកម្នាក់គត់ដែលមើលឃើញផ្ទាំងនេះ។ លេខកូដត្រូវបានអ៊ិនគ្រីបដោយ PBKDF2-SHA256 (250,000 ជុំ)។',
  vaultUnlockTitle: 'បើកបន្ទប់ត្រួតពិនិត្យសម្ងាត់',
  vaultUnlockDesc: 'សូមបញ្ចូលលេខកូដម្ចាស់វេបសាយរបស់អ្នក ដើម្បីពិនិត្យ និងអនុញ្ញាតវីដេអូ ឬអត្ថបទ។',
  vaultPasscodeLabel: 'លេខកូដសម្ងាត់ (យ៉ាងតិច ១០ តួអក្សរ)',
  vaultConfirmLabel: 'បញ្ជាក់លេខកូដម្តងទៀត',
  vaultGenerateBtn: 'បង្កើតលេខកូដខ្លាំងស្វ័យប្រវត្តិ',
  vaultCopyBtn: 'ចម្លងទុក',
  vaultCopied: 'បានចម្លងលេខកូដរួចរាល់! សូមរក្សាទុកកន្លែងសុវត្ថិភាព។',
  vaultSaveAndUnlock: 'រក្សាទុក និងបើកបន្ទប់ត្រួតពិនិត្យ',
  vaultUnlockBtn: 'ដោះសោ',
  vaultLockBtn: 'ចាក់សោ',
  vaultRotateBtn: 'ប្តូរលេខកូដថ្មី',
  vaultRotateTitle: 'ផ្លាស់ប្តូរលេខកូដសម្ងាត់ថ្មី',
  vaultErrShort: 'លេខកូដត្រូវមានយ៉ាងតិច ១០ តួអក្សរដើម្បីសុវត្ថិភាពខ្ពស់។',
  vaultErrMismatch: 'លេខកូដទាំងពីរមិនដូចគ្នាទេ។',
  vaultErrWrong: 'លេខកូដមិនត្រឹមត្រូវ។ នៅសល់ឱកាសសាកល្បង៖',
  vaultErrLocked: 'បានចាក់សោសុវត្ថិភាពបណ្តោះអាសន្ន។ សូមរង់ចាំដល់ម៉ោង៖',
  vaultPasscodeSaved: 'បានរក្សាទុកលេខកូដសុវត្ថិភាពរួចរាល់។',
  modPendingTab: 'រង់ចាំពិនិត្យ',
  modPublishedTab: 'បានចុះផ្សាយ',
  modRejectedTab: 'បានបដិសេធ',
  modEmptyPending: 'មិនមានអត្ថបទ ឬវីដេអូកំពុងរង់ចាំការពិនិត្យទេ។',
  modEmptyRejected: 'មិនមានមាតិកាដែលបានបដិសេធទេ។',
  modApproveBtn: 'អនុញ្ញាតឱ្យផុស',
  modRejectBtn: 'បដិសេធ',
  modRejectNotePlaceholder: 'សរសេរមូលហេតុបដិសេធ ដើម្បីឱ្យម្ចាស់ផុសមើលឃើញ...',
  modRejectReasonRequired: 'សូមសរសេរមូលហេតុបដិសេធជាមុនសិន។',
  modConfirmReject: 'បញ្ជាក់ការបដិសេធ',
  modDesc: 'ពិនិត្យខ្លឹមសារ និងវីដេអូមុនពេលបង្ហាញជាសាធារណៈ។ នៅពេលអ្នកចុច «អនុញ្ញាតឱ្យផុស» មាតិកានឹងបង្ហាញភ្លាមៗ។',
  modSecurityHint: 'មានតែគណនី Gmail ម្ចាស់វេបសាយ និងលេខកូដសម្ងាត់ប៉ុណ្ណោះដែលចូលបាន។',
  openCommentsBtn: 'បើកមតិ',
  repostBtn: 'Repost',
  repostedBtn: 'បាន Repost',
  repostsTab: 'Repost',
  commentsTab: 'មតិ',
  editProfileBtn: 'កែប្រែប្រូហ្វាល់',
  profileAvatarLabel: 'រូបប្រូហ្វាល់ (ជ្រើសពីទូរសព្ទ ឬគំរូ)',
  profileCoverLabel: 'រូបផ្ទៃខាងក្រោយ (ជ្រើសពីទូរសព្ទ ឬគំរូ)',
  profileDisplayNameLabel: 'ឈ្មោះបង្ហាញ',
  profileUsernameLabel: 'ឈ្មោះអ្នកប្រើ (@username)',
  profileUsernameHint: 'ប្រើអក្សរអង់គ្លេសតូច លេខ ឬ _ (៣ ដល់ ២៤ តួ) ដើម្បីឱ្យមិត្តភក្តិរកឃើញ និងជជែកសិក្សា។',
  profileUsernameInvalid: 'Username ត្រូវមាន ៣-២៤ តួ (a-z, 0-9, _ ប៉ុណ្ណោះ)។',
  profileUsernameTaken: 'Username នេះមានអ្នកប្រើរួចហើយ។ សូមជ្រើសឈ្មោះផ្សេង។',
  profileUsernameSaved: 'បានរក្សាទុក @username រួចរាល់!',
  profileBioLabel: 'ការណែនាំខ្លីអំពីខ្លួនអ្នក',
  profileSavedToast: 'បានរក្សាទុកប្រូហ្វាល់រួចរាល់។',
  mySpaceEmptyReposts: 'អ្នកមិនទាន់បាន Repost មាតិកាណាមួយទេ។',
  mySpaceEmptyComments: 'អ្នកមិនទាន់បានបញ្ចេញមតិណាមួយទេ។',
  toastRepostAdded: 'បាន Repost ចូលប្រូហ្វាល់របស់អ្នក។',
  toastRepostRemoved: 'បានដកចេញពី Repost។',
  inboxTitle: 'ប្រអប់សារ',
  inboxNav: 'ប្រអប់សារ',
  profileNav: 'ប្រូហ្វាល់',
  inboxEmpty: 'មិនទាន់មានដំណឹង ឬសារថ្មីទេ។',
  inboxMessagesTab: 'សារសន្ទនា',
  inboxUpdatesTab: 'ដំណឹងការបង្ហោះ',
  inboxOwnerQueueTitle: 'សំណើរង់ចាំការអនុញ្ញាតពីអ្នក',
  inboxOwnerQueueDesc: 'វីដេអូ និងមាតិកាអារ្យធម៌ដែលសមាជិកបានផ្ញើ។ ចុចអនុញ្ញាត ដើម្បីឱ្យផុសភ្លាមៗ។',
  inboxOpenQueueBtn: 'បើកពិនិត្យឥឡូវ',
  inboxYourUpdatesTitle: 'ស្ថានភាពការបង្ហោះរបស់អ្នក',
  inboxSearchUsernamePlaceholder: 'ស្វែងរកមិត្តភក្តិដោយ @username...',
  inboxSearchBtn: 'ស្វែងរក',
  inboxNoUserFound: 'រកមិនឃើញគណនីដែលមាន @username នេះទេ។',
  inboxNeedUsernameTitle: 'សូមកំណត់ @username ជាមុនសិន',
  inboxNeedUsernameDesc: 'ដើម្បីឱ្យមិត្តភក្តិរកឃើញ និងជជែកពិភាក្សាសិក្សាជាមួយគ្នាបាន អ្នកត្រូវតែកំណត់ @username ផ្ទាល់ខ្លួនជាមុនសិន។',
  inboxSetUsernameBtn: 'រក្សាទុក @username',
  inboxNoConversations: 'មិនទាន់មានការសន្ទនាទេ។ ស្វែងរក @username ខាងលើ ឬចុចលើប្រូហ្វាល់នរណាម្នាក់ដើម្បីចាប់ផ្តើម!',
  inboxMessagePlaceholder: 'សរសេរសារ...',
  inboxSendBtn: 'ផ្ញើសារ',
  viewProfileBtn: 'មើលប្រូហ្វាល់',
  sendMessageBtn: 'ផ្ញើសារ',
  userPostsTitle: 'មាតិកាដែលបានបង្ហោះ',
  userNoPublishedPosts: 'មិនទាន់មានមាតិកាដែលបានអនុញ្ញាតទេ។',
  videoSwipeHint: 'អូសឡើង-ចុះ ដើម្បីមើលវីដេអូបន្ទាប់',
  videoDetailsBtn: 'អានលម្អិត',
  videoEmpty: 'មិនទាន់មានវីដេអូដែលបានអនុញ្ញាតទេ។',
  pasteRichHint: 'អាចសរសេរ ឬ Paste អត្ថបទមានស្តាយ តារាង កូដ និងរូបមន្តគណិត/រូបវិទ្យាមកដាក់ដោយរក្សាទម្រង់ស្អាត។',
  pickPresetLabel: 'រូបគំរូ៖',
  followersLabel: 'អ្នកតាមដាន',
  totalLikesLabel: 'បេះដូងសរុប',
  followBtn: 'តាមដាន',
  followingBtn: 'កំពុងតាមដាន',
  likeBtn: 'ចូលចិត្ត',
  badgeOwnerLabel: 'ម្ចាស់វេបសាយ (Owner)',
  badgeTeamLabel: 'Verify ដោយក្រុមការងារ',
  badgeStaffLabel: 'Verify ដោយបុគ្គលិក',
  badgeCreatorLabel: 'អ្នកបង្កើតមាតិកាពេញនិយម',
  badgeNoneLabel: 'មិនទាន់មាន',
  badgeOwnerDesc: 'គណនីនេះជាម្ចាស់វេបសាយផ្លូវការ (រូបផ្កាយមានមនុស្សពាក់មួក)។',
  badgeTeamDesc: 'គណនីមួយនេះត្រូវបាន Verify ដោយក្រុមការងារ Mindly។',
  badgeStaffDesc: 'គណនីមួយនេះត្រូវបាន Verify ដោយបុគ្គលិកផ្លូវការ។',
  badgeCreatorDesc: 'គណនីនេះត្រូវបាន Verify ដោយសារមានអ្នកតាមដាន និងមាតិកាពេញនិយម។',
  requestVerifyTitle: 'ស្នើសុំសញ្ញា Verify',
  requestVerifyDesc: 'ជ្រើសប្រភេទសញ្ញាដែលអ្នកចង់ស្នើ ហើយសរសេរមូលហេតុ។ ទាល់តែមានការអនុញ្ញាតពីម្ចាស់វេបសាយផ្ទាល់ទើបទទួលបាន។',
  requestVerifyTierLabel: 'ប្រភេទសញ្ញា Verify',
  requestVerifyReasonLabel: 'មូលហេតុ ឬការបញ្ជាក់',
  requestVerifyReasonPlaceholder: 'ឧទាហរណ៍៖ ខ្ញុំជាគ្រូបង្រៀន / ក្រុមការងារ / អ្នកផលិតវីដេអូអប់រំ...',
  requestVerifySubmitBtn: 'ផ្ញើសំណើសុំ Verify',
  requestVerifyPending: 'សំណើ Verify របស់អ្នកកំពុងរង់ចាំម្ចាស់វេបសាយអនុញ្ញាត។',
  requestVerifyApproved: 'អបអរសាទរ! គណនីរបស់អ្នកត្រូវបាន Verify រួចរាល់ហើយ។',
  requestVerifyRejected: 'សំណើ Verify ត្រូវបានបដិសេធ។ អ្នកអាចកែសម្រួល និងស្នើម្ដងទៀតបាន។',
  ownerVerifyTab: 'សញ្ញា Verify',
  ownerVerifyMembersTitle: 'គ្រប់គ្រង និងផ្ដល់សញ្ញា Verify ឱ្យសមាជិក',
  ownerGrantBadgeLabel: 'ជ្រើសប្រភេទសញ្ញា',
  ownerRevokeBadgeBtn: 'ដកសញ្ញា',
  ownerSecurityTab: 'សុវត្ថិភាព',
  ownerSecurityTitle: 'ម៉ូនីទ័រសុវត្ថិភាព (Admin ប៉ុណ្ណោះ)',
  ownerSecurityDesc: 'ផ្ទាំងនេះបង្ហាញតែចំពោះម្ចាស់វេបសាយប៉ុណ្ណោះ។ រាល់ព្រឹត្តិការណ៍ដែលត្រូវបានទប់ស្កាត់ ឬការព្យាយាមមិនប្រក្រតីដែលកត់ត្រាពិតប្រាកដក្នុងប្រព័ន្ធ នឹងបង្ហាញនៅទីនេះ។',
  ownerSecurityShieldActive: 'ប្រព័ន្ធការពារសកម្ម',
  ownerSecurityNoEvents: 'មិនមានព្រឹត្តិការណ៍សុវត្ថិភាពមិនប្រក្រតីត្រូវបានកត់ត្រាទេ។ ប្រព័ន្ធដំណើរការធម្មតា។',
  ownerSecurityClearBtn: 'លុបកំណត់ត្រានេះ',
  ownerUpdatesTab: 'បញ្ជូន Update',
  ownerUpdatesTitle: 'ផ្សព្វផ្សាយ Update ទៅកាន់អ្នកប្រើទាំងអស់',
  ownerUpdatesDesc: 'នៅពេលបងអាប់ដេតវេបសាយ សូមដាក់លេខជំនាន់ និងព័ត៌មានខ្លី។ អ្នកប្រើទាំងអស់នឹងឃើញប៊ូតុង «Update» លោតឡើងភ្លាមៗ។',
  ownerUpdatesVersionLabel: 'លេខជំនាន់ (Version)',
  ownerUpdatesNotesKmLabel: 'ព័ត៌មានថ្មី (ខ្មែរ)',
  ownerUpdatesNotesEnLabel: 'ព័ត៌មានថ្មី (English)',
  ownerUpdatesPublishBtn: 'ផ្ញើ Update ទៅអ្នកប្រើទាំងអស់',
  ownerUpdatesSentToast: 'បានផ្ញើដំណឹង Update ទៅកាន់អ្នកប្រើទាំងអស់រួចរាល់!',
  appUpdateBannerTitle: 'មានកំណែអាប់ដេតថ្មី!',
  appUpdateNowBtn: 'Update ឥឡូវ',
  downloadAppBtn: 'ទាញយក App',
  installGuideTitle: 'ដំឡើងកម្មវិធី Mindly',
  installGuideIOS1: 'ចុចប៊ូតុង Share នៅខាងក្រោម Safari។',
  installGuideIOS2: 'អូសចុះក្រោម រួចចុច «Add to Home Screen» ដើម្បីដំឡើងជា App លើទូរសព្ទ។',
  installGuideBrowser: 'បើកម៉ឺនុយ browser (⋮) រួចជ្រើស «Install App» ឬ «Add to Home Screen» ដើម្បីដំឡើងលើទូរសព្ទ។',
  offlineBanner: 'កំពុងប្រើដោយគ្មានអ៊ីនធឺណិត (Offline)',
  profileMenuTitle: 'ការកំណត់ & ម៉ឺនុយ',
  profileManagePosts: 'គ្រប់គ្រង / លុបមាតិកាខ្ញុំ',
  uploadDirectAvatarBtn: 'ប្ដូររូបប្រូហ្វាល់',
  uploadDirectCoverBtn: 'ប្ដូរផ្ទៃខាងក្រោយ',
  avatarUpdatedToast: 'បានប្ដូររូបប្រូហ្វាល់រួចរាល់!',
  coverUpdatedToast: 'បានប្ដូរផ្ទៃខាងក្រោយរួចរាល់!',
  verifyRequestedToast: 'បានផ្ញើសំណើសុំ Verify រួចរាល់!',
  verifyUpdatedToast: 'បានកែប្រែសញ្ញា Verify រួចរាល់!',
  followUpdatedToast: 'បានធ្វើបច្ចុប្បន្នភាពការតាមដាន។',
};

const en: Dictionary = {
  brand: 'Mindly',
  brandSub: 'Journal & Open Knowledge Library',
  navHome: 'Home',
  navLessons: 'Lessons',
  navDocuments: 'Documents',
  navArticles: 'Articles',
  navVideos: 'Videos',
  navCourses: 'Courses',
  navGallery: 'Gallery',
  publishBtn: 'Publish',
  signIn: 'Sign In',
  signOut: 'Sign Out',
  mySpace: 'My Space',
  ownerVaultBtn: 'Owner Vault',
  ownerConsoleTitle: 'Owner Review Console',
  ownerVerifiedLabel: 'Verified Owner',
  searchPlaceholder: 'Search lessons, videos, docs...',
  allCategories: 'All Topics',
  catGeneral: 'General Knowledge',
  catIt: 'Technology (IT)',
  catSchool: 'School Subjects',
  catCulture: 'Khmer Civilization',
  catCommunity: 'Community',
  typeLesson: 'Lesson',
  typeDocument: 'Document',
  typeArticle: 'Article',
  typePhoto: 'Photo Essay',
  typeVideo: 'Video',
  diffNone: 'General',
  diffBeginner: 'Beginner',
  diffIntermediate: 'Intermediate',
  diffAdvanced: 'Advanced',
  minRead: 'min read',
  commentsLabel: 'comments',
  leadTag: 'Lead Feature',
  featuredTitle: 'Selected Readings',
  archiveTitle: 'Recent Archive',
  viewAll: 'View all',
  readMore: 'Read article',
  watchVideo: 'Watch video',
  openDocument: 'Open document',
  downloadResource: 'Open / Download',
  viewGallery: 'Open gallery',
  bookmark: 'Save',
  bookmarked: 'Saved',
  edit: 'Edit',
  delete: 'Delete',
  confirmDelete: 'Are you sure you want to delete this entry?',
  cancel: 'Cancel',
  save: 'Save',
  back: 'Back',
  publishedBy: 'Contributor',
  publishedOn: 'Published',
  fileFormat: 'Format',
  fileSize: 'Size',
  level: 'Level',
  discussionTitle: 'Discussion',
  commentPlaceholder: 'Write a comment or question...',
  postComment: 'Post comment',
  signInToComment: 'Sign in with Google to join the discussion',
  noComments: 'No comments yet. Start the conversation.',
  voiceStart: 'Voice input',
  voiceStop: 'Stop listening',
  voiceUnsupported: 'Voice recording is not supported in this browser.',
  voiceRecordStart: 'Record voice message',
  voiceRecordStop: 'Stop recording',
  voiceRecordingLabel: 'Recording voice...',
  voiceTooShort: 'Recording was too short. Please try again.',
  attachPhotoLabel: 'Attach photo from device',
  mediaUploading: 'Uploading...',
  mediaUploadError: 'Could not upload file. Please try again or check your connection.',
  videoTooLargeHint: 'This video is over 120 MB. Paste a YouTube, Google Drive, or MP4 HTTPS link below.',
  quickReactions: 'Quick phrases',
  replyBtn: 'Reply',
  replyingTo: 'Replying to',
  repliesCount: 'replies',
  topDiamondLabel: 'Top reacted comment',
  likeCommentLabel: 'Like',
  emptyTitle: 'The library is ready for its first edition',
  emptyDesc: 'Publish a lesson, video, document, article, or photo essay — or load the curated sample edition.',
  seedSampleBtn: 'Load sample edition (7 entries)',
  seeding: 'Loading edition...',
  seedSuccess: 'Sample edition added to the library.',
  noFilterResults: 'No entries match your current filter.',
  clearFilters: 'Clear filters',
  loading: 'Loading library...',
  loadingError: 'Could not load content from the database.',
  retry: 'Try again',
  modalCreateTitle: 'Publish new entry',
  modalEditTitle: 'Edit entry',
  tabWrite: 'Write',
  tabPreview: 'Preview',
  fieldType: 'Format',
  fieldCategory: 'Subject',
  fieldTitleKm: 'Title (Khmer)',
  fieldTitleEn: 'Title (English)',
  fieldSummaryKm: 'Summary deck (Khmer)',
  fieldSummaryEn: 'Summary deck (English)',
  fieldBody: 'Main content or lesson notes',
  fieldBodyHint: 'Use ## for section headings and blank lines to separate paragraphs.',
  fieldCoverUrl: 'Cover image (pick from phone or HTTPS link)',
  fieldCoverHint: 'Select a photo from your device gallery or choose a preset below.',
  fieldVideoUrl: 'Video (pick from phone or YouTube / MP4 link)',
  fieldVideoHint: 'Select a short video clip from your device or paste a YouTube / Vimeo / MP4 link.',
  fieldGalleryUrls: 'Additional gallery photos (up to 8)',
  fieldAddGalleryUrl: 'Add photo',
  fieldAttachmentUrl: 'Document link (PDF / Google Drive / Slides)',
  fieldAttachmentName: 'Document title',
  fieldAttachmentType: 'File format',
  fieldAttachmentSize: 'File size label (e.g. 2.4 MB)',
  fieldDifficulty: 'Lesson level',
  fieldReadTime: 'Estimated read time (minutes)',
  fieldStatus: 'Visibility',
  statusPublished: 'Approved',
  statusPending: 'Pending Review',
  statusRejected: 'Rejected',
  statusDraft: 'Draft',
  publishSubmit: 'Publish now',
  submitForReview: 'Submit for review',
  saveChanges: 'Save changes',
  pendingNotice: 'Your submissions (including Khmer civilization videos) wait for Owner review before going public.',
  approvedNotice: 'This submission has been reviewed and approved.',
  rejectedNoticeTitle: 'Rejected',
  rejectedNoticeDesc: 'This submission was rejected by the Owner. Review the reason below and edit to resubmit anytime.',
  reviewNoteLabel: 'Reason from Owner',
  moreOptionsLabel: 'More options (English / Docs / Links)',
  pickPhotosFromPhone: 'Choose photos from phone',
  pickVideoFromPhone: 'Choose video from phone',
  galleryPermissionHint: 'Supports all image & logo formats (PNG, JPG, WebP, GIF, SVG, HEIC...) and videos up to 120 MB (MP4, MOV, WebM...).',
  captionPlaceholder: 'Write your caption or lesson... (paste styled text or AI math formulas directly)',
  titleQuickPlaceholder: 'Short, clear title...',
  uploadPhotoBtn: 'Upload photo',
  addMorePhotosBtn: 'Add from phone',
  orPasteLinkLabel: 'Or paste an HTTPS link (optional)',
  errTitleRequired: 'Please enter a title in at least one language (Khmer or English).',
  errTitleTooLong: 'Title exceeds the 200-character limit.',
  errSummaryTooLong: 'Summary exceeds the 500-character limit.',
  errBodyRequired: 'Please enter the main content.',
  errBodyTooLong: 'Content exceeds the 20,000-character limit.',
  errInvalidImageUrl: 'Image must be uploaded from your device or use an https:// link.',
  errInvalidVideoUrl: 'Video URLs must start with https://.',
  errInvalidAttachmentUrl: 'Document links must start with https://.',
  errGalleryLimit: 'You can attach up to 8 gallery images.',
  errInvalidReadTime: 'Read time must be between 1 and 180 minutes.',
  errSaveFailed: 'Could not save your entry. Please check your connection and sign-in status.',
  errAuthRequired: 'Please sign in with a verified Google account first.',
  errQuotaExceeded: 'Daily Firestore quota has been reached. Please try again tomorrow.',
  errSignInPopup: 'Google Sign-In popup was blocked or closed. Please try again.',
  toastPublished: 'Entry published live.',
  toastSubmittedPending: 'Submitted! Waiting for Owner review and approval.',
  toastApproved: 'Approved and published live immediately.',
  toastRejected: 'Submission rejected with reason sent to author.',
  toastUpdated: 'Changes saved.',
  toastDeleted: 'Entry deleted.',
  toastBookmarkAdded: 'Saved to your reading list.',
  toastBookmarkRemoved: 'Removed from your reading list.',
  toastCommentAdded: 'Comment posted.',
  toastCommentDeleted: 'Comment removed.',
  myPostsTab: 'My Posts',
  savedTab: 'Saved',
  mySpaceEmptyPosts: 'You have not submitted any entries yet.',
  mySpaceEmptySaved: 'You have not saved any entries yet.',
  signInPromptTitle: 'Contribute to the library',
  signInPromptDesc: 'Sign in with Google to publish lessons, videos, documents, articles, comment with voice/photos, and study-chat.',
  continueWithGoogle: 'Continue with Google',
  figureLabel: 'Fig.',
  galleryPhotosCount: 'photos',
  heroEditorialNote: 'Modern bilingual academic journal & community hub',
  documentsColumnTitle: 'Document Title',
  documentsColumnFormat: 'Format',
  documentsColumnCategory: 'Subject',
  documentsColumnAction: 'Link',
  footerAbout: 'An open academic platform for sharing lessons, videos, documents, articles, and photography.',
  footerContribute: 'Submit an entry',
  footerRights: 'Mindly · Open Knowledge Library',
  adminBadge: 'Owner',
  draftBadge: 'Draft',
  quickPresetImages: 'Presets:',
  close: 'Close',
  vaultSetupTitle: 'Set Your Owner Passcode',
  vaultSetupDesc: 'Only your verified Owner Gmail can see this vault. Your passcode is hashed with salted PBKDF2-SHA256 (250,000 rounds).',
  vaultUnlockTitle: 'Unlock Owner Security Vault',
  vaultUnlockDesc: 'Enter your private Owner passcode to inspect and approve videos and community submissions.',
  vaultPasscodeLabel: 'Passcode (minimum 10 characters)',
  vaultConfirmLabel: 'Confirm passcode',
  vaultGenerateBtn: 'Generate ultra-strong code',
  vaultCopyBtn: 'Copy code',
  vaultCopied: 'Passcode copied! Store it somewhere safe.',
  vaultSaveAndUnlock: 'Save & Unlock Vault',
  vaultUnlockBtn: 'Unlock',
  vaultLockBtn: 'Lock Vault',
  vaultRotateBtn: 'Change passcode',
  vaultRotateTitle: 'Rotate Owner Passcode',
  vaultErrShort: 'Passcode must be at least 10 characters for strong protection.',
  vaultErrMismatch: 'Passcodes do not match.',
  vaultErrWrong: 'Incorrect passcode. Remaining attempts:',
  vaultErrLocked: 'Vault temporarily locked for security. Retry after:',
  vaultPasscodeSaved: 'Owner passcode secured.',
  modPendingTab: 'Pending Review',
  modPublishedTab: 'Approved',
  modRejectedTab: 'Rejected',
  modEmptyPending: 'No posts or videos are waiting for review right now.',
  modEmptyRejected: 'No rejected entries.',
  modApproveBtn: 'Approve & Publish',
  modRejectBtn: 'Reject',
  modRejectNotePlaceholder: 'Write the reason so the author can see it...',
  modRejectReasonRequired: 'Please enter a rejection reason first.',
  modConfirmReject: 'Confirm Reject',
  modDesc: 'Review community submissions and Khmer civilization videos before they go public. Approved entries publish immediately.',
  modSecurityHint: 'Accessible only with the verified Owner Gmail and passcode.',
  openCommentsBtn: 'Comments',
  repostBtn: 'Repost',
  repostedBtn: 'Reposted',
  repostsTab: 'Reposts',
  commentsTab: 'Comments',
  editProfileBtn: 'Edit Profile',
  profileAvatarLabel: 'Profile photo (pick from phone or preset)',
  profileCoverLabel: 'Cover background (pick from phone or preset)',
  profileDisplayNameLabel: 'Display name',
  profileUsernameLabel: 'Username (@username)',
  profileUsernameHint: 'Use lowercase letters, numbers, or _ (3–24 chars) so classmates can find and study-chat with you.',
  profileUsernameInvalid: 'Username must be 3–24 chars (a-z, 0-9, _ only).',
  profileUsernameTaken: 'This username is already taken. Try another one.',
  profileUsernameSaved: '@username saved!',
  profileBioLabel: 'Short bio',
  profileSavedToast: 'Profile updated.',
  mySpaceEmptyReposts: 'You have not reposted anything yet.',
  mySpaceEmptyComments: 'You have not posted any comments yet.',
  toastRepostAdded: 'Reposted to your profile.',
  toastRepostRemoved: 'Removed from reposts.',
  inboxTitle: 'Inbox',
  inboxNav: 'Inbox',
  profileNav: 'Profile',
  inboxEmpty: 'No updates or messages yet.',
  inboxMessagesTab: 'Messages',
  inboxUpdatesTab: 'Post Updates',
  inboxOwnerQueueTitle: 'Submissions waiting for your approval',
  inboxOwnerQueueDesc: 'Community and Khmer civilization videos waiting for review. Approve to publish live instantly.',
  inboxOpenQueueBtn: 'Review Queue',
  inboxYourUpdatesTitle: 'Your submission updates',
  inboxSearchUsernamePlaceholder: 'Search classmate by @username...',
  inboxSearchBtn: 'Search',
  inboxNoUserFound: 'No user found with that @username.',
  inboxNeedUsernameTitle: 'Set your @username first',
  inboxNeedUsernameDesc: 'To find classmates and study-chat together inside the Inbox, you need to pick your unique @username first.',
  inboxSetUsernameBtn: 'Save @username',
  inboxNoConversations: 'No conversations yet. Search an @username above or tap any member profile to start!',
  inboxMessagePlaceholder: 'Write a message...',
  inboxSendBtn: 'Send',
  viewProfileBtn: 'View Profile',
  sendMessageBtn: 'Message',
  userPostsTitle: 'Published posts',
  userNoPublishedPosts: 'No approved posts yet.',
  videoSwipeHint: 'Swipe up or down for the next video',
  videoDetailsBtn: 'Read details',
  videoEmpty: 'No approved videos yet.',
  pasteRichHint: 'Paste styled text, tables, code, or math & physics formulas directly — formatting is preserved cleanly.',
  pickPresetLabel: 'Presets:',
  followersLabel: 'Followers',
  totalLikesLabel: 'Hearts',
  followBtn: 'Follow',
  followingBtn: 'Following',
  likeBtn: 'Like',
  badgeOwnerLabel: 'Verified Owner',
  badgeTeamLabel: 'Verified by Team',
  badgeStaffLabel: 'Verified by Staff',
  badgeCreatorLabel: 'Verified Creator',
  badgeNoneLabel: 'None',
  badgeOwnerDesc: 'Official Owner of Mindly (star crest with hatted leader emblem).',
  badgeTeamDesc: 'This account has been verified by the Mindly Team.',
  badgeStaffDesc: 'This account has been verified as official Staff.',
  badgeCreatorDesc: 'Verified popular creator with a strong follower community.',
  requestVerifyTitle: 'Request Verification Badge',
  requestVerifyDesc: 'Choose a badge tier and tell the Owner why your account should be verified. Approval is granted directly by the Owner.',
  requestVerifyTierLabel: 'Requested badge tier',
  requestVerifyReasonLabel: 'Reason / proof',
  requestVerifyReasonPlaceholder: 'Example: Educator, community contributor, or official staff...',
  requestVerifySubmitBtn: 'Submit Request',
  requestVerifyPending: 'Your verification request is waiting for Owner approval.',
  requestVerifyApproved: 'Congratulations! Your account is officially verified.',
  requestVerifyRejected: 'Your request was rejected. You can update and resubmit anytime.',
  ownerVerifyTab: 'Verify Badges',
  ownerVerifyMembersTitle: 'Manage & Grant 4-Tier Verification Badges',
  ownerGrantBadgeLabel: 'Select badge tier',
  ownerRevokeBadgeBtn: 'Remove badge',
  ownerSecurityTab: 'Security',
  ownerSecurityTitle: 'Security Shield Monitor (Admin Only)',
  ownerSecurityDesc: 'Visible strictly to the Owner. Displays real recorded security events (blocked uploads, rate-limit hits, failed Vault attempts) and active protections.',
  ownerSecurityShieldActive: 'Active Protections',
  ownerSecurityNoEvents: 'No suspicious security events have been recorded. All systems operating normally.',
  ownerSecurityClearBtn: 'Dismiss record',
  ownerUpdatesTab: 'Push Update',
  ownerUpdatesTitle: 'Broadcast App Update to All Users',
  ownerUpdatesDesc: 'When you ship a new website update, publish the version number and notes here. Every user sees an instant Update button.',
  ownerUpdatesVersionLabel: 'Version number',
  ownerUpdatesNotesKmLabel: 'Update notes (Khmer)',
  ownerUpdatesNotesEnLabel: 'Update notes (English)',
  ownerUpdatesPublishBtn: 'Send Update to All Users',
  ownerUpdatesSentToast: 'App update broadcast sent to all users!',
  appUpdateBannerTitle: 'New Update Available!',
  appUpdateNowBtn: 'Update Now',
  downloadAppBtn: 'Download App',
  installGuideTitle: 'Install Mindly App',
  installGuideIOS1: 'Tap the Share button in the Safari toolbar.',
  installGuideIOS2: 'Scroll down and tap "Add to Home Screen" to install Mindly as an app.',
  installGuideBrowser: 'Open your browser menu (⋮) and choose "Install App" or "Add to Home Screen".',
  offlineBanner: 'Offline Mode — Using cached data',
  profileMenuTitle: 'Settings & Menu',
  profileManagePosts: 'Manage / Delete My Posts',
  uploadDirectAvatarBtn: 'Change photo',
  uploadDirectCoverBtn: 'Change cover',
  avatarUpdatedToast: 'Profile photo updated!',
  coverUpdatedToast: 'Cover background updated!',
  verifyRequestedToast: 'Verification request sent!',
  verifyUpdatedToast: 'Verification badge updated!',
  followUpdatedToast: 'Follow status updated.',
};

export const dictionaries: Record<Locale, Dictionary> = { km, en };

export function getTypeLabel(type: PostType, t: Dictionary): string {
  switch (type) {
    case 'lesson':
      return t.typeLesson;
    case 'document':
      return t.typeDocument;
    case 'article':
      return t.typeArticle;
    case 'photo':
      return t.typePhoto;
    case 'video':
      return t.typeVideo;
  }
}

export function getCategoryLabel(category: PostCategory, t: Dictionary): string {
  switch (category) {
    case 'general':
      return t.catGeneral;
    case 'it':
      return t.catIt;
    case 'school':
      return t.catSchool;
    case 'culture':
      return t.catCulture;
    case 'community':
      return t.catCommunity;
  }
}

export function getDifficultyLabel(difficulty: DifficultyLevel, t: Dictionary): string {
  switch (difficulty) {
    case 'beginner':
      return t.diffBeginner;
    case 'intermediate':
      return t.diffIntermediate;
    case 'advanced':
      return t.diffAdvanced;
    default:
      return t.diffNone;
  }
}

export function getStatusLabel(status: PostStatus, t: Dictionary): string {
  switch (status) {
    case 'published':
      return t.statusPublished;
    case 'pending':
      return t.statusPending;
    case 'rejected':
      return t.statusRejected;
    case 'draft':
      return t.statusDraft;
  }
}
